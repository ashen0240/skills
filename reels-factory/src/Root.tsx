import { Composition } from 'remotion';
import { GoldenStarFilm } from './stories/golden-star/GoldenStarFilm';
import { GoldenStar3DTest10s } from './stories/golden-star/GoldenStar3DTest10s';
import { KanbanSplitHue } from './products/splithue/KanbanSplitHue';
import { KanbanVariantReel } from './products/splithue/KanbanVariantReel';
import { SafeZoneForensicRoast } from './products/safezonecrop/SafeZoneForensicRoast';
import { SafeZoneVisualExperiment } from './products/safezonecrop/SafeZoneVisualExperiment';
import { SafeZonePanicMonologue } from './products/safezonecrop/SafeZonePanicMonologue';
import { SafeZoneEyeTestChallenge } from './products/safezonecrop/SafeZoneEyeTestChallenge';
import { SafeZoneAntiPaywallRant } from './products/safezonecrop/SafeZoneAntiPaywallRant';
import { RF01MinimalisticReel } from './products/safezonecrop-rf/RF01MinimalisticReel';
import { RF02BlueprintReel } from './products/safezonecrop-rf/RF02BlueprintReel';
import { RF03BouncyReel } from './products/safezonecrop-rf/RF03BouncyReel';
import { RF04TechReel } from './products/safezonecrop-rf/RF04TechReel';
import {
  RF05KitShowcase,
  RF05KitShowcaseCover,
} from './products/safezonecrop-rf/RF05KitShowcase';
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
        id="RF01MinimalisticSafeZone"
        component={RF01MinimalisticReel}
        durationInFrames={602}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RF02BlueprintSafeZone"
        component={RF02BlueprintReel}
        durationInFrames={727}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RF03BouncySafeZone"
        component={RF03BouncyReel}
        durationInFrames={685}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RF04TechSafeZone"
        component={RF04TechReel}
        durationInFrames={801}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RF05KitShowcase"
        component={RF05KitShowcase}
        durationInFrames={685}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RF05KitShowcaseCover"
        component={RF05KitShowcaseCover}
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
      <Composition
        id="SafeZoneForensicRoast"
        component={SafeZoneForensicRoast}
        durationInFrames={582}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SafeZoneVisualExperiment"
        component={SafeZoneVisualExperiment}
        durationInFrames={532}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SafeZonePanicMonologue"
        component={SafeZonePanicMonologue}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SafeZoneEyeTestChallenge"
        component={SafeZoneEyeTestChallenge}
        durationInFrames={533}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SafeZoneAntiPaywallRant"
        component={SafeZoneAntiPaywallRant}
        durationInFrames={624}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KanbanSplitHue"
        component={KanbanSplitHue}
        durationInFrames={528}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KanbanStyleB"
        component={() => <KanbanVariantReel styleVariant="dark-saas" />}
        durationInFrames={414}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KanbanStyleC"
        component={() => <KanbanVariantReel styleVariant="whiteboard" />}
        durationInFrames={414}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KanbanStyleD"
        component={() => <KanbanVariantReel styleVariant="kinetic-bold" />}
        durationInFrames={414}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
