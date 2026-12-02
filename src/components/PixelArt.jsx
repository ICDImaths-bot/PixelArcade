import { motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { retroAudio } from '../utils/sound';

export function PixelLogoMark({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="1" width="12" height="14" fill="#101525" />
      <rect x="2" y="1" width="12" height="2" fill="#00F5FF" />
      <rect x="1" y="3" width="1" height="11" fill="#A855F7" />
      <rect x="14" y="3" width="1" height="11" fill="#A855F7" />
      <rect x="3" y="4" width="10" height="6" fill="#080A12" />
      <rect x="5" y="5" width="2" height="2" fill="#39FF14" />
      <rect x="9" y="5" width="2" height="2" fill="#FF2E93" />
      <rect x="6" y="8" width="4" height="1" fill="#00F5FF" />
      <rect x="4" y="11" width="2" height="1" fill="#FF2E93" />
      <rect x="10" y="11" width="2" height="1" fill="#39FF14" />
      <rect x="7" y="13" width="2" height="2" fill="#00F5FF" />
    </svg>
  );
}

export function PixelInvaderSprite({ color = '#39FF14', className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 12 10" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <rect x="2" y="1" width="1" height="1" fill={color} />
      <rect x="9" y="1" width="1" height="1" fill={color} />
      <rect x="3" y="2" width="1" height="1" fill={color} />
      <rect x="8" y="2" width="1" height="1" fill={color} />
      <rect x="2" y="3" width="8" height="2" fill={color} />
      <rect x="1" y="5" width="10" height="2" fill={color} />
      <rect x="3" y="4" width="2" height="1" fill="#080A12" />
      <rect x="7" y="4" width="2" height="1" fill="#080A12" />
      <rect x="1" y="7" width="2" height="2" fill={color} />
      <rect x="4" y="7" width="4" height="1" fill={color} />
      <rect x="9" y="7" width="2" height="2" fill={color} />
    </svg>
  );
}

export function HeroArcadeCabinet({ onPlayClick }) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[370px] select-none">
      {/* Ambient backdrop glow */}
      <div
        className="absolute -inset-6 rounded-full opacity-40 blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 40% 35%, #00F5FF 0%, rgba(168,85,247,0.45) 45%, transparent 75%)',
        }}
      />

      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={reducedMotion ? undefined : { scale: 1.02 }}
        className="relative group"
      >
        <svg
          viewBox="0 0 64 78"
          shapeRendering="crispEdges"
          className="w-full h-auto drop-shadow-[0_18px_36px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label="Interactive retro pixel arcade cabinet"
        >
          {/* Outer Cabinet Silhouette */}
          <rect x="10" y="3" width="44" height="72" fill="#101525" />
          <rect x="8" y="6" width="2" height="68" fill="#1E293B" />
          <rect x="54" y="6" width="2" height="68" fill="#1E293B" />
          <rect x="10" y="2" width="44" height="2" fill="#00F5FF" />

          {/* Side Neon Accent Strips */}
          <rect x="8" y="14" width="1" height="54" fill="#A855F7" />
          <rect x="55" y="14" width="1" height="54" fill="#FF2E93" />

          {/* Top Marquee Header */}
          <rect x="12" y="5" width="40" height="9" fill="#080A12" />
          <rect x="13" y="6" width="38" height="7" fill="#161D35" />
          <rect x="15" y="8" width="2" height="2" fill="#00F5FF" />
          <rect x="19" y="8" width="2" height="2" fill="#FF2E93" />
          <rect x="23" y="8" width="18" height="2" fill="#F1F5F9" />
          <rect x="23" y="11" width="18" height="1" fill="#39FF14" />
          <rect x="43" y="8" width="2" height="2" fill="#A855F7" />
          <rect x="47" y="8" width="2" height="2" fill="#39FF14" />

          {/* CRT Bezel & Screen */}
          <rect x="12" y="16" width="40" height="26" fill="#0B0F1C" />
          <rect x="14" y="18" width="36" height="22" fill="#05070D" />
          <rect x="14" y="18" width="36" height="1" fill="#00F5FF" opacity="0.7" />
          <rect x="14" y="39" width="36" height="1" fill="#A855F7" opacity="0.7" />

          {/* Pixel Invader / Arcade Scene inside CRT */}
          <g>
            <rect x="27" y="22" width="2" height="1" fill="#39FF14" />
            <rect x="35" y="22" width="2" height="1" fill="#39FF14" />
            <rect x="29" y="23" width="6" height="1" fill="#39FF14" />
            <rect x="27" y="24" width="10" height="2" fill="#39FF14" />
            <rect x="26" y="26" width="12" height="2" fill="#39FF14" />
            <rect x="28" y="25" width="2" height="2" fill="#05070D" />
            <rect x="34" y="25" width="2" height="2" fill="#05070D" />
            <rect x="26" y="28" width="2" height="2" fill="#39FF14" />
            <rect x="30" y="28" width="4" height="1" fill="#39FF14" />
            <rect x="36" y="28" width="2" height="2" fill="#39FF14" />

            {!reducedMotion ? (
              <motion.rect
                x="31"
                width="2"
                height="3"
                fill="#00F5FF"
                animate={{ y: [35, 29, 35], opacity: [1, 0.2, 1] }}
                transition={{ duration: 1.3, repeat: Infinity, ease: 'linear' }}
              />
            ) : (
              <rect x="31" y="31" width="2" height="3" fill="#00F5FF" />
            )}

            <rect x="31" y="35" width="2" height="1" fill="#FF2E93" />
            <rect x="29" y="36" width="6" height="2" fill="#FF2E93" />
            <rect x="27" y="37" width="10" height="1" fill="#00F5FF" />
          </g>

          {/* Control Deck */}
          <polygon points="8,44 56,44 58,52 6,52" fill="#161D35" />
          <rect x="6" y="51" width="52" height="2" fill="#00F5FF" opacity="0.55" />

          {/* Joystick */}
          <rect x="17" y="45" width="2" height="5" fill="#94A3B8" />
          <rect x="15" y="43" width="6" height="3" fill="#FF2E93" />
          <rect x="16" y="43" width="2" height="1" fill="#F1F5F9" />

          {/* Arcade Action Buttons */}
          <rect x="34" y="46" width="4" height="2" fill="#00F5FF" />
          <rect x="40" y="45" width="4" height="2" fill="#39FF14" />
          <rect x="46" y="46" width="4" height="2" fill="#A855F7" />

          {/* Lower Front Panel & Coin Slot */}
          <rect x="11" y="53" width="42" height="20" fill="#0C101E" />
          <rect x="22" y="56" width="20" height="12" fill="#151C32" />
          <rect x="25" y="59" width="5" height="6" fill="#05070D" />
          <rect x="27" y="60" width="1" height="4" fill="#FF2E93" />

          {!reducedMotion ? (
            <motion.rect
              x="34"
              y="60"
              width="5"
              height="4"
              fill="#FF2E93"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
          ) : (
            <rect x="34" y="60" width="5" height="4" fill="#FF2E93" />
          )}

          <rect x="9" y="73" width="46" height="3" fill="#05070D" />
          <rect x="11" y="74" width="8" height="2" fill="#1E293B" />
          <rect x="45" y="74" width="8" height="2" fill="#1E293B" />
        </svg>

        {/* Interactive Arcade Machine Play Button */}
        {onPlayClick && (
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              onPlayClick();
            }}
            onMouseEnter={() => retroAudio.hover()}
            className="absolute bottom-[18%] left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-md border border-[#39FF14] bg-[#080A12]/90 text-[#39FF14] font-pixel text-[9px] shadow-[0_0_16px_rgba(57,255,20,0.45)] hover:bg-[#39FF14] hover:text-[#080A12] transition-all"
          >
            ▶ PLAY
          </button>
        )}
      </motion.div>
    </div>
  );
}

