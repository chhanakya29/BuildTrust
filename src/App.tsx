import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from './lib/utils';
import SplashScreen from './screens/SplashScreen';
import RoleSelection from './screens/RoleSelection';
import AuthScreen from './screens/AuthScreen';
import CustomerHome from './screens/CustomerHome';
import WorkerProfile from './screens/WorkerProfile';
import BookingFlow from './screens/BookingFlow';
import ChatScreen from './screens/ChatScreen';
import PostJob from './screens/PostJob';
import WorkerDashboard from './screens/WorkerDashboard';
import ContractorModule from './screens/ContractorModule';
import PlatformProfile from './screens/PlatformProfile';
import AdminPortal, { resolveCommissionForRole } from './screens/AdminPortal';
import Layout from './components/Layout';
import * as Icons from 'lucide-react';
import { MOCK_WORKERS } from './constants/mockData';
import { supabase, logout as supabaseLogout } from '../utils/supabase';
import MapSearch from './screens/MapSearch';
import LiveTracking from './screens/LiveTracking';
import MapComponent, { MapMarkerData } from './components/MapComponent';

const WORKER_ROUTE: [number, number][] = [
  [78.3600, 17.4600], // Step 0
  [78.3620, 17.4580], // Step 1
  [78.3645, 17.4555], // Step 2
  [78.3670, 17.4530], // Step 3
  [78.3695, 17.4510], // Step 4
  [78.3720, 17.4495], // Step 5
  [78.3745, 17.4488], // Step 6
  [78.3770, 17.4485], // Step 7
  [78.3795, 17.4484], // Step 8
  [78.3814, 17.4483]  // Step 9 (Destination)
];

export function generateRoute(start: [number, number], end: [number, number], steps: number = 10): [number, number][] {
  const route: [number, number][] = [];
  const dLng = end[0] - start[0];
  const dLat = end[1] - start[1];
  const perpLng = -dLat;
  const perpLat = dLng;

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    let lng = start[0] + dLng * t;
    let lat = start[1] + dLat * t;
    
    if (i > 0 && i < steps - 1) {
      const offsetMagnitude = 0.15 * Math.sin(t * Math.PI);
      const zigZag = i % 2 === 0 ? 1 : -1;
      lng += perpLng * offsetMagnitude * zigZag;
      lat += perpLat * offsetMagnitude * zigZag;
    }
    route.push([lng, lat]);
  }
  return route;
}

type AppState = 
  | 'splash' 
  | 'role-selection' 
  | 'auth' 
  | 'home' 
  | 'worker-profile' 
  | 'booking' 
  | 'chat'
  | 'post-job'
  | 'worker-dashboard' 
  | 'contractor-hub'
  | 'admin'
  | 'map-search'
  | 'live-tracking';

