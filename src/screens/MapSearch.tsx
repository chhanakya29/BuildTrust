import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star, MapPin, X, ChevronRight } from 'lucide-react';
import * as Icons from 'lucide-react';
import { CATEGORIES, MOCK_WORKERS } from '../constants/mockData';
import MapComponent, { MapMarkerData } from '../components/MapComponent';
import { Worker } from '../types';

interface MapSearchProps {
  onBack: () => void;
  onBookWorker: (workerId: string) => void;
  workers: Worker[];
}

export default function MapSearch({ onBack, onBookWorker, workers = MOCK_WORKERS }: MapSearchProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  const customerLocation: [number, number] = [78.3814, 17.4483]; // Madhapur, Hyderabad

  // Filter workers based on search category
  const filteredWorkers = useMemo(() => {
    return workers.filter(w => {
      if (!selectedCategory) return true;
      return w.role.toLowerCase().includes(selectedCategory.toLowerCase()) ||
             w.skills.some(s => s.toLowerCase().includes(selectedCategory.toLowerCase()));
    });
  }, [selectedCategory, workers]);

  // Construct markers list for the map
  const mapMarkers = useMemo(() => {
    // 1. Worker Markers
    const workerMarkers: MapMarkerData[] = filteredWorkers.map(w => {
      // Create custom DOM element for worker avatar marker
      const el = document.createElement('div');
      el.className = 'relative cursor-pointer flex flex-col items-center';
      el.innerHTML = `
        <div class="relative w-11 h-11 rounded-full border-4 border-blue-600 bg-white shadow-xl overflow-hidden hover:scale-110 active:scale-95 transition-all duration-200">
          <img src="${w.photo}" alt="${w.name}" class="w-full h-full object-cover" referrerpolicy="no-referrer" />
        </div>
        <div class="w-2.5 h-2.5 bg-blue-600 rotate-45 -mt-1.5 shadow-md"></div>
      `;

      return {
        id: w.id,
        latitude: w.latitude || 28.6273,
        longitude: w.longitude || 77.3639,
        element: el,
        onClick: () => {
          setSelectedWorker(w);
        }
      };
    });

    // 2. Customer Home Marker
    const customerEl = document.createElement('div');
    customerEl.className = 'relative flex items-center justify-center';
    customerEl.innerHTML = `
      <div class="absolute w-8 h-8 rounded-full bg-blue-500/30 animate-ping"></div>
      <div class="relative w-5 h-5 rounded-full bg-blue-600 border-2 border-white shadow-md flex items-center justify-center">
        <div class="w-2 h-2 rounded-full bg-white"></div>
      </div>
    `;

    const customerMarker: MapMarkerData = {
      id: 'customer',
      latitude: customerLocation[1],
      longitude: customerLocation[0],
      element: customerEl,
      popupText: 'Your Location'
    };

    return [customerMarker, ...workerMarkers];
  }, [filteredWorkers]);

  // Calculate distance for visual flair (simulated)
  const getDistance = (w: Worker) => {
    if (!w.latitude || !w.longitude) return '0.5 km';
    const dx = (w.longitude - customerLocation[0]) * 100;
    const dy = (w.latitude - customerLocation[1]) * 100;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return `${dist.toFixed(1)} km`;
  };

  return (
    <div className="relative w-full h-screen bg-slate-50 flex flex-col md:h-[800px]">
      {/* Header and Category Selection */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-col gap-3 pointer-events-none">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="pointer-events-auto w-12 h-12 bg-white text-slate-900 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex-1 bg-white shadow-lg rounded-2xl px-4 py-3 flex items-center gap-2 border border-slate-100">
            <MapPin className="w-5 h-5 text-blue-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-none">Your Location</p>
              <p className="text-xs font-extrabold text-slate-900 truncate mt-1">Madhapur, Hyderabad, India</p>
            </div>
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="flex gap-2 overflow-x-auto pb-2 pointer-events-auto no-scrollbar max-w-full">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all shrink-0 active:scale-95 ${
              selectedCategory === null 
                ? 'bg-slate-900 text-white' 
                : 'bg-white text-slate-650 hover:bg-slate-50 border border-slate-100'
            }`}
          >
            All Workers
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all shrink-0 active:scale-95 ${
                selectedCategory === cat.name 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-slate-650 hover:bg-slate-50 border border-slate-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map */}
      <div className="flex-1 w-full h-full z-10">
        <MapComponent 
          center={customerLocation} 
          zoom={14} 
          markers={mapMarkers} 
        />
      </div>

      {/* Slide-up Worker Detail Card */}
      <AnimatePresence>
        {selectedWorker && (
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="absolute bottom-4 left-4 right-4 z-20 bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 flex flex-col md:bottom-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-50 pb-4 mb-4">
              <div className="flex gap-3">
                <img 
                  src={selectedWorker.photo} 
                  alt={selectedWorker.name} 
                  className="w-14 h-14 rounded-2xl object-cover" 
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="font-extrabold text-slate-900">{selectedWorker.name}</h4>
                  <p className="text-xs text-blue-600 font-bold">{selectedWorker.role}</p>
                  
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <div className="flex items-center gap-0.5 bg-amber-50 px-1.5 py-0.5 rounded text-[10px] font-black text-amber-700">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{selectedWorker.rating}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">({selectedWorker.reviewsCount} reviews)</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setSelectedWorker(null)}
                className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Details */}
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-6 px-1">
              <div className="flex items-center gap-1">
                <Icons.Briefcase className="w-4 h-4 text-slate-400" />
                <span>{selectedWorker.experience} yrs exp.</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{selectedWorker.location} ({getDistance(selectedWorker)})</span>
              </div>
              <div>
                <span className="text-slate-900 font-black text-sm">₹{selectedWorker.pricePerDay}</span>
                <span>/day</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button 
                onClick={() => setSelectedWorker(null)}
                className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  const id = selectedWorker.id;
                  setSelectedWorker(null);
                  onBookWorker(id);
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
              >
                Book Now <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
