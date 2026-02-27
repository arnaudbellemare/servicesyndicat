import { Composition } from "remotion";
import { SyndicatShowcaseVideo } from "./SyndicatShowcaseVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SyndicatShowcase"
      component={SyndicatShowcaseVideo}
      durationInFrames={300}
      fps={30}
      width={3840}
      height={2160}
    />
  );
};
