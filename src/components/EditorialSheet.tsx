import React, { useState, useEffect } from 'react';
import { X, Check, ArrowRight } from 'lucide-react';
import { submitContactMessage } from '../services/incantApi';
import { IncantSymbol } from './BrandMark';
import { InfoSheetTopic } from './Footer';

export type SheetState =
  | null
  | { type: 'auth'; mode: 'signin' | 'getstarted'; planName?: string }
  | { type: 'info'; topic: InfoSheetTopic };

interface EditorialSheetProps {
  sheet: SheetState;
  onClose: () => void;
  onLaunchWorkspace?: () => void;
}

const INFO_CONTENT: Record<
  InfoSheetTopic,
  { kicker: string; title: string; paragraphs: string[] }
> = {
  about: {
    kicker: 'About INCANT',
    title: 'The language behind the magic.',
    paragraphs: [
      'INCANT was created around a simple observation: artificial intelligence has made execution extraordinarily accessible, yet articulating intent with domain precision remains a quiet bottleneck for almost everyone.',
      'Rather than forcing humans to memorize prompt formulas, INCANT acts as a thoughtful translation layer — interpreting natural language, surfacing implicit requirements and constraints, and producing structured instructions ready for any AI system.',
    ],
  },
  privacy: {
    kicker: 'Privacy Principles',
    title: 'Your thoughts remain yours.',
    paragraphs: [
      'INCANT is designed with strict data minimization. In this interactive marketing preview, all intent translations execute locally in your browser without transmitting text to external servers.',
      'For full workspace accounts, user briefs are never used to train third-party foundation models and can be exported or permanently removed at any time.',
    ],
  },
  terms: {
    kicker: 'Terms of Use',
    title: 'Clear, plain-language commitments.',
    paragraphs: [
      'You retain complete ownership of every original thought and translated instruction created with INCANT. Generated specifications may be copied and used freely across any AI destination.',
      'Destination names such as ChatGPT, Claude, Gemini, Cursor, Lovable, Bolt, Replit and v0 are referenced solely to illustrate output formatting compatibility and remain trademarks of their respective owners.',
    ],
  },
  contact: {
    kicker: 'Contact & Channels',
    title: 'Reach the INCANT studio.',
    paragraphs: [
      'For studio partnerships, enterprise terminology libraries, editorial press inquiries, or early-access invitations, leave your email below.',
    ],
  },
};

