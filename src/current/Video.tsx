// BERKAS SEMENTARA: diisi ulang oleh scripts/render.mjs dari videos/<slug>/Video.tsx.
// Isinya sengaja kosong: diorama datar tanpa gaya lama, hanya untuk menjaga mesin tetap jalan.
import React from "react";
import {AbsoluteFill} from "remotion";
import {FONT, PAL, Show, W} from "../kit";
import type {Meta} from "../kit";
import {Kamera, Kotak, Lantai, Stage3D, useTex} from "../kit3d";

export const meta: Meta = {
  tailSec: 2,
  subtitles: {top: 1450, bg: PAL.paper, color: PAL.ink, accent: PAL.accent},
};

const Video: React.FC = () => {
  const tanah = useTex("#6B5442", ["#76604C", "#5E4A3A", "#7E6852"], 900, 1, 3, 4, 7);
  return (
    <AbsoluteFill>
      <Stage3D sky={PAL.sky} fog={{color: PAL.sky, near: 26, far: 80}} sun={[8, 14, 10]} sunPower={2.3} exposure={1.05}>
        <Kamera pos={[0.4, 3.0, 21]} look={[0.1, 0.2, 0]} fov={38} />
        {/* alas diorama */}
        <Kotak pos={[0, -4.5, 0]} size={[8, 9, 5]} color="#6B5442" tex={tanah} radius={0.12} rough={1} />
        <Lantai pos={[0, 0.01, 0]} size={[8, 5]} color="#7C7F52" />
        <Show from={0}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 900,
              width: W,
              textAlign: "center",
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 46,
              color: "rgba(255,255,255,0.55)",
            }}
          >
            belum ada video
          </div>
        </Show>
      </Stage3D>
    </AbsoluteFill>
  );
};

export default Video;
