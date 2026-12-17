// Shared helpers: project root, config, API token and ffmpeg access.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');
export const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'promo.config.json'), 'utf8'));
export const FFMPEG = process.env.FFMPEG || 'ffmpeg';

/** Reads a KEY=VALUE file (a .env file). Values are never printed. */
const readEnvFile = (file) => {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const i = line.indexOf('=');
    if (i > 0 && !line.trim().startsWith('#')) out[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
};

/** Replicate token: from the environment, or from `.env` (or the file named in ENV_FILE). */
export function replicateToken() {
  const file = process.env.ENV_FILE || path.join(ROOT, '.env');
  const env = { ...readEnvFile(file), ...process.env };
  const token = env.REPLICATE_API_TOKEN || env.REPLICATE_KEY;
  if (!token) throw new Error('No Replicate token. Put REPLICATE_API_TOKEN=... in .env (see .env.example).');
  return token;
}

export const arg = (name, fallback) => {
  const args = process.argv.slice(2);
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};
export const flag = (name) => process.argv.slice(2).includes(name);

/** Duration in seconds of an audio or video file, read from ffmpeg's banner. */
export function durationOf(file) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(`${r.stderr}`);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
}
