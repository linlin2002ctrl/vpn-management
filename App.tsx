import React, { useState, useEffect } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { Dashboard } from './components/Dashboard';
import { apiService } from './services/apiService';
import { LOCAL_STORAGE_API_KEY } from './constants';
import { AppView } from './types';

function App() {
  const [view, setView] = useState<AppView>('setup');
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Check for existing API URL
    const storedUrl = localStorage.getItem(LOCAL_STORAGE_API_KEY);
    if (storedUrl) {
      apiService.setUrl(storedUrl);
      setView('dashboard');
    }
    setIsInitializing(false);
  }, []);

  const handleConnect = (url: string) => {
    localStorage.setItem(LOCAL_STORAGE_API_KEY, url);
    apiService.setUrl(url);
    setView('dashboard');
  };

  const handleDisconnect = () => {
    // We don't delete the key, just allow editing, 
    // but effectively this acts as going back to setup
    // For a true "Logout", we might clear storage.
    // Here we just switch views so user can update URL.
    setView('setup');
  };

  if (isInitializing) {
    return <div className="min-h-screen bg-zinc-950" />;
  }

  return (
    <>
      {view === 'setup' && <SetupScreen onConnect={handleConnect} />}
      {view === 'dashboard' && <Dashboard onChangeSettings={handleDisconnect} />}
    </>
  );
}

export default App;