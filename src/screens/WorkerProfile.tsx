import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Star, MapPin, Briefcase, Calendar, MessageSquare, Phone, CheckCircle2, ChevronRight, Share2, Heart } from 'lucide-react';
import { MOCK_WORKERS } from '../constants/mockData';
import { cn } from '../lib/utils';

interface WorkerProfileProps {
  workerId: string;
  onBack: () => void;
  onBook: () => void;
  onChat: () => void;
}

export default function WorkerProfile({ workerId, onBack, onBook, onChat }: WorkerProfileProps) {
  const workerList = React.useMemo(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    return saved ? JSON.parse(saved) : MOCK_WORKERS;
  }, []);
  const worker = workerList.find((w: any) => w.id === workerId) || workerList[0];
  const [isFavorite, setIsFavorite] = React.useState(false);

  const reviews = React.useMemo(() => {
    if (worker.reviews && Array.isArray(worker.reviews)) {
      return worker.reviews;
    }
    return [
      { id: 'rev-def-1', name: "Suresh Raina", rating: 5, comment: "Excellent work on the brick wall. Very professional and timely.", date: "2 days ago" },
      { id: 'rev-def-2', name: "Anjali Sharma", rating: 4, comment: "Good work, but was slightly late on the first day. Overall satisfied.", date: "1 week ago" }
    ];
  }, [worker.reviews]);

  return (
    <div className="flex flex-col h-full bg-white pb-32 md:pb-0">
      <div className="flex flex-col md:flex-row h-full">
        {/* Hero Section */}
        <div className="relative h-80 md:h-auto md:w-1/2 lg:w-2/5 shrink-0">
          <img 
            src={worker.photo} 
            alt={worker.name} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          <div className="absolute top-8 left-6 right-6 flex items-center justify-between">
            <button onClick={onBack} className="md:hidden w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex gap-2">
              <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white">
                <Share2 className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsFavorite(!isFavorite)}
                className={cn(
                  "w-10 h-10 backdrop-blur-md rounded-full flex items-center justify-center transition-all",
                  isFavorite ? "bg-red-500 text-white" : "bg-white/20 text-white"
                )}
              >
                <Heart className={cn("w-5 h-5", isFavorite && "fill-current")} />
              </button>
            </div>
          </div>

          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold">{worker.name}</h2>
              <CheckCircle2 className="w-5 h-5 text-blue-400 fill-white" />
            </div>
            <p className="text-blue-100 font-medium">{worker.role}</p>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="text-sm font-bold">{worker.rating}</span>
                <span className="text-xs text-white/70">({worker.reviewsCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-white/70" />
                <span className="text-xs font-medium">{worker.location}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 md:px-12 md:py-12">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <StatCard label="Experience" value={`${worker.experience} yrs`} icon={<Briefcase className="w-4 h-4" />} />
            <StatCard label="Daily Rate" value={`₹${worker.pricePerDay}`} icon={<Calendar className="w-4 h-4" />} />
            <StatCard label="Jobs Done" value="450+" icon={<CheckCircle2 className="w-4 h-4" />} />
          </div>

          {/* Skills */}
          <section className="mb-8">
            <h3 className="text-lg font-bold text-slate-900 mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {worker.skills.map(skill => (
                <span key={skill} className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-600">
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Gallery */}
          <section className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-900">Work Portfolio</h3>
              <button className="text-primary text-sm font-bold">View All</button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {worker.gallery.map((img, i) => (
                <img 
                  key={i} 
                  src={img} 
                  alt="Work" 
                  className="w-full aspect-video object-cover rounded-2xl"
                  referrerPolicy="no-referrer"
                />
              ))}
              {worker.gallery.length === 0 && (
                <div className="col-span-2 lg:col-span-3 py-8 bg-slate-50 rounded-2xl flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200">
                  <Briefcase className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm font-medium">No portfolio images yet</p>
                </div>
              )}
            </div>
          </section>

          {/* Reviews */}
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Reviews</h3>
              <button className="text-primary text-sm font-bold">Read All</button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {reviews.map((rev: any) => (
                <ReviewCard 
                  key={rev.id || rev.name}
                  name={rev.name} 
                  rating={rev.rating} 
                  comment={rev.comment}
                  date={rev.date || 'Just now'}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto md:max-w-none md:relative md:border-t-0 md:p-0 z-20">
        <div className="bg-white border-t border-slate-100 p-6 flex items-center gap-4 md:max-w-7xl md:mx-auto md:px-12">
          <button 
            onClick={onBook}
            className="flex-1 bg-primary text-white h-14 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: any) {
  return (
    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 text-center">
      <div className="flex items-center justify-center text-primary mb-1">
        {icon}
      </div>
      <p className="text-xs text-slate-400 font-medium mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-900">{value}</p>
    </div>
  );
}

function ReviewCard({ name, rating, comment, date }: any) {
  return (
    <div className="bg-slate-50 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs">
            {name.charAt(0)}
          </div>
          <h4 className="font-bold text-sm text-slate-900">{name}</h4>
        </div>
        <span className="text-[10px] text-slate-400 font-medium">{date}</span>
      </div>
      <div className="flex gap-1 mb-2">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={cn("w-3 h-3", i < rating ? "text-amber-400 fill-amber-400" : "text-slate-200")} />
        ))}
      </div>
      <p className="text-xs text-slate-600 leading-relaxed">{comment}</p>
    </div>
  );
}
