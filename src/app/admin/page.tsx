'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BUILTIN_CATEGORIES,
  clearLeaderboard,
  DEFAULT_CONFIG,
  DEFAULT_QUESTION_BANK,
  formatMoney,
  getPrizeLadder,
  loadConfig,
  loadLeaderboard,
  loadQuestionBank,
  saveConfig,
  saveQuestionBank,
} from '@/lib/questions';
import { Category, GameConfig, LeaderboardEntry, OptionKey, Question } from '@/lib/types';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Coins,
  Hash,
  Layers,
  Lock,
  LogOut,
  Plus,
  PlusCircle,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin2026@@';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'prize' | 'ai' | 'questions' | 'leaderboard'>('prize');
  const [config, setConfig] = useState<GameConfig>(DEFAULT_CONFIG);
  const [questions, setQuestions] = useState<Question[]>(DEFAULT_QUESTION_BANK);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [savedBanner, setSavedBanner] = useState('');

  // Custom Topic input
  const [customTopicInput, setCustomTopicInput] = useState('');

  // AI Generation state
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState('');

  // Question Filter & New Question Form
  const [filterLevel, setFilterLevel] = useState<number | 'ALL'>('ALL');
  const [filterCategory, setFilterCategory] = useState<Category | 'ALL'>('ALL');
  const [newQ, setNewQ] = useState<{
    level: number;
    category: Category;
    question: string;
    A: string;
    B: string;
    C: string;
    D: string;
    answer: OptionKey;
    closeOption: OptionKey;
  }>({
    level: 1,
    category: 'Nigeria',
    question: '',
    A: '',
    B: '',
    C: '',
    D: '',
    answer: 'B',
    closeOption: 'A',
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const auth = sessionStorage.getItem('wwtbam_admin_auth');
      if (auth === 'true') setIsAuthenticated(true);
      setConfig(loadConfig());
      setQuestions(loadQuestionBank());
      setLeaderboard(loadLeaderboard());
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === ADMIN_USER && password === ADMIN_PASS) {
      setIsAuthenticated(true);
      setLoginError('');
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('wwtbam_admin_auth', 'true');
      }
    } else {
      setLoginError('Invalid username or password. Access denied.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('wwtbam_admin_auth');
    }
  };

  const showToast = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(''), 3500);
  };

  const handleSaveConfig = () => {
    const minN = Math.max(1, Number(config.minContestantNumber) || 1);
    const maxN = Math.max(minN, Number(config.maxContestantNumber) || 125);
    const normalized = {
      ...config,
      minContestantNumber: minN,
      maxContestantNumber: maxN,
    };
    setConfig(normalized);
    saveConfig(normalized);
    showToast('Game configuration, contestant search range, custom topics, and prize ladder saved!');
  };

  const toggleCategory = (cat: Category) => {
    const exists = config.enabledCategories.includes(cat);
    const updated = exists
      ? config.enabledCategories.filter((c) => c !== cat)
      : [...config.enabledCategories, cat];
    if (updated.length === 0) return;
    const nextCfg = { ...config, enabledCategories: updated };
    setConfig(nextCfg);
    saveConfig(nextCfg);
  };

  const handleAddCustomTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customTopicInput.trim();
    if (!cleaned) return;
    const allList = config.allCategories || [...BUILTIN_CATEGORIES];
    if (allList.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      showToast(`Topic "${cleaned}" already exists!`);
      return;
    }
    const nextAll = [...allList, cleaned];
    const nextEnabled = [...config.enabledCategories, cleaned];
    const nextCfg: GameConfig = {
      ...config,
      allCategories: nextAll,
      enabledCategories: nextEnabled,
    };
    setConfig(nextCfg);
    saveConfig(nextCfg);
    setCustomTopicInput('');
    setNewQ((prev) => ({ ...prev, category: cleaned }));
    showToast(`Added and enabled custom topic "${cleaned}"!`);
  };

  const handleRemoveCustomTopic = (topicToRemove: Category) => {
    if (BUILTIN_CATEGORIES.includes(topicToRemove)) return;
    const nextAll = (config.allCategories || BUILTIN_CATEGORIES).filter((c) => c !== topicToRemove);
    let nextEnabled = config.enabledCategories.filter((c) => c !== topicToRemove);
    if (nextEnabled.length === 0) {
      nextEnabled = [BUILTIN_CATEGORIES[0]];
    }
    const nextCfg: GameConfig = {
      ...config,
      allCategories: nextAll,
      enabledCategories: nextEnabled,
    };
    setConfig(nextCfg);
    saveConfig(nextCfg);
    showToast(`Removed custom topic "${topicToRemove}".`);
  };

  const handleGenerateAIQuestions = async (replaceAll: boolean = false) => {
    setIsGeneratingAI(true);
    setAiStatusMsg(
      'Generating 10 broadcast-quality Millionaire questions (Levels 1–10) across your selected topics...'
    );
    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: config.geminiApiKey,
          categories: config.enabledCategories,
          excludeQuestions: questions.map((q) => q.question),
        }),
      });
      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        const updated = replaceAll ? data.questions : [...data.questions, ...questions];
        setQuestions(updated);
        saveQuestionBank(updated);
        setAiStatusMsg(
          `Successfully generated 10 new progressive Millionaire questions (${
            data.source === 'gemini-ai' ? 'via Google Gemini AI' : 'via Built-in Studio AI Engine'
          }) across active topics (${config.enabledCategories.join(', ')})!`
        );
        showToast('10 new Millionaire questions added to the Question Bank!');
      }
    } catch (err) {
      setAiStatusMsg(`Generation error: ${String(err)}`);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleAddManualQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.question.trim() || !newQ.A.trim() || !newQ.B.trim() || !newQ.C.trim() || !newQ.D.trim()) {
      return;
    }
    const created: Question = {
      id: `custom-l${newQ.level}-${Date.now()}`,
      level: newQ.level,
      category: newQ.category,
      question: newQ.question.trim(),
      options: {
        A: newQ.A.trim(),
        B: newQ.B.trim(),
        C: newQ.C.trim(),
        D: newQ.D.trim(),
      },
      answer: newQ.answer,
      closeOption: newQ.closeOption === newQ.answer ? (newQ.answer === 'A' ? 'B' : 'A') : newQ.closeOption,
    };
    const updated = [created, ...questions];
    setQuestions(updated);
    saveQuestionBank(updated);
    setNewQ({
      ...newQ,
      question: '',
      A: '',
      B: '',
      C: '',
      D: '',
    });
    showToast(`Added new Level ${created.level} (${created.category}) question!`);
  };

  const handleDeleteQuestion = (id: string) => {
    const updated = questions.filter((q) => q.id !== id);
    setQuestions(updated);
    saveQuestionBank(updated);
  };

  const handleResetQuestions = () => {
    setQuestions(DEFAULT_QUESTION_BANK);
    saveQuestionBank(DEFAULT_QUESTION_BANK);
    showToast('Question bank restored to default 50+ studio Millionaire questions.');
  };

  const ladder = getPrizeLadder(config.maxPrize);
  const availableCategories =
    config.allCategories && config.allCategories.length > 0
      ? config.allCategories
      : BUILTIN_CATEGORIES;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
        <div className="w-full max-w-md bg-slate-900/90 border-2 border-amber-500/40 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Studio Game
            </Link>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Restricted Access
            </span>
          </div>

          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto mb-3 text-amber-400">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">Admin Control Login</h1>
            <p className="text-xs text-slate-400 mt-1">
              Authorized Administrator Only
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                autoComplete="off"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-amber-400 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="off"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-amber-400 focus:outline-none"
                required
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 bg-rose-950/60 border border-rose-500/40 rounded-lg p-2.5">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black uppercase tracking-wider hover:brightness-110 transition shadow-lg shadow-amber-500/20"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredQuestions = questions.filter((q) => {
    if (filterLevel !== 'ALL' && q.level !== filterLevel) return false;
    if (filterCategory !== 'ALL' && q.category !== filterCategory) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 text-white p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white">
                Millionaire Studio — Admin Control Center
              </h1>
              <p className="text-xs text-slate-400">
                Manage Highest Prize Money, Contestant Number Range, Custom Topics, AI Questions &amp; Records
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 transition flex items-center gap-2 shadow-lg shadow-amber-500/20"
            >
              <ArrowLeft className="w-4 h-4" />
              Launch Studio Game
            </Link>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-950/80 text-slate-300 hover:text-rose-300 border border-slate-700 text-sm flex items-center gap-1.5 transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {savedBanner && (
          <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400 text-emerald-200 flex items-center gap-2 text-sm font-semibold animate-pulse">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            {savedBanner}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { id: 'prize', label: 'Prize, Range & Topics', icon: Coins },
            { id: 'ai', label: 'AI Question Generator', icon: Bot },
            { id: 'questions', label: `Question Bank (${questions.length})`, icon: Layers },
            { id: 'leaderboard', label: `Leaderboard (${leaderboard.length})`, icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-bold text-sm border transition ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                    : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-amber-500/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: PRIZE MONEY, CONTESTANT RANGE, CUSTOM TOPICS & TIMERS */}
        {activeTab === 'prize' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6">
              <div>
                <h2 className="text-lg font-extrabold text-amber-400 flex items-center gap-2">
                  <Coins className="w-5 h-5" />
                  Reusable Highest Prize Money Configuration
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Change the top jackpot prize at any time (e.g. ₦100, ₦10,000, ₦100,000, or ₦1,000,000). The 10-question prize ladder automatically scales from 10% (Question 1) to 100% (Question 10).
                </p>
              </div>

              {/* Quick Prize Presets */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Quick Jackpot Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {[100, 1000, 5000, 10000, 50000, 100000, 500000, 1000000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setConfig({ ...config, maxPrize: amt })}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                        config.maxPrize === amt
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-amber-400/50'
                      }`}
                    >
                      {formatMoney(amt, config.currencySymbol)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Highest Prize Money (Q10)
                  </label>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={config.maxPrize}
                    onChange={(e) =>
                      setConfig({ ...config, maxPrize: Math.max(10, Number(e.target.value) || 10000) })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-amber-400 font-bold text-lg focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Currency Symbol
                  </label>
                  <input
                    type="text"
                    value={config.currencySymbol}
                    onChange={(e) => setConfig({ ...config, currencySymbol: e.target.value || '₦' })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    Currency Name (Spoken)
                  </label>
                  <input
                    type="text"
                    value={config.currencyName}
                    onChange={(e) => setConfig({ ...config, currencyName: e.target.value || 'Naira' })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* RANDOM CONTESTANT NUMBER SEARCH RANGE (e.g. 1 - 125) */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
                    <Hash className="w-4 h-4" />
                    Contestant Random Search Number Range
                  </h3>
                  <p className="text-xs text-slate-400">
                    Set the number range used when clicking the <strong>&quot;Search&quot;</strong> button at the start of the game (for example, from <strong>1</strong> to <strong>125</strong>).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                      Minimum Number (From)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={config.minContestantNumber ?? 1}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          minContestantNumber: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                      Maximum Number (To)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={config.maxContestantNumber ?? 125}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          maxContestantNumber: Math.max(1, Number(e.target.value) || 125),
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-amber-400 font-bold focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* ADD & SELECT TOPICS / CATEGORIES MANUALLY */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
                      <Tag className="w-4 h-4" />
                      Game Topics &amp; Custom Categories
                    </h3>
                    <p className="text-xs text-slate-400">
                      Type to add any new topic manually (e.g. &quot;Nigerian Sports&quot;, &quot;Afrobeats&quot;, &quot;Church History&quot;). Selected topics (green) are used in the game and AI generator!
                    </p>
                  </div>
                </div>

                {/* Add New Topic Input */}
                <form onSubmit={handleAddCustomTopic} className="flex gap-2">
                  <input
                    type="text"
                    value={customTopicInput}
                    onChange={(e) => setCustomTopicInput(e.target.value)}
                    placeholder="Type a new topic (e.g. Nigerian Sports, Afrobeats, World History)..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Add Topic
                  </button>
                </form>

                {/* Active Topics Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {availableCategories.map((cat) => {
                    const enabled = config.enabledCategories.includes(cat);
                    const isCustom = !BUILTIN_CATEGORIES.includes(cat);
                    return (
                      <div
                        key={cat}
                        className={`inline-flex items-center rounded-xl text-xs font-bold border transition ${
                          enabled
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                            : 'bg-slate-950 text-slate-500 border-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className="px-3.5 py-2 flex items-center gap-1.5"
                        >
                          <span>{enabled ? '✓' : '+'}</span>
                          <span>{cat}</span>
                          {isCustom && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                              Custom
                            </span>
                          )}
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomTopic(cat)}
                            className="pr-2.5 pl-1 py-2 text-slate-400 hover:text-rose-400"
                            title={`Remove custom topic ${cat}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Lifeline Timers */}
              <div className="pt-4 border-t border-slate-800">
                <h3 className="text-sm font-bold text-white mb-3">
                  Lifeline Countdown Timers (Seconds)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Phone a Friend (Default: 70s = 1m 10s)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={config.phoneFriendDuration}
                      onChange={(e) =>
                        setConfig({ ...config, phoneFriendDuration: Number(e.target.value) || 70 })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Audience QR Voting Timer (Default: 25s)
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={180}
                      value={config.audienceVoteDuration}
                      onChange={(e) =>
                        setConfig({ ...config, audienceVoteDuration: Number(e.target.value) || 25 })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Audience Graph Display (Default: 20s)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={config.audienceGraphDuration}
                      onChange={(e) =>
                        setConfig({ ...config, audienceGraphDuration: Number(e.target.value) || 20 })
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveConfig}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <Save className="w-5 h-5" />
                Save Game, Range, Topics &amp; Prize Configuration
              </button>
            </div>

            {/* Live 10-Step Prize Ladder Preview */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-1">
                  10-Question Prize Ladder Preview
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Question 1 ({formatMoney(ladder[0], config.currencySymbol)}) to Question 10 ({formatMoney(ladder[9], config.currencySymbol)})
                </p>

                <div className="space-y-2">
                  {[...ladder].reverse().map((amount, revIdx) => {
                    const qNum = 10 - revIdx;
                    const isTop = qNum === 10;
                    const isMilestone = qNum === 5;
                    return (
                      <div
                        key={qNum}
                        className={`flex items-center justify-between px-4 py-2 rounded-xl border text-sm font-bold ${
                          isTop
                            ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md'
                            : isMilestone
                              ? 'bg-blue-950/90 text-amber-300 border-amber-500/40'
                              : 'bg-slate-950/70 text-slate-200 border-slate-800'
                        }`}
                      >
                        <span>
                          Q{qNum} {isTop ? '• JACKPOT' : isMilestone ? '• MIDWAY' : ''}
                        </span>
                        <span>{formatMoney(amount, config.currencySymbol)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300">
                <span className="text-amber-400 font-bold block mb-1">
                  Active Contestant Search Range:
                </span>
                Random number generator searches between{' '}
                <strong className="text-white">{config.minContestantNumber ?? 1}</strong> and{' '}
                <strong className="text-white">{config.maxContestantNumber ?? 125}</strong>.
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AI QUESTION GENERATOR & GUIDE */}
        {activeTab === 'ai' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    AI Question Generator (Levels 1 – 10)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Generates authentic broadcast-quality Millionaire questions across your active topics: {config.enabledCategories.join(', ')}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Optional: Google Gemini API Key (For Unlimited Cloud LLM Questions)
                </label>
                <input
                  type="password"
                  value={config.geminiApiKey}
                  onChange={(e) => {
                    const next = { ...config, geminiApiKey: e.target.value };
                    setConfig(next);
                    saveConfig(next);
                  }}
                  placeholder="AIzaSy... (Leave blank to use Built-in Studio AI Generator)"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-400 focus:outline-none"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">
                  With a Gemini API key, the AI generates custom high-stakes questions tailored to every custom topic you add. Without a key, our Built-in Studio AI Engine generates rich, broadcast-vibe Millionaire sets immediately!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  disabled={isGeneratingAI}
                  onClick={() => handleGenerateAIQuestions(false)}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-sm uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isGeneratingAI ? 'animate-spin' : ''}`} />
                  {isGeneratingAI ? 'Generating...' : 'Generate & Add 10 AI Questions'}
                </button>
                <button
                  type="button"
                  disabled={isGeneratingAI}
                  onClick={() => handleGenerateAIQuestions(true)}
                  className="py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider border border-slate-700 transition"
                >
                  Replace Bank with Fresh AI Set
                </button>
              </div>

              {aiStatusMsg && (
                <div className="p-4 rounded-2xl bg-blue-950/70 border border-blue-400/40 text-xs text-blue-200">
                  {aiStatusMsg}
                </div>
              )}
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-extrabold text-amber-400">
                Authentic &quot;Who Wants to Be a Millionaire&quot; Studio Design
              </h3>
              <ul className="space-y-3 text-xs text-slate-300 leading-relaxed">
                <li className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <strong className="text-white block mb-0.5">1. True Broadcast Phrasing &amp; Intrigue:</strong>
                  Every level from <code className="text-amber-300">Level 1</code> to <code className="text-amber-300">Level 10</code> is crafted with rich context and clever twists.
                </li>
                <li className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <strong className="text-white block mb-0.5">2. Custom Admin Topics Support:</strong>
                  Any topic you add in the first tab (or assign to a custom question) is automatically included when building a 10-question game session whenever that topic is enabled.
                </li>
                <li className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <strong className="text-white block mb-0.5">3. Smart 50:50 &amp; System Audience Voting:</strong>
                  Every question tracks both <code className="text-emerald-300">answer</code> and <code className="text-amber-300">closeOption</code> so 50:50 leaves a genuine dilemma and the System AI Audience can cast realistic votes on the graph.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 3: QUESTION BANK MANAGEMENT */}
        {activeTab === 'questions' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddManualQuestion}
              className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  Add a Custom Question to LocalStorage Bank
                </h2>
                <button
                  type="button"
                  onClick={handleResetQuestions}
                  className="text-xs text-slate-400 hover:text-amber-400 underline"
                >
                  Restore Default 50+ Studio Question Pool
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Difficulty Level (1 - 10)</label>
                  <select
                    value={newQ.level}
                    onChange={(e) => setNewQ({ ...newQ, level: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        Level {lvl} ({formatMoney(ladder[lvl - 1], config.currencySymbol)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Topic / Category</label>
                  <select
                    value={newQ.category}
                    onChange={(e) => setNewQ({ ...newQ, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Correct Answer</label>
                  <select
                    value={newQ.answer}
                    onChange={(e) => setNewQ({ ...newQ, answer: e.target.value as OptionKey })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-emerald-400 font-bold text-sm"
                  >
                    {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => (
                      <option key={k} value={k}>
                        Option {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">50:50 Close Option Kept</label>
                  <select
                    value={newQ.closeOption}
                    onChange={(e) => setNewQ({ ...newQ, closeOption: e.target.value as OptionKey })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-amber-400 font-bold text-sm"
                  >
                    {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => (
                      <option key={k} value={k}>
                        Option {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <input
                  type="text"
                  value={newQ.question}
                  onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
                  placeholder="Enter Millionaire-style question text..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => (
                  <input
                    key={k}
                    type="text"
                    value={newQ[k]}
                    onChange={(e) => setNewQ({ ...newQ, [k]: e.target.value })}
                    placeholder={`Option ${k}`}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                    required
                  />
                ))}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-amber-400 transition"
              >
                + Save Question to Bank
              </button>
            </form>

            {/* Filter & Question List */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-white">
                  Saved Question Pool ({filteredQuestions.length} matching)
                </h3>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={filterLevel}
                    onChange={(e) =>
                      setFilterLevel(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
                    }
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="ALL">All Levels (1–10)</option>
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((l) => (
                      <option key={l} value={l}>
                        Level {l}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    <option value="ALL">All Topics</option>
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {filteredQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold">
                          Level {q.level} ({formatMoney(ladder[q.level - 1] || 1000, config.currencySymbol)})
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 font-semibold">
                          {q.category}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white">{q.question}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                        {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => (
                          <span
                            key={k}
                            className={
                              q.answer === k
                                ? 'text-emerald-400 font-bold'
                                : q.closeOption === k
                                  ? 'text-amber-300'
                                  : ''
                            }
                          >
                            {k}: {q.options[k]}{' '}
                            {q.answer === k ? '(✓ Answer)' : q.closeOption === k ? '(50:50 Keep)' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 self-end sm:self-center"
                      title="Delete question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LEADERBOARD & CONTESTANT RECORDS */}
        {activeTab === 'leaderboard' && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-amber-400 flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Saved Contestant Records &amp; Leaderboard (LocalStorage)
                </h2>
                <p className="text-xs text-slate-400">
                  Tracks every searched contestant ID, Name, Level Reached, and Amount Won.
                </p>
              </div>
              {leaderboard.length > 0 && (
                <button
                  onClick={() => {
                    clearLeaderboard();
                    setLeaderboard([]);
                    showToast('Leaderboard records cleared.');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear Records
                </button>
              )}
            </div>

            {leaderboard.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                No contestant sessions recorded yet. Play a game on the Studio screen to populate the leaderboard!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                      <th className="py-3 px-4">Contestant ID</th>
                      <th className="py-3 px-4">Contestant Name</th>
                      <th className="py-3 px-4">Outcome</th>
                      <th className="py-3 px-4">Amount Won</th>
                      <th className="py-3 px-4">Stage</th>
                      <th className="py-3 px-4">Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {leaderboard.map((entry) => {
                      const badgeStyle =
                        entry.status === 'WON_JACKPOT'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : entry.status === 'WALKED_AWAY'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40';

                      const badgeLabel =
                        entry.status === 'WON_JACKPOT'
                          ? '🏆 JACKPOT WINNER'
                          : entry.status === 'WALKED_AWAY'
                            ? '💼 WALKED AWAY'
                            : '✖ LOST';

                      return (
                        <tr key={entry.id} className="hover:bg-slate-950/50">
                          <td className="py-3 px-4 font-mono font-bold text-amber-400">
                            #{entry.contestantNumber}
                          </td>
                          <td className="py-3 px-4 font-bold text-white">{entry.contestantName}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeStyle}`}>
                              {badgeLabel}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-extrabold text-emerald-400">
                            {formatMoney(entry.amountWon, config.currencySymbol)}
                          </td>
                          <td className="py-3 px-4 text-slate-300">Question {entry.levelReached}/10</td>
                          <td className="py-3 px-4 text-xs text-slate-400">{entry.timestamp}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
