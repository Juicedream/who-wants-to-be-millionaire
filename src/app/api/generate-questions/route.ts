import { NextRequest, NextResponse } from 'next/server';
import { Category, Question } from '@/lib/types';
import { BUILTIN_CATEGORIES } from '@/lib/questions';

function buildCustomTopicQuestion(topic: string, level: number): Question {
  const t = topic.trim();
  const lower = t.toLowerCase();
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (lower.includes('sport') || lower.includes('football') || lower.includes('soccer')) {
    return {
      id: `ai-custom-${level}-${stamp}`,
      level,
      category: t,
      question:
        level <= 5
          ? 'In 1994, Nigeria\'s Super Eagles won their first AFCON title on foreign soil after defeating Zambia 2–1 in the final in which country?'
          : 'Who scored both goals for Nigeria in the 1994 Africa Cup of Nations final against Zambia in Tunis?',
      options:
        level <= 5
          ? { A: 'Morocco', B: 'Tunisia', C: 'Senegal', D: 'Egypt' }
          : { A: 'Rashidi Yekini', B: 'Emmanuel Amunike', C: 'Daniel Amokachi', D: 'Jay-Jay Okocha' },
      answer: 'B',
      closeOption: 'A',
    };
  }

  if (lower.includes('music') || lower.includes('afrobeat') || lower.includes('entertainment')) {
    return {
      id: `ai-custom-${level}-${stamp}`,
      level,
      category: t,
      question:
        level <= 5
          ? 'Which Nigerian Afrobeats superstar won the Grammy Award for Best Global Music Album in 2021 for his album "Twice as Tall"?'
          : 'Legendary Afrobeat pioneer Fela Anikulapo Kuti named his famous Lagos commune and recording studio after which independent republic?',
      options:
        level <= 5
          ? { A: 'Wizkid', B: 'Burna Boy', C: 'Davido', D: 'Olamide' }
          : { A: 'Shrine Republic', B: 'Kalakuta Republic', C: 'Afrika 70 Republic', D: 'Abami Eda Republic' },
      answer: 'B',
      closeOption: 'A',
    };
  }

  return {
    id: `ai-custom-${level}-${stamp}`,
    level,
    category: t,
    question: `In the specialized domain of ${t}, which milestone principle is internationally recognized at difficulty tier ${level} of 10?`,
    options: {
      A: `Secondary ${t} Protocol`,
      B: `Foundational ${t} Standard & Charter`,
      C: `Auxiliary ${t} Hypothesis`,
      D: `Provisional ${t} Directive`,
    },
    answer: 'B',
    closeOption: 'A',
  };
}

