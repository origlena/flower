import React, { useCallback, useEffect, useState } from 'react';
import { FlowerGuideView } from './components/FlowerGuideView';
import { ScheduledGiftsView } from './components/ScheduledGiftsView';
import { GiftRevealView } from './components/reveal/GiftRevealView';
import { ArrangeStep } from './components/steps/ArrangeStep';
import { ConfirmedStep } from './components/steps/ConfirmedStep';
import { FlowerPickerStep } from './components/steps/FlowerPickerStep';
import { NoteStep } from './components/steps/NoteStep';
import { ScheduleStep } from './components/steps/ScheduleStep';
import type {
  BouquetGift,
  BouquetNote,
  BouquetStem,
  BuilderStep,
  DeliverySchedule,
  FlowerId,
  GreeneryId,
  WrapId,
} from './types/bouquet';
import {
  addFlowerStem,
  canProceedFromFlowers,
  combineDateAndTimeToIso,
  getDefaultFutureSchedule,
  removeFlowerStemByUid,
} from './utils/bouquetLogic';

type AppMode = 'builder' | 'scheduled' | 'guide' | 'reveal';

function getLocalTimezoneLabel(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  } catch {
    return 'Local Time';
  }
}

function createInitialSchedule(): DeliverySchedule {
  const defaults = getDefaultFutureSchedule();
  return {
    mode: 'scheduled',
    scheduledDate: defaults.scheduledDate,
    scheduledTime: defaults.scheduledTime,
    recipientEmail: '',
    timezone: getLocalTimezoneLabel(),
  };
}

const STEP_LABELS: Array<{ id: BuilderStep; num: string; label: string }> = [
  { id: 'flowers', num: '01', label: 'Flowers' },
  { id: 'arrange', num: '02', label: 'Arrange' },
  { id: 'note', num: '03', label: 'Note' },
  { id: 'schedule', num: '04', label: 'Schedule' },
];

