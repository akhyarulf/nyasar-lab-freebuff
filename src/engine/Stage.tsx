// Panggung: memasang suara, video buatan Claude, subtitle otomatis, dan logo kecil.
// File ini bagian mesin. Jangan diubah per video.
import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import * as VideoModule from "../current/Video";
import {FONT, Logo, Subtitles, clamp} from "../kit";
import type {Meta, MusicOptions, WatermarkOptions} from "../kit";
import {setTimeline} from "./store";

const Watermark: React.FC<WatermarkOptions> = ({position = "top-right", size = 110, opacity = 0.7}) => {
  const m = 44;
  const pos: React.CSSProperties = {
    ...(position.startsWith("top") ? {top: m} : {bottom: m + 330}),
    ...(position.endsWith("right") ? {right: m} : {left: m}),
  };
  return (
    <div style={{position: "absolute", opacity, ...pos}}>
      <Logo size={size} />
    </div>
  );
};

// Musik latar: videos/<slug>/music.mp3 (opsional). Otomatis dikecilkan jauh di bawah
// suara, dengan fade masuk dan fade keluar, lalu diulang kalau lebih pendek dari video.
const Music: React.FC<{totalSec: number; volume: number}> = ({totalSec, volume}) => {
  const {fps} = useVideoConfig();
  const vol = (fr: number) => {
    const s = fr / fps;
    return volume * Math.min(clamp(s / 1.2), clamp((totalSec - s) / 1.6));
  };
  return <Audio src={staticFile("music.mp3")} loop volume={vol} />;
};

// Baca ekspor lewat kunci dinamis supaya Webpack tidak mengeluh kalau `meta` (opsional) tidak ada.
const pick = (key: string): any => (VideoModule as any)[key];

export const Stage: React.FC<{timeline: any}> = ({timeline}) => {
  const Video = pick("default") as React.FC;
  const meta: Meta = pick("meta") || {};
  if (!timeline) return <AbsoluteFill style={{background: "#000"}} />;
  if (typeof Video !== "function") {
    throw new Error("Video.tsx harus punya `export default` berupa komponen React (const Video: React.FC = () => ...).");
  }
  setTimeline(timeline); // harus sebelum Video dirender, supaya at("frasa") bisa dipakai
  return (
    <AbsoluteFill style={{background: "#000", fontFamily: FONT}}>
      <Audio src={staticFile("voiceover.mp3")} />
      {timeline.hasMusic && meta.music !== false && (
        <Music totalSec={timeline.totalSec ?? 0} volume={(meta.music as MusicOptions)?.volume ?? 0.12} />
      )}
      <Video />
      {meta.subtitles !== false && <Subtitles {...(meta.subtitles || {})} />}
      {meta.watermark !== false && <Watermark {...(meta.watermark || {})} />}
    </AbsoluteFill>
  );
};
