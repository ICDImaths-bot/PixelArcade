import { useMemo } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const COLORS = ['#00F5FF', '#A855F7', '#39FF14', '#FF2E93'];

export function FloatingParticles() {
  const reducedMotion = useReducedMotion();

  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 7) % 96}%`,
        top: `${(i * 29 + 11) % 92}%`,
        size: i % 3 === 0 ? 6 : 4,
        color: COLORS[i % COLORS.length],
        delay: `${(i % 6) * 0.9}s`,
        duration: `${5 + (i % 5)}s`,
      })),
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Pixel Grid Layer */}
      <div className="absolute inset-0 pixel-grid-bg opacity-80" />

      {/* Subtle Ambient Corner Gradients */}
      <div
        className="absolute -top-36 -left-36 w-[420px] h-[420px] rounded-full blur-3xl opacity-15"
        style={{ background: '#00F5FF' }}
      />
      <div
        className="absolute -bottom-36 -right-36 w-[420px] h-[420px] rounded-full blur-3xl opacity-15"
        style={{ background: '#A855F7' }}
      />

      {/* Floating Pixel Sprites */}
      {particles.map((p) => (
        <span
          key={p.id}
          className={reducedMotion ? 'absolute opacity-20' : 'absolute animate-float-pixel'}
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 8px ${p.color}`,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}

      {/* Subtle Scanlines */}
      <div className="absolute inset-0 crt-scanlines opacity-25" />
    </div>
  );
}
