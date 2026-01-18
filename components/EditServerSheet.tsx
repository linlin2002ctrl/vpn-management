import React, { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { Server } from '../types';
import { Button } from './Button';
import { Input } from './Input';

interface EditServerSheetProps {
  server: Server;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedServer: Server) => Promise<void>;
  onDelete: (serverId: string) => Promise<void>;
}

export const EditServerSheet: React.FC<EditServerSheetProps> = ({ server, isOpen, onClose, onSave, onDelete }) => {
  const [formData, setFormData] = useState<Server>(server);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(server);
    }
  }, [isOpen, server]);

  if (!isOpen) return null;

  const handleChange = (field: keyof Server, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    await onSave(formData);
    setIsSubmitting(false);
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this server? This cannot be undone.")) {
        setIsDeleting(true);
        await onDelete(server.id);
        setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Sheet */}
      <div className="relative w-full max-w-md bg-zinc-900 rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl animate-slide-up border-t border-zinc-800 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">Edit Server</h2>
            <p className="text-zinc-400 text-sm">Manage details</p>
          </div>
          <button onClick={onClose} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <Input 
            label="Server Name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />

          <div className="flex gap-4">
             <div className="w-1/2">
                <Input 
                    label="Current Sold"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.sold}
                    onChange={(e) => handleChange('sold', parseInt(e.target.value) || 0)}
                />
            </div>
            <div className="w-1/2">
                <Input 
                    label="Country (Code)"
                    value={formData.countryCode}
                    onChange={(e) => handleChange('countryCode', e.target.value)}
                    maxLength={2}
                />
            </div>
          </div>

          <div className="flex gap-4">
             <div className="w-1/2">
                <Input 
                    label="Monthly Cost"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.cost}
                    onChange={(e) => handleChange('cost', parseInt(e.target.value) || 0)}
                />
            </div>
             <div className="w-1/2">
                <Input 
                    label="Default Price"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.defaultPrice}
                    onChange={(e) => handleChange('defaultPrice', parseInt(e.target.value) || 0)}
                />
            </div>
          </div>

          <Button 
            className="w-full h-12 text-lg mt-2" 
            isLoading={isSubmitting}
            onClick={handleSave}
          >
            Save Changes
          </Button>

          <div className="pt-4 border-t border-zinc-800 mt-4">
            <Button 
                variant="danger"
                className="w-full h-12"
                isLoading={isDeleting}
                onClick={handleDelete}
            >
                <Trash2 size={18} className="mr-2" />
                Delete Server
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};