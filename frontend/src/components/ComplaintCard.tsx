import { Link } from 'react-router-dom';
import { memo } from 'react';
import type { Complaint } from '../types';
import { MapPin, ThumbsUp, MessageSquare, Clock, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ComplaintCardProps {
  complaint: Complaint;
}

const statusColors = {
  'Pending': 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  'In Progress': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Resolved': 'bg-green-500/10 text-green-500 border-green-500/20',
};

const severityColors = {
  'Low': 'bg-green-500/10 text-green-500',
  'Medium': 'bg-yellow-500/10 text-yellow-500',
  'High': 'bg-orange-500/10 text-orange-500',
  'Critical': 'bg-red-500/10 text-red-500',
};

const ComplaintCard = memo(function ComplaintCard({ complaint }: ComplaintCardProps) {
  return (
    <Link to={`/complaint/${complaint.id}`} className="group block min-w-0">
      <div className="bg-card border rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1">
        <div className="relative h-48 overflow-hidden">
          <img
            src={complaint.imageUrl}
            alt={complaint.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${statusColors[complaint.status as keyof typeof statusColors] ?? 'bg-slate-200 text-slate-700 border-slate-200'}`}>
              {complaint.status}
            </span>
          </div>
          <div className="absolute top-3 right-3 flex gap-2">
             <span className={`px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1 ${severityColors[complaint.severity as keyof typeof severityColors]}`}>
              <AlertTriangle className="h-3 w-3" />
              {complaint.severity}
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-medium px-2 py-1 rounded bg-secondary text-secondary-foreground">
              {complaint.category}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(complaint.createdAt, { addSuffix: true })}
            </span>
          </div>

          <h3 className="font-bold text-lg mb-2 line-clamp-1 group-hover:text-primary transition-colors">
            {complaint.title}
          </h3>

          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
            {complaint.aiSummary || complaint.description}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <ThumbsUp className="h-4 w-4" />
                <span>{complaint.votes}</span>
              </div>
              <div className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <MessageSquare className="h-4 w-4" />
                <span>{complaint.commentsCount}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-lg">
              <MapPin className="h-3 w-3" />
              View Map
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
});

export default ComplaintCard;
