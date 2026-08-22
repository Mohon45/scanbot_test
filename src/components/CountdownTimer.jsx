import { useState, useEffect } from 'react';

export default function CountdownTimer({ expiresAt, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const update = () => {
      const remaining = Math.max(0, new Date(expiresAt).getTime() - Date.now());
      setTimeLeft(remaining);
      if (remaining === 0 && onExpire) onExpire();
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const seconds = Math.ceil(timeLeft / 1000);

  return (
    <span className={`font-mono font-bold tabular-nums ${seconds <= 10 ? 'text-red-400 animate-pulse' : 'text-yellow-400'}`}>
      {seconds}s
    </span>
  );
}
