import React from 'react';
import { AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Users, 
  Briefcase, 
  Calendar, 
  TrendingUp, 
  Settings, 
  Search, 
  Check, 
  X, 
  UserMinus, 
  Lock, 
  UserCheck, 
  HelpCircle, 
  DollarSign, 
  Plus, 
  Sliders, 
  FileText, 
  Download, 
  MapPin, 
  Layers, 
  ExternalLink,
  MessageSquare,
  Gift,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Bell,
  Image,
  Upload,
  Coins
} from 'lucide-react';
import { cn } from '../lib/utils';
import { createJWT, verifyJWT } from '../lib/jwt';
import { MOCK_WORKERS } from '../constants/mockData';
import { supabase } from '../../utils/supabase';

//const ADMIN_EMAIL = 'admin@buildtrust.in';
const ADMIN_EMAIL = 'chhanakya29@gmail.com';
const ADMIN_PASSWORD = 'buildtrust123';
const ADMIN_LOGIN_ID = 'root-admin';
const ADMIN_SECRET = 'buildtrust-admin-secret-2026';
const ADMIN_JWT_STORAGE_KEY = 'bt_admin_jwt';

// Simulated database in memory of Admin so that changes apply immediately!
const INITIAL_WORKERS = [
  ...MOCK_WORKERS,
  {
    id: 'w10',
    name: 'Somesh Patnaik',
    role: 'Carpenter',
    rating: 4.8,
    reviewsCount: 31,
    location: 'Sector 45, Gurugram',
    experience: 6,
    pricePerDay: 750,
    skills: ['Modular Kitchens', 'Wooden Partition', 'Door Polishing'],
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    gallery: [],
    kycStatus: 'Pending',
    kycDocs: { aadhar: 'aadhar_somesh.jpg', license: 'license_somesh.jpg', livePic: 'selfie_somesh.jpg' },
    status: 'Active',
    commission: 10
  },
  {
    id: 'w11',
    name: 'Dilip Yadav',
    role: 'Electrician',
    rating: 4.5,
    reviewsCount: 19,
    location: 'Indirapuram, Ghaziabad',
    experience: 4,
    pricePerDay: 600,
    skills: ['Geyser Repair', 'House Wiring', 'DB Dressing'],
    photo: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=400&h=400&fit=crop',
    gallery: [],
    kycStatus: 'Pending',
    kycDocs: { aadhar: 'aadhar_dilip.jpg', license: 'license_dilip.jpg', livePic: 'selfie_dilip.jpg' },
    status: 'Active',
    commission: 10
  }
];

const INITIAL_CUSTOMERS = [
  { id: 'c1', name: 'John Doe', email: 'john.doe@gmail.com', phone: '+91 9876543210', walletBalance: 3500, numBookings: 8, status: 'Active' },
  { id: 'c2', name: 'Amit Roy', email: 'amit.roy@outlook.com', phone: '+91 9911223344', walletBalance: 1200, numBookings: 3, status: 'Active' },
  { id: 'c3', name: 'Preeti Sharma', email: 'preeti.s@designstudio.in', phone: '+91 9540332211', walletBalance: 8400, numBookings: 14, status: 'Active' },
  { id: 'c4', name: 'Sanjay Aggarwal', email: 'sanjay.aggarwal@hotmail.com', phone: '+91 9999111222', walletBalance: 0, numBookings: 1, status: 'Banned' }
];

