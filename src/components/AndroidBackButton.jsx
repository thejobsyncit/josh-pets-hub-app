import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

const ROOT_PATHS = ['/', '/home'];

export default function AndroidBackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const pathRef = useRef(location.pathname);

  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle;

    CapApp.addListener('backButton', ({ canGoBack }) => {
      console.log('[back]', pathRef.current, 'canGoBack:', canGoBack);
      if (ROOT_PATHS.includes(pathRef.current)) {
        CapApp.exitApp();
      } else if (canGoBack) {
        navigate(-1);
      } else {
        navigate('/', { replace: true });
      }
    })
      .then((h) => {
        handle = h;
        console.log('[back] listener registered');
      })
      .catch((err) => console.error('[back] failed to register', err));

    return () => {
      if (handle) handle.remove();
    };
  }, [navigate]);

  return null;
}