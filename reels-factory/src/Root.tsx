import { Composition } from 'remotion';
import { GoldenStarFilm } from './stories/golden-star/GoldenStarFilm';
import { GoldenStar3DTest10s } from './stories/golden-star/GoldenStar3DTest10s';
import {
  RFV401Minimalistic,
  RFV401MinimalisticCover,
} from './products/safezonecrop-rf/RFV401Minimalistic';
import {
  RFV402Blueprint,
  RFV402BlueprintCover,
} from './products/safezonecrop-rf/RFV402Blueprint';
import {
  RFV403Bouncy,
  RFV403BouncyCover,
} from './products/safezonecrop-rf/RFV403Bouncy';
import {
  RFV404Tech,
  RFV404TechCover,
} from './products/safezonecrop-rf/RFV404Tech';
import {
  RFV405SplitHue,
  RFV405SplitHueCover,
} from './products/splithue-rf/RFV405SplitHue';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RFV401Minimalistic"
        component={RFV401Minimalistic}
        durationInFrames={683}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV401MinimalisticCover"
        component={RFV401MinimalisticCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV402Blueprint"
        component={RFV402Blueprint}
        durationInFrames={700}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV402BlueprintCover"
        component={RFV402BlueprintCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV403Bouncy"
        component={RFV403Bouncy}
        durationInFrames={606}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV403BouncyCover"
        component={RFV403BouncyCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV404Tech"
        component={RFV404Tech}
        durationInFrames={595}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV404TechCover"
        component={RFV404TechCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV405SplitHue"
        component={RFV405SplitHue}
        durationInFrames={584}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV405SplitHueCover"
        component={RFV405SplitHueCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="GoldenStar3DTest10s"
        component={GoldenStar3DTest10s}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GoldenStarFilm"
        component={GoldenStarFilm}
        durationInFrames={5400}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
