import { useComplaintStore } from '../store/useComplaintStore';
import { useAuthStore } from '../store/useAuthStore';
import { useState } from 'react';
import { ShieldAlert, CheckCircle, Clock, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { incrementUserPoints, USER_RESOLVE_POINTS } from '../lib/user';
import type { Status } from '../types';
import EmptyState from '../components/EmptyState';
import DashboardSkeleton from '../components/skeletons/DashboardSkeleton';

export default function AdminDashboard() {
  const { complaints, updateComplaint, loading } = useComplaintStore();
  const { user, setUser } = useAuthStore();
  const [search, setSearch] = useState('');

  const filteredComplaints = complaints.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.id.includes(search)
  );

  const stats = [
    { label: 'Pending', count: complaints.filter(c => c.status === 'Pending').length, icon: Clock, color: 'text-yellow-500' },
    { label: 'In Progress', count: complaints.filter(c => c.status === 'In Progress').length, icon: Clock, color: 'text-blue-500' },
    { label: 'Resolved', count: complaints.filter(c => c.status === 'Resolved').length, icon: CheckCircle, color: 'text-green-500' },
  ];

  const handleStatusChange = async (id: string, newStatus: Status, complaintOwnerId: string, previousStatus: string) => {
    await updateComplaint(id, { status: newStatus });

    if (newStatus === 'Resolved' && previousStatus !== 'Resolved' && complaintOwnerId && complaintOwnerId !== 'anonymous') {
      const updatedPoints = await incrementUserPoints(complaintOwnerId, USER_RESOLVE_POINTS);
      if (updatedPoints !== null) {
        if (user?.uid === complaintOwnerId) {
          setUser({ ...user, points: updatedPoints });
        }
        toast.success(`Reporter earned ${USER_RESOLVE_POINTS} points for a resolved issue!`);
      }
    }

    toast.success(`Status updated to ${newStatus}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-primary/10 text-primary rounded-xl">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage and resolve community reports.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-card border rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center">
                <stat.icon className={`h-8 w-8 mb-2 ${stat.color}`} />
                <span className="text-3xl font-bold mb-1">{stat.count}</span>
                <span className="text-sm text-muted-foreground font-medium">{stat.label}</span>
              </div>
            ))}
          </div>

          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border/50 flex flex-col sm:flex-row justify-between items-center gap-4">
              <h2 className="text-xl font-bold">Manage Complaints</h2>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search reports..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground uppercase text-xs font-semibold">
                  <tr>
                    <th className="px-6 py-4">Issue</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Severity</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredComplaints.map((complaint) => (
                    <tr key={complaint.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={complaint.imageUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                          <div>
                            <p className="font-medium text-foreground line-clamp-1">{complaint.title}</p>
                            <p className="text-xs text-muted-foreground">ID: {complaint.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{complaint.category}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground`}>
                          {complaint.severity}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                         <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                            complaint.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-600 border-yellow-200' :
                            complaint.status === 'In Progress' ? 'bg-blue-500/10 text-blue-600 border-blue-200' :
                            complaint.status === 'Resolved' ? 'bg-green-500/10 text-green-600 border-green-200' :
                            'bg-slate-200 text-slate-700 border-slate-200'
                         }`}>
                          {complaint.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <select 
                          value={complaint.status}
                          onChange={(e) => handleStatusChange(complaint.id, e.target.value as Status, complaint.createdBy, complaint.status)}
                          className="px-3 py-1.5 text-sm rounded-lg border bg-background hover:bg-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredComplaints.length === 0 && (
                <div className="p-8">
                  <EmptyState 
                    type="reports"
                    message="No reports found matching your search criteria."
                    showButton={false}
                  />
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
