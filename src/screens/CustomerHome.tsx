import React from 'react';
import { motion } from 'motion/react';
import { Search, MapPin, Star, Bell, Filter, ChevronRight } from 'lucide-react';
import { CATEGORIES, MOCK_WORKERS } from '../constants/mockData';
import { cn } from '../lib/utils';
import * as Icons from 'lucide-react';

interface CustomerHomeProps {
  onSelectWorker: (workerId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenMapSearch?: () => void;
}

export default function CustomerHome({ onSelectWorker, searchQuery, onSearchChange, onOpenMapSearch }: CustomerHomeProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);

  const [websiteFeedback, setWebsiteFeedback] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_website_feedback');
    return saved ? JSON.parse(saved) : [
      { id: "web-def-1", name: "Aashish Gurnani", role: "Villa Builder, Sector 15 Noida", comment: "Absolutely amazing platform. Hired Rajesh Kumar for plastering. The Escrow payment mode gives absolute peace of mind. Highly recommended!", stars: 5, date: "2 days ago" },
      { id: "web-def-2", name: "Pragati Deshmukh", role: "Manager, cyber park office", comment: "Hired daily carpenters to install team workstations. Direct chat interface let me check their prior plaster/carpentry photos easily. Simple & verified.", stars: 5, date: "1 week ago" },
      { id: "web-def-3", name: "Vikram Sethi", role: "House Renovation Project", comment: "Building construction usually suffers from contractor delays and middleman commissions. BuiltTrust solved this elegantly. Direct wages, zero commission!", stars: 5, date: "3 weeks ago" }
    ];
  });

  const [feedComment, setFeedComment] = React.useState('');
  const [feedRating, setFeedRating] = React.useState(5);
  const [feedName, setFeedName] = React.useState(() => {
    const currentUserEmail = localStorage.getItem('bt_current_customer_email');
    if (currentUserEmail) {
      const savedUsers = localStorage.getItem('bt_registered_users');
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        const found = parsed.find((u: any) => 
          u.email.trim().toLowerCase() === currentUserEmail.trim().toLowerCase() && 
          u.role === 'customer'
        );
        if (found && found.name) return found.name;
      }
    }
    return '';
  });

  React.useEffect(() => {
    const saved = localStorage.getItem('bt_website_feedback');
    if (saved) {
      setWebsiteFeedback(JSON.parse(saved));
    }
  }, []);

  const handleWebsiteFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedComment.trim()) return;

    const newFeedback = {
      id: 'web-feed_' + Math.random().toString(36).substr(2, 9),
      name: feedName.trim() || 'Guest Customer',
      role: 'Customer, Noida Node',
      comment: feedComment.trim(),
      stars: feedRating,
      date: 'Just now'
    };

    const updated = [newFeedback, ...websiteFeedback];
    setWebsiteFeedback(updated);
    localStorage.setItem('bt_website_feedback', JSON.stringify(updated));

    setFeedComment('');
    setFeedRating(5);
    alert('🎉 Thank you for your feedback about BuildTrust! Your comment has been posted below.');
  };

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

  const [showNotifications, setShowNotifications] = React.useState(false);
  const [notifications, setNotifications] = React.useState([
    { id: 1, title: 'Identity Verified ✓', text: 'Email authenticated using digital verification protocol matching registration.', time: 'Just now', read: false },
    { id: 2, title: 'Safe Escrow locked', text: '₹3,500 safely locked in BuildTrust Escrow Vault and secured.', time: '2 hours ago', read: false },
    { id: 3, title: 'Commission tier active', text: 'Admin set standard commission to 10% for this booking node.', time: '1 day ago', read: true }
  ]);
  const unreadCount = notifications.filter(n => !n.read).length;

  // Retrieve the referral rewards set by admin
  const adminRewards = React.useMemo(() => {
    const saved = localStorage.getItem('bt_admin_referral_rewards');
    return saved ? JSON.parse(saved) : {
      customerAmount: 150,
      workerAmount: 250
    };
  }, []);

  const [refFriendName, setRefFriendName] = React.useState('');
  const [refFriendEmail, setRefFriendEmail] = React.useState('');

  const handleCustomerReferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refFriendName || !refFriendEmail) return;
    
    // Create a pending referral in localStorage
    const saved = localStorage.getItem('bt_pending_referrals');
    const referrals = saved ? JSON.parse(saved) : [];
    
    const newRef = {
      id: 'ref-' + Date.now().toString().slice(-4),
      email: refFriendEmail.trim(),
      friendName: refFriendName.trim(),
      referrerRole: 'customer',
      amount: adminRewards.customerAmount,
      status: 'pending'
    };
    
    referrals.push(newRef);
    localStorage.setItem('bt_pending_referrals', JSON.stringify(referrals));

    // Prompt success alert (no longer crediting immediately, it's pending activation!)
    alert(`Success under Admin Protocol! Referral invite sent to ${refFriendName} (${refFriendEmail}). The ₹${adminRewards.customerAmount} cashback will be automatically credited to your Escrow wallet when they log in/verify this email!`);
    
    setRefFriendName('');
    setRefFriendEmail('');
  };

  const [allWorkers, setAllWorkers] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    return saved ? JSON.parse(saved) : MOCK_WORKERS;
  });

  const filteredWorkers = allWorkers.filter(worker => {
    const matchesSearch = worker.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         worker.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         worker.skills.some((skill: string) => skill.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = !selectedCategory || worker.role.toLowerCase() === selectedCategory.toLowerCase() || 
                           worker.skills.some((skill: string) => skill.toLowerCase() === selectedCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full bg-white pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-6 bg-white sticky top-0 z-10 md:hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Your Location</p>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1">
                Madhapur, Hyderabad <Icons.ChevronDown className="w-4 h-4" />
              </p>
            </div>
          </div>
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center relative active:scale-95 transition-transform"
            >
              <Bell className="w-5 h-5 text-slate-600" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-slate-150 rounded-2xl shadow-xl p-4 z-50 text-left">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-3">
                  <span className="text-xs font-black text-slate-900 uppercase">My Notifications</span>
                  <button 
                    onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                    className="text-[10px] text-primary font-bold hover:underline"
                  >
                    Clear All
                  </button>
                </div>
                <div className="space-y-3 max-h-52 overflow-y-auto">
                  {notifications.map(n => (
                    <div key={n.id} className={cn("p-2 rounded-xl", n.read ? "bg-white" : "bg-blue-50/50 border-l-2 border-primary")}>
                      <p className="text-xs font-bold text-slate-950">{n.title}</p>
                      <p className="text-[10px] text-slate-500 mt-1 leading-normal">{n.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search for workers or services"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-12 outline-none focus:border-primary focus:bg-white transition-all text-sm font-semibold"
            />
            <button className="absolute right-4 top-1/2 -translate-y-1/2 text-primary hover:text-primary-dark">
              <Filter className="w-5 h-5" />
            </button>
          </div>
          <button 
            onClick={onOpenMapSearch}
            className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all shrink-0 pointer-events-auto"
            title="Search on Map"
          >
            <Icons.Map className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pt-6 md:pt-0">
        {/* Categories */}
        <section className="px-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">Categories</h3>
            <button 
              onClick={() => setSelectedCategory(null)}
              className="text-primary text-sm font-bold"
            >
              Clear
            </button>
          </div>
          <div className="flex md:grid md:grid-cols-7 gap-4 overflow-x-auto md:overflow-visible pb-2 -mx-6 px-6 md:mx-0 md:px-0 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const Icon = (Icons as any)[cat.icon];
              const isActive = selectedCategory === cat.name;
              return (
                <button 
                  key={cat.id} 
                  onClick={() => setSelectedCategory(isActive ? null : cat.name)}
                  className="flex flex-col items-center gap-2 min-w-[80px] md:min-w-0"
                >
                  <div className={cn(
                    "w-16 h-16 md:w-full md:aspect-square md:h-auto rounded-2xl flex items-center justify-center transition-all active:scale-95 group border border-transparent hover:border-slate-200",
                    isActive ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                  )}>
                    <Icon className={cn("w-8 h-8", isActive ? "text-white" : "text-slate-600")} />
                  </div>
                  <span className={cn(
                    "text-xs font-bold text-center truncate w-full",
                    isActive ? "text-primary font-extrabold" : "text-slate-600"
                  )}>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Labeled Search on Map Option */}
        <section className="px-6 mb-8">
          <div 
            onClick={onOpenMapSearch}
            className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-850 rounded-3xl p-5 text-white flex items-center justify-between shadow-lg hover:shadow-xl active:scale-[0.99] transition-all"
          >
            <div className="space-y-1">
              <span className="text-[9px] bg-white/20 text-white font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                🗺️ GPS Location Radar
              </span>
              <h4 className="text-base font-black tracking-tight mt-1">Search Workers on Live Map</h4>
              <p className="text-[10px] text-blue-100 leading-normal font-medium">Pinpoint verified specialists closest to your site in Hyderabad</p>
            </div>
            <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 shrink-0">
              <Icons.Map className="w-5 h-5 text-white" />
            </div>
          </div>
        </section>

        {/* Promo Card */}
        <section className="px-6 mb-8 hidden md:block">
          <div className="bg-gradient-to-br from-primary to-blue-700 rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="relative z-10 max-w-md">
              <h4 className="text-3xl font-bold mb-4">Need a Full Contract?</h4>
              <p className="text-blue-100 text-lg mb-6">Get verified contractors for your large projects with guaranteed quality and timely delivery.</p>
              <button className="bg-white text-primary px-8 py-3 rounded-2xl text-lg font-bold shadow-xl active:scale-95 transition-all">
                Find Contractors
              </button>
            </div>
            <Icons.HardHat className="absolute -right-8 -bottom-8 w-64 h-64 text-white/10 rotate-12" />
          </div>
        </section>

        {/* Dynamic Offers & Discounts Carousel */}
        {banners.length > 0 && (
          <section className="px-6 mb-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4 font-sans tracking-tight">Offers & Discounts</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar snap-x snap-mandatory">
              {banners.map((b) => (
                <div 
                  key={b.id}
                  onClick={() => {
                    const mappedCat = b.targetCategory === "Mestri / Masons" || b.targetCategory === "Mestri" ? "Mestri / Masons" : b.targetCategory;
                    setSelectedCategory(mappedCat);
                  }}
                  className="min-w-[280px] md:min-w-[420px] aspect-[2.2/1] bg-slate-950 rounded-3xl overflow-hidden relative cursor-pointer snap-start border border-slate-800 shadow-md flex-shrink-0 group hover:border-slate-700 transition-all active:scale-[0.99]"
                >
                  <img src={b.imageUrl} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-all duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/60 to-transparent" />
                  <div className="absolute inset-x-5 inset-y-4 flex flex-col justify-between text-white z-10 pointer-events-none">
                    <span className="text-[9px] bg-amber-400 text-slate-950 font-black px-2.5 py-1 rounded w-fit uppercase tracking-wider">
                      Promo Code Verified
                    </span>
                    <div>
                      <h4 className="font-extrabold text-sm md:text-base leading-tight tracking-tight text-white">{b.title}</h4>
                      <p className="text-[10px] md:text-xs text-slate-300 leading-normal line-clamp-2 mt-1">{b.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Featured Workers */}
        <section className="px-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">
              {searchQuery || selectedCategory ? 'Search Results' : 'Top Rated Near You'}
            </h3>
            <p className="text-slate-400 text-sm font-medium">{filteredWorkers.length} workers found</p>
          </div>
          
          {filteredWorkers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorkers.map((worker) => (
                <WorkerCard 
                  key={worker.id} 
                  worker={worker} 
                  onClick={() => onSelectWorker(worker.id)} 
                />
              ))}
            </div>
          ) : (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Search className="w-10 h-10 text-slate-300" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">No workers found</h4>
              <p className="text-slate-500 text-sm max-w-[250px]">Try adjusting your search or category filters to find what you're looking for.</p>
              <button 
                onClick={() => {
                  onSearchChange('');
                  setSelectedCategory(null);
                }}
                className="mt-6 text-primary font-bold"
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>

        {/* Why Choose BuildTrust - Inspired by Zappyone */}
        <section className="px-6 py-12 bg-slate-50/50 border-t border-b border-slate-100 mb-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-[10px] bg-primary/10 text-primary font-extrabold px-3 py-1 rounded-full uppercase tracking-widest inline-block">
                ★ Platform Policy Guarantees
              </span>
              <h3 className="text-2xl font-black text-slate-900 mt-2 tracking-tight md:text-3xl">
                Why India Prefers BuildTrust Over Brokers
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                We are India's premium secure hub linking verified skilled masons, painters, electricians, and carpenters directly without middlemen!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <GuaranteeCard 
                title="100% Verified Partners" 
                desc="Every professional goes through extensive identity verify background checks including physical verification."
                icon={<Icons.ShieldCheck className="w-6 h-6 text-emerald-500" />}
              />
              <GuaranteeCard 
                title="Safe Escrow Wallet" 
                desc="Your money is held secure under India escrow rules and only released when the job is finalized to your satisfaction."
                icon={<Icons.Wallet className="w-6 h-6 text-primary" />}
              />
              <GuaranteeCard 
                title="No Hidden Brokerage" 
                desc="Connect directly, interview directly on chat & negotiate. Save thousands on contractor commissions!"
                icon={<Icons.Percent className="w-6 h-6 text-amber-500" />}
              />
              <GuaranteeCard 
                title="24/7 Helpline Support" 
                desc="Helpdesk support tickets resolved instantly. Dispute managers ready to coordinate site visits if needed."
                icon={<Icons.HelpCircle className="w-6 h-6 text-blue-500" />}
              />
            </div>
          </div>
        </section>

        {/* Become a Partner Call to Action - Zappyone Style */}
        <section className="px-6 mb-12">
          <div className="max-w-6xl mx-auto">
            <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl -mr-20 -mt-20 pointer-events-none" />
              <div className="relative z-10 max-w-lg">
                <span className="bg-amber-400 text-slate-900 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                  Join India's Top 1% Professionals
                </span>
                <h4 className="text-2xl md:text-3xl font-extrabold mt-3 tracking-tight">Earn up to ₹40,000/month as verified BuildTrust Expert</h4>
                <p className="text-slate-300 text-sm mt-3 leading-relaxed">
                  Register as an individual Mason, Carpenter, Painter or manage your construction teams under the Contractor Hub. Zero commission signup forever!
                </p>
              </div>
              <div className="relative z-10 shrink-0">
                <button 
                  onClick={() => alert('To join as a Partner: Simply switch your role via the Profile panel to become a Professional!')}
                  className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-8 py-3.5 rounded-2xl font-bold text-sm shadow-xl active:scale-95 transition-all flex items-center gap-2"
                >
                  Join as an Partner <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOMER REFERRAL PROGRAM */}
        <section className="px-6 mb-12">
          <div className="max-w-6xl mx-auto">
            <div className="bg-amber-400 text-slate-950 rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row justify-between items-center gap-6 relative overflow-hidden shadow-lg">
              <div className="absolute right-0 top-0 bg-amber-500 w-32 h-32 rounded-full transform translate-x-12 -translate-y-12 filter blur opacity-50" />
              <div className="relative z-10 max-w-2xl">
                <div className="flex flex-col gap-1">
                  <span className="bg-slate-950 text-amber-400 text-[9px] font-black px-2.5 py-1 rounded w-fit uppercase tracking-widest">
                    Referral Bonusing Program Active
                  </span>
                  <span className="text-[10px] text-slate-900 font-extrabold uppercase bg-white/35 px-2 py-0.5 rounded w-fit tracking-wide">
                    Amount fixed by Admin in setup panel
                  </span>
                </div>
                <h4 className="text-xl md:text-2xl font-black mt-3 leading-tight uppercase tracking-tight">
                  Invite your friends and earn ₹{adminRewards.customerAmount} Cashback!
                </h4>
                <p className="text-xs text-slate-900 font-medium leading-relaxed max-w-xl mt-1 opacity-90">
                  Spread the absolute security of middleman-free, verified daily wages. Once your referred friends sign up on Noida registry, you instantly receive ₹{adminRewards.customerAmount} wallet credit to secure your projects.
                </p>
              </div>

              <div className="relative z-10 bg-white/40 p-4 rounded-2xl border border-white/20 w-full lg:w-96 shrink-0">
                <form onSubmit={handleCustomerReferSubmit} className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      placeholder="Friend's Name"
                      required
                      value={refFriendName}
                      onChange={(e) => setRefFriendName(e.target.value)}
                      className="bg-white/70 border-0 placeholder-slate-700 text-slate-950 font-medium rounded-xl px-3 py-2 text-xs outline-none focus:bg-white"
                    />
                    <input 
                      type="email" 
                      placeholder="Friend's Email ID"
                      required
                      value={refFriendEmail}
                      onChange={(e) => setRefFriendEmail(e.target.value)}
                      className="bg-white/70 border-0 placeholder-slate-700 text-slate-950 font-medium rounded-xl px-3 py-2 text-xs outline-none focus:bg-white"
                    />
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-slate-950 hover:bg-slate-900 text-white font-black py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all active:scale-[0.98]"
                  >
                    Send Invite Now & Get Cashback
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials section */}
        <section className="px-6 mb-16">
          <div className="max-w-6xl mx-auto">
            <h3 className="text-lg font-bold text-slate-900 mb-6 font-sans">Verified Customer Feedback</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {websiteFeedback.slice(0, 6).map((item) => (
                <ReviewBox 
                  key={item.id}
                  name={item.name} 
                  role={item.role || 'Verified Customer'}
                  comment={item.comment} 
                  stars={item.stars || 5}
                />
              ))}
            </div>

            {/* Direct Feedback Form */}
            <div className="mt-12 bg-slate-50 border border-slate-100 rounded-[2.5rem] p-6 md:p-8 max-w-2xl mx-auto">
              <h4 className="text-lg font-black text-slate-900 mb-2 uppercase tracking-tight">Leave Feedback for BuildTrust</h4>
              <p className="text-xs text-slate-500 mb-6 font-medium">Help us make middleman-free daily wages better for everyone in India.</p>
              
              <form onSubmit={handleWebsiteFeedbackSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-450 tracking-wider mb-1.5 block">Your Name</label>
                    <input 
                      type="text"
                      placeholder="e.g. John Doe (Optional)"
                      value={feedName}
                      onChange={(e) => setFeedName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-primary text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-450 tracking-wider mb-1.5 block">Rating</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFeedRating(star)}
                          className="p-1 transition-all active:scale-95"
                        >
                          <Star className={cn("w-6 h-6", star <= feedRating ? "text-amber-500 fill-amber-500" : "text-slate-200")} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-450 tracking-wider block">Your Comment</label>
                  <textarea
                    placeholder="Tell us what you think of the BuildTrust application..."
                    required
                    value={feedComment}
                    onChange={(e) => setFeedComment(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-xs font-medium outline-none focus:border-primary min-h-[80px] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full md:w-auto px-6 py-3 bg-primary text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-primary/20 active:scale-95 transition-all"
                >
                  Submit Website Comment
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function GuaranteeCard({ title, desc, icon }: any) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:border-slate-300 transition-all">
      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4">
        {icon}
      </div>
      <h4 className="font-extrabold text-slate-900 text-sm mb-1.5">{title}</h4>
      <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{desc}</p>
    </div>
  );
}

function StepItem({ num, title, desc }: any) {
  return (
    <div className="flex flex-col items-center text-center relative z-10">
      <div className="w-10 h-10 rounded-full bg-primary text-white font-extrabold text-sm flex items-center justify-center shadow-lg shadow-primary/20">
        {num}
      </div>
      <h4 className="font-bold text-slate-900 text-xs mt-3.5 mb-1">{title}</h4>
      <p className="text-[10px] text-slate-500 max-w-[160px] leading-relaxed">{desc}</p>
    </div>
  );
}

function ReviewBox({ name, role, comment, stars }: any) {
  return (
    <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl">
      <div className="flex gap-1 mb-2.5">
        {[...Array(stars)].map((_, i) => (
          <Star key={i} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
        ))}
      </div>
      <p className="text-xs text-slate-600 leading-relaxed font-medium mb-4 italic">"{comment}"</p>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs">
          {name.charAt(0)}
        </div>
        <div>
          <h5 className="text-[11px] font-black text-slate-900">{name}</h5>
          <p className="text-[9px] text-slate-400 font-bold uppercase">{role}</p>
        </div>
      </div>
    </div>
  );
}

function WorkerCard({ worker, onClick }: { worker: any, onClick: () => void, key?: string }) {
  return (
    <motion.div 
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white border border-slate-100 rounded-3xl p-4 flex gap-4 card-shadow cursor-pointer"
    >
      <img 
        src={worker.photo} 
        alt={worker.name} 
        className="w-24 h-24 rounded-2xl object-cover"
        referrerPolicy="no-referrer"
      />
      <div className="flex-1 py-1">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="font-bold text-slate-900">{worker.name}</h4>
            <p className="text-xs text-primary font-bold">{worker.role}</p>
          </div>
          <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span className="text-xs font-bold text-amber-700">{worker.rating}</span>
          </div>
        </div>
        
        <div className="mt-3 flex items-center gap-3 text-slate-400">
          <div className="flex items-center gap-1">
            <Icons.Briefcase className="w-3 h-3" />
            <span className="text-[10px] font-medium">{worker.experience} yrs exp.</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            <span className="text-[10px] font-medium truncate max-w-[80px]">{worker.location}</span>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <p className="text-sm font-bold text-slate-900">
            ₹{worker.pricePerDay}<span className="text-[10px] text-slate-400 font-medium">/day</span>
          </p>
          <button className="text-primary text-xs font-bold flex items-center gap-1">
            Book Now <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
