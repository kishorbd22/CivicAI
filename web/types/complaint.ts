export type ComplaintCategory =
  | 'pothole'
  | 'garbage'
  | 'water_leakage'
  | 'streetlight'
  | 'road_damage'
  | 'sewage'
  | 'public_safety'
  | 'other';

export type ComplaintStatus =
  | 'submitted'
  | 'under_review'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'rejected';

export interface TimelineEvent {
  status: ComplaintStatus | 'reported';
  note?: string;
  actorId: string;
  actorName: string;
  actorRole: 'citizen' | 'admin' | 'supervisor';
  timestamp: any;
}

export interface CommentDocument {
  id: string;
  text: string;
  authorId: string;
  authorName: string;
  authorPhotoURL?: string;
  authorRole: 'citizen' | 'admin' | 'supervisor';
  createdAt: any;
  isAdminNote: boolean;
}

export interface ComplaintDocument {
  id: string;
  title: string;
  description: string;
  aiSummary: string;
  
  category: ComplaintCategory;
  subcategory?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  aiSeverityScore: number;      // 0–100
  aiCategoryConfidence: number;  // 0–1 confidence
  
  status: ComplaintStatus;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  
  imageUrl?: string;
  imageStoragePath?: string;  // Firebase Storage path
  solvedProofImageUrl?: string;
  
  latitude: number;
  longitude: number;
  address?: string;           // Reverse geocoded address
  ward?: string;
  area?: string;
  city: string;
  
  createdBy: string;          // uid of creator
  createdByName: string;
  assignedTo?: string;        // admin or supervisor uid
  assignedToName?: string;
  
  votes: number;
  voterIds: string[];         // Prevent double-voting
  commentsCount: number;
  viewCount: number;
  
  isDuplicate: boolean;
  duplicateOf?: string;       // complaintId of original
  duplicateScore: number;     // 0–1 similarity
  
  timeline: TimelineEvent[];
  adminNotes?: string;
  rejectionReason?: string;
  
  resolvedAt?: any;
  resolvedByName?: string;
  reporterApproved?: boolean;
  reporterApprovalDeadline?: any;
  
  createdAt: any;
  updatedAt: any;
  isPublic: boolean;
}
