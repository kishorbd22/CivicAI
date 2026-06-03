export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'Pending' | 'In Progress' | 'Resolved';
export type Category = 'Street Light' | 'Road/Pothole' | 'Water Supply' | 'Garbage' | 'Parks/Trees' | 'Other';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'citizen' | 'admin';
  points: number;
}

export interface TimelineEvent {
  status: string;
  time: number | any; // Timestamp or number
}

export interface Complaint {
  id: string; // Document ID
  title: string;
  description: string;
  aiSummary: string;
  category: Category | string;
  severity: Severity | string;
  status: Status | string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  createdBy: string; // User ID
  createdAt: number | any; 
  updatedAt: number | any;
  votes: number;
  votedBy?: string[];
  commentsCount: number;
  
  // New Fields
  solvedProofImage?: string;
  solvedAt?: number | any;
  reporterApproved?: boolean;
  movedToHistory?: boolean;
  timeline: TimelineEvent[];
  // Deletion audit
  deleted?: boolean;
  deletedBy?: string;
  deleteReason?: string;
  deletedAt?: number | any;
}

export interface Comment {
  id: string;
  complaintId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  createdAt: number | any;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'status_update' | 'approval_required' | 'complaint_rejected' | 'complaint_solved' | 'new_comment' | 'upvote';
  message: string;
  read: boolean;
  createdAt: number | any;
  relatedComplaintId?: string;
}
