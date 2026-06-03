import { FileX, MapPin, Bell, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

type EmptyStateType = 'reports' | 'map' | 'notifications' | 'generic';

interface EmptyStateProps {
  type?: EmptyStateType;
  message?: string;
  showButton?: boolean;
  buttonText?: string;
  buttonLink?: string;
}

const emptyStateConfig = {
  reports: {
    icon: FileX,
    title: 'No reports found',
    message: 'No reports match your current filters. Try adjusting your search or browse all reports.',
  },
  map: {
    icon: MapPin,
    title: 'No reports nearby',
    message: 'There are no reported issues in this area yet. Be the first to report an issue!',
  },
  notifications: {
    icon: Bell,
    title: 'No notifications yet',
    message: 'You\'re all caught up! We\'ll notify you when there are updates.',
  },
  generic: {
    icon: FileX,
    title: 'Nothing here',
    message: 'There\'s nothing to show right now.',
  },
};

export default function EmptyState({
  type = 'generic',
  message,
  showButton = true,
  buttonText = 'Create Report',
  buttonLink = '/report',
}: EmptyStateProps) {
  const config = emptyStateConfig[type];
  const Icon = config.icon;
  const displayMessage = message || config.message;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-card border rounded-3xl p-8 md:p-12 shadow-sm max-w-md w-full text-center">
        {/* Icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
          <Icon className="h-10 w-10 text-muted-foreground" />
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold mb-3">{config.title}</h3>

        {/* Message */}
        <p className="text-muted-foreground mb-8 leading-relaxed">{displayMessage}</p>

        {/* Button */}
        {showButton && (
          <Link
            to={buttonLink}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="h-5 w-5" />
            {buttonText}
          </Link>
        )}
      </div>
    </div>
  );
}