export default function App() {
  const [mode, setMode] = useState<AppMode>('builder');
  const [step, setStep] = useState<BuilderStep>('flowers');

  // Bouquet Builder State
  const [stems, setStems] = useState<BouquetStem[]>([]);
  const [greenery, setGreenery] = useState<GreeneryId>('classic');
  const [wrap, setWrap] = useState<WrapId>('kraft');
  const [shuffleSeed, setShuffleSeed] = useState<number>(101);
  const [arrangementStyle, setArrangementStyle] = useState<
    'classic-dome' | 'wild-garden' | 'cascade'
  >('classic-dome');
  const [note, setNote] = useState<BouquetNote>({
    recipientName: '',
    message: '',
    senderName: '',
    isAnonymous: false,
  });
  const [schedule, setSchedule] = useState<DeliverySchedule>(() => createInitialSchedule());

  // Persistence & Reveal State
  const [bouquets, setBouquets] = useState<BouquetGift[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBouquet, setConfirmedBouquet] = useState<BouquetGift | null>(null);
  const [activeReveal, setActiveReveal] = useState<BouquetGift | null>(null);
  const [allowSenderPreview, setAllowSenderPreview] = useState<boolean>(true);
  const [revealError, setRevealError] = useState<string | null>(null);

  const fetchBouquets = useCallback(async () => {
    try {
      setLoadingList(true);
      const res = await fetch('/api/bouquets');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.bouquets)) {
          setBouquets(data.bouquets);
        }
      }
    } catch (err) {
      console.error('Failed to load scheduled bouquets:', err);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchBouquets();
  }, [fetchBouquets]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [mode, step]);

  // Check URL ?gift=<id> on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const giftId = params.get('gift');
    if (!giftId) return;

    const loadGift = async () => {
      try {
        const res = await fetch(`/api/bouquets/${encodeURIComponent(giftId)}`);
        if (!res.ok) {
          setRevealError('We could not find that bouquet link. It may have been removed.');
          setMode('reveal');
          return;
        }
        const data = await res.json();
        if (data.bouquet) {
          setActiveReveal(data.bouquet);
          setAllowSenderPreview(true);
          setMode('reveal');
        }
      } catch {
        setRevealError('Unable to load this bouquet right now.');
        setMode('reveal');
      }
    };
    loadGift();
  }, []);

  const clearGiftUrlParam = () => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('gift')) {
      url.searchParams.delete('gift');
      window.history.replaceState({}, '', url.pathname + url.search);
    }
  };

  const resetBuilder = (initialFlower?: FlowerId) => {
    clearGiftUrlParam();
    setStems(
      initialFlower
        ? [{ uid: `stem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, flowerId: initialFlower }]
        : []
    );
    setGreenery('classic');
    setWrap('kraft');
    setShuffleSeed(Math.floor(Math.random() * 9000) + 100);
    setArrangementStyle('classic-dome');
    setNote({
      recipientName: '',
      message: '',
      senderName: '',
      isAnonymous: false,
    });
    setSchedule(createInitialSchedule());
    setConfirmedBouquet(null);
    setSubmitError(null);
    setStep('flowers');
    setMode('builder');
  };

  const handleAddFlower = (flowerId: FlowerId) => {
    const uid = `stem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setStems((prev) => addFlowerStem(prev, flowerId, uid));
  };

  const handleRemoveStem = (uid: string) => {
    setStems((prev) => removeFlowerStemByUid(prev, uid));
  };

  const handleSubmitGift = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const scheduledAtIso =
        schedule.mode === 'scheduled'
          ? combineDateAndTimeToIso(schedule.scheduledDate, schedule.scheduledTime) ??
            new Date().toISOString()
          : new Date().toISOString();

      const res = await fetch('/api/bouquets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stems,
          greenery,
          wrap,
          shuffleSeed,
          arrangementStyle,
          note,
          delivery: schedule,
          scheduledAtIso,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not save your bouquet gift.');
        return;
      }

      const saved: BouquetGift = data.bouquet;
      setConfirmedBouquet(saved);
      setBouquets((prev) => [saved, ...prev]);
      setStep('confirmed');
    } catch {
      setSubmitError('Network error while saving your bouquet. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenReveal = (bouquet: BouquetGift) => {
    setRevealError(null);
    setActiveReveal(bouquet);
    setAllowSenderPreview(true);
    setMode('reveal');
    const url = new URL(window.location.href);
    url.searchParams.set('gift', bouquet.id);
    window.history.pushState({}, '', url.pathname + url.search);
  };

  const handleDeleteBouquet = async (id: string) => {
    const res = await fetch(`/api/bouquets/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setBouquets((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const handleRescheduleBouquet = async (
    id: string,
    payload: {
      mode: 'now' | 'scheduled';
      scheduledDate: string;
      scheduledTime: string;
      scheduledAtIso: string;
    }
  ) => {
    const res = await fetch(`/api/bouquets/${encodeURIComponent(id)}/schedule`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.bouquet) {
        setBouquets((prev) => prev.map((b) => (b.id === id ? data.bouquet : b)));
      }
    }
  };

  const stepIndex = STEP_LABELS.findIndex((s) => s.id === step);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#231F1D]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-50 bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#231F1D]/10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              clearGiftUrlParam();
              setMode('builder');
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#231F1D] whitespace-nowrap shrink-0"
          >
            PetalPost
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav aria-label="Primary navigation" className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                clearGiftUrlParam();
                setMode('builder');
              }}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                mode === 'builder'
                  ? 'text-[#231F1D] border-b border-[#231F1D]'
                  : 'text-[#6E655E] hover:text-[#231F1D]'
              }`}
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => {
                clearGiftUrlParam();
                setMode('scheduled');
              }}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                mode === 'scheduled'
                  ? 'text-[#231F1D] border-b border-[#231F1D]'
                  : 'text-[#6E655E] hover:text-[#231F1D]'
              }`}
            >
              Scheduled ({bouquets.length})
            </button>
            <button
              type="button"
              onClick={() => {
                clearGiftUrlParam();
                setMode('guide');
              }}
              className={`hidden sm:inline-block transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                mode === 'guide'
                  ? 'text-[#231F1D] border-b border-[#231F1D]'
                  : 'text-[#6E655E] hover:text-[#231F1D]'
              }`}
            >
              Flower Guide
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => resetBuilder()}
              className="px-3 sm:px-4 py-2 rounded-lg bg-[#231F1D] text-[#FAF7F2] text-xs font-semibold hover:bg-[#3A332F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Bouquet
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {mode === 'builder' && (
          <>
            {/* Editorial Step Indicator (visible during the 4 crafting steps) */}
            {step !== 'confirmed' && (
              <nav
                aria-label="Bouquet crafting progress"
                className="max-w-2xl mx-auto mb-5 flex items-center justify-center gap-4 sm:gap-8 border-b border-[#231F1D]/8 pb-3 overflow-x-auto"
              >
                {STEP_LABELS.map((item, idx) => {
                  const isCurrent = item.id === step;
                  const canJump =
                    idx < stepIndex || (idx === 1 && canProceedFromFlowers(stems));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!canJump && !isCurrent}
                      onClick={() => {
                        if (canJump) setStep(item.id);
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors ${
                        isCurrent
                          ? 'font-semibold text-[#231F1D]'
                          : canJump
                            ? 'text-[#6E655E] hover:text-[#231F1D] cursor-pointer'
                            : 'text-[#B5ACA3] cursor-default'
                      }`}
                    >
                      <span className="font-mono-tabular text-[11px]">{item.num}.</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {step === 'flowers' && (
              <FlowerPickerStep
                stems={stems}
                greenery={greenery}
                wrap={wrap}
                shuffleSeed={shuffleSeed}
                arrangementStyle={arrangementStyle}
                onAddFlower={handleAddFlower}
                onRemoveStem={handleRemoveStem}
                onClearAll={() => setStems([])}
                onNext={() => setStep('arrange')}
              />
            )}

            {step === 'arrange' && (
              <ArrangeStep
                stems={stems}
                greenery={greenery}
                wrap={wrap}
                shuffleSeed={shuffleSeed}
                arrangementStyle={arrangementStyle}
                onChangeGreenery={setGreenery}
                onChangeWrap={setWrap}
                onChangeStyle={setArrangementStyle}
                onShuffle={() => setShuffleSeed((s) => s + 17)}
                onBack={() => setStep('flowers')}
                onNext={() => setStep('note')}
              />
            )}

            {step === 'note' && (
              <NoteStep
                stems={stems}
                greenery={greenery}
                wrap={wrap}
                shuffleSeed={shuffleSeed}
                arrangementStyle={arrangementStyle}
                note={note}
                onChangeNote={setNote}
                onBack={() => setStep('arrange')}
                onNext={() => setStep('schedule')}
              />
            )}

            {step === 'schedule' && (
              <ScheduleStep
                stems={stems}
                greenery={greenery}
                wrap={wrap}
                shuffleSeed={shuffleSeed}
                arrangementStyle={arrangementStyle}
                note={note}
                schedule={schedule}
                isSubmitting={isSubmitting}
                submitError={submitError}
                onChangeSchedule={setSchedule}
                onBack={() => setStep('note')}
                onSubmit={handleSubmitGift}
              />
            )}

            {step === 'confirmed' && confirmedBouquet && (
              <ConfirmedStep
                bouquet={confirmedBouquet}
                onPreviewReveal={handleOpenReveal}
                onCreateAnother={() => resetBuilder()}
                onViewScheduled={() => {
                  clearGiftUrlParam();
                  setMode('scheduled');
                }}
              />
            )}
          </>
        )}

        {mode === 'scheduled' && (
          <ScheduledGiftsView
            bouquets={bouquets}
            loading={loadingList}
            onOpenReveal={handleOpenReveal}
            onCreateNew={() => resetBuilder()}
            onDeleteBouquet={handleDeleteBouquet}
            onRescheduleBouquet={handleRescheduleBouquet}
          />
        )}

        {mode === 'guide' && (
          <FlowerGuideView onStartWithFlower={(flowerId) => resetBuilder(flowerId)} />
        )}

        {mode === 'reveal' && (
          <>
            {revealError ? (
              <div className="max-w-lg mx-auto bg-white border border-[#231F1D]/10 rounded-2xl p-10 text-center">
                <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
                  Bouquet not found
                </h1>
                <p className="mt-2 text-sm text-[#6E655E]">{revealError}</p>
                <button
                  type="button"
                  onClick={() => resetBuilder()}
                  className="mt-6 px-5 py-2.5 rounded-xl bg-[#231F1D] text-white text-sm font-semibold hover:bg-[#3A332F] cursor-pointer"
                >
                  Craft a New Bouquet
                </button>
              </div>
            ) : activeReveal ? (
              <GiftRevealView
                bouquet={activeReveal}
                allowSenderPreview={allowSenderPreview}
                onBackToStudio={() => {
                  clearGiftUrlParam();
                  setMode('scheduled');
                }}
                onCreateOwn={() => resetBuilder()}
              />
            ) : (
              <div className="max-w-lg mx-auto py-16 text-center text-sm text-[#6E655E]">
                Unwrapping your bouquet...
              </div>
            )}
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#231F1D]/8 py-6 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6E655E]">
          <span>PetalPost · Digital Botanical Gift Studio</span>
          <span>Hand-arranged bouquets &amp; scheduled note deliveries</span>
        </div>
      </footer>
    </div>
  );
}
