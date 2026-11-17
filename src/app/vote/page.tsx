'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Radio, Sparkles, Users } from 'lucide-react';
import { OptionKey } from '@/lib/types';

function VoteContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session') || 'default';

  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('Waiting for studio question...');
  const [level, setLevel] = useState(1);
  const [options, setOptions] = useState<Record<OptionKey, string>>({
    A: 'Option A',
    B: 'Option B',
    C: 'Option C',
    D: 'Option D',
  });
  const [removedOptions, setRemovedOptions] = useState<string[]>([]);
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const votedKey = `wwtbam_voted_${sessionId}`;
    if (typeof window !== 'undefined' && localStorage.getItem(votedKey)) {
      setHasVoted(true);
      setSelected(localStorage.getItem(votedKey) as OptionKey);
    }

    fetch(`/api/vote?session=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.found) {
          setQuestion(data.question);
          setLevel(data.level || 1);
          if (data.options) setOptions(data.options);
          if (data.removedOptions) setRemovedOptions(data.removedOptions);
        } else {
          // Check URL fallback params if scanned directly
          const qParam = searchParams.get('q');
          const aParam = searchParams.get('a');
          const bParam = searchParams.get('b');
          const cParam = searchParams.get('c');
          const dParam = searchParams.get('d');
          if (qParam) setQuestion(qParam);
          if (aParam || bParam || cParam || dParam) {
            setOptions({
              A: aParam || 'Option A',
              B: bParam || 'Option B',
              C: cParam || 'Option C',
              D: dParam || 'Option D',
            });
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId, searchParams]);

  const handleCastVote = async (opt: OptionKey) => {
    if (hasVoted || submitting || removedOptions.includes(opt)) return;
    setSubmitting(true);
    setSelected(opt);
    try {
      await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vote',
          sessionId,
          option: opt,
        }),
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(`wwtbam_voted_${sessionId}`, opt);
      }
      setHasVoted(true);
    } catch {
      setHasVoted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 text-white">
      <div className="w-full max-w-md bg-slate-900/90 border-2 border-amber-500/40 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-wide text-amber-400 uppercase">
                Audience Live Poll
              </h1>
              <p className="text-xs text-slate-400">
                Who Wants to Be a Millionaire • Question #{level}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            LIVE
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-300 animate-pulse">
            Loading current studio question...
          </div>
        ) : hasVoted ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-400 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-11 h-11" />
            </div>
            <h2 className="text-2xl font-extrabold text-white">
              Vote Recorded!
            </h2>
            <p className="text-slate-300 text-sm">
              You voted for{' '}
              <span className="text-amber-400 font-bold">
                Option {selected}: {selected ? options[selected] : ''}
              </span>
            </p>
            <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 text-xs text-slate-300">
              <Sparkles className="w-4 h-4 text-amber-400 inline mr-1.5" />
              Thank you for helping the contestant! Look up at the main studio screen to see the final audience graph when the timer finishes.
            </div>
          </div>
        ) : (
          <>
            {/* Question Box */}
            <div className="mb-6 p-4 rounded-2xl bg-blue-950/70 border border-blue-400/30 shadow-inner">
              <p className="text-xs uppercase tracking-wider text-amber-400 font-semibold mb-1">
                Current Question
              </p>
              <p className="text-base sm:text-lg font-bold text-white leading-snug">
                {question}
              </p>
            </div>

            <p className="text-xs text-center text-slate-400 mb-3 uppercase tracking-wider font-medium">
              Tap one option below to cast your vote:
            </p>

            {/* Options A, B, C, D */}
            <div className="space-y-3">
              {(['A', 'B', 'C', 'D'] as OptionKey[]).map((key) => {
                const isRemoved = removedOptions.includes(key);
                return (
                  <button
                    key={key}
                    disabled={isRemoved || submitting}
                    onClick={() => handleCastVote(key)}
                    className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                      isRemoved
                        ? 'opacity-25 bg-slate-900 border-slate-800 cursor-not-allowed line-through'
                        : 'bg-slate-900/90 hover:bg-amber-500/20 active:scale-[0.98] border-blue-400/40 hover:border-amber-400 shadow-md'
                    }`}
                  >
                    <span className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center shrink-0">
                      {key}
                    </span>
                    <span className="font-semibold text-sm sm:text-base text-white">
                      {isRemoved ? 'Removed by 50:50' : options[key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AudienceVotePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-amber-400">
          Loading Audience Voting...
        </div>
      }
    >
      <VoteContent />
    </Suspense>
  );
}