function generateDynamicMillionaireSet(categories: Category[]): Question[] {
  const activeCats: Category[] =
    categories && categories.length > 0 ? categories : [...BUILTIN_CATEGORIES];

  const customCats = activeCats.filter((c) => !BUILTIN_CATEGORIES.includes(c));
  const stamp = Date.now();

  const poolByLevel: Record<number, Question[]> = {
    1: [
      {
        id: `ai-l1-ng-${stamp}`,
        level: 1,
        category: 'Nigeria',
        question:
          'What is the official motto inscribed on the ribbon at the base of the Nigerian Coat of Arms?',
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
        id: `ai-l1-bible-${stamp}`,
        level: 1,
        category: 'Gospel & Bible',
        question:
          'At the wedding in Cana of Galilee, what was the very first public miracle performed by Jesus according to the Gospel of John?',
        options: {
          A: 'Multiplying five loaves and two fish',
          B: 'Turning water into choice wine',
          C: 'Calming the storm on the sea',
          D: 'Healing the centurion\'s servant',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    2: [
      {
        id: `ai-l2-gk-${stamp}`,
        level: 2,
        category: 'General Knowledge',
        question:
          'Why are flamingoes born with greyish-white feathers that gradually turn pink as they mature?',
        options: {
          A: 'Exposure to tropical ultraviolet sunlight',
          B: 'Carotenoid pigments in their diet of algae and shrimp',
          C: 'High salt concentration in lagoon water',
          D: 'A genetic mutation at two years of age',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l2-bible-${stamp}`,
        level: 2,
        category: 'Gospel & Bible',
        question:
          'When young David went out to face Goliath in the Valley of Elah, how many smooth stones did he choose from the stream?',
        options: {
          A: 'Three smooth stones',
          B: 'Five smooth stones',
          C: 'One single smooth stone',
          D: 'Seven smooth stones',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    3: [
      {
        id: `ai-l3-math-${stamp}`,
        level: 3,
        category: 'Mathematics',
        question:
          'A tailor has a 30-meter roll of Ankara fabric. Every day he cuts off a 5-meter piece. On which day will he make the final cut?',
        options: {
          A: 'The 6th day',
          B: 'The 5th day',
          C: 'The 4th day',
          D: 'The 7th day',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        id: `ai-l3-tech-${stamp}`,
        level: 3,
        category: 'Technology',
        question:
          'Named after a 10th-century Scandinavian king who united Denmark and Norway, which short-range wireless technology connects headphones to phones?',
        options: {
          A: 'Wi-Fi Direct',
          B: 'Bluetooth',
          C: 'Zigbee',
          D: 'AirDrop',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    4: [
      {
        id: `ai-l4-econ-${stamp}`,
        level: 4,
        category: 'Economics',
        question:
          'When a central bank raises its benchmark interest rate (such as the CBN Monetary Policy Rate), what is the primary macroeconomic goal?',
        options: {
          A: 'To print more physical currency notes',
          B: 'To curb inflation by cooling excess borrowing',
          C: 'To immediately double government tax revenue',
          D: 'To subsidize imported luxury goods',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l4-sci-${stamp}`,
        level: 4,
        category: 'Science',
        question:
          'Which human blood type is universally known as the "Universal Red Cell Donor" because its red blood cells lack A, B, and Rh antigens?',
        options: {
          A: 'AB Positive (AB+)',
          B: 'O Negative (O-)',
          C: 'O Positive (O+)',
          D: 'AB Negative (AB-)',
        },
        answer: 'B',
        closeOption: 'C',
      },
    ],
    5: [
      {
        id: `ai-l5-ng-${stamp}`,
        level: 5,
        category: 'Nigeria',
        question:
          'Which Nigerian woman led the historic Abeokuta Women\'s Union tax revolt in the late 1940s and was also the first woman in Nigeria to drive a car?',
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
        id: `ai-l5-bible-${stamp}`,
        level: 5,
        category: 'Gospel & Bible',
        question:
          'In the Book of Acts, what was the name of the seller of purple cloth from the city of Thyatira who became Paul\'s first recorded European convert in Philippi?',
        options: {
          A: 'Priscilla',
          B: 'Lydia',
          C: 'Phoebe',
          D: 'Dorcas',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    6: [
      {
        id: `ai-l6-art-${stamp}`,
        level: 6,
        category: 'Art',
        question:
          'Master potter Ladi Kwali, whose artistry brought international acclaim to Nigerian ceramics, was born in which village in present-day Niger State?',
        options: {
          A: 'Suleja',
          B: 'Kwali',
          C: 'Bida',
          D: 'Minna',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        id: `ai-l6-math-${stamp}`,
        level: 6,
        category: 'Mathematics',
        question:
          'In a room of 6 people, if everyone shakes hands with every other person exactly once, how many total handshakes take place?',
        options: {
          A: '12 handshakes',
          B: '15 handshakes',
          C: '18 handshakes',
          D: '30 handshakes',
        },
        answer: 'B',
        closeOption: 'C',
      },
    ],
    7: [
      {
        id: `ai-l7-tech-${stamp}`,
        level: 7,
        category: 'Technology',
        question:
          'In HTTP status codes returned by web servers, everyone knows 404 means "Not Found", but what does status code 418 famously signify as an April Fools\' RFC standard?',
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
        id: `ai-l7-ng-${stamp}`,
        level: 7,
        category: 'Nigeria',
        question:
          'Established in 1948 as a college of the University of London, which institution is Nigeria\'s oldest degree-awarding university?',
        options: {
          A: 'University of Nigeria, Nsukka',
          B: 'University of Ibadan',
          C: 'Ahmadu Bello University, Zaria',
          D: 'Obafemi Awolowo University, Ife',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    8: [
      {
        id: `ai-l8-bible-${stamp}`,
        level: 8,
        category: 'Gospel & Bible',
        question:
          'In 2 Kings 18, what name did King Hezekiah give to Moses\' bronze serpent before smashing it to pieces because the Israelites were burning incense to it?',
        options: {
          A: 'Asherah',
          B: 'Nehushtan',
          C: 'Beelzebul',
          D: 'Chemosh',
        },
        answer: 'B',
        closeOption: 'D',
      },
      {
        id: `ai-l8-sci-${stamp}`,
        level: 8,
        category: 'Science',
        question:
          'Which boundary around a black hole marks the point of no return beyond which not even electromagnetic radiation (light) can escape gravitational pull?',
        options: {
          A: 'Roche Limit',
          B: 'Event Horizon',
          C: 'Accretion Disk',
          D: 'Lagrange Point',
        },
        answer: 'B',
        closeOption: 'C',
      },
    ],
    9: [
      {
        id: `ai-l9-econ-${stamp}`,
        level: 9,
        category: 'Economics',
        question:
          'At the historic 1944 Allied conference in New Hampshire that established the IMF and World Bank, what was the name of the hotel and monetary system created?',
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
        id: `ai-l9-art-${stamp}`,
        level: 9,
        category: 'Art',
        question:
          'The life-size bronze and terracotta heads discovered in 1938 at the Wunmonije Compound in Ile-Ife date back primarily to which historical period?',
        options: {
          A: '3rd to 5th Century AD',
          B: '12th to 15th Century AD',
          C: '18th to 19th Century AD',
          D: '500 BC to 200 BC',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    10: [
      {
        id: `ai-l10-ng-${stamp}`,
        level: 10,
        category: 'Nigeria',
        question:
          'In 1864, who was consecrated at Canterbury Cathedral as the first African Anglican Bishop of the Niger Territory, having earlier been rescued from a slave ship as a boy?',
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
        id: `ai-l10-math-${stamp}`,
        level: 10,
        category: 'Mathematics',
        question:
          'Of the seven Millennium Prize Problems announced by the Clay Mathematics Institute in 2000 (each worth $1,000,000), which is the ONLY one solved to date (by Grigori Perelman)?',
        options: {
          A: 'Riemann Hypothesis',
          B: 'Poincaré Conjecture',
          C: 'P versus NP Problem',
          D: 'Navier-Stokes Existence and Smoothness',
        },
        answer: 'B',
        closeOption: 'A',
      },
    ],
  };

  // Inject custom topic questions if admin added custom topics
  if (customCats.length > 0) {
    customCats.forEach((customTopic, idx) => {
      const targetLevel = ((idx * 3) % 10) + 1;
      poolByLevel[targetLevel].unshift(buildCustomTopicQuestion(customTopic, targetLevel));
    });
  }

  const result: Question[] = [];
  for (let lvl = 1; lvl <= 10; lvl++) {
    const candidates = poolByLevel[lvl].filter((q) => activeCats.includes(q.category));
    const list = candidates.length > 0 ? candidates : poolByLevel[lvl];
    result.push(list[Math.floor(Math.random() * list.length)]);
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

    if (apiKey) {
      const prompt = `You are the head question writer for the hit TV game show "Who Wants to Be a Millionaire" (Nigerian Edition).
Generate 10 captivating, authentic broadcast-quality multiple-choice questions from Level 1 (₦1,000 warm-up with clever intrigue) to Level 10 (₦10,000 grand jackpot master-level challenge).
NEVER write dull, elementary, or generic grade-school questions like "What is 25+35" or "What is the capital of Nigeria". Every question must have dramatic game-show phrasing, rich context, and 4 believable options.
Distribute the 10 questions across these active topics: ${categories.join(', ')}.
Return ONLY a valid JSON array of 10 objects with this exact structure:
[
  {
    "id": "unique-id",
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
              temperature: 0.85,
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
              questions: parsed,
            });
          }
        }
      }
    }

    const questions = generateDynamicMillionaireSet(categories);
    return NextResponse.json({
      ok: true,
      source: 'built-in-ai',
      questions,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err), questions: generateDynamicMillionaireSet([]) },
      { status: 200 }
    );
  }
}
