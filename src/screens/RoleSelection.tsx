import React from 'react';
import { motion } from 'motion/react';
import { UserSearch, Briefcase, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface RoleSelectionProps {
  onSelect: (role: 'customer' | 'worker') => void;
}

export default function RoleSelection({ onSelect }: RoleSelectionProps) {
  return (
    <div className="flex flex-col h-full px-6 py-8 md:py-12 bg-white justify-center">
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-slate-900">Welcome to BuildTrust</h2>
        <p className="text-slate-500 mt-2">How would you like to use the app today?</p>
      </div>

      <div className="space-y-6 flex-1">
        <RoleCard
          title="Hire Workers"
          description="Find skilled masons, electricians, and more for your project."
          icon={<UserSearch className="w-8 h-8 text-primary" />}
          onClick={() => onSelect('customer')}
          delay={0.1}
        />
        
        <RoleCard
          title="Find Work"
          description="Register as a worker or contractor to find new opportunities."
          icon={<Briefcase className="w-8 h-8 text-accent" />}
          onClick={() => onSelect('worker')}
          delay={0.2}
          variant="accent"
        />
      </div>

      <div className="mt-8 flex flex-col items-center gap-2">
        <button 
          onClick={() => onSelect('admin' as any)} 
          className="text-xs text-slate-400 font-bold hover:text-primary transition-colors hover:underline flex items-center gap-1.5"
        >
          🔑 Access Admin Portal Dashboard
        </button>
        <div className="text-center text-sm text-slate-400">
          By continuing, you agree to our <span className="text-primary font-medium underline">Terms of Service</span>
        </div>
      </div>
    </div>
  );
}

interface RoleCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  delay: number;
  variant?: 'primary' | 'accent';
}

function RoleCard({ title, description, icon, onClick, delay, variant = 'primary' }: RoleCardProps) {
  return (
    <motion.button
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay, duration: 0.4 }}
      onClick={onClick}
      className={cn(
        "w-full p-6 rounded-3xl text-left flex items-center gap-5 transition-all active:scale-95 group",
        variant === 'primary' ? "bg-primary-light/30 border border-primary/10" : "bg-accent-light/30 border border-accent/10"
      )}
    >
      <div className={cn(
        "w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm",
        variant === 'primary' ? "bg-white" : "bg-white"
      )}>
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        <p className="text-slate-500 text-sm mt-1 leading-tight">{description}</p>
      </div>
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center transition-transform group-hover:translate-x-1",
        variant === 'primary' ? "bg-primary text-white" : "bg-accent text-white"
      )}>
        <ChevronRight className="w-6 h-6" />
      </div>
    </motion.button>
  );
}
