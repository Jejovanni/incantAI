import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronRight } from 'lucide-react';
import type {
  AIDestination,
  ClarificationPlan,
  ClarificationQuestion,
  TranslationDepth,
} from '../../types/incant';

interface ClarificationFlowProps {
  originalRequest: string;
  plan: ClarificationPlan;
  depth: TranslationDepth;
  destination: AIDestination;
  onChangeDepth: (depth: TranslationDepth) => void;
  onBackToComposer: () => void;
  onComplete: (payload: {
    answers: { question: string; answer: string }[];
    reviewedObjective: string;
    depth: TranslationDepth;
  }) => void;
}

export function ClarificationFlow({
  originalRequest,
  plan,
  depth,
  destination,
  onChangeDepth,
  onBackToComposer,
  onComplete,
}: ClarificationFlowProps) {
  const [questions, setQuestions] = useState<ClarificationQuestion[]>(plan.questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [step, setStep] = useState<'questions' | 'review'>('questions');
  const [reviewedObjective, setReviewedObjective] = useState(plan.interpretedObjective);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;

  const updateCurrentQuestion = (patch: Partial<ClarificationQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === currentIndex ? { ...q, ...patch } : q))
    );
  };

  const getAnswerText = (q: ClarificationQuestion): string => {
    if (q.skipped) return '';
    if (q.customAnswer && q.customAnswer.trim()) return q.customAnswer.trim();
    return q.selectedOption || '';
  };

  const answeredCount = questions.filter((q) => Boolean(getAnswerText(q))).length;

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setStep('review');
    }
  };

  const handleSkip = () => {
    updateCurrentQuestion({
      selectedOption: undefined,
      customAnswer: '',
      skipped: true,
    });
    handleNext();
  };

  const handleSubmitFinal = () => {
    const confirmedAnswers = questions
      .map((q) => ({ question: q.question, answer: getAnswerText(q) }))
      .filter((item) => Boolean(item.answer));

    onComplete({
      answers: confirmedAnswers,
      reviewedObjective: reviewedObjective.trim() || plan.interpretedObjective,
      depth,
    });
  };

  return (
    <div className="max-w-[760px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-20">
      {/* Top breadcrumb / back control */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={onBackToComposer}
          className="flex items-center gap-1.5 text-[13px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Edit request</span>
        </button>

        <div className="text-[12px] font-mono text-[var(--text-muted)] tabular-nums">
          Deep mode · {destination}
        </div>
      </div>

      {/* Initial interpretation banner */}
      <section className="pb-6 mb-8 border-b border-[var(--border-hairline)]">
        <div className="text-[12px] text-[var(--accent-iris-ink)] font-medium mb-2">
          Initial interpretation · {plan.primaryDiscipline}
          {plan.secondaryDisciplines.length > 0 && (
            <span className="text-[var(--text-muted)] font-normal">
              {' '}
              / {plan.secondaryDisciplines.join(', ')}
            </span>
          )}
        </div>
        <h1 className="font-editorial text-[30px] sm:text-[36px] leading-[1.15] text-[var(--text-primary)]">
          {plan.interpretedObjective}
        </h1>
        <p className="mt-2.5 text-[13.5px] text-[var(--text-muted)]">
          {plan.missingContextSummary}
        </p>
      </section>

      {step === 'questions' && currentQuestion ? (
        <div>
          {/* Progress header & revisit navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2">
              {questions.map((q, idx) => {
                const answered = Boolean(getAnswerText(q));
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Question ${idx + 1}`}
                    className={`h-8 px-2.5 rounded-md text-[12px] font-mono tabular-nums transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817]'
                        : answered
                        ? 'bg-[#A9B49A]/20 text-[var(--text-primary)]'
                        : 'bg-[var(--surface-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)]'
                    }`}
                  >
                    <span>0{idx + 1}</span>
                    {answered && !isActive && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
            <span className="text-[12.5px] text-[var(--text-muted)] tabular-nums">
              Question {currentIndex + 1} of {totalQuestions}
            </span>
          </div>

          {/* Question card */}
          <div className="p-6 sm:p-7 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12px] text-[var(--text-muted)]">
                {currentQuestion.optional ? 'Optional detail' : 'Key requirement'}
              </span>
            </div>

            <h2 className="text-[19px] sm:text-[21px] font-medium leading-snug text-[var(--text-primary)]">
              {currentQuestion.question}
            </h2>
            <p className="mt-2 text-[13.5px] text-[var(--text-secondary)]">
              {currentQuestion.rationale}
            </p>

            {/* Predefined choices */}
            <div className="mt-6 space-y-2.5">
              {currentQuestion.options.map((option) => {
                const isSelected =
                  !currentQuestion.customAnswer?.trim() &&
                  currentQuestion.selectedOption === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() =>
                      updateCurrentQuestion({
                        selectedOption: option,
                        customAnswer: '',
                        skipped: false,
                      })
                    }
                    className={`w-full text-left px-4 py-3.5 rounded-lg border text-[14.5px] transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[#A9B49A] bg-[#A9B49A]/15 text-[var(--text-primary)] font-medium'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-primary)]/50 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{option}</span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'border-[#A9B49A] bg-[#A9B49A] text-[#171817]'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom answer input */}
            <div className="mt-5">
              <label
                htmlFor={`custom-answer-${currentQuestion.id}`}
                className="block text-[12.5px] text-[var(--text-muted)] mb-1.5"
              >
                Or write your own answer
              </label>
              <input
                id={`custom-answer-${currentQuestion.id}`}
                type="text"
                value={currentQuestion.customAnswer || ''}
                onChange={(e) =>
                  updateCurrentQuestion({
                    customAnswer: e.target.value,
                    selectedOption: undefined,
                    skipped: false,
                  })
                }
                placeholder="Explain in your own words..."
                className="w-full h-11 px-3.5 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)]"
              />
            </div>

            {/* Question navigation */}
            <div className="mt-7 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {currentIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => i - 1)}
                    className="h-9 px-3 rounded-lg text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                  >
                    Previous
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSkip}
                  className="h-9 px-3 rounded-lg text-[13px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Skip for now
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentIndex === totalQuestions - 1 && (
                  <button
                    type="button"
                    onClick={() => setStep('review')}
                    className="h-10 px-3 rounded-lg text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Adjust objective or depth
                  </button>
                )}
                <button
                  type="button"
                  onClick={
                    currentIndex < totalQuestions - 1
                      ? handleNext
                      : handleSubmitFinal
                  }
                  className="h-10 px-4 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {currentIndex < totalQuestions - 1
                      ? 'Next question'
                      : 'Generate instruction'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Review interpreted objective before generating final instruction */
        <div className="space-y-6">
          <div className="p-6 sm:p-7 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)]">
            <div className="flex items-center justify-between gap-3 mb-2">
              <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                Review interpreted objective
              </h2>
              <button
                type="button"
                onClick={() => setStep('questions')}
                className="text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Revisit questions
              </button>
            </div>
            <p className="text-[13.5px] text-[var(--text-secondary)] mb-4">
              Confirm or adjust how INCANT has framed your objective before generating the final instruction.
            </p>

            <textarea
              value={reviewedObjective}
              onChange={(e) => setReviewedObjective(e.target.value)}
              rows={3}
              aria-label="Interpreted objective"
              className="w-full rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)] px-4 py-3 text-[15px] leading-relaxed text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
            />

            {/* Confirmed user requirements vs unconfirmed */}
            <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-[12.5px] font-medium text-[var(--text-primary)] mb-2.5">
                  Confirmed requirements ({plan.extractedRequirements.length + answeredCount})
                </h3>
                <ul className="space-y-2 text-[13px] text-[var(--text-secondary)]">
                  {plan.extractedRequirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--accent-sage-ink)] mt-1 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                  {questions.map((q) => {
                    const ans = getAnswerText(q);
                    if (!ans) return null;
                    return (
                      <li key={q.id} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[var(--accent-sage-ink)] mt-1 shrink-0" />
                        <span>{ans}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="text-[12.5px] font-medium text-[var(--text-primary)] mb-2.5">
                  Translation depth
                </h3>
                <p className="text-[12.5px] text-[var(--text-muted)] mb-3">
                  INCANT recommends{' '}
                  <span className="text-[var(--text-primary)] font-medium">
                    {plan.recommendedDepth}
                  </span>
                  : {plan.depthRationale}
                </p>
                <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[var(--surface-primary)] border border-[var(--border-hairline)]">
                  {(['standard', 'detailed', 'expert'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onChangeDepth(level)}
                      className={`flex-1 py-1.5 rounded-md text-[12.5px] capitalize transition-colors cursor-pointer ${
                        depth === level
                          ? 'bg-[#A9B49A]/25 text-[var(--text-primary)] font-medium'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>

                {questions.some((q) => !getAnswerText(q)) && (
                  <p className="mt-4 text-[12px] text-[var(--accent-gold-ink)]">
                    Skipped questions will be surfaced transparently as reviewable assumptions—never silently assumed.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
              <div className="text-[12.5px] text-[var(--text-muted)] truncate max-w-[340px]">
                Original: “{originalRequest}”
              </div>
              <button
                type="button"
                onClick={handleSubmitFinal}
                className="h-10 px-5 rounded-lg bg-[#171817] text-[#F3F0E8] dark:bg-[#F3F0E8] dark:text-[#171817] text-[13.5px] font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <span>Generate instruction</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