export function EditorialSheet({
  sheet,
  onClose,
  onLaunchWorkspace,
}: EditorialSheetProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setEmail('');
    setMessage('');
    setNote('');
    setError('');
    setSubmitting(false);
    setSubmitted(false);
  }, [sheet]);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet, onClose]);

  if (!sheet) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (sheet.type === 'info' && sheet.topic === 'contact') {
      const trimmedMsg = message.trim();
      if (trimmedMsg.length < 5) {
        setError('Please include a short message (at least 5 characters).');
        return;
      }
      setError('');
      setSubmitting(true);
      try {
        await submitContactMessage({ email: trimmed, message: trimmedMsg });
        setSubmitted(true);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to send your message right now.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-obsidian/55 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg border border-obsidian/20 dark:border-parchment/20 bg-parchment dark:bg-obsidian text-obsidian dark:text-parchment p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-obsidian/12 dark:border-parchment/12">
          <div className="flex items-center gap-2.5">
            <IncantSymbol
              size={20}
              className="text-obsidian dark:text-parchment [--incant-mark-accent:#4E5E43] dark:[--incant-mark-accent:#A9B49A]"
            />
            <span className="font-mono text-xs text-ash-muted dark:text-ash-soft">
              {sheet.type === 'auth'
                ? sheet.mode === 'signin'
                  ? 'Member access'
                  : sheet.planName
                    ? `${sheet.planName} plan`
                    : 'Early access'
                : INFO_CONTENT[sheet.topic].kicker}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="w-9 h-9 inline-flex items-center justify-center text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {sheet.type === 'auth' ? (
          <div className="pt-6">
            <h3 className="font-display text-3xl text-obsidian dark:text-parchment">
              {sheet.mode === 'signin'
                ? 'Sign in to INCANT'
                : sheet.planName
                  ? `Request ${sheet.planName} access`
                  : 'Request early access'}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ash-muted dark:text-ash-soft">
              {sheet.mode === 'signin'
                ? 'This marketing preview runs locally without live authentication. Leave your email to receive an invitation when private workspace accounts open.'
                : 'Leave your email and we will notify you as workspace seats open. You can explore the interactive intent studio on this page immediately.'}
            </p>

            {submitted ? (
              <div className="mt-6 p-5 border border-sage-deep/35 dark:border-sage/35 bg-parchment-elevated dark:bg-obsidian-elevated space-y-3">
                <div className="flex items-center gap-2 text-sage-deep dark:text-sage font-mono text-xs">
                  <Check className="w-4 h-4" />
                  Recorded locally for preview
                </div>
                <p className="text-sm text-obsidian dark:text-parchment">
                  Thank you — <span className="font-mono">{email}</span> has
                  been validated. No external account or payment was created.
                </p>
                {onLaunchWorkspace && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLaunchWorkspace();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian hover:opacity-88 transition-opacity rounded-sm cursor-pointer"
                  >
                    <span>Open INCANT workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="incant-access-email"
                    className="block font-mono text-xs text-ash-muted dark:text-ash-soft mb-2"
                  >
                    Work or personal email
                  </label>
                  <input
                    id="incant-access-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="name@studio.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-parchment-elevated dark:bg-obsidian-elevated border border-obsidian/18 dark:border-parchment/18 focus:border-obsidian dark:focus:border-parchment rounded-sm"
                  />
                  {error && (
                    <p className="mt-1.5 font-mono text-xs text-gold-deep dark:text-gold">
                      {error}
                    </p>
                  )}
                </div>

                {sheet.mode !== 'signin' && (
                  <div>
                    <label
                      htmlFor="incant-access-note"
                      className="block font-mono text-xs text-ash-muted dark:text-ash-soft mb-2"
                    >
                      Primary discipline (optional)
                    </label>
                    <input
                      id="incant-access-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Design, Software Development, Strategy..."
                      className="w-full px-3.5 py-2.5 text-sm bg-parchment-elevated dark:bg-obsidian-elevated border border-obsidian/18 dark:border-parchment/18 focus:border-obsidian dark:focus:border-parchment rounded-sm"
                    />
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  {onLaunchWorkspace ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onLaunchWorkspace();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-sage-deep dark:text-sage hover:underline cursor-pointer"
                    >
                      <span>Open workspace directly</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span />
                  )}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 text-xs font-mono text-ash-muted dark:text-ash-soft hover:text-obsidian dark:hover:text-parchment cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian hover:opacity-88 transition-opacity rounded-sm cursor-pointer"
                    >
                      {sheet.mode === 'signin'
                        ? 'Continue'
                        : 'Request invitation'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="pt-6 space-y-4">
            <h3 className="font-display text-3xl text-obsidian dark:text-parchment">
              {INFO_CONTENT[sheet.topic].title}
            </h3>
            {INFO_CONTENT[sheet.topic].paragraphs.map((p) => (
              <p
                key={p}
                className="text-sm leading-[1.7] text-obsidian/85 dark:text-parchment/85"
              >
                {p}
              </p>
            ))}

            {sheet.topic === 'contact' && !submitted && (
              <form
                onSubmit={handleSubmit}
                className="pt-4 mt-4 border-t border-obsidian/12 dark:border-parchment/12 space-y-3"
                noValidate
              >
                <div>
                  <label
                    htmlFor="incant-contact-email"
                    className="block font-mono text-xs text-ash-muted dark:text-ash-soft mb-1.5"
                  >
                    Your email
                  </label>
                  <input
                    id="incant-contact-email"
                    type="email"
                    value={email}
                    disabled={submitting}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@organization.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-parchment-elevated dark:bg-obsidian-elevated border border-obsidian/18 dark:border-parchment/18 rounded-sm disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="incant-contact-message"
                    className="block font-mono text-xs text-ash-muted dark:text-ash-soft mb-1.5"
                  >
                    Your message
                  </label>
                  <textarea
                    id="incant-contact-message"
                    rows={3}
                    value={message}
                    disabled={submitting}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Share feedback, questions, or partnership inquiries..."
                    className="w-full px-3.5 py-2.5 text-sm bg-parchment-elevated dark:bg-obsidian-elevated border border-obsidian/18 dark:border-parchment/18 rounded-sm disabled:opacity-60"
                  />
                </div>

                {error && (
                  <p className="font-mono text-xs text-gold-deep dark:text-gold">
                    {error}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2.5 text-sm font-medium bg-obsidian text-parchment dark:bg-parchment dark:text-obsidian rounded-sm cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Send message'}
                  </button>
                </div>
              </form>
            )}

            {sheet.topic === 'contact' && submitted && (
              <div className="pt-4 mt-4 border-t border-obsidian/12 dark:border-parchment/12 flex items-center gap-2 font-mono text-xs text-sage-deep dark:text-sage">
                <Check className="w-4 h-4" />
                Message sent — thank you. We’ll reply to {email}.
              </div>
            )}

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-mono border border-obsidian/18 dark:border-parchment/18 text-obsidian dark:text-parchment rounded-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
