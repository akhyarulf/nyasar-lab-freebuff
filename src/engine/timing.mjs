// Mesin waktu: mencocokkan naskah dengan timestamp kata dari Speech to Text (stt.json),
// lalu menyediakan waktu tiap kata supaya visual bisa dipicu dari FRASA di naskah.
// File ini murni JavaScript (tanpa React) supaya bisa dipakai Remotion DAN skrip pengecekan.

export const normKey = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");

// Pecah naskah jadi token. Tanda baca tetap menempel di teks (dipakai subtitle).
export const tokenizeScript = (script) => {
  const out = [];
  for (const raw of String(script || "").replace(/\s+/g, " ").trim().split(" ")) {
    if (!raw) continue;
    const key = normKey(raw);
    if (!key && out.length) {
      out[out.length - 1].text += raw; // tanda baca sendirian: tempelkan ke kata sebelumnya
      continue;
    }
    if (key) out.push({text: raw, key});
  }
  return out;
};

// Baca JSON hasil Speech to Text. Menerima bentuk ElevenLabs Scribe ({words: [...]}),
// bentuk multi-channel ({transcripts: [{words}]}), bentuk Whisper ({segments: [{words}]}),
// atau array kata langsung.
export const parseStt = (json) => {
  if (!json) return [];
  let items = [];
  if (Array.isArray(json)) items = json;
  else if (Array.isArray(json.words)) items = json.words;
  else if (Array.isArray(json.transcripts)) items = json.transcripts.flatMap((t) => t.words || []);
  else if (Array.isArray(json.segments)) items = json.segments.flatMap((s) => s.words || []);
  const words = [];
  for (const w of items) {
    if (!w || typeof w !== "object") continue;
    if (w.type && w.type !== "word") continue; // buang "spacing" dan "audio_event"
    const text = String(w.text ?? w.word ?? w.punctuated_word ?? "").trim();
    const start = Number(w.start ?? w.start_time);
    const end = Number(w.end ?? w.end_time);
    if (!text || !Number.isFinite(start) || !Number.isFinite(end)) continue;
    words.push({text, start, end: Math.max(end, start)});
  }
  return words.sort((a, b) => a.start - b.start);
};

const lev = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
};

const weightOf = (text) => text.length + 1 + (/,$/.test(text) ? 3 : 0) + (/[.?!]$/.test(text) ? 6 : 0);

// Sebar token ke rentang waktu [a, b] sesuai bobot panjang kata.
const spread = (toks, a, b) => {
  const ws = toks.map((t) => weightOf(t.text));
  const sum = ws.reduce((x, y) => x + y, 0) || 1;
  const span = Math.max(b - a, 0.05 * toks.length);
  let acc = 0;
  return toks.map((t, i) => {
    const start = a + (acc / sum) * span;
    acc += ws[i];
    return {text: t.text, start, end: a + (acc / sum) * span};
  });
};

export const estimateWords = (tokens, startSec, endSec) => spread(tokens, startSec, endSec);

