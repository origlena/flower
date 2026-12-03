import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { FLOWER_MAP } from '../../data/catalog';
import type { BouquetStem, GreeneryId, WrapId } from '../../types/bouquet';
import { computeBouquetLayout } from '../../utils/bouquetLogic';
import { FlowerPhoto, GreeneryPhoto, WrapPhoto } from './BotanicalImage';

interface BouquetStageProps {
  stems: BouquetStem[];
  greenery: GreeneryId;
  wrap: WrapId;
  shuffleSeed: number;
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade';
  animateReveal?: boolean;
  revealKey?: number;
  compact?: boolean;
  interactiveDrag?: boolean;
  onRemoveStem?: (uid: string) => void;
}

interface FloatingPetal {
  id: number;
  x: number;
  color: string;
  driftX: number;
  rotate: number;
  delay: number;
}

export const BouquetStage: React.FC<BouquetStageProps> = ({
  stems,
  greenery,
  wrap,
  shuffleSeed,
  arrangementStyle,
  animateReveal = false,
  revealKey = 0,
  compact = false,
  interactiveDrag = false,
  onRemoveStem,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [focusedUid, setFocusedUid] = useState<string | null>(null);

  // Smooth interactive 3D tilt when hovering the bouquet
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5.5, 5.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4.5, -4.5]);

  const placedFlowers = useMemo(
    () => computeBouquetLayout(stems, shuffleSeed, arrangementStyle),
    [stems, shuffleSeed, arrangementStyle]
  );

  const sortedFlowers = useMemo(
    () => [...placedFlowers].sort((a, b) => a.zIndex - b.zIndex),
    [placedFlowers]
  );

  // Subtle celebratory falling petals during reveal or shuffle
  const ambientPetals = useMemo<FloatingPetal[]>(() => {
    if (!animateReveal || stems.length === 0) return [];
    const palette = stems
      .slice(0, 6)
      .map((s) => FLOWER_MAP[s.flowerId]?.primaryColor ?? '#E89AB0');
    return Array.from({ length: 10 }, (_, idx) => ({
      id: idx + revealKey * 100,
      x: 16 + ((idx * 7.4) % 68),
      color: palette[idx % palette.length],
      driftX: (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 9),
      rotate: (idx % 2 === 0 ? 1 : -1) * (120 + idx * 24),
      delay: 0.2 + idx * 0.14,
    }));
  }, [animateReveal, stems, revealKey]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (compact || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative mx-auto select-none ${
        compact ? 'w-[270px] h-[324px]' : 'w-full max-w-[420px] aspect-[420/500]'
      }`}
      style={{ perspective: 900 }}
      data-testid="bouquet-stage"
      data-stem-count={stems.length}
      data-greenery={greenery}
      data-wrap={wrap}
    >
      {/* Floating celebration petals on animated unwrap */}
      {animateReveal && ambientPetals.length > 0 ? (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50" aria-hidden="true">
          {ambientPetals.map((petal) => (
            <motion.span
              key={petal.id}
              initial={{ opacity: 0, y: -12, x: 0, rotate: 0, scale: 0.6 }}
              animate={{
                opacity: [0, 0.85, 0.75, 0],
                y: [0, 140, 290, 400],
                x: [0, petal.driftX * 0.5, petal.driftX, petal.driftX * 0.6],
                rotate: [0, petal.rotate],
                scale: [0.65, 1, 0.9, 0.7],
              }}
              transition={{
                duration: 2.8,
                delay: petal.delay,
                ease: 'easeOut',
              }}
              style={{
                position: 'absolute',
                left: `${petal.x}%`,
                top: '4%',
                width: 11,
                height: 7,
                borderRadius: '65% 35% 70% 30% / 60% 40% 60% 40%',
                backgroundColor: petal.color,
              }}
            />
          ))}
        </div>
      ) : null}

      <motion.div
        key={`stage-anim-${revealKey}`}
        style={compact ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative w-full h-full"
      >
        {/* Tabletop ambient ground shadow */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 bottom-[3%] -translate-x-1/2 w-[56%] h-[7%] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(35,31,29,0.22) 0%, rgba(35,31,29,0.08) 48%, transparent 74%)',
          }}
        />

        {/* Layer 1: Real folded origami back paper collar */}
        <motion.div
          initial={animateReveal ? { opacity: 0, scaleY: 0.45, y: 40 } : false}
          animate={{ opacity: 1, scaleY: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: '50% 90%' }}
          className="absolute left-1/2 -translate-x-1/2 top-[16%] w-[60%] h-[52%] pointer-events-none z-[5]"
        >
          <WrapPhoto
            wrap={wrap}
            layer="back"
            className="w-full h-full opacity-90 drop-shadow-[0_12px_18px_rgba(35,31,29,0.14)]"
          />
        </motion.div>

        {/* Layer 2: Real pleated bouquet paper cone (interior pocket behind blooms) */}
        <motion.div
          initial={animateReveal ? { opacity: 0, scale: 0.86, y: 36 } : false}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, delay: animateReveal ? 0.08 : 0, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[60%] h-[54%] pointer-events-none z-[10]"
        >
          <WrapPhoto
            wrap={wrap}
            layer="cone"
            className="w-full h-full drop-shadow-[0_14px_22px_rgba(35,31,29,0.18)]"
          />
        </motion.div>

        {/* Layer 3: Real botanical greenery fan emerging out of the paper cone */}
        <motion.div
          initial={animateReveal ? { opacity: 0, scale: 0.62, y: 46 } : false}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: animateReveal ? 0.16 : 0, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 -translate-x-1/2 top-[1%] w-[86%] h-[68%] pointer-events-none z-[14]"
        >
          <div className="w-full h-full animate-botanical-breeze">
            <GreeneryPhoto
              greenery={greenery}
              className="w-full h-full drop-shadow-[0_8px_12px_rgba(25,35,24,0.18)]"
            />
          </div>
        </motion.div>

        {/* Layer 4: Layered Photorealistic Blooms nestled tightly in the greenery & wrap pocket */}
        <div className="absolute inset-0 z-[20]">
          <AnimatePresence mode="popLayout">
            {sortedFlowers.map((item, idx) => {
              const leftPct = (item.x / 420) * 100;
              const topPct = ((item.y + 8) / 500) * 100;
              const swayClass = idx % 2 === 0 ? 'animate-bloom-sway-a' : 'animate-bloom-sway-b';
              const isFocused = focusedUid === item.uid;
              const effectiveZ = isFocused ? 42 : item.zIndex;

              return (
                <motion.div
                  key={`${item.uid}-${shuffleSeed}`}
                  layout
                  drag={interactiveDrag}
                  dragConstraints={{ left: -46, right: 46, top: -42, bottom: 42 }}
                  dragElastic={0.18}
                  dragMomentum={false}
                  whileDrag={{ scale: item.scale * 1.1, zIndex: 44 }}
                  onDragStart={() => setFocusedUid(item.uid)}
                  initial={
                    animateReveal
                      ? { opacity: 0, scale: 0.15, y: 54, rotate: item.rotation - 18 }
                      : { opacity: 0, scale: 0.3, y: 24, rotate: item.rotation - 10 }
                  }
                  animate={{
                    opacity: 1,
                    scale: item.scale,
                    y: 0,
                    rotate: item.rotation,
                  }}
                  exit={{ opacity: 0, scale: 0.25, y: -16 }}
                  transition={{
                    type: 'spring',
                    stiffness: animateReveal ? 170 : 250,
                    damping: animateReveal ? 15 : 20,
                    mass: 0.85,
                    delay: animateReveal ? 0.24 + idx * 0.1 : 0,
                  }}
                  style={{
                    position: 'absolute',
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    zIndex: effectiveZ,
                    width: '30%',
                    height: '25.2%',
                    marginLeft: '-15%',
                    marginTop: '-12.6%',
                  }}
                  className={
                    interactiveDrag
                      ? 'cursor-grab active:cursor-grabbing'
                      : onRemoveStem
                        ? 'cursor-pointer'
                        : 'pointer-events-none'
                  }
                >
                  <div
                    className={`w-full h-full ${swayClass}`}
                    style={{ animationDelay: `${(idx * 0.45) % 3}s` }}
                  >
                    {onRemoveStem ? (
                      <button
                        type="button"
                        onClick={() => onRemoveStem(item.uid)}
                        aria-label={`Remove ${item.flowerId} from bouquet`}
                        className="w-full h-full flex items-center justify-center transition-transform duration-150 hover:scale-108 focus-visible:outline-2 focus-visible:outline-[#9E3B42] rounded-full cursor-pointer"
                      >
                        <FlowerPhoto
                          flowerId={item.flowerId}
                          className="w-full h-full drop-shadow-[0_10px_14px_rgba(28,20,16,0.32)]"
                        />
                      </button>
                    ) : (
                      <div
                        onClick={
                          interactiveDrag ? () => setFocusedUid(item.uid) : undefined
                        }
                        className="w-full h-full flex items-center justify-center"
                      >
                        <FlowerPhoto
                          flowerId={item.flowerId}
                          className="w-full h-full drop-shadow-[0_10px_14px_rgba(28,20,16,0.32)]"
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Layer 5: Front pleated paper wrap lip & tied satin silk ribbon bow hugging the blooms */}
        <motion.div
          initial={animateReveal ? { opacity: 0, y: 26, scale: 0.94 } : false}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: animateReveal ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[60%] h-[54%] pointer-events-none z-[45]"
        >
          <WrapPhoto
            wrap={wrap}
            layer="front"
            className="w-full h-full drop-shadow-[0_-4px_10px_rgba(35,31,29,0.16)]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
};
