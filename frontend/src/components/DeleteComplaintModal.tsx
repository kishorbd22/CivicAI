import React, { useState } from 'react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void> | void;
}

export default function DeleteComplaintModal({ open, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleConfirm = async () => {
    if (!reason.trim()) return;
    try {
      setLoading(true);
      await onConfirm(reason.trim());
    } finally {
      setLoading(false);
      setReason('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-full max-w-lg mx-4 bg-card border rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-bold">Delete Complaint</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground mb-4">Please provide a reason for deletion. This will be stored with the complaint and the document will not be permanently removed.</p>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for deletion"
          className="w-full min-h-[120px] p-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-destructive/50 mb-4"
        />

        <div className="flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border bg-background text-sm">Cancel</button>
          <button
            onClick={handleConfirm}
            disabled={loading || !reason.trim()}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${loading || !reason.trim() ? 'bg-destructive/30 text-destructive/60 cursor-not-allowed' : 'bg-destructive text-destructive-foreground hover:opacity-90'}`}
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
