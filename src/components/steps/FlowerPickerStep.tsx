import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { FLOWERS, MAX_FLOWERS, MIN_FLOWERS } from '../../data/catalog';
import type { BouquetStem, FlowerId, GreeneryId, WrapId } from '../../types/bouquet';
import {
  canAddFlower,
  canProceedFromFlowers,
  countFlowersByType,
  flowersRemainingToMin,
} from '../../utils/bouquetLogic';
import { FlowerPhoto } from '../botanical/BotanicalImage';
import { BouquetStage } from '../botanical/BouquetStage';

interface FlowerPickerStepProps {
  stems: BouquetStem[];
  greenery: GreeneryId;
  wrap: WrapId;
  shuffleSeed: number;
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade';
  onAddFlower: (flowerId: FlowerId) => void;
  onRemoveStem: (uid: string) => void;
  onClearAll: () => void;
  onNext: () => void;
}

export const FlowerPickerStep: React.FC<FlowerPickerStepProps> = ({
  stems,
  greenery,
  wrap,
  shuffleSeed,
  arrangementStyle,
  onAddFlower,
  onRemoveStem,
  onClearAll,
  onNext,
}) => {
  const counts = countFlowersByType(stems);
  const canAdd = canAddFlower(stems);
  const canNext = canProceedFromFlowers(stems);
  const remaining = flowersRemainingToMin(stems);

  return (
    <section aria-labelledby="pick-flowers-heading" className="w-full max-w-6xl mx-auto">
      <div className="text-center max-w-xl mx-auto mb-5">
        <p className="text-xs font-medium tracking-wide text-[#6E655E] mb-1">
          Step 1 of 4 · Stem Selection
        </p>
        <h1
          id="pick-flowers-heading"
          className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231F1D] text-balance"
        >
          Pick {MIN_FLOWERS} to {MAX_FLOWERS} flowers
        </h1>
        <p className="mt-1.5 text-sm text-[#6E655E]">
          Tap any bloom to add it live to your hand-tied bouquet. Tap a flower inside the bouquet or tray to remove it.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 12 Photorealistic Botanical Specimens */}
        <div className="lg:col-span-7">
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-3"
            role="list"
            aria-label="Available flowers"
          >
            {FLOWERS.map((flower) => {
              const qty = counts[flower.id] ?? 0;
              return (
                <motion.button
                  key={flower.id}
                  type="button"
                  whileTap={canAdd ? { scale: 0.96 } : undefined}
                  onClick={() => onAddFlower(flower.id)}
                  disabled={!canAdd}
                  aria-label={`Add ${flower.name} (${qty} selected)`}
                  className={`group relative flex flex-col items-center justify-between px-3 py-3 rounded-xl border transition-all duration-150 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B42] ${
                    qty > 0
                      ? 'bg-white border-[#9E3B42]/45 shadow-[0_6px_18px_rgba(35,31,29,0.06)]'
                      : 'bg-[#FCFBF8] border-[#231F1D]/10 hover:bg-white hover:border-[#231F1D]/25 hover:-translate-y-0.5'
                  } ${!canAdd ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="w-full flex items-center justify-between text-[11px] text-[#6E655E] min-h-[16px]">
                    <span className="truncate">{flower.meaning}</span>
                    {qty > 0 ? (
                      <span className="font-mono-tabular font-semibold text-[#9E3B42] shrink-0">
                        ×{qty}
                      </span>
                    ) : null}
                  </div>

                  <div className="my-2 w-[74px] h-[74px] flex items-center justify-center transition-transform duration-200 group-hover:scale-108">
                    <FlowerPhoto
                      flowerId={flower.id}
                      className="w-full h-full drop-shadow-[0_6px_8px_rgba(35,31,29,0.16)]"
                    />
                  </div>

                  <div className="w-full pt-1.5 border-t border-[#231F1D]/6 flex items-center justify-center">
                    <span className="text-sm font-semibold text-[#231F1D]">{flower.name}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right: Live Growing Hand-Tied Bouquet Preview & Primary Action */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 bg-[#F4EFE6] border border-[#231F1D]/10 rounded-2xl p-5 flex flex-col items-center">
          <div className="w-full flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2 text-sm text-[#231F1D]">
              <span className="font-semibold">Live bouquet</span>
              <span aria-hidden="true" className="text-[#6E655E]">·</span>
              <span className="font-mono-tabular text-[#6E655E]" data-testid="stem-counter">
                {stems.length} / {MAX_FLOWERS} stems
              </span>
            </div>
            {stems.length > 0 ? (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655E] hover:text-[#231F1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
            ) : null}
          </div>

          <div className="w-full flex items-center justify-center my-1">
            <BouquetStage
              stems={stems}
              greenery={greenery}
              wrap={wrap}
              shuffleSeed={shuffleSeed}
              arrangementStyle={arrangementStyle}
              compact
              onRemoveStem={onRemoveStem}
            />
          </div>

          {/* Selected stem strip */}
          <div className="w-full mt-2 min-h-[44px] flex items-center justify-center">
            {stems.length === 0 ? (
              <p className="text-xs text-[#6E655E] text-center">
                Tap flowers on the left — watch each real bloom tuck into your wrap.
              </p>
            ) : (
              <div
                className="flex flex-wrap items-center justify-center gap-1.5"
                aria-label="Selected stems in your bunch"
              >
                {stems.map((stem, idx) => (
                  <button
                    key={stem.uid}
                    type="button"
                    onClick={() => onRemoveStem(stem.uid)}
                    title={`Remove ${stem.flowerId}`}
                    aria-label={`Remove stem ${idx + 1}: ${stem.flowerId}`}
                    className="w-9 h-9 rounded-lg bg-white/85 border border-[#231F1D]/10 p-1 flex items-center justify-center hover:border-[#9E3B42] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                  >
                    <FlowerPhoto flowerId={stem.flowerId} className="w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="w-full mt-4 pt-4 border-t border-[#231F1D]/10">
            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                canNext
                  ? 'bg-[#231F1D] text-[#FAF7F2] hover:bg-[#3A332F] cursor-pointer'
                  : 'bg-[#E5DEC9] text-[#7D746B] cursor-not-allowed'
              }`}
            >
              {canNext ? (
                <>
                  Next: Arrange Bouquet
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <span>{remaining} more to go</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
