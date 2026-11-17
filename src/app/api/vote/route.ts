import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export interface VoteSessionData {
  sessionId: string;
  level: number;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  removedOptions: string[];
  votes: { A: number; B: number; C: number; D: number };
  createdAt: number;
  active: boolean;
}

const VOTE_STORE_PATH = path.join('/tmp', 'wwtbam_audience_votes.json');

function readStore(): Record<string, VoteSessionData> {
  try {
    if (fs.existsSync(VOTE_STORE_PATH)) {
      const raw = fs.readFileSync(VOTE_STORE_PATH, 'utf-8');
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return {};
}

function writeStore(store: Record<string, VoteSessionData>) {
  try {
    fs.writeFileSync(VOTE_STORE_PATH, JSON.stringify(store), 'utf-8');
  } catch {
    // ignore
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get('session') || 'default';
  const store = readStore();
  const session = store[sessionId] || Object.values(store).sort((a, b) => b.createdAt - a.createdAt)[0];

  if (!session) {
    return NextResponse.json({
      found: false,
      sessionId,
      votes: { A: 0, B: 0, C: 0, D: 0 },
      total: 0,
    });
  }

  const total = session.votes.A + session.votes.B + session.votes.C + session.votes.D;
  return NextResponse.json({
    found: true,
    ...session,
    total,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, sessionId = 'default' } = body;
    const store = readStore();

    if (action === 'init') {
      store[sessionId] = {
        sessionId,
        level: body.level || 1,
        question: body.question || 'Current Studio Question',
        options: body.options || { A: 'Option A', B: 'Option B', C: 'Option C', D: 'Option D' },
        removedOptions: body.removedOptions || [],
        votes: { A: 0, B: 0, C: 0, D: 0 },
        createdAt: Date.now(),
        active: true,
      };
      writeStore(store);
      return NextResponse.json({ ok: true, session: store[sessionId] });
    }

    if (action === 'vote') {
      const choice = body.option as 'A' | 'B' | 'C' | 'D';
      if (!['A', 'B', 'C', 'D'].includes(choice)) {
        return NextResponse.json({ error: 'Invalid option' }, { status: 400 });
      }
      if (!store[sessionId]) {
        store[sessionId] = {
          sessionId,
          level: 1,
          question: 'Audience Poll',
          options: { A: 'Option A', B: 'Option B', C: 'Option C', D: 'Option D' },
          removedOptions: [],
          votes: { A: 0, B: 0, C: 0, D: 0 },
          createdAt: Date.now(),
          active: true,
        };
      }
      store[sessionId].votes[choice] = (store[sessionId].votes[choice] || 0) + 1;
      writeStore(store);
      const s = store[sessionId];
      const total = s.votes.A + s.votes.B + s.votes.C + s.votes.D;
      return NextResponse.json({ ok: true, votes: s.votes, total });
    }

    if (action === 'override_leader') {
      const leader = body.option as 'A' | 'B' | 'C' | 'D';
      if (!store[sessionId]) {
        store[sessionId] = {
          sessionId,
          level: 1,
          question: 'Audience Poll',
          options: { A: 'Option A', B: 'Option B', C: 'Option C', D: 'Option D' },
          removedOptions: [],
          votes: { A: 0, B: 0, C: 0, D: 0 },
          createdAt: Date.now(),
          active: true,
        };
      }
      const removed = store[sessionId].removedOptions || [];
      (['A', 'B', 'C', 'D'] as const).forEach((k) => {
        if (removed.includes(k)) {
          store[sessionId].votes[k] = 0;
        } else if (k === leader) {
          store[sessionId].votes[k] = Math.max(store[sessionId].votes[k], 18) + Math.floor(Math.random() * 8);
        } else {
          store[sessionId].votes[k] = Math.max(store[sessionId].votes[k], 2 + Math.floor(Math.random() * 5));
        }
      });
      writeStore(store);
      const s = store[sessionId];
      const total = s.votes.A + s.votes.B + s.votes.C + s.votes.D;
      return NextResponse.json({ ok: true, votes: s.votes, total });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
