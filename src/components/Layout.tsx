import React from 'react';
import { motion } from 'motion/react';
import { Home, Map, Calendar, MessageSquare, User, Plus, Search, MapPin, Bell, HardHat, ArrowLeft, Twitter, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  role: 'customer' | 'worker';
  onBack?: () => void;
  showBack?: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onPostJob?: () => void;
}

export default function Layout({ 
  children, 
  activeTab, 
  onTabChange, 
  role, 
  onBack, 
  showBack,
  searchQuery = '',
  onSearchChange,
  onPostJob
}: LayoutProps) {
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [notifications, setNotifications] = React.useState<any[]>(() => {
    const saved = localStorage.getItem('bt_notifications');
    if (saved) return JSON.parse(saved);
    return [
      { id: 1, title: 'Identity Verified ✓', text: 'Email authenticated using digital verification protocol matching registration.', time: 'Just now', read: false },
      { id: 2, title: 'Safe Escrow locked', text: '₹3,500 safely locked in BuildTrust Escrow Vault and secured.', time: '2 hours ago', read: false },
      { id: 3, title: 'Commission tier active', text: 'Admin set standard commission to 10% for this booking node.', time: '1 day ago', read: true }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('bt_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const [userName, setUserName] = React.useState(() => {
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

  React.useEffect(() => {
    if (role === 'worker') {
      const savedWorkers = localStorage.getItem('bt_admin_workers');
      const currentId = localStorage.getItem('bt_current_worker_id');
      if (savedWorkers && currentId) {
        const parsed = JSON.parse(savedWorkers);
        const found = parsed.find((w: any) => w.id === currentId);
        if (found) {
          setUserName(found.name);
          return;
        }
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
        if (found && found.name) {
          setUserName(found.name);
          return;
        }
      }
    }
    setUserName(role === 'worker' ? 'Rajesh Kumar' : 'John Doe');
  }, [activeTab, role]);

  const initials = React.useMemo(() => {
    return userName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  }, [userName]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Desktop Header */}
      <header className="hidden md:flex sticky top-0 z-50 bg-white border-b border-slate-100 px-8 py-4 items-center justify-between">
        <div className="flex items-center gap-8">
          {showBack && onBack ? (
            <button 
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-600 font-bold text-sm transition-all group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              Back
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <HardHat className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">BuildTrust</h1>
            </div>
          )}
          
          {!showBack && (
            <div className="relative w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search for workers or services"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-primary focus:bg-white transition-all"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-6 mr-6">
            <WebNavLink active={activeTab === 'home'} onClick={() => onTabChange('home')} label="Home" />
            {role === 'customer' && (
              <WebNavLink active={activeTab === 'map-search'} onClick={() => onTabChange('map-search')} label="Search Map" />
            )}
            <WebNavLink active={activeTab === 'bookings'} onClick={() => onTabChange('bookings')} label="Bookings" />
            <WebNavLink active={activeTab === 'profile'} onClick={() => onTabChange('profile')} label="Profile" />
          </nav>
          
          <div className="flex items-center gap-4 border-l border-slate-100 pl-6 relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors active:scale-95"
            >
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-accent rounded-full border-2 border-white" />
              )}
            </button>

            {/* Notifications Dropdown Drawer */}
            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-150 rounded-3xl shadow-xl p-4 z-50">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-3">
                  <span className="text-xs font-black text-slate-900 uppercase">My Notifications</span>
                  <button 
                    onClick={() => {
                      setNotifications(prev => prev.map(n => ({...n, read: true})));
                    }}
                    className="text-[10px] text-primary font-bold hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {notifications.map(n => (
                    <div key={n.id} className={cn("p-2 rounded-xl text-left", n.read ? "bg-white" : "bg-primary-light/10 border-l-2 border-primary")}>
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-bold text-slate-950">{n.title}</p>
                        <span className="text-[9px] text-slate-400 font-medium">{n.time}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 leading-normal">{n.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => onTabChange('profile')} className="flex items-center gap-3 p-1 pr-4 bg-slate-50 rounded-full hover:bg-slate-100 transition-all">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                {initials || (role === 'worker' ? 'RK' : 'JD')}
              </div>
              <span className="text-sm font-bold text-slate-700">
                {userName}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating interactive bell for mobile navigation view */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative p-3 bg-white/90 border border-slate-100 backdrop-blur-md rounded-full shadow-lg text-primary active:scale-95"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-accent rounded-full border-2 border-white animate-pulse" />
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-slate-150 rounded-2xl shadow-xl p-4 z-50">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-3">
              <span className="text-xs font-black text-slate-900 uppercase">My Notifications</span>
              <button 
                onClick={() => {
                  setNotifications(prev => prev.map(n => ({...n, read: true})));
                }}
                className="text-[10px] text-primary font-bold hover:underline"
              >
                Clear all
              </button>
            </div>
            <div className="space-y-3 max-h-52 overflow-y-auto">
              {notifications.map(n => (
                <div key={n.id} className={cn("p-2 rounded-xl text-left", n.read ? "bg-white" : "bg-primary-light/10 border-l-2 border-primary")}>
                  <p className="text-xs font-bold text-slate-950">{n.title}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">{n.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full relative mb-16 md:mb-0">
        {children}
      </main>

      {/* Premium BuildTrust-Style Footer */}
      <footer className="bg-[#191919] text-white mt-auto pt-16 pb-28 md:pb-12 px-6 border-t border-neutral-850 w-full z-15 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Logo & Headline */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white text-black rounded-lg flex items-center justify-center font-bold text-sm">
                BT
              </div>
              <span className="text-lg font-bold tracking-tight">BuildTrust</span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              India's premier secure escrow matchmaker platform, protecting daily wages and matching builders immediately.
            </p>
          </div>

          {/* Company links */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#959595] mb-4 font-sans">Company</h4>
            <ul className="space-y-2 text-xs text-neutral-350 font-medium">
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">About us</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Investor Relations</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Terms & conditions</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Privacy policy</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Anti-discrimination policy</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Careers</a></li>
            </ul>
          </div>

          {/* For Customers */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#959595] mb-4 font-sans">For Customers</h4>
            <ul className="space-y-2 text-xs text-neutral-350 font-medium">
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">BuildTrust reviews</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Categories near you</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Contact us</a></li>
            </ul>
          </div>

          {/* Social Links & For professionals */}
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-[#959595] mb-2 font-sans">For Professionals</h4>
              <p className="text-xs text-neutral-350 leading-relaxed">
                Connect directly with target customers near your location without intermediate brokerage nodes.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-[#959595] mb-3 font-sans">Social links</h4>
              <div className="flex items-center gap-3">
                <a href="#" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[#aaaaaa] hover:bg-primary hover:text-white transition-colors">
                  <Twitter className="w-4 h-4" />
                </a>
                <a href="#" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[#aaaaaa] hover:bg-primary hover:text-white transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href="#" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[#aaaaaa] hover:bg-primary hover:text-white transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="#" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[#aaaaaa] hover:bg-primary hover:text-white transition-colors">
                  <Linkedin className="w-4 h-4" />
                </a>
                <a href="#" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-[#191919] hover:bg-neutral-800 border border-neutral-800 flex items-center justify-center text-[#aaaaaa] hover:text-white transition-colors">
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-neutral-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500 font-medium">
          <p>© 2026 BuildTrust. All rights reserved.</p>
          <p>Verified Aadhaar/PAN registry matching standard system active.</p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden bg-white border-t border-slate-100 px-6 pt-3 pb-8 flex items-center justify-between fixed bottom-0 left-0 right-0 z-50">
        <NavButton 
          active={activeTab === 'home'} 
          onClick={() => onTabChange('home')} 
          icon={<Home className="w-6 h-6" />} 
          label="Home" 
        />
        {role === 'customer' && (
          <NavButton 
            active={activeTab === 'map-search'} 
            onClick={() => onTabChange('map-search')} 
            icon={<Map className="w-6 h-6" />} 
            label="Search Map" 
          />
        )}
        <NavButton 
          active={activeTab === 'bookings'} 
          onClick={() => onTabChange('bookings')} 
          icon={<Calendar className="w-6 h-6" />} 
          label="Bookings" 
        />
        <NavButton 
          active={activeTab === 'profile'} 
          onClick={() => onTabChange('profile')} 
          icon={<User className="w-6 h-6" />} 
          label="Profile" 
        />
      </nav>
    </div>
  );
}

function WebNavLink({ active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "text-sm font-bold transition-all relative py-2",
        active ? "text-primary" : "text-slate-500 hover:text-slate-900"
      )}
    >
      {label}
      {active && (
        <motion.div 
          layoutId="web-nav-underline"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
        />
      )}
    </button>
  );
}

function NavButton({ active, onClick, icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all",
        active ? "text-primary" : "text-slate-400"
      )}
    >
      <div className={cn(
        "transition-transform",
        active && "scale-110"
      )}>
        {icon}
      </div>
      <span className="text-[10px] font-bold">{label}</span>
    </button>
  );
}
