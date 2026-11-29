export type OptionKey = 'A' | 'B' | 'C' | 'D';

// Category can be one of the built-in categories or any custom topic added by the Admin
export type Category = string;

export interface Question {
  id: string;
  level: number; // 1 to 10 (1 = ₦1,000 up to 10 = ₦10,000)
  category: Category;
  question: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  /** The plausible second option kept alongside `answer` during 50:50 ("remove two options") */
  closeOption: OptionKey;
  explanation?: string;
}

export interface GameConfig {
  maxPrize: number; // Default 10000 (1,000 to 10,000 across 10 questions)
  currencySymbol: string; // Default '₦'
  currencyName: string; // Default 'Naira'
  minContestantNumber: number; // Default 1
  maxContestantNumber: number; // Default 125 (Configurable by Admin, e.g. 1 - 125)
  phoneFriendDuration: number; // Default 70 seconds (1 min 10 sec)
  audienceVoteDuration: number; // Default 25 seconds for scanning & voting
  audienceGraphDuration: number; // Default 20 seconds to display graph before auto-closing
  geminiApiKey: string;
  allCategories: Category[]; // Built-in + Admin-added custom topics
  enabledCategories: Category[]; // Topics currently active for the game
}

export interface LeaderboardEntry {
  id: string;
  contestantNumber: string;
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

export type PendingConfirmAction =
  | 'WALK_AWAY'
  | 'FIFTY_FIFTY'
  | 'PHONE_FRIEND'
  | 'AUDIENCE_VOTE'
  | null;
