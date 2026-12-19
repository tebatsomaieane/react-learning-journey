import { useState, useEffect, useRef, useCallback } from "react";

const TICK_MS = 250;

export function useTimer(durationSeconds, onComplete) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const durationRef = useRef(durationSeconds);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (durationRef.current === durationSeconds) return;
    durationRef.current = durationSeconds;
    endAtRef.current = null;
    const id = setTimeout(() => {
      setRunning(false);
      setRemaining(durationSeconds);
    }, 0);
    return () => clearTimeout(id);
  }, [durationSeconds]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        endAtRef.current = null;
        onCompleteRef.current?.();
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const start = useCallback(() => {
    setRemaining((current) => {
      const base = current > 0 ? current : durationRef.current;
      endAtRef.current = Date.now() + base * 1000;
      return base;
    });
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (endAtRef.current) {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(left);
    }
    endAtRef.current = null;
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    endAtRef.current = null;
    setRunning(false);
    setRemaining(durationRef.current);
  }, []);

  return { remaining, running, start, pause, reset };
}
