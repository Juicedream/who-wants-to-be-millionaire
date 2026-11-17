import { NextRequest, NextResponse } from 'next/server';
import { Category, Question } from '@/lib/types';

function generateDynamicProceduralSet(categories: Category[]): Question[] {
  const activeCats: Category[] =
    categories && categories.length > 0
      ? categories
      : [
          'Gospel & Bible',
          'General Knowledge',
          'Nigeria',
          'Art',
          'Science',
          'Technology',
          'Economics',
          'Mathematics',
        ];

  const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  // Dynamic Math + Multi-category pool per level (Levels 1 to 10)
  const a1 = randInt(12, 45);
  const b1 = randInt(15, 50);
  const sum1 = a1 + b1;

  const multA = randInt(7, 14);
  const multB = randInt(8, 15);
  const prod3 = multA * multB;

  const xVal = randInt(4, 15);
  const coeff = randInt(3, 7);
  const constTerm = randInt(5, 18);
  const rhs = coeff * xVal + constTerm;

  const costPrice = randInt(2, 8) * 1000;
  const pctProfit = [15, 20, 25, 30, 40][randInt(0, 4)];
  const sellPrice = costPrice + (costPrice * pctProfit) / 100;

  const generatedByLevel: Record<number, Question[]> = {
    1: [
      {
        id: `ai-l1-math-${Date.now()}`,
        level: 1,
        category: 'Mathematics',
        question: `What is the sum of ${a1} and ${b1}?`,
        options: {
          A: `${sum1 - 10}`,
          B: `${sum1}`,
          C: `${sum1 + 2}`,
          D: `${sum1 + 12}`,
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l1-bible-${Date.now()}`,
        level: 1,
        category: 'Gospel & Bible',
        question: 'What is the very first book of the Holy Bible?',
        options: { A: 'Exodus', B: 'Genesis', C: 'Matthew', D: 'Psalms' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        id: `ai-l1-ng-${Date.now()}`,
        level: 1,
        category: 'Nigeria',
        question: 'What is the official currency of the Federal Republic of Nigeria?',
        options: { A: 'Cedi', B: 'Naira', C: 'Shilling', D: 'Rand' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    2: [
      {
        id: `ai-l2-ng-${Date.now()}`,
        level: 2,
        category: 'Nigeria',
        question: 'Which animal is featured in pairs supporting the shield on the Nigerian Coat of Arms?',
        options: { A: 'Two Lions', B: 'Two White Horses', C: 'Two Eagles', D: 'Two Elephants' },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l2-bible-${Date.now()}`,
        level: 2,
        category: 'Gospel & Bible',
        question: 'Who defeated the Philistine giant Goliath with a sling and a stone?',
        options: { A: 'Saul', B: 'David', C: 'Solomon', D: 'Samson' },
        answer: 'B',
        closeOption: 'D',
      },
    ],
    3: [
      {
        id: `ai-l3-math-${Date.now()}`,
        level: 3,
        category: 'Mathematics',
        question: `What is ${multA} multiplied by ${multB}?`,
        options: {
          A: `${prod3 - multA}`,
          B: `${prod3}`,
          C: `${prod3 + 2}`,
          D: `${prod3 + 15}`,
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l3-tech-${Date.now()}`,
        level: 3,
        category: 'Technology',
        question: 'What does "CPU" stand for in computer hardware?',
        options: {
          A: 'Central Processing Unit',
          B: 'Core Power Utility',
          C: 'Computer Personal Unit',
          D: 'Central Program Uploader',
        },
        answer: 'A',
        closeOption: 'C',
      },
    ],
    4: [
      {
        id: `ai-l4-econ-${Date.now()}`,
        level: 4,
        category: 'Economics',
        question: 'Which institution is the apex bank responsible for monetary policy in Nigeria?',
        options: {
          A: 'Federal Ministry of Finance',
          B: 'Central Bank of Nigeria (CBN)',
          C: 'Nigeria Deposit Insurance Corporation',
          D: 'Securities and Exchange Commission',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        id: `ai-l4-sci-${Date.now()}`,
        level: 4,
        category: 'Science',
        question: 'At what temperature on the Celsius scale does pure water boil at standard sea-level pressure?',
        options: { A: '90°C', B: '100°C', C: '120°C', D: '212°C' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    5: [
      {
        id: `ai-l5-math-${Date.now()}`,
        level: 5,
        category: 'Mathematics',
        question: `Solve for x in the equation: ${coeff}x + ${constTerm} = ${rhs}`,
        options: {
          A: `${xVal - 2}`,
          B: `${xVal}`,
          C: `${xVal + 1}`,
          D: `${xVal + 4}`,
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l5-bible-${Date.now()}`,
        level: 5,
        category: 'Gospel & Bible',
        question: 'Which apostle wrote the majority of the Epistles (letters) in the New Testament?',
        options: { A: 'Apostle Peter', B: 'Apostle Paul', C: 'Apostle John', D: 'Apostle James' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    6: [
      {
        id: `ai-l6-econ-${Date.now()}`,
        level: 6,
        category: 'Economics',
        question: `A merchant buys goods for ₦${costPrice.toLocaleString()} and sells them for ₦${sellPrice.toLocaleString()}. What is the percentage profit?`,
        options: {
          A: `${pctProfit - 5}%`,
          B: `${pctProfit}%`,
          C: `${pctProfit + 5}%`,
          D: `${pctProfit + 15}%`,
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l6-art-${Date.now()}`,
        level: 6,
        category: 'Art',
        question: 'Traditional indigo-dyed cloth known as "Adire" is most famously associated with which Nigerian city?',
        options: { A: 'Abeokuta', B: 'Benin City', C: 'Calabar', D: 'Zaria' },
        answer: 'A',
        closeOption: 'B',
      },
    ],
    7: [
      {
        id: `ai-l7-ng-${Date.now()}`,
        level: 7,
        category: 'Nigeria',
        question: 'Who designed the national flag of Nigeria in 1959?',
        options: {
          A: 'Benedict Odiase',
          B: 'Taiwo Akinkunmi',
          C: 'Herbert Macaulay',
          D: 'Ahmadu Bello',
        },
        answer: 'B',
        closeOption: 'A',
      },
      {
        id: `ai-l7-tech-${Date.now()}`,
        level: 7,
        category: 'Technology',
        question: 'Which company developed the open-source React JavaScript library?',
        options: { A: 'Google', B: 'Meta (Facebook)', C: 'Microsoft', D: 'Amazon' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    8: [
      {
        id: `ai-l8-bible-${Date.now()}`,
        level: 8,
        category: 'Gospel & Bible',
        question: 'On which island was the Apostle John exiled when he received the visions of the Book of Revelation?',
        options: { A: 'Cyprus', B: 'Patmos', C: 'Malta', D: 'Crete' },
        answer: 'B',
        closeOption: 'A',
      },
      {
        id: `ai-l8-sci-${Date.now()}`,
        level: 8,
        category: 'Science',
        question: 'What is the SI derived unit of electrical resistance?',
        options: { A: 'Ampere', B: 'Ohm', C: 'Farad', D: 'Tesla' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    9: [
      {
        id: `ai-l9-econ-${Date.now()}`,
        level: 9,
        category: 'Economics',
        question: 'What economic metric measures income inequality within a nation on a scale from 0 to 1?',
        options: {
          A: 'Consumer Price Index',
          B: 'Gini Coefficient',
          C: 'Purchasing Power Parity',
          D: 'Herfindahl Index',
        },
        answer: 'B',
        closeOption: 'D',
      },
      {
        id: `ai-l9-art-${Date.now()}`,
        level: 9,
        category: 'Art',
        question: 'Who painted the ceiling of the Sistine Chapel in Vatican City between 1508 and 1512?',
        options: { A: 'Raphael', B: 'Michelangelo', C: 'Donatello', D: 'Caravaggio' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
    10: [
      {
        id: `ai-l10-ng-${Date.now()}`,
        level: 10,
        category: 'Nigeria',
        question: 'Which Nigerian archaeologist led the landmark 1959 excavation of the 9th-century bronzes at Igbo-Ukwu?',
        options: {
          A: 'Kenneth Dike',
          B: 'Thurstan Shaw',
          C: 'Ekpo Eyo',
          D: 'Saburi Biobaku',
        },
        answer: 'B',
        closeOption: 'C',
      },
      {
        id: `ai-l10-bible-${Date.now()}`,
        level: 10,
        category: 'Gospel & Bible',
        question: 'Which Old Testament prophet married Gomer as a symbolic prophetic sign to Israel?',
        options: { A: 'Amos', B: 'Hosea', C: 'Micah', D: 'Habakkuk' },
        answer: 'B',
        closeOption: 'A',
      },
    ],
  };

  const result: Question[] = [];
  for (let lvl = 1; lvl <= 10; lvl++) {
    const candidates = generatedByLevel[lvl].filter((q) => activeCats.includes(q.category));
    const list = candidates.length > 0 ? candidates : generatedByLevel[lvl];
    result.push(list[Math.floor(Math.random() * list.length)]);
  }
  return result;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();
    const categories: Category[] = body.categories || [
      'Gospel & Bible',
      'General Knowledge',
      'Nigeria',
      'Art',
      'Science',
      'Technology',
      'Economics',
      'Mathematics',
    ];

    if (apiKey) {
      // Call Google Gemini API to generate 10 progressive questions
      const prompt = `Generate 10 multiple-choice quiz questions for a Nigerian "Who Wants to Be a Millionaire" game show from Level 1 (Easiest, 1,000 Naira) to Level 10 (Hardest, 10,000 Naira).
Distribute the questions across these categories: ${categories.join(', ')}.
Return ONLY a valid JSON array of 10 objects with the exact structure:
[
  {
    "id": "unique-id",
    "level": 1,
    "category": "Gospel & Bible",
    "question": "Question text...",
    "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
    "answer": "B",
    "closeOption": "A"
  }
]
Note: "closeOption" MUST be a plausible runner-up option key ("A","B","C", or "D" different from "answer") so that when 50:50 ("remove two options") is used, only "answer" and "closeOption" remain.`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.8,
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

    // Fallback or built-in procedural AI generator
    const questions = generateDynamicProceduralSet(categories);
    return NextResponse.json({
      ok: true,
      source: 'built-in-ai',
      questions,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err), questions: generateDynamicProceduralSet([]) },
      { status: 200 }
    );
  }
}
