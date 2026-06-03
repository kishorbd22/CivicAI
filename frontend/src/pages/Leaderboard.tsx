import { useEffect, useState } from 'react';
import { getLeaderboard } from '../lib/user';
import type { User } from '../types';
import EmptyState from '../components/EmptyState';
import { Trophy } from 'lucide-react';

export default function Leaderboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadLeaderboard = async () => {
      try {
        const leaderboard = await getLeaderboard(20);
        if (mounted) {
          setUsers(leaderboard);
        }
      } catch (error) {
        console.error('Failed to load leaderboard:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadLeaderboard();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
            <Trophy className="h-10 w-10 text-yellow-500" />
            Community Leaderboard
          </h1>
          <p className="text-muted-foreground">See who is earning the most reward points for civic reporting.</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6">
          {[1, 2, 3, 4].map((index) => (
            <div key={index} className="h-28 rounded-3xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          type="generic"
          message="No leaderboard data is available yet. Be the first to earn points!"
          showButton={false}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {users.map((user, index) => (
            <div key={user.uid} className="bg-card border rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary font-bold text-lg">{index + 1}</span>
                  <div>
                    <p className="text-lg font-semibold text-foreground">{user.displayName}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">Role: {user.role}</div>
              </div>

              <div className="rounded-3xl bg-secondary/5 border border-secondary p-4 text-center min-w-[140px]">
                <p className="text-sm uppercase tracking-[0.16em] text-muted-foreground">Points</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{user.points}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
