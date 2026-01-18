import React, { useState } from 'react';
import { Server } from '../types';
import { Settings, TrendingUp, Users } from 'lucide-react';

interface ServerCardProps {
  server: Server;
  onTap: () => void;
  onUpdateLimit: (id: string, newLimit: number) => void;
}

export const ServerCard: React.FC<ServerCardProps> = ({ server, onTap, onUpdateLimit }) => {
  const [isEditingLimit, setIsEditingLimit] = useState(false);
  const [tempLimit, setTempLimit] = useState(server.limit.toString());

  const progress = Math.min((server.sold / server.limit) * 100, 100);
  const netProfit = server.totalRevenue - server.cost;
  const isProfitable = netProfit > 0;
  
  // Color logic for progress
  let progressColor = "bg-emerald-500";
  if (progress > 80) progressColor = "bg-yellow-500";
  if (progress >= 100) progressColor = "bg-red-500";

  const handleLimitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onUpdateLimit(server.id, parseInt(tempLimit));
    setIsEditingLimit(false);
  };

  return (
    <div 
      className="bg-zinc-900 rounded-2xl p-5 mb-4 border border-zinc-800 active:border-zinc-700 transition-all active:scale-[0.99] shadow-lg shadow-black/20 relative overflow-hidden group"
      onClick={!isEditingLimit ? onTap : undefined}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <span className="text-xs font-bold bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded uppercase tracking-wider">
               {server.countryCode}
             </span>
             <h3 className="text-lg font-bold text-white leading-none">{server.name}</h3>
          </div>
          <p className="text-xs text-zinc-500">Cost: {server.cost.toLocaleString()} MMK</p>
        </div>
        
        <div className="text-right">
          <div className={`flex items-center gap-1 text-sm font-bold ${isProfitable ? 'text-emerald-400' : 'text-zinc-400'}`}>
            <TrendingUp size={14} />
            <span>{netProfit > 0 ? '+' : ''}{netProfit.toLocaleString()}</span>
          </div>
          <p className="text-[10px] text-zinc-600 uppercase tracking-wide">Net Profit</p>
        </div>
      </div>

      {/* Capacity Section */}
      <div className="mb-2">
        <div className="flex justify-between items-end mb-2">
           <div className="flex items-center gap-1.5 text-zinc-300">
             <Users size={14} />
             <span className="text-sm font-medium">{server.sold} <span className="text-zinc-500">/</span></span>
             
             {isEditingLimit ? (
               <form onSubmit={handleLimitSubmit} className="inline-block" onClick={(e) => e.stopPropagation()}>
                 <input 
                   autoFocus
                   type="number"
                   className="w-12 bg-zinc-800 text-white text-sm px-1 rounded border border-indigo-500 outline-none"
                   value={tempLimit}
                   onChange={(e) => setTempLimit(e.target.value)}
                   onBlur={() => setIsEditingLimit(false)}
                 />
               </form>
             ) : (
                <button 
                  onClick={(e) => { e.stopPropagation(); setIsEditingLimit(true); }}
                  className="text-sm font-medium text-zinc-300 hover:text-white underline decoration-dashed decoration-zinc-600 underline-offset-4"
                >
                  {server.limit}
                </button>
             )}
             <span className="text-xs text-zinc-500 ml-1">sold</span>
           </div>
           <span className="text-xs text-zinc-500">{Math.round(progress)}%</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-zinc-800 h-3 rounded-full overflow-hidden">
          <div 
            className={`h-full ${progressColor} transition-all duration-500 ease-out`} 
            style={{ width: `${progress}%` }} 
          />
        </div>
      </div>
      
      {/* Touch Ripple Hint (Optional visual cue) */}
      <div className="absolute inset-0 bg-white/5 opacity-0 group-active:opacity-100 transition-opacity pointer-events-none" />
    </div>
  );
};