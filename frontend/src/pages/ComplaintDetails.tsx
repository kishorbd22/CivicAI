import { useParams, Link } from 'react-router-dom';
import { useComplaintStore } from '../store/useComplaintStore';
import { useAuthStore } from '../store/useAuthStore';
import { MapPin, Clock, ThumbsUp, MessageSquare, ArrowLeft, AlertTriangle, Sparkles, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';
import toast from 'react-hot-toast';
import DeleteComplaintModal from '../components/DeleteComplaintModal';
import { serverTimestamp } from 'firebase/firestore';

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

export default function ComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const { complaints, updateComplaint } = useComplaintStore();
  const { user } = useAuthStore();
  const [commentText, setCommentText] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  const complaint = complaints.find(c => c.id === id);

  // Treat deleted complaints as not found in public views
  if (complaint && complaint.deleted) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Issue not found</h2>
          <p className="text-muted-foreground mb-4">The complaint you're looking for doesn't exist or has been removed.</p>
          <Link to="/feed" className="text-primary font-medium hover:underline inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Issue not found</h2>
          <p className="text-muted-foreground mb-4">The complaint you're looking for doesn't exist or has been removed.</p>
          <Link to="/feed" className="text-primary font-medium hover:underline inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  const handleUpvote = async () => {
  if (!user) {
    toast.error('Please login to vote');
    return;
  }

  if (complaint.votedBy?.includes(user.uid)) {
    toast.error('You already voted for this issue');
    return;
  }

  await updateComplaint(complaint.id, {
    votes: complaint.votes + 1,
    votedBy: [...(complaint.votedBy || []), user.uid]
  });

  toast.success('Vote recorded!');
};

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to comment');
      return;
    }
    if (!commentText.trim()) return;
    
    updateComplaint(complaint.id, { commentsCount: complaint.commentsCount + 1 });
    setCommentText('');
    toast.success('Comment added!');
  };


    const canDelete = user && (user.role === 'admin' || complaint.createdBy === user.uid);

    const handleDeleteConfirm = async (reason: string) => {
      if (!user) {
        toast.error('You must be logged in to delete a complaint');
        return;
      }

      try {
        await updateComplaint(complaint.id, {
          deleted: true,
          deletedBy: user.uid,
          deleteReason: reason,
          deletedAt: serverTimestamp(),
        } as any);

        toast.success('Complaint marked as deleted');
      } catch (error) {
        console.error('Delete failed', error);
        toast.error('Failed to delete complaint');
      }
    };

  return (
    <div>
    <div className="max-w-5xl mx-auto px-4 py-8 w-full">
      <Link to="/feed" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Feed
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
            <img 
              src={complaint.imageUrl} 
              alt={complaint.title} 
              className="w-full h-[400px] object-cover"
            />
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[complaint.status as keyof typeof statusColors] ?? 'bg-slate-200 text-slate-700 border-slate-200'}`}>
                  {complaint.status}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${severityColors[complaint.severity as keyof typeof severityColors]}`}>
                  <AlertTriangle className="h-3 w-3" />
                  {complaint.severity} Severity
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary text-secondary-foreground border">
                  {complaint.category}
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">{complaint.title}</h1>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b border-border/50">
                <div className="flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  <span>Reported by {complaint.createdBy === 'user1' ? 'John Doe' : complaint.createdBy === 'user2' ? 'Jane Smith' : 'Anonymous'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>{formatDistanceToNow(complaint.createdAt, { addSuffix: true })}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  <span>View on Map</span>
                </div>
              </div>

              {complaint.aiSummary && (
                <div className="mb-8 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-xl p-5">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">
                    <Sparkles className="h-5 w-5" />
                    <h3 className="font-bold">AI Analysis Summary</h3>
                  </div>
                  <p className="text-indigo-950/80 dark:text-indigo-100/80 leading-relaxed">
                    {complaint.aiSummary}
                  </p>
                </div>
              )}

              <div className="prose dark:prose-invert max-w-none">
                <h3 className="text-xl font-bold mb-2">Description</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {complaint.description}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-2xl p-6 shadow-sm">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Discussion ({complaint.commentsCount})
            </h3>
            
            <form onSubmit={handleAddComment} className="mb-8 flex gap-3">
              <input
                type="text"
                placeholder="Add a comment or update..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <button 
                type="submit"
                className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors"
              >
                Post
              </button>
            </form>

            <div className="space-y-6">
              {/* Dummy comments */}
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-10 w-10 rounded-full bg-secondary flex-shrink-0 flex items-center justify-center">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-medium">Community Member</span>
                      <span className="text-xs text-muted-foreground">{i} hour ago</span>
                    </div>
                    <p className="text-sm text-foreground/90">
                      {i === 1 ? 'I also saw this yesterday, it is getting worse. City needs to fix this ASAP.' : 'Thanks for reporting this! I almost hit it with my bike.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
            <h3 className="font-bold text-lg mb-4">Support this report</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Upvote this issue to increase its visibility and prioritize it for the city council.
            </p>
            
            <button
  onClick={handleUpvote}
  disabled={complaint.votedBy?.includes(user?.uid || '')}
  className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-colors mb-4 ${
    complaint.votedBy?.includes(user?.uid || '')
      ? 'bg-green-500/10 text-green-500 cursor-not-allowed'
      : 'border-2 border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary'
  }`}
>
  <ThumbsUp className="h-6 w-6" />
  {complaint.votedBy?.includes(user?.uid || '')
    ? `Voted (${complaint.votes})`
    : `Upvote (${complaint.votes})`}
</button>

            <div className="pt-6 border-t border-border/50">
              <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Status Timeline</h4>
              <div className="relative pl-6 border-l-2 border-border space-y-6">
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full bg-green-500 ring-4 ring-background"></div>
                  <p className="font-medium text-sm">Report Submitted</p>
                  <p className="text-xs text-muted-foreground">{formatDistanceToNow(complaint.createdAt, { addSuffix: true })}</p>
                </div>
                {complaint.status !== 'Pending' && (
                  <div className="relative">
                    <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full bg-blue-500 ring-4 ring-background"></div>
                    <p className="font-medium text-sm">In Progress</p>
                    <p className="text-xs text-muted-foreground">City council acknowledged</p>
                  </div>
                )}
                {complaint.status === 'Resolved' && (
                  <div className="relative">
                    <div className="absolute -left-[31px] top-0 h-4 w-4 rounded-full bg-green-500 ring-4 ring-background"></div>
                    <p className="font-medium text-sm">Resolved</p>
                    <p className="text-xs text-muted-foreground">Issue fixed</p>
                  </div>
                )}
              </div>
            </div>
              {canDelete && (
                <div className="mt-6">
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="w-full px-4 py-3 rounded-xl bg-destructive text-destructive-foreground font-medium hover:opacity-95"
                  >
                    Delete Report
                  </button>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
    <DeleteComplaintModal
      open={showDeleteModal}
      onClose={() => setShowDeleteModal(false)}
      onConfirm={handleDeleteConfirm}
    />
    </div>
  );
}