export function GamePixelIcon({ gameId, className = 'w-11 h-11' }) {
  if (gameId === 'numberGuessing') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
        <rect x="1" y="2" width="14" height="12" fill="#080A12" />
        <rect x="1" y="2" width="14" height="1" fill="#00F5FF" />
        <rect x="1" y="13" width="14" height="1" fill="#00F5FF" />
        <rect x="1" y="2" width="1" height="12" fill="#00F5FF" />
        <rect x="14" y="2" width="1" height="12" fill="#00F5FF" />
        <rect x="6" y="4" width="4" height="1" fill="#00F5FF" />
        <rect x="5" y="5" width="2" height="1" fill="#00F5FF" />
        <rect x="9" y="5" width="2" height="2" fill="#00F5FF" />
        <rect x="7" y="7" width="3" height="1" fill="#00F5FF" />
        <rect x="7" y="8" width="2" height="2" fill="#F1F5F9" />
        <rect x="7" y="11" width="2" height="1" fill="#39FF14" />
      </svg>
    );
  }

  if (gameId === 'rockPaperScissors') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
        <rect x="1" y="2" width="14" height="12" fill="#080A12" />
        <rect x="1" y="2" width="14" height="1" fill="#FF2E93" />
        <rect x="1" y="13" width="14" height="1" fill="#FF2E93" />
        <rect x="4" y="4" width="2" height="2" fill="#F1F5F9" />
        <rect x="10" y="4" width="2" height="2" fill="#F1F5F9" />
        <rect x="6" y="6" width="4" height="2" fill="#00F5FF" />
        <rect x="7" y="8" width="2" height="1" fill="#FF2E93" />
        <rect x="4" y="9" width="3" height="3" fill="#FF2E93" />
        <rect x="9" y="9" width="3" height="3" fill="#FF2E93" />
        <rect x="5" y="10" width="1" height="1" fill="#080A12" />
        <rect x="10" y="10" width="1" height="1" fill="#080A12" />
      </svg>
    );
  }

  if (gameId === 'snakeWaterGun') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
        <rect x="1" y="2" width="14" height="12" fill="#080A12" />
        <rect x="1" y="2" width="14" height="1" fill="#A855F7" />
        <rect x="1" y="13" width="14" height="1" fill="#A855F7" />
        <rect x="6" y="4" width="5" height="2" fill="#39FF14" />
        <rect x="10" y="5" width="1" height="1" fill="#FF2E93" />
        <rect x="11" y="5" width="2" height="1" fill="#FF2E93" />
        <rect x="5" y="6" width="3" height="3" fill="#A855F7" />
        <rect x="7" y="8" width="4" height="2" fill="#A855F7" />
        <rect x="4" y="10" width="6" height="2" fill="#00F5FF" />
      </svg>
    );
  }

  // wordScramble: pixel scrambled letter tiles with shuffle arrows
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <rect x="1" y="2" width="14" height="12" fill="#080A12" />
      <rect x="1" y="2" width="14" height="1" fill="#39FF14" />
      <rect x="1" y="13" width="14" height="1" fill="#00F5FF" />
      {/* Tile 1 */}
      <rect x="3" y="4" width="4" height="4" fill="#39FF14" />
      <rect x="4" y="5" width="2" height="2" fill="#080A12" />
      {/* Tile 2 */}
      <rect x="9" y="4" width="4" height="4" fill="#00F5FF" />
      <rect x="10" y="5" width="2" height="2" fill="#080A12" />
      {/* Shuffle arrow */}
      <rect x="4" y="10" width="8" height="1" fill="#F1F5F9" />
      <rect x="10" y="9" width="2" height="3" fill="#39FF14" />
      <rect x="4" y="9" width="2" height="3" fill="#00F5FF" />
    </svg>
  );
}

