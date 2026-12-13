import React from "react";
import {Composition, Folder} from "remotion";
import {Gaya} from "./Gaya";

// Setiap gaya punya simpul JSX sendiri supaya bisa diubah di Studio satu per satu.
export const GayaRoot: React.FC = () => (
  <Folder name="Uji-Gaya">
    <Composition
      id="Gaya-foto"
      component={Gaya}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
      defaultProps={{gaya: "foto"}}
    />
    <Composition
      id="Gaya-sore"
      component={Gaya}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
      defaultProps={{gaya: "sore"}}
    />
    <Composition
      id="Gaya-malam"
      component={Gaya}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
      defaultProps={{gaya: "malam"}}
    />
    <Composition
      id="Gaya-studio"
      component={Gaya}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={60}
      defaultProps={{gaya: "studio"}}
    />
  </Folder>
);
