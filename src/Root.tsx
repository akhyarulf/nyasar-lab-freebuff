import React from "react";
import {Composition, staticFile} from "remotion";
import {getAudioDurationInSeconds} from "@remotion/media-utils";
import * as VideoModule from "./current/Video";
import {Stage} from "./engine/Stage";
import {buildTimeline} from "./engine/timing.mjs";
import {FPS, H, W} from "./engine/config";

// Baca ekspor opsional lewat kunci dinamis supaya Webpack tidak mengeluh kalau `meta` tidak ada.
const pick = (key: string): any => (VideoModule as any)[key];

// Dirender lewat: node scripts/render.mjs <slug>
// Skrip itu menyalin videos/<slug>/Video.tsx ke src/current/ dan voiceover.mp3, naskah.txt,
// stt.json ke public/, lalu merender komposisi ini.
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="NyasarVideo"
      component={Stage as any}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={FPS * 30}
      defaultProps={{timeline: null} as any}
      calculateMetadata={async () => {
        const meta: any = pick("meta") || {};
        let audioSec = 28;
        try {
          audioSec = await getAudioDurationInSeconds(staticFile("voiceover.mp3"));
        } catch (e) {
          console.warn("voiceover.mp3 tidak terbaca di folder public/, pakai durasi bawaan 28 detik.");
        }
        let script = "";
        try {
          const res = await fetch(staticFile("naskah.txt"));
          if (res.ok) script = await res.text();
        } catch (e) {
          script = "";
        }
        // Musik latar opsional: videos/<slug>/music.mp3 disalin render.mjs ke public/.
        let hasMusic = false;
        try {
          const res = await fetch(staticFile("music.mp3"));
          hasMusic = res.ok;
          try {
            await res.body?.cancel();
          } catch (e) {
            // sudah terlanjur dibaca: abaikan
          }
        } catch (e) {
          hasMusic = false;
        }
        let stt: any = null;
        try {
          const res = await fetch(staticFile("stt.json"));
          if (res.ok) stt = await res.json();
        } catch (e) {
          stt = null; // tidak ada stt.json: waktu kata pakai perkiraan
        }
        const tl = buildTimeline(script, audioSec, stt);
        const totalSec = audioSec + (meta.tailSec ?? 3);
        return {
          durationInFrames: Math.ceil(totalSec * FPS),
          props: {timeline: {...tl, totalSec, hasMusic}},
        };
      }}
    />
  );
};
