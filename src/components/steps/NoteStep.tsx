import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MAX_NOTE_LENGTH, NOTE_PROMPTS } from '../../data/catalog';
import type { BouquetNote, BouquetStem, GreeneryId, WrapId } from '../../types/bouquet';
import { validateNote } from '../../utils/bouquetLogic';
import { BouquetStage } from '../botanical/BouquetStage';

interface NoteStepProps {
  stems: BouquetStem[];
  greenery: GreeneryId;
  wrap: WrapId;
  shuffleSeed: number;
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade';
  note: BouquetNote;
  onChangeNote: (next: BouquetNote) => void;
  onBack: () => void;
  onNext: () => void;
}

export const NoteStep: React.FC<NoteStepProps> = ({
  stems,
  greenery,
  wrap,
  shuffleSeed,
  arrangementStyle,
  note,
  onChangeNote,
  onBack,
  onNext,
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateNote(note);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    onNext();
  };

  return (
    <section aria-labelledby="note-heading" className="w-full max-w-5xl mx-auto">
      <div className="text-center max-w-xl mx-auto mb-8">
        <p className="text-xs font-medium tracking-wide text-[#6E655E] mb-2">
          Step 3 of 4 · Personal Message
        </p>
        <h1
          id="note-heading"
          className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#231F1D] text-balance"
        >
          Tuck in a note
        </h1>
        <p className="mt-2.5 text-sm text-[#6E655E]">
          Your note is sealed on linen stationery beside the bouquet until delivery opens.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Bouquet Preview */}
        <div className="lg:col-span-5 bg-[#F4EFE6] border border-[#231F1D]/8 rounded-2xl p-6 flex flex-col items-center">
          <BouquetStage
            stems={stems}
            greenery={greenery}
            wrap={wrap}
            shuffleSeed={shuffleSeed}
            arrangementStyle={arrangementStyle}
            compact
          />
          <p className="mt-3 text-xs text-[#6E655E]">
            {stems.length} hand-picked stems · ready for your card
          </p>
        </div>

        {/* Right: Stationery Note Editor */}
        <form onSubmit={handleContinue} className="lg:col-span-7 space-y-5" noValidate>
          <div className="bg-[#FDFBF7] border border-[#231F1D]/15 rounded-2xl p-6 sm:p-8 shadow-[0_8px_24px_rgba(35,31,29,0.05)]">
            {/* Recipient */}
            <div className="flex items-baseline gap-2 border-b border-[#231F1D]/10 pb-3">
              <label
                htmlFor="recipient-name"
                className="font-note text-2xl text-[#6E655E] shrink-0"
              >
                Dear
              </label>
              <input
                id="recipient-name"
                type="text"
                value={note.recipientName}
                onChange={(e) => {
                  onChangeNote({ ...note, recipientName: e.target.value });
                  if (errors.recipientName) setErrors((prev) => ({ ...prev, recipientName: '' }));
                }}
                placeholder="their name"
                maxLength={60}
                className="w-full bg-transparent font-note text-2xl text-[#231F1D] placeholder:text-[#B1A79E] focus:outline-none"
                aria-invalid={Boolean(errors.recipientName)}
              />
            </div>
            {errors.recipientName ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#9E3B42]">
                {errors.recipientName}
              </p>
            ) : null}

            {/* Message Body */}
            <div className="mt-5">
              <label htmlFor="bouquet-message" className="sr-only">
                Personal note message
              </label>
              <textarea
                id="bouquet-message"
                rows={5}
                value={note.message}
                maxLength={MAX_NOTE_LENGTH}
                onChange={(e) => {
                  onChangeNote({ ...note, message: e.target.value });
                  if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                }}
                placeholder="Write something warm to open alongside their flowers..."
                className="w-full resize-none bg-transparent font-note text-xl sm:text-2xl leading-relaxed text-[#231F1D] placeholder:text-[#B1A79E] focus:outline-none"
                aria-invalid={Boolean(errors.message)}
              />
              <div className="mt-2 flex items-center justify-between text-xs text-[#6E655E]">
                <span className="font-mono-tabular">
                  {note.message.length}/{MAX_NOTE_LENGTH}
                </span>
                {errors.message ? (
                  <span role="alert" className="font-medium text-[#9E3B42]">
                    {errors.message}
                  </span>
                ) : (
                  <span>Printed on cream cotton card</span>
                )}
              </div>
            </div>

            {/* Sender Signature */}
            <div className="mt-6 pt-4 border-t border-[#231F1D]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-[#6E655E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={note.isAnonymous}
                  onChange={(e) => {
                    onChangeNote({
                      ...note,
                      isAnonymous: e.target.checked,
                    });
                    if (errors.senderName) setErrors((prev) => ({ ...prev, senderName: '' }));
                  }}
                  className="rounded border-[#231F1D]/30 accent-[#231F1D] w-4 h-4"
                />
                Keep sender secret (anonymous)
              </label>

              {!note.isAnonymous ? (
                <div className="flex items-baseline gap-2 sm:justify-end flex-1">
                  <label htmlFor="sender-name" className="font-note text-xl text-[#6E655E] shrink-0">
                    From,
                  </label>
                  <input
                    id="sender-name"
                    type="text"
                    value={note.senderName}
                    onChange={(e) => {
                      onChangeNote({ ...note, senderName: e.target.value });
                      if (errors.senderName) setErrors((prev) => ({ ...prev, senderName: '' }));
                    }}
                    placeholder="your name"
                    maxLength={60}
                    className="w-full sm:max-w-[200px] bg-transparent border-b border-[#231F1D]/15 pb-0.5 font-note text-xl text-[#231F1D] placeholder:text-[#B1A79E] focus:outline-none focus:border-[#231F1D]"
                    aria-invalid={Boolean(errors.senderName)}
                  />
                </div>
              ) : (
                <span className="font-note text-xl text-[#6E655E]">
                  From, someone who cares
                </span>
              )}
            </div>
            {errors.senderName ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#9E3B42] text-right">
                {errors.senderName}
              </p>
            ) : null}
          </div>

          {/* Gentle Inspiration Prompts */}
          <div>
            <p className="text-xs font-medium text-[#6E655E] mb-2">Need a starting line?</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {NOTE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    onChangeNote({ ...note, message: prompt });
                    setErrors((prev) => ({ ...prev, message: '' }));
                  }}
                  className="text-left px-3 py-2 rounded-lg border border-[#231F1D]/10 bg-[#FCFBF8] hover:bg-white hover:border-[#231F1D]/25 text-xs text-[#4F4742] transition-colors cursor-pointer line-clamp-2"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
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
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#231F1D] text-[#FAF7F2] text-sm font-semibold hover:bg-[#3A332F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Next: Schedule Delivery
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
