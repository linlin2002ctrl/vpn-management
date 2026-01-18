import React, { useState } from 'react';
import { Link, ShieldCheck } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';

interface SetupScreenProps {
  onConnect: (url: string) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onConnect }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }
    if (!url.startsWith('http')) {
      setError('URL must start with http or https');
      return;
    }
    onConnect(url);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-zinc-950 text-center animate-fade-in">
      <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-6">
        <ShieldCheck className="w-8 h-8 text-indigo-500" />
      </div>
      
      <h1 className="text-3xl font-bold mb-2">Connect Backend</h1>
      <p className="text-zinc-400 mb-8 max-w-xs">
        Enter your Google Apps Script Web App URL to start managing your VPN business.
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <Input 
          label="Web App URL"
          placeholder="https://script.google.com/..."
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setError('');
          }}
          error={error}
        />
        
        <Button type="submit" className="w-full h-12 text-lg">
          Connect App
        </Button>
      </form>
      
      <p className="mt-8 text-xs text-zinc-600">
        Your URL is stored locally on this device.
      </p>
    </div>
  );
};