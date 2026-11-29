'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import {
  addLeaderboardEntry,
  buildGameSessionQuestions,
  DEFAULT_CONFIG,
  formatMoney,
  getPrizeLadder,
  loadConfig,
  loadLeaderboard,
  loadQuestionBank,
} from '@/lib/questions';
import { soundFX } from '@/lib/sound';
import {
  GameConfig,
  GameStage,
  LeaderboardEntry,
  OptionKey,
  PendingConfirmAction,
  Question,
} from '@/lib/types';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bot,
  CheckCircle2,
  Coins,
  HelpCircle,
  LogOut,
  Mic,
  MicOff,
  PhoneCall,
  Play,
  QrCode,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Split,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';

function formatContestantId(n: number, maxRange: number): string {
  const digits = Math.max(3, String(maxRange).length);
  return String(Math.max(1, n)).padStart(digits, '0');
}

export default function MillionaireStudioPage() {
  // Game Configuration & Question Pool
  const [config, setConfig] = useState<GameConfig>(DEFAULT_CONFIG);
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);

  // Contestant & Spin State (001 to 100)
  const [stage, setStage] = useState<GameStage>('ENTER_NUMBER');
  const [contestantNumber, setContestantNumber] = useState<string>('');
  const [isSpinningNumber, setIsSpinningNumber] = useState<boolean>(false);
  const [spinPreviewNumber, setSpinPreviewNumber] = useState<string>('000');
  const [contestantName, setContestantName] = useState<string>('');

  // Confirmation Modal State for Walk Away, 50:50, Phone a Friend, Audience Vote
  const [pendingAction, setPendingAction] = useState<PendingConfirmAction>(null);

  // Active Gameplay State
  const [currentLevelIdx, setCurrentLevelIdx] = useState<number>(0); // 0 to 9 (Level 1 to 10)
  const [lockedOption, setLockedOption] = useState<OptionKey | null>(null); // Yellow highlight
  const [finalizedOption, setFinalizedOption] = useState<OptionKey | null>(null); // Green highlight while verifying
  const [answerOutcome, setAnswerOutcome] = useState<'CORRECT' | 'WRONG' | null>(null);
  const [removedOptions, setRemovedOptions] = useState<OptionKey[]>([]);

  // Lifelines (Single-use per game)
  const [fiftyFiftyUsed, setFiftyFiftyUsed] = useState<boolean>(false);
  const [phoneFriendUsed, setPhoneFriendUsed] = useState<boolean>(false);
  const [audienceVoteUsed, setAudienceVoteUsed] = useState<boolean>(false);

  // Phone a Friend Modal & Timer (Default 70s = 1 min 10 sec)
  const [phoneTimerActive, setPhoneTimerActive] = useState<boolean>(false);
  const [phoneSecondsLeft, setPhoneSecondsLeft] = useState<number>(70);

  // Audience Vote Modal, QR Poll & 20s Graph Display
  const [audienceModalPhase, setAudienceModalPhase] = useState<'CLOSED' | 'VOTING' | 'GRAPH'>('CLOSED');
  const [audienceVoteSecondsLeft, setAudienceVoteSecondsLeft] = useState<number>(25);
  const [audienceGraphSecondsLeft, setAudienceGraphSecondsLeft] = useState<number>(20);
  const [audienceVotes, setAudienceVotes] = useState<Record<OptionKey, number>>({
    A: 0,
    B: 0,
    C: 0,
    D: 0,
  });
  const [systemRecommendedOpt, setSystemRecommendedOpt] = useState<OptionKey | null>(null);
  const [voteSessionId, setVoteSessionId] = useState<string>('session-1');

  // Audio & Voice Recognition State
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [micEnabled, setMicEnabled] = useState<boolean>(true);
  const [micListening, setMicListening] = useState<boolean>(false);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [lastVoiceAction, setLastVoiceAction] = useState<string>(
    'Click "Search" (or say "Search") to randomly select a Contestant Number!'
  );

  // Refs for latest state inside SpeechRecognition callback
  const stateRef = useRef({
    stage,
    contestantNumber,
    isSpinningNumber,
    contestantName,
    pendingAction,
    currentLevelIdx,
    lockedOption,
    finalizedOption,
    removedOptions,
    fiftyFiftyUsed,
    phoneFriendUsed,
    audienceVoteUsed,
    phoneTimerActive,
    audienceModalPhase,
    sessionQuestions,
    config,
  });

  useEffect(() => {
    stateRef.current = {
      stage,
      contestantNumber,
      isSpinningNumber,
      contestantName,
      pendingAction,
      currentLevelIdx,
      lockedOption,
      finalizedOption,
      removedOptions,
      fiftyFiftyUsed,
      phoneFriendUsed,
      audienceVoteUsed,
      phoneTimerActive,
      audienceModalPhase,
      sessionQuestions,
      config,
    };
  });

  // Initialize Config, Question Bank, and Leaderboard from LocalStorage
  useEffect(() => {
    const cfg = loadConfig();
    const bank = loadQuestionBank();
    const lb = loadLeaderboard();
    setConfig(cfg);
    setLeaderboard(lb);
    setSessionQuestions(buildGameSessionQuestions(bank, cfg.enabledCategories));
    setVoteSessionId(`poll-${Date.now().toString(36)}`);
  }, []);

  const ladder = getPrizeLadder(config.maxPrize);
  const currentQuestion: Question | undefined = sessionQuestions[currentLevelIdx];
  const currentQuestionPrize = ladder[currentLevelIdx] || 1000;
  const previousWonAmount = currentLevelIdx > 0 ? ladder[currentLevelIdx - 1] : 0;

  // ==================== RANDOM NUMBER SEARCH GENERATOR (Min to Max Range from Admin) ====================
  const triggerRandomSpin = useCallback(() => {
    const st = stateRef.current;
    if (st.isSpinningNumber) return;
    const minN = Math.max(1, Number(st.config.minContestantNumber) || 1);
    const maxN = Math.max(minN, Number(st.config.maxContestantNumber) || 125);
    const span = maxN - minN + 1;

    setIsSpinningNumber(true);
    setContestantNumber('');
    setLastVoiceAction(`Searching random contestant number (${minN} – ${maxN})...`);

    let ticks = 0;
    const totalTicks = 28;
    const finalRandom = minN + Math.floor(Math.random() * span);
    const finalFormatted = formatContestantId(finalRandom, maxN);

    const spinInterval = setInterval(() => {
      ticks += 1;
      if (ticks < totalTicks) {
        const tempRandom = minN + Math.floor(Math.random() * span);
        const tempNum = formatContestantId(tempRandom, maxN);
        setSpinPreviewNumber(tempNum);
        soundFX.playKeyBeep(ticks);
      } else {
        clearInterval(spinInterval);
        setSpinPreviewNumber(finalFormatted);
        setContestantNumber(finalFormatted);
        setIsSpinningNumber(false);
        soundFX.playCorrectAnswer(2);
        setLastVoiceAction(
          `Selected Contestant #${finalFormatted}! Click "Search Again" or "Enter Name".`
        );
      }
    }, 80);
  }, []);

  // Phone a Friend Countdown Effect (1 min 10 sec = 70s)
  useEffect(() => {
    if (!phoneTimerActive) return;
    if (phoneSecondsLeft <= 0) {
      soundFX.playWrongAnswer();
      const closeTimer = setTimeout(() => setPhoneTimerActive(false), 2500);
      return () => clearTimeout(closeTimer);
    }
    const interval = setInterval(() => {
      setPhoneSecondsLeft((prev) => {
        const next = prev - 1;
        if (next >= 0) {
          soundFX.playTimerTick(next <= 10);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phoneTimerActive, phoneSecondsLeft]);

  // Audience Vote Polling & Timer Effect
  useEffect(() => {
    if (audienceModalPhase !== 'VOTING') return;

    const pollInterval = setInterval(() => {
      fetch(`/api/vote?session=${encodeURIComponent(voteSessionId)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.votes) {
            setAudienceVotes(data.votes);
          }
        })
        .catch(() => { });
    }, 1200);

    const countdownInterval = setInterval(() => {
      setAudienceVoteSecondsLeft((prev) => {
        if (prev <= 1) {
          setAudienceModalPhase('GRAPH');
          setAudienceGraphSecondsLeft(config.audienceGraphDuration || 20);
          soundFX.playLifelineActivate();
          return 0;
        }
        soundFX.playTimerTick(prev <= 5);
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(pollInterval);
      clearInterval(countdownInterval);
    };
  }, [audienceModalPhase, voteSessionId, config.audienceGraphDuration]);

  // Audience Graph 20-Second Auto-Display & Close Effect
  useEffect(() => {
    if (audienceModalPhase !== 'GRAPH') return;
    if (audienceGraphSecondsLeft <= 0) {
      setAudienceModalPhase('CLOSED');
      return;
    }
    const timer = setInterval(() => {
      setAudienceGraphSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [audienceModalPhase, audienceGraphSecondsLeft]);

  // ==================== GAME ACTIONS ====================

  const startGameWithContestant = useCallback(() => {
    const latestCfg = loadConfig();
    const latestBank = loadQuestionBank();
    const freshQuestions = buildGameSessionQuestions(latestBank, latestCfg.enabledCategories);
    setConfig(latestCfg);
    setSessionQuestions(freshQuestions);

    const cleanNum = contestantNumber.trim() || (spinPreviewNumber !== '000' ? spinPreviewNumber : '007');
    const cleanName = contestantName.trim() || `Contestant #${cleanNum}`;
    setContestantNumber(cleanNum);
    setContestantName(cleanName);
    setCurrentLevelIdx(0);
    setLockedOption(null);
    setFinalizedOption(null);
    setAnswerOutcome(null);
    setRemovedOptions([]);
    setFiftyFiftyUsed(false);
    setPhoneFriendUsed(false);
    setAudienceVoteUsed(false);
    setPhoneTimerActive(false);
    setAudienceModalPhase('CLOSED');
    setPendingAction(null);
    setStage('PLAYING');
    soundFX.playQuestionReveal(1);
    setLastVoiceAction(`Welcome ${cleanName} (#${cleanNum})! Fresh random Question 1 is live.`);
  }, [contestantNumber, spinPreviewNumber, contestantName]);

  const handleLockOption = useCallback((opt: OptionKey) => {
    const st = stateRef.current;
    if (st.stage !== 'PLAYING' || st.finalizedOption !== null || st.pendingAction !== null) return;
    if (st.removedOptions.includes(opt)) return;
    setLockedOption(opt);
    soundFX.playLockOption();
    setLastVoiceAction(`Computer locked Option ${opt} (Yellow). Say "Final Answer ${opt}" to verify!`);
  }, []);

  const handleFinalAnswer = useCallback((optOverride?: OptionKey) => {
    const st = stateRef.current;
    if (st.stage !== 'PLAYING' || st.finalizedOption !== null || st.pendingAction !== null) return;
    const chosen = optOverride || st.lockedOption;
    if (!chosen || st.removedOptions.includes(chosen)) return;

    const q = st.sessionQuestions[st.currentLevelIdx];
    if (!q) return;

    setLockedOption(chosen);
    setFinalizedOption(chosen);
    soundFX.playFinalAnswerSuspense();
    setLastVoiceAction(`Final Answer ${chosen} locked in GREEN! Verifying answer...`);

    setTimeout(() => {
      const isCorrect = chosen === q.answer;
      setAnswerOutcome(isCorrect ? 'CORRECT' : 'WRONG');

      const currentLadder = getPrizeLadder(st.config.maxPrize);
      const prizeForLevel = currentLadder[st.currentLevelIdx] || 1000;

      if (isCorrect) {
        if (st.currentLevelIdx === 9) {
          soundFX.playJackpotWinner();
          confetti({
            particleCount: 160,
            spread: 90,
            origin: { y: 0.55 },
          });
          const entry: LeaderboardEntry = {
            id: `win-${Date.now()}`,
            contestantNumber: st.contestantNumber || '001',
            contestantName: st.contestantName || `User ${st.contestantNumber}`,
            amountWon: prizeForLevel,
            maxPrizeAtTime: st.config.maxPrize,
            levelReached: 10,
            status: 'WON_JACKPOT',
            timestamp: new Date().toLocaleString(),
          };
          setLeaderboard(addLeaderboardEntry(entry));
          setTimeout(() => {
            setStage('WON_JACKPOT');
            setLastVoiceAction(
              `GRAND WINNER! ${st.contestantName} (#${st.contestantNumber}) won ${formatMoney(
                prizeForLevel,
                st.config.currencySymbol
              )}!`
            );
          }, 1200);
        } else {
          soundFX.playCorrectAnswer(st.currentLevelIdx + 1);
          setTimeout(() => {
            setStage('CONGRATULATIONS_STEP');
            setLastVoiceAction(
              `CONGRATULATIONS! Option ${chosen} is correct! Say "Continue" / "Next" or "Walk Away".`
            );
          }, 1000);
        }
      } else {
        soundFX.playWrongAnswer();
        const lostAmount = st.currentLevelIdx > 0 ? currentLadder[st.currentLevelIdx - 1] : prizeForLevel;
        const entry: LeaderboardEntry = {
          id: `lost-${Date.now()}`,
          contestantNumber: st.contestantNumber || '001',
          contestantName: st.contestantName || `User ${st.contestantNumber}`,
          amountWon: 0,
          amountLost: lostAmount,
          maxPrizeAtTime: st.config.maxPrize,
          levelReached: st.currentLevelIdx + 1,
          status: 'LOST',
          timestamp: new Date().toLocaleString(),
        };
        setLeaderboard(addLeaderboardEntry(entry));
        setTimeout(() => {
          setStage('LOST_GAME');
          setLastVoiceAction(
            `Wrong Answer! Correct answer was ${q.answer}: ${q.options[q.answer]}.`
          );
        }, 1900);
      }
    }, 1300);
  }, []);

  const handleNextQuestion = useCallback(() => {
    const st = stateRef.current;
    if (st.currentLevelIdx >= 9) return;
    const nextIdx = st.currentLevelIdx + 1;
    setCurrentLevelIdx(nextIdx);
    setLockedOption(null);
    setFinalizedOption(null);
    setAnswerOutcome(null);
    setRemovedOptions([]);
    setPhoneTimerActive(false);
    setAudienceModalPhase('CLOSED');
    setPendingAction(null);
    setStage('PLAYING');
    soundFX.playQuestionReveal(nextIdx + 1);
    setLastVoiceAction(`Question ${nextIdx + 1} is now on screen!`);
  }, []);

  // ACTUAL EXECUTION OF WALK AWAY & LIFELINES (After User Confirms in Modal!)
  const executeWalkAway = useCallback(() => {
    const st = stateRef.current;
    if (st.stage !== 'PLAYING' && st.stage !== 'CONGRATULATIONS_STEP') return;
    const currentLadder = getPrizeLadder(st.config.maxPrize);
    const walkAmount =
      st.stage === 'CONGRATULATIONS_STEP'
        ? currentLadder[st.currentLevelIdx]
        : st.currentLevelIdx > 0
          ? currentLadder[st.currentLevelIdx - 1]
          : 0;

    setPendingAction(null);
    soundFX.playWalkAway();
    const entry: LeaderboardEntry = {
      id: `walk-${Date.now()}`,
      contestantNumber: st.contestantNumber || '001',
      contestantName: st.contestantName || `User ${st.contestantNumber}`,
      amountWon: walkAmount,
      maxPrizeAtTime: st.config.maxPrize,
      levelReached: st.currentLevelIdx + 1,
      status: 'WALKED_AWAY',
      timestamp: new Date().toLocaleString(),
    };
    setLeaderboard(addLeaderboardEntry(entry));
    setStage('WALKED_AWAY');
    setLastVoiceAction(
      `${st.contestantName} walked away with ${formatMoney(walkAmount, st.config.currencySymbol)}!`
    );
  }, []);

  const executeFiftyFifty = useCallback(() => {
    const st = stateRef.current;
    if (st.stage !== 'PLAYING' || st.fiftyFiftyUsed) return;
    const q = st.sessionQuestions[st.currentLevelIdx];
    if (!q) return;

    setPendingAction(null);
    const allKeys: OptionKey[] = ['A', 'B', 'C', 'D'];
    const toRemove = allKeys.filter((k) => k !== q.answer && k !== q.closeOption);
    setRemovedOptions(toRemove);
    setFiftyFiftyUsed(true);
    if (st.lockedOption && toRemove.includes(st.lockedOption)) {
      setLockedOption(null);
    }
    soundFX.playLifelineActivate();
    setLastVoiceAction(
      `50:50 confirmed! Computer removed two distant options (${toRemove.join(' & ')}).`
    );
  }, []);

  const executePhoneAFriend = useCallback(() => {
    const st = stateRef.current;
    if (st.stage !== 'PLAYING' || st.phoneFriendUsed) return;
    setPendingAction(null);
    setPhoneFriendUsed(true);
    setPhoneSecondsLeft(st.config.phoneFriendDuration || 70);
    setPhoneTimerActive(true);
    soundFX.playLifelineActivate();
    setLastVoiceAction('Phone a Friend confirmed! 1 minute 10 seconds countdown started.');
  }, []);

  const executeAudienceVote = useCallback(async () => {
    const st = stateRef.current;
    if (st.stage !== 'PLAYING' || st.audienceVoteUsed) return;
    const q = st.sessionQuestions[st.currentLevelIdx];
    if (!q) return;

    setPendingAction(null);
    const newSession = `poll-${Date.now().toString(36)}`;
    setVoteSessionId(newSession);
    setAudienceVoteUsed(true);

    // System AI immediately calculates & casts smart votes favoring the most suitable answer
    const initialSystemVotes: Record<OptionKey, number> = { A: 0, B: 0, C: 0, D: 0 };
    (['A', 'B', 'C', 'D'] as OptionKey[]).forEach((k) => {
      if (st.removedOptions.includes(k)) {
        initialSystemVotes[k] = 0;
      } else if (k === q.answer) {
        initialSystemVotes[k] = 14 + Math.floor(Math.random() * 6);
      } else if (k === q.closeOption) {
        initialSystemVotes[k] = 5 + Math.floor(Math.random() * 4);
      } else {
        initialSystemVotes[k] = 1 + Math.floor(Math.random() * 3);
      }
    });

    setSystemRecommendedOpt(q.answer);
    setAudienceVotes(initialSystemVotes);
    setAudienceVoteSecondsLeft(st.config.audienceVoteDuration || 25);
    setAudienceModalPhase('VOTING');
    soundFX.playLifelineActivate();
    setLastVoiceAction(
      `Audience Vote live! System AI voted Option ${q.answer} as most suitable. Scan QR to add votes!`
    );

    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'init',
          sessionId: newSession,
          level: st.currentLevelIdx + 1,
          question: q.question,
          options: q.options,
          removedOptions: st.removedOptions,
          bestOption: q.answer,
          closeOption: q.closeOption,
        }),
      });
      const data = await res.json();
      if (data?.session?.votes) {
        setAudienceVotes(data.session.votes);
      }
    } catch {
      // keep local system votes if offline
    }
  }, []);

  // Request Confirmation Modal before executing Walk Away, 50:50, Phone a Friend, or Audience Vote
  const requestConfirmAction = useCallback((action: PendingConfirmAction) => {
    const st = stateRef.current;
    if (!action) return;
    if (action === 'FIFTY_FIFTY' && (st.fiftyFiftyUsed || st.stage !== 'PLAYING')) return;
    if (action === 'PHONE_FRIEND' && (st.phoneFriendUsed || st.stage !== 'PLAYING')) return;
    if (action === 'AUDIENCE_VOTE' && (st.audienceVoteUsed || st.stage !== 'PLAYING')) return;
    if (action === 'WALK_AWAY' && st.stage !== 'PLAYING' && st.stage !== 'CONGRATULATIONS_STEP') return;

    setPendingAction(action);
    soundFX.playLockOption();
    setLastVoiceAction(
      `Confirm ${action.replace('_', ' ')}? Say "Confirm" / "Yes" or click the Red Cancel button.`
    );
  }, []);

  const handleConfirmPendingAction = useCallback(() => {
    const act = stateRef.current.pendingAction;
    if (!act) return;
    if (act === 'WALK_AWAY') executeWalkAway();
    else if (act === 'FIFTY_FIFTY') executeFiftyFifty();
    else if (act === 'PHONE_FRIEND') executePhoneAFriend();
    else if (act === 'AUDIENCE_VOTE') executeAudienceVote();
  }, [executeAudienceVote, executeFiftyFifty, executePhoneAFriend, executeWalkAway]);

  const handleCancelPendingAction = useCallback(() => {
    setPendingAction(null);
    setLastVoiceAction('Action cancelled. Continue playing!');
  }, []);

  // System AI Cast Additional Smart Votes on the Graph
  const handleAddSystemAIVote = useCallback(async () => {
    const st = stateRef.current;
    const q = st.sessionQuestions[st.currentLevelIdx];
    if (!q) return;
    setSystemRecommendedOpt(q.answer);

    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'system_vote',
          sessionId: voteSessionId,
          bestOption: q.answer,
          closeOption: q.closeOption,
          removedOptions: st.removedOptions,
        }),
      });
      const data = await res.json();
      if (data.votes) {
        setAudienceVotes(data.votes);
      }
    } catch {
      setAudienceVotes((prev) => ({
        ...prev,
        [q.answer]: (prev[q.answer] || 0) + 12,
        [q.closeOption]: (prev[q.closeOption] || 0) + 4,
      }));
    }
    soundFX.playKeyBeep(3);
    setLastVoiceAction(`System AI voted for Option ${q.answer} (${q.options[q.answer]})!`);
  }, [voteSessionId]);

  // Simulate or Voice-Set Audience Leader ("The most answer that the audience votes is A")
  const handleForceAudienceLeader = useCallback(
    async (leaderOpt?: OptionKey) => {
      const st = stateRef.current;
      const q = st.sessionQuestions[st.currentLevelIdx];
      const target = leaderOpt || (q ? q.answer : 'B');
      setSystemRecommendedOpt(target);
      try {
        const res = await fetch('/api/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'override_leader',
            sessionId: voteSessionId,
            option: target,
          }),
        });
        const data = await res.json();
        if (data.votes) setAudienceVotes(data.votes);
      } catch {
        const fallbackVotes: Record<OptionKey, number> = { A: 4, B: 5, C: 3, D: 2 };
        fallbackVotes[target] = 24;
        st.removedOptions.forEach((r) => {
          fallbackVotes[r] = 0;
        });
        setAudienceVotes(fallbackVotes);
      }
      setAudienceModalPhase('GRAPH');
      setAudienceGraphSecondsLeft(st.config.audienceGraphDuration || 20);
      soundFX.playLifelineActivate();
      setLastVoiceAction(`Audience Vote Graph displayed (20s) — Option ${target} leads!`);
    },
    [voteSessionId]
  );

  // Reset / Refresh for Next Contestant
  const handleResetForNewContestant = useCallback(() => {
    const cfg = loadConfig();
    const bank = loadQuestionBank();
    setConfig(cfg);
    setSessionQuestions(buildGameSessionQuestions(bank, cfg.enabledCategories));
    setContestantNumber('');
    setSpinPreviewNumber('000');
    setIsSpinningNumber(false);
    setContestantName('');
    setPendingAction(null);
    setCurrentLevelIdx(0);
    setLockedOption(null);
    setFinalizedOption(null);
    setAnswerOutcome(null);
    setRemovedOptions([]);
    setFiftyFiftyUsed(false);
    setPhoneFriendUsed(false);
    setAudienceVoteUsed(false);
    setPhoneTimerActive(false);
    setAudienceModalPhase('CLOSED');
    setStage('ENTER_NUMBER');
    setLastVoiceAction('Ready for next contestant! Say "Generate" or "Spin" for a number (001–100).');
  }, []);

  // ==================== VOICE COMMAND ENGINE ====================
  const processVoiceCommand = useCallback(
    (rawText: string, isFinal: boolean) => {
      const clean = rawText.toLowerCase().trim();
      if (!clean) return;
      const st = stateRef.current;

      // 0. IF CONFIRMATION MODAL IS OPEN: Listen for "Confirm"/"Yes" or "Cancel"/"No"
      if (st.pendingAction !== null) {
        if (
          clean.includes('cancel') ||
          clean.includes('no') ||
          clean.includes('stop') ||
          clean.includes('go back')
        ) {
          handleCancelPendingAction();
          return;
        }
        if (
          isFinal &&
          (clean.includes('confirm') ||
            clean.includes('yes') ||
            clean.includes('proceed') ||
            clean.includes('sure'))
        ) {
          handleConfirmPendingAction();
          return;
        }
        return;
      }

      // 1. STAGE: ENTER_NUMBER (Say "Search", "Search again", "Generate", "Spin", then "Enter name")
      if (st.stage === 'ENTER_NUMBER') {
        if (
          clean.includes('search') ||
          clean.includes('generate') ||
          clean.includes('spin') ||
          clean.includes('random')
        ) {
          triggerRandomSpin();
          return;
        }
        if (
          clean.includes('enter name') ||
          clean.includes('input name') ||
          clean.includes('type name') ||
          clean.includes('next') ||
          clean.includes('proceed')
        ) {
          if (st.contestantNumber) {
            soundFX.playCorrectAnswer(1);
            setStage('ENTER_NAME');
            setLastVoiceAction(
              `Contestant #${st.contestantNumber} ready! Speak or type the contestant's name, then say "Start game".`
            );
          } else {
            triggerRandomSpin();
          }
          return;
        }
        return;
      }

      // 2. STAGE: ENTER_NAME (Host says the contestant's name or "start game")
      if (st.stage === 'ENTER_NAME') {
        if (!isFinal) return;
        if (
          clean === 'start' ||
          clean === 'start game' ||
          clean === 'proceed' ||
          clean === 'continue' ||
          clean === 'play'
        ) {
          startGameWithContestant();
          return;
        }
        const nameMatch = rawText
          .replace(/^(the\s+)?(contestant\s+)?(name\s+is|enter\s+name|call|user)\s+/i, '')
          .replace(/\b(start game|proceed|continue)\b/gi, '')
          .trim();
        if (nameMatch.length >= 2) {
          setContestantName(nameMatch);
          setLastVoiceAction(`Contestant Name set to "${nameMatch}". Say "Start game" or click Start!`);
        }
        return;
      }

      // Global reset / refresh command on end screens
      if (
        (st.stage === 'WALKED_AWAY' || st.stage === 'LOST_GAME' || st.stage === 'WON_JACKPOT') &&
        isFinal
      ) {
        if (st.stage === 'WON_JACKPOT') {
          const wonMatch = rawText.match(/([a-zA-Z\s]{2,35}?)\s+has\s+won/i);
          if (wonMatch && wonMatch[1]) {
            const spokenWinner = wonMatch[1].replace(/^(okay|so|now)\s+/i, '').trim();
            if (spokenWinner.length >= 2) {
              setContestantName(spokenWinner);
              setLastVoiceAction(`Updated Winner Cheque to: ${spokenWinner}`);
            }
          }
        }
        if (
          clean.includes('refresh') ||
          clean.includes('new game') ||
          clean.includes('next contestant') ||
          clean.includes('restart')
        ) {
          handleResetForNewContestant();
        }
        return;
      }

      // 3. STAGE: CONGRATULATIONS_STEP (Between questions: "next"/"continue" or "walk away")
      if (st.stage === 'CONGRATULATIONS_STEP' && isFinal) {
        if (clean.includes('walk away') || clean.includes('stop here')) {
          requestConfirmAction('WALK_AWAY');
          return;
        }
        if (
          clean.includes('next') ||
          clean.includes('continue') ||
          clean.includes('proceed') ||
          clean.includes('yes')
        ) {
          handleNextQuestion();
          return;
        }
      }

      // 4. STAGE: PLAYING
      if (st.stage === 'PLAYING') {
        const audLeaderMatch = clean.match(
          /(?:audience\s+votes?\s+(?:is\s+)?|most\s+answer.*?\s+is\s+)(?:option\s+)?([abcd])\b/i
        );
        if (audLeaderMatch && isFinal) {
          const letter = audLeaderMatch[1].toUpperCase() as OptionKey;
          handleForceAudienceLeader(letter);
          return;
        }

        // Lifelines & Walk Away -> Open Confirmation Modal with Red Cancel Button!
        if (
          clean.includes('remove two options') ||
          clean.includes('remove 2 options') ||
          clean.includes('fifty fifty') ||
          clean.includes('50 50') ||
          clean.includes('50/50')
        ) {
          requestConfirmAction('FIFTY_FIFTY');
          return;
        }

        if (
          clean.includes('friend has been called') ||
          clean.includes('friend is being called') ||
          clean.includes('calling in progress') ||
          clean.includes('phone a friend') ||
          clean.includes('call a friend')
        ) {
          requestConfirmAction('PHONE_FRIEND');
          return;
        }

        if (
          clean.includes('audience vote') ||
          clean.includes('ask the audience') ||
          clean.includes('poll the audience')
        ) {
          requestConfirmAction('AUDIENCE_VOTE');
          return;
        }

        if (clean.includes('walk away') && isFinal) {
          requestConfirmAction('WALK_AWAY');
          return;
        }

        // Check "Final answer A / B / C / D" or "Final answer"
        const finalMatch = clean.match(/final\s+answer(?:\s+is)?(?:\s+option)?\s+([abcd])\b/i);
        if (finalMatch) {
          const letter = finalMatch[1].toUpperCase() as OptionKey;
          handleFinalAnswer(letter);
          return;
        }
        if (clean.includes('final answer') && st.lockedOption && isFinal) {
          handleFinalAnswer(st.lockedOption);
          return;
        }

        // Check "Computer lock option A / B / C / D"
        const lockMatch = clean.match(
          /(?:computer\s+)?(?:lock(?:\s+in|\s+on)?|locking(?:\s+in|\s+on)?|select|choose|highlight)(?:\s+option)?\s+([abcd])\b/i
        );
        if (lockMatch) {
          const letter = lockMatch[1].toUpperCase() as OptionKey;
          handleLockOption(letter);
          return;
        }

        const optionOnlyMatch = clean.match(/\boption\s+([abcd])\b/i);
        if (optionOnlyMatch && isFinal) {
          const letter = optionOnlyMatch[1].toUpperCase() as OptionKey;
          handleLockOption(letter);
          return;
        }
      }
    },
    [
      handleCancelPendingAction,
      handleConfirmPendingAction,
      handleFinalAnswer,
      handleForceAudienceLeader,
      handleLockOption,
      handleNextQuestion,
      handleResetForNewContestant,
      requestConfirmAction,
      startGameWithContestant,
      triggerRandomSpin,
    ]
  );

  // Setup Continuous Web Speech API Recognition
  useEffect(() => {
    if (typeof window === 'undefined' || !micEnabled) {
      setMicListening(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setLastVoiceAction('Browser SpeechRecognition not supported (use Chrome/Edge or click controls).');
      return;
    }

    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    let isUnmounted = false;

    recognition.onstart = () => {
      if (!isUnmounted) setMicListening(true);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += t + ' ';
        } else {
          interim += t;
        }
      }
      const display = (finalTranscript || interim).trim();
      if (display) {
        setLiveTranscript(display);
      }
      if (finalTranscript.trim()) {
        processVoiceCommand(finalTranscript.trim(), true);
      } else if (interim.trim()) {
        processVoiceCommand(interim.trim(), false);
      }
    };

    recognition.onerror = () => { };

    recognition.onend = () => {
      if (!isUnmounted && micEnabled) {
        try {
          recognition.start();
        } catch {
          // ignore
        }
      } else {
        setMicListening(false);
      }
    };

    try {
      recognition.start();
    } catch {
      // ignore
    }

    return () => {
      isUnmounted = true;
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    };
  }, [micEnabled, processVoiceCommand]);

  const qrVoteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/vote?session=${encodeURIComponent(voteSessionId)}`
      : `http://localhost:3000/vote?session=${encodeURIComponent(voteSessionId)}`;

  const totalAudienceVotes =
    audienceVotes.A + audienceVotes.B + audienceVotes.C + audienceVotes.D;

  // Confirmation Modal Details
  const getConfirmModalCopy = (act: PendingConfirmAction) => {
    switch (act) {
      case 'WALK_AWAY': {
        const walkAmt =
          stage === 'CONGRATULATIONS_STEP' ? currentQuestionPrize : previousWonAmount;
        return {
          title: 'Confirm Walk Away?',
          desc: `Are you sure you want to walk away right now with ${formatMoney(
            walkAmt,
            config.currencySymbol
          )} and end the game?`,
          confirmText: `Yes, Walk Away with ${formatMoney(walkAmt, config.currencySymbol)}`,
        };
      }
      case 'FIFTY_FIFTY':
        return {
          title: 'Confirm 50:50 Lifeline?',
          desc: 'Are you sure you want the computer to remove two incorrect options? This lifeline can only be used once per game.',
          confirmText: 'Yes, Remove Two Options',
        };
      case 'PHONE_FRIEND':
        return {
          title: 'Confirm Phone a Friend (1:10)?',
          desc: 'Are you sure you want to call a friend now? The 1 minute 10 seconds countdown timer will start immediately upon confirmation.',
          confirmText: 'Yes, Start 1:10 Call Timer',
        };
      case 'AUDIENCE_VOTE':
        return {
          title: 'Confirm Audience & System Vote?',
          desc: 'Are you sure you want to open the Audience QR Poll & System AI Vote for this question? This lifeline can only be used once.',
          confirmText: 'Yes, Launch Audience & System Vote',
        };
      default:
        return { title: '', desc: '', confirmText: 'Confirm' };
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950 via-slate-950 to-black text-white select-none">
      {/* ==================== TOP STUDIO HEADER & VOICE HUD ==================== */}
      <header className="w-full border-b border-amber-500/25 bg-slate-950/85 backdrop-blur-md px-4 py-3 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 p-0.5 shadow-lg shadow-amber-500/30">
              <div className="w-full h-full rounded-full bg-blue-950 flex items-center justify-center font-black text-amber-400 text-lg">
                {config.currencySymbol}
              </div>
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400">
                Who Wants to Be a Millionaire
              </h1>
              <p className="text-[11px] text-slate-400">
                {formatMoney(ladder[0], config.currencySymbol)} to{' '}
                {formatMoney(config.maxPrize, config.currencySymbol)} Edition •{' '}
                {contestantNumber ? (
                  <span className="text-amber-300 font-semibold">
                    ID #{contestantNumber} {contestantName ? `(${contestantName})` : ''}
                  </span>
                ) : (
                  'Spin Contestant ID (001–100)'
                )}
              </p>
            </div>
          </div>

          {/* Live Host Microphone HUD */}
          <div className="flex-1 max-w-xl mx-auto hidden md:flex items-center gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl px-3.5 py-2">
            <button
              onClick={() => setMicEnabled(!micEnabled)}
              className={`p-2 rounded-xl transition flex items-center gap-1.5 text-xs font-bold shrink-0 ${micEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              title="Toggle Host Voice Activation"
            >
              {micEnabled ? (
                <>
                  <Mic className={`w-4 h-4 ${micListening ? 'animate-pulse text-emerald-400' : ''}`} />
                  <span>Host Mic ON</span>
                </>
              ) : (
                <>
                  <MicOff className="w-4 h-4" />
                  <span>Mic Muted</span>
                </>
              )}
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-amber-400 font-semibold truncate">{lastVoiceAction}</p>
              <p className="text-[11px] text-slate-400 truncate">
                {liveTranscript ? `Heard: "${liveTranscript}"` : 'Listening for host voice commands...'}
              </p>
            </div>
          </div>

          {/* Right Controls: Sound, Leaderboard, Admin */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMicEnabled(!micEnabled)}
              className={`md:hidden p-2.5 rounded-xl border ${micEnabled
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              title="Toggle Voice Recognition"
            >
              {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                const nextMute = !isMuted;
                setIsMuted(nextMute);
                soundFX.muted = nextMute;
              }}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300"
              title="Toggle Studio Sound Effects"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-400" />
              )}
            </button>

            <button
              onClick={() => setShowLeaderboardModal(true)}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">Leaderboard</span> ({leaderboard.length})
            </button>

            <Link
              href="/admin"
              className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ==================== MAIN STUDIO STAGE ==================== */}
      <main className="flex-1 flex flex-col justify-center max-w-7xl w-full mx-auto p-4 sm:p-6">
        {/* STAGE 1: RANDOM NUMBER SEARCH GENERATOR (Configured Range from Admin, e.g. 1 to 125) */}
        {stage === 'ENTER_NUMBER' && (
          <div className="max-w-lg w-full mx-auto bg-slate-900/90 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-b from-amber-400 to-amber-600 p-1 mx-auto shadow-xl shadow-amber-500/30">
              <div className="w-full h-full rounded-full bg-blue-950 flex items-center justify-center">
                <Search
                  className={`w-10 h-10 text-amber-400 ${isSpinningNumber ? 'animate-spin' : 'animate-pulse'
                    }`}
                />
              </div>
            </div>

            <div>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Contestant Number Generator ({config.minContestantNumber ?? 1} – {config.maxContestantNumber ?? 125})
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-3">
                Search for a Contestant
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Click <strong className="text-amber-400">&quot;Search&quot;</strong> (or say{' '}
                <strong className="text-amber-400">&quot;Search&quot;</strong>) to randomly animate and select a contestant number between{' '}
                <code className="text-amber-300">{config.minContestantNumber ?? 1}</code> and{' '}
                <code className="text-amber-300">{config.maxContestantNumber ?? 125}</code>.
              </p>
            </div>

            {/* Boldly Displayed Random Number Animation Screen */}
            <div
              className={`relative py-8 px-6 rounded-3xl bg-slate-950 border-2 transition-all duration-200 ${isSpinningNumber
                  ? 'border-amber-400 shadow-[0_0_50px_rgba(234,179,8,0.55)] scale-[1.03]'
                  : contestantNumber
                    ? 'border-emerald-400 shadow-[0_0_45px_rgba(16,185,129,0.4)]'
                    : 'border-amber-500/40'
                }`}
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-400 mb-2">
                {isSpinningNumber
                  ? '🔍 Searching Random Number...'
                  : contestantNumber
                    ? '✓ Selected Contestant Number'
                    : `Range: ${config.minContestantNumber ?? 1} – ${config.maxContestantNumber ?? 125}`}
              </p>
              <div
                className={`font-mono text-6xl sm:text-7xl font-black tracking-[0.2em] transition-transform ${isSpinningNumber
                    ? 'text-amber-300 scale-105'
                    : contestantNumber
                      ? 'text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                      : 'text-slate-600'
                  }`}
              >
                {contestantNumber || spinPreviewNumber}
              </div>
            </div>

            {/* Buttons: Search initially, then Search Again + Enter Name once a number is selected */}
            {!contestantNumber ? (
              <button
                type="button"
                disabled={isSpinningNumber}
                onClick={triggerRandomSpin}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-base uppercase tracking-wider hover:brightness-110 transition shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                <Search className={`w-5 h-5 ${isSpinningNumber ? 'animate-spin' : ''}`} />
                {isSpinningNumber ? 'Searching...' : 'Search'}
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isSpinningNumber}
                  onClick={triggerRandomSpin}
                  className="flex-1 py-4 px-5 rounded-2xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border-2 border-amber-400/60 font-black uppercase tracking-wider transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-5 h-5 ${isSpinningNumber ? 'animate-spin' : ''}`} />
                  Search Again
                </button>

                <button
                  type="button"
                  disabled={isSpinningNumber}
                  onClick={() => {
                    soundFX.playCorrectAnswer(1);
                    setStage('ENTER_NAME');
                    setLastVoiceAction(
                      `Contestant #${contestantNumber} ready! Speak or type the contestant's name.`
                    );
                  }}
                  className="flex-1 py-4 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black uppercase tracking-wider hover:brightness-110 transition shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-5 h-5" />
                  Enter Name
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 2: CONTESTANT NAME PROMPT */}
        {stage === 'ENTER_NAME' && (
          <div className="max-w-lg w-full mx-auto bg-slate-900/90 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-400">
              <UserCheck className="w-8 h-8" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Contestant ID #{contestantNumber} Selected
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-3">
                Enter Contestant&apos;s Name
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Speak or type the contestant&apos;s name below, then say{' '}
                <strong className="text-amber-300">&quot;Start game&quot;</strong> or click Start!
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                startGameWithContestant();
              }}
              className="space-y-4"
            >
              <input
                type="text"
                value={contestantName}
                onChange={(e) => setContestantName(e.target.value)}
                placeholder="e.g. Jude Nwadiogor"
                autoFocus
                className="w-full text-center text-2xl font-bold py-4 px-5 rounded-2xl bg-slate-950 border-2 border-amber-400/60 text-white focus:outline-none focus:border-amber-300"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStage('ENTER_NUMBER');
                  }}
                  className="px-4 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase"
                >
                  ← Spin Again
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25"
                >
                  <Play className="w-5 h-5 fill-slate-950" />
                  Start Millionaire Game
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STAGE 3: ACTIVE STUDIO GAMEPLAY & CONGRATULATIONS STEP */}
        {(stage === 'PLAYING' || stage === 'CONGRATULATIONS_STEP') && currentQuestion && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT / CENTER 8 COLUMNS: LIFELINES, STUDIO STAGE, QUESTION & 4 OPTIONS */}
            <div className="lg:col-span-8 flex flex-col justify-between space-y-5">
              {/* Top Lifelines Bar + Walk Away (All trigger Confirmation Modal!) */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-3 sm:p-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Lifeline 1: 50:50 ("Computer, remove two options") */}
                  <button
                    type="button"
                    disabled={fiftyFiftyUsed || stage !== 'PLAYING'}
                    onClick={() => requestConfirmAction('FIFTY_FIFTY')}
                    className={`relative px-4 py-2.5 rounded-full font-black text-xs sm:text-sm border-2 transition flex items-center gap-2 ${fiftyFiftyUsed
                        ? 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                        : 'bg-blue-950 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border-amber-400 shadow-lg shadow-amber-500/15'
                      }`}
                    title='Voice: "Computer, remove two options" or "50:50"'
                  >
                    <Split className="w-4 h-4" />
                    <span>50:50 (Remove 2)</span>
                    {fiftyFiftyUsed && (
                      <span className="absolute inset-0 flex items-center justify-center text-rose-500 font-black text-2xl">
                        ✕
                      </span>
                    )}
                  </button>

                  {/* Lifeline 2: Phone a Friend ("Friend is being called" - 1m 10s timer) */}
                  <button
                    type="button"
                    disabled={phoneFriendUsed || stage !== 'PLAYING'}
                    onClick={() => requestConfirmAction('PHONE_FRIEND')}
                    className={`relative px-4 py-2.5 rounded-full font-black text-xs sm:text-sm border-2 transition flex items-center gap-2 ${phoneFriendUsed
                        ? 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                        : 'bg-blue-950 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border-amber-400 shadow-lg shadow-amber-500/15'
                      }`}
                    title='Voice: "Friend is being called" or "Calling in progress"'
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>Phone a Friend (1:10)</span>
                    {phoneFriendUsed && (
                      <span className="absolute inset-0 flex items-center justify-center text-rose-500 font-black text-2xl">
                        ✕
                      </span>
                    )}
                  </button>

                  {/* Lifeline 3: Audience Vote ("Audience vote" - QR Code + System AI Vote) */}
                  <button
                    type="button"
                    disabled={audienceVoteUsed || stage !== 'PLAYING'}
                    onClick={() => requestConfirmAction('AUDIENCE_VOTE')}
                    className={`relative px-4 py-2.5 rounded-full font-black text-xs sm:text-sm border-2 transition flex items-center gap-2 ${audienceVoteUsed
                        ? 'bg-slate-950 text-slate-600 border-slate-800 cursor-not-allowed'
                        : 'bg-blue-950 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border-amber-400 shadow-lg shadow-amber-500/15'
                      }`}
                    title='Voice: "Audience vote"'
                  >
                    <Users className="w-4 h-4" />
                    <span>Audience Vote (QR + AI)</span>
                    {audienceVoteUsed && (
                      <span className="absolute inset-0 flex items-center justify-center text-rose-500 font-black text-2xl">
                        ✕
                      </span>
                    )}
                  </button>
                </div>

                {/* Walk Away Button (Opens Confirmation Modal with Red Cancel Button) */}
                <button
                  type="button"
                  onClick={() => requestConfirmAction('WALK_AWAY')}
                  className="px-4 py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-800 text-rose-200 border border-rose-500/40 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition"
                >
                  <LogOut className="w-4 h-4" />
                  Walk Away ({formatMoney(previousWonAmount, config.currencySymbol)})
                </button>
              </div>

              {/* PHONE A FRIEND FLOATING 1:10 COUNTDOWN BANNER */}
              {phoneTimerActive && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/25 via-blue-950 to-amber-500/25 border-2 border-amber-400 flex items-center justify-between shadow-2xl animate-pulseGlow">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
                      <PhoneCall className="w-6 h-6 animate-bounce" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                        📞 Calling Friend in Progress...
                      </p>
                      <p className="text-xs text-slate-300">
                        Ask your friend the question before the timer hits 00:00!
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-3xl sm:text-4xl font-black px-4 py-1.5 rounded-xl bg-slate-950 border ${phoneSecondsLeft <= 10
                          ? 'text-rose-400 border-rose-500 animate-ping'
                          : 'text-amber-400 border-amber-400/50'
                        }`}
                    >
                      {String(Math.floor(phoneSecondsLeft / 60)).padStart(2, '0')}:
                      {String(phoneSecondsLeft % 60).padStart(2, '0')}
                    </span>
                    <button
                      onClick={() => setPhoneTimerActive(false)}
                      className="text-xs text-slate-400 hover:text-white underline"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* CENTER STUDIO STAGE INFO OR CONGRATULATIONS BANNER */}
              {stage === 'CONGRATULATIONS_STEP' ? (
                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-emerald-950/90 via-slate-900 to-slate-950 border-2 border-emerald-400 text-center space-y-4 shadow-2xl">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-400">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-300">
                    Question {currentLevelIdx + 1} Verified Correct!
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-black text-white">
                    🎉 CONGRATULATIONS! 🎉
                  </h2>
                  <p className="text-lg text-amber-300 font-bold">
                    {contestantName} (#{contestantNumber}) now has{' '}
                    <span className="text-2xl font-black text-emerald-400">
                      {formatMoney(currentQuestionPrize, config.currencySymbol)}
                    </span>
                    !
                  </p>
                  <p className="text-xs text-slate-400">
                    Host: Say <strong className="text-white">&quot;Continue&quot;</strong> /{' '}
                    <strong className="text-white">&quot;Next Question&quot;</strong> or{' '}
                    <strong className="text-rose-300">&quot;Walk Away&quot;</strong> (or click below):
                  </p>
                  <div className="flex flex-wrap justify-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => requestConfirmAction('WALK_AWAY')}
                      className="px-6 py-3.5 rounded-2xl bg-slate-800 hover:bg-rose-900/80 text-rose-200 border border-rose-500/40 font-bold text-sm uppercase tracking-wider transition"
                    >
                      Walk Away with {formatMoney(currentQuestionPrize, config.currencySymbol)}
                    </button>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-sm uppercase tracking-wider hover:brightness-110 transition shadow-lg shadow-emerald-500/30"
                    >
                      Next Question (For {formatMoney(ladder[currentLevelIdx + 1], config.currencySymbol)}) →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 text-center space-y-2">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-widest">
                    <span>Question {currentLevelIdx + 1} of 10</span>
                    <span>•</span>
                    <span>{currentQuestion.category}</span>
                    <span>•</span>
                    <span className="text-white font-black">
                      For {formatMoney(currentQuestionPrize, config.currencySymbol)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Voice Commands:{' '}
                    <span className="text-amber-300 font-semibold">
                      &quot;Computer, lock option A/B/C/D&quot;
                    </span>{' '}
                    (Yellow) →{' '}
                    <span className="text-emerald-300 font-semibold">
                      &quot;Final answer A/B/C/D&quot;
                    </span>{' '}
                    (Green)
                  </p>
                </div>
              )}

              {/* ICONIC MILLIONAIRE LOWER-THIRD QUESTION & 4 OPTIONS */}
              <div className="space-y-4">
                <div className="relative p-0.5 rounded-3xl bg-gradient-to-r from-amber-500/70 via-blue-400/70 to-amber-500/70 shadow-2xl">
                  <div className="bg-gradient-to-b from-slate-900 via-blue-950 to-slate-950 rounded-[22px] px-6 py-6 sm:py-8 text-center">
                    <p className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                      {currentQuestion.question}
                    </p>
                  </div>
                </div>

                {/* 4 Options Grid (A, B, C, D) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(['A', 'B', 'C', 'D'] as OptionKey[]).map((key) => {
                    const isRemoved = removedOptions.includes(key);
                    const isLocked = lockedOption === key;
                    const isFinalized = finalizedOption === key;
                    const isCorrectAnswer = currentQuestion.answer === key;

                    let boxClasses =
                      'bg-slate-900/95 hover:bg-blue-950/90 border-2 border-blue-400/50 text-white';
                    let badgeClasses = 'bg-blue-950 text-amber-400 border border-amber-400/40';

                    if (isRemoved) {
                      boxClasses =
                        'bg-slate-950/40 border-2 border-slate-800/50 text-slate-700 cursor-not-allowed opacity-35';
                      badgeClasses = 'bg-slate-900 text-slate-700';
                    } else if (answerOutcome === 'WRONG' && isFinalized) {
                      boxClasses =
                        'bg-gradient-to-r from-rose-600 to-red-600 border-2 border-rose-300 text-white shadow-xl shadow-rose-600/40';
                      badgeClasses = 'bg-rose-950 text-white';
                    } else if (answerOutcome === 'WRONG' && isCorrectAnswer) {
                      boxClasses =
                        'bg-gradient-to-r from-emerald-600 to-green-500 border-2 border-emerald-200 text-slate-950 font-black animate-pulse';
                      badgeClasses = 'bg-slate-950 text-emerald-400';
                    } else if (isFinalized) {
                      boxClasses =
                        'bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-500 border-2 border-white text-slate-950 font-black shadow-xl shadow-emerald-500/40';
                      badgeClasses = 'bg-slate-950 text-emerald-400';
                    } else if (isLocked) {
                      boxClasses =
                        'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-2 border-white text-slate-950 font-black shadow-xl shadow-amber-500/40 animate-pulseGlow';
                      badgeClasses = 'bg-slate-950 text-amber-400';
                    }

                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={isRemoved || finalizedOption !== null || stage !== 'PLAYING'}
                        onClick={() => handleLockOption(key)}
                        onDoubleClick={() => handleFinalAnswer(key)}
                        className={`group relative flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-200 text-left ${boxClasses}`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-xl font-black text-base flex items-center justify-center shrink-0 ${badgeClasses}`}
                          >
                            {key}:
                          </span>
                          <span className="text-base sm:text-lg font-bold">
                            {isRemoved ? '— Removed —' : currentQuestion.options[key]}
                          </span>
                        </div>

                        {isLocked && !isFinalized && (
                          <span className="ml-2 px-2.5 py-1 rounded-lg bg-slate-950/90 text-amber-300 text-[11px] font-extrabold uppercase tracking-wider shrink-0">
                            Locked
                          </span>
                        )}
                        {isFinalized && (
                          <span className="ml-2 px-2.5 py-1 rounded-lg bg-slate-950/90 text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider shrink-0">
                            Final
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Mouse/Touch Action Bar when an Option is Locked in Yellow */}
                {stage === 'PLAYING' && lockedOption && !finalizedOption && (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-500/15 border border-amber-400/50">
                    <div className="text-xs sm:text-sm text-amber-200">
                      Option <strong className="text-amber-400 font-black">{lockedOption}</strong> is highlighted in{' '}
                      <strong className="text-amber-400">YELLOW</strong>. You can still switch to another option, or confirm{' '}
                      <strong className="text-emerald-400">Final Answer</strong>!
                    </div>
                    <button
                      type="button"
                      onClick={() => handleFinalAnswer(lockedOption)}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-400 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider hover:brightness-110 transition shadow-lg shadow-emerald-500/30"
                    >
                      ✓ Final Answer {lockedOption}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT 4 COLUMNS: 10-STEP MILLIONAIRE PRIZE TREE */}
            <div className="lg:col-span-4 bg-slate-900/90 border-2 border-amber-500/30 rounded-3xl p-5 flex flex-col justify-between shadow-2xl">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-amber-400">
                      Prize Money Ladder
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      10 Questions • Progressive Difficulty
                    </p>
                  </div>
                  <Coins className="w-5 h-5 text-amber-400" />
                </div>

                <div className="space-y-1.5">
                  {[...ladder].reverse().map((amt, revIdx) => {
                    const qIdx = 9 - revIdx;
                    const qNum = qIdx + 1;
                    const isCurrent = qIdx === currentLevelIdx;
                    const isPassed = qIdx < currentLevelIdx;
                    const isJackpot = qNum === 10;

                    return (
                      <div
                        key={qNum}
                        className={`flex items-center justify-between px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm transition ${isCurrent
                            ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black shadow-lg shadow-amber-500/25 scale-[1.02]'
                            : isPassed
                              ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/30'
                              : isJackpot
                                ? 'bg-slate-950/90 text-amber-300 border border-amber-500/30'
                                : 'bg-slate-950/50 text-slate-400 border border-slate-800/60'
                          }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-6 text-right font-mono">{qNum}</span>
                          <span>•</span>
                          <span>{isPassed ? '✓' : isCurrent ? '▶' : '♦'}</span>
                        </span>
                        <span className="font-mono tracking-wide">
                          {formatMoney(amt, config.currencySymbol)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Voice Reference Card */}
              <div className="mt-4 p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <p className="font-bold text-amber-300 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Host Voice Prompts:
                </p>
                <p>• &quot;Generate&quot; or &quot;Spin&quot; → &quot;Enter name&quot;</p>
                <p>• &quot;Computer, lock option A / B / C / D&quot;</p>
                <p>• &quot;Final answer A / B / C / D&quot;</p>
                <p>• &quot;Computer, remove two options&quot;</p>
                <p>• &quot;Friend is being called&quot; (1m 10s)</p>
                <p>• &quot;Audience vote&quot; / &quot;Walk away&quot;</p>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 4: WALKED AWAY SCREEN */}
        {stage === 'WALKED_AWAY' && (
          <div className="max-w-xl w-full mx-auto bg-slate-900/95 border-2 border-amber-400 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-400">
              <Award className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-amber-500/20 text-amber-300">
                Contestant #{contestantNumber} • {contestantName}
              </span>
              <h2 className="text-3xl font-black text-white">
                You Successfully Walked Away!
              </h2>
              <p className="text-sm text-slate-300">
                Wise decision at Question {currentLevelIdx + 1}! Your prize winnings have been recorded:
              </p>
            </div>

            <div className="py-6 px-4 rounded-2xl bg-slate-950 border-2 border-amber-500/50">
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">
                Total Amount Won
              </p>
              <p className="text-4xl sm:text-5xl font-black text-amber-400">
                {formatMoney(
                  leaderboard[0]?.amountWon ?? previousWonAmount,
                  config.currencySymbol
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetForNewContestant}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25"
            >
              <RefreshCw className="w-5 h-5" />
              Refresh for Next Contestant
            </button>
          </div>
        )}

        {/* STAGE 5: LOST GAME SCREEN */}
        {stage === 'LOST_GAME' && (
          <div className="max-w-xl w-full mx-auto bg-slate-900/95 border-2 border-rose-500/60 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-rose-500/20 border-2 border-rose-400 flex items-center justify-center mx-auto text-rose-400">
              <XCircle className="w-11 h-11" />
            </div>

            <div className="space-y-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-widest bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Contestant ID #{contestantNumber} • {contestantName}
              </span>
              <h2 className="text-3xl font-black text-white">
                Oh No! That Answer Was Incorrect
              </h2>
              {currentQuestion && (
                <p className="text-sm text-emerald-300 font-semibold">
                  Correct Answer: Option {currentQuestion.answer} —{' '}
                  {currentQuestion.options[currentQuestion.answer]}
                </p>
              )}
            </div>

            <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-500/40 space-y-1">
              <p className="text-xs uppercase tracking-widest text-rose-300">
                Amount Lost at Stage {currentLevelIdx + 1}
              </p>
              <p className="text-3xl sm:text-4xl font-black text-rose-400">
                {formatMoney(
                  currentLevelIdx > 0 ? ladder[currentLevelIdx - 1] : currentQuestionPrize,
                  config.currencySymbol
                )}
              </p>
              <p className="text-xs text-slate-300 pt-2">
                Thank you for playing, <strong className="text-white">{contestantName}</strong> (ID{' '}
                <strong className="text-amber-300">#{contestantNumber}</strong>)! Try again next time — see you again!
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetForNewContestant}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25"
            >
              <RefreshCw className="w-5 h-5" />
              New Contestant / Refresh Studio
            </button>
          </div>
        )}

        {/* STAGE 6: GRAND JACKPOT WINNER + GIANT BANK CHECK */}
        {stage === 'WON_JACKPOT' && (
          <div className="max-w-4xl w-full mx-auto space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-black uppercase tracking-widest animate-bounce">
                <Sparkles className="w-4 h-4" />
                ALL 10 QUESTIONS ANSWERED CORRECTLY!
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-400">
                🏆 WINNER #{contestantNumber} — {contestantName.toUpperCase()} 🏆
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Host can also say <em>&quot;[Name] has won {config.maxPrize} {config.currencyName}&quot;</em> or edit the name directly on the check below:
              </p>
            </div>

            {/* GIANT PRESENTATION WINNER CHECK (CHEQUE) */}
            <div className="relative rounded-3xl p-1 bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 shadow-[0_0_60px_rgba(234,179,8,0.45)]">
              <div className="rounded-[22px] bg-gradient-to-br from-amber-50 via-yellow-50 to-emerald-50 text-slate-900 p-6 sm:p-10 border-4 border-dashed border-amber-700/40 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-300 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center font-black text-2xl">
                      {config.currencySymbol}
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black uppercase tracking-wider text-slate-900">
                        WHO WANTS TO BE A MILLIONAIRE BANK
                      </h3>
                      <p className="text-xs font-semibold text-slate-600">
                        OFFICIAL GRAND PRIZE WINNER PRESENTATION CHEQUE • ID #{contestantNumber}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase text-slate-500 block">
                      DATE ISSUED
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-800 border-b border-slate-400 px-2">
                      {new Date().toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-8 space-y-1">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block">
                      PAY TO THE ORDER OF (WINNER NAME):
                    </label>
                    <input
                      type="text"
                      value={contestantName}
                      onChange={(e) => setContestantName(e.target.value)}
                      className="w-full text-2xl sm:text-4xl font-black text-slate-900 bg-transparent border-b-2 border-slate-800 focus:outline-none focus:border-amber-600 py-1 font-serif italic"
                    />
                  </div>

                  <div className="md:col-span-4 bg-emerald-900 text-amber-300 rounded-2xl p-4 text-center border-2 border-amber-400 shadow-inner">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-200 block">
                      GRAND PRIZE AMOUNT
                    </span>
                    <span className="text-3xl sm:text-4xl font-black font-mono">
                      {formatMoney(config.maxPrize, config.currencySymbol)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-slate-300">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500">
                      STATUS: VERIFIED 10/10 QUESTIONS CORRECT
                    </p>
                    <p className="font-mono text-xs text-slate-600 mt-1">
                      routing: 000{contestantNumber} • • • 10000 • • • {new Date().getFullYear()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif italic text-xl font-bold text-slate-800 border-b border-slate-600 px-6">
                      Studio Host &amp; Chief Adjudicator
                    </p>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      AUTHORIZED SIGNATURE
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  soundFX.playJackpotWinner();
                  confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
                }}
                className="px-6 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-sm border border-amber-400/40 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Replay Winner Sound &amp; Confetti
              </button>
              <button
                type="button"
                onClick={handleResetForNewContestant}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-sm uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30"
              >
                <RefreshCw className="w-4 h-4" />
                Play Again / Next Contestant
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ==================== CONFIRMATION MODAL (WALK AWAY, 50:50, PHONE FRIEND, AUDIENCE VOTE) ==================== */}
      {pendingAction !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-400">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">
                {getConfirmModalCopy(pendingAction).title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {getConfirmModalCopy(pendingAction).desc}
              </p>
              <p className="text-xs text-amber-300 pt-1">
                Voice: Say <strong>&quot;Confirm&quot;</strong> / <strong>&quot;Yes&quot;</strong> or{' '}
                <strong className="text-rose-400">&quot;Cancel&quot;</strong>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {/* RED CANCEL BUTTON */}
              <button
                type="button"
                onClick={handleCancelPendingAction}
                className="flex-1 py-3.5 px-5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm uppercase tracking-wider transition shadow-lg shadow-rose-600/30"
              >
                ✕ Cancel
              </button>

              {/* CONFIRM BUTTON */}
              <button
                type="button"
                onClick={handleConfirmPendingAction}
                className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-sm uppercase tracking-wider hover:brightness-110 transition shadow-lg shadow-emerald-500/30"
              >
                {getConfirmModalCopy(pendingAction).confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== AUDIENCE & SYSTEM AI VOTE MODAL (QR CODE -> 20s BAR GRAPH) ==================== */}
      {audienceModalPhase !== 'CLOSED' && currentQuestion && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400">
                  {audienceModalPhase === 'VOTING' ? (
                    <QrCode className="w-6 h-6" />
                  ) : (
                    <BarChart3 className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white">
                    {audienceModalPhase === 'VOTING'
                      ? 'Scan QR Code to Vote • System AI Voting Active!'
                      : 'Official Audience & System AI Vote Graph'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {audienceModalPhase === 'VOTING'
                      ? `System AI has voted for the most suitable answer. Scan the QR code to add audience votes!`
                      : `Auto-closing graph in ${audienceGraphSecondsLeft}s — Host can now say "Computer, lock option..."`}
                  </p>
                </div>
              </div>

              <span className="px-3.5 py-1.5 rounded-xl bg-slate-950 border border-amber-400/50 font-mono font-black text-xl text-amber-400">
                {audienceModalPhase === 'VOTING'
                  ? `${audienceVoteSecondsLeft}s`
                  : `${audienceGraphSecondsLeft}s`}
              </span>
            </div>

            {audienceModalPhase === 'VOTING' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                {/* Scannable QR Code */}
                <div className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-xl">
                  <QRCodeSVG value={qrVoteUrl} size={200} level="M" includeMargin={false} />
                  <p className="text-xs font-bold text-slate-800 mt-3 text-center break-all">
                    {qrVoteUrl}
                  </p>
                </div>

                {/* Live Incoming Count & System AI Vote Controls */}
                <div className="space-y-3.5">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Total Votes Recorded (System AI + QR)
                    </p>
                    <p className="text-4xl font-black text-emerald-400 mt-1">
                      {totalAudienceVotes}
                    </p>
                    {systemRecommendedOpt && (
                      <p className="text-xs text-amber-300 font-semibold mt-1 flex items-center justify-center gap-1">
                        <Bot className="w-3.5 h-3.5" />
                        System AI Pick: Option {systemRecommendedOpt}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleAddSystemAIVote}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-950 hover:bg-blue-900 text-amber-300 border border-amber-400/40 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
                  >
                    <Bot className="w-4 h-4" />
                    + Boost System AI Suitable Answer Vote
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        disabled={removedOptions.includes(k)}
                        onClick={() => handleForceAudienceLeader(k)}
                        className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-bold border border-slate-700 transition disabled:opacity-30"
                      >
                        Audience Picks {k}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAudienceModalPhase('GRAPH');
                      setAudienceGraphSecondsLeft(config.audienceGraphDuration || 20);
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider"
                  >
                    Show Vote Graph Now →
                  </button>
                </div>
              </div>
            ) : (
              /* BAR GRAPH OF AUDIENCE + SYSTEM VOTES (Displayed for 20 seconds) */
              <div className="space-y-5">
                <div className="grid grid-cols-4 gap-4 items-end h-60 pt-6 px-4 bg-slate-950/90 rounded-2xl border border-slate-800">
                  {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => {
                    const count = audienceVotes[k] || 0;
                    const pct =
                      totalAudienceVotes > 0 ? Math.round((count / totalAudienceVotes) * 100) : 0;
                    const isSystemPick = systemRecommendedOpt === k;
                    return (
                      <div key={k} className="flex flex-col items-center justify-end h-full">
                        {isSystemPick && (
                          <span className="mb-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-[10px] font-black uppercase flex items-center gap-1">
                            <Bot className="w-3 h-3" />
                            System Pick
                          </span>
                        )}
                        <span className="text-xs sm:text-sm font-black text-amber-300 mb-1">
                          {pct}% ({count})
                        </span>
                        <div className="w-full max-w-[64px] bg-slate-900 rounded-t-xl overflow-hidden flex items-end h-36 border border-slate-800">
                          <div
                            style={{ height: `${Math.max(pct, 6)}%` }}
                            className={`w-full rounded-t-lg transition-all duration-500 ${isSystemPick
                                ? 'bg-gradient-to-t from-emerald-600 via-emerald-400 to-teal-300'
                                : 'bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-300'
                              }`}
                          />
                        </div>
                        <span className="mt-2 font-black text-base text-white">Option {k}</span>
                        <span className="text-[11px] text-slate-400 truncate max-w-full">
                          {currentQuestion.options[k]}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-400">
                    Total Votes (Audience + System AI):{' '}
                    <strong className="text-white">{totalAudienceVotes}</strong>
                    {systemRecommendedOpt && (
                      <span className="ml-2 text-emerald-400 font-bold">
                        • System AI recommends Option {systemRecommendedOpt}
                      </span>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setAudienceModalPhase('CLOSED')}
                    className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold uppercase"
                  >
                    Close Graph ({audienceGraphSecondsLeft}s)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== LEADERBOARD MODAL ==================== */}
      {showLeaderboardModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border-2 border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-amber-400 flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Studio Contestant Leaderboard
              </h3>
              <button
                onClick={() => setShowLeaderboardModal(false)}
                className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Close
              </button>
            </div>

            {leaderboard.length === 0 ? (
              <p className="py-10 text-center text-slate-400 text-sm">
                No contestant records yet. Complete a game to see winners and contestants here!
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800">
                {leaderboard.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 px-2 flex items-center justify-between text-sm"
                  >
                    <div>
                      <span className="font-mono font-bold text-amber-400 mr-2">
                        #{item.contestantNumber}
                      </span>
                      <span className="font-bold text-white">{item.contestantName}</span>
                      <span className="ml-2 text-xs text-slate-400">
                        (Q{item.levelReached}/10 • {item.status.replace('_', ' ')})
                      </span>
                    </div>
                    <span className="font-mono font-black text-emerald-400">
                      {formatMoney(item.amountWon, config.currencySymbol)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
