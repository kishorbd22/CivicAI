import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';

import { useComplaintStore } from '../store/useComplaintStore';
import ComplaintCard from '../components/ComplaintCard';
import EmptyState from '../components/EmptyState';
import ReportCardSkeleton from '../components/skeletons/ReportCardSkeleton';

import type { Category, Status } from '../types';

export default function Feed() {
  const { complaints, loading } = useComplaintStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<Category | 'All'>('All');
  const [selectedStatus, setSelectedStatus] =
    useState<Status | 'All'>('All');

  const categories = [
    'All',
    'Street Light',
    'Road/Pothole',
    'Water Supply',
    'Garbage',
    'Parks/Trees',
    'Other',
  ];

  const statuses = [
    'All',
    'Pending',
    'In Progress',
    'Resolved',
  ];

  const filteredComplaints = useMemo(() => {
    return complaints
      .filter((complaint) => !complaint.deleted)
      .filter((complaint) => {
      const matchesSearch =
        complaint.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        complaint.description
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' ||
        complaint.category === selectedCategory;

      const matchesStatus =
        selectedStatus === 'All' ||
        complaint.status === selectedStatus;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
      });
  }, [
    complaints,
    searchQuery,
    selectedCategory,
    selectedStatus,
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-center mb-2">
          Complaint Feed
        </h1>

        <p className="text-muted-foreground text-center">
          Browse and support issues reported by your community.
        </p>
      </div>

      {/* Search + Filters */}
      <div className="max-w-5xl mx-auto mb-10">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_220px_220px] gap-4">

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />

            <input
              type="text"
              placeholder="Search issues..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              className="w-full pl-10 pr-4 py-3 rounded-xl border bg-white text-black focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) =>
              setSelectedCategory(
                e.target.value as Category | 'All'
              )
            }
            className="w-full px-4 py-3 rounded-xl border bg-whie text-black focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            value={selectedStatus}
            onChange={(e) =>
              setSelectedStatus(
                e.target.value as Status | 'All'
              )
            }
            className="w-full px-4 py-3 rounded-xl border bg-white text-black focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <ReportCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredComplaints.length === 0 ? (
        <EmptyState
          type="reports"
          message="Try adjusting your search or filters to find what you're looking for."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComplaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
            />
          ))}
        </div>
      )}
    </div>
  );
}