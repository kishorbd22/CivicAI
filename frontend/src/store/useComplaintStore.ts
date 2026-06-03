import { create } from 'zustand';
import type { Complaint } from '../types';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, serverTimestamp, arrayUnion, type DocumentData, type QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import toast from 'react-hot-toast';

interface ComplaintState {
  complaints: Complaint[];
  loading: boolean;
  initialized: boolean;
  pendingUpdates: Record<string, Partial<Complaint>>;
  unsubscribe: (() => void) | null;
  initializeListener: () => (() => void) | void;
  setComplaints: (complaints: Complaint[]) => void;
  updateComplaint: (id: string, updates: Partial<Complaint>) => Promise<void>;
  setLoading: (loading: boolean) => void;
  cleanup: () => void;
}

const normalizeTimestamp = (value: any) => {
  if (!value) return new Date();
  if (typeof value.toDate === 'function') return value.toDate();
  return value instanceof Date ? value : new Date(value);
};

const normalizeComplaint = (docSnapshot: QueryDocumentSnapshot<DocumentData>): Complaint => {
  const data = docSnapshot.data();
  const createdAt = normalizeTimestamp(data.createdAt);
  const updatedAt = normalizeTimestamp(data.updatedAt || data.createdAt);
  const timeline = Array.isArray(data.timeline)
    ? data.timeline.map((event: any) => ({
        status: event.status,
        time: event?.time && typeof event.time.toDate === 'function'
          ? event.time.toDate().getTime()
          : event.time ?? Date.now()
      }))
    : [];

  return {
    id: docSnapshot.id,
    ...data,
    createdAt,
    updatedAt,
    timeline,
  } as Complaint;
};

export const useComplaintStore = create<ComplaintState>((set, get) => ({
  complaints: [],
  loading: true,
  initialized: false,
  pendingUpdates: {},
  unsubscribe: null,

  initializeListener: () => {
    const state = get();
    if (state.initialized) return;

    let unsubscribe: (() => void) | null = null;

    try {
      const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));

      unsubscribe = onSnapshot(
        q,
        { includeMetadataChanges: false },
        (snapshot) => {
          const complaintsList: Complaint[] = [];
          const changes: { added: string[]; modified: string[]; removed: string[] } = {
            added: [],
            modified: [],
            removed: [],
          };

          snapshot.forEach((docSnapshot) => {
            const complaint = normalizeComplaint(docSnapshot);
            complaintsList.push(complaint);

            if (docSnapshot.metadata.hasPendingWrites) {
              changes.modified.push(complaint.id);
            } else if (docSnapshot.metadata.fromCache) {
              // Document came from cache, likely was just created
              changes.modified.push(complaint.id);
            }
          });

          // Detect actual additions and modifications
          const currentIds = new Set(state.complaints.map(c => c.id));
          complaintsList.forEach(complaint => {
            if (!currentIds.has(complaint.id)) {
              changes.added.push(complaint.id);
            } else {
              const oldComplaint = state.complaints.find(c => c.id === complaint.id);
              if (oldComplaint && JSON.stringify(oldComplaint) !== JSON.stringify(complaint)) {
                changes.modified.push(complaint.id);
              }
            }
          });

          // Detect removals
          const newIds = new Set(complaintsList.map(c => c.id));
          state.complaints.forEach(complaint => {
            if (!newIds.has(complaint.id)) {
              changes.removed.push(complaint.id);
            }
          });

          set({
            complaints: complaintsList,
            loading: false,
            initialized: true,
            pendingUpdates: {}
          });

          // Toast notifications for real-time changes (optional)
          if (changes.added.length > 0) {
            toast.success(`New issue${changes.added.length > 1 ? 's' : ''} added`);
          }
          if (changes.modified.length > 0 && state.complaints.length > 0) {
            const modifiedWithStatus = complaintsList.filter(c => changes.modified.includes(c.id));
            const statusChanges = modifiedWithStatus.filter(c =>
              state.complaints.find(old => old.id === c.id)?.status !== c.status
            );
            if (statusChanges.length > 0) {
              toast.success(`Status updated on ${statusChanges.length} issue${statusChanges.length > 1 ? 's' : ''}`);
            }
          }
        },
        (error) => {
          console.error("Firestore listener error:", error);

          // Distinguish between different error types
          if (error.code === 'permission-denied') {
            toast.error("Permission denied. Please check your access rights.");
          } else if (error.code === 'unavailable') {
            toast.error("Connection failed. Retrying automatically...");
          } else {
            toast.error("Failed to load complaints. Please try again.");
          }

          set({ loading: false, initialized: true });
        }
      );

      set({ unsubscribe });
    } catch (error) {
      console.error("Error setting up Firestore listener:", error);
      toast.error("Failed to initialize complaints listener");
      set({ loading: false, initialized: true });
    }

    return unsubscribe;
  },

  cleanup: () => {
    const { unsubscribe } = get();
    if (unsubscribe) {
      unsubscribe();
      set({ unsubscribe: null, initialized: false });
    }
  },

  setComplaints: (complaints) => set({ complaints }),

  updateComplaint: async (id, updates) => {
    // Apply optimistic update
    set(state => {
      const complaint = state.complaints.find(c => c.id === id);
      if (!complaint) return state;

      const optimisticComplaint = { ...complaint, ...updates };
      const optimisticComplaints = state.complaints.map(c =>
        c.id === id ? optimisticComplaint : c
      );

      return {
        complaints: optimisticComplaints,
        pendingUpdates: {
          ...state.pendingUpdates,
          [id]: updates
        }
      };
    });

    try {
      const docRef = doc(db, 'complaints', id);
      const updateData: any = {
        ...updates,
        updatedAt: serverTimestamp(),
      };

      if ('status' in updates) {
        updateData.timeline = arrayUnion({
          status: updates.status,
          time: Date.now(),
        });
      }

      await updateDoc(docRef, updateData);

      // Clear from pending after successful update
      set(state => ({
        pendingUpdates: {
          ...state.pendingUpdates,
          [id]: undefined
        }
      }));
    } catch (error) {
      console.error("Error updating complaint:", error);

      // Revert optimistic update on error
      set(state => {
        const complaint = state.complaints.find(c => c.id === id);
        const oldComplaint = state.complaints.find(c => c.id === id);
        if (!oldComplaint) return state;

        // Revert to server state by removing optimistic changes
        const reverted = state.complaints.map(c =>
          c.id === id
            ? state.complaints[state.complaints.indexOf(c)]
            : c
        );

        return {
          complaints: reverted,
          pendingUpdates: {
            ...state.pendingUpdates,
            [id]: undefined
          }
        };
      });

      if (error instanceof Error) {
        if (error.message.includes('permission')) {
          toast.error("You don't have permission to update this complaint.");
        } else {
          toast.error("Failed to update complaint. Please try again.");
        }
      } else {
        toast.error("Failed to update complaint.");
      }
    }
  },

  setLoading: (loading) => set({ loading })
}));
