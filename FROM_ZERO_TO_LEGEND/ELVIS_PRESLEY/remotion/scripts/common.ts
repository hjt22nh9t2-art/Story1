import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
export const ROOT = path.resolve(import.meta.dirname, '..');
const hs = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
export const browserExecutable = fs.existsSync(hs) ? hs : null;
export async function serve() { return bundle({ entryPoint: path.join(ROOT, 'src/index.ts') }); }
