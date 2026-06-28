import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, MessageSquare, Shield, CheckCircle2, ArrowLeft, Navigation } from 'lucide-react';
import * as Icons from 'lucide-react';
import MapComponent, { MapMarkerData } from '../components/MapComponent';
import { Worker } from '../types';
import { MOCK_WORKERS } from '../constants/mockData';

interface LiveTrackingProps {
  bookingId: string;
  workerId: string;
  onBack: () => void;
  onOpenChat: (workerId: string) => void;
}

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

export default function LiveTracking({ bookingId, workerId, onBack, onOpenChat }: LiveTrackingProps) {
  const [routeIndex, setRouteIndex] = useState(0);
  const [status, setStatus] = useState<'on_the_way' | 'arrived'>('on_the_way');
  const [isNavigating, setIsNavigating] = useState(false);
  const [customerLoc, setCustomerLoc] = useState<[number, number]>([78.3814, 17.4483]);
  const [workerStartLoc, setWorkerStartLoc] = useState<[number, number]>([78.3864, 17.4533]);

  const workerList = useMemo(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    return saved ? JSON.parse(saved) : MOCK_WORKERS;
  }, []);
  const worker: Worker = workerList.find((w: any) => w.id === workerId) || workerList[0];

  const dynamicRoute = useMemo(() => {
    return generateRoute(workerStartLoc, customerLoc, 10);
  }, [workerStartLoc, customerLoc]);

  const currentWorkerCoords = useMemo(() => {
    return dynamicRoute[routeIndex] || workerStartLoc;
  }, [dynamicRoute, routeIndex, workerStartLoc]);

  // Poll booking status from localStorage to sync in real-time
  useEffect(() => {
    const checkBooking = () => {
      const savedBookings = localStorage.getItem('bt_bookings');
      if (savedBookings) {
        const parsed = JSON.parse(savedBookings);
        const booking = parsed.find((b: any) => b.id === bookingId);
        if (booking) {
          const step = typeof booking.navStep === 'number' ? booking.navStep : 0;
          setRouteIndex(step);
          setIsNavigating(!!booking.isNavigating);
          
          if (booking.customerLat && booking.customerLng) {
            setCustomerLoc([booking.customerLng, booking.customerLat]);
          }

          if (booking.workerStartLat && booking.workerStartLng) {
            setWorkerStartLoc([booking.workerStartLng, booking.workerStartLat]);
          } else if (booking.workerLat && booking.workerLng && step === 0) {
            setWorkerStartLoc([booking.workerLng, booking.workerLat]);
          } else if (booking.customerLat && booking.customerLng) {
            setWorkerStartLoc([booking.customerLng + 0.005, booking.customerLat + 0.005]);
          }

          if (step >= 9) {
            setStatus('arrived');
          } else {
            setStatus('on_the_way');
          }
        }
      }
    };

    checkBooking();
    const interval = setInterval(checkBooking, 1000);
    return () => clearInterval(interval);
  }, [bookingId]);

  // Remaining path for drawing on map
  const remainingRoute = useMemo(() => {
    return dynamicRoute.slice(routeIndex);
  }, [dynamicRoute, routeIndex]);

  // Map markers: Customer Pin + Animated Worker Pin
  const mapMarkers = useMemo(() => {
    // 1. Customer Marker
    const customerEl = document.createElement('div');
    customerEl.className = 'relative flex items-center justify-center';
    customerEl.innerHTML = `
      <div class="relative w-8 h-8 rounded-full bg-blue-100 border-2 border-blue-600 shadow-md flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2050/svg" class="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      </div>
    `;

    const customerMarker: MapMarkerData = {
      id: 'customer',
      latitude: customerLoc[1],
      longitude: customerLoc[0],
      element: customerEl,
      popupText: 'Your Job Site'
    };

    // 2. Worker Marker (simulated vehicle/avatar)
    const workerEl = document.createElement('div');
    workerEl.className = 'relative flex items-center justify-center';
    // Dynamic border glow/pulse
    workerEl.innerHTML = `
      <div class="absolute w-12 h-12 rounded-full bg-amber-400/30 animate-pulse"></div>
      <div class="relative w-10 h-10 rounded-full border-4 border-amber-500 bg-white shadow-xl overflow-hidden">
        <img src="${worker.photo}" alt="${worker.name}" class="w-full h-full object-cover" referrerpolicy="no-referrer" />
      </div>
      <div class="absolute -top-1 -right-1 w-4.5 h-4.5 bg-slate-900 border-2 border-white rounded-full flex items-center justify-center shadow-md">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-2.5 h-2.5 text-amber-400 fill-amber-400 rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
      </div>
    `;

    const workerMarker: MapMarkerData = {
      id: 'worker',
      latitude: currentWorkerCoords[1],
      longitude: currentWorkerCoords[0],
      element: workerEl,
      popupText: `${worker.name} is arriving`
    };

    return [customerMarker, workerMarker];
  }, [currentWorkerCoords, worker.photo, worker.name, customerLoc]);

  // Dynamic calculations for eta panel
  const etaMinutes = Math.max(1, Math.ceil((dynamicRoute.length - 1 - routeIndex) * 0.8));
  const remainingDistance = ((dynamicRoute.length - 1 - routeIndex) * 0.2).toFixed(1);

  return (
    <div className="relative w-full h-screen bg-slate-50 flex flex-col md:h-[800px]">
      {/* Back button */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <button 
          onClick={onBack}
          className="pointer-events-auto w-12 h-12 bg-white text-slate-900 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-all hover:bg-slate-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Main Map */}
      <div className="flex-1 w-full h-full z-10">
        <MapComponent 
          center={currentWorkerCoords} 
          zoom={14.5} 
          markers={mapMarkers}
          routeCoordinates={remainingRoute}
        />
      </div>

      {/* Floating Status / Bottom Sheet Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-20 bg-white rounded-[2rem] p-6 shadow-2xl border border-slate-100 flex flex-col max-w-xl mx-auto">
        {/* Progress status */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-50">
          <div>
            <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
              status === 'arrived' ? 'bg-green-50 text-green-700 border-green-100' :
              !isNavigating && routeIndex === 0 ? 'bg-slate-100 text-slate-700 border-slate-200' :
              'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
            }`}>
              {status === 'arrived' ? 'Arrived at Site' :
               !isNavigating && routeIndex === 0 ? 'Awaiting Departure' :
               'Arriving Live'}
            </span>
            <h3 className="text-xl font-black text-slate-900 mt-2 tracking-tight">
              {status === 'arrived' ? `${worker.name} has arrived!` :
               !isNavigating && routeIndex === 0 ? 'Awaiting Worker Departure' :
               `Arriving in ${etaMinutes} ${etaMinutes > 1 ? 'mins' : 'min'}`}
            </h3>
            <p className="text-xs text-slate-400 font-bold mt-1">
              {status === 'arrived' ? 'Your construction professional is at your work location.' :
               !isNavigating && routeIndex === 0 ? 'The worker is preparing to start. Live tracking will begin once they click start.' :
               `${remainingDistance} km remaining • Tracking your expert`}
            </p>
          </div>
          
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
            <Navigation className="w-7 h-7 text-blue-600 animate-bounce" />
          </div>
        </div>

        {/* Worker Info Card */}
        <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between gap-4 mb-5 border border-slate-100">
          <div className="flex items-center gap-3">
            <img 
              src={worker.photo} 
              alt={worker.name} 
              className="w-12 h-12 rounded-xl object-cover shrink-0" 
              referrerPolicy="no-referrer"
            />
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 leading-tight">{worker.name}</h4>
              <p className="text-[11px] text-blue-600 font-bold mt-0.5">{worker.role}</p>
              
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[10px] text-amber-600 font-black">★ {worker.rating}</span>
                <span className="text-[9px] text-slate-400 font-bold">({worker.reviewsCount} jobs)</span>
              </div>
            </div>
          </div>
          
          {/* Action buttons */}
          <div className="flex gap-2">
            <a 
              href="tel:+919876543210"
              onClick={(e) => {
                e.preventDefault();
                alert(`Calling ${worker.name} at +91 98765 43210 (simulated call)...`);
              }}
              className="w-10 h-10 bg-white hover:bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center border border-slate-200 shadow-sm active:scale-95 transition-all"
              title="Call Worker"
            >
              <Phone className="w-4 h-4" />
            </a>
            <button 
              onClick={() => onOpenChat(worker.id)}
              className="w-10 h-10 bg-white hover:bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center border border-slate-200 shadow-sm active:scale-95 transition-all"
              title="Chat with Worker"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Safety Badge & Navigation */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 bg-emerald-50/50 border border-emerald-100/50 rounded-xl p-3 text-[10px] text-emerald-800 font-bold leading-normal">
            <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Escrow vault protected. Secure daily wage wages held in reserve until final completion.</span>
          </div>

          <button 
            onClick={onBack}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all mt-1 active:scale-95 shadow-md"
          >
            Back to Bookings
          </button>
        </div>
      </div>
    </div>
  );
}