export default function App() {
  const [state, setState] = React.useState<AppState>('splash');
  const [role, setRole] = React.useState<'customer' | 'worker'>('customer');
  const [activeTab, setActiveTab] = React.useState('home');
  const [selectedWorkerId, setSelectedWorkerId] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [workerPrimarySkill, setWorkerPrimarySkill] = React.useState(() => {
    const saved = localStorage.getItem('bt_worker_primary_skill');
    return saved || 'Senior Mason';
  });
  const [bookings, setBookings] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_bookings');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedWorkerJob, setSelectedWorkerJob] = React.useState<any | null>(null);
  const [reviewBookingId, setReviewBookingId] = React.useState<string | null>(null);
  const [reviewRating, setReviewRating] = React.useState<number>(5);
  const [reviewComment, setReviewComment] = React.useState<string>('');
  const [reviewWebsiteComment, setReviewWebsiteComment] = React.useState<string>('');
  const [reviewWebsiteRating, setReviewWebsiteRating] = React.useState<number>(5);
  const [notifications, setNotifications] = React.useState<any[]>([]);
  const [session, setSession] = React.useState<any>(null);
  const [selectedTrackingBookingId, setSelectedTrackingBookingId] = React.useState<string | null>(null);
  const [selectedTrackingWorkerId, setSelectedTrackingWorkerId] = React.useState<string | null>(null);
  const [navStatus, setNavStatus] = React.useState<'idle' | 'navigating' | 'arrived'>('idle');
  const [navIndex, setNavIndex] = React.useState<number>(0);

  // Dynamic route for selectedWorkerJob
  const workerJobRoute = React.useMemo(() => {
    if (!selectedWorkerJob) return WORKER_ROUTE;
    const startLat = selectedWorkerJob.workerStartLat || selectedWorkerJob.workerLat || (selectedWorkerJob.customerLat + 0.005);
    const startLng = selectedWorkerJob.workerStartLng || selectedWorkerJob.workerLng || (selectedWorkerJob.customerLng + 0.005);
    const endLat = selectedWorkerJob.customerLat || 17.4483;
    const endLng = selectedWorkerJob.customerLng || 78.3814;
    return generateRoute([startLng, startLat], [endLng, endLat], 10);
  }, [selectedWorkerJob]);

  // Synchronize navIndex and navStatus when selectedWorkerJob changes
  React.useEffect(() => {
    if (!selectedWorkerJob) {
      setNavStatus('idle');
      setNavIndex(0);
    } else {
      const step = selectedWorkerJob.navStep || 0;
      setNavIndex(step);
      if (step >= workerJobRoute.length - 1) {
        setNavStatus('arrived');
      } else if (step > 0) {
        setNavStatus('navigating');
      } else {
        setNavStatus('idle');
      }
    }
  }, [selectedWorkerJob, workerJobRoute]);

  // Worker GPS Navigation Simulation Loop
  React.useEffect(() => {
    if (navStatus !== 'navigating' || !selectedWorkerJob) return;

    const interval = setInterval(() => {
      setNavIndex(prev => {
        const next = prev + 1;

        // Update bookings in localStorage
        const saved = localStorage.getItem('bt_bookings');
        if (saved) {
          const parsed = JSON.parse(saved);
          const updated = parsed.map((b: any) => 
            b.id === selectedWorkerJob.id ? { 
              ...b, 
              navStep: next, 
              workerLat: workerJobRoute[next]?.[1] || selectedWorkerJob.customerLat || 17.4483, 
              workerLng: workerJobRoute[next]?.[0] || selectedWorkerJob.customerLng || 78.3814 
            } : b
          );
          localStorage.setItem('bt_bookings', JSON.stringify(updated));
          
          // Sync with components state
          setBookings(updated);
          // Keep current modal job updated
          setSelectedWorkerJob(prevJob => prevJob ? { 
            ...prevJob, 
            navStep: next,
            workerLat: workerJobRoute[next]?.[1] || selectedWorkerJob.customerLat || 17.4483,
            workerLng: workerJobRoute[next]?.[0] || selectedWorkerJob.customerLng || 78.3814 
          } : null);
        }

        if (next >= workerJobRoute.length - 1) {
          clearInterval(interval);
          setNavStatus('arrived');
        }
        return next;
      });
    }, 3000); // 3 seconds per step

    return () => clearInterval(interval);
  }, [navStatus, selectedWorkerJob?.id, workerJobRoute]);

  const workerMapMarkers = React.useMemo(() => {
    if (!selectedWorkerJob) return [];
    
    // Customer site marker
    const custEl = document.createElement('div');
    custEl.className = 'relative flex items-center justify-center';
    custEl.innerHTML = `
      <div class="relative w-7 h-7 rounded-full bg-blue-100 border-2 border-blue-600 shadow-md flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      </div>
    `;
    // Customer site marker
    const custLat = selectedWorkerJob.customerLat || 17.4483;
    const custLng = selectedWorkerJob.customerLng || 78.3814;
    
    const custMarker: MapMarkerData = {
      id: 'cust-dest',
      latitude: custLat,
      longitude: custLng,
      element: custEl,
      popupText: 'Job Site'
    };

    // Worker marker
    const wrkEl = document.createElement('div');
    wrkEl.className = 'relative flex items-center justify-center';
    wrkEl.innerHTML = `
      <div class="absolute w-8 h-8 rounded-full bg-amber-400/30 animate-pulse"></div>
      <div class="relative w-7 h-7 rounded-full border-3 border-amber-500 bg-white shadow-md overflow-hidden flex items-center justify-center text-slate-800">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-amber-600 fill-amber-600 rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
      </div>
    `;
    const wrkMarker: MapMarkerData = {
      id: 'worker-loc',
      latitude: workerJobRoute[navIndex]?.[1] || 17.4600,
      longitude: workerJobRoute[navIndex]?.[0] || 78.3600,
      element: wrkEl,
      popupText: 'Your Location'
    };

    return [custMarker, wrkMarker];
  }, [selectedWorkerJob, navIndex, workerJobRoute]);

  const workerRemainingRoute = React.useMemo(() => {
    return workerJobRoute.slice(navIndex);
  }, [navIndex, workerJobRoute]);

  const workerCenterCoords = React.useMemo(() => {
    return workerJobRoute[navIndex] || [78.3600, 17.4600];
  }, [navIndex, workerJobRoute]);

  // Dynanmic list of workers synchronized with profile and administrator
  const [allWorkers, setAllWorkers] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    return saved ? JSON.parse(saved) : MOCK_WORKERS;
  });

  React.useEffect(() => {
    localStorage.setItem('bt_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Re-read occasionally on navigation to make sure pricing/details sync correctly
  React.useEffect(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    if (saved) {
      setAllWorkers(JSON.parse(saved));
    }
    const savedBookings = localStorage.getItem('bt_bookings');
    if (savedBookings) {
      setBookings(JSON.parse(savedBookings));
    }
  }, [state, activeTab]);

  const handleSplashFinish = () => setState('role-selection');
  
  const handleRoleSelect = (selectedRole: 'customer' | 'worker' | 'admin') => {
    if ((selectedRole as any) === 'admin') {
      setState('admin' as any);
    } else {
      setRole(selectedRole as any);
      setState('auth');
    }
  };

  React.useEffect(() => {
    let mounted = true;

    const syncGoogleUser = (session: any) => {
      if (!session || !session.user) return;
      try {
        const savedRole = localStorage.getItem('bt_user_role') as 'customer' | 'worker' | null || 'customer';
        const saved = localStorage.getItem('bt_registered_users');
        const users = saved ? JSON.parse(saved) : [];
        const userEmail = session.user.email;
        if (!userEmail) return;
        
        localStorage.setItem(savedRole === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email', userEmail);
        
        const existingIdx = users.findIndex((u: any) => u.email.trim().toLowerCase() === userEmail.trim().toLowerCase());
        if (existingIdx === -1) {
          users.push({
            email: userEmail,
            password: "",
            name: session.user.user_metadata?.full_name || userEmail.split('@')[0],
            phone: session.user.phone || "",
            role: savedRole,
            kycCompleted: true,
            createdAt: session.user.created_at || new Date().toISOString(),
            authMethod: 'google'
          });
          localStorage.setItem('bt_registered_users', JSON.stringify(users));
        } else {
          const existing = users[existingIdx];
          if (!existing.authMethod) {
            users[existingIdx] = {
              ...existing,
              authMethod: 'google',
              createdAt: existing.createdAt || session.user.created_at || new Date().toISOString()
            };
            localStorage.setItem('bt_registered_users', JSON.stringify(users));
          }
        }
      } catch (e) {
        console.error("Error syncing Google user session:", e);
      }
    };

    const restoreSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(data.session);
      if (data.session) {
        syncGoogleUser(data.session);
        const savedRole = localStorage.getItem('bt_user_role') as 'customer' | 'worker' | null;
        setRole(savedRole === 'worker' ? 'worker' : 'customer');
        setState(savedRole === 'worker' ? 'worker-dashboard' : 'home');
        if (window.location.pathname !== '/dashboard') {
          window.history.replaceState({}, '', '/dashboard');
        }
      } else if (window.location.pathname === '/dashboard') {
        window.history.replaceState({}, '', '/');
      }
    };

    const authStateChange = supabase.auth.onAuthStateChange((event, session) => {
      console.log(event, session);
      setSession(session);
      if (session) {
        syncGoogleUser(session);
        if (event === 'SIGNED_IN') {
          const savedRole = localStorage.getItem('bt_user_role') as 'customer' | 'worker' | null;
          setRole(savedRole === 'worker' ? 'worker' : 'customer');
          setState(savedRole === 'worker' ? 'worker-dashboard' : 'home');
        }
        if (window.location.pathname !== '/dashboard') {
          window.history.replaceState({}, '', '/dashboard');
        }
      } else {
        if (event === 'SIGNED_OUT') {
          setState('role-selection');
          if (window.location.pathname !== '/') {
            window.history.replaceState({}, '', '/');
          }
        }
      }
    });

    restoreSession();

    return () => {
      mounted = false;
      authStateChange?.data?.subscription?.unsubscribe?.();
    };
  }, []);

  const handleAuthComplete = () => {
    if (role === 'worker') {
      setState('worker-dashboard');
    } else {
      setState('home');
    }
  };

  const handleSelectWorker = (id: string) => {
    setSelectedWorkerId(id);
    setState('worker-profile');
  };

  const handleBookWorker = () => {
    setState('booking');
  };

  const handleChatWorker = (id: string) => {
    setSelectedWorkerId(id);
    setState('chat');
  };

  const handleBookingComplete = (bookingData: any) => {
    const saved = localStorage.getItem('bt_bookings');
    const parsed = saved ? JSON.parse(saved) : [];
    setBookings(parsed);

    if (bookingData && bookingData.bookingId) {
      const currentBk = parsed.find((b: any) => b.id === bookingData.bookingId);
      if (currentBk && currentBk.status === 'accepted') {
        setSelectedTrackingBookingId(bookingData.bookingId);
        setSelectedTrackingWorkerId(bookingData.workerId);
        setState('live-tracking');
        return;
      }
    }
    setActiveTab('bookings');
    setState('home');
  };

  const handleAcceptJob = (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'accepted' } : b));
    setNotifications(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Slot Booked!',
      message: 'You have successfully accepted the job.',
      time: 'Just now',
      type: 'success'
    }]);
  };

  const handleRejectJob = (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'rejected' } : b));
  };

  const handleCompleteJob = (bookingId: string) => {
    const bookingObj = bookings.find(b => b.id === bookingId);
    if (!bookingObj) return;

    const currentWorkerId = localStorage.getItem('bt_current_worker_id') || 'w1';
    let workerName = 'Rajesh Kumar';
    let workerRole = 'Mason';
    let foundWorker: any = null;
    const savedWorkers = localStorage.getItem('bt_admin_workers');
    if (savedWorkers) {
      const parsed = JSON.parse(savedWorkers);
      foundWorker = parsed.find((w: any) => w.id === currentWorkerId);
      if (foundWorker) {
        workerName = foundWorker.name;
        workerRole = foundWorker.role;
      }
    }

    // Determine Commission Rate dynamically
    let commRate: number | undefined = undefined;
    
    // Priority 1: Worker-specific override
    if (foundWorker && typeof foundWorker.commission === 'number') {
      commRate = foundWorker.commission;
    }
    
    // Priority 2: Category-specific commission
    if (commRate === undefined && foundWorker) {
      const catSaved = localStorage.getItem('bt_admin_category_commissions');
      if (catSaved) {
        const catCommissions = JSON.parse(catSaved);
        commRate = resolveCommissionForRole(foundWorker.role, catCommissions);
      }
    }
    
    // Priority 3: Base platform commission
    if (commRate === undefined) {
      const faresSaved = localStorage.getItem('bt_admin_fares');
      if (faresSaved) {
        const fares = JSON.parse(faresSaved);
        if (typeof fares.commissionPct === 'number') {
          commRate = fares.commissionPct;
        }
      }
    }
    
    // Priority 4: Default fallback
    if (commRate === undefined) {
      commRate = 10;
    }

    const totalAmt = bookingObj.total || 750;
    const commissionAmt = parseFloat((totalAmt * (commRate / 100)).toFixed(2));
    const workerShare = totalAmt - commissionAmt;

    // Save commission settlement into bt_admin_earnings
    const savedEarnings = localStorage.getItem('bt_admin_earnings');
    const earningsObj = savedEarnings ? JSON.parse(savedEarnings) : { totalEarnings: 0, history: [] };
    earningsObj.totalEarnings = parseFloat((earningsObj.totalEarnings + commissionAmt).toFixed(2));
    earningsObj.history.unshift({
      id: 'comm_' + Math.random().toString(36).substr(2, 9),
      bookingId: bookingId,
      workerId: currentWorkerId,
      workerName: workerName,
      workerRole: workerRole,
      customerName: bookingObj.customerName || 'Anonymous Customer',
      totalAmount: totalAmt,
      commissionRate: commRate,
      commissionAmount: commissionAmt,
      workerShare: workerShare,
      date: new Date().toISOString().split('T')[0]
    });
    localStorage.setItem('bt_admin_earnings', JSON.stringify(earningsObj));

    setBookings(prev => {
      const updated = prev.map(b => b.id === bookingId ? { ...b, status: 'Completed' } : b);
      localStorage.setItem('bt_bookings', JSON.stringify(updated));
      return updated;
    });

    const payoutKey = `bt_worker_payouts_${currentWorkerId}`;
    const savedPayouts = localStorage.getItem(payoutKey);
    const payoutsList = savedPayouts ? JSON.parse(savedPayouts) : [];
    payoutsList.unshift({
      id: 'pay_' + Math.random().toString(36).substr(2, 9),
      customer: bookingObj.customerName,
      date: new Date().toISOString().split('T')[0],
      amount: workerShare,
      type: 'Wages Released',
      desc: `Escrow payout net after ${commRate}% system commission`
    });
    localStorage.setItem(payoutKey, JSON.stringify(payoutsList));

    const jobsKey = `bt_worker_completed_jobs_${currentWorkerId}`;
    const savedJobs = localStorage.getItem(jobsKey);
    const completedList = savedJobs ? JSON.parse(savedJobs) : [];
    completedList.unshift({
      id: 'job_' + Math.random().toString(36).substr(2, 9),
      customer: bookingObj.customerName,
      date: bookingObj.date,
      role: workerRole,
      rating: 5.0,
      duration: bookingObj.dur || `${bookingObj.duration || 1} Day`,
      location: bookingObj.location
    });
    localStorage.setItem(jobsKey, JSON.stringify(completedList));

    const savedNotifications = localStorage.getItem('bt_notifications');
    const notificationsList = savedNotifications ? JSON.parse(savedNotifications) : [];
    notificationsList.unshift({
      id: Math.random().toString(36).substr(2, 9),
      title: 'Thank you for using BuildTrust!',
      text: `Your booked professional ${workerName} has completed the job successfully. The  payout of ₹${totalAmt} has been settled. We hope the experience was smooth and satisfactory. Please consider leaving a review for ${workerName} to help others make informed decisions. We look forward to serving you again for your future construction needs!`,
      time: 'Just now',
      read: false
    });
    localStorage.setItem('bt_notifications', JSON.stringify(notificationsList));

    alert(`🎉 Job completed successfully! Payout of ₹${workerShare} has been released to your payouts registry (commission ₹${commissionAmt} settled).`);
  };

  const handleSubmitWorkerReview = (bookingId: string) => {
    setBookings(prev => {
      const updated = prev.map(b => b.id === bookingId ? { ...b, reviewed: true, clientRating: reviewRating, clientComment: reviewComment } : b);
      localStorage.setItem('bt_bookings', JSON.stringify(updated));
      return updated;
    });

    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const saved = localStorage.getItem('bt_admin_workers');
    let workersList = saved ? JSON.parse(saved) : [...MOCK_WORKERS];
    
    let customerName = booking.customerName || 'Anonymous Customer';

    workersList = workersList.map((w: any) => {
      if (w.id === booking.workerId) {
        const currentCount = w.reviewsCount || 0;
        const currentRating = w.rating || 4.8;
        const nextCount = currentCount + 1;
        const nextRating = parseFloat((((currentRating * currentCount) + reviewRating) / nextCount).toFixed(1));
        
        const reviewsArr = w.reviews && Array.isArray(w.reviews) ? [...w.reviews] : [
          { id: 'rev-def-1', name: "Suresh Raina", rating: 5, comment: "Excellent work on the brick wall. Very professional and timely.", date: "2 days ago" },
          { id: 'rev-def-2', name: "Anjali Sharma", rating: 4, comment: "Good work, but was slightly late on the first day. Overall satisfied.", date: "1 week ago" }
        ];
        
        reviewsArr.unshift({
          id: 'rev_' + Math.random().toString(36).substr(2, 9),
          name: customerName,
          rating: reviewRating,
          comment: reviewComment,
          date: 'Just now'
        });

        return {
          ...w,
          rating: nextRating,
          reviewsCount: nextCount,
          reviews: reviewsArr
        };
      }
      return w;
    });

    localStorage.setItem('bt_admin_workers', JSON.stringify(workersList));
    setAllWorkers(workersList);

    // Website feedback processing
    if (reviewWebsiteComment.trim()) {
      const webSaved = localStorage.getItem('bt_website_feedback');
      const webList = webSaved ? JSON.parse(webSaved) : [
        { id: "web-def-1", name: "Aashish Gurnani", role: "Villa Builder, Sector 15 Noida", comment: "Absolutely amazing platform. Hired Rajesh Kumar for plastering. The Escrow payment mode gives absolute peace of mind. Highly recommended!", stars: 5 },
        { id: "web-def-2", name: "Pragati Deshmukh", role: "Manager, cyber park office", comment: "Hired daily carpenters to install team workstations. Direct chat interface let me check their prior plaster/carpentry photos easily. Simple & verified.", stars: 5 },
        { id: "web-def-3", name: "Vikram Sethi", role: "House Renovation Project", comment: "Building construction usually suffers from contractor delays and middleman commissions. BuiltTrust solved this elegantly. Direct wages, zero commission!", stars: 5 }
      ];
      webList.unshift({
        id: 'web-rev_' + Math.random().toString(36).substr(2, 9),
        name: customerName,
        role: `Customer, Noida Node`,
        comment: reviewWebsiteComment,
        stars: reviewWebsiteRating,
        date: 'Just now'
      });
      localStorage.setItem('bt_website_feedback', JSON.stringify(webList));
    }

    setReviewBookingId(null);
    setReviewRating(5);
    setReviewComment('');
    setReviewWebsiteComment('');
    setReviewWebsiteRating(5);

    alert('🎉 Thank you! Your review for the worker (and website feedback) has been submitted successfully.');
  };

  const handlePostJob = () => {
    setState('post-job');
  };

  const handleLogout = async () => {
    await supabaseLogout();
    setSession(null);
    localStorage.removeItem('bt_user_role');
    setState('role-selection');
    setActiveTab('home');
    if (window.location.pathname !== '/') {
      window.history.replaceState({}, '', '/');
    }
  };

  const filteredCustomerBookings = React.useMemo(() => {
    const customerEmail = localStorage.getItem('bt_current_customer_email');
    let customerName = 'John Doe';
    if (customerEmail) {
      const savedUsers = localStorage.getItem('bt_registered_users');
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        const found = parsed.find((u: any) => 
          u.email.trim().toLowerCase() === customerEmail.trim().toLowerCase() && 
          u.role === 'customer'
        );
        if (found && found.name) {
          customerName = found.name;
        }
      }
    }
    return bookings.filter((b: any) => {
      if (b.customerEmail && customerEmail) {
        return b.customerEmail.trim().toLowerCase() === customerEmail.trim().toLowerCase();
      }
      return b.customerName && b.customerName.trim().toLowerCase() === customerName.trim().toLowerCase();
    });
  }, [bookings, state, activeTab]);

  const renderScreen = () => {
    switch (state) {
      case 'splash':
        return <SplashScreen onFinish={handleSplashFinish} />;
      case 'role-selection':
        return <RoleSelection onSelect={handleRoleSelect} />;
      case 'auth':
        return <AuthScreen role={role} onBack={() => setState('role-selection')} onComplete={handleAuthComplete} />;
      case 'home':
        return (
          <Layout 
            activeTab={activeTab} 
            onTabChange={(tab) => {
              if (tab === 'map-search') {
                setState('map-search');
              } else {
                setActiveTab(tab);
              }
            }}
            role={role}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPostJob={handlePostJob}
          >
            {activeTab === 'home' && (
              <CustomerHome 
                onSelectWorker={handleSelectWorker} 
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenMapSearch={() => setState('map-search')}
              />
            )}
            {activeTab === 'bookings' && (
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-6">My Bookings</h2>
                {filteredCustomerBookings.length > 0 ? (
                  <div className="space-y-4">
                    {filteredCustomerBookings.map(booking => {
                      const worker = allWorkers.find(w => w.id === booking.workerId);
                      return (
                        <div key={booking.id} className="bg-white border border-slate-100 rounded-3xl p-5 card-shadow flex gap-4">
                          <img src={worker?.photo} className="w-16 h-16 rounded-2xl object-cover" />
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-slate-900">{worker?.name}</h4>
                                <p className="text-xs text-primary font-bold">{worker?.role}</p>
                              </div>
                              <span className={cn(
                                "text-[10px] font-bold px-2 py-1 rounded-full",
                                booking.status === 'pending' ? "bg-amber-50 text-amber-600" :
                                booking.status === 'accepted' ? "bg-green-50 text-green-600" :
                                booking.status === 'Completed' ? "bg-emerald-50 text-emerald-600" :
                                "bg-red-50 text-red-600"
                              )}>
                                {booking.status.toUpperCase()}
                              </span>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-3 text-slate-400 text-[10px]">
                              <div className="flex items-center gap-3">
                                <span>{booking.date}</span>
                                <span>•</span>
                                <span>{booking.location}</span>
                              </div>
                              {booking.status === 'Completed' && booking.reviewed && (
                                <span className="text-slate-500 font-bold italic truncate max-w-[200px]">
                                  ★ Reviewed: {booking.clientRating}★ ({booking.clientComment})
                                </span>
                              )}
                            </div>

                            {booking.status === 'accepted' && (
                              <button
                                onClick={() => {
                                  setSelectedTrackingBookingId(booking.id);
                                  setSelectedTrackingWorkerId(booking.workerId);
                                  setState('live-tracking');
                                }}
                                className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all w-fit flex items-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 cursor-pointer"
                              >
                                <Icons.Navigation className="w-3.5 h-3.5 animate-pulse" />
                                Track Worker Live
                              </button>
                            )}

                            {/* Review Action Trigger Button */}
                            {booking.status === 'Completed' && !booking.reviewed && reviewBookingId !== booking.id && (
                              <button
                                onClick={() => {
                                  setReviewBookingId(booking.id);
                                  setReviewRating(5);
                                  setReviewComment('');
                                }}
                                className="mt-4 bg-amber-400 hover:bg-amber-500 text-slate-950 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all w-fit"
                              >
                                ★ Rate & Review Professional
                              </button>
                            )}

                            {/* Review Form Box inside Card */}
                            {reviewBookingId === booking.id && (
                              <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                                <div>
                                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Rate Professional Quality</p>
                                  <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                      <button 
                                        key={star} 
                                        type="button"
                                        onClick={() => setReviewRating(star)}
                                        className="p-1"
                                      >
                                        <Icons.Star className={cn("w-6 h-6 transition-all", star <= reviewRating ? "text-amber-400 fill-amber-400 scale-110" : "text-slate-200")} />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Worker Comment</label>
                                  <textarea 
                                    placeholder="Tell us about the quality of work, speed, and behavior..."
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-150 rounded-2xl p-3 text-xs outline-none focus:border-primary focus:bg-white min-h-[60px] resize-none"
                                  />
                                </div>

                                <div className="border-t border-slate-100 pt-3 space-y-3">
                                  <div>
                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Rate BuildTrust Website (Optional)</p>
                                    <div className="flex gap-1">
                                      {[1, 2, 3, 4, 5].map(star => (
                                        <button 
                                          key={star} 
                                          type="button"
                                          onClick={() => setReviewWebsiteRating(star)}
                                          className="p-1"
                                        >
                                          <Icons.Star className={cn("w-5 h-5 transition-all", star <= reviewWebsiteRating ? "text-emerald-500 fill-emerald-500 scale-110" : "text-slate-200")} />
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Website Comment</label>
                                    <textarea 
                                      placeholder="How was your booking experience? Any suggestions for the website?"
                                      value={reviewWebsiteComment}
                                      onChange={(e) => setReviewWebsiteComment(e.target.value)}
                                      className="w-full bg-slate-50 border border-slate-150 rounded-2xl p-3 text-xs outline-none focus:border-primary focus:bg-white min-h-[60px] resize-none"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-2 justify-end pt-2 border-t border-slate-50">
                                  <button
                                    onClick={() => setReviewBookingId(null)}
                                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-bold uppercase tracking-wider"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleSubmitWorkerReview(booking.id)}
                                    className="px-3 py-2 bg-primary text-white rounded-xl text-[10px] font-bold uppercase tracking-wider shadow-md shadow-primary/20"
                                  >
                                    Submit Review
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-3xl p-8 text-center border-2 border-dashed border-slate-200">
                    <p className="text-slate-400 font-medium">No active bookings yet.</p>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'messages' && (
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-6">Messages</h2>
                <div className="space-y-4">
                  {allWorkers.slice(0, 3).map(worker => (
                    <div 
                      key={worker.id} 
                      onClick={() => handleChatWorker(worker.id)}
                      className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                      <img 
                        src={worker.photo} 
                        alt={worker.name} 
                        className="w-12 h-12 rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1">
                        <h4 className="font-bold text-sm">{worker.name}</h4>
                        <p className="text-xs text-slate-400">Hello, I'm available for the job...</p>
                      </div>
                      <span className="text-[10px] text-slate-400">10:30 AM</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'profile' && (
              <PlatformProfile 
                role="customer"
                bookings={bookings}
                setBookings={setBookings}
                onLogout={handleLogout}
                onSwitchRole={() => setState('role-selection')}
              />
            )}
          </Layout>
        );
      case 'worker-profile':
        return (
          <Layout 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            role={role} 
            onBack={() => setState('home')} 
            showBack
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPostJob={handlePostJob}
          >
            <WorkerProfile 
              workerId={selectedWorkerId!} 
              onBack={() => setState('home')} 
              onBook={handleBookWorker} 
              onChat={() => handleChatWorker(selectedWorkerId!)} 
            />
          </Layout>
        );
      case 'booking':
        return (
          <Layout 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            role={role} 
            onBack={() => setState('worker-profile')} 
            showBack
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPostJob={handlePostJob}
          >
            <BookingFlow 
              workerId={selectedWorkerId!} 
              onBack={() => setState('worker-profile')} 
              onComplete={handleBookingComplete}
              bookings={bookings}
              setBookings={setBookings}
            />
          </Layout>
        );
      case 'chat':
        return (
          <Layout 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            role={role} 
            onBack={() => setState('home')} 
            showBack
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPostJob={handlePostJob}
          >
            <ChatScreen workerId={selectedWorkerId!} onBack={() => setState('home')} />
          </Layout>
        );
      case 'worker-dashboard':
        return (
          <Layout 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            role={role}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPostJob={handlePostJob}
          >
            {activeTab === 'home' && (
              <WorkerDashboard 
                primarySkill={workerPrimarySkill} 
                bookings={bookings}
                onAccept={handleAcceptJob}
                onReject={handleRejectJob}
                notifications={notifications}
                onCompleteJob={handleCompleteJob}
              />
            )}
            {activeTab === 'bookings' && (
              <div className="p-6 max-w-4xl mx-auto w-full">
                <h2 className="text-2xl font-black text-slate-900 mb-6 uppercase tracking-wider">Accepted Jobs Registry</h2>
                
                {(() => {
                  const currentWorkerId = localStorage.getItem('bt_current_worker_id') || 'w1';
                  const workerBookings = bookings.filter(b => b.workerId === currentWorkerId && b.status === 'accepted');
                  
                  if (workerBookings.length === 0) {
                    return (
                      <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] p-12 text-center">
                        <Icons.Calendar className="w-12 h-12 text-slate-350 mx-auto mb-4" />
                        <p className="text-slate-500 font-bold text-base">No accepted bookings yet.</p>
                        <p className="text-xs text-slate-400 mt-1">Go live on the Home screen to receive new incoming client requests.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid gap-4 md:grid-cols-2">
                      {workerBookings.map(booking => (
                        <div 
                          key={booking.id} 
                          onClick={() => setSelectedWorkerJob(booking)}
                          className="bg-white border border-slate-100 rounded-3xl p-5 card-shadow flex gap-4 cursor-pointer hover:border-primary/30 transition-all hover:scale-[1.01] duration-300 animate-fade-in"
                        >
                          <div className="w-14 h-14 bg-primary/5 text-primary rounded-2xl flex items-center justify-center shrink-0">
                            <Icons.Calendar className="w-7 h-7" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <h4 className="font-extrabold text-slate-900 truncate">{booking.customerName}</h4>
                              <span className="text-[10px] font-black tracking-wider uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shrink-0">
                                Confirmed
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 truncate">{booking.location}</p>
                            <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 font-bold border-t border-slate-50 pt-3">
                              <span>Date: {booking.date}</span>
                              <span className="text-primary font-black">{booking.price || `₹${booking.total || 0}`}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Booking details modal */}
                {selectedWorkerJob && (
                  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-6 relative shadow-2xl flex flex-col max-h-[90vh]">
                      <button 
                        onClick={() => setSelectedWorkerJob(null)}
                        className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-full transition-all"
                      >
                        <Icons.X className="w-5 h-5" />
                      </button>

                      <div className="flex items-center gap-4 border-b border-slate-100 pb-5 mb-5 mt-2">
                        <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-bold text-xl uppercase shrink-0">
                          {selectedWorkerJob.customerName ? selectedWorkerJob.customerName[0] : 'C'}
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-slate-900">{selectedWorkerJob.customerName}</h4>
                          <span className="inline-block mt-0.5 text-[10px] font-black tracking-wider uppercase text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                            Active Booking
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-6 pr-1">
                        <div className="space-y-4">
                          <h5 className="text-[11px] uppercase tracking-widest text-slate-400 font-black">Escrow Booking Details</h5>
                          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Scheduled Date</p>
                              <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedWorkerJob.date}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Duration</p>
                              <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedWorkerJob.duration || selectedWorkerJob.dur || 1} Days</p>
                            </div>
                            <div className="col-span-2 mt-2 pt-2 border-t border-slate-200/50">
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Escrow Payout Value</p>
                              <p className="text-base font-black text-primary mt-0.5">{selectedWorkerJob.price || `₹${selectedWorkerJob.total || 0}`}</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h5 className="text-[11px] uppercase tracking-widest text-slate-400 font-black">Job Site Navigation Map</h5>
                          <div className="h-[220px] w-full border border-slate-100 rounded-3xl overflow-hidden relative shadow-inner">
                            <MapComponent 
                              center={workerCenterCoords}
                              zoom={14}
                              markers={workerMapMarkers}
                              routeCoordinates={workerRemainingRoute}
                              className="h-full w-full animate-fade-in"
                            />
                            {/* Follow navigation button overlay */}
                            <button
                              onClick={() => {
                                if (navStatus === 'arrived') return;
                                const newStatus = navStatus === 'idle' ? 'navigating' : 'idle';
                                setNavStatus(newStatus);

                                // Also update the booking in localStorage right away!
                                const saved = localStorage.getItem('bt_bookings');
                                if (saved) {
                                  const parsed = JSON.parse(saved);
                                  const updated = parsed.map((b: any) => 
                                    b.id === selectedWorkerJob.id ? { 
                                      ...b, 
                                      isNavigating: newStatus === 'navigating',
                                    } : b
                                  );
                                  localStorage.setItem('bt_bookings', JSON.stringify(updated));
                                  setBookings(updated);
                                }
                              }}
                              className={cn(
                                "absolute bottom-3 right-3 text-white p-2.5 rounded-xl shadow-lg active:scale-95 transition-all text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 z-20 pointer-events-auto cursor-pointer",
                                navStatus === 'idle' ? "bg-blue-600 hover:bg-blue-700" :
                                navStatus === 'navigating' ? "bg-amber-500 hover:bg-amber-600 animate-pulse" :
                                "bg-green-600 hover:bg-green-700"
                              )}
                            >
                              <Icons.Navigation className="w-3.5 h-3.5" />
                              {navStatus === 'idle' ? 'Start GPS' : navStatus === 'navigating' ? 'Pause GPS' : 'Arrived!'}
                            </button>
                          </div>
                          <div className="flex gap-3 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                            <Icons.MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-bold text-slate-800 leading-relaxed">{selectedWorkerJob.location}</p>
                              {navStatus === 'navigating' && (
                                <p className="text-[9px] text-blue-600 font-extrabold uppercase mt-1.5 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
                                  GPS: Driving towards site ({((WORKER_ROUTE.length - 1 - navIndex) * 0.2).toFixed(1)} km remaining)
                                </p>
                              )}
                              {navStatus === 'arrived' && (
                                <p className="text-[9px] text-green-600 font-extrabold uppercase mt-1.5 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                  GPS: Arrived at job site!
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="bg-amber-50 border border-amber-200/50 rounded-3xl p-4 flex gap-3 text-xs text-amber-800 leading-relaxed font-medium">
                          <Icons.Clock className="w-5 h-5 text-amber-600 shrink-0" />
                          <p>
                            Platform security escrow active. The funds are held in reserve and will be credited to your payouts registry as soon as the client marks job completion.
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-3">
                        <button
                          onClick={() => {
                            handleCompleteJob(selectedWorkerJob.id);
                            setSelectedWorkerJob(null);
                          }}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl font-bold text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all text-center uppercase tracking-wider flex items-center justify-center gap-2"
                        >
                          <Icons.CheckCircle2 className="w-4 h-4" /> Job Done
                        </button>
                        <div className="flex gap-3 w-full">
                          <button
                            onClick={() => setSelectedWorkerJob(null)}
                            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-all text-center uppercase tracking-wider"
                          >
                            Close Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'messages' && (
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-6">Client Chats</h2>
                <div className="space-y-4">
                  {['Client A', 'Client B', 'Client C'].map((client, i) => (
                    <div 
                      key={i} 
                      onClick={() => handleChatWorker('1')} // Using a dummy worker ID for demo
                      className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                      <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center text-accent font-bold">
                        {client[7]}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm">{client}</h4>
                        <p className="text-xs text-slate-400">I have a job for you...</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[10px] text-slate-400">09:15 AM</span>
                        <div className="w-5 h-5 bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center">1</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'profile' && (
              <PlatformProfile 
                role="worker"
                bookings={bookings}
                setBookings={setBookings}
                onLogout={handleLogout}
                onSwitchRole={() => setState('role-selection')}
                workerPrimarySkill={workerPrimarySkill}
                setWorkerPrimarySkill={(skill) => {
                  setWorkerPrimarySkill(skill);
                  localStorage.setItem('bt_worker_primary_skill', skill);
                }}
              />
            )}
          </Layout>
        );
      case 'contractor-hub':
        return (
          <Layout 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            role={role}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPostJob={handlePostJob}
          >
            <ContractorModule onBack={() => setState('worker-dashboard')} />
          </Layout>
        );
      case 'post-job':
        return (
          <Layout 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            role={role} 
            onBack={() => setState(role === 'worker' ? 'worker-dashboard' : 'home')} 
            showBack
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPostJob={handlePostJob}
          >
            <PostJob 
              onBack={() => setState(role === 'worker' ? 'worker-dashboard' : 'home')} 
              onPost={(job) => {
                setNotifications(prev => [...prev, {
                  id: Math.random().toString(36).substr(2, 9),
                  title: 'Job Posted',
                  message: `Your job "${job.title}" is now live!`,
                  time: 'Just now',
                  type: 'success'
                }]);
                setState(role === 'worker' ? 'worker-dashboard' : 'home');
              }} 
            />
          </Layout>
        );
      case 'map-search':
        return (
          <MapSearch 
            onBack={() => {
              setActiveTab('home');
              setState('home');
            }} 
            onBookWorker={(id) => {
              setSelectedWorkerId(id);
              setState('booking');
            }}
            workers={allWorkers}
          />
        );
      case 'live-tracking':
        return (
          <LiveTracking 
            bookingId={selectedTrackingBookingId!} 
            workerId={selectedTrackingWorkerId!} 
            onBack={() => {
              setActiveTab('bookings');
              setState('home');
            }} 
            onOpenChat={(id) => {
              setSelectedWorkerId(id);
              setState('chat');
            }}
          />
        );
      case 'admin':
        return <AdminPortal onBack={() => setState('role-selection')} />;
      default:
        return null;
    }
  };

  const isAuthOrSplash = ['splash', 'role-selection', 'auth'].includes(state);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-0 md:p-4 lg:p-8">
      <div className={cn(
        "w-full bg-white relative overflow-hidden transition-all duration-500",
        isAuthOrSplash 
          ? "max-w-md h-screen sm:h-[850px] sm:rounded-[3rem] shadow-2xl md:max-w-5xl md:h-[680px] lg:h-[780px] md:flex md:rounded-[2.5rem]" 
          : "min-h-screen max-w-[1440px] mx-auto w-full md:border-x md:border-slate-200/50 shadow-md flex flex-col justify-between"
      )}>
        {isAuthOrSplash && (
          <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-primary to-blue-900 text-white p-12 flex-col justify-between relative overflow-hidden select-none">
            {/* Background design accents */}
            <div className="absolute -top-12 -left-12 w-64 h-64 rounded-full bg-white/5 blur-3xl animate-pulse" />
            <div className="absolute -bottom-24 -right-12 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />
            
            {/* Header */}
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-white border border-white/20 shadow-md">
                <Icons.HardHat className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">BuildTrust</h1>
                <p className="text-[10px] text-blue-200 tracking-wider font-semibold uppercase">India's Skilled Hub</p>
              </div>
            </div>

            {/* Middle and Tagline */}
            <div className="space-y-6 relative z-10">
              <span className="bg-amber-400/20 text-amber-300 text-[10px] font-extrabold px-3 py-1 rounded-full border border-amber-400/30 tracking-wider uppercase inline-block">
                ★ Background Verified
              </span>
              <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white lg:text-5xl">
                Connecting you with India's best-trusted experts.
              </h2>
              <p className="text-blue-100 text-sm leading-relaxed max-w-md">
                Get certified, background-verified local masons, electrician pros, plumbers, painters, and carpenters. In-app secure escrow ensures payment is released details-wise only on complete job satisfaction!
              </p>
            </div>

            {/* Footer Features */}
            <div className="grid grid-cols-3 gap-4 relative z-10 border-t border-white/10 pt-8">
              <div>
                <p className="text-3xl font-extrabold text-white">10K+</p>
                <p className="text-[10px] text-blue-200 font-bold uppercase tracking-wider mt-1">Verified Pros</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-white">₹0</p>
                <p className="text-[10px] text-blue-200 font-bold uppercase tracking-wider mt-1">Brokerage Fee</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-yellow-400">4.9★</p>
                <p className="text-[10px] text-blue-200 font-bold uppercase tracking-wider mt-1">User Rating</p>
              </div>
            </div>
          </div>
        )}

        <div className={cn(
          "h-full flex flex-col",
          isAuthOrSplash ? "w-full md:w-1/2" : "w-full"
        )}>
          <AnimatePresence mode="wait">
            <motion.div
              key={state + activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full flex-1"
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
