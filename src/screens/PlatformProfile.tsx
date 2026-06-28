import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  MapPin, 
  Calendar, 
  Wallet, 
  Settings, 
  HelpCircle, 
  Plus, 
  Trash2, 
  Check, 
  LogOut, 
  RefreshCw, 
  FileText, 
  HardHat, 
  ArrowRight, 
  MessageSquare,
  ShieldCheck,
  Star,
  Clock,
  Briefcase
} from 'lucide-react';
import { cn } from '../lib/utils';
import MapComponent from '../components/MapComponent';

// Predefined list of active service cities
const CITIES = ['Hyderabad', 'Noida', 'Delhi', 'Gurugram', 'Ghaziabad', 'Bengaluru', 'Mumbai', 'Pune'];

interface PlatformProfileProps {
  role: 'customer' | 'worker';
  bookings: any[];
  setBookings: React.Dispatch<React.SetStateAction<any[]>>;
  onLogout: () => void;
  onSwitchRole: () => void;
  workerPrimarySkill?: string;
  setWorkerPrimarySkill?: (skill: string) => void;
}

export default function PlatformProfile({
  role,
  bookings,
  setBookings,
  onLogout,
  onSwitchRole,
  workerPrimarySkill = 'Senior Mason',
  setWorkerPrimarySkill
}: PlatformProfileProps) {
  // Navigation tabs of the Zappyone-style profile section
  const [activeSubTab, setActiveSubTab] = React.useState<'info' | 'bookings' | 'wallet' | 'addresses' | 'tickets' | 'about'>('info');
  
  // Local profile states (simulated edit state)
  const [name, setName] = React.useState(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers && currentId) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === currentId);
        if (found) return found.name;
      }
    }
    const currentUserEmail = localStorage.getItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email');
    if (currentUserEmail) {
      const savedUsers = localStorage.getItem('bt_registered_users');
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        const found = parsed.find((u: any) => 
          u.email.trim().toLowerCase() === currentUserEmail.trim().toLowerCase() && 
          u.role === role
        );
        if (found && found.name) return found.name;
      }
    }
    return role === 'worker' ? 'Rajesh Kumar' : 'John Doe';
  });

  const [phone, setPhone] = React.useState(() => {
    const currentUserEmail = localStorage.getItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email');
    if (currentUserEmail) {
      const savedUsers = localStorage.getItem('bt_registered_users');
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        const found = parsed.find((u: any) => 
          u.email.trim().toLowerCase() === currentUserEmail.trim().toLowerCase() && 
          u.role === role
        );
        if (found && found.phone) return found.phone;
      }
    }
    return role === 'worker' ? '+91 9988776655' : '+91 9876543210';
  });

  const [email, setEmail] = React.useState(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers && currentId) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === currentId);
        if (found && found.email) return found.email;
      }
    }
    const currentUserEmail = localStorage.getItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email');
    if (currentUserEmail) return currentUserEmail;
    return role === 'worker' ? 'rajesh.paving@buildtrust.com' : 'john.doe@gmail.com';
  });
  const [selectedCity, setSelectedCity] = React.useState(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers && currentId) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === currentId);
        if (found) return found.city || 'Hyderabad';
      }
      return 'Hyderabad';
    }
    return 'Hyderabad';
  });

  const [workerAddress, setWorkerAddress] = React.useState(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers && currentId) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === currentId);
        if (found && found.location) return found.location;
      }
    }
    return 'Madhapur, Hyderabad';
  });

  const [workerLat, setWorkerLat] = React.useState(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers && currentId) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === currentId);
        if (found && found.latitude) return found.latitude;
      }
    }
    return 17.4483;
  });

  const [workerLng, setWorkerLng] = React.useState(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers && currentId) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === currentId);
        if (found && found.longitude) return found.longitude;
      }
    }
    return 78.3814;
  });

  const [isSaved, setIsSaved] = React.useState(false);

  // Daily rate state for worker
  const [pricePerDay, setPricePerDay] = React.useState(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === (currentId || 'w1') || w.name === 'Rajesh Kumar');
        if (found) {
          return found.pricePerDay;
        }
      }
      return 800;
    }
    return 0;
  });

  // Wallet State
  const [walletBalance, setWalletBalance] = React.useState(() => {
    const currentWorkerId = localStorage.getItem('bt_current_worker_id') || 'w1';
    if (role === 'worker') {
      const pKey = `bt_worker_payouts_${currentWorkerId}`;
      const pSaved = localStorage.getItem(pKey);
      const payouts = pSaved ? JSON.parse(pSaved) : (currentWorkerId === 'w1' ? [
        { id: 'pay1', customer: 'Amit Sharma', date: '2026-06-14', amount: 3500, type: 'Wages Released', desc: 'Secure Escrow matching for Senior Mason' },
        { id: 'pay2', customer: 'Vijay Kumar', date: '2026-06-11', amount: 4200, type: 'Wages Released', desc: 'Completed masonry upgrade' },
        { id: 'pay3', customer: 'Preesh Nair', date: '2026-06-08', amount: 250, type: 'Referral Cashback', desc: 'Verified onboarding code verified by Admin' },
        { id: 'pay4', customer: 'Preeti Singh', date: '2026-06-02', amount: 4500, type: 'Wages Released', desc: 'Double reinforcement wall project' }
      ] : []);

      const wKey = `bt_worker_withdrawals_${currentWorkerId}`;
      const wSaved = localStorage.getItem(wKey);
      const withdrawals = wSaved ? JSON.parse(wSaved) : [];

      const totalEarnings = payouts.reduce((sum: number, p: any) => sum + p.amount, 0);
      const totalWithdrawals = withdrawals.reduce((sum: number, w: any) => sum + w.amount, 0);
      return totalEarnings - totalWithdrawals;
    } else {
      const saved = localStorage.getItem('bt_customer_wallet_balance');
      return saved ? parseFloat(saved) : 0;
    }
  });

  const [transactions, setTransactions] = React.useState<any[]>(() => {
    const currentWorkerId = localStorage.getItem('bt_current_worker_id') || 'w1';
    if (role === 'worker') {
      const pKey = `bt_worker_payouts_${currentWorkerId}`;
      const pSaved = localStorage.getItem(pKey);
      const payouts = pSaved ? JSON.parse(pSaved) : (currentWorkerId === 'w1' ? [
        { id: 'pay1', customer: 'Amit Sharma', date: '2026-06-14', amount: 3500, type: 'Wages Released', desc: 'Secure Escrow matching for Senior Mason' },
        { id: 'pay2', customer: 'Vijay Kumar', date: '2026-06-11', amount: 4200, type: 'Wages Released', desc: 'Completed masonry upgrade' },
        { id: 'pay3', customer: 'Preesh Nair', date: '2026-06-08', amount: 250, type: 'Referral Cashback', desc: 'Verified onboarding code verified by Admin' },
        { id: 'pay4', customer: 'Preeti Singh', date: '2026-06-02', amount: 4500, type: 'Wages Released', desc: 'Double reinforcement wall project' }
      ] : []);

      const wKey = `bt_worker_withdrawals_${currentWorkerId}`;
      const wSaved = localStorage.getItem(wKey);
      const withdrawals = wSaved ? JSON.parse(wSaved) : [];

      const list = [
        ...payouts.map((p: any) => ({
          id: p.id,
          type: 'income',
          desc: p.desc || `Wages Released for ${p.customer}'s job`,
          amount: p.amount,
          date: p.date,
          status: 'Completed'
        })),
        ...withdrawals.map((w: any) => ({
          id: w.id,
          type: 'withdraw',
          desc: w.desc || `Withdrawal to Bank A/C`,
          amount: w.amount,
          date: w.date,
          status: 'Processed'
        }))
      ];
      return list.sort((a: any, b: any) => b.date.localeCompare(a.date));
    } else {
      const saved = localStorage.getItem('bt_customer_transactions');
      return saved ? JSON.parse(saved) : [];
    }
  });

  React.useEffect(() => {
    if (role === 'worker') {
      localStorage.setItem('bt_worker_wallet_balance', String(walletBalance));
    } else {
      localStorage.setItem('bt_customer_wallet_balance', String(walletBalance));
    }
  }, [walletBalance, role]);

  React.useEffect(() => {
    if (role === 'worker') {
      localStorage.setItem('bt_worker_transactions', JSON.stringify(transactions));
    } else {
      localStorage.setItem('bt_customer_transactions', JSON.stringify(transactions));
    }
  }, [transactions, role]);

  // Load wallet dynamically when bookings or role change
  React.useEffect(() => {
    const currentWorkerId = localStorage.getItem('bt_current_worker_id') || 'w1';
    if (role === 'worker') {
      const pKey = `bt_worker_payouts_${currentWorkerId}`;
      const pSaved = localStorage.getItem(pKey);
      const payouts = pSaved ? JSON.parse(pSaved) : (currentWorkerId === 'w1' ? [
        { id: 'pay1', customer: 'Amit Sharma', date: '2026-06-14', amount: 3500, type: 'Wages Released', desc: 'Secure Escrow matching for Senior Mason' },
        { id: 'pay2', customer: 'Vijay Kumar', date: '2026-06-11', amount: 4200, type: 'Wages Released', desc: 'Completed masonry upgrade' },
        { id: 'pay3', customer: 'Preesh Nair', date: '2026-06-08', amount: 250, type: 'Referral Cashback', desc: 'Verified onboarding code verified by Admin' },
        { id: 'pay4', customer: 'Preeti Singh', date: '2026-06-02', amount: 4500, type: 'Wages Released', desc: 'Double reinforcement wall project' }
      ] : []);

      const wKey = `bt_worker_withdrawals_${currentWorkerId}`;
      const wSaved = localStorage.getItem(wKey);
      const withdrawals = wSaved ? JSON.parse(wSaved) : [];

      const totalEarnings = payouts.reduce((sum: number, p: any) => sum + p.amount, 0);
      const totalWithdrawals = withdrawals.reduce((sum: number, w: any) => sum + w.amount, 0);
      setWalletBalance(totalEarnings - totalWithdrawals);

      const list = [
        ...payouts.map((p: any) => ({
          id: p.id,
          type: 'income',
          desc: p.desc || `Wages Released for ${p.customer}'s job`,
          amount: p.amount,
          date: p.date,
          status: 'Completed'
        })),
        ...withdrawals.map((w: any) => ({
          id: w.id,
          type: 'withdraw',
          desc: w.desc || `Withdrawal to Bank A/C`,
          amount: w.amount,
          date: w.date,
          status: 'Processed'
        }))
      ];
      setTransactions(list.sort((a: any, b: any) => b.date.localeCompare(a.date)));
    }
  }, [role, bookings]);

  const [amountToAdd, setAmountToAdd] = React.useState('');
  const [showAddMoney, setShowAddMoney] = React.useState(false);

  // Worker Withdrawal State
  const [withdrawAmount, setWithdrawAmount] = React.useState('');
  const [showWithdraw, setShowWithdraw] = React.useState(false);
  const [withdrawBank, setWithdrawBank] = React.useState('');
  const [withdrawIFSC, setWithdrawIFSC] = React.useState('');

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(withdrawAmount);
    if (val > 0) {
      if (val > walletBalance) {
        alert("Insufficient funds in available wallet balance.");
        return;
      }
      
      const currentWorkerId = localStorage.getItem('bt_current_worker_id') || 'w1';
      if (role === 'worker') {
        const wKey = `bt_worker_withdrawals_${currentWorkerId}`;
        const savedW = localStorage.getItem(wKey);
        const withdrawalsList = savedW ? JSON.parse(savedW) : [];
        withdrawalsList.unshift({
          id: 'with_' + Math.random().toString(36).substr(2, 9),
          type: 'withdraw',
          desc: `Withdrawal to Bank A/C: ${withdrawBank || 'State Bank of India'}`,
          amount: val,
          date: new Date().toISOString().split('T')[0],
          status: 'Processed'
        });
        localStorage.setItem(wKey, JSON.stringify(withdrawalsList));
      }

      setWalletBalance(prev => prev - val);
      setTransactions(prev => [
        {
          id: Math.random().toString(),
          type: 'withdraw',
          desc: `Withdrawal to Bank A/C: ${withdrawBank || 'State Bank of India'}`,
          amount: val,
          date: new Date().toISOString().split('T')[0],
          status: 'Processed'
        },
        ...prev
      ]);
      setWithdrawAmount('');
      setWithdrawBank('');
      setWithdrawIFSC('');
      setShowWithdraw(false);
      alert(`Withdrawal request of ₹${val} processed successfully to your registered bank account!`);
    }
  };

  const filteredBookings = React.useMemo(() => {
    if (role === 'worker') {
      const currentWorkerId = localStorage.getItem('bt_current_worker_id') || 'w1';
      return bookings.filter((b: any) => b.workerId === currentWorkerId);
    } else {
      const currentUserEmail = localStorage.getItem('bt_current_customer_email');
      return bookings.filter((b: any) => {
        if (b.customerEmail && currentUserEmail) {
          return b.customerEmail.trim().toLowerCase() === currentUserEmail.trim().toLowerCase();
        }
        return b.customerName && b.customerName.trim().toLowerCase() === name.trim().toLowerCase();
      });
    }
  }, [bookings, role, name]);

  // Handyman saved project addresses
  const [addresses, setAddresses] = React.useState([
    { id: '1', tag: 'Home Base', city: 'Noida', address: 'Apartment 4B, Sector 62, Noida, UP' },
    { id: '2', tag: 'Construction Site', city: 'Delhi', address: 'Plot 104, Block K, Dwarka Sect 12, New Delhi' }
  ]);
  const [newTag, setNewTag] = React.useState('New Site');
  const [newCity, setNewCity] = React.useState('Gurugram');
  const [newAddrVal, setNewAddrVal] = React.useState('');
  const [showAddAddr, setShowAddAddr] = React.useState(false);

  // Support Ticket Center
  const [tickets, setTickets] = React.useState<any[]>([]);
  const [newTicketTitle, setNewTicketTitle] = React.useState('');
  const [newTicketCat, setNewTicketCat] = React.useState(role === 'worker' ? 'Escrow Wages Release' : 'Payment & Escrow');
  const [ticketSuccess, setTicketSuccess] = React.useState(false);

  // Load and synchronize tickets belonging to this user
  React.useEffect(() => {
    const saved = localStorage.getItem('bt_platform_tickets');
    if (saved) {
      const parsed = JSON.parse(saved);
      const filtered = parsed.filter((t: any) => t.userEmail && t.userEmail.trim().toLowerCase() === email.trim().toLowerCase());
      setTickets(filtered);
    } else {
      const initial = [
        { id: 'T-982', title: role === 'worker' ? 'Wages dispute regarding masonry curing window Noida block-C' : 'Need dispute resolution for delayed grout', category: role === 'worker' ? 'Escrow Wages Release' : 'Payment & Escrow', date: '2026-06-11', status: 'Resolved', userEmail: email, userName: name, userPhone: phone, userRole: role },
        { id: 'T-102', title: role === 'worker' ? 'Verification status delayed for skilled master paving identity' : 'Verify team list update in Contractor Hub', category: role === 'worker' ? 'Badge & Verification' : 'Account Verification', date: '2026-06-15', status: 'Processing', userEmail: email, userName: name, userPhone: phone, userRole: role }
      ];
      try {
        const savedGlobal = localStorage.getItem('bt_platform_tickets');
        const currentAll = savedGlobal ? JSON.parse(savedGlobal) : [];
        initial.forEach(init => {
          if (!currentAll.some((item: any) => item.id === init.id)) {
            currentAll.push(init);
          }
        });
        localStorage.setItem('bt_platform_tickets', JSON.stringify(currentAll));
      } catch (err) {
        console.error(err);
      }
      setTickets(initial);
    }
  }, [email, role]);

  // Handle saving profile information
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);

    try {
      const savedUsers = localStorage.getItem('bt_registered_users');
      const currentUserEmail = localStorage.getItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email');
      if (savedUsers && currentUserEmail) {
        const parsedUsers = JSON.parse(savedUsers);
        const userIdx = parsedUsers.findIndex((u: any) => 
          u.email.trim().toLowerCase() === currentUserEmail.trim().toLowerCase() && 
          u.role === role
        );
        if (userIdx !== -1) {
          parsedUsers[userIdx].name = name;
          parsedUsers[userIdx].phone = phone;
          parsedUsers[userIdx].email = email;
          localStorage.setItem('bt_registered_users', JSON.stringify(parsedUsers));
          localStorage.setItem(role === 'worker' ? 'bt_current_worker_email' : 'bt_current_customer_email', email);
        }
      }
    } catch (err) {
      console.error('Error saving user profile updates', err);
    }

    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      let parsed = [];
      if (savedWorkers) {
        parsed = JSON.parse(savedWorkers);
      } else {
        parsed = [
          {
            id: 'w1',
            name: 'Rajesh Kumar',
            role: 'Mestri (Mason)',
            experience: 8,
            rating: 4.8,
            reviewsCount: 124,
            pricePerDay: 800,
            location: 'Sector 62, Noida',
            photo: 'https://images.unsplash.com/photo-1540560485458-3470b4752ef1?w=400&h=400&fit=crop',
            skills: ['Brick Work', 'Plastering', 'Flooring'],
            gallery: [
              'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&q=80',
              'https://images.unsplash.com/photo-1503387762-592dee58c160?w=800&q=80'
            ],
            availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            isFeatured: true,
            status: 'Active',
            commission: 10
          },
          {
            id: 'w2',
            name: 'Amit Singh',
            role: 'Electrician',
            experience: 5,
            rating: 4.5,
            reviewsCount: 89,
            pricePerDay: 600,
            location: 'Indirapuram, Ghaziabad',
            photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
            skills: ['Wiring', 'Appliance Repair', 'Lighting'],
            gallery: [
              'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80'
            ],
            availability: ['Mon', 'Wed', 'Fri', 'Sat'],
            status: 'Active',
            commission: 10
          },
          {
            id: 'w3',
            name: 'Sunita Devi',
            role: 'Daily Worker',
            experience: 3,
            rating: 4.2,
            reviewsCount: 45,
            pricePerDay: 450,
            location: 'Dwarka, Delhi',
            photo: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=400&h=400&fit=crop',
            skills: ['Cleaning', 'Lifting', 'Mixing'],
            gallery: [],
            availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            status: 'Active',
            commission: 10
          },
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
      }

      const currentId = localStorage.getItem('bt_current_worker_id') || 'w1';
      const foundIdx = parsed.findIndex((w: any) => w.id === currentId || w.name === 'Rajesh Kumar');
      if (foundIdx !== -1) {
        parsed[foundIdx] = {
          ...parsed[foundIdx],
          name: name,
          pricePerDay: pricePerDay,
          role: workerPrimarySkill,
          location: selectedCity === 'Hyderabad' ? workerAddress : selectedCity,
          city: selectedCity,
          latitude: workerLat,
          longitude: workerLng
        };
      } else {
        parsed.push({
          id: currentId,
          name: name,
          pricePerDay: pricePerDay,
          role: workerPrimarySkill,
          experience: 8,
          rating: 4.8,
          reviewsCount: 124,
          location: selectedCity === 'Hyderabad' ? workerAddress : selectedCity,
          city: selectedCity,
          photo: 'https://images.unsplash.com/photo-1540560485458-3470b4752ef1?w=400&h=400&fit=crop',
          skills: [workerPrimarySkill],
          gallery: [],
          availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          isFeatured: true,
          status: 'Active',
          commission: 10,
          latitude: workerLat,
          longitude: workerLng
        });
      }
      localStorage.setItem('bt_admin_workers', JSON.stringify(parsed));
      if (setWorkerPrimarySkill) {
        setWorkerPrimarySkill(workerPrimarySkill);
      }
    }

    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleAddMoneySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amountToAdd);
    if (!isNaN(val) && val > 0) {
      setWalletBalance(prev => prev + val);
      setTransactions(prev => [
        {
          id: Math.random().toString(),
          type: 'deposit',
          desc: 'Money added to wallet',
          amount: val,
          date: new Date().toISOString().split('T')[0],
          status: 'Processed'
        },
        ...prev
      ]);
      setAmountToAdd('');
      setShowAddMoney(false);
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAddrVal.trim()) {
      setAddresses(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          tag: newTag,
          city: newCity,
          address: newAddrVal
        }
      ]);
      setNewAddrVal('');
      setShowAddAddr(false);
    }
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses(prev => prev.filter(item => item.id !== id));
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTicketTitle.trim()) {
      const id = 'T-' + Math.floor(Math.random() * 900 + 100);
      const newTk = {
        id,
        title: newTicketTitle,
        category: newTicketCat,
        date: new Date().toISOString().split('T')[0],
        status: 'Processing',
        userEmail: email,
        userName: name,
        userPhone: phone,
        userRole: role
      };

      // Load existing list
      const savedGlobal = localStorage.getItem('bt_platform_tickets');
      const currentAll = savedGlobal ? JSON.parse(savedGlobal) : [];
      
      const updatedAll = [newTk, ...currentAll];
      localStorage.setItem('bt_platform_tickets', JSON.stringify(updatedAll));

      // Update local state by filtering
      setTickets(updatedAll.filter((t: any) => t.userEmail && t.userEmail.trim().toLowerCase() === email.trim().toLowerCase()));

      setNewTicketTitle('');
      setTicketSuccess(true);
      setTimeout(() => setTicketSuccess(false), 4400);
    }
  };

  return (
    <div id="zappyone-profile-root" className="min-h-screen bg-slate-50/50 pb-24 md:pb-12 text-slate-800">
      {/* Brand Profile Hero Banner */}
      <div className="relative bg-gradient-to-r from-blue-900 via-primary to-blue-700 text-white overflow-hidden py-10 px-6 md:px-12">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white/5 blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-amber-400/10 blur-2xl -ml-24 -mb-24 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-full border-4 border-white/20 overflow-hidden flex items-center justify-center text-4xl font-extrabold shadow-xl text-yellow-400">
                {name ? name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : (role === 'worker' ? 'RK' : 'JD')}
              </div>
              <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-blue-950 flex items-center justify-center">
                <span className="w-2 h-2 bg-white rounded-full animate-ping" />
              </div>
            </div>
            
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <h2 className="text-3xl font-extrabold tracking-tight">{name}</h2>
                <span className="bg-amber-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Verified
                </span>
              </div>
              <p className="text-blue-100/90 text-sm mt-1 font-medium flex items-center justify-center md:justify-start gap-2">
                <span>{email}</span>
                <span>•</span>
                <span>{selectedCity} (Active City)</span>
              </p>
              <div className="mt-2 flex flex-wrap justify-center md:justify-start gap-2">
                <span className="text-xs bg-black/20 backdrop-blur-sm border border-white/10 px-3 py-1 rounded-full font-bold">
                  Role: {role === 'worker' ? 'India Pro Expert' : 'Regular Customer'}
                </span>
                {role === 'worker' && (
                  <span className="text-xs bg-yellow-400 text-blue-950 px-3 py-1 rounded-full font-extrabold">
                    {workerPrimarySkill}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex md:flex-col gap-3 shrink-0">
            <button 
              onClick={onLogout} 
              className="bg-red-500/20 backdrop-blur-md text-red-100 hover:bg-red-500 hover:text-white px-4 py-2.5 rounded-2xl active:scale-95 transition-all text-xs font-bold flex items-center justify-center gap-2 border border-red-500/30"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace: Side panels on laptop, vertical stack on mobile */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Side Tabs navigation resembling Zappyone profile index */}
          <div className="w-full lg:w-72 shrink-0 bg-white border border-slate-200/60 rounded-3xl p-4 shadow-sm h-fit">
            <div className="mb-4 px-2 py-1 text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-3">
              Personal Portal
            </div>
            
            <nav className="space-y-1">
              <ProfileSidebarButton 
                active={activeSubTab === 'info'} 
                onClick={() => setActiveSubTab('info')} 
                label="Account Profile" 
                icon={<User className="w-5 h-5" />} 
              />
              <ProfileSidebarButton 
                active={activeSubTab === 'bookings'} 
                onClick={() => setActiveSubTab('bookings')} 
                label={role === 'worker' ? 'Assignments Escrow' : 'My Orders & Escrow'} 
                icon={<Calendar className="w-5 h-5" />} 
              />
              <ProfileSidebarButton 
                active={activeSubTab === 'wallet'} 
                onClick={() => setActiveSubTab('wallet')} 
                label="Money Wallet / Purse" 
                icon={<Wallet className="w-5 h-5" />} 
              />
              <ProfileSidebarButton 
                active={activeSubTab === 'addresses'} 
                onClick={() => setActiveSubTab('addresses')} 
                label="Project Locations" 
                icon={<MapPin className="w-5 h-5" />} 
              />
              <ProfileSidebarButton 
                active={activeSubTab === 'tickets'} 
                onClick={() => setActiveSubTab('tickets')} 
                label="Help Desk Tickets" 
                icon={<HelpCircle className="w-5 h-5" />} 
              />
              <ProfileSidebarButton 
                active={activeSubTab === 'about'} 
                onClick={() => setActiveSubTab('about')} 
                label="About & Guarantees" 
                icon={<ShieldCheck className="w-5 h-5" />} 
              />
            </nav>

            <div className="mt-8 pt-4 border-t border-slate-150 text-center">
              <p className="text-[11px] text-slate-400 font-bold tracking-wider">VERSION 2.4.1 (PROD)</p>
              <p className="text-[10px] text-slate-350 mt-1">Zero Commission Safe Network</p>
            </div>
          </div>

          {/* Active Panel Content Box */}
          <div className="flex-1 bg-white border border-slate-200/60 rounded-[2rem] p-6 md:p-8 shadow-sm min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSubTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                
                {/* ACCOUNT PROFILE TAB */}
                {activeSubTab === 'info' && (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 mb-6 flex items-center gap-2">
                      <User className="w-5 h-5 text-primary" /> Profile Management
                    </h3>
                    
                    <form onSubmit={handleSaveProfile} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Full Name</label>
                          <input 
                            type="text" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-primary focus:bg-white font-medium transition-all text-sm"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Phone Number</label>
                          <input 
                            type="tel" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-primary focus:bg-white font-medium transition-all text-sm"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Email Address</label>
                          <input 
                            type="email" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-primary focus:bg-white font-medium transition-all text-sm"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Working City Coverage</label>
                          <select 
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-primary focus:bg-white font-medium transition-all text-sm"
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                          >
                            {CITIES.map(ct => (
                              <option key={ct} value={ct}>{ct}</option>
                            ))}
                          </select>
                        </div>

                        {role === 'worker' && selectedCity === 'Hyderabad' && (
                          <div className="col-span-1 md:col-span-2 space-y-4 border-t border-slate-100 pt-4">
                            <div>
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Your Street Address / Location name</label>
                              <input 
                                type="text" 
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-primary focus:bg-white font-medium transition-all text-sm"
                                value={workerAddress}
                                onChange={(e) => setWorkerAddress(e.target.value)}
                                placeholder="e.g. Madhapur Hitech City Road, Hyderabad"
                                required
                              />
                            </div>
                            
                            <div>
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Pin Your Live Location on Map</label>
                              <div className="h-[200px] w-full border border-slate-200 rounded-3xl overflow-hidden relative shadow-inner">
                                <MapComponent 
                                  center={[workerLng, workerLat]}
                                  zoom={13}
                                  markers={[{
                                    id: 'worker-live',
                                    latitude: workerLat,
                                    longitude: workerLng,
                                    popupText: 'Your Selected Location'
                                  }]}
                                  onMapClick={(lng, lat) => {
                                    setWorkerLat(lat);
                                    setWorkerLng(lng);
                                  }}
                                  className="h-full w-full"
                                />
                              </div>
                              <div className="flex justify-between items-center mt-2 px-1 text-[11px] text-slate-500 font-bold">
                                <span>GPS Coordinates: {workerLat.toFixed(5)}, {workerLng.toFixed(5)}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (navigator.geolocation) {
                                      navigator.geolocation.getCurrentPosition((pos) => {
                                        setWorkerLat(pos.coords.latitude);
                                        setWorkerLng(pos.coords.longitude);
                                      }, (err) => {
                                        alert("Could not get current location: " + err.message);
                                      });
                                    } else {
                                      alert("Geolocation is not supported by your browser.");
                                    }
                                  }}
                                  className="text-primary hover:underline uppercase text-[9px] tracking-wide"
                                >
                                  🎯 Use My Device GPS
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {role === 'worker' && setWorkerPrimarySkill && (
                          <div className="col-span-1 md:col-span-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Primary Job Skills Designation</label>
                            <input 
                              type="text" 
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-primary focus:bg-white font-medium transition-all text-sm"
                              value={workerPrimarySkill}
                              onChange={(e) => setWorkerPrimarySkill(e.target.value)}
                              placeholder="e.g. Masonry Expert, Senior Tile Fitter"
                            />
                            <p className="text-[10px] text-slate-400 mt-1">This designation serves as your main catalog filter in Noida-NCR searches.</p>
                          </div>
                        )}

                        {role === 'worker' && (
                          <div className="col-span-1 md:col-span-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Daily Base Rate (₹)</label>
                            <input 
                              type="number" 
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-primary focus:bg-white font-medium transition-all text-sm"
                              value={pricePerDay}
                              onChange={(e) => setPricePerDay(parseInt(e.target.value) || 0)}
                              placeholder="e.g. 800"
                              min={100}
                              required
                            />
                            <p className="text-[10px] text-slate-400 mt-1">Daily base price offered to Noida and NCR clients. Changing this will update your rate on the platform and inside the admin control panel instantly.</p>
                          </div>
                        )}
                      </div>



                      <div className="flex items-center gap-4 border-t border-slate-100 pt-6">
                        <button 
                          type="submit" 
                          className="px-8 py-3 bg-primary text-white rounded-2xl font-bold text-sm shadow-lg shadow-primary/20 hover:bg-primary/95 active:scale-95 transition-all flex items-center gap-2"
                        >
                          <Check className="w-4 h-4" /> Save Profile Details
                        </button>
                        
                        {isSaved && (
                          <motion.span 
                            initial={{ opacity: 0, x: -10 }} 
                            animate={{ opacity: 1, x: 0 }} 
                            className="text-xs text-green-600 font-bold bg-green-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                          >
                            ✓ Account Profile updated successfully!
                          </motion.span>
                        )}
                      </div>
                    </form>
                  </div>
                )}

                {/* MY BOOKINGS & ESCROW TRACKER TAB */}
                {activeSubTab === 'bookings' && (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 mb-6 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" /> Escrow Payments & Assignments
                    </h3>

                    {filteredBookings.length > 0 ? (
                      <div className="space-y-6">
                        {filteredBookings.map((booking) => (
                          <div key={booking.id} className="bg-white border border-slate-150 rounded-[2rem] p-6 hover:shadow-md transition-shadow relative overflow-hidden group">
                            {/* Blue border accent */}
                            <div className="absolute top-0 bottom-0 left-0 w-2 bg-gradient-to-b from-primary to-blue-700" />
                            
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex items-center gap-4 pl-2">
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center overflow-hidden border border-slate-200">
                                  <HardHat className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-950 text-base">
                                    {role === 'worker' ? booking.customerName : booking.workerName || 'Skilled Partner'}
                                  </h4>
                                  <p className="text-xs font-bold text-primary flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" /> Booked: {booking.date}
                                  </p>
                                </div>
                              </div>

                              <div className="text-right">
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Escrow Secure Amount</p>
                                <p className="text-lg font-extrabold text-blue-900">₹{(booking.duration || 1) * (role === 'worker' ? 800 : (booking.totalCost || 750))}</p>
                              </div>
                            </div>

                            {/* Escrow Status visual timeline */}
                            <div className="mt-6 bg-slate-50 border border-slate-100 rounded-3xl p-4">
                              <div className="flex items-center justify-between mb-4">
                                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Payment State Escalation</p>
                                <span className={cn(
                                  "text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full",
                                  booking.status === 'pending' ? "bg-amber-100 text-amber-700" :
                                  booking.status === 'accepted' ? "bg-green-150 text-green-700 font-extrabold" :
                                  "bg-red-50 text-red-650"
                                )}>
                                  ● {booking.status === 'pending' ? 'Locked in Escrow' : 'Released to Pro'}
                                </span>
                              </div>

                              {/* Interactive Timeline dots */}
                              <div className="flex items-center justify-between text-center relative px-2 py-1">
                                <div className="absolute top-4 left-4 right-4 h-0.5 bg-slate-200 pointer-events-none" />
                                
                                <div className="relative z-10 flex flex-col items-center">
                                  <div className="w-7 h-7 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold shadow">1</div>
                                  <span className="text-[9px] font-extrabold text-slate-500 mt-1 uppercase">Deposited</span>
                                </div>
                                <div className="relative z-10 flex flex-col items-center">
                                  <div className={cn(
                                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow transition-colors",
                                    booking.status === 'accepted' ? "bg-green-500 text-white" : "bg-primary text-white"
                                  )}>2</div>
                                  <span className="text-[9px] font-extrabold text-slate-500 mt-1 uppercase">Allocated</span>
                                </div>
                                <div className="relative z-10 flex flex-col items-center">
                                  <div className={cn(
                                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow transition-colors",
                                    booking.status === 'accepted' ? "bg-green-550 text-white" : "bg-slate-200 text-slate-500"
                                  )}>3</div>
                                  <span className="text-[9px] font-extrabold text-slate-500 mt-1 uppercase">Released</span>
                                </div>
                              </div>
                            </div>

                            {/* Release Funds Button for Customer */}
                            {role === 'customer' && booking.status === 'pending' && (
                              <div className="mt-4 flex justify-end gap-2 pr-1 border-t border-slate-100 pt-4">
                                <span className="text-xs text-slate-500 self-center mr-2">Satisfied with the job outcome?</span>
                                <button 
                                  onClick={() => {
                                    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'accepted' } : b));
                                  }}
                                  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-xs font-extrabold shadow transition-all active:scale-95"
                                >
                                  Release Money Now
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-16 text-center border-2 border-dashed border-slate-200/80 rounded-3xl bg-slate-50 max-w-lg mx-auto">
                        <div className="w-16 h-16 bg-slate-200/80 rounded-full flex items-center justify-center mb-4 mx-auto text-slate-400">
                          <Calendar className="w-8 h-8" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-1">No Active Escrow Orders</h4>
                        <p className="text-xs text-slate-500 max-w-[280px] mx-auto">Once bookings are initiated, track hourly safety wages and funds locked secure right here.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* WALLET / CASH TAB */}
                {activeSubTab === 'wallet' && (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 mb-6 flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-primary" /> India Safe Escrow Purse/Wallet
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                      <div className="bg-gradient-to-br from-primary to-blue-900 text-white rounded-3xl p-6 shadow-md md:col-span-2 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
                        <span className="text-[10px] bg-white/10 border border-white/20 text-yellow-300 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest inline-block mb-3">
                          Verified Escrow Vault
                        </span>
                        <p className="text-xs text-blue-100 font-bold">AVAILABLE ESCROW BALANCE</p>
                        <h4 className="text-3xl font-black mt-1">₹{walletBalance.toLocaleString('en-IN')}</h4>
                        <p className="text-[10px] text-blue-200 mt-4 leading-relaxed">
                          Your money is secured strictly under state-approved escrow guidelines. Payouts processed dynamically to verified bank accounts.
                        </p>
                                      <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 flex flex-col justify-between">
                        <div>
                          <h5 className="font-bold text-slate-800 text-sm text-amber-600">Withdraw Funds</h5>
                          <p className="text-[10px] text-slate-400 mt-1">Transfer your available balance to your bank account.</p>
                        </div>

                        {!showWithdraw ? (
                          <button 
                            onClick={() => setShowWithdraw(true)}
                            className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-slate-950 py-2.5 rounded-xl text-xs font-black active:scale-95 transition-all shadow"
                          >
                            Withdraw Money
                          </button>
                        ) : (
                          <form onSubmit={handleWithdrawSubmit} className="mt-3 space-y-2">
                            <input 
                              type="number" 
                              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 placeholder-slate-400 outline-none font-bold text-xs text-slate-900"
                              placeholder="Amount (e.g. 2000)"
                              value={withdrawAmount}
                              onChange={(e) => setWithdrawAmount(e.target.value)}
                              required
                            />
                            <input 
                              type="text" 
                              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 placeholder-slate-400 outline-none text-xs text-slate-900"
                              placeholder="Bank A/C Number"
                              value={withdrawBank}
                              onChange={(e) => setWithdrawBank(e.target.value)}
                              required
                            />
                            <input 
                              type="text" 
                              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 placeholder-slate-400 outline-none text-xs text-slate-900"
                              placeholder="IFSC Code (e.g. SBIN0001024)"
                              value={withdrawIFSC}
                              onChange={(e) => setWithdrawIFSC(e.target.value)}
                              required
                            />
                            <div className="flex gap-2">
                              <button 
                                type="submit" 
                                className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 py-1.5 rounded-lg text-[10px] font-black"
                              >
                                Withdraw Now
                              </button>
                              <button 
                                type="button" 
                                onClick={() => setShowWithdraw(false)}
                                className="flex-1 bg-slate-200 text-slate-650 py-1.5 rounded-lg text-[10px]"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </div>        </div>
                    </div>

                    {/* Transaction Log list */}
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm mb-4">PURSE TRANSACTION REGISTER Logs</h4>
                      <div className="space-y-2 h-64 overflow-y-auto pr-1">
                        {transactions.map((tx) => (
                          <div key={tx.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center font-bold",
                                tx.type === 'income' || tx.type === 'deposit' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-650"
                              )}>
                                {tx.type === 'income' || tx.type === 'deposit' ? '+' : '-'}
                              </div>
                              <div>
                                <p className="font-extrabold text-slate-900">{tx.desc}</p>
                                <p className="text-[10px] text-slate-400 font-bold">{tx.date}</p>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className={cn(
                                "font-black text-sm",
                                tx.type === 'income' || tx.type === 'deposit' ? "text-green-600" : "text-slate-800"
                              )}>
                                ₹{tx.amount}
                              </p>
                              <span className="text-[9px] bg-slate-50 text-slate-500 border border-slate-100 px-2 py-0.5 rounded font-extrabold">
                                {tx.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* PROJECT LOCATIONS / SAVED ADDRESSES TAB */}
                {activeSubTab === 'addresses' && (
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-primary" /> Active Project Locations
                      </h3>
                      <button 
                        onClick={() => setShowAddAddr(!showAddAddr)}
                        className="text-xs bg-primary text-white border border-primary/20 px-4 py-2 rounded-xl flex items-center gap-2 font-bold hover:bg-primary/95 shadow-sm active:scale-95 transition-all"
                      >
                        <Plus className="w-4 h-4" /> Add New Location
                      </button>
                    </div>

                    {showAddAddr && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} 
                        animate={{ opacity: 1, height: 'auto' }} 
                        className="bg-slate-50 border border-slate-200 rounded-3xl p-6 mb-6"
                      >
                        <h4 className="font-bold text-slate-900 text-sm mb-4">Add Construction/Project Site Address</h4>
                        <form onSubmit={handleAddAddress} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <input 
                                type="text" 
                                className="w-full bg-white border border-slate-250 rounded-xl px-4 py-2.5 outline-none focus:border-primary text-xs font-bold"
                                placeholder="Address Nickname tag (e.g. Sector 12 Plot)"
                                value={newTag}
                                onChange={(e) => setNewTag(e.target.value)}
                                required
                              />
                            </div>
                            <div>
                              <select 
                                className="w-full bg-white border border-slate-250 rounded-xl px-4 py-2.5 outline-none focus:border-primary text-xs font-bold"
                                value={newCity}
                                onChange={(e) => setNewCity(e.target.value)}
                              >
                                {CITIES.map(cty => (
                                  <option key={cty} value={cty}>{cty}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div>
                            <textarea 
                              className="w-full bg-white border border-slate-250 rounded-xl px-4 py-2.5 outline-none focus:border-primary text-xs font-medium h-20 resize-none"
                              placeholder="Full Address details, landmark, postal pin code"
                              value={newAddrVal}
                              onChange={(e) => setNewAddrVal(e.target.value)}
                              required
                            />
                          </div>

                          <div className="flex gap-2 justify-end">
                            <button 
                              type="submit" 
                              className="bg-primary hover:bg-primary/95 text-white px-5 py-2 rounded-xl text-xs font-bold"
                            >
                              Add Address
                            </button>
                            <button 
                              type="button" 
                              onClick={() => setShowAddAddr(false)}
                              className="bg-slate-200 text-slate-650 px-5 py-2 rounded-xl text-xs"
                            >
                              Dismiss
                            </button>
                          </div>
                        </form>
                      </motion.div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {addresses.map((item) => (
                        <div key={item.id} className="bg-white border border-slate-200 shadow-sm hover:border-slate-350 rounded-2xl p-5 relative overflow-hidden group">
                          <div className="absolute right-4 top-4 opacity-50 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => handleDeleteAddress(item.id)} 
                              className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-md uppercase">
                            {item.tag}
                          </span>
                          <h4 className="font-extrabold text-slate-900 text-sm mt-3 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-primary" /> {item.city} Project Area
                          </h4>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed mt-2 pr-10">
                            {item.address}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* HELP DESK TICKETS CENTRE TAB */}
                {activeSubTab === 'tickets' && (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 mb-6 flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-primary" /> Support Center & Helpdesk
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 md:col-span-2">
                        <h4 className="font-bold text-slate-950 text-sm mb-4">Lodge a support request directly to BuildTrust</h4>
                        
                        <form onSubmit={handleCreateTicket} className="space-y-4">
                          <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Help Request Category</label>
                            <select 
                              className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-primary"
                              value={newTicketCat}
                              onChange={(e) => setNewTicketCat(e.target.value)}
                            >
                              {role === 'customer' ? (
                                <>
                                  <option value="Payment & Escrow">Payment & Escrow (Delayed release/refund)</option>
                                  <option value="Account Verification">Account Verification (Identity Badges)</option>
                                  <option value="Partner Matching">Partner Matching (Worker absent/no response)</option>
                                  <option value="Dispute Resolution">Dispute Resolution (Project dispute/poor plastering quality)</option>
                                </>
                              ) : (
                                <>
                                  <option value="Escrow Wages Release">Escrow Wages Release (Customer withholding wages)</option>
                                  <option value="Client Misconduct">Client Misconduct (Site abuse / scope creep)</option>
                                  <option value="Safety & Site Issues">Safety & Site Issues (Hazardous work environment)</option>
                                  <option value="Badge & Verification">Badge & Verification (Aadhaar or skill badging issue)</option>
                                </>
                              )}
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Full Description of issue</label>
                            <input 
                              type="text" 
                              className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2.5 text-xs font-medium outline-none focus:border-primary"
                              placeholder="Describe your query in detail..."
                              value={newTicketTitle}
                              onChange={(e) => setNewTicketTitle(e.target.value)}
                              required
                            />
                          </div>

                          <button 
                            type="submit" 
                            className="bg-primary text-white py-2 rounded-xl text-xs font-bold px-6 shadow-md shadow-primary/10 hover:bg-primary/95 active:scale-95 transition-all"
                          >
                            Submit Help Ticket
                          </button>
                        </form>
                        
                        {ticketSuccess && (
                          <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            className="bg-green-50 border border-green-150 rounded-xl p-3 text-[11px] text-green-700 font-extrabold mt-4"
                          >
                            ✓ Success! Ticket registered. Helpdesk agent will coordinate directly under 15 minutes.
                          </motion.div>
                        )}
                      </div>

                      {/* Right column: Raised list */}
                      <div className="bg-white border border-slate-150 rounded-[2rem] p-5 h-[340px] flex flex-col justify-between">
                        <div>
                          <h4 className="font-extrabold text-slate-900 text-sm mb-3">Raised Tickets</h4>
                          <div className="space-y-2 h-56 overflow-y-auto pr-1">
                            {tickets.map(tk => (
                              <div key={tk.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                                <div className="flex justify-between items-center text-[10px] font-bold">
                                  <span className="text-primary">{tk.id}</span>
                                  <span className={cn(
                                    "px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider",
                                    tk.status === 'Resolved' ? "bg-green-100 text-green-700 font-extrabold mt-0.5" : "bg-blue-100 text-blue-700 leading-normal"
                                  )}>
                                    {tk.status}
                                  </span>
                                </div>
                                <p className="text-[11px] font-black text-slate-900 truncate">{tk.title}</p>
                                <div className="flex justify-between text-[8px] text-slate-400 font-bold uppercase pt-1">
                                  <span>{tk.category}</span>
                                  <span>{tk.date}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ABOUT PLATFORM & INSURED GUARANTEES TAB */}
                {activeSubTab === 'about' && (
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4 mb-6 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-primary" /> BuildTrust Guarantees & Policy
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
                        <h4 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
                          🛡 BuildTrust Escrow Protection Plan
                        </h4>
                        <p className="text-xs text-slate-200 mt-3 leading-relaxed font-light">
                          All client finances are secured by direct, governmental-standard trust funds. No masonry expert can charge sudden supplementary wages without client digital clearance. Fully transparent and 100% dispute-free!
                        </p>
                        
                        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                          <div>
                            <p className="text-lg font-black text-white">₹5 Lakhs</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase">Work Damage Cover</p>
                          </div>
                          <div>
                            <p className="text-lg font-black text-white">100%</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase">Direct Escrow Guarantee</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6">
                        <h4 className="font-extrabold text-slate-900 text-sm mb-4">Official Helpdesk Contacts</h4>
                        <ul className="space-y-4">
                          <li className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <MessageSquare className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">Email Address Support Desk</p>
                              <p className="text-[11px] text-slate-500">support@buildtrust.com</p>
                            </div>
                          </li>
                          <li className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <MapPin className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">Corporate Head Office</p>
                              <p className="text-[11px] text-slate-500">Suite 502, DLF Cyber City, Sector 62, Noida, UP - 201301</p>
                            </div>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
}

interface ProfileSidebarButtonProps {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}

function ProfileSidebarButton({ active, onClick, label, icon }: ProfileSidebarButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left",
        active 
          ? "bg-slate-950 text-white shadow-md shadow-slate-950/20 scale-[1.01]" 
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      )}
    >
      <span className={cn(
        "transition-transform",
        active ? "text-amber-400 scale-110" : "text-slate-400"
      )}>
        {icon}
      </span>
      {label}
    </button>
  );
}
