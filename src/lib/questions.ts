import { Category, GameConfig, LeaderboardEntry, OptionKey, Question } from './types';

export const ALL_CATEGORIES: Category[] = [
  'Gospel & Bible',
  'General Knowledge',
  'Nigeria',
  'Art',
  'Science',
  'Technology',
  'Economics',
  'Mathematics',
];

export const DEFAULT_CONFIG: GameConfig = {
  maxPrize: 10000, // 1,000 Naira to 10,000 Naira across 10 questions
  currencySymbol: '₦',
  currencyName: 'Naira',
  phoneFriendDuration: 70, // 1 minute 10 seconds
  audienceVoteDuration: 25, // 25 seconds for QR voting
  audienceGraphDuration: 20, // 20 seconds to display graph before auto-closing
  geminiApiKey: '',
  enabledCategories: [...ALL_CATEGORIES],
};

/**
 * Calculates the 10-step prize ladder based on maxPrize.
 * For maxPrize = 10,000 -> [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000]
 * Works proportionally for any maxPrize (e.g. 100 -> 10..100, 1,000,000 -> 100,000..1,000,000).
 */
export function getPrizeLadder(maxPrize: number): number[] {
  const step = maxPrize / 10;
  return Array.from({ length: 10 }, (_, idx) => Math.round(step * (idx + 1)));
}

export function formatMoney(amount: number, symbol: string = '₦'): string {
  return `${symbol}${amount.toLocaleString()}`;
}

