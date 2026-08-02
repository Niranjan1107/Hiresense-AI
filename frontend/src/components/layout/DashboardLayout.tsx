import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAppStore } from '../../stores';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface DashboardLayoutProps {
  title?: string;
  subtitle?: string;
}

export function DashboardLayout({ title = 'Dashboard', subtitle }: DashboardLayoutProps) {
  const { sidebarOpen } = useAppStore();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <div className="flex min-h-screen mesh-bg">
      <Sidebar />
      <motion.div
        animate={{ marginLeft: isMobile ? 0 : sidebarOpen ? 240 : 72 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="flex-1 flex flex-col min-w-0"
      >
        <Topbar title={title} subtitle={subtitle} />
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <Outlet />
        </main>
      </motion.div>
    </div>
  );
}
