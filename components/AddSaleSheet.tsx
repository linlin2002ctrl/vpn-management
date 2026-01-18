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
  onSubmit: (totalPrice: number, quantity: number, method: PaymentMethod) => Promise<void>;
}

export const AddSaleSheet: React.FC<AddSaleSheetProps> = ({ server, isOpen, onClose, onSubmit }) => {
  const [quantity, setQuantity] = useState<string>('1');
  const [unitPrice, setUnitPrice] = useState<string>('');
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setUnitPrice(server.defaultPrice.toString());
      setQuantity('1');
      setMethod(null);
    }
  }, [isOpen, server]);

  if (!isOpen) return null;

  // Calculate Total
  const qtyNum = parseInt(quantity) || 0;
  const priceNum = parseInt(unitPrice) || 0;
  const totalAmount = qtyNum * priceNum;

  const handleSubmit = async () => {
    if (!method || totalAmount <= 0) return;
    setIsSubmitting(true);
    await onSubmit(totalAmount, qtyNum, method);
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
          <div className="flex gap-4">
            <div className="w-1/3">
                <Input 
                    label="Qty"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="text-center font-bold"
                />
            </div>
            <div className="w-2/3">
                <Input 
                    label="Unit Price"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="font-bold"
                />
            </div>
          </div>

          <div className="bg-zinc-800/50 p-4 rounded-xl flex justify-between items-center border border-zinc-800">
            <span className="text-zinc-400 text-sm font-medium uppercase tracking-wider">Total Amount</span>
            <span className="text-2xl font-bold text-white">{totalAmount.toLocaleString()} <span className="text-sm font-normal text-zinc-500">MMK</span></span>
          </div>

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
            disabled={!method || totalAmount <= 0}
            isLoading={isSubmitting}
            onClick={handleSubmit}
          >
            Confirm Sale ({qtyNum} Keys)
          </Button>
        </div>
      </div>
    </div>
  );
};