import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

// App only: makes the status bar icons (time, battery) light so they
// can be read on the dark green header. Does nothing on the website.
const AppStatusBar = () => {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    (async () => {
      let mod;
      try {
        mod = await import('@capacitor/status-bar');
      } catch (e) {
        console.warn('StatusBar plugin not available', e);
        return;
      }
      const { StatusBar, Style } = mod;
      try {
        await StatusBar.setStyle({ style: Style.Dark });
      } catch (e) {
        console.warn('StatusBar style skipped', e);
      }
      try {
        await StatusBar.setBackgroundColor({ color: '#0F2E23' });
      } catch (e) {
        console.warn('StatusBar colour skipped', e);
      }
    })();
  }, []);
  return null;
};

export default AppStatusBar;