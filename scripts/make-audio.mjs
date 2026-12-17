// Sigue – make the recorded Latin American Spanish audio once with Google Cloud Text-to-Speech.
// Usage:  GOOGLE_TTS_KEY=your-key node scripts/make-audio.mjs
// Runs incrementally: files that already exist are skipped, so it is cheap to run again after adding content.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const KEY = process.env.GOOGLE_TTS_KEY;
if (!KEY) { console.error('Set GOOGLE_TTS_KEY first.'); process.exit(1); }
const VOICE_MAIN = process.env.VOICE_MAIN || 'es-US-Neural2-A';   // used for words, sentences, verbs, dialogue role A
const VOICE_B = process.env.VOICE_B || 'es-US-Neural2-B';         // second voice for dialogue role B
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'audio');
fs.mkdirSync(out, { recursive: true });

// load the app content
const ctx = {}; vm.createContext(ctx);
for (const f of ['content.js', 'content-more.js', 'dialogues.js'])
  vm.runInContext(fs.readFileSync(path.join(root, 'js', f), 'utf8').replace(/^const (\w+)\s*=/gm, 'var $1='), ctx);

// same key as the app (FNV-1a of the text without ** marks)
const clean = t => t.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const hkey = t => { t = clean(t); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };

const jobs = new Map(); // key -> {text, voice}
const add = (text, voice = VOICE_MAIN, suffix = '') => { if (!text) return; const k = hkey(text) + suffix; if (!jobs.has(k)) jobs.set(k, { text: clean(text), voice }); };
for (const w of [...ctx.WORDS_BASE, ...ctx.WORDS_MORE]) {
  const [a, word, , , , ex] = w;
  add((a ? a + ' ' : '') + word);
  add(((a ? a + ' ' : '') + word) + '. ' + ex);
  add(ex);
}
const P = ctx.SAYP;
for (const v of ctx.VERBS) {
  add(v.v);
  for (const forms of [v.pr, v.pf, v.pt]) forms.forEach((f, j) => add(P[j] + ' ' + f));
  v.ex.forEach(([de]) => add(de));
}
for (const d of ctx.DIALOGUES) for (const l of d.lines) {
  if (l.who === 'b') { add(l.de, VOICE_B, 'b'); add(l.de); } else add(l.de);
}

const indexFile = path.join(out, 'index.json');
const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, 'utf8')) : {};
let done = 0, chars = 0, made = 0;
for (const [k, { text, voice }] of jobs) {
  const file = k + '.mp3';
  if (index[k] && fs.existsSync(path.join(out, file))) { done++; continue; }
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + KEY, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: { languageCode: 'es-US', name: voice }, audioConfig: { audioEncoding: 'MP3', speakingRate: 0.95 } })
  });
  if (!res.ok) { console.error('Failed:', text, res.status, await res.text()); process.exit(1); }
  const { audioContent } = await res.json();
  fs.writeFileSync(path.join(out, file), Buffer.from(audioContent, 'base64'));
  index[k] = file; made++; chars += text.length; done++;
  if (made % 50 === 0) { fs.writeFileSync(indexFile, JSON.stringify(index)); console.log(`${done}/${jobs.size} …`); }
}
fs.writeFileSync(indexFile, JSON.stringify(index));
console.log(`Done: ${jobs.size} clips (${made} new, ${chars} characters sent).`);
