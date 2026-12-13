import React from "react";
import {Composition, Folder} from "remotion";
import {Karakter, Lineup} from "./Karakter";

// Tiap opsi punya simpul sendiri, sesuai aturan remotion-markup.
export const KarakterRoot: React.FC = () => (
  <Folder name="Uji-Karakter">
    <Composition
      id="Karakter-A"
      component={Karakter}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
      defaultProps={{opsi: "A"}}
    />
    <Composition
      id="Karakter-B"
      component={Karakter}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
      defaultProps={{opsi: "B"}}
    />
    <Composition
      id="Karakter-C"
      component={Karakter}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
      defaultProps={{opsi: "C"}}
    />
    <Composition
      id="Karakter-lineup"
      component={Lineup}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
    />
  </Folder>
);
