// Panggung: memasang suara, video buatan Claude, subtitle otomatis, dan logo kecil.
// File ini bagian mesin. Jangan diubah per video.
import React from "react";
import {AbsoluteFill, Audio, staticFile} from "remotion";
import * as VideoModule from "../current/Video";
import {FONT, Logo, Subtitles} from "../kit";
import type {Meta, WatermarkOptions} from "../kit";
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
      <Video />
      {meta.subtitles !== false && <Subtitles {...(meta.subtitles || {})} />}
      {meta.watermark !== false && <Watermark {...(meta.watermark || {})} />}
    </AbsoluteFill>
  );
};
