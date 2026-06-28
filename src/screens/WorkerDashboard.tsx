import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Calendar, 
  MessageSquare, 
  User, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  XCircle,
  ChevronRight,
  Plus
} from 'lucide-react';
import { cn } from '../lib/utils';

interface WorkerDashboardProps {
  primarySkill?: string;
  bookings: any[];
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  notifications: any[];
  onCompleteJob?: (id: string) => void;
}

export default function WorkerDashboard({ 
  primarySkill = 'Senior Mason',
  bookings = [],
  onAccept,
  onReject,
  notifications = [],
  onCompleteJob
}: WorkerDashboardProps) {
  const [showNotifications, setShowNotifications] = React.useState(false);
  
  const [workerName, setWorkerName] = React.useState(() => {
    const savedWorkers = localStorage.getItem('bt_admin_workers');
    const currentId = localStorage.getItem('bt_current_worker_id');
    if (savedWorkers && currentId) {
      const parsed = JSON.parse(savedWorkers);
      const found = parsed.find((w: any) => w.id === currentId);
      if (found) return found.name;
    }
    const currentUserEmail = localStorage.getItem('bt_current_worker_email');
    if (currentUserEmail) {
      const savedUsers = localStorage.getItem('bt_registered_users');
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        const found = parsed.find((u: any) => 
          u.email.trim().toLowerCase() === currentUserEmail.trim().toLowerCase() && 
          u.role === 'worker'
        );
        if (found && found.name) return found.name;
      }
    }
    return 'Rajesh';
  });

  const [workerPhoto, setWorkerPhoto] = React.useState(() => {
    const savedWorkers = localStorage.getItem('bt_admin_workers');
    const currentId = localStorage.getItem('bt_current_worker_id');
    if (savedWorkers && currentId) {
      const parsed = JSON.parse(savedWorkers);
      const found = parsed.find((w: any) => w.id === currentId);
      if (found && found.photo) return found.photo;
    }
    return 'https://images.unsplash.com/photo-1540560485458-3470b4752ef1?w=400&h=400&fit=crop';
  });

  const inviteCode = React.useMemo(() => {
    const namePart = (workerName || 'USER').split(' ')[0].toUpperCase();
    let sum = 0;
    const emailStr = localStorage.getItem('bt_current_worker_email') || 'rajesh';
    for (let i = 0; i < emailStr.length; i++) {
      sum += emailStr.charCodeAt(i);
    }
    const codeNum = (sum % 9000) + 1000;
    return `BT-${namePart}-${codeNum}`;
  }, [workerName]);
  
  // Go Live offline/online state
  const [isLive, setIsLive] = React.useState(() => {
    const saved = localStorage.getItem('bt_worker_is_live');
    return saved !== 'false';
  });

  const toggleLiveStatus = () => {
    setIsLive(prev => {
      const next = !prev;
      localStorage.setItem('bt_worker_is_live', String(next));
      return next;
    });
  };

  // Referral Reward from Admin settings
  const adminRewards = React.useMemo(() => {
    const saved = localStorage.getItem('bt_admin_referral_rewards');
    return saved ? JSON.parse(saved) : {
      customerAmount: 150,
      workerAmount: 250
    };
  }, []);

  // State to track clicks on Earnings & Jobs Done
  const [activeTabPanel, setActiveTabPanel] = React.useState<'none' | 'earnings' | 'jobsDone'>('none');

  const currentWorkerId = React.useMemo(() => {
    return localStorage.getItem('bt_current_worker_id') || 'w1';
  }, []);

  // Dynamic dynamic payouts state
  const [payoutsList, setPayoutsList] = React.useState<any[]>(() => {
    const key = `bt_worker_payouts_${currentWorkerId}`;
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
    if (currentWorkerId === 'w1') {
      return [
        { id: 'pay1', customer: 'Amit Sharma', date: '2026-06-14', amount: 3500, type: 'Wages Released', desc: 'Secure Escrow matching for Senior Mason' },
        { id: 'pay2', customer: 'Vijay Kumar', date: '2026-06-11', amount: 4200, type: 'Wages Released', desc: 'Completed masonry upgrade' },
        { id: 'pay3', customer: 'Rajesh Nair', date: '2026-06-08', amount: 250, type: 'Referral Cashback', desc: 'Verified onboarding code verified by Admin' },
        { id: 'pay4', customer: 'Preeti Singh', date: '2026-06-02', amount: 4500, type: 'Wages Released', desc: 'Double reinforcement wall project' }
      ];
    }
    return [];
  });

  React.useEffect(() => {
    localStorage.setItem(`bt_worker_payouts_${currentWorkerId}`, JSON.stringify(payoutsList));
  }, [payoutsList, currentWorkerId]);

  // Dynamic jobs history state
  const [completedJobs, setCompletedJobs] = React.useState<any[]>(() => {
    const key = `bt_worker_completed_jobs_${currentWorkerId}`;
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
    if (currentWorkerId === 'w1') {
      return [
        { id: 'job1', customer: 'Amit Sharma', date: '2026-06-13 to 2026-06-14', role: 'Senior Mason', rating: 5.0, duration: '2 Days', location: 'Sector 78, Noida' },
        { id: 'job2', customer: 'Vijay Kumar', date: '2026-06-10 to 2026-06-11', role: 'Senior Mason', rating: 4.8, duration: '2 Days', location: 'D-56, Indirapuram' },
        { id: 'job3', customer: 'Preeti Singh', date: '2026-06-01 to 2026-06-02', role: 'Senior Mason', rating: 5.0, duration: '2 Days', location: 'Golf Course, Noida' }
      ];
    }
    return [];
  });

  React.useEffect(() => {
    localStorage.setItem(`bt_worker_completed_jobs_${currentWorkerId}`, JSON.stringify(completedJobs));
  }, [completedJobs, currentWorkerId]);

  // Referral interaction code invite form
  const [refEmail, setRefEmail] = React.useState('');
  const [refName, setRefName] = React.useState('');

  const handleReferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refName || !refEmail) return;

    // Create a pending referral in localStorage
    const saved = localStorage.getItem('bt_pending_referrals');
    const referrals = saved ? JSON.parse(saved) : [];

    const newRef = {
      id: 'ref-' + Date.now().toString().slice(-4),
      email: refEmail.trim(),
      friendName: refName.trim(),
      referrerRole: 'worker',
      amount: adminRewards.workerAmount,
      status: 'pending'
    };

    referrals.push(newRef);
    localStorage.setItem('bt_pending_referrals', JSON.stringify(referrals));

    alert(`Congratulations! Under Admin Protocol, referral invitation was sent to ${refEmail}. The ₹${adminRewards.workerAmount} reward will be credited directly to your payouts log when they log in/verify with this email!`);
    
    setRefName('');
    setRefEmail('');
  };

  // Sum up total earnings
  const totalEarningsAmt = payoutsList.reduce((sum: number, item: any) => sum + item.amount, 0);

  const currentId = localStorage.getItem('bt_current_worker_id') || 'w1';
  const pendingBookings = isLive ? bookings.filter(b => b.workerId === currentId && b.status === 'pending') : [];
  const acceptedBookings = bookings.filter(b => b.workerId === currentId && b.status === 'accepted');

  return (
    <div className="flex flex-col h-full bg-white pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-6 bg-white sticky top-0 z-10 border-b border-slate-50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Worker Dashboard</h2>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <p className="text-sm text-slate-500 font-medium">Welcome back, {workerName}! • <span className="text-primary">{primarySkill}</span></p>
              
              {/* Go Live Toggle / Online Status Indicator */}
              <button 
                onClick={toggleLiveStatus}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all shadow-sm",
                  isLive 
                    ? "bg-green-50 text-green-700 border border-green-200" 
                    : "bg-red-50 text-red-600 border border-red-200"
                )}
              >
                <span className={cn("w-2 h-2 rounded-full", isLive ? "bg-green-500 animate-pulse" : "bg-red-400")} />
                {isLive ? 'GO LIVE: ONLINE' : 'GO LIVE: OFFLINE'}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 self-end md:self-auto">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center relative hover:bg-slate-100 transition-colors"
              >
                <Icons.Bell className="w-5 h-5 text-slate-600" />
                {notifications.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-white" />
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-slate-50 flex items-center justify-between">
                      <h4 className="font-bold text-slate-900">Notifications</h4>
                      <span className="text-[10px] font-bold text-primary">{notifications.length} New</span>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map(notif => (
                          <div key={notif.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
                            <div className="flex gap-3">
                              <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                notif.type === 'booking' ? "bg-blue-50 text-blue-600" : "bg-green-50 text-green-600"
                              )}>
                                {notif.type === 'booking' ? <Icons.Calendar className="w-4 h-4" /> : <Icons.CheckCircle2 className="w-4 h-4" />}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-900">{notif.title}</p>
                                <p className="text-[10px] text-slate-500 mt-0.5">{notif.message}</p>
                                <p className="text-[8px] text-slate-400 mt-1">{notif.time}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center">
                          <p className="text-xs text-slate-400">No new notifications</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-primary/20">
              <img 
                src={workerPhoto} 
                alt="Profile" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
 
        {/* Interactive Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setActiveTabPanel(activeTabPanel === 'earnings' ? 'none' : 'earnings')}
            className={cn(
              "p-5 rounded-3xl text-left transition-all duration-300 transform active:scale-95 group relative overflow-hidden flex flex-col justify-between h-32",
              activeTabPanel === 'earnings'
                ? "bg-primary text-white shadow-2xl scale-[1.02] ring-4 ring-primary/20" 
                : "bg-primary text-white shadow-lg shadow-primary/10 hover:shadow-xl"
            )}
          >
            <div className="flex items-center justify-between w-full">
              <TrendingUp className="w-5 h-5 text-blue-200" />
              <span className="text-[9px] font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full tracking-wider uppercase">
                {activeTabPanel === 'earnings' ? 'Viewing Logs ✓' : 'Click to View'}
              </span>
            </div>
            <div>
              <p className="text-[11px] text-blue-100 font-bold uppercase tracking-wider">Total Earnings</p>
              <p className="text-2xl font-black font-sans leading-none mt-1">₹{totalEarningsAmt.toLocaleString('en-IN')}</p>
            </div>
          </button>

          <button 
            onClick={() => setActiveTabPanel(activeTabPanel === 'jobsDone' ? 'none' : 'jobsDone')}
            className={cn(
              "p-5 rounded-3xl text-left transition-all duration-300 transform active:scale-95 group relative overflow-hidden flex flex-col justify-between h-32",
              activeTabPanel === 'jobsDone'
                ? "bg-slate-900 text-white shadow-2xl scale-[1.02] ring-4 ring-slate-800/60" 
                : "bg-slate-900 text-white shadow-lg shadow-slate-900/10 hover:shadow-xl"
            )}
          >
            <div className="flex items-center justify-between w-full">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span className="text-[9px] font-extrabold bg-white/10 px-2.5 py-0.5 rounded-full tracking-wider uppercase">
                {activeTabPanel === 'jobsDone' ? 'Viewing Logs ✓' : 'Click to View'}
              </span>
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Jobs Done</p>
              <p className="text-2xl font-black font-sans leading-none mt-1">{completedJobs.length} Projects</p>
            </div>
          </button>
        </div>

        {/* Sliding detail panels below interactive cards */}
        <AnimatePresence>
          {activeTabPanel === 'earnings' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mt-4"
            >
              <div className="bg-slate-50 border border-slate-150 rounded-3xl p-5 shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-900 font-mono tracking-wider">Earnings Wage Ledger History</h4>
                    <p className="text-[10px] text-slate-500">Breakdown of released escrow payroll matches and referral cashbacks</p>
                  </div>
                  <button 
                    onClick={() => setActiveTabPanel('none')}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 bg-white border border-slate-250 shadow-sm px-2.5 py-1 rounded-xl"
                  >
                    Hide
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {payoutsList.map((p: any) => (
                    <div key={p.id} className="bg-white border border-slate-150 p-4 rounded-2xl flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={cn(
                            "text-[8px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wide",
                            p.type === 'Referral Cashback' ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                          )}>
                            {p.type}
                          </span>
                          <span className="text-[10px] font-bold text-slate-700">{p.customer}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">{p.desc}</p>
                        <p className="text-[9px] text-slate-400 mt-1 font-mono">{p.date}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-emerald-600">+ ₹{p.amount}</span>
                        <span className="block text-[8px] font-semibold text-slate-400 mt-0.5">Released Escrow</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTabPanel === 'jobsDone' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mt-4"
            >
              <div className="bg-slate-50 border border-slate-150 rounded-3xl p-5 shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-900 font-mono tracking-wider">Verified Completion Dates History</h4>
                    <p className="text-[10px] text-slate-500">Official log of projects completed and rated by authenticated Noida client IDs</p>
                  </div>
                  <button 
                    onClick={() => setActiveTabPanel('none')}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 bg-white border border-slate-250 shadow-sm px-2.5 py-1 rounded-xl"
                  >
                    Hide
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {completedJobs.map((j) => (
                    <div key={j.id} className="bg-white border border-slate-150 p-4 rounded-2xl flex items-center justify-between gap-4">
                      <div>
                        <h5 className="text-xs font-bold text-slate-900 uppercase tracking-tight">{j.customer}</h5>
                        <p className="text-[10px] text-slate-500 mt-0.5">Role: {j.role} • {j.location}</p>
                        <div className="flex items-center gap-1.5 mt-2">
                          <span className="text-[9px] text-slate-400 font-mono">Date Logged:</span>
                          <span className="text-[9px] text-slate-700 font-extrabold">{j.date}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="flex items-center gap-0.5 justify-end">
                          <span className="text-xs font-black text-amber-500">★</span>
                          <span className="text-xs font-black text-slate-900">{j.rating}</span>
                        </div>
                        <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold mt-1 inline-block">
                          {j.duration} Work
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 overflow-y-auto px-6 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content (Left/Center) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Go Live standby block if Offline */}
            {!isLive ? (
              <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center py-16">
                <div className="w-16 h-16 bg-amber-400/20 text-amber-700 rounded-full flex items-center justify-center mb-4 ring-8 ring-amber-400/10">
                  <Icons.Power className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-slate-900 uppercase">You are currently Offline</h3>
                <p className="text-xs text-slate-500 leading-normal max-w-md mt-2">
                  Daily matching requests are suppressed while offline. Turn on your online matching beacon status to connect with live client assignments near you.
                </p>
                <button 
                  onClick={() => setIsLive(true)}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-2xl text-xs uppercase tracking-wider mt-5 transition-all shadow-md active:scale-95"
                >
                  Activate Live Radar Now
                </button>
              </div>
            ) : (
              <>
                {/* New Requests */}
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900">New Requests</h3>
                    <span className="bg-accent text-white text-[10px] font-bold px-2 py-1 rounded-full">
                      {pendingBookings.length} New
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingBookings.length > 0 ? (
                      pendingBookings.map(booking => (
                        <JobRequestCard 
                          key={booking.id}
                          customer={booking.customerName}
                          location={booking.location}
                          date={booking.date}
                          duration={`${booking.duration} Day${booking.duration > 1 ? 's' : ''}`}
                          price={booking.price}
                          onAccept={() => onAccept(booking.id)}
                          onReject={() => onReject(booking.id)}
                        />
                      ))
                    ) : (
                      <div className="col-span-full py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
                        <Icons.Inbox className="w-10 h-10 text-slate-300 mb-2" />
                        <p className="text-sm text-slate-400 font-medium">No new job requests near Noida UP</p>
                      </div>
                    )}
                  </div>
                </section>

                {/* Upcoming Jobs */}
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-900">Upcoming Jobs</h3>
                    <button className="text-primary text-sm font-bold">View All</button>
                  </div>
                  <div className="space-y-4">
                    {acceptedBookings.length > 0 ? (
                      acceptedBookings.map(booking => (
                        <UpcomingJobCard 
                          key={booking.id}
                          customer={booking.customerName}
                          location={booking.location}
                          date={booking.date}
                          status="Confirmed"
                          onComplete={() => onCompleteJob?.(booking.id)}
                        />
                      ))
                    ) : (
                      <div className="py-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
                        <p className="text-sm text-slate-400 font-medium">No upcoming jobs scheduled</p>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

          </div>

          {/* Sidebar (Right) */}
          <div className="space-y-8">
            
            {/* REFER AN WORKER & GET CASHBACK (Admin Settled Amount) */}
            <section className="bg-amber-400 p-6 rounded-3xl shadow-xl relative overflow-hidden group">
              {/* Decorative nodes */}
              <div className="absolute right-0 top-0 bg-amber-500 w-16 h-16 rounded-full transform translate-x-4 -translate-y-4 filter blur opacity-60" />
              
              <div className="relative">
                <div className="flex flex-col gap-1">
                  <span className="text-[8px] bg-slate-950 text-amber-400 font-black px-2.5 py-1 rounded w-fit uppercase tracking-wider">
                    Verified Referral Program
                  </span>
                  
                </div>
                <h4 className="text-lg font-black text-slate-950 uppercase mt-2 leading-tight">
                  Refer Helper & Earn ₹{adminRewards.workerAmount} Cashback!
                </h4>
                <p className="text-xs text-slate-900 leading-normal mt-1 opacity-90">
                  Invite verified daily wage professionals to Noida registry. Receive immediate wallet credit when they register.
                </p>

                <div className="mt-4 bg-white/40 p-3 rounded-2xl border border-white/20">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-900 uppercase font-bold tracking-wider">Your Invite Code</span>
                    <span className="text-xs font-mono font-black text-slate-950 select-all">{inviteCode}</span>
                  </div>
                </div>

                <form onSubmit={handleReferSubmit} className="mt-4 space-y-2">
                  <input 
                    type="text" 
                    placeholder="Helper's Full Name"
                    required
                    value={refName}
                    onChange={(e) => setRefName(e.target.value)}
                    className="w-full bg-white/70 border-0 placeholder-slate-700 text-slate-950 font-medium rounded-xl px-3 py-2 text-xs outline-none focus:bg-white"
                  />
                  <input 
                    type="email" 
                    placeholder="Helper's Email ID"
                    required
                    value={refEmail}
                    onChange={(e) => setRefEmail(e.target.value)}
                    className="w-full bg-white/70 border-0 placeholder-slate-700 text-slate-950 font-medium rounded-xl px-3 py-2 text-xs outline-none focus:bg-white"
                  />
                  <button 
                    type="submit"
                    className="w-full bg-slate-950 hover:bg-slate-900 text-white font-black py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all"
                  >
                    Send invitation & Get Cashback
                  </button>
                </form>
              </div>
            </section>

            {/* Profile Management */}
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Manage Profile</h3>
              <div className="grid grid-cols-1 gap-4">
                <button className="bg-slate-50 border border-slate-100 p-6 rounded-3xl flex items-center gap-4 active:scale-95 transition-all group">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <Plus className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-bold text-slate-900">Add Portfolio</span>
                    <span className="text-xs text-slate-400">Showcase your best work</span>
                  </div>
                </button>
                <button className="bg-slate-50 border border-slate-100 p-6 rounded-3xl flex items-center gap-4 active:scale-95 transition-all group">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-accent group-hover:bg-accent group-hover:text-white transition-all">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-bold text-slate-900">Availability</span>
                    <span className="text-xs text-slate-400">Manage your work days</span>
                  </div>
                </button>
              </div>
            </section>

            {/* Quick Tips */}
            <section className="bg-blue-50 rounded-3xl p-6 border border-blue-100">
              <h4 className="font-bold text-blue-900 mb-2">Pro Tip!</h4>
              <p className="text-xs text-blue-700 leading-relaxed">
                Workers with a complete portfolio get 3x more job requests. Upload your latest work images now!
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function JobRequestCard({ customer, location, date, duration, price, onAccept, onReject }: any) {
  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-5 card-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold">
            {customer.charAt(0)}
          </div>
          <div>
            <h4 className="font-bold text-slate-900">{customer}</h4>
            <div className="flex items-center gap-1 text-slate-400">
              <Icons.Clock className="w-3 h-3" />
              <span className="text-[10px] font-medium">{date}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-primary">{price}</p>
          <p className="text-[10px] text-slate-400 font-medium">{duration}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2 text-slate-500 mb-5">
        <div className="w-6 h-6 bg-slate-50 rounded-lg flex items-center justify-center">
          <Icons.MapPin className="w-3 h-3" />
        </div>
        <span className="text-xs font-medium">{location}</span>
      </div>

      <div className="flex gap-3">
        <button 
          onClick={onReject}
          className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Icons.XCircle className="w-4 h-4" /> Reject
        </button>
        <button 
          onClick={onAccept}
          className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          <Icons.CheckCircle2 className="w-4 h-4" /> Accept
        </button>
      </div>
    </div>
  );
}

function UpcomingJobCard({ customer, location, date, status, onComplete }: any) {
  return (
    <div className="bg-slate-50 border border-slate-100 rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-shadow">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm border border-slate-100 shrink-0">
          <Calendar className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-sm text-slate-900 truncate">{customer}</h4>
          <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{location} • {date}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
        <span className="text-[10px] font-black uppercase tracking-wider text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">{status}</span>
        {onComplete && (
          <button 
            onClick={onComplete}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-md shadow-emerald-600/10 active:scale-95 transition-all"
          >
            Job Done
          </button>
        )}
      </div>
    </div>
  );
}

import * as Icons from 'lucide-react';
