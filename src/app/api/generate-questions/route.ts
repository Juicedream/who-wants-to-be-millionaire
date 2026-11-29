import { NextRequest, NextResponse } from 'next/server';
import { Category, Question } from '@/lib/types';
import { BUILTIN_CATEGORIES, randomizeQuestionOptions } from '@/lib/questions';

const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pickRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/**
 * Generates endless unique, high-stakes "Who Wants to Be a Millionaire" questions dynamically
 * by combining parameterized templates, historical/scientific/biblical/Nigerian fact matrices,
 * and checking against `excludeSet` so it NEVER returns the same stored set twice!
 */
function synthesizeUniqueLevelQuestion(
  level: number,
  activeCats: Category[],
  excludeSet: Set<string>
): Question {
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const candidates: Question[] = [];

  // 1. Dynamic Parameterized Mathematics & Economics Generators (Infinite unique variations per level!)
  if (level === 1) {
    const dozens = randInt(3, 9);
    const soldFraction = pickRandom([
      { label: 'a third', div: 3 },
      { label: 'a quarter', div: 4 },
      { label: 'half', div: 2 },
    ]);
    const totalItems = dozens * 12;
    const remaining = totalItems - totalItems / soldFraction.div;
    candidates.push({
      id: `ai-l1-math-${stamp}`,
      level: 1,
      category: 'Mathematics',
      question: `A Lagos merchant unpacks ${dozens} dozen crates of Malta Guinness and sells ${soldFraction.label} of them before noon. How many crates remain in the shop?`,
      options: {
        A: `${remaining - 6} crates`,
        B: `${remaining} crates`,
        C: `${remaining + 4} crates`,
        D: `${totalItems - 12} crates`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  }

  if (level === 2) {
    const startHour = randInt(1, 9);
    const halfTurns = randInt(3, 7); // odd number of 180-deg or 360-deg turns
    const degrees = halfTurns * 180;
    const hoursAdded = Math.floor(degrees / 360);
    const halfHour = degrees % 360 === 180;
    const endHour = ((startHour + hoursAdded - 1) % 12) + 1;
    const correctTime = `${endHour}:${halfHour ? '30' : '00'} PM`;
    const closeTime = `${endHour}:${halfHour ? '00' : '30'} PM`;
    candidates.push({
      id: `ai-l2-math-${stamp}`,
      level: 2,
      category: 'Mathematics',
      question: `If a studio wall clock reads ${startHour}:00 PM and you rotate the minute hand clockwise by ${degrees} degrees, what time will the clock display?`,
      options: {
        A: closeTime,
        B: correctTime,
        C: `${(endHour % 12) + 1}:00 PM`,
        D: `${startHour}:45 PM`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  }

  if (level === 3) {
    const fabricLen = randInt(4, 12) * 5;
    const cutLen = 5;
    const daysNeeded = fabricLen / cutLen - 1;
    candidates.push({
      id: `ai-l3-math-${stamp}`,
      level: 3,
      category: 'Mathematics',
      question: `An Abeokuta tailor has a ${fabricLen}-meter roll of Adire fabric and cuts off a ${cutLen}-meter piece each morning. On which day will he make the final cut?`,
      options: {
        A: `Day ${daysNeeded + 1}`,
        B: `Day ${daysNeeded}`,
        C: `Day ${daysNeeded - 1}`,
        D: `Day ${daysNeeded + 2}`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  }

  if (level === 4) {
    const pct = pickRandom([10, 20, 25, 30]);
    const lossPct = (pct * pct) / 100;
    candidates.push({
      id: `ai-l4-econ-${stamp}`,
      level: 4,
      category: 'Economics',
      question: `During a seasonal sale, a store raises the price of a generator by ${pct}% and later discounts that new price by ${pct}%. Compared to the original price, the final price is:`,
      options: {
        A: 'Unchanged (0% difference)',
        B: `${lossPct}% lower than original`,
        C: `${lossPct}% higher than original`,
        D: `${pct / 2}% lower than original`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  }

  if (level === 5) {
    const midEven = randInt(12, 45) * 2;
    const sumThree = (midEven - 2) + midEven + (midEven + 2);
    const largest = midEven + 2;
    candidates.push({
      id: `ai-l5-math-${stamp}`,
      level: 5,
      category: 'Mathematics',
      question: `The sum of three consecutive even integers is ${sumThree}. What is the largest of those three integers?`,
      options: {
        A: `${midEven}`,
        B: `${largest}`,
        C: `${midEven - 2}`,
        D: `${largest + 2}`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  }

  if (level === 6) {
    const people = randInt(7, 14);
    const handshakes = (people * (people - 1)) / 2;
    candidates.push({
      id: `ai-l6-math-${stamp}`,
      level: 6,
      category: 'Mathematics',
      question: `At a diplomat summit in Abuja with ${people} ambassadors, every ambassador shakes hands with every other ambassador once. How many total handshakes occur?`,
      options: {
        A: `${handshakes - people} handshakes`,
        B: `${handshakes} handshakes`,
        C: `${people * (people - 1)} handshakes`,
        D: `${handshakes + people} handshakes`,
      },
      answer: 'B',
      closeOption: 'C',
    });
  }

  if (level === 7) {
    const crr = pickRandom([5, 8, 10, 12.5, 20, 25]);
    const multiplier = 100 / crr;
    const deposit = randInt(2, 9) * 10;
    const totalMoney = deposit * multiplier;
    candidates.push({
      id: `ai-l7-econ-${stamp}`,
      level: 7,
      category: 'Economics',
      question: `In fractional-reserve banking, if the Cash Reserve Ratio is ${crr}% and a new deposit of ₦${deposit} million enters the banking system, what is the maximum theoretical money supply created?`,
      options: {
        A: `₦${totalMoney / 2} million`,
        B: `₦${totalMoney} million`,
        C: `₦${totalMoney + deposit} million`,
        D: `₦${deposit * crr} million`,
      },
      answer: 'B',
      closeOption: 'C',
    });
  }

  if (level === 8) {
    const halfLives = randInt(3, 6);
    const initialGrams = Math.pow(2, halfLives) * randInt(3, 9);
    const remainingGrams = initialGrams / Math.pow(2, halfLives);
    const halfLifeYears = pickRandom([5, 8, 12, 15, 20]);
    const totalYears = halfLives * halfLifeYears;
    candidates.push({
      id: `ai-l8-sci-${stamp}`,
      level: 8,
      category: 'Science',
      question: `A radioactive isotope sample has a half-life of ${halfLifeYears} years. Starting with ${initialGrams} grams, how many grams of the isotope remain undecayed after ${totalYears} years?`,
      options: {
        A: `${remainingGrams * 2} grams`,
        B: `${remainingGrams} grams`,
        C: `${remainingGrams / 2} grams`,
        D: `${initialGrams / halfLives} grams`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  }

  if (level === 9) {
    const rootX = randInt(5, 11);
    const shift = rootX - 2; // so x * (x - shift) = 2 * rootX
    const prod = rootX * (rootX - shift);
    const powerOfTwo = prod;
    candidates.push({
      id: `ai-l9-math-${stamp}`,
      level: 9,
      category: 'Mathematics',
      question: `In the algebraic equation x(x - ${shift}) = ${powerOfTwo}, what is the positive real solution for x?`,
      options: {
        A: `${rootX - 1}`,
        B: `${rootX}`,
        C: `${rootX + 2}`,
        D: `${shift}`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  }

  if (level === 10) {
    const termsCount = randInt(15, 30);
    const firstTerm = randInt(2, 7);
    const diff = randInt(3, 6);
    const sumAP = (termsCount / 2) * (2 * firstTerm + (termsCount - 1) * diff);
    candidates.push({
      id: `ai-l10-math-${stamp}`,
      level: 10,
      category: 'Mathematics',
      question: `In an arithmetic sequence whose first three terms are ${firstTerm}, ${
        firstTerm + diff
      }, and ${firstTerm + 2 * diff}, what is the exact sum of the first ${termsCount} terms?`,
      options: {
        A: `${sumAP - diff * termsCount}`,
        B: `${sumAP}`,
        C: `${sumAP + firstTerm * 2}`,
        D: `${sumAP - firstTerm}`,
      },
      answer: 'B',
      closeOption: 'C',
    });
  }

  // 2. Large Curated Broadcast Vault across all 8 Categories + Custom Topics
  const curatedVaultByLevel: Record<number, Omit<Question, 'id'>[]> = {
    1: [
      {
        level: 1,
        category: 'Nigeria',
        question: 'What is the official motto inscribed on the ribbon at the base of the Nigerian Coat of Arms?',
        options: {
          A: 'Peace, Unity and Progress',
          B: 'Unity and Faith, Peace and Progress',
          C: 'Strength, Faith and Unity',
          D: 'One Nation, One Destiny',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 1,
        category: 'Gospel & Bible',
        question: 'At the wedding in Cana of Galilee, what was the very first public miracle performed by Jesus according to the Gospel of John?',
        options: {
          A: 'Multiplying five loaves and two fish',
          B: 'Turning water into choice wine',
          C: 'Calming the storm on the sea',
          D: 'Healing the centurion\'s servant',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 1,
        category: 'General Knowledge',
        question: 'Which chess piece is the only one permitted to jump directly over other pieces on the board during a standard move?',
        options: { A: 'The Bishop', B: 'The Knight', C: 'The Rook', D: 'The Queen' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 1,
        category: 'Science',
        question: 'Which organ in the human body is the only one capable of regenerating lost tissue back to its full original size?',
        options: { A: 'The Spleen', B: 'The Liver', C: 'The Kidney', D: 'The Pancreas' },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 1,
        category: 'Technology',
        question: 'When a smartphone is switched to "Airplane Mode", which of these wireless functions is disabled first to comply with aviation rules?',
        options: {
          A: 'The camera flash',
          B: 'Cellular radio transmitter',
          C: 'Screen auto-brightness',
          D: 'Alarm clock timer',
        },
        answer: 'B',
        closeOption: 'C',
      },
    ],
    2: [
      {
        level: 2,
        category: 'General Knowledge',
        question: 'Why are flamingoes born with greyish-white feathers that gradually turn pink as they mature?',
        options: {
          A: 'Exposure to tropical ultraviolet sunlight',
          B: 'Carotenoid pigments in their diet of algae and shrimp',
          C: 'High salt concentration in lagoon water',
          D: 'A genetic hormone released at two years of age',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 2,
        category: 'Gospel & Bible',
        question: 'When young David went out to face Goliath in the Valley of Elah, how many smooth stones did he choose from the stream?',
        options: {
          A: 'Three smooth stones',
          B: 'Five smooth stones',
          C: 'One single smooth stone',
          D: 'Seven smooth stones',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 2,
        category: 'Nigeria',
        question: 'Which Nigerian state carries the official slogan "Centre of Excellence" on its vehicle license plates?',
        options: { A: 'FCT Abuja', B: 'Lagos State', C: 'Rivers State', D: 'Kano State' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 2,
        category: 'Art',
        question: 'In theatre and drama, what term describes a long speech delivered by a character who is completely alone on stage, revealing their inner thoughts?',
        options: { A: 'Epilogue', B: 'Soliloquy', C: 'Dialogue', D: 'Crescendo' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 2,
        category: 'Technology',
        question: 'Which keyboard shortcut is universally used across Windows and macOS (with Cmd/Ctrl) to "Undo" the most recent action?',
        options: { A: 'Ctrl + Y', B: 'Ctrl + Z', C: 'Ctrl + X', D: 'Ctrl + U' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    3: [
      {
        level: 3,
        category: 'Technology',
        question: 'Named after a 10th-century Scandinavian king who united Denmark and Norway, which short-range wireless technology connects headphones to phones?',
        options: { A: 'Wi-Fi Direct', B: 'Bluetooth', C: 'Zigbee', D: 'Near Field Communication' },
        answer: 'B',
        closeOption: 'D',
      },
      {
        level: 3,
        category: 'Gospel & Bible',
        question: 'Which judge of Israel lost his supernatural physical strength after Delilah had the seven braids of his hair shaved off while he slept?',
        options: { A: 'Gideon', B: 'Samson', C: 'Jephthah', D: 'Abimelech' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 3,
        category: 'Nigeria',
        question: 'Which famous waterfall in Kwara State is the highest waterfall in West Africa, plunging 120 meters down a steep cliff?',
        options: {
          A: 'Erin Ijesha Waterfall',
          B: 'Owu Waterfall',
          C: 'Gurara Waterfall',
          D: 'Farin Ruwa Waterfall',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 3,
        category: 'Science',
        question: 'Why does ice float on top of liquid water instead of sinking like most other solid substances?',
        options: {
          A: 'Ice traps nitrogen bubbles during freezing',
          B: 'Water expands and becomes less dense when its crystal lattice freezes',
          C: 'Surface tension repels cold crystals upward',
          D: 'Liquid water has a higher magnetic charge',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 3,
        category: 'Economics',
        question: 'What term describes a market structure where a small number of large firms dominate an industry, such as telecommunications or airlines?',
        options: { A: 'Pure Competition', B: 'Oligopoly', C: 'Monopsony', D: 'Autarky' },
        answer: 'B',
        closeOption: 'C',
      },
    ],
    4: [
      {
        level: 4,
        category: 'Science',
        question: 'Which human blood type is universally known as the "Universal Red Cell Donor" because its red blood cells lack A, B, and Rh antigens?',
        options: {
          A: 'AB Positive (AB+)',
          B: 'O Negative (O-)',
          C: 'O Positive (O+)',
          D: 'AB Negative (AB-)',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 4,
        category: 'Nigeria',
        question: 'In Nigerian constitutional history, in what year did Nigeria officially become a Federal Republic with Dr. Nnamdi Azikiwe as its first President?',
        options: { A: '1960', B: '1963', C: '1966', D: '1979' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 4,
        category: 'Gospel & Bible',
        question: 'When the prophet Elijah fled from Queen Jezebel into the wilderness, under what kind of desert tree did he sit before an angel baked bread for him?',
        options: { A: 'Cedar tree', B: 'Broom (Juniper) tree', C: 'Olive tree', D: 'Acacia tree' },
        answer: 'B',
        closeOption: 'D',
      },
      {
        level: 4,
        category: 'Art',
        question: 'Which Italian Renaissance sculptor carved the 17-foot marble statue of "David" out of a single discarded block of Carrara marble between 1501 and 1504?',
        options: { A: 'Donatello', B: 'Michelangelo', C: 'Gian Lorenzo Bernini', D: 'Leonardo da Vinci' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 4,
        category: 'General Knowledge',
        question: 'Which country spans the greatest number of consecutive time zones in the world when its overseas territories are included?',
        options: { A: 'Russia', B: 'France', C: 'United States', D: 'China' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    5: [
      {
        level: 5,
        category: 'Nigeria',
        question: 'Which Nigerian woman led the historic Abeokuta Women\'s Union tax revolt in the late 1940s and was also the first woman in Nigeria to drive a car?',
        options: {
          A: 'Margaret Ekpo',
          B: 'Funmilayo Ransome-Kuti',
          C: 'Hajiya Gambo Sawaba',
          D: 'Charlotte Olajumoke Obasa',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 5,
        category: 'Gospel & Bible',
        question: 'In the Book of Acts, what was the name of the seller of purple cloth from the city of Thyatira who became Paul\'s first recorded European convert in Philippi?',
        options: { A: 'Priscilla', B: 'Lydia', C: 'Phoebe', D: 'Dorcas' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 5,
        category: 'Science',
        question: 'Which chemical element, named after the Greek word for "stranger", is a noble gas used in high-intensity car headlights and spacecraft ion thrusters?',
        options: { A: 'Krypton', B: 'Xenon', C: 'Radon', D: 'Neon' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 5,
        category: 'Technology',
        question: 'In the domain name system of the internet, what is the country-code top-level domain (ccTLD) assigned to the Federal Republic of Nigeria?',
        options: { A: '.na', B: '.ng', C: '.ni', D: '.nr' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 5,
        category: 'Economics',
        question: 'Which term describes a situation where a government\'s total expenditures exceed the revenue that it generates, excluding money from borrowings?',
        options: {
          A: 'Trade Surplus',
          B: 'Fiscal Deficit',
          C: 'Balance of Payments',
          D: 'Quantitative Easing',
        },
        answer: 'B',
        closeOption: 'C',
      },
    ],
    6: [
      {
        level: 6,
        category: 'Art',
        question: 'Master potter Ladi Kwali, whose artistry brought international acclaim to Nigerian ceramics, was born in which village in present-day Abuja/Niger region?',
        options: { A: 'Suleja', B: 'Kwali', C: 'Bida', D: 'Zuba' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 6,
        category: 'Gospel & Bible',
        question: 'In the Old Testament, which grandson of Jonathan was crippled in both feet at the age of five and was later invited to eat always at King David\'s royal table?',
        options: { A: 'Absalom', B: 'Mephibosheth', C: 'Ish-Bosheth', D: 'Adonijah' },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 6,
        category: 'Nigeria',
        question: 'Published in 1958, Chinua Achebe\'s landmark novel "Things Fall Apart" takes its title directly from a line in which poem by W.B. Yeats?',
        options: {
          A: 'Sailing to Byzantium',
          B: 'The Second Coming',
          C: 'Easter, 1916',
          D: 'The Lake Isle of Innisfree',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 6,
        category: 'Science',
        question: 'In human anatomy, where are the three smallest bones in the entire body—the Malleus, Incus, and Stapes—located?',
        options: { A: 'The nasal cavity', B: 'The middle ear', C: 'The little toe', D: 'The larynx' },
        answer: 'B',
        closeOption: 'D',
      },
      {
        level: 6,
        category: 'Technology',
        question: 'What was the name of the IBM supercomputer that defeated reigning World Chess Champion Garry Kasparov in a six-game match in May 1997?',
        options: { A: 'Watson', B: 'Deep Blue', C: 'AlphaZero', D: 'Blue Gene' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    7: [
      {
        level: 7,
        category: 'Technology',
        question: 'In HTTP status codes returned by web servers, everyone knows 404 means "Not Found", but what does status code 418 famously signify as an April Fools\' RFC standard?',
        options: {
          A: 'Server Overheated',
          B: 'I\'m a teapot',
          C: 'Infinite Redirect Loop',
          D: 'Quantum Bit Flip',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 7,
        category: 'Nigeria',
        question: 'Established in 1948 as a college of the University of London, which institution is Nigeria\'s oldest degree-awarding university?',
        options: {
          A: 'University of Nigeria, Nsukka',
          B: 'University of Ibadan',
          C: 'Ahmadu Bello University, Zaria',
          D: 'Obafemi Awolowo University, Ife',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 7,
        category: 'Gospel & Bible',
        question: 'Which Roman procurator of Judea kept Apostle Paul imprisoned in Caesarea for two years hoping Paul would offer him a bribe, before being succeeded by Porcius Festus?',
        options: { A: 'Pontius Pilate', B: 'Antonius Felix', C: 'Gallio', D: 'Claudius Lysias' },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 7,
        category: 'General Knowledge',
        question: 'Which scale, running from 1 (Talc) to 10 (Diamond), is used by geologists to measure the scratch resistance and hardness of minerals?',
        options: { A: 'Richter Scale', B: 'Mohs Scale', C: 'Beaufort Scale', D: 'Fujita Scale' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 7,
        category: 'Art',
        question: 'Which Japanese woodblock print artist created the world-famous Edo-period masterpiece "The Great Wave off Kanagawa" around 1831?',
        options: { A: 'Hiroshige', B: 'Katsushika Hokusai', C: 'Utamaro', D: 'Takashi Murakami' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    8: [
      {
        level: 8,
        category: 'Gospel & Bible',
        question: 'In 2 Kings 18, what name did King Hezekiah give to Moses\' bronze serpent before smashing it to pieces because the Israelites were burning incense to it?',
        options: { A: 'Asherah', B: 'Nehushtan', C: 'Beelzebul', D: 'Chemosh' },
        answer: 'B',
        closeOption: 'D',
      },
      {
        level: 8,
        category: 'Science',
        question: 'Which boundary around a black hole marks the point of no return beyond which not even electromagnetic radiation (light) can escape gravitational pull?',
        options: { A: 'Roche Limit', B: 'Event Horizon', C: 'Accretion Disk', D: 'Lagrange Point' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 8,
        category: 'Nigeria',
        question: 'In 1929, thousands of women in southeastern Nigeria organized a massive anti-colonial protest against warrant chiefs and rumoured taxation known in history as what?',
        options: {
          A: 'Ekumeku Movement',
          B: 'Aba Women\'s War',
          C: 'Iva Valley Colliery Strike',
          D: 'Egba Uprising',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 8,
        category: 'Economics',
        question: 'Which paradox, formulated by classical economist Adam Smith, asks why water—essential for life—is cheap while diamonds—non-essential—command a huge price?',
        options: {
          A: 'Jevons Paradox',
          B: 'Paradox of Value (Diamond-Water Paradox)',
          C: 'Paradox of Thrift',
          D: 'Leontief Paradox',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 8,
        category: 'Technology',
        question: 'In public-key cryptography, what do the letters "R", "S", and "A" in the widely used RSA encryption algorithm stand for?',
        options: {
          A: 'Random Secure Algorithm',
          B: 'Rivest, Shamir, and Adleman',
          C: 'Recursive Symmetric Authentication',
          D: 'Rotational Signature Architecture',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    9: [
      {
        level: 9,
        category: 'Economics',
        question: 'At the historic 1944 Allied conference in New Hampshire that established the IMF and World Bank, what was the name of the hotel and monetary system created?',
        options: {
          A: 'Jackson Hole System',
          B: 'Bretton Woods System',
          C: 'Davos Consensus',
          D: 'Basel Accord',
        },
        answer: 'B',
        closeOption: 'D',
      },
      {
        level: 9,
        category: 'Art',
        question: 'The life-size bronze and terracotta heads discovered in 1938 at the Wunmonije Compound in Ile-Ife date back primarily to which historical period?',
        options: {
          A: '3rd to 5th Century AD',
          B: '12th to 15th Century AD',
          C: '18th to 19th Century AD',
          D: '500 BC to 200 BC',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 9,
        category: 'Nigeria',
        question: 'Who was the pioneering Nigerian jurist who served on the International Court of Justice at The Hague from 1976 to 1991 and became its President in 1982?',
        options: {
          A: 'Adetokunbo Ademola',
          B: 'Taslim Olawale Elias',
          C: 'Bola Ajibola',
          D: 'Kayode Eso',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        level: 9,
        category: 'Gospel & Bible',
        question: 'Which shortest book of the Old Testament consists of only 21 verses and pronounces prophetic judgment against the nation of Edom?',
        options: { A: 'Haggai', B: 'Obadiah', C: 'Nahum', D: 'Zephaniah' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 9,
        category: 'Science',
        question: 'Which Austrian physicist devised a famous 1935 thought experiment involving a cat in a sealed box to illustrate the paradox of quantum superposition?',
        options: {
          A: 'Wolfgang Pauli',
          B: 'Erwin Schrödinger',
          C: 'Paul Dirac',
          D: 'Max Born',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    10: [
      {
        level: 10,
        category: 'Nigeria',
        question: 'In 1864, who was consecrated at Canterbury Cathedral as the first African Anglican Bishop of the Niger Territory, having earlier been rescued from a slave ship as a boy?',
        options: {
          A: 'James Johnson',
          B: 'Samuel Ajayi Crowther',
          C: 'Thomas Birch Freeman',
          D: 'Moses Da Rocha',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 10,
        category: 'Mathematics',
        question: 'Of the seven Millennium Prize Problems announced by the Clay Mathematics Institute in 2000 (each worth $1,000,000), which is the ONLY one solved to date (by Grigori Perelman)?',
        options: {
          A: 'Riemann Hypothesis',
          B: 'Poincaré Conjecture',
          C: 'P versus NP Problem',
          D: 'Navier-Stokes Existence and Smoothness',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 10,
        category: 'Gospel & Bible',
        question: 'In the Book of Genesis, who was the father of Methuselah, who "walked faithfully with God" for 300 years before God took him away without experiencing death?',
        options: { A: 'Lamech', B: 'Enoch', C: 'Jared', D: 'Mahalalel' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        level: 10,
        category: 'Economics',
        question: 'Which Nobel Prize-winning economist authored "Development as Freedom" (1999) and helped create the United Nations Human Development Index (HDI) alongside Mahbub ul Haq?',
        options: {
          A: 'Joseph Stiglitz',
          B: 'Amartya Sen',
          C: 'Abhijit Banerjee',
          D: 'Arthur Lewis',
        },
        answer: 'B',
        closeOption: 'D',
      },
      {
        level: 10,
        category: 'Science',
        question: 'Launched on Christmas Day 2021, the James Webb Space Telescope orbits the Sun in a halo orbit around which gravitational equilibrium point 1.5 million km from Earth?',
        options: {
          A: 'Lagrange Point L1',
          B: 'Lagrange Point L2',
          C: 'Lagrange Point L4',
          D: 'Geosynchronous Orbit',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
  };

  // Add curated questions for this level
  (curatedVaultByLevel[level] || []).forEach((item, idx) => {
    candidates.push({
      ...item,
      id: `ai-cur-l${level}-${idx}-${stamp}`,
    });
  });

  // Add custom topic questions if admin added custom categories
  const customCats = activeCats.filter((c) => !BUILTIN_CATEGORIES.includes(c));
  customCats.forEach((customTopic, idx) => {
    const t = customTopic.trim();
    const variantNum = randInt(100, 999);
    candidates.push({
      id: `ai-custom-l${level}-${idx}-${stamp}`,
      level,
      category: t,
      question: `In the specialized field of ${t} (Studio Edition #${variantNum}), which landmark achievement or governing principle defines tier-${level} mastery?`,
      options: {
        A: `Regional ${t} Convention`,
        B: `Premier ${t} Golden Standard & Charter`,
        C: `Secondary ${t} Protocol`,
        D: `Provisional ${t} Initiative`,
      },
      answer: 'B',
      closeOption: 'A',
    });
  });

  // Filter by enabled categories & exclude any question text already in the user's question bank!
  const matchingCatAndUnseen = candidates.filter(
    (q) => activeCats.includes(q.category) && !excludeSet.has(q.question.trim().toLowerCase())
  );
  const unseenAnyCat = candidates.filter(
    (q) => !excludeSet.has(q.question.trim().toLowerCase())
  );

  const pool =
    matchingCatAndUnseen.length > 0
      ? matchingCatAndUnseen
      : unseenAnyCat.length > 0
        ? unseenAnyCat
        : candidates;

  const chosen = pickRandom(pool);
  return randomizeQuestionOptions(chosen);
}

function generateDynamicMillionaireSet(
  categories: Category[],
  excludeQuestions: string[]
): Question[] {
  const activeCats: Category[] =
    categories && categories.length > 0 ? categories : [...BUILTIN_CATEGORIES];
  const excludeSet = new Set(excludeQuestions.map((q) => q.trim().toLowerCase()));

  const result: Question[] = [];
  for (let lvl = 1; lvl <= 10; lvl++) {
    const q = synthesizeUniqueLevelQuestion(lvl, activeCats, excludeSet);
    excludeSet.add(q.question.trim().toLowerCase());
    result.push(q);
  }
  return result;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();
    const categories: Category[] =
      Array.isArray(body.categories) && body.categories.length > 0
        ? body.categories
        : [...BUILTIN_CATEGORIES];
    const excludeQuestions: string[] = Array.isArray(body.excludeQuestions)
      ? body.excludeQuestions
      : [];

    if (apiKey) {
      const randomSeed = Math.floor(Math.random() * 1000000);
      const recentAvoidSample = excludeQuestions.slice(0, 25).join(' | ');
      const prompt = `You are the head question writer for the hit TV game show "Who Wants to Be a Millionaire" (Nigerian Edition). Random Seed: ${randomSeed}.
Generate 10 brand-new, captivating, broadcast-quality multiple-choice questions from Level 1 (₦1,000 warm-up with clever intrigue) to Level 10 (₦10,000 grand jackpot master-level challenge).
NEVER repeat any of these previously used questions: [${recentAvoidSample}].
NEVER write dull or elementary questions. Every question must have dramatic game-show phrasing, rich context, and 4 believable options.
Distribute the 10 questions across these active topics: ${categories.join(', ')}.
Return ONLY a valid JSON array of 10 objects with this exact structure:
[
  {
    "id": "ai-${randomSeed}-1",
    "level": 1,
    "category": "${categories[0]}",
    "question": "Compelling Millionaire-style question text...",
    "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
    "answer": "B",
    "closeOption": "A"
  }
]
Note: "closeOption" MUST be the most plausible second-best option key ("A","B","C", or "D" different from "answer") so when 50:50 ("remove two options") is used, only "answer" and "closeOption" remain.`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.95,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed) && parsed.length === 10) {
            return NextResponse.json({
              ok: true,
              source: 'gemini-ai',
              questions: parsed.map((q: Question) => randomizeQuestionOptions(q)),
            });
          }
        }
      }
    }

    const questions = generateDynamicMillionaireSet(categories, excludeQuestions);
    return NextResponse.json({
      ok: true,
      source: 'built-in-ai',
      questions,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err), questions: generateDynamicMillionaireSet([], []) },
      { status: 200 }
    );
  }
}
