import React, { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Clock, Send } from 'lucide-react';
import type {
  BouquetNote,
  BouquetStem,
  DeliverySchedule,
  GreeneryId,
  WrapId,
} from '../../types/bouquet';
import {
  combineDateAndTimeToIso,
  computeCountdown,
  formatDeliveryTimestamp,
  validateSchedule,
} from '../../utils/bouquetLogic';
import { BouquetStage } from '../botanical/BouquetStage';

interface ScheduleStepProps {
  stems: BouquetStem[];
  greenery: GreeneryId;
  wrap: WrapId;
  shuffleSeed: number;
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade';
  note: BouquetNote;
  schedule: DeliverySchedule;
  isSubmitting: boolean;
  submitError: string | null;
  onChangeSchedule: (next: DeliverySchedule) => void;
  onBack: () => void;
  onSubmit: () => void;
}

function formatDateYmd(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const ScheduleStep: React.FC<ScheduleStepProps> = ({
  stems,
  greenery,
  wrap,
  shuffleSeed,
  arrangementStyle,
  note,
  schedule,
  isSubmitting,
  submitError,
  onChangeSchedule,
  onBack,
  onSubmit,
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const previewIso = useMemo(() => {
    if (schedule.mode === 'now') return null;
    return combineDateAndTimeToIso(schedule.scheduledDate, schedule.scheduledTime);
  }, [schedule.mode, schedule.scheduledDate, schedule.scheduledTime]);

  const previewCountdown = useMemo(() => {
    if (!previewIso) return null;
    return computeCountdown(previewIso, Date.now());
  }, [previewIso]);

  const applyPreset = (daysAhead: number, time: string) => {
    const target = new Date();
    target.setDate(target.getDate() + daysAhead);
    onChangeSchedule({
      ...schedule,
      mode: 'scheduled',
      scheduledDate: formatDateYmd(target),
      scheduledTime: time,
    });
    setErrors({});
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateSchedule(schedule, Date.now());
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    onSubmit();
  };

  return (
    <section aria-labelledby="schedule-heading" className="w-full max-w-5xl mx-auto">
      <div className="text-center max-w-xl mx-auto mb-8">
        <p className="text-xs font-medium tracking-wide text-[#6E655E] mb-2">
          Step 4 of 4 · Delivery Timing
        </p>
        <h1
          id="schedule-heading"
          className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#231F1D] text-balance"
        >
          Choose when it arrives
        </h1>
        <p className="mt-2.5 text-sm text-[#6E655E]">
          Deliver your digital bouquet immediately or lock it with a live countdown until an exact date and time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Gift Summary Card */}
        <div className="lg:col-span-5 bg-[#F4EFE6] border border-[#231F1D]/8 rounded-2xl p-6 flex flex-col items-center">
          <BouquetStage
            stems={stems}
            greenery={greenery}
            wrap={wrap}
            shuffleSeed={shuffleSeed}
            arrangementStyle={arrangementStyle}
            compact
          />
          <div className="mt-4 w-full bg-[#FDFBF7] border border-[#231F1D]/10 rounded-xl p-4">
            <p className="font-note text-lg text-[#231F1D]">Dear {note.recipientName},</p>
            <p className="font-note text-base text-[#4F4742] line-clamp-2 mt-1">
              {note.message}
            </p>
            <p className="font-note text-base text-[#6E655E] text-right mt-2">
              — {note.isAnonymous ? 'Someone who cares' : note.senderName}
            </p>
          </div>
        </div>

        {/* Right: Scheduling Form */}
        <form onSubmit={handleConfirm} className="lg:col-span-7 space-y-6" noValidate>
          <div className="bg-white border border-[#231F1D]/10 rounded-2xl p-6 space-y-6">
            {/* Delivery Mode Segmented Control */}
            <div>
              <span className="block text-sm font-semibold text-[#231F1D] mb-3">
                Delivery timing
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFE9DF] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    onChangeSchedule({ ...schedule, mode: 'now' });
                    setErrors({});
                  }}
                  aria-pressed={schedule.mode === 'now'}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    schedule.mode === 'now'
                      ? 'bg-white text-[#231F1D] shadow-xs'
                      : 'text-[#6E655E] hover:text-[#231F1D]'
                  }`}
                >
                  Send right now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeSchedule({ ...schedule, mode: 'scheduled' });
                    setErrors({});
                  }}
                  aria-pressed={schedule.mode === 'scheduled'}
                  className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    schedule.mode === 'scheduled'
                      ? 'bg-white text-[#231F1D] shadow-xs'
                      : 'text-[#6E655E] hover:text-[#231F1D]'
                  }`}
                >
                  Schedule date &amp; time
                </button>
              </div>
            </div>

            {schedule.mode === 'scheduled' ? (
              <div className="space-y-5 pt-2 border-t border-[#231F1D]/8">
                {/* Quick Presets */}
                <div>
                  <span className="block text-xs font-medium text-[#6E655E] mb-2">
                    Quick presets
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => applyPreset(1, '09:00')}
                      className="px-3 py-1.5 rounded-lg border border-[#231F1D]/12 bg-[#FAF7F2] text-xs font-medium text-[#231F1D] hover:bg-[#EFE9DF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Tomorrow · 9:00 AM
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset(3, '12:00')}
                      className="px-3 py-1.5 rounded-lg border border-[#231F1D]/12 bg-[#FAF7F2] text-xs font-medium text-[#231F1D] hover:bg-[#EFE9DF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      In 3 days · 12:00 PM
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset(7, '08:00')}
                      className="px-3 py-1.5 rounded-lg border border-[#231F1D]/12 bg-[#FAF7F2] text-xs font-medium text-[#231F1D] hover:bg-[#EFE9DF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Next week · 8:00 AM
                    </button>
                  </div>
                </div>

                {/* Date & Time Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="delivery-date"
                      className="flex items-center gap-1.5 text-sm font-medium text-[#231F1D] mb-1.5"
                    >
                      <Calendar className="w-4 h-4 text-[#6E655E]" />
                      Delivery date
                    </label>
                    <input
                      id="delivery-date"
                      type="date"
                      value={schedule.scheduledDate}
                      onChange={(e) => {
                        onChangeSchedule({ ...schedule, scheduledDate: e.target.value });
                        if (errors.scheduledDate) setErrors((prev) => ({ ...prev, scheduledDate: '' }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#231F1D]/15 bg-[#FCFBF8] text-sm font-mono-tabular text-[#231F1D] focus:outline-none focus:border-[#231F1D]"
                      aria-invalid={Boolean(errors.scheduledDate)}
                    />
                    {errors.scheduledDate ? (
                      <p role="alert" className="mt-1 text-xs font-medium text-[#9E3B42]">
                        {errors.scheduledDate}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-time"
                      className="flex items-center gap-1.5 text-sm font-medium text-[#231F1D] mb-1.5"
                    >
                      <Clock className="w-4 h-4 text-[#6E655E]" />
                      Delivery time
                    </label>
                    <input
                      id="delivery-time"
                      type="time"
                      value={schedule.scheduledTime}
                      onChange={(e) => {
                        onChangeSchedule({ ...schedule, scheduledTime: e.target.value });
                        if (errors.scheduledTime) setErrors((prev) => ({ ...prev, scheduledTime: '' }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#231F1D]/15 bg-[#FCFBF8] text-sm font-mono-tabular text-[#231F1D] focus:outline-none focus:border-[#231F1D]"
                      aria-invalid={Boolean(errors.scheduledTime)}
                    />
                    {errors.scheduledTime ? (
                      <p role="alert" className="mt-1 text-xs font-medium text-[#9E3B42]">
                        {errors.scheduledTime}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Live Schedule Summary */}
                <div className="rounded-xl bg-[#FAF7F2] border border-[#231F1D]/8 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#6E655E]">Unlock time ({schedule.timezone})</span>
                    <span className="font-semibold text-[#231F1D]">
                      {previewIso ? formatDeliveryTimestamp(previewIso) : 'Select date and time'}
                    </span>
                  </div>
                  {previewCountdown && !previewCountdown.isUnlocked ? (
                    <p className="mt-1.5 text-xs font-mono-tabular text-[#4C6453]">
                      Sealed with countdown: {previewCountdown.days}d {previewCountdown.hours}h{' '}
                      {previewCountdown.minutes}m from now
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#FAF7F2] border border-[#231F1D]/8 p-4 text-sm text-[#4F4742]">
                Your gift link will unlock immediately so {note.recipientName} can unwrap the bouquet and read your note right away.
              </div>
            )}

            {/* Optional Recipient Email */}
            <div className="pt-2 border-t border-[#231F1D]/8">
              <label
                htmlFor="recipient-email"
                className="block text-sm font-medium text-[#231F1D] mb-1.5"
              >
                Recipient email <span className="text-[#6E655E] font-normal">(optional)</span>
              </label>
              <input
                id="recipient-email"
                type="email"
                value={schedule.recipientEmail}
                onChange={(e) => {
                  onChangeSchedule({ ...schedule, recipientEmail: e.target.value });
                  if (errors.recipientEmail) setErrors((prev) => ({ ...prev, recipientEmail: '' }));
                }}
                placeholder="name@example.com — or leave blank to copy the gift link"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#231F1D]/15 bg-[#FCFBF8] text-sm text-[#231F1D] placeholder:text-[#A39A91] focus:outline-none focus:border-[#231F1D]"
                aria-invalid={Boolean(errors.recipientEmail)}
              />
              {errors.recipientEmail ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[#9E3B42]">
                  {errors.recipientEmail}
                </p>
              ) : null}
            </div>
          </div>

          {submitError ? (
            <p role="alert" className="text-sm font-medium text-[#9E3B42]">
              {submitError}
            </p>
          ) : null}

          <div className="pt-2 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#231F1D]/15 bg-white text-sm font-medium text-[#231F1D] hover:bg-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#9E3B42] text-white text-sm font-semibold hover:bg-[#872F35] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              {isSubmitting
                ? 'Preparing Gift...'
                : schedule.mode === 'scheduled'
                  ? 'Schedule Gift Delivery'
                  : 'Create Gift Link'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
