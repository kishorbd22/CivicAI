import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  runTransaction,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from './client';
import { ComplaintDocument, ComplaintStatus, TimelineEvent, CommentDocument } from '@/types/complaint';
import { incrementUserPoints, USER_REPORT_POINTS } from './users';

/**
 * Create a new civic issue report in Firestore using a secure Transaction.
 * It writes the complaint AND updates user gamification stats atomically.
 */
export async function createComplaint(
  complaintData: Omit<ComplaintDocument, 'id' | 'createdAt' | 'updatedAt' | 'votes' | 'voterIds' | 'commentsCount' | 'viewCount' | 'timeline'>
): Promise<string> {
  const newComplaintRef = doc(collection(db, 'complaints'));
  const complaintId = newComplaintRef.id;

  const initialTimeline: TimelineEvent[] = [
    {
      status: 'reported',
      note: 'Issue successfully reported by citizen.',
      actorId: complaintData.createdBy,
      actorName: complaintData.createdByName,
      actorRole: 'citizen',
      timestamp: new Date(),
    },
  ];

  const fullComplaint: ComplaintDocument = {
    ...complaintData,
    id: complaintId,
    votes: 0,
    voterIds: [],
    commentsCount: 0,
    viewCount: 0,
    timeline: initialTimeline,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await runTransaction(db, async (transaction) => {
    // 1. Write the new complaint document
    transaction.set(newComplaintRef, fullComplaint);

    // 2. Increment reporting count for user
    const userRef = doc(db, 'users', complaintData.createdBy);
    transaction.update(userRef, {
      reportCount: increment(1),
      points: increment(USER_REPORT_POINTS),
      updatedAt: serverTimestamp(),
    });
  });

  return complaintId;
}

/**
 * Fetch a single complaint document by ID
 */
export async function getComplaint(id: string): Promise<ComplaintDocument | null> {
  try {
    const docRef = doc(db, 'complaints', id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as ComplaintDocument;
  } catch (error) {
    console.error('Error fetching complaint:', error);
    return null;
  }
}

/**
 * Toggle voting (upvoting) on a complaint.
 * Ensures a user can only vote once per issue.
 */
export async function toggleUpvote(complaintId: string, userId: string): Promise<void> {
  const complaintRef = doc(db, 'complaints', complaintId);

  await runTransaction(db, async (transaction) => {
    const complaintSnap = await transaction.get(complaintRef);
    if (!complaintSnap.exists()) throw new Error('Complaint does not exist');

    const complaint = complaintSnap.data() as ComplaintDocument;
    const isVoted = complaint.voterIds.includes(userId);

    if (isVoted) {
      // Remove vote
      transaction.update(complaintRef, {
        votes: increment(-1),
        voterIds: arrayRemove(userId),
        updatedAt: serverTimestamp(),
      });
    } else {
      // Add vote
      transaction.update(complaintRef, {
        votes: increment(1),
        voterIds: arrayUnion(userId),
        updatedAt: serverTimestamp(),
      });
    }
  });
}

/**
 * Add a comment to a complaint's subcollection and increment commentsCount atomically
 */
export async function addComment(
  complaintId: string,
  authorId: string,
  authorName: string,
  authorRole: 'citizen' | 'admin' | 'supervisor',
  authorPhotoURL: string | undefined,
  text: string,
  isAdminNote = false
): Promise<string> {
  const commentsCollectionRef = collection(db, 'complaints', complaintId, 'comments');
  const newCommentRef = doc(commentsCollectionRef);
  const commentId = newCommentRef.id;

  const newComment: CommentDocument = {
    id: commentId,
    text,
    authorId,
    authorName,
    authorPhotoURL,
    authorRole,
    createdAt: new Date(),
    isAdminNote,
  };

  const complaintRef = doc(db, 'complaints', complaintId);

  await runTransaction(db, async (transaction) => {
    // 1. Write the comment to the subcollection
    transaction.set(newCommentRef, newComment);

    // 2. Increment comments counter on complaint
    transaction.update(complaintRef, {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  });

  return commentId;
}

/**
 * Fetch all comments for a complaint sorted by creation time
 */
export async function getComments(complaintId: string): Promise<CommentDocument[]> {
  try {
    const commentsRef = collection(db, 'complaints', complaintId, 'comments');
    const commentsQuery = query(commentsRef, orderBy('createdAt', 'asc'));
    const snapshot = await getDocs(commentsQuery);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        // Convert timestamp fields back to Dates
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
      };
    }) as CommentDocument[];
  } catch (error) {
    console.error('Error fetching comments:', error);
    return [];
  }
}

/**
 * Update the status of a complaint and insert a history step in the timeline
 */
export async function updateComplaintStatus(
  complaintId: string,
  newStatus: ComplaintStatus,
  actorId: string,
  actorName: string,
  actorRole: 'citizen' | 'admin' | 'supervisor',
  note?: string
): Promise<void> {
  const complaintRef = doc(db, 'complaints', complaintId);

  const newEvent: TimelineEvent = {
    status: newStatus,
    note: note || `Status updated to ${newStatus.replace('_', ' ')}.`,
    actorId,
    actorName,
    actorRole,
    timestamp: new Date(),
  };

  const updates: any = {
    status: newStatus,
    timeline: arrayUnion(newEvent),
    updatedAt: serverTimestamp(),
  };

  // If resolving or rejecting, set resolution timestamps
  if (newStatus === 'resolved') {
    updates.resolvedAt = serverTimestamp();
    updates.resolvedByName = actorName;
  }

  await runTransaction(db, async (transaction) => {
    // Get complaint to find creator
    const snap = await transaction.get(complaintRef);
    if (!snap.exists()) throw new Error('Complaint does not exist');
    const complaint = snap.data() as ComplaintDocument;

    // Apply updates to the complaint
    transaction.update(complaintRef, updates);

    // If newly resolved, grant resolving rewards to the reporter
    if (newStatus === 'resolved' && complaint.status !== 'resolved') {
      const userRef = doc(db, 'users', complaint.createdBy);
      transaction.update(userRef, {
        resolvedCount: increment(1),
        points: increment(50), // reward for resolved reporting
        updatedAt: serverTimestamp(),
      });
    }
  });
}
