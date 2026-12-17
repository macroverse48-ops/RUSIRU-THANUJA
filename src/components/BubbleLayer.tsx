import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../utils/soundEngine.ts';

interface BubbleItem {
  id: number;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  tint: 'pink' | 'lavender' | 'blue';
  popping: boolean;
}

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
  particles: Array<{
    dx: number;
    dy: number;
    color: string;
    size: number;
  }>;
}

const SPARKLE_COLORS = ['#CDB4DB', '#FFC8DD', '#FFAFCC', '#BDE0FE', '#A2D2FF'];

function createBubble(id: number, initialPhase = false): BubbleItem {
  const tints: Array<BubbleItem['tint']> = ['pink', 'lavender', 'blue'];
  // Favor left/right edges slightly more so central text stays airy
  const edgeBias = Math.random() < 0.65;
  const leftPercent = edgeBias
    ? Math.random() < 0.5
      ? 2 + Math.random() * 20
      : 76 + Math.random() * 20
    : 24 + Math.random() * 50;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const minSize = isMobile ? 24 : 36;
  const maxSpan = isMobile ? 24 : 44;
  const durationSec = 15 + Math.random() * 11;
  return {
    id,
    leftPercent,
    sizePx: Math.round(minSize + Math.random() * maxSpan),
    durationSec,
    delaySec: initialPhase ? -(durationSec * (0.15 + Math.random() * 0.7)) : 0,
    swayPx: Math.round((Math.random() - 0.5) * 44),
    tint: tints[id % tints.length],
    popping: false,
  };
}

export function BubbleLayer() {
  const nextIdRef = useRef(1);
  const [bubbles, setBubbles] = useState<BubbleItem[]>(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const count = isMobile ? 7 : 12;
    return Array.from({ length: count }, () => {
      const id = nextIdRef.current;
      nextIdRef.current += 1;
      return createBubble(id, true);
    });
  });
  const [bursts, setBursts] = useState<SparkleBurst[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (reducedMotion) {
    return null;
  }

  const handlePopBubble = (
    bubble: BubbleItem,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    if (bubble.popping) {
      return;
    }
    soundEngine.playBubblePop(bubble.sizePx);

    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const burstId = Date.now() + Math.random();

    const particles = Array.from({ length: 8 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 8 + (Math.random() - 0.5) * 0.4;
      const dist = 22 + Math.random() * 24;
      return {
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist),
        color: SPARKLE_COLORS[idx % SPARKLE_COLORS.length],
        size: 5 + Math.round(Math.random() * 4),
      };
    });

    setBursts((prev) => [...prev, { id: burstId, x: centerX, y: centerY, particles }]);
    setBubbles((prev) =>
      prev.map((item) => (item.id === bubble.id ? { ...item, popping: true } : item)),
    );

    window.setTimeout(() => {
      setBubbles((prev) => prev.filter((item) => item.id !== bubble.id));
    }, 280);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 580);

    window.setTimeout(() => {
      const newId = nextIdRef.current;
      nextIdRef.current += 1;
      setBubbles((prev) => [...prev, createBubble(newId, false)]);
    }, 520);
  };

  return (
    <div
      aria-hidden="false"
      className="fixed inset-0 z-10 pointer-events-none overflow-hidden"
    >
      {bubbles.map((bubble) => {
        const tintShadow =
          bubble.tint === 'pink'
            ? 'rgba(255, 175, 204, 0.42)'
            : bubble.tint === 'lavender'
              ? 'rgba(205, 180, 219, 0.46)'
              : 'rgba(162, 210, 255, 0.44)';

        return (
          <div
            key={bubble.id}
            style={{
              position: 'absolute',
              left: `${bubble.leftPercent}%`,
              top: 0,
              width: `${bubble.sizePx}px`,
              height: `${bubble.sizePx}px`,
              animation: `bubbleRise ${bubble.durationSec}s linear ${bubble.delaySec}s infinite`,
              ['--sway-x' as string]: `${bubble.swayPx}px`,
              pointerEvents: 'none',
            }}
          >
            <button
              type="button"
              onClick={(e) => handlePopBubble(bubble, e)}
              aria-label="Pop pastel bubble"
              style={{
                width: '100%',
                height: '100%',
                boxShadow: `inset 0 0 18px ${tintShadow}, inset 6px 6px 14px rgba(255,255,255,0.85), 0 8px 22px -10px ${tintShadow}`,
                animation: bubble.popping
                  ? 'bubblePopOut 280ms cubic-bezier(0.16, 1, 0.3, 1) forwards'
                  : undefined,
              }}
              className="soap-bubble pointer-events-auto cursor-pointer transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d223b]"
            />
          </div>
        );
      })}

      {bursts.map((burst) => (
        <div
          key={burst.id}
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: `${burst.x}px`,
            top: `${burst.y}px`,
            pointerEvents: 'none',
          }}
        >
          {burst.particles.map((particle, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                borderRadius: '9999px',
                backgroundColor: particle.color,
                boxShadow: `0 0 8px ${particle.color}`,
                ['--tx' as string]: `${particle.dx}px`,
                ['--ty' as string]: `${particle.dy}px`,
                animation: 'sparkleBurst 540ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
