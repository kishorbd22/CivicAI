import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Feed from './pages/Feed';
import MapPage from './pages/MapPage';
import Report from './pages/Report';
import ComplaintDetails from './pages/ComplaintDetails';
import AdminDashboard from './pages/AdminDashboard';
import Leaderboard from './pages/Leaderboard';
import DashboardPage from './pages/DashboardPage';
import { useAuthStore } from './store/useAuthStore';
import { useComplaintStore } from './store/useComplaintStore';
import { useEffect } from 'react';

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, loading } = useAuthStore();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function App() {
  const { setLoading, login } = useAuthStore();
  const { initializeListener, cleanup } = useComplaintStore();

  useEffect(() => {
    initializeListener();

    setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => {
      cleanup();
    };
  }, [setLoading]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="feed" element={<Feed />} />
          <Route path="map" element={<MapPage />} />
          <Route path="complaint/:id" element={<ComplaintDetails />} />
          <Route path="leaderboard" element={<Leaderboard />} />

          {/* Protected Routes */}
          <Route path="report" element={
            <ProtectedRoute>
              <Report />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="admin" element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
