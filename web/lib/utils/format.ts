import { format, formatDistanceToNow } from 'date-fns';

/**
 * Safely parse a Firestore Timestamp, Date, or ISO string to a standard Date object
 */
export function toDate(timestamp: any): Date | null {
  if (!timestamp) return null;
  
  // If already a Date object
  if (timestamp instanceof Date) return timestamp;
  
  // If Firestore Timestamp object ({ seconds, nanoseconds })
  if (typeof timestamp === 'object' && 'seconds' in timestamp) {
    return new Date(timestamp.seconds * 1000);
  }
  
  // If Firestore Timestamp returned as serializable from server routes
  if (typeof timestamp === 'object' && '_seconds' in timestamp) {
    return new Date(timestamp._seconds * 1000);
  }
  
  // If ISO string or number
  const parsed = new Date(timestamp);
  if (!isNaN(parsed.getTime())) return parsed;

  return null;
}

/**
 * Format timestamp into standard readable format, e.g. "May 30, 2026, 12:15 PM"
 */
export function formatDateTime(timestamp: any, formatStr = 'MMM d, yyyy, h:mm a'): string {
  const date = toDate(timestamp);
  if (!date) return 'N/A';
  return format(date, formatStr);
}

/**
 * Format timestamp to relative time, e.g. "3 hours ago" or "just now"
 */
export function formatRelativeTime(timestamp: any): string {
  const date = toDate(timestamp);
  if (!date) return 'N/A';
  
  const distance = formatDistanceToNow(date, { addSuffix: true });
  // Clean up "less than a minute ago" to "just now"
  if (distance.includes('less than a minute')) {
    return 'just now';
  }
  return distance;
}

/**
 * Formats complaint status, e.g. "under_review" -> "Under Review"
 */
export function formatStatus(status: string): string {
  if (!status) return '';
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Formats complaint severity, e.g. "critical" -> "Critical"
 */
export function formatSeverity(severity: string): string {
  if (!severity) return '';
  return severity.charAt(0).toUpperCase() + severity.slice(1);
}