const INITIAL_SERVICES = [
  { id: 's1', name: 'Mestri / Masons', hourlyRate: 150, dailyRate: 900, activeOffers: '10% off for 3+ days booking', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=200&h=150&fit=crop' },
  { id: 's2', name: 'Painters', hourlyRate: 120, dailyRate: 750, activeOffers: 'Free texture consultation inside Noida', image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=200&h=150&fit=crop' },
  { id: 's3', name: 'Electricians', hourlyRate: 100, dailyRate: 650, activeOffers: 'Zero safety check inspection fee', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=200&h=150&fit=crop' },
  { id: 's4', name: 'Carpenters', hourlyRate: 110, dailyRate: 700, activeOffers: 'No booking deposit on custom wooden work', image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=200&h=150&fit=crop' },
  { id: 's5', name: 'Plumbers', hourlyRate: 90, dailyRate: 550, activeOffers: 'Special monsoon health check', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=200&h=150&fit=crop' }
];

export default function AdminPortal({ onBack }: { onBack: () => void }) {
  // Login State
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [email, setEmail] = React.useState(ADMIN_EMAIL);
  const [password, setPassword] = React.useState('');
  const [loginError, setLoginError] = React.useState('');
  const [adminToken, setAdminToken] = React.useState<string | null>(null);
  const [activeDocPreview, setActiveDocPreview] = React.useState<{ title: string, url: string } | null>(null);

  // UI state
  const [activeTab, setActiveTab] = React.useState<'overview' | 'workers' | 'customers' | 'services' | 'fares' | 'bookings' | 'reports' | 'referrals' | 'offers' | 'tickets' | 'earnings'>('overview');
  
  // Real-time Database state
  const [workers, setWorkers] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    return saved ? JSON.parse(saved) : INITIAL_WORKERS;
  });

  const [customers, setCustomers] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_admin_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [registeredUsers, setRegisteredUsers] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_registered_users');
    const parsed = saved ? JSON.parse(saved) : [];
    return parsed.filter((u: any) => u.role === 'customer');
  });

  const [services, setServices] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_admin_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [fares, setFares] = React.useState({
    minBookingFee: 199,
    hourlyCharges: 120,
    dailyCharges: 750,
    commissionPct: 10,
    gstPct: 18,
    peakHourPricing: 1.2,
    festivalPricing: 1.15,
    surgePricing: 1.0
  });

  const [bookings, setBookings] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_bookings');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'b101', customerName: 'John Doe', workerName: 'Rajesh Kumar', role: 'Mason', date: '2026-06-16', dur: '2 Days', total: 1600, status: 'In Progress', location: 'Sector 15, Noida', hasChat: true },
      { id: 'b102', customerName: 'Amit Roy', workerName: 'Manoj Kumar', role: 'Painter', date: '2026-06-15', dur: '5 Hours', total: 600, status: 'Completed', location: 'Indirapuram, Ghaziabad', hasChat: false },
      { id: 'b103', customerName: 'Preeti Sharma', workerName: 'Sanjay Dutt', role: 'Carpenter', date: '2026-06-14', dur: '1 Day', total: 700, status: 'Completed', location: 'Vasant Kunj, Delhi', hasChat: true },
      { id: 'b104', customerName: 'John Doe', workerName: 'Dilip Yadav', role: 'Electrician', date: '2026-06-17', dur: '3 Hours', total: 300, status: 'Assigned', location: 'Gurugram, Sect 45', hasChat: false }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('bt_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Central platform tickets
  const [platformTickets, setPlatformTickets] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_platform_tickets');
    if (saved) {
      return JSON.parse(saved);
    } else {
      const initial = [
        { id: 'T-982', title: 'Need dispute resolution for delayed grout', category: 'Payment & Escrow', date: '2026-06-11', status: 'Resolved', userEmail: 'john.doe@gmail.com', userName: 'John Doe', userPhone: '+91 9876543210', userRole: 'customer' },
        { id: 'T-102', title: 'Verify team list update in Contractor Hub', category: 'Account Verification', date: '2026-06-15', status: 'Processing', userEmail: 'john.doe@gmail.com', userName: 'John Doe', userPhone: '+91 9876543210', userRole: 'customer' },
        { id: 'T-403', title: 'Wages unpaid for delayed plumbing in block-D Noida', category: 'Escrow Wages Release', date: '2026-06-13', status: 'Processing', userEmail: 'rajesh.paving@buildtrust.com', userName: 'Rajesh Kumar', userPhone: '+91 9988776655', userRole: 'worker' }
      ];
      localStorage.setItem('bt_platform_tickets', JSON.stringify(initial));
      return initial;
    }
  });

  const [disputes, setDisputes] = React.useState([
    { id: 'd1', bookingId: 'b101', customer: 'John Doe', worker: 'Rajesh Kumar', issue: 'Slight delay in second coat plastering, contractor dispute', status: 'Pending Investigation' }
  ]);

  // Search queries
  const [workerQuery, setWorkerQuery] = React.useState('');
  const [customerQuery, setCustomerQuery] = React.useState('');
  const [bookingQuery, setBookingQuery] = React.useState('');

  // Editing templates or adding modal state
  const [editWorkerId, setEditWorkerId] = React.useState<string | null>(null);
  const [editWorkerData, setEditWorkerData] = React.useState<any>(null);
  const [newService, setNewService] = React.useState({ name: '', hourlyRate: 100, dailyRate: 700, activeOffers: '', image: '' });

  // Reporting State
  const [reportType, setReportType] = React.useState<'daily' | 'monthly' | 'service_wise' | 'worker_earnings' | 'booking_stats'>('monthly');
  const [toastMessage, setToastMessage] = React.useState('');
  const [activeRefundBooking, setActiveRefundBooking] = React.useState<any | null>(null);
  const [refundCustAmt, setRefundCustAmt] = React.useState<number>(0);
  const [deductWorkerAmt, setDeductWorkerAmt] = React.useState<number>(0);

  const getWorkerNetEarnings = (workerId: string) => {
    const key = `bt_worker_payouts_${workerId}`;
    const saved = localStorage.getItem(key);
    if (!saved) return 0;
    try {
      const parsed = JSON.parse(saved);
      return parsed.reduce((sum: number, item: any) => sum + (item.amount || 0), 0);
    } catch {
      return 0;
    }
  };

  // Persist modifications
  React.useEffect(() => {
    localStorage.setItem('bt_admin_workers', JSON.stringify(workers));
  }, [workers]);

  React.useEffect(() => {
    localStorage.setItem('bt_admin_customers', JSON.stringify(customers));
  }, [customers]);

  React.useEffect(() => {
    localStorage.setItem('bt_admin_services', JSON.stringify(services));
  }, [services]);

  React.useEffect(() => {
    const savedToken = localStorage.getItem(ADMIN_JWT_STORAGE_KEY);
    if (savedToken) {
      verifyJWT(savedToken, ADMIN_SECRET).then((payload) => {
        if (payload && payload.sub === ADMIN_LOGIN_ID && payload.role === 'admin') {
          setIsAuthenticated(true);
          setAdminToken(savedToken);
        } else {
          localStorage.removeItem(ADMIN_JWT_STORAGE_KEY);
        }
      }).catch(() => {
        localStorage.removeItem(ADMIN_JWT_STORAGE_KEY);
      });
    }
  }, []);

  React.useEffect(() => {
    return () => {
      localStorage.removeItem(ADMIN_JWT_STORAGE_KEY);
    };
  }, []);

  const handleBack = () => {
    localStorage.removeItem(ADMIN_JWT_STORAGE_KEY);
    setAdminToken(null);
    setIsAuthenticated(false);
    onBack();
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLoginError('Email and password are required');
      return;
    }

    const validPassword = email.toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD;

    if (!validPassword) {
      setLoginError('Invalid admin credentials');
      return;
    }

    try {
      const token = await createJWT({ sub: ADMIN_LOGIN_ID, role: 'admin', email: ADMIN_EMAIL }, ADMIN_SECRET, 60 * 60);
      localStorage.setItem(ADMIN_JWT_STORAGE_KEY, token);
      setAdminToken(token);
      setIsAuthenticated(true);
      setLoginError('');
      triggerToast('Access granted!');
    } catch (error) {
      setLoginError('Unable to generate admin session token');
    }
  };

  // Synchronized variables for Categories commission, Banners, and referral structures
  const [categoryCommissions, setCategoryCommissions] = React.useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('bt_admin_category_commissions');
    return saved ? JSON.parse(saved) : {
      'Mestri / Masons': 12,
      'Painters': 15,
      'Electricians': 10,
      'Plumbers': 10,
      'Carpenters': 8
    };
  });
  React.useEffect(() => {
    localStorage.setItem('bt_admin_category_commissions', JSON.stringify(categoryCommissions));
  }, [categoryCommissions]);

  const [banners, setBanners] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_admin_banners');
    return saved ? JSON.parse(saved) : [
      {
        id: "off1",
        imageUrl: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=1000&q=80",
        title: "Flat 20% Off on Painting Services",
        description: "Verified premium painters with dust-free protection covers.",
        targetCategory: "Painters"
      },
      {
        id: "off2",
        imageUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1000&q=80",
        title: "Zero Safety Inspection Charge",
        description: "Experienced electricians for quick wiring fix & appliance repairs.",
        targetCategory: "Electricians"
      }
    ];
  });
  React.useEffect(() => {
    localStorage.setItem('bt_admin_banners', JSON.stringify(banners));
  }, [banners]);

  const [uploadedImageBase64, setUploadedImageBase64] = React.useState('');

  const [referralRewards, setReferralRewards] = React.useState(() => {
    const saved = localStorage.getItem('bt_admin_referral_rewards');
    return saved ? JSON.parse(saved) : {
      customerAmount: 150,
      workerAmount: 250
    };
  });
  React.useEffect(() => {
    localStorage.setItem('bt_admin_referral_rewards', JSON.stringify(referralRewards));
  }, [referralRewards]);

  // Sync tickets on tab switch or periodically
  React.useEffect(() => {
    const saved = localStorage.getItem('bt_platform_tickets');
    if (saved) {
      setPlatformTickets(JSON.parse(saved));
    }
  }, [activeTab]);

  // Metrics helper
  const totalCustomers = customers.length;
  const totalWorkers = workers.length;
  const activeWorkers = workers.filter(w => w.status === 'Active').length;
  const pendingKyc = workers.filter(w => w.kycStatus === 'Pending').length;
  const totalDisputes = platformTickets.filter(t => t.status !== 'Resolved').length;
  
  const handleApproveKyc = (id: string) => {
    setWorkers(prev => prev.map(w => w.id === id ? { ...w, kycStatus: 'Approved' } : w));
    triggerToast(`KYC Documents successfully approved for worker ID ${id}`);
  };

  const handleRejectKyc = (id: string) => {
    setWorkers(prev => prev.map(w => w.id === id ? { ...w, kycStatus: 'Rejected' } : w));
    triggerToast(`KYC Rejected & marked request for reupload.`);
  };

  const handleToggleSuspendWorker = (id: string) => {
    setWorkers(prev => prev.map(w => {
      if (w.id === id) {
        const nextStatus = w.status === 'Suspended' ? 'Active' : 'Suspended';
        return { ...w, status: nextStatus };
      }
      return w;
    }));
    triggerToast(`Worker status modified.`);
  };

  const handleToggleBlockWorker = (id: string) => {
    setWorkers(prev => prev.map(w => {
      if (w.id === id) {
        const nextStatus = w.status === 'Blocked' ? 'Active' : 'Blocked';
        return { ...w, status: nextStatus };
      }
      return w;
    }));
    triggerToast(`Worker security block updated.`);
  };

  const handleResetPassword = (id: string) => {
    triggerToast(`Password reset successfully requested. Sent reset code to registered address.`);
  };

  const handleForceLogout = (id: string) => {
    triggerToast(`Active session revoked. Worker has been force logged out.`);
  };

  const handleChangeWorkerCommission = (id: string, value: number) => {
    setWorkers(prev => prev.map(w => w.id === id ? { ...w, commission: value } : w));
    triggerToast(`Commission tier updated to ${value}% for this professional.`);
  };

  const handleSaveWorkerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editWorkerData) return;
    setWorkers(prev => prev.map(w => w.id === editWorkerData.id ? { ...editWorkerData } : w));
    setEditWorkerId(null);
    setEditWorkerData(null);
    triggerToast('Worker profile modifications saved successfully.');
  };

  // Dispute resolution
  const handleResolveDispute = (id: string) => {
    setDisputes(prev => prev.map(d => d.id === id ? { ...d, status: 'Resolved' } : d));
    triggerToast('Dispute resolved. Escrow compensation processed securely.');
  };

  // Fare overrides helper
  const handleFareOverride = (key: keyof typeof fares, value: number) => {
    setFares(prev => ({
      ...prev,
      [key]: value
    }));
    triggerToast(`Real-time Fare setting [${String(key)}] changed immediately to ${value}!`);
  };

  // Manually Assign Workers
  const handleAssignWorker = (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, workerName: 'Rajesh Kumar', status: 'Assigned' } : b));
    triggerToast(`Manual allocation complete. Rajesh Kumar matches scheduling constraints!`);
  };

  // Cancel Booking
  const handleCancelBooking = (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'Cancelled' } : b));
    triggerToast(`Booking ${bookingId} has been securely cancelled.`);
  };

  // Refund Payments
  const handleRefundBooking = (bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
      triggerToast(`Error: Booking ${bookingId} not found.`);
      return;
    }

    const totalAmt = booking.total || 0;
    const workerId = booking.workerId || 'w1';
    const workerObj = workers.find(w => w.id === workerId);
    const commPct = (workerObj && typeof workerObj.commission === 'number') ? workerObj.commission : (fares.commissionPct || 10);
    const calculatedWorkerShare = totalAmt - (totalAmt * commPct / 100);

    setActiveRefundBooking(booking);
    setRefundCustAmt(totalAmt);
    setDeductWorkerAmt(calculatedWorkerShare);
  };

  const handleConfirmRefund = () => {
    if (!activeRefundBooking) return;
    const booking = activeRefundBooking;
    const bookingId = booking.id;
    const workerId = booking.workerId || 'w1';

    // Update booking status and save refund parameters in state & localStorage
    const updatedBookings = bookings.map(b => b.id === bookingId ? { 
      ...b, 
      status: 'refunded',
      refundCustAmt: refundCustAmt,
      deductWorkerAmt: deductWorkerAmt
    } : b);
    setBookings(updatedBookings);
    localStorage.setItem('bt_bookings', JSON.stringify(updatedBookings));

    // Update global customer wallet balance
    const currentBalance = parseFloat(localStorage.getItem('bt_customer_wallet_balance') || '0');
    const newBalance = currentBalance + refundCustAmt;
    localStorage.setItem('bt_customer_wallet_balance', String(newBalance));

    // Add transaction to bt_customer_transactions
    const savedTx = localStorage.getItem('bt_customer_transactions');
    const transactionsList = savedTx ? JSON.parse(savedTx) : [];
    transactionsList.unshift({
      id: Math.random().toString(),
      type: 'refund',
      desc: `Admin Refund for booking #${bookingId}`,
      amount: refundCustAmt,
      date: new Date().toISOString().split('T')[0],
      status: 'Processed'
    });
    localStorage.setItem('bt_customer_transactions', JSON.stringify(transactionsList));

    // Update admin's view of customers
    const savedAdminCust = localStorage.getItem('bt_admin_customers');
    const adminCust = savedAdminCust ? JSON.parse(savedAdminCust) : INITIAL_CUSTOMERS;
    const existingIdx = adminCust.findIndex((ac: any) => ac.name.trim().toLowerCase() === booking.customerName.trim().toLowerCase());
    if (existingIdx !== -1) {
      adminCust[existingIdx].walletBalance = (adminCust[existingIdx].walletBalance || 0) + refundCustAmt;
      localStorage.setItem('bt_admin_customers', JSON.stringify(adminCust));
      setCustomers(adminCust);
    } else {
      adminCust.push({
        id: 'c_' + Math.random().toString(36).substr(2, 9),
        name: booking.customerName,
        email: booking.customerEmail || '',
        phone: '--',
        walletBalance: refundCustAmt,
        numBookings: 1,
        status: 'Active'
      });
      localStorage.setItem('bt_admin_customers', JSON.stringify(adminCust));
      setCustomers(adminCust);
    }

    // DEDUCT from the worker's earnings/payout registry in localStorage
    const payoutKey = `bt_worker_payouts_${workerId}`;
    const savedPayouts = localStorage.getItem(payoutKey);
    const payoutsList = savedPayouts ? JSON.parse(savedPayouts) : [];
    payoutsList.unshift({
      id: 'pay_deduct_' + Math.random().toString(36).substr(2, 9),
      customer: booking.customerName,
      date: new Date().toISOString().split('T')[0],
      amount: -deductWorkerAmt, // Negative deduction
      type: 'Dispute Clawback',
      desc: `Clawback deduction for booking #${bookingId} refund dispute`
    });
    localStorage.setItem(payoutKey, JSON.stringify(payoutsList));

    // ADD the deducted money to the admin's earnings
    const savedEarnings = localStorage.getItem('bt_admin_earnings');
    const earningsObj = savedEarnings ? JSON.parse(savedEarnings) : { totalEarnings: 0, history: [] };
    earningsObj.totalEarnings = parseFloat((earningsObj.totalEarnings + deductWorkerAmt).toFixed(2));
    earningsObj.history.unshift({
      id: 'comm_dispute_' + Math.random().toString(36).substr(2, 9),
      bookingId: bookingId,
      workerId: workerId,
      workerName: booking.workerName || 'Worker Pro',
      customerName: booking.customerName,
      totalAmount: booking.total,
      commissionAmount: deductWorkerAmt, // Platform profit
      type: 'Dispute Refund Clawback',
      date: new Date().toISOString().split('T')[0]
    });
    localStorage.setItem('bt_admin_earnings', JSON.stringify(earningsObj));

    // Trigger user notification
    const savedNotifications = localStorage.getItem('bt_notifications');
    const notificationsList = savedNotifications ? JSON.parse(savedNotifications) : [];
    notificationsList.unshift({
      id: Math.random().toString(36).substr(2, 9),
      title: 'Refund Processed',
      text: `Your refund of ₹${refundCustAmt} for booking #${bookingId} has been successfully processed to your wallet.`,
      time: 'Just now',
      read: false
    });
    localStorage.setItem('bt_notifications', JSON.stringify(notificationsList));

    triggerToast(`Refund processed: ₹${refundCustAmt} to Customer, ₹${deductWorkerAmt} clawed back from Worker.`);
    setActiveRefundBooking(null);
  };

  const handleDeleteRegisteredCustomer = (email: string) => {
    if (confirm(`Are you sure you want to permanently delete customer account "${email}"? This action cannot be undone and will erase all data.`)) {
      try {
        const saved = localStorage.getItem('bt_registered_users');
        const users = saved ? JSON.parse(saved) : [];
        const updatedUsers = users.filter((u: any) => u.email.trim().toLowerCase() !== email.trim().toLowerCase());
        localStorage.setItem('bt_registered_users', JSON.stringify(updatedUsers));
        setRegisteredUsers(updatedUsers.filter((u: any) => u.role === 'customer'));

        const savedAdminCust = localStorage.getItem('bt_admin_customers');
        const adminCust = savedAdminCust ? JSON.parse(savedAdminCust) : INITIAL_CUSTOMERS;
        const updatedAdminCust = adminCust.filter((c: any) => c.email.trim().toLowerCase() !== email.trim().toLowerCase());
        localStorage.setItem('bt_admin_customers', JSON.stringify(updatedAdminCust));
        setCustomers(updatedAdminCust);

        const currentCustomerEmail = localStorage.getItem('bt_current_customer_email');
        const currentWorkerEmail = localStorage.getItem('bt_current_worker_email');
        if (currentCustomerEmail && currentCustomerEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
          localStorage.removeItem('bt_current_customer_email');
          localStorage.removeItem('bt_user_role');
          supabase.auth.signOut();
        }
        if (currentWorkerEmail && currentWorkerEmail.trim().toLowerCase() === email.trim().toLowerCase()) {
          localStorage.removeItem('bt_current_worker_email');
          localStorage.removeItem('bt_user_role');
          supabase.auth.signOut();
        }

        triggerToast(`Customer ${email} successfully deleted.`);
      } catch (err) {
        console.error("Error deleting customer:", err);
        triggerToast("Failed to delete customer.");
      }
    }
  };

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'N/A';
      return d.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch {
      return 'N/A';
    }
  };

  const dailyReportData = React.useMemo(() => {
    const groups: Record<string, { date: string, count: number, gross: number, commission: number, refunded: number }> = {};
    bookings.forEach(b => {
      const date = b.date || 'Unknown';
      if (!groups[date]) {
        groups[date] = { date, count: 0, gross: 0, commission: 0, refunded: 0 };
      }
      
      const isRefunded = (b.status || '').toLowerCase() === 'refunded';
      const isCancelled = (b.status || '').toLowerCase() === 'cancelled';
      
      if (!isCancelled) {
        groups[date].count += 1;
        groups[date].gross += (b.total || 0);
        
        // original commission
        const workerObj = workers.find(w => w.id === b.workerId);
        const commPct = (workerObj && typeof workerObj.commission === 'number') ? workerObj.commission : (fares.commissionPct || 10);
        const commissionAmt = b.commissionAmt || ((b.total || 0) * commPct / 100);
        
        if (isRefunded) {
          const actualRefund = b.refundCustAmt !== undefined ? b.refundCustAmt : (b.total || 0);
          const actualDeduct = b.deductWorkerAmt !== undefined ? b.deductWorkerAmt : 0;
          groups[date].refunded += actualRefund;
          groups[date].commission += (commissionAmt + actualDeduct - actualRefund);
        } else if (b.status === 'Completed' || (b.status || '').toLowerCase() === 'completed') {
          groups[date].commission += commissionAmt;
        }
      }
    });
    return Object.values(groups).sort((a, b) => b.date.localeCompare(a.date));
  }, [bookings, fares.commissionPct, workers]);

  const monthlyReportData = React.useMemo(() => {
    const groups: Record<string, { month: string, count: number, gross: number, commission: number, refunded: number, gst: number }> = {};
    bookings.forEach(b => {
      const dateStr = b.date || '2026-06-16';
      const month = dateStr.substring(0, 7) || '2026-06';
      if (!groups[month]) {
        groups[month] = { month, count: 0, gross: 0, commission: 0, refunded: 0, gst: 0 };
      }
      
      const isRefunded = (b.status || '').toLowerCase() === 'refunded';
      const isCancelled = (b.status || '').toLowerCase() === 'cancelled';
      
      if (!isCancelled) {
        groups[month].count += 1;
        groups[month].gross += (b.total || 0);
        
        const workerObj = workers.find(w => w.id === b.workerId);
        const commPct = (workerObj && typeof workerObj.commission === 'number') ? workerObj.commission : (fares.commissionPct || 10);
        const commissionAmt = b.commissionAmt || ((b.total || 0) * commPct / 100);
        
        const gstPct = fares.gstPct || 18;
        const gstAmt = (b.total || 0) * (gstPct / 100);
        groups[month].gst += gstAmt;
        
        if (isRefunded) {
          const actualRefund = b.refundCustAmt !== undefined ? b.refundCustAmt : (b.total || 0);
          const actualDeduct = b.deductWorkerAmt !== undefined ? b.deductWorkerAmt : 0;
          groups[month].refunded += actualRefund;
          groups[month].commission += (commissionAmt + actualDeduct - actualRefund);
        } else if (b.status === 'Completed' || (b.status || '').toLowerCase() === 'completed') {
          groups[month].commission += commissionAmt;
        }
      }
    });
    return Object.values(groups).sort((a, b) => b.month.localeCompare(a.month));
  }, [bookings, fares.commissionPct, fares.gstPct, workers]);

  const serviceWiseReportData = React.useMemo(() => {
    const groups: Record<string, { service: string, count: number, gross: number, avgDailyRate: number }> = {};
    bookings.forEach(b => {
      const isCancelled = (b.status || '').toLowerCase() === 'cancelled';
      if (!isCancelled) {
        const role = b.role || 'General Helper';
        if (!groups[role]) {
          groups[role] = { service: role, count: 0, gross: 0, avgDailyRate: 0 };
        }
        groups[role].count += 1;
        groups[role].gross += (b.total || 0);
      }
    });
    const list = Object.values(groups);
    const totalCount = list.reduce((sum, item) => sum + item.count, 0) || 1;
    return list.map(item => ({
      ...item,
      pct: (item.count / totalCount) * 100,
      avgDailyRate: item.count > 0 ? parseFloat((item.gross / item.count).toFixed(2)) : 0
    })).sort((a, b) => b.gross - a.gross);
  }, [bookings]);

  const workerEarningsReportData = React.useMemo(() => {
    const groups: Record<string, { workerId: string, name: string, role: string, count: number, gross: number, commission: number }> = {};
    bookings.forEach(b => {
      const isCancelled = (b.status || '').toLowerCase() === 'cancelled';
      if (!isCancelled) {
        const wId = b.workerId || 'w1';
        const wName = b.workerName || 'Rajesh Kumar';
        const role = b.role || 'Mestri';
        if (!groups[wId]) {
          groups[wId] = { workerId: wId, name: wName, role, count: 0, gross: 0, commission: 0 };
        }
        
        const workerObj = workers.find(w => w.id === wId);
        const commPct = (workerObj && typeof workerObj.commission === 'number') ? workerObj.commission : (fares.commissionPct || 10);
        const commissionAmt = b.commissionAmt || ((b.total || 0) * commPct / 100);
        
        groups[wId].count += 1;
        groups[wId].gross += (b.total || 0);
        groups[wId].commission += commissionAmt;
        
        if ((b.status || '').toLowerCase() === 'refunded') {
          // If refunded, reduce the worker's earnings by the deduction amount clawed back
          const actualDeduct = b.deductWorkerAmt !== undefined ? b.deductWorkerAmt : (b.total - commissionAmt);
          // Represented as addition to platform commission / deduction from worker net
          groups[wId].commission += actualDeduct;
        }
      }
    });
    return Object.values(groups).map(item => {
      const net = item.gross - item.commission;
      const tds = net > 0 ? net * 0.01 : 0;
      return { ...item, net, tds };
    }).sort((a, b) => b.net - a.net);
  }, [bookings, workers, fares.commissionPct]);

  const bookingStatsReportData = React.useMemo(() => {
    const groups: Record<string, { status: string, count: number, totalVal: number }> = {
      'pending': { status: 'Pending', count: 0, totalVal: 0 },
      'accepted': { status: 'Accepted / In Progress', count: 0, totalVal: 0 },
      'completed': { status: 'Completed', count: 0, totalVal: 0 },
      'refunded': { status: 'Refunded / Disputed', count: 0, totalVal: 0 },
      'cancelled': { status: 'Cancelled', count: 0, totalVal: 0 }
    };
    bookings.forEach(b => {
      const status = (b.status || 'pending').toLowerCase();
      const normalizedStatus = status === 'in progress' || status === 'accepted' ? 'accepted' : status;
      if (!groups[normalizedStatus]) {
        groups[normalizedStatus] = { 
          status: normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1), 
          count: 0, 
          totalVal: 0 
        };
      }
      groups[normalizedStatus].count += 1;
      groups[normalizedStatus].totalVal += (b.total || 0);
    });
    const list = Object.values(groups);
    const totalCount = list.reduce((sum, item) => sum + item.count, 0) || 1;
    return list.map(item => ({
      ...item,
      pct: (item.count / totalCount) * 100
    })).sort((a, b) => b.count - a.count);
  }, [bookings]);

  // Simulated Exports
  const handleExportData = (format: 'Excel' | 'CSV' | 'PDF') => {
    const reportName = `BuildTrust_${reportType}_Output_${new Date().toISOString().split('T')[0]}`;
    
    // Simulate File Download
    let csvContent = "";
    if (reportType === 'monthly') {
      csvContent = "Month,Revenue,GST Collected,Commision Earned,Daily Bookings\nJan,420000,75600,42000,122\nFeb,480000,86400,48000,140\nMarch,510000,91800,51000,149\nApril,580000,104400,58000,172\nMay,670000,120600,67000,195\nJune,740000,133200,74000,210";
    } else {
      csvContent = "Item,Count,SummaryMetric\nTotal Customers,4,John Doe / Amit Roy\nTotal Workers,11,Mestri & Painter Pros\nPending KYC,2,Require Aadhar check\nDisputes Pending,1,Investigation";
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${reportName}.${format.toLowerCase() === 'excel' ? 'xlsx' : format.toLowerCase()}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerToast(`System report downloaded successfully as ${format}! (${reportName})`);
  };

  // Filters
  const filteredWorkers = workers.filter(w => 
    w.name.toLowerCase().includes(workerQuery.toLowerCase()) || 
    w.role.toLowerCase().includes(workerQuery.toLowerCase()) || 
    w.location.toLowerCase().includes(workerQuery.toLowerCase())
  );

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerQuery.toLowerCase()) || 
    c.email.toLowerCase().includes(customerQuery.toLowerCase())
  );

  const getUnifiedCustomers = () => {
    const registered = [...registeredUsers];
    const adminCusts = [...customers];
    const unified: any[] = [];

    // Add all registered users
    registered.forEach(u => {
      const emailLower = u.email.trim().toLowerCase();
      const match = adminCusts.find(c => c.email.trim().toLowerCase() === emailLower);
      unified.push({
        id: u.id || match?.id || 'reg_' + Math.random().toString(36).substr(2, 9),
        name: u.name || match?.name || 'Anonymous',
        email: u.email,
        phone: u.phone || match?.phone || '--',
        createdAt: u.createdAt || null,
        authMethod: u.authMethod || 'portal',
        password: u.password || '',
        walletBalance: match?.walletBalance ?? 0,
        numBookings: match?.numBookings ?? 0,
        status: match?.status || 'Active'
      });
    });

    // Add seed customers that haven't registered in the portal yet
    adminCusts.forEach(c => {
      const emailLower = c.email.trim().toLowerCase();
      const alreadyAdded = unified.some(u => u.email.trim().toLowerCase() === emailLower);
      if (!alreadyAdded) {
        unified.push({
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone || '--',
          createdAt: null,
          authMethod: 'seed',
          password: '',
          walletBalance: c.walletBalance ?? 0,
          numBookings: c.numBookings ?? 0,
          status: c.status || 'Active'
        });
      }
    });

    return unified;
  };

  const filteredUnifiedCustomers = getUnifiedCustomers().filter(c => 
    (c.name || '').toLowerCase().includes(customerQuery.toLowerCase()) || 
    (c.email || '').toLowerCase().includes(customerQuery.toLowerCase()) ||
    (c.phone || '').toLowerCase().includes(customerQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-0 md:p-4 lg:p-6">
      <div className="w-full max-w-7xl min-h-screen md:min-h-[85vh] bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-primary selection:text-white md:rounded-[2rem] md:shadow-2xl md:border md:border-slate-200/80 relative">
      
      {/* Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 font-black px-6 py-3 rounded-2xl shadow-2xl z-50 flex items-center gap-2 border-2 border-slate-950 text-sm">
            <ShieldCheck className="w-5 h-5 inline" /> {toastMessage}
          </div>
        )}
      </AnimatePresence>

      {/* LOGIN VIEW */}
      {!isAuthenticated ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-100 bg-gradient-to-br from-blue-900 via-primary to-blue-800">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden text-slate-800">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 to-amber-500" />
            
            <div className="flex flex-col items-center mb-8">
              <div className="w-14 h-14 bg-primary text-white rounded-2xl flex items-center justify-center font-bold shadow-lg shadow-primary/20 mb-4">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-slate-900">Admin Secure Control</h2>
              <p className="text-slate-500 text-xs mt-1 text-center font-semibold">Root authority panel secure login</p>
            </div>

            {loginError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-600 text-xs py-2 px-3 rounded-xl mb-4 text-center font-bold">
                ✕ {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 block">System Account Email</label>
                <input 
                  type="email" 
                  className="w-full bg-slate-50 border border-slate-250 rounded-xl px-4 py-3 outline-none focus:border-primary font-medium text-sm text-slate-900"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@buildtrust.in"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 block">Password Key string</label>
                <input 
                  type="password" 
                  className="w-full bg-slate-50 border border-slate-250 rounded-xl px-4 py-3 outline-none focus:border-primary font-medium text-sm text-slate-900"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-primary hover:bg-primary/95 text-white py-3.5 rounded-xl text-sm font-black tracking-wide uppercase transition-all shadow-xl active:scale-95"
              >
                Authenticate Root Session
              </button>

              <button 
                type="button"
                onClick={handleBack}
                className="w-full text-slate-500 hover:text-slate-900 py-1.5 text-xs font-bold font-sans tracking-wide uppercase transition-all mt-2"
              >
                Return to Site View
              </button>
            </form>
          </div>
        </div>
      ) : (
        
        /* AUTHENTICATED ADMIN CONSOLE */
        <div className="flex-1 flex flex-col">
          
          {/* Admin Header navigation */}
          <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-primary border-b border-blue-900 px-6 py-4 flex items-center justify-between sticky top-0 z-40 shadow-lg text-white">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-amber-400 text-slate-950 rounded-xl flex items-center justify-center font-bold shadow-md shadow-amber-400/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-black text-white flex items-center gap-2">
                  BuildTrust Authority Engine <span className="bg-amber-400 text-[9px] text-slate-900 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">ROOT ACCESS</span>
                </h1>
                <p className="text-[10px] text-slate-350">Synchronized State Master Console • Active City: All India </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={handleBack}
                className="bg-blue-900/30 hover:bg-blue-900/50 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-blue-800"
              >
                Launch App Preview
              </button>
              
              <button 
                onClick={() => {
                  localStorage.removeItem(ADMIN_JWT_STORAGE_KEY);
                  setAdminToken(null);
                  setIsAuthenticated(false);
                }}
                className="bg-red-550/10 hover:bg-red-600 text-red-200 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-red-500/25"
              >
                <LogOut className="w-4 h-4" /> Revoke Key
              </button>
            </div>
          </header>

          {/* Inner Grid layout */}
          <div className="flex-1 flex flex-col md:flex-row">
            
            {/* Sidebar navigation */}
            <aside className="w-full md:w-64 bg-white border-r border-slate-200/80 shrink-0 p-4 space-y-1">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-3 block mb-2">Command Center</span>
              <AdminNavBtn active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Insight Summary" icon={<LayoutDashboard className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'workers'} onClick={() => setActiveTab('workers')} label={`Mestri & Pro Hub [${workers.length}]`} icon={<Users className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} label="Customers Vault" icon={<Briefcase className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'services'} onClick={() => setActiveTab('services')} label="Service Catalog" icon={<Layers className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'fares'} onClick={() => setActiveTab('fares')} label="Fare & Surcharges" icon={<DollarSign className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'bookings'} onClick={() => setActiveTab('bookings')} label="Live Escrow Bookings" icon={<Calendar className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'earnings'} onClick={() => setActiveTab('earnings')} label="Platform Revenue" icon={<DollarSign className="w-4 h-4 text-emerald-500" />} />
              <AdminNavBtn active={activeTab === 'tickets'} onClick={() => setActiveTab('tickets')} label={`Complaints & Disputes [${platformTickets.filter(t => t.status !== 'Resolved').length}]`} icon={<HelpCircle className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} label="Data Reports" icon={<FileText className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'referrals'} onClick={() => setActiveTab('referrals')} label="Referral Bonusing" icon={<Gift className="w-4 h-4" />} />
              <AdminNavBtn active={activeTab === 'offers'} onClick={() => setActiveTab('offers')} label="Offers & Discounts" icon={<Image className="w-4 h-4" />} />
            </aside>

            {/* main admin content panel */}
            <main className="flex-1 bg-slate-50/50 p-6 md:p-8 max-w-7xl">
              
              {/* OVERVIEW PANEL */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 id="active-operations-metrics-heading" style={{ color: '#6c16c3' }} className="text-xl font-bold uppercase tracking-tight">Active Operations Metrics</h3>
                      <p className="text-xs text-slate-400 mt-0.5">BuildTrust platform nodes status report compiled just now</p>
                    </div>
                    <div className="bg-slate-800 text-slate-300 rounded-xl px-4 py-2 text-xs font-bold border border-slate-700 flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" /> Live Metrics Auto-Syncing
                    </div>
                  </div>

                  {/* Operational Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <SummaryCard title="Total Customers" val={totalCustomers} note="Verified email users" color="border-l-blue-500" />
                    <SummaryCard title="Total Workers" val={totalWorkers} note="Listed Professionals" color="border-l-indigo-500" />
                    <SummaryCard title="Active Workers Online" val={activeWorkers} note="Ready for Immediate Booking" color="border-l-emerald-500" />
                    <SummaryCard title="Pending KYC Uploads" val={pendingKyc} labelColor="text-amber-400" note="Requires Immediate Approval" color="border-l-amber-500 font-bold text-amber-500" />
                    <SummaryCard title="Dispute Tickets Pending" val={totalDisputes} labelColor="text-red-400" note="Awaiting support team visit" color="border-l-red-500 text-red-500" />
                    <SummaryCard title="Daily Bookings Tracked" val={bookings.length} note="Active Escrows" color="border-l-cyan-500" />
                    <SummaryCard title="Waiting List Count" val={2} note="Pending registrations" color="border-l-pink-500" />
                    <SummaryCard title="Platform Revenue Book" val="₹1,84,400" note="Cumulative 10% Commision" color="border-l-yellow-500" />
                  </div>

                  {/* Graphical Analysis & Service-wise Breakdown */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Monthly Revenue bar graph */}
                    <div className="p-6 bg-slate-950 border border-slate-800 rounded-3xl lg:col-span-2">
                      <h4 className="text-sm font-black uppercase text-slate-300 mb-6 flex items-center justify-between">
                        <span>Revenue Growth Index (Cumulative ₹)</span>
                        <span className="text-[9px] bg-slate-850 px-2 py-0.5 rounded border border-slate-800 text-slate-400">RECHARTS STYLED EMBED</span>
                      </h4>
                      
                      {/* Custom SVG Representation of elegant Bar Graphic heights */}
                      <div className="h-64 flex items-end justify-between gap-3 px-2 border-b border-l border-slate-800 pb-3">
                        <div className="w-full flex flex-col items-center gap-2 group cursor-pointer">
                          <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">₹4.2L</span>
                          <div className="w-full bg-slate-800 hover:bg-amber-400/90 rounded-t-lg transition-all" style={{ height: '70px' }} />
                          <span className="text-[10px] font-black text-slate-400">Jan</span>
                        </div>
                        <div className="w-full flex flex-col items-center gap-2 group cursor-pointer">
                          <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">₹4.8L</span>
                          <div className="w-full bg-slate-800 hover:bg-amber-400/90 rounded-t-lg transition-all" style={{ height: '85px' }} />
                          <span className="text-[10px] font-black text-slate-400">Feb</span>
                        </div>
                        <div className="w-full flex flex-col items-center gap-2 group cursor-pointer">
                          <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">₹5.1L</span>
                          <div className="w-full bg-slate-800 hover:bg-amber-400/90 rounded-t-lg transition-all" style={{ height: '95px' }} />
                          <span className="text-[10px] font-black text-slate-400">Mar</span>
                        </div>
                        <div className="w-full flex flex-col items-center gap-2 group cursor-pointer">
                          <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">₹5.8L</span>
                          <div className="w-full bg-slate-800 hover:bg-amber-400/90 rounded-t-lg transition-all" style={{ height: '110px' }} />
                          <span className="text-[10px] font-black text-slate-400">Apr</span>
                        </div>
                        <div className="w-full flex flex-col items-center gap-2 group cursor-pointer">
                          <span className="text-[10px] font-bold text-amber-400 opacity-100">₹6.7L</span>
                          <div className="w-full bg-amber-400/20 hover:bg-amber-400 rounded-t-lg transition-all border border-amber-400/40" style={{ height: '135px' }} />
                          <span className="text-[10px] font-black text-slate-400">May</span>
                        </div>
                        <div className="w-full flex flex-col items-center gap-2 group cursor-pointer">
                          <span className="text-[10px] font-bold text-amber-400 opacity-100">₹7.4L</span>
                          <div className="w-full bg-amber-400 rounded-t-lg transition-all" style={{ height: '160px' }} />
                          <span className="text-[10px] font-black text-amber-400">June</span>
                        </div>
                      </div>
                      <p className="text-[9px] text-slate-550 italic text-center mt-3">Showing 2026 direct escrow volume. Note immediate surge in Noida and Gurugram nodes.</p>
                    </div>

                    {/* Service wise Revenue distribution */}
                    <div className="p-6 bg-slate-950 border border-slate-800 rounded-3xl flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-black uppercase text-slate-300 mb-4">Service-wise Volume</h4>
                        <div className="space-y-4">
                          <DistributionIndicator label="Mestri / Masons" volume="₹84,000" pct={455} color="bg-blue-500" />
                          <DistributionIndicator label="Painters" volume="₹41,000" pct={222} color="bg-indigo-500" />
                          <DistributionIndicator label="Electricians" volume="₹18,500" pct={100} color="bg-amber-500" />
                          <DistributionIndicator label="Carpenters" volume="₹29,900" pct={162} color="bg-pink-500" />
                          <DistributionIndicator label="Plumbers" volume="₹11,000" pct={61} color="bg-emerald-500" />
                        </div>
                      </div>
                      <p className="text-[9px] text-slate-500 leading-tight">Minimum escrow allocations are governed fully by current Fare overrides.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* WORKERS MANAGEMENT */}
              {activeTab === 'workers' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-blue uppercase">Direct Professional Master Registry</h3>
                      <p className="text-xs text-slate-400">Approve, Reject, Block documents, resets, and custom commission rates instantly</p>
                    </div>
                    <div className="relative w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="text" 
                        placeholder="Search Name, Role, Location..." 
                        value={workerQuery}
                        onChange={(e) => setWorkerQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs focus:border-amber-400 outline-none"
                      />
                    </div>
                  </div>

                  {/* Worker Grid listing with actionable buttons */}
                  <div className="grid grid-cols-1 gap-6">
                    {filteredWorkers.map(w => (
                      <div key={w.id} className="bg-slate-950 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col lg:flex-row justify-between gap-6">
                        
                        {/* Status Strip */}
                        <div className={cn(
                          "absolute top-0 bottom-0 left-0 w-2",
                          w.status === 'Active' ? "bg-emerald-500" : "bg-red-500"
                        )} />

                        {/* Worker Identity Info */}
                        <div className="flex items-center gap-4 pl-4">
                          <img src={w.photo} className="w-16 h-16 rounded-2xl object-cover" />
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-white text-base">{w.name}</h4>
                              <span className={cn(
                                "text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider",
                                w.kycStatus === 'Approved' ? "bg-emerald-950 text-emerald-400 border border-emerald-800/30" : "bg-amber-950 text-amber-400 border border-amber-800/30"
                              )}>
                                KYC {w.kycStatus}
                              </span>
                              <span className="text-[10px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                                tier: {resolveCommissionForRole(w.role, categoryCommissions) ?? fares.commissionPct ?? 10}% commission (Category-wise)
                              </span>
                            </div>
                            <p className="text-xs text-amber-400 font-bold">{w.role} • {w.experience} Years Exp</p>
                            <p className="text-[10px] text-slate-550">{w.location} • Daily Rate: ₹{w.pricePerDay}</p>
                            
                            {/* Document files preview */}
                            <div className="mt-3 grid gap-2 sm:grid-cols-3">
                              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-3 text-xs">
                                <p className="uppercase tracking-[0.3em] text-slate-500 font-black">Aadhaar / PAN</p>
                                <p className="mt-2 text-sm font-bold text-white">{w.kycDocs?.docType ? `${w.kycDocs.docType} Document` : 'Identity Document'}</p>
                                <p className="text-[11px] text-slate-400 truncate">{w.kycDocs?.docFileName || w.kycDocs?.aadhar || 'Not uploaded yet'}</p>
                                <button
                                  onClick={() => {
                                    const fileUrl = w.kycDocs?.docFileName || w.kycDocs?.aadhar;
                                    if (fileUrl) {
                                      setActiveDocPreview({ title: `${w.name}'s Aadhaar/PAN`, url: fileUrl });
                                    } else {
                                      alert('Aadhaar/PAN file not available');
                                    }
                                  }}
                                  className="mt-3 w-full bg-slate-800 text-[10px] uppercase tracking-[0.2em] py-2 rounded-xl hover:bg-slate-700"
                                >View File</button>
                              </div>

                              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-3 text-xs">
                                <p className="uppercase tracking-[0.3em] text-slate-500 font-black">License</p>
                                <p className="mt-2 text-sm font-bold text-white">Driving License</p>
                                <p className="text-[11px] text-slate-400 truncate">{w.kycDocs?.licenseFileName || w.kycDocs?.license || 'Not uploaded yet'}</p>
                                <button
                                  onClick={() => {
                                    const fileUrl = w.kycDocs?.licenseFileName || w.kycDocs?.license;
                                    if (fileUrl) {
                                      setActiveDocPreview({ title: `${w.name}'s Driving License`, url: fileUrl });
                                    } else {
                                      alert('License file not available');
                                    }
                                  }}
                                  className="mt-3 w-full bg-slate-800 text-[10px] uppercase tracking-[0.2em] py-2 rounded-xl hover:bg-slate-700"
                                >View File</button>
                              </div>

                              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-3 text-xs">
                                <p className="uppercase tracking-[0.3em] text-slate-500 font-black">Live Pic</p>
                                <p className="mt-2 text-sm font-bold text-white">Selfie Authentication</p>
                                <p className="text-[11px] text-slate-400 truncate">{w.kycDocs?.livePic || 'Not captured yet'}</p>
                                <button
                                  onClick={() => {
                                    const fileUrl = w.kycDocs?.livePic;
                                    if (fileUrl) {
                                      setActiveDocPreview({ title: `${w.name}'s Live Selfie Capture`, url: fileUrl });
                                    } else {
                                      alert('Live selfie not available');
                                    }
                                  }}
                                  className="mt-3 w-full bg-slate-800 text-[10px] uppercase tracking-[0.2em] py-2 rounded-xl hover:bg-slate-700"
                                >View Selfie</button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Admin Trigger Buttons */}
                        <div className="flex flex-wrap items-center gap-2 text-xs lg:justify-end self-center pl-4 lg:pl-0">
                          {w.kycStatus === 'Pending' && (
                            <>
                              <button 
                                onClick={() => handleApproveKyc(w.id)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" /> Approve KYC
                              </button>
                              <button 
                                onClick={() => handleRejectKyc(w.id)}
                                className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" /> Reject KYC
                              </button>
                            </>
                          )}
                          
                          <button 
                            onClick={() => handleToggleSuspendWorker(w.id)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg font-bold transition-all",
                              w.status === 'Suspended' ? "bg-amber-500 text-slate-950 font-black" : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                            )}
                          >
                            {w.status === 'Suspended' ? 'Lift Suspension' : 'Suspend'}
                          </button>

                          <button 
                            onClick={() => handleToggleBlockWorker(w.id)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg font-bold transition-all",
                              w.status === 'Blocked' ? "bg-red-500 text-white" : "bg-slate-900 text-red-400 hover:bg-red-950/20"
                            )}
                          >
                            {w.status === 'Blocked' ? 'Unblock' : 'Block Pro'}
                          </button>

                          <button 
                            onClick={() => {
                              setEditWorkerId(w.id);
                              setEditWorkerData({ ...w });
                            }}
                            className="bg-slate-900 text-slate-300 hover:bg-slate-800 px-3 py-1.5 rounded-lg font-bold"
                          >
                            Edit Profile-Details
                          </button>

                          <button 
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete worker ${w.name}?`)) {
                                setWorkers(prev => prev.filter(item => item.id !== w.id));
                                triggerToast(`Worker ${w.name} deleted from master registry.`);
                              }
                            }}
                            className="bg-red-650 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg font-bold"
                          >
                            Delete Pro
                          </button>

                          {/* Quick Commission override */}
                          <div className="text-[10px] bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-400 font-medium">
                            Category-Driven Commission
                          </div>

                          <div className="dropdown relative group">
                            <button className="bg-slate-900 text-slate-400 px-2.5 py-1.5 rounded-lg hover:text-white">⚙ Actions</button>
                            <div className="hidden group-hover:block absolute right-0 bottom-full mb-1 w-44 bg-slate-950 border border-slate-800 rounded-xl shadow-xl overflow-hidden z-20">
                              <button onClick={() => handleResetPassword(w.id)} className="w-full text-left px-4 py-2 hover:bg-slate-900 text-[11px] font-bold text-slate-300">Reset passwords</button>
                              <button onClick={() => handleForceLogout(w.id)} className="w-full text-left px-4 py-2 hover:bg-slate-900 text-[11px] font-bold text-red-400">Force logout Session</button>
                            </div>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* Edit Worker Modal */}
                  {editWorkerId && editWorkerData && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 relative">
                        <h4 className="text-lg font-bold text-white mb-4">Edit Custom Professional Profile</h4>
                        <form onSubmit={handleSaveWorkerProfile} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-xs text-slate-400">Full Name</label>
                              <input 
                                type="text"
                                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-sm"
                                value={editWorkerData.name}
                                onChange={(e) => setEditWorkerData({...editWorkerData, name: e.target.value})}
                              />
                            </div>
                            <div>
                              <label className="text-xs text-slate-400 font-bold text-amber-400">Standard Category role</label>
                              <input 
                                type="text"
                                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-sm"
                                value={editWorkerData.role}
                                onChange={(e) => setEditWorkerData({...editWorkerData, role: e.target.value})}
                              />
                            </div>
                            <div>
                              <label className="text-xs text-slate-400">Daily Rate (₹)</label>
                              <input 
                                type="number"
                                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-sm"
                                value={editWorkerData.pricePerDay}
                                onChange={(e) => setEditWorkerData({...editWorkerData, pricePerDay: parseInt(e.target.value) || 0})}
                              />
                            </div>
                            <div>
                              <label className="text-xs text-slate-400">Location Area Coverage</label>
                              <input 
                                type="text"
                                className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-sm"
                                value={editWorkerData.location}
                                onChange={(e) => setEditWorkerData({...editWorkerData, location: e.target.value})}
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2 pt-4">
                            <button 
                              type="button" 
                              onClick={() => {
                                setEditWorkerId(null);
                                setEditWorkerData(null);
                              }}
                              className="bg-slate-850 px-4 py-2 rounded-xl text-xs text-slate-400"
                            >
                              Discard
                            </button>
                            <button 
                              type="submit" 
                              className="bg-amber-400 text-slate-950 font-black px-5 py-2 rounded-xl text-xs"
                            >
                              Save immediate
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* CUSTOMER MANAGEMENT */}
              {activeTab === 'customers' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-blue uppercase">Customers Registry & Dispute Safe Desk</h3>
                      <p className="text-xs text-slate-400">Review consumer emails, wallet balances, ban status or coordinate pending escalations</p>
                    </div>
                    <div className="relative w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="text" 
                        placeholder="Search Customer Name..." 
                        value={customerQuery}
                        onChange={(e) => setCustomerQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs focus:border-amber-400 outline-none"
                      />
                    </div>
                  </div>

                  {/* CUSTOMERS MASTER VAULT SECTION */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6">
                    <h4 className="text-sm font-black uppercase text-slate-300 mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5 text-amber-400" /> Customers Master Vault
                    </h4>
                    
                    {filteredUnifiedCustomers.length > 0 ? (
                      <div className="overflow-x-auto rounded-2xl border border-slate-900">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-900 border-b border-slate-900 text-white font-extrabold uppercase text-[10px]">
                              <th className="p-4">Customer Name</th>
                              <th className="p-4">Verified Email</th>
                              <th className="p-4">Phone</th>
                              <th className="p-4">Purse Balance</th>
                              <th className="p-4">Bookings Count</th>
                              <th className="p-4">Created At</th>
                              <th className="p-4">Signup Method</th>
                              <th className="p-4">Password</th>
                              <th className="p-4">Status</th>
                              <th className="p-4 text-right">Moderator Controls</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-900">
                            {filteredUnifiedCustomers.map(c => (
                              <tr key={c.email} className="hover:bg-slate-900/40 transition-colors">
                                <td className="p-4 font-bold text-white">{c.name || 'Anonymous'}</td>
                                <td className="p-4 text-white">{c.email}</td>
                                <td className="p-4 text-white">{c.phone || '--'}</td>
                                <td className="p-4 text-amber-300 font-bold">₹{c.walletBalance}</td>
                                <td className="p-4 text-white">{c.numBookings} Jobs</td>
                                <td className="p-4 text-white">{formatDateTime(c.createdAt)}</td>
                                <td className="p-4">
                                  <span className={cn(
                                    "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider",
                                    c.authMethod === 'google' 
                                      ? "bg-blue-950 text-blue-400 border border-blue-800/35" 
                                      : "bg-emerald-950 text-emerald-400 border border-emerald-800/35"
                                  )}>
                                    {c.authMethod || 'Portal'}
                                  </span>
                                </td>
                                <td className="p-4 font-mono text-[11px] text-amber-300">
                                  {c.authMethod === 'google' ? (
                                    <span className="text-slate-500 italic text-[10px] font-sans">Google Session</span>
                                  ) : (
                                    c.password || 'trust123'
                                  )}
                                </td>
                                <td className="p-4">
                                  <span className={cn(
                                    "px-2 py-0.5 rounded text-[9px] font-black uppercase",
                                    c.status === 'Active' ? "bg-emerald-950 text-emerald-400" : "bg-red-950 text-red-400"
                                  )}>
                                    {c.status}
                                  </span>
                                </td>
                                <td className="p-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button 
                                      onClick={() => {
                                        const savedAdminCust = localStorage.getItem('bt_admin_customers');
                                        const adminCust = savedAdminCust ? JSON.parse(savedAdminCust) : INITIAL_CUSTOMERS;
                                        const existingIdx = adminCust.findIndex((ac: any) => ac.email.trim().toLowerCase() === c.email.trim().toLowerCase());
                                        const nextStatus = c.status === 'Banned' ? 'Active' : 'Banned';
                                        if (existingIdx !== -1) {
                                          adminCust[existingIdx].status = nextStatus;
                                          localStorage.setItem('bt_admin_customers', JSON.stringify(adminCust));
                                          setCustomers(adminCust);
                                        } else {
                                          adminCust.push({
                                            id: c.id,
                                            name: c.name,
                                            email: c.email,
                                            phone: c.phone,
                                            walletBalance: c.walletBalance,
                                            numBookings: c.numBookings,
                                            status: nextStatus
                                          });
                                          localStorage.setItem('bt_admin_customers', JSON.stringify(adminCust));
                                          setCustomers(adminCust);
                                        }
                                        triggerToast(`Customer ${c.email} status updated to ${nextStatus}.`);
                                      }}
                                      className={cn(
                                        "px-2.5 py-1 rounded font-bold text-[10px] transition-all",
                                        c.status === 'Banned' ? "bg-emerald-600 text-white" : "bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"
                                      )}
                                    >
                                      {c.status === 'Banned' ? 'Unban' : 'Ban'}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteRegisteredCustomer(c.email)}
                                      className="bg-red-600 text-white hover:bg-red-700 px-2.5 py-1 rounded font-bold text-[10px] transition-colors"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 text-center text-slate-400 text-xs font-semibold">
                        No customer accounts match your search parameters.
                      </div>
                    )}
                  </div>

                  {/* ACTIVE DISPUTES */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 mt-8">
                    <h4 className="text-sm font-black uppercase text-slate-300 mb-4 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-amber-400" /> Pending Customer Disputes List
                    </h4>
                    
                    {disputes.filter(d => d.status !== 'Resolved').length > 0 ? (
                      <div className="space-y-4">
                        {disputes.filter(d => d.status !== 'Resolved').map(d => (
                          <div key={d.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="bg-red-400/20 text-red-300 text-[9px] font-black px-2 py-0.5 rounded uppercase">CRITICAL BRIEF</span>
                                <span className="text-slate-400 text-xs">Booking Ref: #{d.bookingId}</span>
                              </div>
                              <p className="text-sm text-white font-bold mt-1">Between Customer {d.customer} and Worker {d.worker}</p>
                              <p className="text-xs text-slate-400 font-medium italic mt-1 font-mono">{d.issue}</p>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleResolveDispute(d.id)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold"
                              >
                                Mark Resolved & Unlock Escrow
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">All customer support complaints have been completely resolved and site visited.</p>
                    )}
                  </div>

                </div>
              )}

              {/* SERVICE MANAGEMENT */}
              {activeTab === 'services' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-blue uppercase">Direct Service Category Directory</h3>
                    <p className="text-xs text-slate-400">Manipulate hourly/daily rates, add new categories, manage active promotional offers and images</p>
                  </div>

                  {/* Service Matrix display */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map(s => (
                      <div key={s.id} className="bg-slate-950 border border-slate-850 rounded-3xl overflow-hidden flex flex-col justify-between">
                        <img src={s.image} className="w-full h-32 object-cover" />
                        
                        <div className="p-5 space-y-4">
                          <div className="flex justify-between items-start">
                            <h4 className="font-extrabold text-white text-base">{s.name}</h4>
                            <button 
                              onClick={() => {
                                setServices(prev => prev.filter(item => item.id !== s.id));
                                triggerToast(`Removed ${s.name} from global listing`);
                              }}
                              className="text-red-400 hover:text-red-500 p-1.5 bg-slate-900 rounded-lg"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Hourly charges (₹)</label>
                              <input 
                                type="number" 
                                className="w-full bg-slate-900 border border-slate-800 text-amber-300 font-bold px-3 py-1.5 rounded-xl text-xs outline-none"
                                value={s.hourlyRate}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 0;
                                  setServices(prev => prev.map(item => item.id === s.id ? { ...item, hourlyRate: val } : item));
                                }}
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Daily Cap rate (₹)</label>
                              <input 
                                type="number" 
                                className="w-full bg-slate-900 border border-slate-800 text-emerald-400 font-bold px-3 py-1.5 rounded-xl text-xs outline-none"
                                value={s.dailyRate}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 0;
                                  setServices(prev => prev.map(item => item.id === s.id ? { ...item, dailyRate: val } : item));
                                }}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Active promotional Banner</label>
                            <input 
                              type="text" 
                              className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-xl text-xs outline-none"
                              value={s.activeOffers || ''}
                              onChange={(e) => {
                                setServices(prev => prev.map(item => item.id === s.id ? { ...item, activeOffers: e.target.value } : item));
                              }}
                              placeholder="e.g. Free consultation"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Service Section */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 mt-8">
                    <h4 className="text-sm font-black uppercase text-slate-300 mb-4 flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-emerald-400" /> Create New Service Category
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <input 
                        type="text" 
                        placeholder="e.g. Plaster / Mason Pro" 
                        className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl text-xs outline-none focus:border-amber-400"
                        value={newService.name}
                        onChange={(e) => setNewService({...newService, name: e.target.value})}
                      />
                      <input 
                        type="number" 
                        placeholder="Hourly (e.g. 150)" 
                        className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl text-xs outline-none focus:border-amber-400"
                        value={newService.hourlyRate || ''}
                        onChange={(e) => setNewService({...newService, hourlyRate: parseInt(e.target.value) || 0})}
                      />
                      <input 
                        type="number" 
                        placeholder="Daily (e.g. 1000)" 
                        className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl text-xs outline-none focus:border-amber-400"
                        value={newService.dailyRate || ''}
                        onChange={(e) => setNewService({...newService, dailyRate: parseInt(e.target.value) || 0})}
                      />
                      <button 
                        onClick={() => {
                          if (!newService.name) return;
                          setServices(prev => [
                            ...prev,
                            {
                              id: 's' + (prev.length + 1),
                              name: newService.name,
                              hourlyRate: newService.hourlyRate,
                              dailyRate: newService.dailyRate,
                              activeOffers: 'Broker-free direct service bonus',
                              image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=200&h=150&fit=crop'
                            }
                          ]);
                          setNewService({ name: '', hourlyRate: 100, dailyRate: 700, activeOffers: '', image: '' });
                          triggerToast('New category added to real-time sync database!');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs"
                      >
                        Publish Immediate
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {/* FARE MANAGEMENT */}
              {activeTab === 'fares' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-blue uppercase">Safe Platform Fare & Surge Matrix</h3>
                    <p className="text-xs text-slate-400">Amend platform minimum booking fees, basic hourly charges, commission values, GST, peak margins, and festival surges. All changes apply across screens instantaneously.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-6">
                      <h4 className="text-sm font-black uppercase text-amber-400 border-b border-slate-900 pb-3">Standard Safety Fare Controls</h4>
                      
                      <div className="space-y-4">
                        <FareBar label="Minimum Escrow booking fee (₹)" value={fares.minBookingFee} min={99} max={499} step={10} onChange={(val) => handleFareOverride('minBookingFee', val)} />
                        <FareBar label="Base Hourly wage setting (₹)" value={fares.hourlyCharges} min={50} max={300} step={5} onChange={(val) => handleFareOverride('hourlyCharges', val)} />
                        <FareBar label="Daily Cap safety limit (₹)" value={fares.dailyCharges} min={400} max={1500} step={20} onChange={(val) => handleFareOverride('dailyCharges', val)} />
                        <FareBar label="GST Statutory collection (%)" value={fares.gstPct} min={0} max={28} step={1} onChange={(val) => handleFareOverride('gstPct', val)} />
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-6">
                      <h4 className="text-sm font-black uppercase text-amber-400 border-b border-slate-900 pb-3">Security Surge & Commission Multipliers</h4>
                      
                      <div className="space-y-4">
                        <FareBar label="Base Commission Level (%)" value={fares.commissionPct} min={2} max={25} step={1} onChange={(val) => handleFareOverride('commissionPct', val)} />
                        <FareBar label="Peak Hour multiplier (x)" value={fares.peakHourPricing} min={1.0} max={2.0} step={0.05} onChange={(val) => handleFareOverride('peakHourPricing', val)} />
                        <FareBar label="Surge Pricing margin (x)" value={fares.surgePricing} min={1.0} max={2.5} step={0.1} onChange={(val) => handleFareOverride('surgePricing', val)} />
                        <FareBar label="Festival / Holi / Diwali multiplier (x)" value={fares.festivalPricing} min={1.0} max={1.8} step={0.05} onChange={(val) => handleFareOverride('festivalPricing', val)} />
                      </div>
                    </div>
                  </div>

                  {/* Category-Wise Commission Settings */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 mt-6">
                    <h4 className="text-sm font-black uppercase text-amber-400 border-b border-slate-900 pb-3 mb-4">
                      Category-Wise Commission Levels (%) (Live Node Rate Settings)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.keys(categoryCommissions).map((catName) => (
                        <div key={catName} className="flex items-center justify-between bg-slate-900/50 p-4 rounded-xl border border-slate-800/60">
                          <div>
                            <p className="text-xs font-bold text-white mb-1 uppercase tracking-wider">{catName}</p>
                            <p className="text-[10px] text-slate-400">Commission set on daily matching payouts</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <input 
                              type="range" 
                              min="0" 
                              max="30" 
                              value={categoryCommissions[catName]}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setCategoryCommissions(prev => ({
                                  ...prev,
                                  [catName]: val
                                }));
                              }}
                              className="w-24 accent-amber-400 cursor-pointer"
                            />
                            <span className="w-12 text-center bg-black text-amber-300 font-extrabold text-xs py-1 rounded border border-slate-800">
                              {categoryCommissions[catName]}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-amber-400/10 border border-amber-400/20 rounded-3xl p-4 text-xs text-amber-300 leading-relaxed max-w-2xl font-mono">
                    ℹ **Real-time Engine Synchronizer Active**: Fare computations in App-preview are scaled by the multipliers chosen above. Minimum security lock requires ₹{((fares.minBookingFee) * (fares.surgePricing)).toFixed(0)} before initiating matching.
                  </div>
                </div>
              )}

              {/* BOOKING MANAGEMENT */}
              {activeTab === 'bookings' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-blue uppercase">Complete Escrow Bookings Registry</h3>
                      <p className="text-xs text-slate-400">View live matching status, assign workers manually, issue immediate refund payouts, or view active conversations</p>
                    </div>
                    <div className="relative w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="text" 
                        placeholder="Search Bookings by user or location..." 
                        value={bookingQuery}
                        onChange={(e) => setBookingQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs focus:border-amber-400 outline-none"
                      />
                    </div>
                  </div>

                  {/* Booking Master layout */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 font-extrabold uppercase text-[10px]">
                          <th className="p-4">Ref ID</th>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Skilled Pro</th>
                          <th className="p-4">Scheduled Date</th>
                          <th className="p-4">Escrow Value</th>
                          <th className="p-4">Job Site</th>
                          <th className="p-4">Tracking State</th>
                          <th className="p-4 text-right">Escrow Handlers</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 text-slate-300">
                        {bookings.map(b => {
                          const matchedWorker = workers.find(w => w.id === b.workerId);
                          const displayWorkerName = b.workerName || matchedWorker?.name;
                          const displayWorkerRole = b.role || matchedWorker?.role;
                          const displayDur = b.dur || (b.duration ? `${b.duration} Day${b.duration > 1 ? 's' : ''}` : '');
                          const displayTotal = b.total !== undefined ? `₹${b.total}` : (b.price || '₹0');

                          return (
                            <tr key={b.id} className="hover:bg-slate-900/40 transition-colors">
                              <td className="p-4 font-mono font-bold text-amber-300">#{b.id}</td>
                              <td className="p-4 font-bold text-white">{b.customerName}</td>
                              <td className="p-4">
                                {displayWorkerName ? (
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full" /> {displayWorkerName} {displayWorkerRole ? `(${displayWorkerRole})` : ''}
                                  </span>
                                ) : (
                                  <span className="text-amber-400 font-bold flex items-center gap-1">
                                    ⚠️ UNASSIGNED
                                  </span>
                                )}
                              </td>
                              <td className="p-4">{b.date} {displayDur ? `• ${displayDur}` : ''}</td>
                              <td className="p-4 font-bold text-white">{displayTotal}</td>
                              <td className="p-4 text-slate-400">{b.location}</td>
                              <td className="p-4">
                                <span className={cn(
                                  "text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider",
                                  b.status === 'Completed' ? "bg-emerald-950 text-emerald-400" :
                                  b.status === 'In Progress' ? "bg-blue-950 text-blue-400" : "bg-amber-950 text-amber-400"
                                )}>
                                  {b.status}
                                </span>
                              </td>
                              <td className="p-4 text-right space-x-1 whitespace-nowrap">
                                {!displayWorkerName && (
                                  <button 
                                    onClick={() => handleAssignWorker(b.id)}
                                    className="bg-amber-400 text-slate-950 px-2 py-1 rounded text-[10px] font-black hover:bg-amber-500"
                                  >
                                    Assign Pro
                                  </button>
                                )}
                                <button 
                                  onClick={() => handleCancelBooking(b.id)}
                                  className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-2 py-1 rounded text-[10px] font-bold"
                                >
                                  Cancel Booking
                                </button>
                                <button 
                                  onClick={() => handleRefundBooking(b.id)}
                                  className="bg-slate-900 text-slate-350 hover:bg-slate-800 px-2 py-1 rounded text-[10px] font-bold"
                                >
                                  Refund Payout
                                </button>
                                {b.hasChat && (
                                  <button 
                                    onClick={() => alert(`Showing chat logs for booking ${b.id}:\nJohn Doe: Hi, are you arriving soon?\nRajesh: Hi John, I am starting Noida Sector 62 site now!`)}
                                    className="text-amber-400 hover:underline text-[10px] font-bold block mt-1"
                                  >
                                    View Chat Log
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                </div>
              )}

              {/* DATA REPORTS PANEL */}
              {activeTab === 'reports' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-blue uppercase">Platform Audit & Ledger Reports</h3>
                    <p className="text-xs text-slate-400">Generate structured ledger sheets. Download formatted Excel, CSV, or Print-Ready PDF summaries instantly.</p>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6">
                    <div className="flex flex-wrap items-center gap-4 mb-8">
                      <div className="flex-1 min-w-[200px]">
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Audit Ledger Type</label>
                        <select 
                          className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-amber-400 w-full"
                          value={reportType}
                          onChange={(e) => setReportType(e.target.value as any)}
                        >
                          <option value="daily">Daily revenue metrics list</option>
                          <option value="monthly">Monthly cumulative ledger report</option>
                          <option value="service_wise">Service-wise allocation indexes</option>
                          <option value="worker_earnings">Worker earnings and TDS ledger</option>
                          <option value="booking_stats">Booking cancellation & Dispute stats</option>
                        </select>
                      </div>

                      <div className="flex items-end gap-2 shrink-0 mt-4 md:mt-0">
                        <button 
                          onClick={() => handleExportData('CSV')}
                          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2"
                        >
                          <Download className="w-4 h-4 text-emerald-450" /> Export CSV
                        </button>
                        <button 
                          onClick={() => handleExportData('Excel')}
                          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2"
                        >
                          <Download className="w-4 h-4 text-teal-400" /> Export Excel
                        </button>
                        <button 
                          onClick={() => handleExportData('PDF')}
                          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2"
                        >
                          <Download className="w-4 h-4 text-red-400" /> Export PDF
                        </button>
                      </div>
                    </div>

                    {/* Preview Table */}
                    <div className="border border-slate-850 rounded-2xl p-6 bg-slate-900/40">
                      <h4 className="text-xs font-white uppercase text-white mb-4 tracking-wider">• Simulated Print Ledger Preview ({reportType.toUpperCase()})</h4>
                      
                      <div className="overflow-x-auto">
                        {reportType === 'daily' && (
                          <table className="w-full text-xs text-left">
                            <thead>
                              <tr className="border-b border-slate-800 text-white font-bold uppercase text-[9px]">
                                <th className="pb-3">Date</th>
                                <th className="pb-3">Bookings Count</th>
                                <th className="pb-3">Gross Booking Value</th>
                                <th className="pb-3">Platform Commission</th>
                                <th className="pb-3">Refunded Vol</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-white">
                              {dailyReportData.map((d, i) => (
                                <tr key={i}>
                                  <td className="py-2.5">{d.date}</td>
                                  <td className="py-2.5 text-slate-400">{d.count} Bookings</td>
                                  <td className="py-2.5 font-bold">₹{d.gross.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 text-amber-300">₹{d.commission.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 text-red-400">₹{d.refunded.toLocaleString('en-IN')}</td>
                                </tr>
                              ))}
                              {dailyReportData.length === 0 && (
                                <tr>
                                  <td colSpan={5} className="py-8 text-center text-slate-500 font-mono text-[10px]">No records found. Create bookings to view logs.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        )}
                        {reportType === 'monthly' && (
                          <table className="w-full text-xs text-left">
                            <thead>
                              <tr className="border-b border-slate-800 text-white font-bold uppercase text-[9px]">
                                <th className="pb-3">Financial Month</th>
                                <th className="pb-3">Gross Booking Value</th>
                                <th className="pb-3">GST Component</th>
                                <th className="pb-3">Commission Vol ({fares.commissionPct}%)</th>
                                <th className="pb-3">Refunded Vol</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-white">
                              {monthlyReportData.map((m, i) => (
                                <tr key={i}>
                                  <td className="py-2.5 font-semibold text-slate-200">{m.month}</td>
                                  <td className="py-2.5 font-bold">₹{m.gross.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 text-slate-400">₹{m.gst.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 text-amber-300">₹{m.commission.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 text-red-400">₹{m.refunded.toLocaleString('en-IN')}</td>
                                </tr>
                              ))}
                              {monthlyReportData.length === 0 && (
                                <tr>
                                  <td colSpan={5} className="py-8 text-center text-slate-500 font-mono text-[10px]">No monthly ledger data available.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        )}
                        {reportType === 'service_wise' && (
                          <table className="w-full text-xs text-left">
                            <thead>
                              <tr className="border-b border-slate-800 text-white font-bold uppercase text-[9px]">
                                <th className="pb-3">Service / Role</th>
                                <th className="pb-3">Total Bookings</th>
                                <th className="pb-3">Allocation Share</th>
                                <th className="pb-3">Gross Revenue</th>
                                <th className="pb-3">Avg Ticket Size</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-white">
                              {serviceWiseReportData.map((s, i) => (
                                <tr key={i}>
                                  <td className="py-2.5 text-slate-200 font-bold">{s.service}</td>
                                  <td className="py-2.5 text-slate-450">{s.count} Bookings</td>
                                  <td className="py-2.5">
                                    <div className="flex items-center gap-2">
                                      <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden shrink-0">
                                        <div className="h-full bg-blue-500" style={{ width: `${s.pct}%` }} />
                                      </div>
                                      <span>{s.pct.toFixed(0)}%</span>
                                    </div>
                                  </td>
                                  <td className="py-2.5 text-emerald-450 font-bold">₹{s.gross.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 font-bold">₹{s.avgDailyRate.toLocaleString('en-IN')}</td>
                                </tr>
                              ))}
                              {serviceWiseReportData.length === 0 && (
                                <tr>
                                  <td colSpan={5} className="py-8 text-center text-slate-500 font-mono text-[10px]">No allocations logged.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        )}
                        {reportType === 'worker_earnings' && (
                          <table className="w-full text-xs text-left">
                            <thead>
                              <tr className="border-b border-slate-800 text-white font-bold uppercase text-[9px]">
                                <th className="pb-3">Worker Name</th>
                                <th className="pb-3">Role</th>
                                <th className="pb-3">Gross Booking Value</th>
                                <th className="pb-3">Commission Deducted</th>
                                <th className="pb-3">Net Payout Share</th>
                                <th className="pb-3">Simulated TDS (1%)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-white">
                              {workerEarningsReportData.map((w, i) => (
                                <tr key={i}>
                                  <td className="py-2.5 font-bold text-slate-200">{w.name}</td>
                                  <td className="py-2.5 text-slate-400">{w.role}</td>
                                  <td className="py-2.5">₹{w.gross.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 text-red-400">₹{w.commission.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 text-emerald-450 font-bold">₹{w.net.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 font-mono text-[11px] text-slate-400">₹{w.tds.toFixed(2)}</td>
                                </tr>
                              ))}
                              {workerEarningsReportData.length === 0 && (
                                <tr>
                                  <td colSpan={6} className="py-8 text-center text-slate-500 font-mono text-[10px]">No worker payout entries.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        )}
                        {reportType === 'booking_stats' && (
                          <table className="w-full text-xs text-left">
                            <thead>
                              <tr className="border-b border-slate-800 text-white font-bold uppercase text-[9px]">
                                <th className="pb-3">Booking Status</th>
                                <th className="pb-3">Booking Count</th>
                                <th className="pb-3">Percentage Share</th>
                                <th className="pb-3">Total Value</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900 text-white">
                              {bookingStatsReportData.map((s, i) => (
                                <tr key={i}>
                                  <td className="py-2.5 font-semibold text-slate-205">{s.status}</td>
                                  <td className="py-2.5">{s.count} Bookings</td>
                                  <td className="py-2.5">
                                    <div className="flex items-center gap-2">
                                      <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden shrink-0">
                                        <div className="h-full bg-amber-400" style={{ width: `${s.pct}%` }} />
                                      </div>
                                      <span>{s.pct.toFixed(0)}%</span>
                                    </div>
                                  </td>
                                  <td className="py-2.5 font-bold">₹{s.totalVal.toLocaleString('en-IN')}</td>
                                </tr>
                              ))}
                              {bookingStatsReportData.length === 0 && (
                                <tr>
                                  <td colSpan={4} className="py-8 text-center text-slate-500 font-mono text-[10px]">No statistics available.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* REFERRAL SYSTEM CONTROLS */}
              {activeTab === 'referrals' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-blue uppercase">Referral Bonusing & Wallet Incentives</h3>
                    <p className="text-xs text-slate-400">Manage reward structures for user advocates who recruit skilled pros or refer family</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <h4 className="text-sm font-black uppercase text-amber-300 mb-2">Customer Advocate Incentives</h4>
                      
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block mb-1">Referral Reward Credit (₹)</label>
                        <input 
                          type="number" 
                          className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs text-white outline-none focus:border-amber-400"
                          value={referralRewards.customerAmount}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setReferralRewards(prev => ({ ...prev, customerAmount: val }));
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        When non-referred builders register new email identities, both parties receive wallet credits of ₹{referralRewards.customerAmount} upon releasing their first escrow assignment.
                      </p>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <h4 className="text-sm font-black uppercase text-amber-300 mb-2">Worker Advocate Incentives</h4>
                      
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block mb-1">Recruitment Bonus Cash (₹)</label>
                        <input 
                          type="number" 
                          className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs text-white outline-none focus:border-amber-400"
                          value={referralRewards.workerAmount}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setReferralRewards(prev => ({ ...prev, workerAmount: val }));
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Existing carpenters/electricians who verify team lists or invite other verified daily builders receive bonuses of ₹{referralRewards.workerAmount} credited instantly to their earnings log.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* OFFERS & DISCOUNTS MARKETING PANEL */}
              {activeTab === 'offers' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-blue uppercase">Marketing Offers & Dynamic Discounts Carousel</h3>
                    <p className="text-xs text-slate-400">Place live promotional posters displaying on customer home portals linked to booking categories</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add discount card */}
                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 lg:col-span-1 space-y-4">
                       <h4 className="text-sm font-black uppercase text-amber-400 border-b border-slate-900 pb-3 font-mono">Deploy Carousel Campaign</h4>
                      
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const f = e.target as any;
                        const newBanner = {
                          id: 'off' + (banners.length + 1) + '-' + Date.now().toString().slice(-4),
                          imageUrl: uploadedImageBase64 || f.imgUrl.value || "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=1000&q=80",
                          title: f.title.value || "Special Discount Active",
                          description: f.desc.value || "Click to see verified skilled builders matching your criteria.",
                          targetCategory: f.targetCat.value
                        };
                        setBanners(prev => [...prev, newBanner]);
                        setUploadedImageBase64('');
                        f.reset();
                        triggerToast('New promotional banner deployed immediately!');
                      }} className="space-y-3">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-1">Promo Poster image URL</label>
                          <input 
                            name="imgUrl"
                            type="text" 
                            disabled={!!uploadedImageBase64}
                            className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-xs text-white outline-none focus:border-amber-400 disabled:opacity-40"
                            placeholder="e.g. https://images.unsplash.com/..." 
                          />
                          
                          {/* Device file upload option */}
                          <div className="mt-2 text-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">— OR —</div>
                          
                          <input 
                            type="file" 
                            accept="image/*"
                            id="banner-image-upload"
                            onChange={(ev) => {
                              const file = ev.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setUploadedImageBase64(reader.result as string);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                          
                          <label 
                            htmlFor="banner-image-upload" 
                            className="flex items-center justify-center gap-1 border border-dashed border-slate-700 hover:border-amber-400 bg-slate-900/40 hover:bg-slate-900/70 rounded-xl py-2.5 px-3 cursor-pointer text-[10px] text-slate-300 font-bold transition-all mt-1"
                          >
                            <Upload className="w-3.5 h-3.5 text-amber-400" />
                            Add Image from Device File
                          </label>

                          {uploadedImageBase64 && (
                            <div className="relative mt-2 p-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <img src={uploadedImageBase64} className="w-10 h-10 object-cover rounded-lg border border-slate-800" />
                                <span className="text-[10px] text-emerald-400 font-bold">Base64 Loaded ✓</span>
                              </div>
                              <button 
                                type="button" 
                                onClick={() => setUploadedImageBase64('')}
                                className="text-[9px] text-red-400 font-extrabold hover:text-red-300 bg-red-500/10 px-2 py-1 rounded-lg uppercase"
                              >
                                Clear
                              </button>
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-1">Campaign Headline</label>
                          <input 
                            name="title"
                            type="text" 
                            required
                            className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-xs text-white outline-none focus:border-amber-400"
                            placeholder="e.g. Flat 20% Off Painting" 
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-1">Short Subtext / Description</label>
                          <input 
                            name="desc"
                            type="text" 
                            required
                            className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-xs text-white outline-none focus:border-amber-400"
                            placeholder="e.g. Verified painters near you" 
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-1">Click Action Routing Category</label>
                          <select 
                            name="targetCat"
                            className="w-full bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-xs text-white outline-none focus:border-amber-400"
                          >
                            <option value="Painters">Painters</option>
                            <option value="Electricians">Electricians</option>
                            <option value="Mestri">Mestri / Masons</option>
                            <option value="Plumbers">Plumbers</option>
                            <option value="Carpenters">Carpenters</option>
                          </select>
                        </div>
                        <button type="submit" className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-2.5 rounded-xl text-xs uppercase tracking-wider mt-2 transition-all">
                          Add Active Poster
                        </button>
                      </form>
                    </div>

                    {/* Banners list */}
                    <div className="lg:col-span-2 space-y-4">
                      <h4 className="text-sm font-black uppercase text-amber-400 font-mono">Deployed Scrolling Campaigns ({banners.length})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {banners.map((b) => (
                          <div key={b.id} className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-lg relative flex flex-col justify-between">
                            <img src={b.imageUrl} className="h-32 w-full object-cover" />
                            <div className="p-4 space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-[9px] bg-amber-400/15 text-amber-400 font-extrabold px-2.5 py-1 rounded uppercase tracking-wider">
                                  Links To: {b.targetCategory}
                                </span>
                                <span className="text-[8px] text-slate-500 font-mono">{b.id}</span>
                              </div>
                              <h5 className="font-bold text-white text-xs">{b.title}</h5>
                              <p className="text-[10px] text-slate-400 leading-normal">{b.description}</p>
                            </div>
                            <div className="px-4 pb-4 border-t border-slate-900 pt-2 flex items-center justify-end">
                              <button 
                                onClick={() => {
                                  setBanners(prev => prev.filter(x => x.id !== b.id));
                                  triggerToast('Campaign terminated and removed.');
                                }}
                                className="text-red-400 hover:text-red-300 text-[10px] font-bold"
                              >
                                Terminate Poster
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TICKETS & DISPUTES PANEL */}
              {activeTab === 'tickets' && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h2 className="text-2xl font-black text-slate-950 flex items-center gap-2">
                        <HelpCircle className="w-6 h-6 text-primary" /> Authority Escalation Centre
                      </h2>
                      <p className="text-slate-500 text-xs font-semibold">
                        Real-time synchronization of disputes & complaints raised by Customers & Workers
                      </p>
                    </div>
                  </div>

                  {/* Summary Metric Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200/80 p-4 rounded-3xl shadow-sm border-l-4 border-l-blue-600">
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Active Tickets</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">
                        {platformTickets.filter(t => t.status !== 'Resolved').length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200/80 p-4 rounded-3xl shadow-sm border-l-4 border-l-amber-500">
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Customer Disputes</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">
                        {platformTickets.filter(t => t.userRole === 'customer' && t.status !== 'Resolved').length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200/80 p-4 rounded-3xl shadow-sm border-l-4 border-l-purple-500">
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Worker Disputes</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">
                        {platformTickets.filter(t => t.userRole === 'worker' && t.status !== 'Resolved').length}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200/80 p-4 rounded-3xl shadow-sm border-l-4 border-l-green-600">
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Resolved Tickets</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">
                        {platformTickets.filter(t => t.status === 'Resolved').length}
                      </p>
                    </div>
                  </div>

                  {/* Dynamic Ticket Loop */}
                  <div className="space-y-4">
                    {platformTickets.length === 0 ? (
                      <div className="bg-white border border-slate-200 rounded-[2rem] p-12 text-center">
                        <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <h4 className="font-bold text-slate-850">No Escalated Tickets or Disputes Found</h4>
                        <p className="text-xs text-slate-500 mt-1">Any tickets raised by clients or contractors will show up here instantly.</p>
                      </div>
                    ) : (
                      platformTickets.map((t) => {
                        const isWorker = t.userRole === 'worker';
                        const statusColors = 
                          t.status === 'Resolved' 
                            ? 'bg-green-50 text-green-700 border-green-200' 
                            : t.status === 'Under Investigation' 
                            ? 'bg-amber-50 text-amber-700 border-amber-200/80' 
                            : 'bg-blue-50 text-primary border-blue-200/80';

                        return (
                          <div key={t.id} className="bg-white border border-slate-205 rounded-[1.8rem] p-6 shadow-sm hover:shadow-md transition-all">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                              {/* Ticket Issue Details */}
                              <div className="lg:col-span-6 space-y-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-mono font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full uppercase tracking-widest">{t.id}</span>
                                  <span className={`text-[10px] font-black border px-2.5 py-0.5 rounded-full uppercase tracking-wider ${statusColors}`}>
                                    {t.status}
                                  </span>
                                  <span className="text-xs font-bold text-slate-400">{t.date}</span>
                                </div>
                                <div className="space-y-1.5">
                                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Escalated Dispute Category</p>
                                  <p className="text-xs font-extrabold text-blue-900 bg-blue-50/50 border border-blue-100 p-2 py-1 rounded-xl inline-block">
                                    {t.category || "General Support"}
                                  </p>
                                </div>
                                <div className="space-y-1.5">
                                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Issue Description</p>
                                  <h4 className="text-sm font-extrabold text-slate-800 leading-relaxed pr-4">
                                    "{t.title}"
                                  </h4>
                                </div>
                                {t.memo && (
                                  <div className="bg-amber-50/50 border border-amber-200/60 p-3 rounded-2xl text-[11px] text-amber-900 mt-2">
                                    <span className="font-extrabold block mb-0.5 text-amber-800 uppercase text-[9px] tracking-wider">Internal Investigator Memorandum:</span>
                                    {t.memo}
                                  </div>
                                )}
                              </div>

                              {/* Sender Complete details */}
                              <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l lg:border-r border-slate-100 lg:px-6 space-y-4 pt-4 lg:pt-0">
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Raised By Profile</p>
                                  <div className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 mt-1">
                                    <div className={`w-2.5 h-2.5 rounded-full ${isWorker ? "bg-purple-500" : "bg-blue-500"}`} />
                                    {t.userName || "BuildTrust Citizen"}
                                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${isWorker ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-primary"}`}>
                                      {t.userRole || "customer"}
                                    </span>
                                  </div>
                                </div>

                                <div className="space-y-2 text-xs">
                                  <div>
                                    <span className="text-slate-400 font-bold block">Secure Account Email:</span>
                                    <span className="text-slate-700 font-extrabold font-mono text-[11px] break-all">{t.userEmail}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-400 font-bold block">Verified Handphone:</span>
                                    <span className="text-slate-700 font-extrabold font-mono">{t.userPhone || "Not Disclosed"}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-400 font-bold block">Aadhaar KYC Verification Status:</span>
                                    <span className="text-green-600 font-black flex items-center gap-1 mt-0.5">
                                      <ShieldCheck className="w-3.5 h-3.5 inline" /> SECURE MATCHED
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Actions on Dispute */}
                              <div className="lg:col-span-3 flex flex-col justify-between items-stretch">
                                <div className="space-y-2">
                                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Authority Interventions</p>
                                  
                                  {t.status !== 'Resolved' ? (
                                    <>
                                      {t.status !== 'Under Investigation' && (
                                        <button 
                                          onClick={() => {
                                            const memo = prompt("Enter investigation update/memorandum for this ticket:", "Analyzing escrow history and contractor feedback...");
                                            if (memo !== null) {
                                              const updated = platformTickets.map(item => item.id === t.id ? { ...item, status: 'Under Investigation', memo } : item);
                                              setPlatformTickets(updated);
                                              localStorage.setItem('bt_platform_tickets', JSON.stringify(updated));
                                              triggerToast(`Dispute status changed to Under Investigation!`);
                                            }
                                          }}
                                          className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 border-none rounded-xl text-[10px] font-black tracking-wide uppercase py-2.5 transition-all text-center"
                                        >
                                          Investigate & Freeze Escrow
                                        </button>
                                      )}
                                      
                                      <button 
                                        onClick={() => {
                                          const updated = platformTickets.map(item => item.id === t.id ? { ...item, status: 'Resolved' } : item);
                                          setPlatformTickets(updated);
                                          localStorage.setItem('bt_platform_tickets', JSON.stringify(updated));
                                          triggerToast(`Settlement resolved. Notified customer & worker!`);
                                        }}
                                        className="w-full bg-primary hover:bg-primary/95 text-white border-none rounded-xl text-[10px] font-black tracking-wide uppercase py-2.5 transition-all text-center"
                                      >
                                        Authorize Settlement & Close
                                      </button>
                                      
                                      <button 
                                        onClick={() => {
                                          triggerToast(`Temporary escrow hold initiated for transaction associated with ${t.id}.`);
                                        }}
                                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-[10px] font-extrabold tracking-wide uppercase py-2.5 transition-all text-center"
                                      >
                                        Inspect Escrow Audit Log
                                      </button>
                                    </>
                                  ) : (
                                    <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
                                      <ShieldCheck className="w-6 h-6 text-green-600 mx-auto mb-1" />
                                      <span className="font-extrabold text-green-800 text-[11px] block uppercase tracking-wider">Settled & Locked</span>
                                      <span className="text-[9px] text-slate-500 font-medium block mt-0.5">Escrow release finalized.</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* PLATFORM REVENUE & EARNINGS PANEL */}
              {activeTab === 'earnings' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-blue uppercase flex items-center gap-2">
                      <Coins className="w-5 h-5 text-emerald-450" /> Platform Revenue & Commission Vault Ledger
                    </h3>
                    <p className="text-xs text-slate-400">View real-time commission earnings, total transacted escrow volume, and released payouts to professionals</p>
                  </div>

                  {/* Revenue Summary cards */}
                  {(() => {
                    const savedEarnings = localStorage.getItem('bt_admin_earnings');
                    const earningsData = savedEarnings ? JSON.parse(savedEarnings) : { totalEarnings: 0, history: [] };
                    
                    const totalGrossVolume = earningsData.history.reduce((sum: number, item: any) => sum + (item.totalAmount || 0), 0);
                    const totalReleased = earningsData.history.reduce((sum: number, item: any) => sum + (item.workerShare || 0), 0);
                    
                    return (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-sm border-l-4 border-l-emerald-500 flex flex-col justify-between">
                            <p className="text-[10px]  text-white font-extrabold uppercase tracking-wider mb-2">Total Commission Revenue</p>
                            <div>
                              <p className="text-3xl text-white text-emerald-450">₹{earningsData.totalEarnings.toLocaleString('en-IN')}</p>
                              <p className="text-[10px] text-white font-bold leading-none mt-1">Net Platform Fee Earnings</p>
                            </div>
                          </div>
                          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-sm border-l-4 border-l-blue-500 flex flex-col justify-between">
                            <p className="text-[10px] text-white font-extrabold uppercase tracking-wider mb-2">Gross Escrow Volume</p>
                            <div>
                              <p className="text-3xl font-black text-white">₹{totalGrossVolume.toLocaleString('en-IN')}</p>
                              <p className="text-[10px] text-white font-bold leading-none mt-1">Total Client Payments Escrowed</p>
                            </div>
                          </div>
                          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-sm border-l-4 border-l-amber-500 flex flex-col justify-between">
                            <p className="text-[10px] text-white font-extrabold uppercase tracking-wider mb-2">Released Pro Payouts</p>
                            <div>
                              <p className="text-3xl font-black text-amber-300">₹{totalReleased.toLocaleString('en-IN')}</p>
                              <p className="text-[10px] text-white font-bold leading-none mt-1">Wages Sent to Workers</p>
                            </div>
                          </div>
                        </div>

                        {/* Transaction history */}
                        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6">
                          <h4 className="text-sm font-black text-white uppercase tracking-wider mb-4">Commission Settlement History</h4>
                          
                          <div className="overflow-x-auto">
                            {earningsData.history.length === 0 ? (
                              <div className="py-12 text-center text-slate-550 font-medium font-sans">
                                <Coins className="w-12 h-12 mx-auto mb-3 text-slate-650 opacity-40" />
                                No commission payouts processed yet.
                                <p className="text-[11px] text-slate-650 mt-1">Platform commissions are settled automatically in real-time when workers mark jobs as completed.</p>
                              </div>
                            ) : (
                              <table className="w-full text-xs text-left">
                                <thead>
                                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[9px]">
                                    <th className="pb-3 pl-2">Settlement ID</th>
                                    <th className="pb-3">Client</th>
                                    <th className="pb-3">Worker & Category</th>
                                    <th className="pb-3">Gross Wages</th>
                                    <th className="pb-3">Rate</th>
                                    <th className="pb-3 text-emerald-450">Commission Earned</th>
                                    <th className="pb-3 text-amber-400">Worker Share</th>
                                    <th className="pb-3">Settled Date</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-900 text-slate-300 font-medium">
                                  {earningsData.history.map((h: any) => (
                                    <tr key={h.id} className="hover:bg-slate-900/40 transition-colors">
                                      <td className="py-3 pl-2 font-mono text-amber-300">#{h.id.split('_')[1] || h.id}</td>
                                      <td className="py-3 text-white font-bold">{h.customerName}</td>
                                      <td className="py-3">
                                        <div className="font-bold text-slate-205">{h.workerName}</div>
                                        <div className="text-[10px] text-slate-500 font-bold">{h.workerRole}</div>
                                      </td>
                                      <td className="py-3">₹{h.totalAmount}</td>
                                      <td className="py-3 font-mono text-slate-400">{h.commissionRate}%</td>
                                      <td className="py-3 text-emerald-450 font-bold">₹{h.commissionAmount}</td>
                                      <td className="py-3 text-amber-300 font-bold">₹{h.workerShare}</td>
                                      <td className="py-3 text-slate-450">{h.date}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

            </main>
          </div>

        </div>
      )}

    </div>
      {/* Document Preview Modal */}
      {activeDocPreview && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-[2rem] w-full max-w-lg p-6 relative flex flex-col items-center">
            <button 
              onClick={() => setActiveDocPreview(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="text-base font-black text-white mb-6 uppercase tracking-wider">{activeDocPreview.title}</h4>
            
            <div className="w-full aspect-square max-h-[350px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
              {activeDocPreview.url.startsWith('data:image') || activeDocPreview.url.startsWith('http') || activeDocPreview.url.includes('.') ? (
                <img src={activeDocPreview.url} className="w-full h-full object-contain" alt="Document Preview" />
              ) : (
                <div className="text-center p-6 text-slate-400 font-bold">
                  <FileText className="w-16 h-16 mx-auto mb-2 text-slate-500" />
                  <p>{activeDocPreview.url}</p>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => setActiveDocPreview(null)}
              className="mt-6 px-6 py-2.5 bg-slate-850 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}

      {/* Refund Config Modal */}
      {activeRefundBooking && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-[2rem] w-full max-w-md p-6 relative flex flex-col shadow-2xl">
            <button 
              onClick={() => setActiveRefundBooking(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="text-sm font-black text-white mb-4 uppercase tracking-wider text-center">Configure Booking Dispute Refund</h4>
            
            <div className="space-y-4 mb-6 text-slate-200">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Booking ID:</span>
                  <span className="text-white font-mono">{activeRefundBooking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Customer Name:</span>
                  <span className="text-white">{activeRefundBooking.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Worker Name:</span>
                  <span className="text-white">{activeRefundBooking.workerName || 'Not Assigned'}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-2 mt-2 font-bold text-xs">
                  <span className="text-slate-350">Gross Booking Value:</span>
                  <span className="text-amber-400 font-sans">₹{activeRefundBooking.total}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Net Worker Share:</span>
                  <span>₹{activeRefundBooking.total - (activeRefundBooking.total * (fares.commissionPct || 10) / 100)}</span>
                </div>
                {activeRefundBooking.workerId && (
                  <div className="flex justify-between text-[10px] text-slate-450 font-bold border-t border-slate-800 pt-2">
                    <span>Total Worker Ledger Balance:</span>
                    <span className="text-emerald-400 font-sans">₹{getWorkerNetEarnings(activeRefundBooking.workerId)}</span>
                  </div>
                )}
              </div>

              {/* Refund Customer Amount Input */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Refund to Customer (Wallet)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">₹</span>
                  <input 
                    type="number" 
                    min={0}
                    max={activeRefundBooking.total * 2}
                    value={refundCustAmt}
                    onChange={(e) => setRefundCustAmt(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-8 pr-4 text-xs text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setRefundCustAmt(activeRefundBooking.total)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-white rounded text-[10px] font-bold transition-all active:scale-95"
                  >
                    Full (₹{activeRefundBooking.total})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRefundCustAmt(parseFloat((activeRefundBooking.total / 2).toFixed(2)))}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-white rounded text-[10px] font-bold transition-all active:scale-95"
                  >
                    50% (₹{(activeRefundBooking.total / 2).toFixed(0)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRefundCustAmt(0)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-white rounded text-[10px] font-bold transition-all active:scale-95"
                  >
                    ₹0 (No Refund)
                  </button>
                </div>
              </div>

              {/* Deduct Worker Amount Input */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Deduction from Worker</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">₹</span>
                  <input 
                    type="number" 
                    min={0}
                    value={deductWorkerAmt}
                    onChange={(e) => setDeductWorkerAmt(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-8 pr-4 text-xs text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {(() => {
                    const workerObj = workers.find(w => w.id === activeRefundBooking.workerId);
                    const commPct = (workerObj && typeof workerObj.commission === 'number') ? workerObj.commission : (fares.commissionPct || 10);
                    const calculatedWorkerShare = activeRefundBooking.total - (activeRefundBooking.total * commPct / 100);
                    const ledgerBalance = getWorkerNetEarnings(activeRefundBooking.workerId);
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => setDeductWorkerAmt(calculatedWorkerShare)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-white rounded text-[10px] font-bold transition-all active:scale-95"
                        >
                          Booking Share (₹{calculatedWorkerShare.toFixed(0)})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeductWorkerAmt(ledgerBalance)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-white rounded text-[10px] font-bold transition-all active:scale-95"
                        >
                          Total Balance (₹{ledgerBalance.toFixed(0)})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeductWorkerAmt(0)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-white rounded text-[10px] font-bold transition-all active:scale-95"
                        >
                          ₹0 (No Deduction)
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setActiveRefundBooking(null)}
                className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmRefund}
                className="flex-1 px-4 py-3 bg-red-650 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Side Nav Component
function AdminNavBtn({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all text-left border",
        active 
          ? "bg-primary/10 text-primary font-black border-primary/20 shadow-sm" 
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-transparent"
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

// Operational summary card helper
function SummaryCard({ title, val, note, color, labelColor = "text-slate-900" }: { title: string, val: string | number, note: string, color: string, labelColor?: string }) {
  return (
    <div className={cn("bg-white border border-slate-200/80 p-5 rounded-3xl flex flex-col justify-between border-l-4 shadow-sm", color)}>
      <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider mb-2">{title}</p>
      <div className="space-y-1">
        <p className={cn("text-2xl font-black", labelColor === "text-white" ? "text-slate-900" : labelColor)}>{val}</p>
        <p className="text-[9px] text-slate-400 font-bold leading-none">{note}</p>
      </div>
    </div>
  );
}

// Service breakdown row component
function DistributionIndicator({ label, volume, pct, color }: { label: string, volume: string, pct: number, color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[11px] font-bold">
        <span className="text-slate-600">{label}</span>
        <span className="text-slate-800">{volume} ({(pct/10).toFixed(0)}%)</span>
      </div>
      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${pct/10}%` }} />
      </div>
    </div>
  );
}

// Interactive range overrides helper
function FareBar({ label, value, min, max, step, onChange }: { label: string, value: number, min: number, max: number, step: number, onChange: (val: number) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold">
        <span className="text-slate-700">{label}</span>
        <span className="text-primary font-black">{value}</span>
      </div>
      <div className="flex gap-4 items-center">
        <input 
          type="range" 
          min={min} 
          max={max} 
          step={step} 
          value={value} 
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full accent-primary bg-slate-200 cursor-pointer h-1.5 rounded-lg appearance-none" 
        />
        <span className="text-[10px] text-slate-400 font-mono w-8 text-right">{max}</span>
      </div>
    </div>
  );
}

export function resolveCommissionForRole(role: string, catCommissions: Record<string, number>): number | undefined {
  if (!role) return undefined;
  
  const cleanRole = role.toLowerCase().trim();
  
  // 1. Mestri / Masons
  if (cleanRole.includes('mestri') || cleanRole.includes('mason') || cleanRole.includes('mistry')) {
    return catCommissions['Mestri / Masons'];
  }
  
  // 2. Painters / Painters & Decorators
  if (cleanRole.includes('paint') || cleanRole.includes('painter')) {
    return catCommissions['Painters'] ?? catCommissions['Painters & Decorators'];
  }
  
  // 3. Electricians
  if (cleanRole.includes('electric')) {
    return catCommissions['Electricians'];
  }
  
  // 4. Plumbers
  if (cleanRole.includes('plumb')) {
    return catCommissions['Plumbers'];
  }
  
  // 5. Carpenters
  if (cleanRole.includes('carpent')) {
    return catCommissions['Carpenters'];
  }
  
  // 6. Welder / Fabricators
  if (cleanRole.includes('weld') || cleanRole.includes('fabricat')) {
    return catCommissions['Welder / Fabricators'];
  }

  // Exact match lookups
  for (const key of Object.keys(catCommissions)) {
    if (key.toLowerCase().trim() === cleanRole) {
      return catCommissions[key];
    }
  }
  
  // Partial match fallback
  for (const key of Object.keys(catCommissions)) {
    const cleanKey = key.toLowerCase().trim();
    if (cleanRole.includes(cleanKey) || cleanKey.includes(cleanRole)) {
      return catCommissions[key];
    }
  }
  
  return undefined;
}
