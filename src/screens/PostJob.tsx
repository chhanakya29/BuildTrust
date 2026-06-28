import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Briefcase, MapPin, Calendar, Clock, IndianRupee, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface PostJobProps {
  onBack: () => void;
  onPost: (jobData: any) => void;
}

export default function PostJob({ onBack, onPost }: PostJobProps) {
  const [step, setStep] = React.useState<'form' | 'success'>('form');
  const [formData, setFormData] = React.useState({
    title: '',
    category: 'Construction',
    location: '',
    date: new Date().toISOString().split('T')[0],
    duration: '1 Day',
    budget: '',
    description: ''
  });

  const categories = ['Construction', 'Electrical', 'Plumbing', 'Painting', 'Carpentry', 'Cleaning'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, we'd send this to a backend
    setStep('success');
    setTimeout(() => {
      onPost(formData);
    }, 2000);
  };

  if (step === 'success') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </motion.div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Job Posted Successfully!</h2>
        <p className="text-slate-500 mb-8">Your job is now visible to workers in your area.</p>
        <div className="w-full max-w-xs animate-pulse bg-slate-100 h-2 rounded-full overflow-hidden">
          <div className="bg-primary h-full w-1/2 animate-[progress_2s_ease-in-out]" />
        </div>
        <p className="text-xs text-slate-400 mt-4">Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-6 pt-8 pb-4 flex items-center gap-4 border-b border-slate-50">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
          <ArrowLeft className="w-6 h-6 text-slate-900" />
        </button>
        <h2 className="text-xl font-bold text-slate-900">Post a New Job</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 max-w-2xl mx-auto w-full md:py-10 md:px-8">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Job Title</label>
            <div className="relative">
              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                required
                type="text" 
                placeholder="e.g. Need Mason for Wall Repair"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-primary focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFormData({...formData, category: cat})}
                  className={cn(
                    "py-2 px-1 rounded-xl text-[10px] font-bold border transition-all",
                    formData.category === cat 
                      ? "bg-primary border-primary text-white shadow-md shadow-primary/20" 
                      : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Location</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  required
                  type="text" 
                  placeholder="Area/City"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-white transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Start Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  required
                  type="date" 
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Duration</label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  value={formData.duration}
                  onChange={e => setFormData({...formData, duration: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-white transition-all appearance-none"
                >
                  <option>1 Day</option>
                  <option>2-3 Days</option>
                  <option>1 Week</option>
                  <option>1 Month</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Budget (₹)</label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  required
                  type="number" 
                  placeholder="Amount"
                  value={formData.budget}
                  onChange={e => setFormData({...formData, budget: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Job Description</label>
            <textarea 
              required
              placeholder="Describe the work in detail..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm outline-none focus:border-primary focus:bg-white transition-all min-h-[120px] resize-none"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          Post Job Now
        </button>
      </form>
    </div>
  );
}
