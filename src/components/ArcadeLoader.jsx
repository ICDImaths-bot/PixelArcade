import { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function ArcadeLoader({ accent = '#00F5FF', label = 'LOADING CARTRIDGE...' }) {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const id = setInterval(() => {
      setStep((s) => (s + 1) % 6);
    }, 110);
    return () => clearInterval(id);
  }, [reducedMotion]);

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="w-3 h-3 transition-all duration-100"
            style={{
              backgroundColor: i <= step ? accent : '#1E293B',
              boxShadow: i <= step ? `0 0 10px ${accent}` : 'none',
            }}
          />
        ))}
      </div>
      <p className="font-pixel text-[10px]" style={{ color: accent }}>
        {label}
      </p>
    </div>
  );
}
