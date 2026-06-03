import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

export default function Layout() {
  const location = useLocation();
  const isMapPage = location.pathname === '/map';

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Navbar />
      <main className={`flex-1 flex flex-col ${isMapPage ? 'h-[calc(100vh-4rem)] overflow-hidden' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}
