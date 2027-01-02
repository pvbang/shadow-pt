import fs from 'node:fs';
import path from 'node:path';
import {
  COACH_SYSTEM_SCRIPTS,
  EXERCISE_COACHING,
  sanitizeForVietnameseTts,
} from '../lib/exerciseCoaching';

interface ClipJob {
  relPath: string;
  text: string;
  category: 'system' | 'setup' | 'action' | 'halfway' | 'cheer';
  exerciseId?: string;
}

const jobs: ClipJob[] = [];

for (const [id, rawText] of Object.entries(COACH_SYSTEM_SCRIPTS)) {
  jobs.push({
    relPath: `sys/${id}.mp3`,
    text: sanitizeForVietnameseTts(rawText),
    category: 'system',
  });
}

for (const [exerciseId, coaching] of Object.entries(EXERCISE_COACHING)) {
  jobs.push({
    relPath: `ex/${exerciseId}/setup.mp3`,
    text: sanitizeForVietnameseTts(coaching.voice.setup),
    category: 'setup',
    exerciseId,
  });
  jobs.push({
    relPath: `ex/${exerciseId}/action.mp3`,
    text: sanitizeForVietnameseTts(coaching.voice.action),
    category: 'action',
    exerciseId,
  });
  jobs.push({
    relPath: `ex/${exerciseId}/halfway.mp3`,
    text: sanitizeForVietnameseTts(coaching.voice.halfway),
    category: 'halfway',
    exerciseId,
  });
  coaching.voice.cheers.slice(0, 3).forEach((cheer, idx) => {
    jobs.push({
      relPath: `ex/${exerciseId}/cheer-${idx}.mp3`,
      text: sanitizeForVietnameseTts(cheer),
      category: 'cheer',
      exerciseId,
    });
  });
}

const outPath =
  process.argv[2] ||
  path.resolve(
    process.cwd(),
    'node_modules/.cache/shadow-pt-coach-scripts.json'
  );
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ total: jobs.length, jobs }, null, 2), 'utf8');
console.log(`[export-coach-scripts] Exported ${jobs.length} clips -> ${outPath}`);
