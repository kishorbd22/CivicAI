import { useState } from 'react';
import { motion } from 'framer-motion';
import QuickServices from '../components/dashboard/QuickServices';
import GlassCard from '../components/ui/GlassCard';
import MaterialIcon from '../components/ui/MaterialIcon';

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mapView, setMapView] = useState<'smart' | 'standard'>('smart');

  // Hardcoded analytics & issue data matching Stitch specifications
  const vitals = [
    { name: 'Air Quality', status: 'Moderate', color: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/20' },
    { name: 'Traffic Flow', status: 'Normal', color: 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/20' },
    { name: 'Water Reservoir', status: '82%', color: 'text-m3-primary bg-m3-primary/10 border-m3-primary/20' },
  ];

  const nearbyIssues = [
    {
      id: 1,
      title: 'Pothole on Main St',
      time: 'Reported 2h ago',
      icon: 'construction',
      status: 'Pending',
      statusColor: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/20',
      iconColor: 'text-m3-error bg-m3-error-container/20',
    },
    {
      id: 2,
      title: 'Streetlight Outage',
      time: 'Reported yesterday',
      icon: 'lightbulb',
      status: 'Resolved',
      statusColor: 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/20',
      iconColor: 'text-m3-primary bg-m3-primary-container/20',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { ease: 'easeOut', duration: 0.35 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex-1 w-full bg-[#101415] text-[#e0e3e5] min-h-screen will-change-opacity"
    >
      <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-8 flex flex-col gap-10">
        
        {/* Hero Search Section */}
        <motion.section variants={itemVariants} className="text-center flex flex-col items-center gap-6 mt-4">
          <h1 className="font-display-lg text-display-lg text-m3-on-surface leading-tight">
            Namaste, Citizen. How can <span className="text-m3-secondary">CivicAI</span> help you today?
          </h1>
          <div className="w-full max-w-2xl relative group">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0F172A] border border-m3-outline-variant/30 rounded-full py-4 pl-6 pr-14 text-m3-on-surface focus:outline-none focus:border-m3-secondary focus:ring-2 focus:ring-m3-secondary/20 ai-glow transition-all font-body-lg text-body-lg"
              placeholder="Ask anything... 'Renew my driving license' or 'Report a pothole'"
            />
            <button className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full text-m3-secondary hover:text-m3-primary hover:bg-[#0F172A]/80 transition-all">
              <MaterialIcon name="send" className="transform group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </motion.section>

        {/* Quick Service Grid */}
        <motion.div variants={itemVariants}>
          <QuickServices onServiceClick={(actionId) => console.log('Action:', actionId)} />
        </motion.div>

        {/* Smart Analytics & Map Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          
          {/* Left Column: Analytics & Issues */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            
            {/* Smart Analytics / City Vitals */}
            <GlassCard glowing className="border-t-2 border-t-m3-secondary flex flex-col justify-between">
              <div>
                <h2 className="font-title-md text-title-md text-m3-on-surface mb-4 flex items-center gap-2">
                  <MaterialIcon name="auto_awesome" className="text-m3-secondary animate-pulse" />
                  City Vitals
                </h2>
                <div className="space-y-4">
                  {vitals.map((vital, idx) => (
                    <div
                      key={idx}
                      className="vital-row"
                    >
                      <span className="font-body-md text-body-md text-m3-on-surface-variant">{vital.name}</span>
                      <span className={`font-label-md text-label-md px-3 py-1 rounded-full border ${vital.color}`}>
                        {vital.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </GlassCard>

            {/* Nearby Issues */}
            <GlassCard className="flex flex-col justify-between">
              <div>
                <h2 className="font-title-md text-title-md text-m3-on-surface mb-4">Nearby Issues</h2>
                <div className="space-y-3">
                  {nearbyIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="nearby-issue-item group"
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-1 flex-shrink-0 ${issue.iconColor}`}>
                        <MaterialIcon name={issue.icon} size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="font-label-md text-label-md text-m3-on-surface group-hover:text-m3-primary transition-colors">
                          {issue.title}
                        </div>
                        <div className="font-label-sm text-label-sm text-m3-on-surface-variant mt-0.5">
                          {issue.time}
                        </div>
                      </div>
                      <span className={`font-label-sm text-label-sm px-2.5 py-0.5 rounded-full border self-start ${issue.statusColor}`}>
                        {issue.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Right Column: Map & Emergency */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Integrated Map */}
            <GlassCard className="overflow-hidden flex-1 relative min-h-[320px] sm:min-h-[400px] p-0 flex flex-col">
              {/* Background Map Simulation */}
              <div className="absolute inset-0 bg-[#0b0f10] pointer-events-none">
                <img
                  alt="Smart City View"
                  className="w-full h-full object-cover opacity-60 mix-blend-screen"
                  loading="lazy"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_S0RoDdNi8xodTYMJvu7jQtwvdouQZRDEuzVo8oB1Qk_ZVcMB3UVGCQegUTiPfBzu808VbgnNw_IA8zCbSKlGDc3OsjpKxZ0cizVEoBBz5Cjmks_jOij7rhFoJmPNt2DnBUqjlzvW0Ado8cZ0a8RZl3Gifoj7kwv3i1XeYRGz-Ito7HmrGOx6kiObOHCAsX55ohWUB6S2u7cGTXM1Sjuew9ewQ-AVONLilUOoRV5KuYTH2YGsEe2RreBxXCW206nYLrkNKnhCZnQ"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101415] via-transparent to-transparent" />
              </div>

              {/* Map Layer View Selector */}
              <div className="absolute top-4 right-4 bg-[#191c1e]/85 backdrop-blur-md rounded-lg p-1 border border-m3-outline-variant/20 flex gap-1 z-10">
                <button
                  onClick={() => setMapView('smart')}
                  className={`px-3 py-1.5 rounded-md font-label-sm text-label-sm transition-all ${
                    mapView === 'smart'
                      ? 'bg-m3-secondary text-m3-on-secondary shadow-sm'
                      : 'text-m3-on-surface hover:bg-m3-surface-container-high'
                  }`}
                >
                  Smart View
                </button>
                <button
                  onClick={() => setMapView('standard')}
                  className={`px-3 py-1.5 rounded-md font-label-sm text-label-sm transition-all ${
                    mapView === 'standard'
                      ? 'bg-m3-secondary text-m3-on-secondary shadow-sm'
                      : 'text-m3-on-surface hover:bg-m3-surface-container-high'
                  }`}
                >
                  Standard
                </button>
              </div>

              {/* Map Bottom Node Information Overlay */}
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-[#191c1e]/90 backdrop-blur-md rounded-lg border border-m3-outline-variant/20 flex justify-between items-center z-10">
                <div>
                  <div className="font-title-md text-title-md text-m3-on-surface">Mumbai-Neo Hub</div>
                  <div className="font-label-sm text-label-sm text-m3-secondary flex items-center gap-1.5 mt-1">
                    <MaterialIcon name="satellite_alt" size={16} className="animate-spin-[spin_8s_linear_infinite]" />
                    Orbital Data Node Active
                  </div>
                </div>
                <button className="w-10 h-10 rounded-full bg-m3-secondary-container text-m3-on-secondary-container flex items-center justify-center hover:scale-105 transition-transform shadow-secondary-glow border border-m3-secondary/20">
                  <MaterialIcon name="my_location" size={20} />
                </button>
              </div>
            </GlassCard>

            {/* Emergency Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button className="emergency-action-btn group border-m3-error/20 hover:bg-m3-error/5 hover:border-m3-error/40 focus:ring-m3-error">
                <div className="w-12 h-12 rounded-full bg-m3-error-container/20 flex items-center justify-center text-m3-error group-hover:scale-110 transition-transform">
                  <MaterialIcon name="local_hospital" filled />
                </div>
                <div>
                  <div className="font-label-md text-label-md text-m3-on-surface uppercase tracking-wider">Emergency Services</div>
                  <div className="font-body-md text-body-md text-m3-on-surface-variant">Tap to alert authorities</div>
                </div>
              </button>

              <button className="emergency-action-btn group border-saffron/20 hover:bg-saffron/5 hover:border-saffron/40 focus:ring-saffron">
                <div className="w-12 h-12 rounded-full bg-saffron/20 flex items-center justify-center text-saffron group-hover:scale-110 transition-transform">
                  <MaterialIcon name="support_agent" filled />
                </div>
                <div>
                  <div className="font-label-md text-label-md text-m3-on-surface uppercase tracking-wider">Helpline 112</div>
                  <div className="font-body-md text-body-md text-m3-on-surface-variant">24/7 Citizen Support</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Indian Civic Initiative Footer */}
        <footer className="w-full py-6 mt-6 border-t border-m3-outline-variant/10 flex flex-col md:flex-row justify-between items-center gap-4 text-m3-outline">
          <div className="font-label-sm text-label-sm">
            © 2024 CivicAI. A Digital India Initiative.
          </div>
          <div className="flex flex-wrap justify-center gap-4 font-label-sm text-label-sm">
            <a href="#" className="hover:text-m3-on-surface transition-colors underline underline-offset-4 opacity-80 hover:opacity-100">Privacy Policy</a>
            <a href="#" className="hover:text-m3-on-surface transition-colors underline underline-offset-4 opacity-80 hover:opacity-100">Terms of Service</a>
            <a href="#" className="hover:text-m3-on-surface transition-colors underline underline-offset-4 opacity-80 hover:opacity-100">Government Portal</a>
            <a href="#" className="hover:text-m3-on-surface transition-colors underline underline-offset-4 opacity-80 hover:opacity-100">Compliance</a>
          </div>
        </footer>

      </div>
    </motion.div>
  );
}
