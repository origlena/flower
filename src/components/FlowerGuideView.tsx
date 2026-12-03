import React from 'react';
import { ArrowRight } from 'lucide-react';
import { FLOWERS } from '../data/catalog';
import type { FlowerId } from '../types/bouquet';
import { FlowerPhoto } from './botanical/BotanicalImage';

interface FlowerGuideViewProps {
  onStartWithFlower: (flowerId: FlowerId) => void;
}

export const FlowerGuideView: React.FC<FlowerGuideViewProps> = ({ onStartWithFlower }) => {
  return (
    <section aria-labelledby="guide-heading" className="w-full max-w-5xl mx-auto">
      <div className="max-w-xl mb-8">
        <p className="text-xs font-medium text-[#6E655E] mb-1.5">Botanical Directory</p>
        <h1
          id="guide-heading"
          className="font-display text-4xl font-semibold text-[#231F1D]"
        >
          Language of Flowers
        </h1>
        <p className="mt-2 text-sm text-[#6E655E]">
          Every stem in our studio carries a traditional botanical sentiment. Start a bouquet with any bloom below.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FLOWERS.map((flower) => (
          <article
            key={flower.id}
            className="bg-white border border-[#231F1D]/10 rounded-2xl p-5 flex items-center gap-4"
          >
            <div className="w-20 h-20 rounded-xl bg-[#FAF7F2] p-2 flex items-center justify-center shrink-0">
              <FlowerPhoto flowerId={flower.id} className="w-full h-full drop-shadow-sm" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-semibold text-[#231F1D]">
                {flower.name}
              </h2>
              <p className="text-xs text-[#6E655E] mt-0.5">{flower.meaning}</p>
              <button
                type="button"
                onClick={() => onStartWithFlower(flower.id)}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#9E3B42] hover:text-[#7A272D] transition-colors cursor-pointer"
              >
                Add to bouquet
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
