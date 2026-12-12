import React from 'react';

/**
 * Reserved advertisement placeholder (owner request 2026-12-12).
 *
 * Renders an empty, labelled slot at a standard IAB size so the layout
 * reserves the exact space a future ad unit will occupy — when real ad
 * code is dropped in, there is no layout shift. The slot carries
 * data-ad-slot / data-ad-size attributes so the placeholder content can
 * be swapped for a network unit (e.g. AdSense) without touching layout.
 */

export type AdSlotSize = '728x90' | '300x250' | '336x280' | '300x600' | '320x50';

const DIMENSIONS: Record<AdSlotSize, { width: number; height: number }> = {
  '728x90': { width: 728, height: 90 },
  '300x250': { width: 300, height: 250 },
  '336x280': { width: 336, height: 280 },
  '300x600': { width: 300, height: 600 },
  '320x50': { width: 320, height: 50 },
};

interface AdSlotProps {
  size: AdSlotSize;
  /** Slot name shown in the placeholder, e.g. "Ad slot 1" */
  name: string;
  /** Where the slot sits, e.g. "Homepage header" */
  position: string;
  className?: string;
}

export default function AdSlot({ size, name, position, className = '' }: AdSlotProps) {
  const { width, height } = DIMENSIONS[size];
  const [w, h] = size.split('x');

  return (
    <div className={`flex w-full justify-center ${className}`}>
      <div
        role="complementary"
        aria-label="Advertisement"
        data-ad-slot={name}
        data-ad-size={size}
        className="relative overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50"
        style={{
          width: `min(${width}px, 100%)`,
          height: `${height}px`,
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(148,163,184,0.10) 0px, rgba(148,163,184,0.10) 12px, transparent 12px, transparent 24px)',
        }}
      >
        <span className="absolute left-3 top-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
          Advertisement
        </span>
        <div className="flex h-full flex-col items-center justify-center px-4 text-center">
          <span className="text-base font-bold text-slate-700 dark:text-slate-200">{name}</span>
          <span className="mt-0.5 text-sm text-slate-400 dark:text-slate-500">
            {position} ({w}×{h})
          </span>
        </div>
      </div>
    </div>
  );
}
