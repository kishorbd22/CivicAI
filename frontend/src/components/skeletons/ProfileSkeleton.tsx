import { Skeleton } from '../Skeleton';

export default function ProfileSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full">
      {/* Header skeleton */}
      <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm mb-6">
        <div className="flex items-center gap-6">
          {/* Avatar skeleton */}
          <Skeleton className="h-20 w-20 rounded-full" />
          
          {/* Info skeleton */}
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-card border rounded-2xl p-6 shadow-sm">
            <Skeleton className="h-8 w-8 mx-auto mb-3 rounded-full" />
            <Skeleton className="h-8 w-16 mx-auto mb-2" />
            <Skeleton className="h-4 w-20 mx-auto" />
          </div>
        ))}
      </div>

      {/* Content skeleton */}
      <div className="bg-card border rounded-2xl p-6 shadow-sm">
        <Skeleton className="h-6 w-32 mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
