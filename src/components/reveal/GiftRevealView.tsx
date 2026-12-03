import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, Eye, Gift, Lock, RotateCcw } from 'lucide-react';
import { FLOWER_MAP, GREENERIES, WRAPS } from '../../data/catalog';
import type { BouquetGift } from '../../types/bouquet';
import {
  computeCountdown,
  countFlowersByType,
  formatDeliveryTimestamp,
} from '../../utils/bouquetLogic';
import { FlowerPhoto } from '../botanical/BotanicalImage';
import { BouquetStage } from '../botanical/BouquetStage';

interface GiftRevealViewProps {
  bouquet: BouquetGift;
  allowSenderPreview?: boolean;
  onBackToStudio: () => void;
  onCreateOwn: () => void;
}

export const GiftRevealView: React.FC<GiftRevealViewProps> = ({
  bouquet,
  allowSenderPreview = false,
  onBackToStudio,
  onCreateOwn,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [previewUnlocked, setPreviewUnlocked] = useState(false);
  const [replayCount, setReplayCount] = useState(1);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdown = useMemo(
    () => computeCountdown(bouquet.scheduledAtIso, nowMs),
    [bouquet.scheduledAtIso, nowMs]
  );

  const isRevealed = countdown.isUnlocked || previewUnlocked;
  const stemSummary = useMemo(() => countFlowersByType(bouquet.stems), [bouquet.stems]);
  const greeneryName =
    GREENERIES.find((g) => g.id === bouquet.greenery)?.name ?? bouquet.greenery;
  const wrapName = WRAPS.find((w) => w.id === bouquet.wrap)?.name ?? bouquet.wrap;

  if (!isRevealed) {
    return (
      <section aria-labelledby="sealed-gift-heading" className="w-full max-w-2xl mx-auto py-4">
        <div className="bg-white border border-[#231F1D]/10 rounded-2xl p-8 sm:p-12 text-center shadow-[0_12px_36px_rgba(35,31,29,0.06)]">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#F4EFE6] border border-[#231F1D]/10 flex items-center justify-center mb-6">
            <Lock className="w-7 h-7 text-[#9E3B42]" />
          </div>

          <p className="text-xs font-medium text-[#6E655E] mb-2">
            Scheduled Botanical Delivery
          </p>
          <h1
            id="sealed-gift-heading"
            className="font-display text-4xl sm:text-5xl font-semibold text-[#231F1D] text-balance"
          >
            A bouquet is waiting for {bouquet.note.recipientName}
          </h1>
          <p className="mt-3 text-sm text-[#6E655E] max-w-md mx-auto">
            {bouquet.note.isAnonymous
              ? 'Someone special arranged a bouquet for you and set it to open at an exact moment.'
              : `${bouquet.note.senderName} arranged a custom bouquet for you and scheduled its reveal.`}
          </p>

          <div
            className="mt-8 grid grid-cols-4 gap-3 max-w-md mx-auto"
            aria-label="Countdown to delivery"
            data-testid="gift-countdown"
          >
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: countdown.hours },
              { label: 'Minutes', value: countdown.minutes },
              { label: 'Seconds', value: countdown.seconds },
            ].map((unit) => (
              <div
                key={unit.label}
                className="rounded-xl bg-[#FAF7F2] border border-[#231F1D]/10 py-4 px-2"
              >
                <div className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#231F1D]">
                  {String(unit.value).padStart(2, '0')}
                </div>
                <div className="mt-1 text-xs text-[#6E655E]">{unit.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 inline-flex items-center gap-2 text-xs text-[#6E655E]">
            <Calendar className="w-4 h-4 text-[#4C6453]" />
            <span>Unlocks on {formatDeliveryTimestamp(bouquet.scheduledAtIso)}</span>
          </div>

          <div className="mt-8 pt-6 border-t border-[#231F1D]/8 flex flex-wrap items-center justify-center gap-3">
            {allowSenderPreview ? (
              <button
                type="button"
                onClick={() => {
                  setPreviewUnlocked(true);
                  setReplayCount((c) => c + 1);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#231F1D] text-[#FAF7F2] text-sm font-semibold hover:bg-[#3A332F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-4 h-4" />
                Preview Unwrapped Bouquet
              </button>
            ) : null}
            <button
              type="button"
              onClick={onBackToStudio}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#231F1D]/15 bg-white text-sm font-medium text-[#231F1D] hover:bg-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Studio
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="revealed-bouquet-heading" className="w-full max-w-5xl mx-auto">
      <div className="text-center max-w-xl mx-auto mb-6">
        <p className="text-xs font-medium text-[#4C6453] mb-1.5">
          {previewUnlocked ? 'Sender Preview · Unwrapped State' : 'Delivered with Love'}
        </p>
        <h1
          id="revealed-bouquet-heading"
          className="font-display text-4xl sm:text-5xl font-semibold text-[#231F1D] text-balance"
        >
          Your bouquet has arrived, {bouquet.note.recipientName}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Animated Photorealistic Unwrapped Bouquet */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 bg-[#F4EFE6] border border-[#231F1D]/8 rounded-2xl p-6 sm:p-8 flex flex-col items-center"
        >
          <BouquetStage
            stems={bouquet.stems}
            greenery={bouquet.greenery}
            wrap={bouquet.wrap}
            shuffleSeed={bouquet.shuffleSeed}
            arrangementStyle={bouquet.arrangementStyle}
            animateReveal
            revealKey={replayCount}
          />
          <div className="mt-4 w-full flex items-center justify-between gap-3 text-xs text-[#6E655E]">
            <span>
              {bouquet.stems.length} stems · {greeneryName} · {wrapName}
            </span>
            <button
              type="button"
              onClick={() => setReplayCount((c) => c + 1)}
              className="inline-flex items-center gap-1.5 font-medium text-[#231F1D] hover:text-[#9E3B42] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay unwrap
            </button>
          </div>
        </motion.div>

        {/* Right: Stationery Card + Flower Meanings */}
        <motion.div
          key={`note-reveal-${replayCount}`}
          initial={{ opacity: 0, x: -16, y: 18 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <article className="bg-[#FDFBF7] border border-[#231F1D]/15 rounded-2xl p-7 sm:p-9 shadow-[0_12px_32px_rgba(35,31,29,0.06)]">
            <p className="font-note text-2xl sm:text-3xl text-[#231F1D]">
              Dear {bouquet.note.recipientName},
            </p>
            <p className="mt-4 font-note text-xl sm:text-2xl leading-relaxed text-[#38322E] whitespace-pre-wrap">
              {bouquet.note.message}
            </p>
            <div className="mt-8 pt-4 border-t border-[#231F1D]/10 flex items-center justify-between">
              <span className="text-xs text-[#6E655E]">
                {formatDeliveryTimestamp(bouquet.scheduledAtIso)}
              </span>
              <span className="font-note text-xl text-[#231F1D]">
                From, {bouquet.note.isAnonymous ? 'someone who cares' : bouquet.note.senderName}
              </span>
            </div>
          </article>

          <div className="bg-white border border-[#231F1D]/10 rounded-2xl p-5">
            <h2 className="text-xs font-semibold text-[#6E655E] mb-3">
              Inside your bouquet
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.entries(stemSummary).map(([flowerId, count]) => {
                const def = FLOWER_MAP[flowerId];
                if (!def) return null;
                return (
                  <div key={flowerId} className="flex items-center gap-2.5">
                    <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                      <FlowerPhoto flowerId={def.id} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#231F1D] truncate">
                        {def.name} <span className="font-mono-tabular text-[#6E655E]">×{count}</span>
                      </p>
                      <p className="text-[11px] text-[#6E655E] truncate">{def.meaning}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCreateOwn}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#9E3B42] text-white text-sm font-semibold hover:bg-[#872F35] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Gift className="w-4 h-4" />
              Send a Bouquet Back
            </button>
            <button
              type="button"
              onClick={onBackToStudio}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#231F1D]/15 bg-white text-sm font-medium text-[#231F1D] hover:bg-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Scheduled Gifts
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
