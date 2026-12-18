import React, { useState } from 'react';
import { PRICING_TIERS } from '../data/incantData';

interface PricingSectionProps {
  onSelectPlan: (planName: string) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const [billing, setBilling] = useState<'annual' | 'monthly'>('annual');

  return (
    <section
      id="pricing"
      className="py-20 sm:py-28 lg:py-32 border-b border-obsidian/10 dark:border-parchment/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-[0.06em] text-ash-muted dark:text-ash-soft mb-4">
              Pricing
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.9vw,3.4rem)] leading-[1.14] tracking-[0.01em] text-obsidian dark:text-parchment">
              Clear terms, scaled to how you think and work.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex self-start lg:self-auto border border-obsidian/16 dark:border-parchment/16 rounded-sm p-0.5 bg-parchment-elevated dark:bg-obsidian-elevated"
          >
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`px-3.5 py-2 text-xs font-mono transition-colors rounded-sm cursor-pointer whitespace-nowrap ${
                billing === 'annual'
                  ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                  : 'text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment'
              }`}
            >
              Annual · Save 20%
            </button>
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-3.5 py-2 text-xs font-mono transition-colors rounded-sm cursor-pointer whitespace-nowrap ${
                billing === 'monthly'
                  ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian font-medium'
                  : 'text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 border-t border-l border-obsidian/14 dark:border-parchment/14">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`p-7 sm:p-9 border-r border-b border-obsidian/14 dark:border-parchment/14 flex flex-col justify-between ${
                tier.highlighted
                  ? 'bg-parchment-elevated dark:bg-obsidian-elevated'
                  : 'bg-parchment dark:bg-obsidian'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <h3 className="font-display text-3xl text-obsidian dark:text-parchment">
                    {tier.name}
                  </h3>
                  {tier.highlighted && (
                    <span className="font-mono text-[11px] text-sage-deep dark:text-sage">
                      Most chosen
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-ash-muted dark:text-ash-soft min-h-[44px]">
                  {tier.tagline}
                </p>

                <div className="mt-7 pb-7 border-b border-obsidian/10 dark:border-parchment/10 flex items-baseline gap-2.5">
                  <span className="font-display text-5xl tabular-nums text-obsidian dark:text-parchment">
                    {billing === 'annual' ? tier.annualPrice : tier.monthlyPrice}
                  </span>
                  <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
                    {tier.unit}
                  </span>
                </div>

                <ul className="mt-7 space-y-3 text-sm text-obsidian/88 dark:text-parchment/88">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs text-sage-deep dark:text-sage mt-0.5"
                      >
                        —
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10 pt-4">
                <button
                  type="button"
                  onClick={() => onSelectPlan(tier.name)}
                  className={`w-full py-3 px-4 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                    tier.highlighted
                      ? 'bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian hover:opacity-88'
                      : 'border border-obsidian/22 dark:border-parchment/22 text-obsidian dark:text-parchment hover:border-obsidian/55 dark:hover:border-parchment/55'
                  }`}
                >
                  {tier.ctaLabel}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
