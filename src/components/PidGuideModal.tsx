import React from 'react';
import { X } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface PidGuideModalProps {
  open: boolean;
  t: Translations;
  onClose: () => void;
}

export const PidGuideModal: React.FC<PidGuideModalProps> = ({
  open,
  t,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pid-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-[#2A2A32] bg-[#111114] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#24242B] pb-3">
          <h2
            id="pid-guide-title"
            className="text-lg font-semibold text-zinc-50"
          >
            {t.guideTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.guideClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-[#1D1D24] hover:text-zinc-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-zinc-300">
          <div className="rounded-lg border border-[#24242B] bg-[#0B0B0E] p-4">
            <div className="text-xs font-medium text-zinc-400">
              {t.guideEquationLabel}
            </div>
            <div className="mt-1.5 font-mono text-sm font-semibold text-[#14F1D9]">
              u(t) = Kp · e(t) + Ki · Σ e(t)Δt + Kd · (e(t) - e(t-1)) / Δt
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              {t.guideIntro}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#24242B] bg-[#0B0B0E] p-3">
              <div className="font-mono text-xs font-semibold text-[#14F1D9]">
                Kp
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {t.guideKpDesc}
              </p>
            </div>
            <div className="rounded-lg border border-[#24242B] bg-[#0B0B0E] p-3">
              <div className="font-mono text-xs font-semibold text-emerald-400">
                Ki
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {t.guideKiDesc}
              </p>
            </div>
            <div className="rounded-lg border border-[#24242B] bg-[#0B0B0E] p-3">
              <div className="font-mono text-xs font-semibold text-amber-400">
                Kd
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {t.guideKdDesc}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#24242B] bg-[#0B0B0E] p-3.5">
              <h3 className="text-xs font-semibold text-zinc-50">
                {t.guideLidarTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {t.guideLidarDesc}
              </p>
            </div>
            <div className="rounded-lg border border-[#24242B] bg-[#0B0B0E] p-3.5">
              <h3 className="text-xs font-semibold text-zinc-50">
                {t.guideMotorTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                {t.guideMotorDesc}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#14F1D9] px-4 py-2 text-xs font-semibold text-[#070709] hover:bg-[#4FF8E5]"
          >
            {t.guideClose}
          </button>
        </div>
      </div>
    </div>
  );
};
