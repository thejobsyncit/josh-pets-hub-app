import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Network } from '@capacitor/network';
import { WifiOff, RefreshCw } from 'lucide-react';

// Full-screen "No internet" page. Shows only inside the app, only while offline.
const OfflineScreen = () => {
  const [online, setOnline] = useState(true);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    let handle;

    Network.getStatus()
      .then((s) => setOnline(s.connected))
      .catch(() => {});

    Network.addListener('networkStatusChange', (s) => setOnline(s.connected))
      .then((h) => {
        handle = h;
      })
      .catch(() => {});

    return () => {
      if (handle) handle.remove();
    };
  }, []);

  const retry = async () => {
    setChecking(true);
    try {
      const s = await Network.getStatus();
      setOnline(s.connected);
    } catch (_) {
      // keep the screen as it is
    } finally {
      setTimeout(() => setChecking(false), 600);
    }
  };

  if (online) return null;

  return (
    <div
      className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center px-8 text-center"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="w-24 h-24 rounded-full bg-slate-100 text-primary flex items-center justify-center">
        <WifiOff size={44} />
      </div>
      <h2 className="mt-6 text-xl font-bold text-primary">No internet</h2>
      <p className="mt-2 text-sm text-slate-500">Check your connection and try again.</p>
      <button
        type="button"
        onClick={retry}
        disabled={checking}
        className="mt-8 h-12 px-8 rounded-2xl bg-primary text-white text-sm font-bold flex items-center gap-2 disabled:opacity-60"
      >
        <RefreshCw size={16} className={checking ? 'animate-spin' : ''} />
        Try again
      </button>
    </div>
  );
};

export default OfflineScreen;
