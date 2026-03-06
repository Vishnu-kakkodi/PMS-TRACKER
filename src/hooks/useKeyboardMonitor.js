import { useState, useEffect, useRef, useCallback } from 'react';

const IDLE_THRESHOLD = 60;

const sendNotification = (message) => {
  if (Notification.permission === 'granted') {
    const n = new Notification('⚠️ Staff Panel Alert', {
      body: message,
      requireInteraction: true,
    });
    n.onclick = () => {
      window.focus();
      n.close();
    };
  }
};

export function useKeyboardMonitor({ isWorking, onIdleWarning, onIdle }) {
  const [idleSeconds, setIdleSeconds] = useState(0);
  const [idleWarnings, setIdleWarnings] = useState(0);
  const [isIdle, setIsIdle] = useState(false);
  const lastKeyTime = useRef(Date.now());
  const intervalRef = useRef(null);
  const warningActiveRef = useRef(false);

  const resetIdle = useCallback(() => {
    lastKeyTime.current = Date.now();
    if (isIdle) {
      setIsIdle(false);
      warningActiveRef.current = false;
    }
    setIdleSeconds(0);
  }, [isIdle]);

  useEffect(() => {
    if (!isWorking) return;

    // Request notification permission when monitoring starts
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const handleKey = () => resetIdle();

    window.addEventListener('keydown', handleKey);
    window.addEventListener('keypress', handleKey);
    window.addEventListener('mousedown', handleKey);

    intervalRef.current = setInterval(() => {
      const secondsIdle = Math.floor((Date.now() - lastKeyTime.current) / 1000);
      setIdleSeconds(secondsIdle);

      if (secondsIdle >= IDLE_THRESHOLD && !warningActiveRef.current) {
        warningActiveRef.current = true;
        setIsIdle(true);

        setIdleWarnings(prev => {
          const next = prev + 1;
          sendNotification(
            next >= 3
              ? `⚠️ Warning ${next}/3 — You must submit a reason for inactivity.`
              : `⚠️ Warning ${next}/3 — No keyboard activity for 60+ seconds.`
          );
          onIdleWarning && onIdleWarning(next);
          return next;
        });

        onIdle && onIdle();
      }
    }, 1000);

    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keypress', handleKey);
      window.removeEventListener('mousedown', handleKey);
      clearInterval(intervalRef.current);
    };
  }, [isWorking, resetIdle, onIdleWarning, onIdle]);

  return { idleSeconds, idleWarnings, isIdle, resetIdle };
}





















// import { useState, useEffect, useRef, useCallback } from 'react';

// const IDLE_THRESHOLD = 10;

// const sendNotification = (message) => {
//   if (Notification.permission === 'granted') {
//     const n = new Notification('⚠️ Staff Panel Alert', {
//       body: message,
//       requireInteraction: true,
//     });
//     n.onclick = () => {
//       window.focus();
//       n.close();
//     };
//   }
// };

// export function useKeyboardMonitor({ isWorking, onIdleWarning, onIdle }) {
//   const [idleSeconds, setIdleSeconds] = useState(0);
//   const [isIdle, setIsIdle] = useState(false);
//   const lastActivityTime = useRef(Date.now());
//   const intervalRef = useRef(null);
//   const warningActiveRef = useRef(false);
//   const idleWarningsRef = useRef(0);

//   const resetIdle = useCallback(() => {
//     // Always stamp current time — this is the new baseline
//     lastActivityTime.current = Date.now();
//     warningActiveRef.current = false;
//     setIsIdle(false);
//     setIdleSeconds(0);
//   }, []);

//   useEffect(() => {
//     if (!isWorking) {
//       clearInterval(intervalRef.current);
//       return;
//     }

//     if (Notification.permission === 'default') {
//       Notification.requestPermission();
//     }

//     // Stamp fresh start time when work begins
//     lastActivityTime.current = Date.now();
//     warningActiveRef.current = false;

//     const handleActivity = () => {
//       lastActivityTime.current = Date.now();
//       // Only reset warning flag if alert is not currently active
//       // so user can't dismiss by just moving mouse
//       if (!warningActiveRef.current) {
//         setIdleSeconds(0);
//       }
//     };

//     window.addEventListener('keydown', handleActivity);
//     window.addEventListener('keypress', handleActivity);
//     window.addEventListener('mousedown', handleActivity);

//     intervalRef.current = setInterval(() => {
//       // Always calculate from last activity to now
//       const secondsIdle = Math.floor((Date.now() - lastActivityTime.current) / 1000);
//       setIdleSeconds(secondsIdle);

//       if (secondsIdle >= IDLE_THRESHOLD && !warningActiveRef.current) {
//         warningActiveRef.current = true;
//         setIsIdle(true);
//         idleWarningsRef.current += 1;
//         const next = idleWarningsRef.current;

//         sendNotification(
//           next >= 3
//             ? `⚠️ Warning ${next}/3 — You must submit a reason for inactivity.`
//             : `⚠️ Warning ${next}/3 — No keyboard activity for ${IDLE_THRESHOLD}+ seconds.`
//         );
//         onIdleWarning && onIdleWarning(next);
//         onIdle && onIdle();
//       }
//     }, 1000);

//     return () => {
//       window.removeEventListener('keydown', handleActivity);
//       window.removeEventListener('keypress', handleActivity);
//       window.removeEventListener('mousedown', handleActivity);
//       clearInterval(intervalRef.current);
//     };
//   }, [isWorking, onIdleWarning, onIdle]);

//   return { idleSeconds, isIdle, resetIdle };
// }