export const DEFAULT_QUESTION_BANK: Question[] = [
  // ================= LEVEL 1 (Easiest - 1,000 Naira) =================
  {
    id: 'l1-bible-1',
    level: 1,
    category: 'Gospel & Bible',
    question: 'In the Bible, who built an ark to survive the great flood?',
    options: { A: 'Moses', B: 'Noah', C: 'Abraham', D: 'Goliath' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l1-nigeria-1',
    level: 1,
    category: 'Nigeria',
    question: 'What are the two colors on the national flag of Nigeria?',
    options: { A: 'Green and Yellow', B: 'Green and White', C: 'Red and White', D: 'Blue and Green' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l1-math-1',
    level: 1,
    category: 'Mathematics',
    question: 'What is the result of 25 + 35?',
    options: { A: '50', B: '55', C: '60', D: '75' },
    answer: 'C',
    closeOption: 'B',
  },
  {
    id: 'l1-gk-1',
    level: 1,
    category: 'General Knowledge',
    question: 'How many days are there in a standard leap year?',
    options: { A: '364', B: '365', C: '366', D: '360' },
    answer: 'C',
    closeOption: 'B',
  },
  {
    id: 'l1-tech-1',
    level: 1,
    category: 'Technology',
    question: 'Which device is primarily used to move the cursor on a desktop computer screen?',
    options: { A: 'Printer', B: 'Mouse', C: 'Speaker', D: 'Router' },
    answer: 'B',
    closeOption: 'D',
  },

  // ================= LEVEL 2 (2,000 Naira) =================
  {
    id: 'l2-nigeria-1',
    level: 2,
    category: 'Nigeria',
    question: 'What is the capital city of Nigeria?',
    options: { A: 'Lagos', B: 'Abuja', C: 'Port Harcourt', D: 'Kano' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l2-bible-1',
    level: 2,
    category: 'Gospel & Bible',
    question: 'In which town was Jesus Christ born according to the Gospels?',
    options: { A: 'Nazareth', B: 'Bethlehem', C: 'Jericho', D: 'Damascus' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l2-sci-1',
    level: 2,
    category: 'Science',
    question: 'Which gas do humans primarily breathe in from the air to survive?',
    options: { A: 'Carbon Dioxide', B: 'Oxygen', C: 'Helium', D: 'Argon' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l2-math-1',
    level: 2,
    category: 'Mathematics',
    question: 'If a dozen eggs costs ₦2,400, how much does one single egg cost?',
    options: { A: '₦150', B: '₦200', C: '₦240', D: '₦120' },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'l2-art-1',
    level: 2,
    category: 'Art',
    question: 'Which two primary colors are mixed together to create the color Green?',
    options: { A: 'Red and Yellow', B: 'Blue and Yellow', C: 'Blue and Red', D: 'Black and White' },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 3 (3,000 Naira) =================
  {
    id: 'l3-econ-1',
    level: 3,
    category: 'Economics',
    question: 'What is the general term for a sustained increase in the general price level of goods and services?',
    options: { A: 'Depreciation', B: 'Inflation', C: 'Deflation', D: 'Monopoly' },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'l3-nigeria-1',
    level: 3,
    category: 'Nigeria',
    question: 'In what year did Nigeria gain independence from British colonial rule?',
    options: { A: '1957', B: '1960', C: '1963', D: '1970' },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'l3-bible-1',
    level: 3,
    category: 'Gospel & Bible',
    question: 'How many books are in the entire Protestant Christian Bible?',
    options: { A: '39', B: '66', C: '72', D: '27' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l3-tech-1',
    level: 3,
    category: 'Technology',
    question: 'What does "WWW" stand for in a website browser address?',
    options: { A: 'World Wide Web', B: 'Wide World Wireless', C: 'Web World Network', D: 'Western World Web' },
    answer: 'A',
    closeOption: 'B',
  },
  {
    id: 'l3-math-1',
    level: 3,
    category: 'Mathematics',
    question: 'What is the square root of 144?',
    options: { A: '11', B: '12', C: '14', D: '16' },
    answer: 'B',
    closeOption: 'C',
  },

  // ================= LEVEL 4 (4,000 Naira) =================
  {
    id: 'l4-nigeria-1',
    level: 4,
    category: 'Nigeria',
    question: 'Whose portrait is featured on the front of the Nigerian ₦1000 banknote?',
    options: {
      A: 'Alvan Ikoku',
      B: 'Clement Isong & Aliyu Mai-Bornu',
      C: 'Obafemi Awolowo',
      D: 'Nnamdi Azikiwe',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l4-sci-1',
    level: 4,
    category: 'Science',
    question: 'Which planet in our solar system is known as the "Red Planet"?',
    options: { A: 'Venus', B: 'Mars', C: 'Jupiter', D: 'Saturn' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l4-bible-1',
    level: 4,
    category: 'Gospel & Bible',
    question: 'Which prophet was swallowed by a great fish after trying to flee to Tarshish?',
    options: { A: 'Elijah', B: 'Jonah', C: 'Daniel', D: 'Isaiah' },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'l4-art-1',
    level: 4,
    category: 'Art',
    question: 'Who painted the world-famous masterpiece "The Mona Lisa"?',
    options: { A: 'Pablo Picasso', B: 'Leonardo da Vinci', C: 'Vincent van Gogh', D: 'Claude Monet' },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'l4-econ-1',
    level: 4,
    category: 'Economics',
    question: 'In economics, when the price of a commodity rises, what typically happens to the quantity demanded (ceteris paribus)?',
    options: { A: 'It increases', B: 'It decreases', C: 'It doubles', D: 'It becomes infinite' },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 5 (5,000 Naira) =================
  {
    id: 'l5-math-1',
    level: 5,
    category: 'Mathematics',
    question: 'Solve for x in the linear equation: 3x - 7 = 20',
    options: { A: '7', B: '9', C: '11', D: '6' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l5-nigeria-1',
    level: 5,
    category: 'Nigeria',
    question: 'How many geopolitical zones is Nigeria divided into?',
    options: { A: '4', B: '6', C: '8', D: '12' },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'l5-bible-1',
    level: 5,
    category: 'Gospel & Bible',
    question: 'In Acts of the Apostles, who replaced Judas Iscariot as the twelfth apostle?',
    options: { A: 'Barnabas', B: 'Matthias', C: 'Stephen', D: 'Silas' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l5-tech-1',
    level: 5,
    category: 'Technology',
    question: 'Which programming language is universally considered the standard markup language for creating web pages?',
    options: { A: 'Python', B: 'HTML', C: 'C++', D: 'SQL' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l5-gk-1',
    level: 5,
    category: 'General Knowledge',
    question: 'Which ocean is the largest and deepest on Earth?',
    options: { A: 'Atlantic Ocean', B: 'Pacific Ocean', C: 'Indian Ocean', D: 'Arctic Ocean' },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 6 (6,000 Naira) =================
  {
    id: 'l6-nigeria-1',
    level: 6,
    category: 'Nigeria',
    question: 'Which Nigerian writer won the Nobel Prize in Literature in 1986?',
    options: { A: 'Chinua Achebe', B: 'Wole Soyinka', C: 'Chimamanda Ngozi Adichie', D: 'Ben Okri' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l6-econ-1',
    level: 6,
    category: 'Economics',
    question: 'What does "GDP" stand for in macroeconomic measurement?',
    options: {
      A: 'General Domestic Profit',
      B: 'Gross Domestic Product',
      C: 'Global Development Plan',
      D: 'Gross Demand Percentage',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l6-sci-1',
    level: 6,
    category: 'Science',
    question: 'What is the chemical symbol for the element Gold on the periodic table?',
    options: { A: 'Ag', B: 'Au', C: 'Gd', D: 'Fe' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l6-bible-1',
    level: 6,
    category: 'Gospel & Bible',
    question: 'Who was the oldest man recorded in the Bible, living to the age of 969 years?',
    options: { A: 'Enoch', B: 'Methuselah', C: 'Noah', D: 'Lamech' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l6-math-1',
    level: 6,
    category: 'Mathematics',
    question: 'A trader buys a bag for ₦4,000 and sells it for ₦5,000. What is the percentage profit?',
    options: { A: '20%', B: '25%', C: '15%', D: '30%' },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 7 (7,000 Naira) =================
  {
    id: 'l7-art-1',
    level: 7,
    category: 'Art',
    question: 'Famous ancient terracotta sculptures discovered in Kaduna State, Nigeria, belong to which ancient culture?',
    options: { A: 'Ife Kingdom', B: 'Nok Culture', C: 'Igbo-Ukwu', D: 'Oyo Empire' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l7-tech-1',
    level: 7,
    category: 'Technology',
    question: 'In computer networking, what port number does standard HTTPS traffic use by default?',
    options: { A: '80', B: '443', C: '22', D: '8080' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l7-bible-1',
    level: 7,
    category: 'Gospel & Bible',
    question: 'On which mountain did Prophet Elijah challenge the 450 prophets of Baal?',
    options: { A: 'Mount Sinai', B: 'Mount Carmel', C: 'Mount Olivet', D: 'Mount Nebo' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l7-econ-1',
    level: 7,
    category: 'Economics',
    question: 'Who is widely regarded as the father of modern economics and author of "The Wealth of Nations" (1776)?',
    options: { A: 'John Maynard Keynes', B: 'Adam Smith', C: 'David Ricardo', D: 'Milton Friedman' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l7-math-1',
    level: 7,
    category: 'Mathematics',
    question: 'What is the sum of the interior angles of a regular pentagon (5-sided polygon)?',
    options: { A: '360°', B: '540°', C: '720°', D: '450°' },
    answer: 'B',
    closeOption: 'C',
  },

  // ================= LEVEL 8 (8,000 Naira) =================
  {
    id: 'l8-nigeria-1',
    level: 8,
    category: 'Nigeria',
    question: 'Where do the River Niger and River Benue meet (the confluence town) in Nigeria?',
    options: { A: 'Makurdi', B: 'Lokoja', C: 'Onitsha', D: 'Jebba' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l8-sci-1',
    level: 8,
    category: 'Science',
    question: 'Which organelle is known as the "powerhouse of the cell" because it generates most of the cell\'s ATP?',
    options: { A: 'Ribosome', B: 'Mitochondrion', C: 'Golgi Apparatus', D: 'Endoplasmic Reticulum' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l8-bible-1',
    level: 8,
    category: 'Gospel & Bible',
    question: 'Which Babylonian king saw the mysterious handwriting on the wall ("MENE, MENE, TEKEL, UPHARSIN")?',
    options: { A: 'Nebuchadnezzar', B: 'Belshazzar', C: 'Darius', D: 'Cyrus' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l8-art-1',
    level: 8,
    category: 'Art',
    question: 'Which Nigerian modernist artist and sculptor created the famous "Anyanwu" sculpture at the National Museum in Lagos?',
    options: { A: 'Bruce Onobrakpeya', B: 'Ben Enwonwu', C: 'Yusuf Grillo', D: 'Nike Davies-Okundaye' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l8-math-1',
    level: 8,
    category: 'Mathematics',
    question: 'In a right-angled triangle with legs of length 8 cm and 15 cm, what is the length of the hypotenuse?',
    options: { A: '16 cm', B: '17 cm', C: '19 cm', D: '23 cm' },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 9 (9,000 Naira) =================
  {
    id: 'l9-econ-1',
    level: 9,
    category: 'Economics',
    question: 'Which economic curve illustrates the inverse short-run relationship between unemployment and inflation?',
    options: { A: 'Laffer Curve', B: 'Phillips Curve', C: 'Lorenz Curve', D: 'Kuznets Curve' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l9-nigeria-1',
    level: 9,
    category: 'Nigeria',
    question: 'In what year were the Northern and Southern Protectorates of Nigeria amalgamated by Lord Frederick Lugard?',
    options: { A: '1906', B: '1914', C: '1922', D: '1954' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l9-tech-1',
    level: 9,
    category: 'Technology',
    question: 'In Artificial Intelligence, what was the title of the landmark 2017 paper that introduced the Transformer architecture?',
    options: {
      A: 'Deep Residual Learning',
      B: 'Attention Is All You Need',
      C: 'Computing Machinery and Intelligence',
      D: 'Sequence to Sequence Learning',
    },
    answer: 'B',
    closeOption: 'D',
  },
  {
    id: 'l9-bible-1',
    level: 9,
    category: 'Gospel & Bible',
    question: 'To whom did Luke address both the Gospel of Luke and the Book of Acts?',
    options: { A: 'Timothy', B: 'Theophilus', C: 'Titus', D: 'Philemon' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l9-math-1',
    level: 9,
    category: 'Mathematics',
    question: 'What is the derivative of f(x) = 4x³ - 6x² + 5x - 9 evaluated at x = 2?',
    options: { A: '24', B: '29', C: '31', D: '19' },
    answer: 'B',
    closeOption: 'C',
  },

  // ================= LEVEL 10 (Hardest - 10,000 Naira Jackpot!) =================
  {
    id: 'l10-nigeria-1',
    level: 10,
    category: 'Nigeria',
    question: 'What is the highest mountain peak in Nigeria, located in Taraba State near the Cameroon border?',
    options: { A: 'Shere Hills', B: 'Chappal Waddi', C: 'Idanre Hills', D: 'Zuma Rock' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l10-bible-1',
    level: 10,
    category: 'Gospel & Bible',
    question: 'Which Old Testament king of Judah was only eight years old when he began to reign and later rediscovered the Book of the Law?',
    options: { A: 'Hezekiah', B: 'Josiah', C: 'Manasseh', D: 'Uzziah' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l10-sci-1',
    level: 10,
    category: 'Science',
    question: 'Which physicist formulated the Uncertainty Principle in quantum mechanics in 1927?',
    options: { A: 'Erwin Schrödinger', B: 'Werner Heisenberg', C: 'Niels Bohr', D: 'Max Planck' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l10-econ-1',
    level: 10,
    category: 'Economics',
    question: 'If the Reserve Requirement Ratio in a banking system is 20%, what is the theoretical maximum Simple Money Multiplier?',
    options: { A: '4', B: '5', C: '8', D: '20' },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'l10-math-1',
    level: 10,
    category: 'Mathematics',
    question: 'What is the sum of the first 20 terms of the arithmetic progression: 3, 7, 11, 15, ...?',
    options: { A: '780', B: '820', C: '860', D: '800' },
    answer: 'B',
    closeOption: 'D',
  },
];

/**
 * Shuffles the option letters (A, B, C, D) of a question so the correct answer isn't always B!
 * Preserves both `answer` and `closeOption` mappings accurately.
 */
export function randomizeQuestionOptions(q: Question): Question {
  const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
  const entries = keys.map((k) => ({
    originalKey: k,
    text: q.options[k],
  }));

  // Fisher-Yates shuffle
  for (let i = entries.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [entries[i], entries[j]] = [entries[j], entries[i]];
  }

  const newOptions: Record<OptionKey, string> = {
    A: entries[0].text,
    B: entries[1].text,
    C: entries[2].text,
    D: entries[3].text,
  };

  let newAnswer = 'A' as OptionKey;
  let newClose = 'B' as OptionKey;

  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx];
    const mappedKey = keys[idx];
    if (entry.originalKey === q.answer) newAnswer = mappedKey;
    if (entry.originalKey === q.closeOption) newClose = mappedKey;
  }

  if (newClose === newAnswer) {
    newClose = keys.find((k) => k !== newAnswer) || 'B';
  }

  return {
    ...q,
    options: newOptions,
    answer: newAnswer,
    closeOption: newClose,
  };
}

/**
 * Selects 10 progressive questions (1 per level from Level 1 to Level 10)
 * filtered by enabled categories, and randomizes option positions A/B/C/D.
 */
export function buildGameSessionQuestions(
  pool: Question[],
  enabledCategories: Category[]
): Question[] {
  const sessionQuestions: Question[] = [];
  for (let lvl = 1; lvl <= 10; lvl++) {
    let candidates = pool.filter(
      (q) => q.level === lvl && enabledCategories.includes(q.category)
    );
    if (candidates.length === 0) {
      candidates = pool.filter((q) => q.level === lvl);
    }
    if (candidates.length === 0) {
      candidates = DEFAULT_QUESTION_BANK.filter((q) => q.level === lvl);
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    sessionQuestions.push(randomizeQuestionOptions(chosen));
  }
  return sessionQuestions;
}

// LocalStorage Keys
const CONFIG_STORAGE_KEY = 'wwtbam_ng_config_v1';
const QUESTIONS_STORAGE_KEY = 'wwtbam_ng_questions_v1';
const LEADERBOARD_STORAGE_KEY = 'wwtbam_ng_leaderboard_v1';

export function loadConfig(): GameConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: GameConfig) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
}

export function loadQuestionBank(): Question[] {
  if (typeof window === 'undefined') return DEFAULT_QUESTION_BANK;
  try {
    const raw = localStorage.getItem(QUESTIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_QUESTION_BANK;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length >= 10 ? parsed : DEFAULT_QUESTION_BANK;
  } catch {
    return DEFAULT_QUESTION_BANK;
  }
}

export function saveQuestionBank(questions: Question[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(questions));
}

export function loadLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function addLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  const current = loadLeaderboard();
  const updated = [entry, ...current];
  localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function clearLeaderboard() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(LEADERBOARD_STORAGE_KEY);
}
