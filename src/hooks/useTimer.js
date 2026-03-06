import { useState, useEffect, useRef, useCallback } from 'react';

export function useTimer() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const accumulatedRef = useRef(0);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
    setIsRunning(true);
    setIsPaused(false);
  }, []);

  const pause = useCallback(() => {
    if (isRunning && !isPaused) {
      accumulatedRef.current += Math.floor((Date.now() - startTimeRef.current) / 1000);
      setIsPaused(true);
      setIsRunning(false);
    }
  }, [isRunning, isPaused]);

  const resume = useCallback(() => {
    if (isPaused) {
      startTimeRef.current = Date.now();
      setIsRunning(true);
      setIsPaused(false);
    }
  }, [isPaused]);

  const stop = useCallback(() => {
    if (isRunning) {
      accumulatedRef.current += Math.floor((Date.now() - startTimeRef.current) / 1000);
    }
    setIsRunning(false);
    setIsPaused(false);
    const total = accumulatedRef.current;
    return total;
  }, [isRunning]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const current = Math.floor((Date.now() - startTimeRef.current) / 1000);
        setSeconds(accumulatedRef.current + current);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const formatTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return { seconds, isRunning, isPaused, start, pause, resume, stop, formatTime };
}
