import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Server, PaymentMethod } from '../types';
import { Button } from './Button';
import { Input } from './Input';
import { PAYMENT_METHODS } from '../constants';

interface AddSaleSheetProps {
  server: Server;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (price: number, method: PaymentMethod) => Promise<void>;
}

export const AddSaleSheet: React.FC<AddSaleSheetProps> = ({ server, isOpen, onClose, onSubmit }) => {
  const [price, setPrice] = useState<string>('');
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPrice(server.defaultPrice.toString());
      setMethod(null);
    }
  }, [isOpen, server]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!method || !price) return;
    setIsSubmitting(true);
    await onSubmit(parseInt(price), method);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Sheet */}
      <div className="relative w-full max-w-md bg-zinc-900 rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl animate-slide-up border-t border-zinc-800">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">New Sale</h2>
            <p className="text-zinc-400 text-sm">Server: {server.name}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-zinc-800 rounded-full text-zinc-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Price Input */}
          <Input 
            label="Sale Price"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="text-2xl font-bold"
          />

          {/* Payment Methods */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-3 uppercase tracking-wider">Payment Method</label>
            <div className="grid grid-cols-3 gap-3">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  onClick={() => setMethod(pm.id as PaymentMethod)}
                  className={`
                    relative h-20 rounded-xl flex flex-col items-center justify-center transition-all border-2
                    ${method === pm.id 
                      ? 'border-indigo-500 bg-indigo-500/10 text-white' 
                      : 'border-zinc-800 bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'}
                  `}
                >
                  <span className="font-semibold">{pm.label}</span>
                  {method === pm.id && (
                    <div className="absolute top-1 right-1 bg-indigo-500 rounded-full p-0.5">
                      <Check size={10} className="text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Action */}
          <Button 
            className="w-full h-14 text-lg mt-4" 
            disabled={!method || !price}
            isLoading={isSubmitting}
            onClick={handleSubmit}
          >
            Confirm Sale
          </Button>
        </div>
      </div>
    </div>
  );
};