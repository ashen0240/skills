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
import {
  RFV501Minimalistic,
  RFV501MinimalisticCover,
} from './products/safezonecrop-rf/RFV501Minimalistic';

import { RFV502Blueprint, RFV502BlueprintCover } from './products/safezonecrop-rf/RFV502Blueprint';
import { RFV503Bouncy, RFV503BouncyCover } from './products/safezonecrop-rf/RFV503Bouncy';
import { RFV504Tech, RFV504TechCover } from './products/safezonecrop-rf/RFV504Tech';
import { RFV505SplitHue, RFV505SplitHueCover } from './products/splithue-rf/RFV505SplitHue';
import v501Manifest from './products/safezonecrop-rf/v5-01-minimalistic-safezone-audio-manifest.json';
import v502Manifest from './products/safezonecrop-rf/v5-02-blueprint-adcompare-audio-manifest.json';
import v503Manifest from './products/safezonecrop-rf/v5-03-bouncy-profilegrid-audio-manifest.json';
import v504Manifest from './products/safezonecrop-rf/v5-04-tech-multiapp-audio-manifest.json';
import v505Manifest from './products/splithue-rf/v5-05-minimalistic-splithue-audio-manifest.json';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RFV505SplitHue"
        component={RFV505SplitHue}
        durationInFrames={v505Manifest.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV505SplitHueCover"
        component={RFV505SplitHueCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV504Tech"
        component={RFV504Tech}
        durationInFrames={v504Manifest.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV504TechCover"
        component={RFV504TechCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV503Bouncy"
        component={RFV503Bouncy}
        durationInFrames={v503Manifest.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV503BouncyCover"
        component={RFV503BouncyCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV502Blueprint"
        component={RFV502Blueprint}
        durationInFrames={v502Manifest.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV502BlueprintCover"
        component={RFV502BlueprintCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV501Minimalistic"
        component={RFV501Minimalistic}
        durationInFrames={v501Manifest.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RFV501MinimalisticCover"
        component={RFV501MinimalisticCover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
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
