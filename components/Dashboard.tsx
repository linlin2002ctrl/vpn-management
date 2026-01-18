import React, { useEffect, useState, useCallback } from 'react';
import { Settings, RefreshCw, AlertCircle, LogOut } from 'lucide-react';
import { apiService } from '../services/apiService';
import { Server, PaymentMethod } from '../types';
import { ServerCard } from './ServerCard';
import { AddSaleSheet } from './AddSaleSheet';
import { Button } from './Button';

interface DashboardProps {
  onChangeSettings: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onChangeSettings }) => {
  const [servers, setServers] = useState<Server[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedServer, setSelectedServer] = useState<Server | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getServers();
      setServers(data);
    } catch (err) {
      setError("Failed to connect. Check your internet or API URL.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaleSubmit = async (price: number, method: PaymentMethod) => {
    if (!selectedServer) return;
    
    // Optimistic Update
    const updatedServers = servers.map(s => 
      s.id === selectedServer.id 
        ? { ...s, sold: s.sold + 1, totalRevenue: s.totalRevenue + price } 
        : s
    );
    setServers(updatedServers);
    setSelectedServer(null); // Close modal immediately

    try {
      const success = await apiService.addSale({
        serverId: selectedServer.id,
        price,
        paymentMethod: method,
        timestamp: Date.now()
      });
      
      if (!success) {
        // Revert if failed (simple implementation: refetch)
        fetchData(); 
        alert("Failed to sync sale with backend.");
      }
    } catch (e) {
      fetchData();
      alert("Error submitting sale.");
    }
  };

  const handleUpdateLimit = async (serverId: string, newLimit: number) => {
    // Optimistic Update
    setServers(prev => prev.map(s => s.id === serverId ? { ...s, limit: newLimit } : s));

    try {
      await apiService.updateLimit(serverId, newLimit);
    } catch (e) {
      alert("Failed to update limit on server.");
      fetchData();
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-zinc-950 animate-fade-in">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <div className="flex gap-2">
           <button 
            onClick={fetchData} 
            className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 transition-colors"
            disabled={isLoading}
           >
            <RefreshCw size={20} className={isLoading ? "animate-spin" : ""} />
          </button>
          <button 
            onClick={onChangeSettings} 
            className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 transition-colors"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="p-4 sm:p-6 max-w-lg mx-auto">
        {error ? (
          <div className="flex flex-col items-center justify-center mt-20 text-center">
            <AlertCircle size={48} className="text-red-500 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Connection Error</h3>
            <p className="text-zinc-400 mb-6">{error}</p>
            <Button onClick={fetchData} variant="secondary">Try Again</Button>
          </div>
        ) : isLoading && servers.length === 0 ? (
          // Skeleton Loader
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-zinc-900 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {servers.map(server => (
              <ServerCard 
                key={server.id} 
                server={server} 
                onTap={() => setSelectedServer(server)}
                onUpdateLimit={handleUpdateLimit}
              />
            ))}
            
            <div className="h-10"></div> {/* Bottom spacer */}
          </div>
        )}
      </main>

      {/* Sale Sheet Modal */}
      {selectedServer && (
        <AddSaleSheet 
          server={selectedServer}
          isOpen={!!selectedServer}
          onClose={() => setSelectedServer(null)}
          onSubmit={handleSaleSubmit}
        />
      )}
    </div>
  );
};