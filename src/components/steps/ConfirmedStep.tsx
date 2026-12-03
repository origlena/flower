import React, { useState } from 'react';
import { Calendar, Check, Copy, ExternalLink, Plus } from 'lucide-react';
import type { BouquetGift } from '../../types/bouquet';
import { computeCountdown, formatDeliveryTimestamp } from '../../utils/bouquetLogic';
import { BouquetStage } from '../botanical/BouquetStage';

interface ConfirmedStepProps {
  bouquet: BouquetGift;
  onPreviewReveal: (bouquet: BouquetGift) => void;
  onCreateAnother: () => void;
  onViewScheduled: () => void;
}

export const ConfirmedStep: React.FC<ConfirmedStepProps> = ({
  bouquet,
  onPreviewReveal,
  onCreateAnother,
  onViewScheduled,
}) => {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?gift=${encodeURIComponent(bouquet.id)}`
      : `/?gift=${encodeURIComponent(bouquet.id)}`;

  const countdown = computeCountdown(bouquet.scheduledAtIso);
  const isScheduledFuture = !countdown.isUnlocked;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section aria-labelledby="confirmed-heading" className="w-full max-w-4xl mx-auto">
      <div className="bg-white border border-[#231F1D]/10 rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col items-center bg-[#F4EFE6] rounded-2xl p-5">
            <BouquetStage
              stems={bouquet.stems}
              greenery={bouquet.greenery}
              wrap={bouquet.wrap}
              shuffleSeed={bouquet.shuffleSeed}
              arrangementStyle={bouquet.arrangementStyle}
              compact
            />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#4C6453] mb-1.5">
                {isScheduledFuture ? 'Scheduled for Delivery' : 'Ready to Unwrap'}
              </p>
              <h1
                id="confirmed-heading"
                className="font-display text-4xl font-semibold text-[#231F1D] text-balance"
              >
                Your bouquet for {bouquet.note.recipientName} is ready
              </h1>
              <p className="mt-2 text-sm text-[#6E655E]">
                {isScheduledFuture
                  ? `Sealed until ${formatDeliveryTimestamp(bouquet.scheduledAtIso)}. Anyone opening the link before then will see a live botanical countdown.`
                  : 'Share the link below so they can unwrap their custom bouquet and read your note right away.'}
              </p>
            </div>

            {/* Delivery Details */}
            <div className="rounded-xl bg-[#FAF7F2] border border-[#231F1D]/8 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#6E655E] inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Delivery
                </span>
                <span className="font-semibold text-[#231F1D]">
                  {isScheduledFuture
                    ? formatDeliveryTimestamp(bouquet.scheduledAtIso)
                    : 'Immediate delivery'}
                </span>
              </div>
              {bouquet.delivery.recipientEmail ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6E655E]">Recipient email</span>
                  <span className="font-mono-tabular text-xs text-[#231F1D]">
                    {bouquet.delivery.recipientEmail}
                  </span>
                </div>
              ) : null}
            </div>

            {/* Shareable Link Box */}
            <div>
              <label htmlFor="gift-share-link" className="block text-xs font-medium text-[#6E655E] mb-1.5">
                Unique gift link
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="gift-share-link"
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-[#231F1D]/15 bg-[#FCFBF8] text-xs font-mono-tabular text-[#231F1D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#231F1D] text-[#FAF7F2] text-xs font-semibold hover:bg-[#3A332F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy link'}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onPreviewReveal(bouquet)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#9E3B42] text-white text-sm font-semibold hover:bg-[#872F35] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-4 h-4" />
                Open Recipient View
              </button>
              <button
                type="button"
                onClick={onViewScheduled}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#231F1D]/15 bg-white text-sm font-medium text-[#231F1D] hover:bg-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                View All Scheduled Gifts
              </button>
              <button
                type="button"
                onClick={onCreateAnother}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#6E655E] hover:text-[#231F1D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Craft another
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
