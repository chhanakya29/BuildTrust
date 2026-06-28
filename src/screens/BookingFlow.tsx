import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Calendar, Clock, CheckCircle2, ChevronRight, CreditCard, Wallet, MapPin } from 'lucide-react';
import * as Icons from 'lucide-react';
import { MOCK_WORKERS } from '../constants/mockData';
import { cn } from '../lib/utils';
import MapComponent from '../components/MapComponent';

interface BookingFlowProps {
  workerId: string;
  onBack: () => void;
  onComplete: (bookingData: any) => void;
  bookings: any[];
  setBookings: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function BookingFlow({ workerId, onBack, onComplete, bookings, setBookings }: BookingFlowProps) {
  const workerList = React.useMemo(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    return saved ? JSON.parse(saved) : MOCK_WORKERS;
  }, []);
  const worker = workerList.find((w: any) => w.id === workerId) || workerList[0];
  const [step, setStep] = React.useState<'details' | 'payment' | 'connecting' | 'success' | 'busy'>('details');
  const [duration, setDuration] = React.useState(1);
  const [selectedDate, setSelectedDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [address, setAddress] = React.useState('');
  const [error, setError] = React.useState('');
  const [activeBookingId, setActiveBookingId] = React.useState<string | null>(null);

  const [selectedLatLng, setSelectedLatLng] = React.useState({ lat: 17.4483, lng: 78.3814 });

  const bookingMarkers = React.useMemo(() => {
    const el = document.createElement('div');
    el.className = 'relative flex items-center justify-center';
    el.innerHTML = `
      <div class="absolute w-8 h-8 rounded-full bg-blue-600/30 animate-ping"></div>
      <div class="relative w-6 h-6 rounded-full bg-blue-600 border-2 border-white shadow-md flex items-center justify-center">
        <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
      </div>
    `;
    return [{
      id: 'selected-gps',
      latitude: selectedLatLng.lat,
      longitude: selectedLatLng.lng,
      element: el,
      popupText: 'Your Work Location'
    }];
  }, [selectedLatLng]);
  
  const [selectedOption, setSelectedOption] = React.useState<'upi' | 'card' | 'cash' | 'wallet'>('upi');
  const [walletBalance, setWalletBalance] = React.useState(() => {
    const saved = localStorage.getItem('bt_customer_wallet_balance');
    return saved ? parseFloat(saved) : 0;
  });

  const totalCost = worker.pricePerDay * duration;

  const handleConfirm = () => {
    if (!address.trim()) {
      setError('Please provide your work location address.');
      return;
    }
    setError('');
    setStep('payment');
  };

  React.useEffect(() => {
    if (step === 'payment') {
      const saved = localStorage.getItem('bt_customer_wallet_balance');
      setWalletBalance(saved ? parseFloat(saved) : 0);
    }
  }, [step]);

  const handlePayment = () => {
    if (selectedOption === 'wallet') {
      if (walletBalance < totalCost) {
        alert("Insufficient funds in available wallet balance. Please select a different payment option.");
        return;
      }
      
      // Deduct from wallet balance
      const newBal = walletBalance - totalCost;
      setWalletBalance(newBal);
      localStorage.setItem('bt_customer_wallet_balance', String(newBal));
      
      // Add transaction to bt_customer_transactions
      const savedTx = localStorage.getItem('bt_customer_transactions');
      const transactions = savedTx ? JSON.parse(savedTx) : [];
      transactions.unshift({
        id: Math.random().toString(),
        type: 'expense',
        desc: `Escrow booking deposit for ${worker.name} (${worker.role})`,
        amount: totalCost,
        date: new Date().toISOString().split('T')[0],
        status: 'In Escrow'
      });
      localStorage.setItem('bt_customer_transactions', JSON.stringify(transactions));
    }

    const bookingId = Math.random().toString(36).substr(2, 9);
    const currentUserEmail = localStorage.getItem('bt_current_customer_email');
    let loggedInName = 'John Doe';
    if (currentUserEmail) {
      const savedUsers = localStorage.getItem('bt_registered_users');
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        const found = parsed.find((u: any) => 
          u.email.trim().toLowerCase() === currentUserEmail.trim().toLowerCase() && 
          u.role === 'customer'
        );
        if (found && found.name) {
          loggedInName = found.name;
        }
      }
    }

    const newBooking = {
      id: bookingId,
      workerId,
      workerName: worker.name,
      role: worker.role,
      duration,
      dur: `${duration} Day${duration > 1 ? 's' : ''}`,
      date: selectedDate,
      location: address,
      customerLat: selectedLatLng.lat,
      customerLng: selectedLatLng.lng,
      workerLat: worker.latitude || (selectedLatLng.lat + 0.005), // Start worker slightly away for route simulation
      workerLng: worker.longitude || (selectedLatLng.lng + 0.005),
      workerStartLat: worker.latitude || (selectedLatLng.lat + 0.005),
      workerStartLng: worker.longitude || (selectedLatLng.lng + 0.005),
      navStep: 0,
      isNavigating: false, // Starts when worker dashboard triggers it
      price: `₹${totalCost}`,
      total: totalCost,
      status: 'pending',
      customerName: loggedInName,
      customerEmail: currentUserEmail,
    };

    // 1. Add to setBookings (updates App.tsx state & triggers App's useEffect saving to localStorage)
    setBookings(prev => [...prev, newBooking]);

    // 2. Add notifications to localStorage for the worker
    const savedNotifications = localStorage.getItem('bt_notifications');
    const notificationsList = savedNotifications ? JSON.parse(savedNotifications) : [];
    notificationsList.push({
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Booking Request',
      message: `You have a new request from ${loggedInName}`,
      time: 'Just now',
      type: 'booking',
      workerId: workerId,
    });
    localStorage.setItem('bt_notifications', JSON.stringify(notificationsList));

    setActiveBookingId(bookingId);
    setStep('connecting');
  };

