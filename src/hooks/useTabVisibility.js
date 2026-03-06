import { useEffect, useRef } from 'react';

export function useTabVisibility({ isLoggedIn, onTabHidden, onBeforeUnload }) {
  const isLoggedInRef = useRef(isLoggedIn);
  
  useEffect(() => {
    isLoggedInRef.current = isLoggedIn;
  }, [isLoggedIn]);

  useEffect(() => {
    const handleVisibility = () => {
      if (!isLoggedInRef.current) return;
      if (document.hidden) {
        onTabHidden && onTabHidden();
      }
    };

    const handleUnload = (e) => {
      if (!isLoggedInRef.current) return;
      onBeforeUnload && onBeforeUnload();
      e.preventDefault();
      e.returnValue = 'You are still logged in. Closing this tab will log you out. Continue?';
      return e.returnValue;
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [onTabHidden, onBeforeUnload]);
}