export function ChoicePixelIcon({ choice, className = 'w-12 h-12' }) {
  switch (choice) {
    case 'rock':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="2" fill="#FF2E93" />
          <rect x="3" y="6" width="10" height="5" fill="#FF2E93" />
          <rect x="4" y="11" width="8" height="2" fill="#BE185D" />
          <rect x="5" y="5" width="3" height="2" fill="#FBCFE8" />
          <rect x="5" y="8" width="6" height="1" fill="#080A12" opacity="0.35" />
        </svg>
      );
    case 'paper':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="3" y="2" width="8" height="12" fill="#F1F5F9" />
          <rect x="11" y="4" width="2" height="10" fill="#CBD5E1" />
          <rect x="11" y="2" width="2" height="2" fill="#FF2E93" />
          <rect x="5" y="5" width="6" height="1" fill="#FF2E93" />
          <rect x="5" y="7" width="6" height="1" fill="#64748B" />
          <rect x="5" y="9" width="4" height="1" fill="#64748B" />
        </svg>
      );
    case 'scissors':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="3" y="2" width="2" height="4" fill="#F1F5F9" />
          <rect x="11" y="2" width="2" height="4" fill="#F1F5F9" />
          <rect x="5" y="5" width="2" height="2" fill="#CBD5E1" />
          <rect x="9" y="5" width="2" height="2" fill="#CBD5E1" />
          <rect x="7" y="7" width="2" height="2" fill="#00F5FF" />
          <rect x="3" y="9" width="4" height="4" fill="#FF2E93" />
          <rect x="9" y="9" width="4" height="4" fill="#FF2E93" />
          <rect x="4" y="10" width="2" height="2" fill="#080A12" />
          <rect x="10" y="10" width="2" height="2" fill="#080A12" />
        </svg>
      );
    case 'snake':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="3" fill="#39FF14" />
          <rect x="9" y="3" width="1" height="1" fill="#080A12" />
          <rect x="11" y="3" width="3" height="1" fill="#FF2E93" />
          <rect x="4" y="5" width="3" height="4" fill="#A855F7" />
          <rect x="6" y="8" width="6" height="2" fill="#A855F7" />
          <rect x="9" y="10" width="3" height="3" fill="#39FF14" />
          <rect x="3" y="12" width="7" height="2" fill="#A855F7" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="7" y="2" width="2" height="2" fill="#00F5FF" />
          <rect x="6" y="4" width="4" height="2" fill="#00F5FF" />
          <rect x="4" y="6" width="8" height="3" fill="#38BDF8" />
          <rect x="3" y="9" width="10" height="3" fill="#00F5FF" />
          <rect x="5" y="12" width="6" height="2" fill="#0284C7" />
          <rect x="5" y="8" width="2" height="2" fill="#F1F5F9" />
        </svg>
      );
    case 'gun':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="2" y="5" width="11" height="3" fill="#F1F5F9" />
          <rect x="13" y="5" width="2" height="2" fill="#A855F7" />
          <rect x="3" y="8" width="4" height="5" fill="#A855F7" />
          <rect x="7" y="8" width="3" height="2" fill="#64748B" />
          <rect x="8" y="8" width="1" height="1" fill="#080A12" />
          <rect x="4" y="6" width="5" height="1" fill="#00F5FF" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="5" y="3" width="6" height="2" fill="#94A3B8" />
          <rect x="9" y="5" width="2" height="2" fill="#94A3B8" />
          <rect x="7" y="7" width="3" height="2" fill="#94A3B8" />
          <rect x="7" y="11" width="2" height="2" fill="#00F5FF" />
        </svg>
      );
  }
}