  // Poll for worker acceptance in localStorage to sync across tabs/roles in real-time
  React.useEffect(() => {
    if (step !== 'connecting' || !activeBookingId) return;

    const intervalId = setInterval(() => {
      const saved = localStorage.getItem('bt_bookings');
      if (saved) {
        const parsed = JSON.parse(saved);
        const currentBooking = parsed.find((b: any) => b.id === activeBookingId);
        if (currentBooking) {
          if (currentBooking.status === 'accepted') {
            clearInterval(intervalId);
            setStep('success');
            setBookings(parsed);
          } else if (currentBooking.status === 'rejected') {
            clearInterval(intervalId);
            setStep('busy');
            setBookings(parsed);
          }
        }
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [step, activeBookingId, setBookings]);

  const simulateWorkerAccept = () => {
    if (!activeBookingId) return;
    const saved = localStorage.getItem('bt_bookings');
    if (saved) {
      const parsed = JSON.parse(saved);
      const updated = parsed.map((b: any) => b.id === activeBookingId ? { ...b, status: 'accepted' } : b);
      localStorage.setItem('bt_bookings', JSON.stringify(updated));
      setBookings(updated);
      setStep('success');
    }
  };

  const simulateWorkerReject = () => {
    if (!activeBookingId) return;
    const saved = localStorage.getItem('bt_bookings');
    if (saved) {
      const parsed = JSON.parse(saved);
      const updated = parsed.map((b: any) => b.id === activeBookingId ? { ...b, status: 'rejected' } : b);
      localStorage.setItem('bt_bookings', JSON.stringify(updated));
      setBookings(updated);
      setStep('busy');
    }
  };

  const handleCancelBooking = () => {
    if (!activeBookingId) return;
    const saved = localStorage.getItem('bt_bookings');
    if (saved) {
      const parsed = JSON.parse(saved);
      const updated = parsed.map((b: any) => b.id === activeBookingId ? { ...b, status: 'cancelled' } : b);
      localStorage.setItem('bt_bookings', JSON.stringify(updated));
      setBookings(updated);
    }
    setStep('details');
  };

  const handleFinish = () => {
    onComplete({
      workerId,
      duration,
      date: selectedDate,
      location: address,
      price: `₹${totalCost}`,
      bookingId: activeBookingId,
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 md:py-12">
      <div className="flex-1 max-w-2xl mx-auto w-full bg-white md:rounded-[2rem] md:shadow-xl overflow-hidden flex flex-col">
        <div className="px-6 pt-8 pb-4 flex items-center gap-4 border-b border-slate-50">
          {step !== 'success' && step !== 'connecting' && step !== 'busy' && (
            <button onClick={onBack} className="md:hidden p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
              <ArrowLeft className="w-6 h-6 text-slate-900" />
            </button>
          )}
          <h2 className="text-xl font-bold text-slate-900">
            {step === 'details' ? 'Booking Details' : 
             step === 'payment' ? 'Payment' : 
             step === 'connecting' ? 'Connecting Worker' :
             step === 'busy' ? 'Worker Unavailable' :
             'Booking Confirmed'}
          </h2>
        </div>

        <div className="flex-1 px-6 py-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === 'details' && (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {/* Worker Summary */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-3xl">
                  <img src={worker.photo} alt={worker.name} className="w-16 h-16 rounded-2xl object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <h4 className="font-bold text-slate-900">{worker.name}</h4>
                    <p className="text-xs text-primary font-bold">{worker.role}</p>
                    <p className="text-xs text-slate-400 mt-1">₹{worker.pricePerDay}/day</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Date Selection */}
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 ml-1">Select Start Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input 
                        type="date" 
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-primary focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 ml-1">Duration (Days)</label>
                    <div className="flex items-center gap-3">
                      {[1, 2, 3, 5, 7].map(d => (
                        <button 
                          key={d}
                          onClick={() => setDuration(d)}
                          className={cn(
                            "flex-1 py-3 rounded-xl font-bold text-sm transition-all",
                            duration === d ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-slate-50 text-slate-500 border border-slate-100"
                          )}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Address Input */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 ml-1">Work Location Address</label>
                  <div className="relative">
                    <Icons.MapPin className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
                    <textarea 
                      placeholder="Enter full address where work is needed"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={cn(
                        "w-full bg-slate-50 border rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-primary focus:bg-white transition-all min-h-[80px] resize-none",
                        error ? "border-red-300" : "border-slate-100"
                      )}
                    />
                  </div>
                  {error && <p className="text-xs text-red-500 font-medium ml-1">{error}</p>}
                </div>

                {/* GPS Location Picker Map */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 ml-1">Select Exact GPS Location on Map</label>
                  <div className="h-[200px] w-full border border-slate-200 rounded-3xl overflow-hidden relative shadow-inner">
                    <MapComponent 
                      center={[selectedLatLng.lng, selectedLatLng.lat]}
                      zoom={14}
                      markers={bookingMarkers}
                      onMapClick={(lng, lat) => {
                        setSelectedLatLng({ lat, lng });
                      }}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex justify-between items-center px-1 text-[11px] text-slate-500 font-bold">
                    <span>GPS: {selectedLatLng.lat.toFixed(5)}, {selectedLatLng.lng.toFixed(5)}</span>
                    <span className="text-primary font-black uppercase text-[9px] tracking-wide animate-pulse">✓ Tap Map to Pin Location</span>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-slate-50 rounded-3xl p-6 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Service Fee</span>
                    <span className="text-slate-900 font-bold">₹{worker.pricePerDay} x {duration}</span>
                  </div>
                  <div className="h-px bg-slate-200 my-2" />
                  <div className="flex justify-between text-lg">
                    <span className="text-slate-900 font-bold">Total Amount</span>
                    <span className="text-primary font-bold">₹{totalCost}</span>
                  </div>
                </div>

                <button 
                  onClick={handleConfirm}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all"
                >
                  Proceed to Payment
                </button>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <PaymentOption 
                    title="UPI (GPay / PhonePe)" 
                    icon={<div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 font-bold text-xs">UPI</div>} 
                    selected={selectedOption === 'upi'}
                    onClick={() => setSelectedOption('upi')}
                  />
                  <PaymentOption 
                    title="Credit / Debit Card" 
                    icon={<CreditCard className="w-6 h-6 text-blue-600" />} 
                    selected={selectedOption === 'card'}
                    onClick={() => setSelectedOption('card')}
                  />
                  <PaymentOption 
                    title="Cash after Work" 
                    icon={<Wallet className="w-6 h-6 text-green-600" />} 
                    selected={selectedOption === 'cash'}
                    onClick={() => setSelectedOption('cash')}
                  />
                  <PaymentOption 
                    title={walletBalance < totalCost ? `Pay through Wallet (Bal: ₹${walletBalance} - Insufficient)` : `Pay through Wallet (Bal: ₹${walletBalance})`} 
                    icon={<Icons.Briefcase className="w-6 h-6 text-amber-500" />} 
                    selected={selectedOption === 'wallet'}
                    onClick={() => setSelectedOption('wallet')}
                  />
                </div>

                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Payment will be held securely and released to the worker only after you confirm job completion.
                  </p>
                </div>

                <button 
                  onClick={handlePayment}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all mt-8"
                >
                  Pay ₹{totalCost}
                </button>
              </motion.div>
            )}

            {step === 'connecting' && (
              <motion.div
                key="connecting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-6 text-center space-y-6"
              >
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100 border-t-primary animate-spin" />
                  <div className="absolute inset-2 bg-primary/5 rounded-full animate-pulse flex items-center justify-center">
                    <Icons.HardHat className="w-10 h-10 text-primary" />
                  </div>
                </div>

                <div className="space-y-2 max-w-sm">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Connecting to {worker.name}...</h3>
                  <p className="text-slate-500 text-sm leading-relaxed px-4">
                    Please wait while we notify the worker. We will redirect you as soon as they confirm the schedule.
                  </p>
                </div>

                <div className="w-full max-w-sm bg-slate-50 rounded-3xl p-4 border border-slate-100 flex items-center gap-4">
                  <img src={worker.photo} alt={worker.name} className="w-14 h-14 rounded-2xl object-cover shrink-0" referrerPolicy="no-referrer" />
                  <div className="text-left flex-1 min-w-0">
                    <h4 className="font-bold text-slate-900 truncate">{worker.name}</h4>
                    <p className="text-xs text-primary font-bold">{worker.role}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Awaiting live approval...</p>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/50 animate-pulse shrink-0">
                    Pinging
                  </span>
                </div>

                {/* Cancel Booking option for customer instead of developer simulation controls */}
                <div className="w-full max-w-sm mt-8 border-t border-slate-100 pt-6">
                  <button
                    onClick={handleCancelBooking}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl text-xs font-bold transition-all uppercase tracking-wider active:scale-95"
                  >
                    Cancel Booking Request
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 10 }}
                  >
                    <CheckCircle2 className="w-12 h-12 text-green-600" />
                  </motion.div>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Booking Confirmed!</h3>
                <p className="text-slate-500 mb-12 max-w-[250px] mx-auto">
                  {worker.name} has been notified and will contact you shortly.
                </p>

                <div className="w-full max-w-sm mx-auto space-y-4">
                  <button 
                    onClick={handleFinish}
                    className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all"
                  >
                    Go to Bookings
                  </button>
                  <button 
                    onClick={handleFinish}
                    className="w-full bg-slate-50 text-slate-600 py-4 rounded-2xl font-bold text-lg active:scale-95 transition-all animate-pulse"
                  >
                    Back to Home
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'busy' && (
              <motion.div
                key="busy"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-8 text-center"
              >
                <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mb-6 border border-rose-100">
                  <Icons.UserX className="w-12 h-12 text-rose-600" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Worker is Busy</h3>
                <p className="text-slate-500 mb-10 max-w-[280px] mx-auto text-sm leading-relaxed">
                  Unfortunately, {worker.name} is currently occupied or unavailable for the selected slot. Let's find another expert!
                </p>

                <div className="w-full max-w-sm mx-auto space-y-3">
                  <button 
                    onClick={onBack}
                    className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-all"
                  >
                    Search Other Professionals
                  </button>
                  <button 
                    onClick={onBack}
                    className="w-full bg-slate-50 text-slate-600 py-4 rounded-2xl font-bold text-base active:scale-95 transition-all hover:bg-slate-100"
                  >
                    Back to Profile
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function PaymentOption({ title, icon, selected, onClick }: any) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "p-4 rounded-2xl flex items-center justify-between border-2 transition-all cursor-pointer",
        selected ? "border-primary bg-primary-light/10" : "border-slate-100 bg-slate-50"
      )}
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
          {icon}
        </div>
        <span className="font-bold text-slate-900">{title}</span>
      </div>
      <div className={cn(
        "w-6 h-6 rounded-full border-2 flex items-center justify-center",
        selected ? "border-primary bg-primary" : "border-slate-300"
      )}>
        {selected && <div className="w-2 h-2 bg-white rounded-full" />}
      </div>
    </div>
  );
}
