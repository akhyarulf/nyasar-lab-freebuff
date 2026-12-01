#!/usr/bin/env python3
"""Buat stt.json dari voiceover.mp3 TANPA API dan tanpa akun apa pun.

Memakai Whisper lokal (faster-whisper) yang berjalan di CPU GitHub Actions.
Tidak ada kuota, tidak ada kunci API. Voice over tetap kamu buat manual di
ElevenLabs lalu upload mp3-nya seperti biasa.

Pakai:
    python3 scripts/stt.py videos/<slug>/voiceover.mp3 videos/<slug>/stt.json
    python3 scripts/stt.py ... --model small      # tiny / base / small / medium
    python3 scripts/stt.py ... --lang id

Hasilnya format {words: [{text, start, end}]} yang sudah dikenali
src/engine/timing.mjs.
"""
import argparse
import json
import os
import sys
import time


def main() -> int:
    ap = argparse.ArgumentParser(description="Whisper lokal: mp3 -> stt.json")
    ap.add_argument("audio", help="file mp3 (voiceover.mp3)")
    ap.add_argument("out", help="file stt.json yang mau ditulis")
    ap.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "small"))
    ap.add_argument("--lang", default=os.environ.get("WHISPER_LANG", "id"))
    args = ap.parse_args()

    if not os.path.isfile(args.audio):
        print(f"X  {args.audio} tidak ada.", file=sys.stderr)
        return 1
    if os.path.getsize(args.audio) < 1000:
        print(f"X  {args.audio} terlalu kecil, sepertinya bukan rekaman suara.", file=sys.stderr)
        return 1

    # Diimpor di dalam supaya pesan error-nya jelas kalau paket belum terpasang.
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print("X  Paket faster-whisper belum terpasang. Jalankan: pip install faster-whisper", file=sys.stderr)
        return 1

    print(f"  i  Memuat model Whisper '{args.model}' (unduhan sekali saja, lalu di-cache)...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    t0 = time.time()
    segments, info = model.transcribe(
        args.audio,
        language=args.lang,
        word_timestamps=True,
        vad_filter=True,
        beam_size=5,
    )

    words = []
    for seg in segments:
        for w in getattr(seg, "words", None) or []:
            text = (w.word or "").strip()
            if not text:
                continue
            words.append(
                {
                    "text": text,
                    "start": round(float(w.start), 3),
                    "end": round(max(float(w.end), float(w.start)), 3),
                    "type": "word",
                }
            )

    if not words:
        print("X  Tidak ada kata yang terbaca. Pastikan mp3 berisi suara yang jelas.", file=sys.stderr)
        return 1

    # Jaga urutan waktu tetap naik (Whisper kadang tumpang tindih di kata terakhir).
    for i in range(1, len(words)):
        if words[i]["start"] < words[i - 1]["start"]:
            words[i]["start"] = words[i - 1]["start"]
        if words[i]["end"] < words[i]["start"]:
            words[i]["end"] = words[i]["start"]

    data = {
        "source": f"faster-whisper:{args.model}",
        "language_code": getattr(info, "language", args.lang),
        "duration": round(float(getattr(info, "duration", words[-1]["end"])), 3),
        "text": " ".join(w["text"] for w in words),
        "words": words,
    }
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"       {args.out}  ({len(words)} kata, ~{data['duration']:.1f} detik, {time.time() - t0:.0f} detik proses)")
    print("       Isi transkrip (boleh diabaikan, dipakai hanya untuk cek):")
    print("       " + data["text"][:300])
    return 0


if __name__ == "__main__":
    sys.exit(main())
