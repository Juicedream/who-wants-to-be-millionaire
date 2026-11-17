export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type Category =
  | 'Gospel & Bible'
  | 'General Knowledge'
  | 'Nigeria'
  | 'Art'
  | 'Science'
  | 'Technology'
  | 'Economics'
  | 'Mathematics';

export interface Question {
  id: string;
  level: number; // 1 to 10 (1 = easiest, 10 = hardest)
  category: Category;
  question: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  /** The option that is plausible/close to the answer, kept alongside `answer` during 50:50 ("remove two options") */
  closeOption: OptionKey;
  explanation?: string;
}

export interface GameConfig {
  maxPrize: number; // Default 10000 (1,000 to 10,000 across 10 questions)
  currencySymbol: string; // Default '₦'
  currencyName: string; // Default 'Naira'
  phoneFriendDuration: number; // Default 70 seconds (1 min 10 sec)
  audienceVoteDuration: number; // Default 25 seconds for scanning & voting
  audienceGraphDuration: number; // Default 20 seconds to display graph before auto-closing
  geminiApiKey: string;
  enabledCategories: Category[];
}

export interface LeaderboardEntry {
  id: string;
  contestantNumber: string; // e.g. "006", "013", "0100"
  contestantName: string; // e.g. "Blessing Igbi"
  amountWon: number;
  amountLost?: number;
  maxPrizeAtTime: number;
  levelReached: number; // 1 to 10
  status: 'WON_JACKPOT' | 'WALKED_AWAY' | 'LOST';
  timestamp: string;
}

export type GameStage =
  | 'ENTER_NUMBER'
  | 'ENTER_NAME'
  | 'PLAYING'
  | 'CONGRATULATIONS_STEP'
  | 'WALKED_AWAY'
  | 'LOST_GAME'
  | 'WON_JACKPOT';
