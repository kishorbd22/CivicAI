// Reward Points Constants
export const USER_REPORT_POINTS = 10;
export const USER_RESOLVE_POINTS = 50;
export const LEADERBOARD_LIMIT = 20;

// Issue Types
export const ISSUE_TYPES = [
  { id: 'Street Light', label: 'Street Light' },
  { id: 'Road/Pothole', label: 'Road/Pothole' },
  { id: 'Water Supply', label: 'Water Supply' },
  { id: 'Garbage', label: 'Garbage' },
  { id: 'Parks/Trees', label: 'Parks/Trees' },
  { id: 'Other', label: 'Other' },
];

// Status values
export const COMPLAINT_STATUSES = ['Pending', 'In Progress', 'Resolved'] as const;

// Severity levels
export const SEVERITY_LEVELS = ['Low', 'Medium', 'High', 'Critical'] as const;

// Firebase Collections
export const FIRESTORE_COLLECTIONS = {
  COMPLAINTS: 'complaints',
  USERS: 'users',
  COMMENTS: 'comments',
  NOTIFICATIONS: 'notifications',
};

// Route paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FEED: '/feed',
  MAP: '/map',
  REPORT: '/report',
  ADMIN: '/admin',
  LEADERBOARD: '/leaderboard',
  COMPLAINT_DETAILS: '/complaint/:id',
};
