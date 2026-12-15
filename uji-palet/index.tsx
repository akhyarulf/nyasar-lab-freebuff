import {registerRoot, Composition} from "remotion";
import {Palet} from "./Palet";

const Root: React.FC = () => {
  return (
    <Composition
      id="Palet"
      component={Palet}
      durationInFrames={30}
      fps={30}
      width={1080}
      height={1560}
    />
  );
};

registerRoot(Root);
