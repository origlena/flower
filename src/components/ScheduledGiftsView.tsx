import React, { useMemo, useState } from 'react';
import { Calendar, Check, Clock, Copy, ExternalLink, Plus, Trash2 } from 'lucide-react';
import type { BouquetGift } from '../types/bouquet';
import {
  combineDateAndTimeToIso,
  computeCountdown,
  formatDeliveryTimestamp,
} from '../utils/bouquetLogic';
import { BouquetStage } from './botanical/BouquetStage';

interface ScheduledGiftsViewProps {
  bouquets: BouquetGift[];
  loading: boolean;
  onOpenReveal: (bouquet: BouquetGift) => void;
  onCreateNew: () => void;
  onDeleteBouquet: (id: string) => Promise<void>;
  onRescheduleBouquet: (
    id: string,
    payload: { mode: 'now' | 'scheduled'; scheduledDate: string; scheduledTime: string; scheduledAtIso: string }
  ) => Promise<void>;
}

export const ScheduledGiftsView: React.FC<ScheduledGiftsViewProps> = ({
  bouquets,
  loading,
  onOpenReveal,
  onCreateNew,
  onDeleteBouquet,
  onRescheduleBouquet,
}) => {
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'delivered'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('09:00');
  const [editError, setEditError] = useState<string | null>(null);

  const filteredBouquets = useMemo(() => {
    const now = Date.now();
    return bouquets.filter((b) => {
      const unlocked = computeCountdown(b.scheduledAtIso, now).isUnlocked;
      if (filter === 'scheduled') return !unlocked;
      if (filter === 'delivered') return unlocked;
      return true;
    });
  }, [bouquets, filter]);

  const handleCopy = async (id: string) => {
    const url = `${window.location.origin}/?gift=${encodeURIComponent(id)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
  };

  const startReschedule = (b: BouquetGift) => {
    const dt = new Date(b.scheduledAtIso);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const hh = String(dt.getHours()).padStart(2, '0');
    const min = String(dt.getMinutes()).padStart(2, '0');
    setEditingId(b.id);
    setEditDate(b.delivery.scheduledDate || `${yyyy}-${mm}-${dd}`);
    setEditTime(b.delivery.scheduledTime || `${hh}:${min}`);
    setEditError(null);
  };

  const saveReschedule = async (id: string) => {
    const iso = combineDateAndTimeToIso(editDate, editTime);
    if (!iso || new Date(iso).getTime() < Date.now() + 60_000) {
      setEditError('Choose a future date and time.');
      return;
    }
    await onRescheduleBouquet(id, {
      mode: 'scheduled',
      scheduledDate: editDate,
      scheduledTime: editTime,
      scheduledAtIso: iso,
    });
    setEditingId(null);
    setEditError(null);
  };

  return (
    <section aria-labelledby="scheduled-gifts-heading" className="w-full max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#6E655E] mb-1.5">Gift Registry</p>
          <h1
            id="scheduled-gifts-heading"
            className="font-display text-4xl font-semibold text-[#231F1D]"
          >
            Scheduled &amp; Sent Bouquets
          </h1>
        </div>

        {/* Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-[#EFE9DF] rounded-xl self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'scheduled', label: 'Scheduled' },
              { id: 'delivered', label: 'Delivered' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-[#231F1D] shadow-xs'
                  : 'text-[#6E655E] hover:text-[#231F1D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-[#231F1D]/10 rounded-2xl p-12 text-center text-sm text-[#6E655E]">
          Loading your bouquets...
        </div>
      ) : filteredBouquets.length === 0 ? (
        <div className="bg-white border border-[#231F1D]/10 rounded-2xl p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#231F1D]">
            No bouquets in this view yet
          </p>
          <p className="mt-2 text-sm text-[#6E655E]">
            Hand-pick 6 to 10 flowers, tuck in a note, and schedule your first digital bouquet delivery.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#231F1D] text-[#FAF7F2] text-sm font-semibold hover:bg-[#3A332F] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create a Bouquet
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="scheduled-gifts-list">
          {filteredBouquets.map((bouquet) => {
            const countdown = computeCountdown(bouquet.scheduledAtIso);
            const isScheduled = !countdown.isUnlocked;
            const isEditing = editingId === bouquet.id;

            return (
              <article
                key={bouquet.id}
                className="bg-white border border-[#231F1D]/10 rounded-2xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                  <div className="w-[150px] h-[180px] rounded-xl bg-[#F4EFE6] flex items-center justify-center shrink-0 overflow-hidden">
                    <div className="scale-[0.52] origin-center">
                      <BouquetStage
                        stems={bouquet.stems}
                        greenery={bouquet.greenery}
                        wrap={bouquet.wrap}
                        shuffleSeed={bouquet.shuffleSeed}
                        arrangementStyle={bouquet.arrangementStyle}
                        compact
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6E655E]">
                      <span className={isScheduled ? 'font-semibold text-[#9E3B42]' : 'font-semibold text-[#4C6453]'}>
                        {isScheduled ? 'Scheduled' : 'Delivered'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular truncate">
                        {bouquet.stems.length} stems
                      </span>
                    </div>

                    <h2 className="mt-1 font-display text-2xl font-semibold text-[#231F1D] truncate">
                      For {bouquet.note.recipientName}
                    </h2>

                    <p className="mt-1.5 font-note text-base text-[#4F4742] line-clamp-2">
                      “{bouquet.note.message}”
                    </p>

                    <div className="mt-3 text-xs text-[#6E655E] space-y-1">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{formatDeliveryTimestamp(bouquet.scheduledAtIso)}</span>
                      </p>
                      {isScheduled ? (
                        <p className="flex items-center gap-1.5 font-mono-tabular text-[#4C6453]">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Unlocks in {countdown.days}d {countdown.hours}h {countdown.minutes}m
                          </span>
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Inline Reschedule Panel */}
                {isEditing ? (
                  <div className="rounded-xl bg-[#FAF7F2] border border-[#231F1D]/10 p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={`reschedule-date-${bouquet.id}`}
                          className="block text-xs font-medium text-[#6E655E] mb-1"
                        >
                          New date
                        </label>
                        <input
                          id={`reschedule-date-${bouquet.id}`}
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#231F1D]/15 bg-white text-xs font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`reschedule-time-${bouquet.id}`}
                          className="block text-xs font-medium text-[#6E655E] mb-1"
                        >
                          New time
                        </label>
                        <input
                          id={`reschedule-time-${bouquet.id}`}
                          type="time"
                          value={editTime}
                          onChange={(e) => setEditTime(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#231F1D]/15 bg-white text-xs font-mono-tabular"
                        />
                      </div>
                    </div>
                    {editError ? (
                      <p role="alert" className="text-xs font-medium text-[#9E3B42]">
                        {editError}
                      </p>
                    ) : null}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#6E655E] hover:text-[#231F1D] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveReschedule(bouquet.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#231F1D] text-white text-xs font-semibold hover:bg-[#3A332F] cursor-pointer"
                      >
                        Save new time
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* Card Actions */}
                <div className="pt-3 border-t border-[#231F1D]/8 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenReveal(bouquet)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#231F1D] text-white text-xs font-semibold hover:bg-[#3A332F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Reveal
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(bouquet.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#231F1D]/15 bg-white text-xs font-medium text-[#231F1D] hover:bg-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copiedId === bouquet.id ? (
                        <Check className="w-3.5 h-3.5 text-[#4C6453]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === bouquet.id ? 'Copied' : 'Copy link'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startReschedule(bouquet)}
                      className="px-2.5 py-2 rounded-lg text-xs font-medium text-[#6E655E] hover:text-[#231F1D] hover:bg-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBouquet(bouquet.id)}
                      aria-label={`Delete bouquet for ${bouquet.note.recipientName}`}
                      className="p-2 rounded-lg text-[#6E655E] hover:text-[#9E3B42] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