// Cocokkan token naskah dengan kata hasil STT (Needleman-Wunsch dengan kemiripan kata).
// Kata di naskah yang beda ejaan ("gak" vs "enggak") tetap cocok kalau cukup mirip.
// Teks subtitle SELALU dari naskah; STT hanya memberi waktu.
export const alignWords = (tokens, stt) => {
  const n = tokens.length;
  const m = stt.length;
  if (!n || !m) return {words: estimateWords(tokens, 0, m ? stt[m - 1].end : 0), matchRatio: 0};
  const sk = stt.map((w) => normKey(w.text));
  const GAP = 0.6;
  const sub = (i, j) => {
    const a = tokens[i].key;
    const b = sk[j];
    if (a === b) return 0;
    return (lev(a, b) / Math.max(a.length, b.length, 1)) * 1.4;
  };
  const W = m + 1;
  const dp = new Float32Array((n + 1) * W);
  for (let i = 1; i <= n; i++) dp[i * W] = i * GAP;
  for (let j = 1; j <= m; j++) dp[j] = j * GAP;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i * W + j] = Math.min(
        dp[(i - 1) * W + (j - 1)] + sub(i - 1, j - 1),
        dp[(i - 1) * W + j] + GAP,
        dp[i * W + (j - 1)] + GAP
      );
    }
  }
  const matchOf = new Array(n).fill(-1);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    const c = sub(i - 1, j - 1);
    if (Math.abs(dp[i * W + j] - (dp[(i - 1) * W + (j - 1)] + c)) < 1e-4) {
      if (c <= 0.8) matchOf[i - 1] = j - 1; // cukup mirip = dianggap kata yang sama
      i--;
      j--;
    } else if (Math.abs(dp[i * W + j] - (dp[(i - 1) * W + j] + GAP)) < 1e-4) i--;
    else j--;
  }
  const matched = matchOf.filter((x) => x >= 0).length;
  const matchRatio = matched / n;
  const t0 = stt[0].start;
  const t1 = stt[m - 1].end;
  if (matchRatio < 0.3) return {words: estimateWords(tokens, t0, t1), matchRatio};

  const out = new Array(n).fill(null);
  matchOf.forEach((jj, ii) => {
    if (jj >= 0) out[ii] = {text: tokens[ii].text, start: stt[jj].start, end: stt[jj].end};
  });
  let k = 0;
  while (k < n) {
    if (out[k]) {
      k++;
      continue;
    }
    let e = k;
    while (e < n && !out[e]) e++;
    const a = k > 0 ? out[k - 1].end : t0;
    const b = e < n ? out[e].start : t1;
    spread(tokens.slice(k, e), a, Math.max(b, a)).forEach((w, idx) => (out[k + idx] = w));
    k = e;
  }
  // jaga urutan waktu tetap naik
  for (let x = 1; x < n; x++) {
    if (out[x].start < out[x - 1].start) out[x] = {...out[x], start: out[x - 1].start, end: Math.max(out[x].end, out[x - 1].start)};
  }
  return {words: out, matchRatio};
};

// Cari frasa (urutan kata, tanpa peduli huruf besar/kecil dan tanda baca) di token naskah.
export const findPhrase = (tokens, phrase, from = 0, to = tokens.length) => {
  const pk = tokenizeScript(phrase).map((t) => t.key);
  if (!pk.length) return -1;
  for (let i = Math.max(0, from); i + pk.length <= to; i++) {
    let ok = true;
    for (let j = 0; j < pk.length; j++) {
      if (tokens[i + j].key !== pk[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return i;
  }
  return -1;
};


// Cari kemunculan ke-nth sebuah frasa di daftar kata ({key, start, end}).
// Mengembalikan {index, length, start, end} (detik) atau null kalau tidak ada.
export const locatePhrase = (words, phrase, nth = 1) => {
  const pk = tokenizeScript(phrase).map((t) => t.key);
  if (!pk.length) return null;
  const want = Math.max(1, Math.floor(nth) || 1);
  let from = 0;
  for (let k = 1; k <= want; k++) {
    const idx = findPhrase(words, phrase, from);
    if (idx < 0) return null;
    if (k === want) {
      const last = words[idx + pk.length - 1];
      return {index: idx, length: pk.length, start: words[idx].start, end: last.end};
    }
    from = idx + 1;
  }
  return null;
};

// script: isi naskah.txt, audioSec: durasi mp3, sttJson: isi stt.json (boleh null)
// Hasil: daftar kata dengan teks dari NASKAH dan waktu dari STT (atau perkiraan kalau STT tidak ada).
export const buildTimeline = (script, audioSec, sttJson) => {
  const tokens = tokenizeScript(script);
  if (!tokens.length) throw new Error("naskah.txt kosong atau tidak terbaca.");
  const stt = parseStt(sttJson);
  let aligned;
  let matchRatio = null;
  let source = "estimasi";
  if (stt.length) {
    const r = alignWords(tokens, stt);
    aligned = r.words;
    matchRatio = r.matchRatio;
    source = "stt";
  } else {
    aligned = estimateWords(tokens, 0, audioSec);
  }
  const words = aligned.map((w, i) => ({text: w.text, key: tokens[i].key, start: w.start, end: w.end}));
  return {words, audioSec, matchRatio, source};
};
