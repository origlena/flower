import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Shuffle } from 'lucide-react';
import { GREENERIES, WRAPS } from '../../data/catalog';
import type { BouquetStem, GreeneryId, WrapId } from '../../types/bouquet';
import { GreeneryPhoto, WrapPhoto } from '../botanical/BotanicalImage';
import { BouquetStage } from '../botanical/BouquetStage';

interface ArrangeStepProps {
  stems: BouquetStem[];
  greenery: GreeneryId;
  wrap: WrapId;
  shuffleSeed: number;
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade';
  onChangeGreenery: (g: GreeneryId) => void;
  onChangeWrap: (w: WrapId) => void;
  onChangeStyle: (s: 'classic-dome' | 'wild-garden' | 'cascade') => void;
  onShuffle: () => void;
  onBack: () => void;
  onNext: () => void;
}

const ARRANGEMENT_STYLES: Array<{
  id: 'classic-dome' | 'wild-garden' | 'cascade';
  label: string;
}> = [
  { id: 'classic-dome', label: 'Classic Dome' },
  { id: 'wild-garden', label: 'Wild Garden' },
  { id: 'cascade', label: 'Cascade' },
];

export const ArrangeStep: React.FC<ArrangeStepProps> = ({
  stems,
  greenery,
  wrap,
  shuffleSeed,
  arrangementStyle,
  onChangeGreenery,
  onChangeWrap,
  onChangeStyle,
  onShuffle,
  onBack,
  onNext,
}) => {
  const [replayCount, setReplayCount] = useState(0);

  return (
    <section aria-labelledby="arrange-heading" className="w-full max-w-5xl mx-auto">
      <div className="text-center max-w-xl mx-auto mb-6">
        <p className="text-xs font-medium tracking-wide text-[#6E655E] mb-1">
          Step 2 of 4 · Floristry Styling
        </p>
        <h1
          id="arrange-heading"
          className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#231F1D] text-balance"
        >
          Make it yours
        </h1>
        <p className="mt-2 text-sm text-[#6E655E]">
          Pair your blooms with fresh foliage, pleated wrap paper, and drag any flower directly to fine-tune the arrangement.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Interactive Bouquet Stage & Shuffle */}
        <div className="lg:col-span-6 bg-[#F4EFE6] border border-[#231F1D]/8 rounded-2xl p-6 flex flex-col items-center">
          <BouquetStage
            stems={stems}
            greenery={greenery}
            wrap={wrap}
            shuffleSeed={shuffleSeed}
            arrangementStyle={arrangementStyle}
            animateReveal={replayCount > 0}
            revealKey={replayCount}
            interactiveDrag
          />

          <p className="mt-2 text-xs text-[#6E655E]">
            Drag any bloom to reposition it · Hover to tilt
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              onClick={onShuffle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#231F1D]/15 text-sm font-medium text-[#231F1D] hover:border-[#231F1D]/35 hover:bg-[#FCFBF8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-4 h-4 text-[#9E3B42]" />
              Shuffle the flowers
            </button>
            <button
              type="button"
              onClick={() => setReplayCount((c) => c + 1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#231F1D]/15 text-sm font-medium text-[#231F1D] hover:border-[#231F1D]/35 hover:bg-[#FCFBF8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 text-[#4C6453]" />
              Replay bloom
            </button>
          </div>
        </div>

        {/* Right: Greenery, Silhouette, and Wrap Controls */}
        <div className="lg:col-span-6 space-y-6">
          {/* Arrangement Silhouette */}
          <div>
            <h2 className="text-sm font-semibold text-[#231F1D] mb-2.5">Arrangement silhouette</h2>
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#EFE9DF] rounded-xl">
              {ARRANGEMENT_STYLES.map((style) => {
                const active = arrangementStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onChangeStyle(style.id)}
                    aria-pressed={active}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#231F1D] shadow-xs'
                        : 'text-[#6E655E] hover:text-[#231F1D]'
                    }`}
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Greenery Options */}
          <div>
            <h2 className="text-sm font-semibold text-[#231F1D] mb-2.5">Greenery</h2>
            <div className="grid grid-cols-2 gap-3">
              {GREENERIES.map((g) => {
                const active = greenery === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onChangeGreenery(g.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-white border-[#231F1D] shadow-xs'
                        : 'bg-[#FCFBF8] border-[#231F1D]/10 hover:bg-white hover:border-[#231F1D]/25'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg bg-[#F4EFE6] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <GreeneryPhoto greenery={g.id} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#231F1D] truncate">{g.name}</p>
                      <p className="text-xs text-[#6E655E] line-clamp-1">{g.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Paper Wrap Options */}
          <div>
            <h2 className="text-sm font-semibold text-[#231F1D] mb-2.5">Paper wrap &amp; ribbon</h2>
            <div className="grid grid-cols-2 gap-3">
              {WRAPS.map((w) => {
                const active = wrap === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onChangeWrap(w.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-white border-[#231F1D] shadow-xs'
                        : 'bg-[#FCFBF8] border-[#231F1D]/10 hover:bg-white hover:border-[#231F1D]/25'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg bg-[#F4EFE6] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <WrapPhoto wrap={w.id} layer="cone" className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#231F1D] truncate">{w.name}</p>
                      <p className="text-xs text-[#6E655E] line-clamp-1">{w.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="pt-4 border-t border-[#231F1D]/10 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#231F1D]/15 bg-white text-sm font-medium text-[#231F1D] hover:bg-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#231F1D] text-[#FAF7F2] text-sm font-semibold hover:bg-[#3A332F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Next: Tuck in a Note
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
