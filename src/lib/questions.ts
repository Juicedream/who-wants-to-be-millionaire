import { Category, GameConfig, LeaderboardEntry, OptionKey, Question } from './types';

export const BUILTIN_CATEGORIES: Category[] = [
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
  minContestantNumber: 1,
  maxContestantNumber: 125,
  phoneFriendDuration: 70, // 1 minute 10 seconds
  audienceVoteDuration: 25, // 25 seconds for QR voting
  audienceGraphDuration: 20, // 20 seconds to display graph before auto-closing
  geminiApiKey: '',
  allCategories: [...BUILTIN_CATEGORIES],
  enabledCategories: [...BUILTIN_CATEGORIES],
};

/**
 * Calculates the 10-step prize ladder based on maxPrize.
 */
export function getPrizeLadder(maxPrize: number): number[] {
  const step = maxPrize / 10;
  return Array.from({ length: 10 }, (_, idx) => Math.round(step * (idx + 1)));
}

export function formatMoney(amount: number, symbol: string = '₦'): string {
  return `${symbol}${amount.toLocaleString()}`;
}

/**
 * Broadcast-quality "Who Wants to Be a Millionaire" Question Bank
 * Designed with authentic game-show intrigue, clever distractors, and progressive 1–10 difficulty.
 */
export const DEFAULT_QUESTION_BANK: Question[] = [
  // ================= LEVEL 1 (₦1,000 — Intriguing Warm-Up Studio Questions) =================
  {
    id: 'ww-l1-ng-1',
    level: 1,
    category: 'Nigeria',
    question:
      'On the Nigerian Coat of Arms, what do the silver wavy "Y"-shaped bands meeting at the center of the black shield represent?',
    options: {
      A: 'The three major ethnic groups',
      B: 'The Rivers Niger and Benue',
      C: 'The highways linking Abuja',
      D: 'The branches of government',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l1-bible-1',
    level: 1,
    category: 'Gospel & Bible',
    question:
      'In the Gospel of Matthew, which of these gifts was NOT presented to the infant Jesus by the Magi from the East?',
    options: {
      A: 'Frankincense',
      B: 'Alabaster',
      C: 'Myrrh',
      D: 'Gold',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l1-gk-1',
    level: 1,
    category: 'General Knowledge',
    question:
      'In commercial aviation, what color is the flight data recorder commonly referred to as the "Black Box"?',
    options: {
      A: 'Matte Black',
      B: 'Bright Orange',
      C: 'Canary Yellow',
      D: 'Metallic Silver',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l1-tech-1',
    level: 1,
    category: 'Technology',
    question:
      'When you browse a secure website, a padlock icon appears in the address bar. What does the "S" at the end of HTTPS stand for?',
    options: {
      A: 'System',
      B: 'Secure',
      C: 'Server',
      D: 'Standard',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l1-math-1',
    level: 1,
    category: 'Mathematics',
    question:
      'A baker has 3 dozen loaves of bread and sells a quarter of them in the morning. How many loaves remain on the shelf?',
    options: {
      A: '24 loaves',
      B: '27 loaves',
      C: '28 loaves',
      D: '30 loaves',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l1-econ-1',
    level: 1,
    category: 'Economics',
    question:
      'In everyday banking, what does the acronym "POS"—seen on handheld card terminals across Nigerian markets—stand for?',
    options: {
      A: 'Payment On Sight',
      B: 'Point of Sale',
      C: 'Proof of Settlement',
      D: 'Personal Online System',
    },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 2 (₦2,000 — Clever Studio Questions) =================
  {
    id: 'ww-l2-ng-1',
    level: 2,
    category: 'Nigeria',
    question:
      'The iconic Zuma Rock, featured on the Nigerian ₦100 polymer banknote, is geographically located in which state near Abuja?',
    options: {
      A: 'Kaduna State',
      B: 'Niger State',
      C: 'Nasarawa State',
      D: 'Kogi State',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l2-bible-1',
    level: 2,
    category: 'Gospel & Bible',
    question:
      'Which tax collector climbed up into a sycamore-fig tree in Jericho just to catch a glimpse of Jesus passing through?',
    options: {
      A: 'Nicodemus',
      B: 'Zacchaeus',
      C: 'Bartimaeus',
      D: 'Theophilus',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l2-sci-1',
    level: 2,
    category: 'Science',
    question:
      'Which is the only metal on the periodic table that exists as a shiny liquid at standard room temperature?',
    options: {
      A: 'Gallium',
      B: 'Mercury',
      C: 'Lead',
      D: 'Platinum',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l2-art-1',
    level: 2,
    category: 'Art',
    question:
      'Which 16th-century ivory mask from the Kingdom of Benin became the official emblem of Nigeria\'s historic FESTAC \'77?',
    options: {
      A: 'Mask of Oba Ewuare',
      B: 'Queen Idia Pendant Mask',
      C: 'Ori Olokun Bronze Head',
      D: 'Igbo-Ukwu Roped Pot',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l2-math-1',
    level: 2,
    category: 'Mathematics',
    question:
      'If a wall clock shows exactly 3:00 PM, and you rotate the minute hand clockwise by 540 degrees, what time will the clock show?',
    options: {
      A: '4:00 PM',
      B: '4:30 PM',
      C: '3:30 PM',
      D: '5:00 PM',
    },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 3 (₦3,000 — Stepping Up the Stakes) =================
  {
    id: 'ww-l3-econ-1',
    level: 3,
    category: 'Economics',
    question:
      'When a single company is the sole seller of a product with no close substitutes in a market, economists call that structure a what?',
    options: {
      A: 'Monopsony',
      B: 'Monopoly',
      C: 'Oligopoly',
      D: 'Cartel',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l3-bible-1',
    level: 3,
    category: 'Gospel & Bible',
    question:
      'During the Exodus, at which oasis did Moses cast a tree into the water to turn the bitter waters sweet for the Israelites?',
    options: {
      A: 'Elim',
      B: 'Marah',
      C: 'Rephidim',
      D: 'Kadesh',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l3-ng-1',
    level: 3,
    category: 'Nigeria',
    question:
      'On December 12, 1991, which Nigerian head of state officially relocated the federal capital from Lagos to Abuja?',
    options: {
      A: 'Shehu Shagari',
      B: 'Ibrahim Babangida',
      C: 'Murtala Muhammed',
      D: 'Olusegun Obasanjo',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l3-tech-1',
    level: 3,
    category: 'Technology',
    question:
      'In modern smartphones and laptops, what does "SSD"—the fast storage drive that replaced spinning hard disks—stand for?',
    options: {
      A: 'Super Speed Disk',
      B: 'Solid State Drive',
      C: 'System Storage Device',
      D: 'Silicon Serial Drive',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l3-gk-1',
    level: 3,
    category: 'General Knowledge',
    question:
      'Which African country is completely landlocked within the borders of another single country (South Africa)?',
    options: {
      A: 'Eswatini',
      B: 'Lesotho',
      C: 'Rwanda',
      D: 'Botswana',
    },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 4 (₦4,000 — Classic Studio Brainteasers) =================
  {
    id: 'ww-l4-ng-1',
    level: 4,
    category: 'Nigeria',
    question:
      'Whose portrait appears on the Nigerian ₦20 polymer note, while Ladi Kwali\'s famous pottery ceremony appears on the reverse?',
    options: {
      A: 'Tafawa Balewa',
      B: 'Murtala Muhammed',
      C: 'Alvan Ikoku',
      D: 'Ahmadu Bello',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l4-bible-1',
    level: 4,
    category: 'Gospel & Bible',
    question:
      'In the Book of Judges, which left-handed judge of Israel delivered a tribute—and a hidden double-edged dagger—to King Eglon of Moab?',
    options: {
      A: 'Othniel',
      B: 'Ehud',
      C: 'Gideon',
      D: 'Jephthah',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l4-sci-1',
    level: 4,
    category: 'Science',
    question:
      'What accounts for roughly 78% of the Earth\'s dry atmosphere by volume, far exceeding oxygen?',
    options: {
      A: 'Carbon Dioxide',
      B: 'Nitrogen',
      C: 'Argon',
      D: 'Hydrogen',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l4-art-1',
    level: 4,
    category: 'Art',
    question:
      'Dutch Post-Impressionist painter Vincent van Gogh painted "The Starry Night" in 1889 while staying at an asylum in which country?',
    options: {
      A: 'Netherlands',
      B: 'France',
      C: 'Belgium',
      D: 'Italy',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l4-math-1',
    level: 4,
    category: 'Mathematics',
    question:
      'A merchant increases the price of a television by 20%, then offers a 20% discount on the new price. Compared to the original price, the final price is:',
    options: {
      A: 'Exactly the same',
      B: '4% lower',
      C: '2% lower',
      D: '4% higher',
    },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 5 (₦5,000 — Midway Milestone Challenge) =================
  {
    id: 'ww-l5-econ-1',
    level: 5,
    category: 'Economics',
    question:
      'In economic theory, what do we call the value of the next-best alternative that you must give up when making a choice?',
    options: {
      A: 'Sunk Cost',
      B: 'Opportunity Cost',
      C: 'Marginal Utility',
      D: 'Comparative Advantage',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l5-bible-1',
    level: 5,
    category: 'Gospel & Bible',
    question:
      'While Apostle Paul was preaching past midnight in Troas, which young man fell asleep on a third-story windowsill, fell down, and was restored to life?',
    options: {
      A: 'Onesimus',
      B: 'Eutychus',
      C: 'Trophimus',
      D: 'Epaphroditus',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l5-ng-1',
    level: 5,
    category: 'Nigeria',
    question:
      'Which historic Nigerian city is home to the first television station in tropical Africa (WNTV), established in October 1959?',
    options: {
      A: 'Lagos',
      B: 'Ibadan',
      C: 'Enugu',
      D: 'Kaduna',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l5-tech-1',
    level: 5,
    category: 'Technology',
    question:
      'Which British mathematician collaborated with Charles Babbage on the Analytical Engine and is celebrated as the world\'s first computer programmer?',
    options: {
      A: 'Grace Hopper',
      B: 'Ada Lovelace',
      C: 'Alan Turing',
      D: 'Hedy Lamarr',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l5-math-1',
    level: 5,
    category: 'Mathematics',
    question:
      'The sum of three consecutive even integers is 138. What is the largest of the three integers?',
    options: {
      A: '46',
      B: '48',
      C: '44',
      D: '50',
    },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 6 (₦6,000 — Deep Studio Territory) =================
  {
    id: 'ww-l6-ng-1',
    level: 6,
    category: 'Nigeria',
    question:
      'At the 1996 Summer Olympics in Atlanta, who won Nigeria\'s very first individual Olympic Gold medal in the women\'s long jump?',
    options: {
      A: 'Mary Onyali',
      B: 'Chioma Ajunwa',
      C: 'Falilat Ogunkoya',
      D: 'Blessing Okagbare',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l6-bible-1',
    level: 6,
    category: 'Gospel & Bible',
    question:
      'Which two books of the Old Testament never explicitly mention the word "God" or "Lord" in their original Hebrew text?',
    options: {
      A: 'Ruth and Ecclesiastes',
      B: 'Esther and Song of Solomon',
      C: 'Obadiah and Jonah',
      D: 'Lamentations and Nahum',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l6-econ-1',
    level: 6,
    category: 'Economics',
    question:
      'What economic phenomenon occurs when an economy experiences stagnant growth and high unemployment simultaneously with high inflation?',
    options: {
      A: 'Hyperdeflation',
      B: 'Stagflation',
      C: 'Liquidity Trap',
      D: 'Shrinkflation',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l6-sci-1',
    level: 6,
    category: 'Science',
    question:
      'Why does the planet Uranus appear pale cyan-blue when viewed through a telescope?',
    options: {
      A: 'Frozen liquid oxygen oceans',
      B: 'Methane gas absorbing red light',
      C: 'Sulfuric acid clouds',
      D: 'Iron oxide dust storms',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l6-art-1',
    level: 6,
    category: 'Art',
    question:
      'Which Spanish Cubist painter created the monumental monochrome anti-war mural "Guernica" in 1937?',
    options: {
      A: 'Salvador Dalí',
      B: 'Pablo Picasso',
      C: 'Joan Miró',
      D: 'Francisco Goya',
    },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 7 (₦7,000 — Serious Contender Questions) =================
  {
    id: 'ww-l7-ng-1',
    level: 7,
    category: 'Nigeria',
    question:
      'Before the introduction of the Naira and Kobo on January 1, 1973, who served as the Federal Commissioner for Finance overseeing the decimalization?',
    options: {
      A: 'Festus Okotie-Eboh',
      B: 'Obafemi Awolowo',
      C: 'Shehu Shagari',
      D: 'Allison Ayida',
    },
    answer: 'C',
    closeOption: 'B',
  },
  {
    id: 'ww-l7-bible-1',
    level: 7,
    category: 'Gospel & Bible',
    question:
      'In Genesis 14, after Abram rescued Lot, which mysterious king of Salem and "priest of God Most High" brought out bread and wine to bless him?',
    options: {
      A: 'Abimelech',
      B: 'Melchizedek',
      C: 'Chedorlaomer',
      D: 'Adoni-Zedek',
    },
    answer: 'B',
    closeOption: 'D',
  },
  {
    id: 'ww-l7-tech-1',
    level: 7,
    category: 'Technology',
    question:
      'In cryptography and blockchain technology, which hash algorithm powers Bitcoin\'s proof-of-work consensus mechanism?',
    options: {
      A: 'MD5',
      B: 'SHA-256',
      C: 'RSA-1024',
      D: 'AES-128',
    },
    answer: 'B',
    closeOption: 'D',
  },
  {
    id: 'ww-l7-math-1',
    level: 7,
    category: 'Mathematics',
    question:
      'A fair six-sided die is rolled twice. What is the exact probability that the sum of the two rolls equals 9?',
    options: {
      A: '1/6',
      B: '1/9',
      C: '5/36',
      D: '1/12',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l7-gk-1',
    level: 7,
    category: 'General Knowledge',
    question:
      'Which strait separates the European part of Turkey from its Asian part (Anatolia) right through the city of Istanbul?',
    options: {
      A: 'Strait of Gibraltar',
      B: 'Bosphorus Strait',
      C: 'Strait of Hormuz',
      D: 'Strait of Malacca',
    },
    answer: 'B',
    closeOption: 'C',
  },

  // ================= LEVEL 8 (₦8,000 — High-Tension Studio Questions) =================
  {
    id: 'ww-l8-econ-1',
    level: 8,
    category: 'Economics',
    question:
      'Named after a 16th-century English financier, which economic principle states that "bad money drives out good money" under fixed exchange rates?',
    options: {
      A: 'Say\'s Law',
      B: 'Gresham\'s Law',
      C: 'Okun\'s Law',
      D: 'Engel\'s Law',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l8-bible-1',
    level: 8,
    category: 'Gospel & Bible',
    question:
      'In 2 Samuel, who was the blind eighty-year-old Gileadite who provided King David with food and supplies at Mahanaim during Absalom\'s rebellion?',
    options: {
      A: 'Mephibosheth',
      B: 'Barzillai',
      C: 'Ahithophel',
      D: 'Hushai',
    },
    answer: 'B',
    closeOption: 'D',
  },
  {
    id: 'ww-l8-ng-1',
    level: 8,
    category: 'Nigeria',
    question:
      'Which 1922 British colonial constitution introduced the elective principle for the very first time in legislative councils in Nigeria (Lagos and Calabar)?',
    options: {
      A: 'Richards Constitution',
      B: 'Clifford Constitution',
      C: 'Macpherson Constitution',
      D: 'Lyttelton Constitution',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l8-sci-1',
    level: 8,
    category: 'Science',
    question:
      'In particle physics, which fundamental subatomic particle was confirmed at CERN\'s Large Hadron Collider in July 2012, explaining how particles acquire mass?',
    options: {
      A: 'Graviton',
      B: 'Higgs Boson',
      C: 'Muon Neutrino',
      D: 'Positron',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l8-art-1',
    level: 8,
    category: 'Art',
    question:
      'In the late 1950s, a pioneering group of Nigerian artists led by Uche Okeke and Demas Nwoko formed an influential art society at the Nigerian College of Arts, Science and Technology in which city?',
    options: {
      A: 'Nsukka',
      B: 'Zaria',
      C: 'Ife',
      D: 'Yaba',
    },
    answer: 'B',
    closeOption: 'A',
  },

  // ================= LEVEL 9 (₦9,000 — Penultimate Nail-Biters) =================
  {
    id: 'ww-l9-bible-1',
    level: 9,
    category: 'Gospel & Bible',
    question:
      'Which Persian king issued the historic decree in 538 BC permitting the Jewish exiles in Babylon to return to Jerusalem and rebuild the Temple?',
    options: {
      A: 'Artaxerxes I',
      B: 'Cyrus the Great',
      C: 'Darius the Mede',
      D: 'Xerxes I',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l9-math-1',
    level: 9,
    category: 'Mathematics',
    question:
      'If log₂(x) + log₂(x - 6) = 4, what is the positive real value of x?',
    options: {
      A: '6',
      B: '8',
      C: '10',
      D: '12',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l9-ng-1',
    level: 9,
    category: 'Nigeria',
    question:
      'Which Nigerian diplomat served as the President of the 44th Session of the United Nations General Assembly in 1989?',
    options: {
      A: 'Simeon Adebo',
      B: 'Joseph Nanven Garba',
      C: 'Ibrahim Gambari',
      D: 'Emeka Anyaoku',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l9-econ-1',
    level: 9,
    category: 'Economics',
    question:
      'In microeconomics, what rare type of inferior good violates the standard Law of Demand by seeing higher quantity demanded as its price rises due to extreme poverty effects?',
    options: {
      A: 'Veblen Good',
      B: 'Giffen Good',
      C: 'Public Good',
      D: 'Club Good',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l9-tech-1',
    level: 9,
    category: 'Technology',
    question:
      'In distributed database systems, Brewer\'s CAP Theorem states that a distributed data store can simultaneously provide at most two of which three guarantees?',
    options: {
      A: 'Concurrency, Availability, Privacy',
      B: 'Consistency, Availability, Partition Tolerance',
      C: 'Caching, Atomicity, Persistence',
      D: 'Consistency, Accuracy, Performance',
    },
    answer: 'B',
    closeOption: 'C',
  },

  // ================= LEVEL 10 (₦10,000 — THE GRAND JACKPOT QUESTION!) =================
  {
    id: 'ww-l10-ng-1',
    level: 10,
    category: 'Nigeria',
    question:
      'At 2,419 meters above sea level, Chappal Waddi ("Mountain of Death") is Nigeria\'s highest geographical point. In which National Park is it situated?',
    options: {
      A: 'Yankari National Park',
      B: 'Gashaka-Gumti National Park',
      C: 'Cross River National Park',
      D: 'Kainji Lake National Park',
    },
    answer: 'B',
    closeOption: 'C',
  },
  {
    id: 'ww-l10-bible-1',
    level: 10,
    category: 'Gospel & Bible',
    question:
      'Which New Testament epistle quotes the Cretan philosopher Epimenides ("Cretans are always liars, evil brutes, lazy gluttons") in its first chapter?',
    options: {
      A: '1 Timothy',
      B: 'Titus',
      C: 'Philemon',
      D: '2 Thessalonians',
    },
    answer: 'B',
    closeOption: 'A',
  },
  {
    id: 'ww-l10-sci-1',
    level: 10,
    category: 'Science',
    question:
      'Named after an Indian astrophysicist, what is the maximum mass limit (~1.44 solar masses) above which a stable white dwarf star collapses into a neutron star or explodes as a supernova?',
    options: {
      A: 'Schwarzschild Radius',
      B: 'Chandrasekhar Limit',
      C: 'Eddington Luminosity',
      D: 'Oppenheimer-Volkoff Limit',
    },
    answer: 'B',
    closeOption: 'D',
  },
  {
    id: 'ww-l10-econ-1',
    level: 10,
    category: 'Economics',
    question:
      'In international macroeconomics, the "Impossible Trinity" (Mundell-Fleming Trilemma) states a central bank cannot simultaneously maintain free capital flow, an independent monetary policy, and what else?',
    options: {
      A: 'A balanced fiscal budget',
      B: 'A fixed foreign exchange rate',
      C: 'Zero structural unemployment',
      D: 'Positive trade surplus',
    },
    answer: 'B',
    closeOption: 'D',
  },
  {
    id: 'ww-l10-math-1',
    level: 10,
    category: 'Mathematics',
    question:
      'In number theory, what was the smallest positive integer expressible as the sum of two positive cubes in two different ways (1³ + 12³ and 9³ + 10³), famous as the Hardy-Ramanujan Taxicab Number?',
    options: {
      A: '1529',
      B: '1729',
      C: '2048',
      D: '1331',
    },
    answer: 'B',
    closeOption: 'A',
  },
];

/**
 * Shuffles the option letters (A, B, C, D) of a question so the correct answer is evenly distributed.
 * Preserves both `answer` and `closeOption` mappings accurately.
 */
export function randomizeQuestionOptions(q: Question): Question {
  const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
  const entries = keys.map((k) => ({
    originalKey: k,
    text: q.options[k],
  }));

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

const RECENT_Q_IDS_KEY = 'wwtbam_ng_recent_q_ids_v1';

function getRecentQuestionIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_Q_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function recordUsedQuestionIds(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    const prev = getRecentQuestionIds();
    // Keep last 40 asked question IDs so consecutive games always pick fresh questions first
    const combined = [...ids, ...prev.filter((id) => !ids.includes(id))].slice(0, 40);
    localStorage.setItem(RECENT_Q_IDS_KEY, JSON.stringify(combined));
  } catch {
    // ignore
  }
}

/**
 * Selects 10 progressive questions (1 per level from Level 1 to Level 10)
 * at random every time a game starts, prioritizing unseen questions and shuffling options A/B/C/D.
 */
export function buildGameSessionQuestions(
  pool: Question[],
  enabledCategories: Category[]
): Question[] {
  const recentIds = getRecentQuestionIds();
  const sessionQuestions: Question[] = [];
  const newlyChosenIds: string[] = [];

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

    // Prefer candidates that were not used in recent games
    const unseenCandidates = candidates.filter((q) => !recentIds.includes(q.id));
    const finalPool = unseenCandidates.length > 0 ? unseenCandidates : candidates;

    // Shuffle finalPool with Fisher-Yates before picking
    const shuffled = [...finalPool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const chosen = shuffled[Math.floor(Math.random() * shuffled.length)];
    newlyChosenIds.push(chosen.id);
    sessionQuestions.push(randomizeQuestionOptions(chosen));
  }

  recordUsedQuestionIds(newlyChosenIds);
  return sessionQuestions;
}

// LocalStorage Keys (Incremented to v2 so new high-stakes Millionaire questions load automatically)
const CONFIG_STORAGE_KEY = 'wwtbam_ng_config_v2';
const QUESTIONS_STORAGE_KEY = 'wwtbam_ng_questions_v2';
const LEADERBOARD_STORAGE_KEY = 'wwtbam_ng_leaderboard_v1';

export function loadConfig(): GameConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    const allCats = Array.isArray(parsed.allCategories) && parsed.allCategories.length > 0
      ? parsed.allCategories
      : [...BUILTIN_CATEGORIES];
    const enabledCats = Array.isArray(parsed.enabledCategories) && parsed.enabledCategories.length > 0
      ? parsed.enabledCategories
      : [...allCats];
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      allCategories: allCats,
      enabledCategories: enabledCats,
    };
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
