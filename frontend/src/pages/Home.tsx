import { motion } from 'framer-motion';
import { ArrowRight, Activity, CheckCircle, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import ComplaintCard from '../components/ComplaintCard';
import EmptyState from '../components/EmptyState';
import ReportCardSkeleton from '../components/skeletons/ReportCardSkeleton';
import { useComplaintStore } from '../store/useComplaintStore';

export default function Home() {
  const { complaints, loading } = useComplaintStore();
  const recentComplaints = complaints.filter(c => !c.deleted).slice(0, 3);
  
  const stats = [
    { title: 'Total Reports', value: '2,845', icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Resolved', value: '1,932', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
    { title: 'Pending', value: '843', icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { title: 'Active Users', value: '1,204', icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="flex-1 w-full bg-background">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden flex items-center justify-center min-h-[75vh]">
        {/* Radial spotlight behind content */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/15 via-background to-background z-0" />
        
        {/* Subtle, non-obtrusive grid noise overlay */}
        <div className="absolute inset-0 z-0 opacity-10 dark:opacity-5 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>

        {/* Ambient soft blue lighting strictly behind typography */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[600px] h-[250px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none z-0" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ease: 'easeOut', duration: 0.4 }}
          >
            {/* Highly readable, accessible tag */}
            <span className="inline-block py-1.5 px-4 rounded-full bg-primary/20 text-blue-200 text-sm font-semibold mb-6 border border-primary/30 tracking-wide select-none">
              AI-Powered Civic Issue Reporting
            </span>
            
            {/* Extremely bold, high-contrast title */}
            <h1 
              className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1] text-white mb-6"
              style={{ textShadow: '0 4px 30px rgba(15,23,42,0.9)' }}
            >
              Empower Your <br className="hidden md:block" />
              <span className="bg-gradient-to-r from-white via-blue-200 to-primary bg-clip-text text-transparent drop-shadow-sm">
                Community Voice
              </span>
            </h1>

            {/* Paragraph with precise accessibility text-color and max-width */}
            <p 
              className="text-lg md:text-xl leading-relaxed max-w-xl mx-auto mb-9 font-medium"
              style={{ color: 'rgba(255, 255, 255, 0.82)', textShadow: '0 2px 10px rgba(10,10,10,0.6)' }}
            >
              Report local issues instantly. Our AI categorizes and prioritizes problems, ensuring faster resolution by city authorities.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-20">
              <Link
                to="/report"
                className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold text-lg hover:bg-primary/95 transition-all shadow-xl shadow-primary/25 flex items-center justify-center gap-2"
              >
                Report an Issue
                <ArrowRight className="h-5 w-5 animate-pulse" />
              </Link>
              <Link
                to="/feed"
                className="w-full sm:w-auto px-8 py-4 bg-secondary text-secondary-foreground rounded-full font-bold text-lg hover:bg-secondary/90 transition-all flex items-center justify-center border border-white/5"
              >
                View Feed
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-muted/30 border-y border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-card p-6 rounded-2xl border flex flex-col items-center text-center shadow-sm"
              >
                <div className={`p-4 rounded-full ${stat.bg} ${stat.color} mb-4`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <h3 className="text-3xl font-bold mb-1">{stat.value}</h3>
                <p className="text-sm text-muted-foreground font-medium">{stat.title}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Issues Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Recent Reports</h2>
              <p className="text-muted-foreground">Latest civic issues reported in your area.</p>
            </div>
            <Link to="/feed" className="text-primary font-medium hover:underline hidden sm:flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <ReportCardSkeleton key={i} />
              ))}
            </div>
          ) : recentComplaints.length === 0 ? (
            <EmptyState 
              type="reports"
              message="Be the first to report an issue in your community!"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recentComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </div>
          )}
          
          <div className="mt-8 text-center sm:hidden">
             <Link to="/feed" className="text-primary font-medium hover:underline inline-flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
