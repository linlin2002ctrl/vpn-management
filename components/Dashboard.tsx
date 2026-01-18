import React, { useEffect, useState, useCallback } from 'react';
import { Settings, RefreshCw, AlertCircle } from 'lucide-react';
import { apiService } from '../services/apiService';
import { Server, PaymentMethod } from '../types';
import { ServerCard } from './ServerCard';
import { AddSaleSheet } from './AddSaleSheet';
import { EditServerSheet } from './EditServerSheet';
import { Button } from './Button';

interface DashboardProps {
  onChangeSettings: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onChangeSettings }) => {
  const [servers, setServers] = useState<Server[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Selection states
  const [selectedServerForSale, setSelectedServerForSale] = useState<Server | null>(null);
  const [selectedServerForEdit, setSelectedServerForEdit] = useState<Server | null>(null);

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

  // --- Sale Handlers ---

  const handleSaleSubmit = async (totalPrice: number, quantity: number, method: PaymentMethod) => {
    if (!selectedServerForSale) return;
    
    // Optimistic Update
    const updatedServers = servers.map(s => 
      s.id === selectedServerForSale.id 
        ? { ...s, sold: s.sold + quantity, totalRevenue: s.totalRevenue + totalPrice } 
        : s
    );
    setServers(updatedServers);
    setSelectedServerForSale(null);

    try {
      const success = await apiService.addSale({
        serverId: selectedServerForSale.id,
        price: totalPrice,
        quantity: quantity,
        paymentMethod: method,
        timestamp: Date.now()
      });
      
      if (!success) {
        fetchData(); 
        alert("Failed to sync sale with backend.");
      }
    } catch (e) {
      fetchData();
      alert("Error submitting sale.");
    }
  };

  const handleUpdateLimit = async (serverId: string, newLimit: number) => {
    setServers(prev => prev.map(s => s.id === serverId ? { ...s, limit: newLimit } : s));
    try {
      await apiService.updateLimit(serverId, newLimit);
    } catch (e) {
      alert("Failed to update limit on server.");
      fetchData();
    }
  };

  // --- Edit/Delete Handlers ---

  const handleEditSave = async (updatedServer: Server) => {
    // Optimistic Update
    setServers(prev => prev.map(s => s.id === updatedServer.id ? updatedServer : s));
    setSelectedServerForEdit(null);

    try {
      await apiService.updateServer(updatedServer);
    } catch (e) {
      alert("Failed to update server.");
      fetchData();
    }
  };

  const handleDeleteServer = async (serverId: string) => {
    // Optimistic Update
    setServers(prev => prev.filter(s => s.id !== serverId));
    setSelectedServerForEdit(null);

    try {
      await apiService.deleteServer(serverId);
    } catch (e) {
      alert("Failed to delete server.");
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
                onTap={() => setSelectedServerForSale(server)}
                onUpdateLimit={handleUpdateLimit}
                onEdit={(s) => setSelectedServerForEdit(s)}
              />
            ))}
            
            <div className="h-10"></div> {/* Bottom spacer */}
          </div>
        )}
      </main>

      {/* Sale Sheet Modal */}
      {selectedServerForSale && (
        <AddSaleSheet 
          server={selectedServerForSale}
          isOpen={!!selectedServerForSale}
          onClose={() => setSelectedServerForSale(null)}
          onSubmit={handleSaleSubmit}
        />
      )}

      {/* Edit Server Sheet Modal */}
      {selectedServerForEdit && (
        <EditServerSheet
            server={selectedServerForEdit}
            isOpen={!!selectedServerForEdit}
            onClose={() => setSelectedServerForEdit(null)}
            onSave={handleEditSave}
            onDelete={handleDeleteServer}
        />
      )}
    </div>
  );
};