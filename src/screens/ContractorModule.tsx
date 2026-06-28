import React from 'react';
import { motion } from 'motion/react';
import { Users, Plus, HardHat, ChevronRight, Star, MapPin, ArrowLeft } from 'lucide-react';
import { cn } from '../lib/utils';

interface ContractorModuleProps {
  onBack?: () => void;
}

export default function ContractorModule({ onBack }: ContractorModuleProps) {
  return (
    <div className="flex flex-col h-full bg-white pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-6 bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            {onBack && (
              <button 
                onClick={onBack}
                className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-600 transition-all"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
            )}
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Contractor Hub</h2>
              <p className="text-sm text-slate-500 font-medium">Manage your team & projects</p>
            </div>
          </div>
          <button className="w-12 h-12 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 active:scale-90 transition-all">
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {/* Team Stats */}
        <div className="bg-slate-50 rounded-3xl p-6 flex items-center justify-between border border-slate-100">
          <div className="text-center">
            <p className="text-xs text-slate-400 font-medium mb-1">Total Team</p>
            <p className="text-xl font-bold text-slate-900">12</p>
          </div>
          <div className="w-px h-10 bg-slate-200" />
          <div className="text-center">
            <p className="text-xs text-slate-400 font-medium mb-1">On Site</p>
            <p className="text-xl font-bold text-green-600">8</p>
          </div>
          <div className="w-px h-10 bg-slate-200" />
          <div className="text-center">
            <p className="text-xs text-slate-400 font-medium mb-1">Available</p>
            <p className="text-xl font-bold text-primary">4</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Projects (Left/Center) */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Active Projects</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ProjectCard 
                  name="Residential Villa - Sector 45"
                  client="Mr. Khanna"
                  progress={65}
                  teamSize={5}
                  deadline="15 May 2026"
                />
                <ProjectCard 
                  name="Office Renovation - Cyber City"
                  client="Tech Corp"
                  progress={30}
                  teamSize={8}
                  deadline="30 June 2026"
                />
              </div>
            </section>
          </div>

          {/* Team Members (Right) */}
          <div className="space-y-8">
            <section>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">My Team</h3>
                <button className="text-primary text-sm font-bold">Manage</button>
              </div>
              <div className="space-y-3">
                <TeamMemberCard 
                  name="Amit Singh"
                  role="Lead Mason"
                  status="On Site"
                  rating={4.9}
                />
                <TeamMemberCard 
                  name="Suresh Kumar"
                  role="Electrician"
                  status="Available"
                  rating={4.7}
                />
                <TeamMemberCard 
                  name="Vikram Seth"
                  role="Plumber"
                  status="On Site"
                  rating={4.8}
                />
              </div>
            </section>

            {/* Quick Actions */}
            <section className="bg-slate-900 rounded-3xl p-6 text-white">
              <h4 className="font-bold mb-4">Quick Actions</h4>
              <div className="space-y-3">
                <button className="w-full bg-white/10 hover:bg-white/20 py-3 rounded-xl text-xs font-bold transition-all text-left px-4 flex items-center justify-between">
                  Assign New Task <ChevronRight className="w-4 h-4" />
                </button>
                <button className="w-full bg-white/10 hover:bg-white/20 py-3 rounded-xl text-xs font-bold transition-all text-left px-4 flex items-center justify-between">
                  Generate Site Report <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ name, client, progress, teamSize, deadline }: any) {
  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-5 card-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="font-bold text-slate-900 leading-tight mb-1">{name}</h4>
          <p className="text-xs text-slate-400 font-medium">Client: {client}</p>
        </div>
        <div className="bg-primary/10 text-primary p-2 rounded-xl">
          <HardHat className="w-5 h-5" />
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-[10px] font-bold text-slate-500">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-primary rounded-full"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
              {i === 3 ? `+${teamSize - 2}` : <Users className="w-3 h-3" />}
            </div>
          ))}
        </div>
        <div className="text-right">
          <p className="text-[10px] text-slate-400 font-medium">Deadline</p>
          <p className="text-xs font-bold text-slate-900">{deadline}</p>
        </div>
      </div>
    </div>
  );
}

function TeamMemberCard({ name, role, status, rating }: any) {
  return (
    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 shadow-sm">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-sm text-slate-900">{name}</h4>
          <p className="text-[10px] text-slate-400 font-medium">{role}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="flex items-center gap-1 justify-end">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="text-xs font-bold text-slate-900">{rating}</span>
          </div>
          <span className={cn(
            "text-[10px] font-bold px-2 py-0.5 rounded-full",
            status === 'On Site' ? "bg-green-50 text-green-600" : "bg-blue-50 text-blue-600"
          )}>
            {status}
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-300" />
      </div>
    </div>
  );
}
