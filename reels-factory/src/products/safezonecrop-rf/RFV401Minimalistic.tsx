import React from 'react';
import { Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import manifestData from './v4-01-minimalistic-safezone-audio-manifest.json';
import {
  ChapterPillBar,
  ChapterStep,
  CleanPromptEndCard,
  ClipManifestEntry,
  CurvedVectorCursor,
  EditorialCaptions,
  GridCoverFrame,
  LiteralProfileGridStage,
  REEL_FONTS,
  REEL_STYLES,
  ReelAudioManifest,
  ReelFontLoader,
  ReelSfxEvent,
  ReelSoundtrack,
  ReelStyleId,
  ReelVectorIcon,
  SceneFrame,
  SpatialCameraShot,
  SpatialWorldCamera,
  SpatialWorldSurface,
  StudioGridCanvas,
  WordTimestamp,
} from '../../shared';

const STYLE_ID: ReelStyleId = 'minimalistic';
const HERO_PHOTO_SRC = 'captures/safezonecrop-rf/atelier-carafe-35mm.jpg';

const manifest = manifestData as unknown as ReelAudioManifest;

type SocialAppMode = 'TikTok' | 'Reels' | 'Shorts' | 'All 3 Apps';

interface AppHudGeometry {
  topBarBrokenHeight: number;
  topBarFixedHeight: number;
  rightRailHeight: number;
  rightRailBottom: number;
  bottomBarHeight: number;
}

const APP_HUD_GEOMETRY: Record<SocialAppMode, AppHudGeometry> = {
  TikTok: {
    topBarBrokenHeight: 124,
    topBarFixedHeight: 102,
    rightRailHeight: 332,
    rightRailBottom: 154,
    bottomBarHeight: 158,
  },
  Reels: {
    topBarBrokenHeight: 122,
    topBarFixedHeight: 98,
    rightRailHeight: 248,
    rightRailBottom: 162,
    bottomBarHeight: 152,
  },
  Shorts: {
    topBarBrokenHeight: 122,
    topBarFixedHeight: 98,
    rightRailHeight: 288,
    rightRailBottom: 158,
    bottomBarHeight: 154,
  },
  'All 3 Apps': {
    topBarBrokenHeight: 124,
    topBarFixedHeight: 104,
    rightRailHeight: 310,
    rightRailBottom: 156,
    bottomBarHeight: 156,
  },
};

function stripToken(word: string): string {
  return word.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '').toLowerCase();
}

/**
 * Resolves exact spoken word startFrame directly from the audio manifest so visual triggers
 * remain frame-locked even if manifest timings are updated.
 */
function findWordFrame(clipIndex: number, token: string, fallbackFrame: number): number {
  const clip = manifest.clips[clipIndex];
  if (!clip) return fallbackFrame;
  const target = token.toLowerCase();
  const found = clip.words.find((w) => stripToken(w.word) === target);
  return found ? found.startFrame : fallbackFrame;
}

/**
 * Fallback width-aware phrase splitter if manifest word counts ever change, ensuring no phrase
 * ever exceeds a single editorial line (~760px out of 870px container).
 */
function splitWordsSingleLineFallback(words: WordTimestamp[]): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  let start = 0;
  let estPx = 0;
  let count = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    const wordPx = Math.max(76, w.word.length * 29) + 16;
    const endsClause = /[,.;:?!]$/.test(w.word);
    const remaining = words.length - i;

    if (count > 0 && (estPx + wordPx > 740 || count >= 4) && remaining >= 2) {
      ranges.push([start, i]);
      start = i;
      estPx = 0;
      count = 0;
    }

    estPx += wordPx;
    count += 1;

    if (endsClause && count >= 2 && words.length - (i + 1) >= 2) {
      ranges.push([start, i + 1]);
      start = i + 1;
      estPx = 0;
      count = 0;
    }
  }

  if (start < words.length) {
    if (words.length - start === 1 && ranges.length > 0) {
      const prev = ranges[ranges.length - 1]!;
      prev[1] = words.length;
    } else {
      ranges.push([start, words.length]);
    }
  }

  return ranges;
}

/**
 * Splits multi-clause manifest clips into balanced 2-4 word single-line caption sub-clips
 * so EditorialCaptions never wraps 1-word orphans (e.g. 'so nothing's blocked' / 'across TikTok, Reels,' / 'and Shorts.').
 */
function buildBalancedCaptionClips(clips: ClipManifestEntry[]): ClipManifestEntry[] {
  const sliceMap: Record<number, Array<[number, number]>> = {
    0: [
      [0, 3], // "Don't let TikTok"
      [3, 6], // "and Reels leave"
      [6, 10], // "half your post hidden."
    ],
    1: [
      [0, 4], // "Like and share buttons"
      [4, 7], // "plus the bottom"
      [7, 9], // "caption bar"
      [9, 12], // "cover your headline"
      [12, 15], // "and shop button."
    ],
    2: [
      [0, 4], // "And Instagram's profile grid"
      [4, 7], // "slices your titles"
      [7, 10], // "top and bottom,"
    ],
    3: [
      [0, 4], // "until you glide everything"
      [4, 8], // "into the clear center"
      [8, 11], // "so nothing's blocked"
      [11, 14], // "across TikTok, Reels,"
      [14, 16], // "and Shorts."
    ],
  };

  const out: ClipManifestEntry[] = [];

  clips.forEach((clip, clipIdx) => {
    if (clipIdx === 4) {
      out.push(clip);
      return;
    }
    const preset = sliceMap[clipIdx];
    const expectedTotal = preset ? preset[preset.length - 1]?.[1] : undefined;
    const ranges =
      preset && expectedTotal === clip.words.length ? preset : splitWordsSingleLineFallback(clip.words);

    const nextClipStart = clips[clipIdx + 1]?.startFrame ?? clip.startFrame + clip.durationInFrames;

    ranges.forEach(([startIdx, endIdx], rangeIdx) => {
      const subWords = clip.words.slice(startIdx, endIdx);
      if (subWords.length === 0) return;
      const firstWordStart = rangeIdx === 0 ? clip.startFrame : subWords[0]!.startFrame;
      const nextRangeFirstWord =
        rangeIdx + 1 < ranges.length ? clip.words[ranges[rangeIdx + 1]![0]]?.startFrame : undefined;
      const endFrame = nextRangeFirstWord ?? nextClipStart;

      out.push({
        ...clip,
        id: `${clip.id}-p${rangeIdx + 1}`,
        text: subWords.map((w) => w.word).join(' '),
        startFrame: firstWordStart,
        durationInFrames: Math.max(1, endFrame - firstWordStart),
        words: subWords,
      });
    });
  });

  return out;
}

const CAPTION_CLIPS = buildBalancedCaptionClips(manifest.clips);

// Frame-exact spoken word landmarks derived directly from manifest
const TIKTOK_HOOK_FRAME = findWordFrame(0, 'tiktok', 13);
const REELS_HOOK_FRAME = findWordFrame(0, 'reels', 42);
const HALF_HOOK_FRAME = findWordFrame(0, 'half', 67);
const POST_HOOK_FRAME = findWordFrame(0, 'post', 79);
const HIDDEN_HOOK_FRAME = findWordFrame(0, 'hidden', 88);

const LIKE_FRAME = findWordFrame(1, 'like', 106);
const BUTTONS_CLICK_FRAME = findWordFrame(1, 'buttons', 131);
const BOTTOM_BAR_FRAME = findWordFrame(1, 'bottom', 153);
const CAPTION_CLICK_FRAME = findWordFrame(1, 'caption', 164);
const COVER_WORD_FRAME = findWordFrame(1, 'cover', 192);
const HEADLINE_WORD_FRAME = findWordFrame(1, 'headline', 204);
const SHOP_WORD_FRAME = findWordFrame(1, 'shop', 227);

const ACT2_GRID_START_FRAME = manifest.clips[2]?.startFrame ?? 257;
const SLICES_CLICK_FRAME = findWordFrame(2, 'slices', 304);

const GLIDE_GRID_FRAME = findWordFrame(3, 'glide', 385);
const SO_PAYOFF_FRAME = findWordFrame(3, 'so', 454);
// Return camera pan runs 0:14.67s -> 0:15.20s (frames 440..456) while phone stays 100% red/covered through frame 455!
const RETURN_PAN_START_FRAME = Math.max(GLIDE_GRID_FRAME + 55, SO_PAYOFF_FRAME - 14); // 440
const PHONE_SNAP_FIX_FRAME = SO_PAYOFF_FRAME + 2; // 456 (0:15.20s: dashed blue safe-zone snaps open on stage!)
const FIX_STATE_FLIP_FRAME = PHONE_SNAP_FIX_FRAME + 2; // 458: cards, HUD & bottom pill flip in exact lockstep!

const TIKTOK_CYCLE_FRAME = findWordFrame(3, 'tiktok', 498);
const REELS_CYCLE_FRAME = findWordFrame(3, 'reels', 527);
const SHORTS_CYCLE_FRAME = Math.max(REELS_CYCLE_FRAME + 18, findWordFrame(3, 'shorts', 556) - 1); // 555 (0:18.50s)

const ACT3_ENDCARD_START_FRAME = manifest.clips[4]?.startFrame ?? 585;

const CHAPTER_STEPS: ChapterStep[] = [
  { num: '01', label: 'FEED POST' },
  { num: '02', label: 'SAFE CENTER' },
  { num: '03', label: 'TRY IT' },
];

/**
 * 5 ultra-soft foley accents (volume 0.12) synced strictly to major physical transformations
 * so Chris's continuous 1.0x studio voiceover glides seamlessly.
 */
const SFX_EVENTS: ReelSfxEvent[] = [
  { frame: REELS_HOOK_FRAME, sfx: 'tick', volume: 0.12 },
  { frame: ACT2_GRID_START_FRAME, sfx: 'whoosh', volume: 0.12 },
  { frame: GLIDE_GRID_FRAME, sfx: 'pop', volume: 0.12 },
  { frame: PHONE_SNAP_FIX_FRAME, sfx: 'click', volume: 0.12 },
  { frame: ACT3_ENDCARD_START_FRAME, sfx: 'whoosh', volume: 0.12 },
];

const TopHudHeaderContent: React.FC<{ mode: SocialAppMode }> = ({ mode }) => {
  if (mode === 'TikTok') {
    return (
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 18,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.74)',
          }}
        >
          Following
        </span>
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 19,
            fontWeight: 850,
            color: '#FFFFFF',
            borderBottom: '3px solid #FFFFFF',
            paddingBottom: 2,
          }}
        >
          For You
        </span>
      </div>
    );
  }

  if (mode === 'Reels') {
    return (
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 22,
              fontWeight: 850,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
            }}
          >
            Reels
          </span>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.6}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.2}>
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      </div>
    );
  }

  if (mode === 'Shorts') {
    return (
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ReelVectorIcon kind="shorts" size={22} color="#EF4444" />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 21,
              fontWeight: 850,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
            }}
          >
            Shorts
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.3}>
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <svg width={20} height={20} viewBox="0 0 24 24" fill="#FFFFFF">
            <circle cx="12" cy="5" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="12" cy="19" r="2" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <ReelVectorIcon kind="tiktok" size={18} color="#38BDF8" />
      <ReelVectorIcon kind="reels" size={18} color="#38BDF8" />
      <ReelVectorIcon kind="shorts" size={18} color="#38BDF8" />
      <span
        style={{
          fontFamily: REEL_FONTS.sans,
          fontSize: 17.5,
          fontWeight: 820,
          color: '#FFFFFF',
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
        }}
      >
        3-App Combined Mask
      </span>
    </div>
  );
};

const RightHudRailContent: React.FC<{ mode: SocialAppMode }> = ({ mode }) => {
  if (mode === 'TikTok') {
    return (
      <>
        <div style={{ position: 'relative', width: 30, height: 30 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              backgroundColor: '#F8FAFC',
              border: '2px solid #FFFFFF',
              boxSizing: 'border-box',
            }}
          />
          <span
            style={{
              position: 'absolute',
              bottom: -4,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              fontSize: 11,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            +
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg width={25} height={25} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 12, fontWeight: 750, color: '#FFFFFF' }}>24K</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg width={23} height={23} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 12, fontWeight: 750, color: '#FFFFFF' }}>418</span>
        </div>
        <svg width={22} height={22} viewBox="0 0 24 24" fill="#FFFFFF">
          <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
        </svg>
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4}>
          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      </>
    );
  }

  if (mode === 'Reels') {
    return (
      <>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.3}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 12, fontWeight: 750, color: '#FFFFFF' }}>18K</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.3}>
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 12, fontWeight: 750, color: '#FFFFFF' }}>312</span>
        </div>
        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.3}>
          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      </>
    );
  }

  if (mode === 'Shorts') {
    return (
      <>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg width={24} height={24} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
          </svg>
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 12, fontWeight: 750, color: '#FFFFFF' }}>31K</span>
        </div>
        <svg width={23} height={23} viewBox="0 0 24 24" fill="#FFFFFF">
          <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z" />
        </svg>
        <svg width={23} height={23} viewBox="0 0 24 24" fill="#FFFFFF">
          <path d="M21 6h-18v12h14l4 4v-16z" />
        </svg>
        <svg width={23} height={23} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4}>
          <polyline points="15 14 20 9 15 4" />
          <path d="M4 20v-7a4 4 0 0 1 4-4h12" />
        </svg>
      </>
    );
  }

  return (
    <>
      {(['tiktok', 'reels', 'shorts'] as const).map((iconKind) => (
        <div
          key={iconKind}
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            backgroundColor: 'rgba(56, 189, 248, 0.20)',
            border: '1.5px solid rgba(56, 189, 248, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ReelVectorIcon kind={iconKind} size={20} color="#FFFFFF" />
        </div>
      ))}
      <ReelVectorIcon kind="check" size={22} color="#38BDF8" />
    </>
  );
};

const BottomHudBarContent: React.FC<{ mode: SocialAppMode }> = ({ mode }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 26, height: 26, borderRadius: '50%', backgroundColor: '#F8FAFC', flexShrink: 0 }} />
        <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 18, fontWeight: 800, color: '#FFFFFF' }}>
          @yourbrand
        </span>

        {mode === 'Reels' && (
          <span
            style={{
              padding: '2px 10px',
              borderRadius: 6,
              border: '1.5px solid rgba(255,255,255,0.82)',
              fontFamily: REEL_FONTS.sans,
              fontSize: 13,
              fontWeight: 750,
              color: '#FFFFFF',
            }}
          >
            Follow
          </span>
        )}

        {mode === 'Shorts' && (
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              fontFamily: REEL_FONTS.sans,
              fontSize: 13,
              fontWeight: 850,
              color: '#0F172A',
            }}
          >
            Subscribe
          </span>
        )}

        {mode === 'All 3 Apps' && (
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              backgroundColor: 'rgba(56, 189, 248, 0.22)',
              border: '1.5px solid rgba(56, 189, 248, 0.78)',
              fontFamily: REEL_FONTS.sans,
              fontSize: 12.5,
              fontWeight: 800,
              color: '#E0F2FE',
            }}
          >
            Safe Mask
          </span>
        )}
      </div>

      <div
        style={{
          fontFamily: mode === 'TikTok' ? REEL_FONTS.mono : REEL_FONTS.sans,
          fontSize: 14.5,
          fontWeight: 550,
          color: 'rgba(255,255,255,0.88)',
          whiteSpace: 'nowrap',
        }}
      >
        {mode === 'TikTok'
          ? 'Original Sound · @yourbrand'
          : mode === 'Shorts'
            ? 'Summer ceramic drop · @yourbrand'
            : mode === 'All 3 Apps'
              ? 'Clears TikTok · Reels · Shorts'
              : 'New summer collection drop...'}
      </div>
    </div>
  );
};

/**
 * Upgraded Kinetic Social Phone Stage:
 * 1. Cross-slides & spring-morphs ALL THREE HUD chrome zones (top header, right action rail, bottom bar)
 *    whenever the active platform switches: TikTok -> Reels -> All 3 Apps -> TikTok -> Reels -> Shorts.
 * 2. Zero baseline text soup AND zero strikethrough border line across 'Summer Drop · 30% Off':
 *    'Following | For You' sits at y=36..60 on an opaque dark band; the white 'Summer Drop · 30% Off' card sits
 *    at y=68..115 inside the translucent crimson HUD danger zone (whose bottom border sits cleanly at y=122..124
 *    below the card!); 'Ceramic · $48' tucks cleanly under the high-opacity crimson Like/Share rail; and
 *    'Shop Collection →' sits trapped inside the bottom danger zone cleanly above '@yourbrand'.
 * 3. Kinetically alive from frame 0 through the 0:00.5–0:03.8 hook (tactile mask clamp on 'TikTok', live video
 *    camera parallax, scrolling diagonal hazard hatch, and sequential 3-zone collision pulse on 'half your post hidden').
 */
const KineticSocialPhoneStage: React.FC<{
  appMode: SocialAppMode;
  prevAppMode: SocialAppMode;
  modeSwitchFrame: number;
  fixProgress: number;
  snapProgress: number;
  isFixed: boolean;
  fixFlipFrame: number;
}> = ({ appMode, prevAppMode, modeSwitchFrame, fixProgress, snapProgress, isFixed, fixFlipFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = REEL_STYLES[STYLE_ID];

  const p = interpolate(fixProgress, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isMorphing = modeSwitchFrame > 0 && appMode !== prevAppMode;
  const modePop = !isMorphing
    ? 1
    : spring({
        frame: Math.max(0, frame - modeSwitchFrame),
        fps,
        config: { damping: 16, stiffness: 235, mass: 0.52 },
      });

  const pillFlipPop =
    isFixed && frame >= fixFlipFrame
      ? spring({
          frame: Math.max(0, frame - fixFlipFrame),
          fps,
          config: { damping: 15, stiffness: 255, mass: 0.5 },
        })
      : 1;

  // Hook 'TikTok' clamp & pop at frame 13 so 0:00.5–0:03.8 opens with tactile physicality
  const hookTikTokClamp =
    frame >= TIKTOK_HOOK_FRAME
      ? spring({
          frame: frame - TIKTOK_HOOK_FRAME,
          fps,
          config: { damping: 14, stiffness: 220, mass: 0.52 },
        })
      : 0;

  const hookTikTokPop =
    frame >= TIKTOK_HOOK_FRAME && frame < REELS_HOOK_FRAME
      ? spring({
          frame: frame - TIKTOK_HOOK_FRAME,
          fps,
          config: { damping: 14, stiffness: 260, mass: 0.45 },
        })
      : 1;

  // Noticeable live Ken-Burns vertical-video playback motion inside the 9:16 phone
  const photoScale = 1.13 + 0.055 * Math.sin(frame / 19);
  const photoPanX = Math.sin(frame / 15) * 18;
  const photoPanY = Math.cos(frame / 20) * 14 - p * 6;
  const videoScrubPct = ((frame * 1.4) % 180) / 1.8;
  const hatchOffsetPx = (frame * 1.15) % 24;

  // Rhythmic crimson collision pulse during broken state (0:00-0:15.2)
  const dangerPulse = !isFixed ? 0.5 + 0.5 * Math.sin(frame / 3.4) : 0;

  // Sequential 3-zone collision spotlight sweep on "leave half [67] your post [79] hidden [88]"
  const hookZoneTop = !isFixed && frame >= HALF_HOOK_FRAME - 2 && frame < LIKE_FRAME;
  const hookZoneRight = !isFixed && frame >= POST_HOOK_FRAME - 3 && frame < LIKE_FRAME;
  const hookZoneBottom = !isFixed && frame >= HIDDEN_HOOK_FRAME - 3 && frame < LIKE_FRAME;

  // Targeted spoken-word collision spotlights in Act 1B
  const highlightRightRail = (!isFixed && frame >= LIKE_FRAME && frame < BOTTOM_BAR_FRAME) || hookZoneRight;
  const highlightBottomBar = (!isFixed && frame >= BOTTOM_BAR_FRAME && frame < COVER_WORD_FRAME) || hookZoneBottom;
  const highlightHeadline = (!isFixed && frame >= COVER_WORD_FRAME && frame < SHOP_WORD_FRAME) || hookZoneTop;
  const highlightShopCta = (!isFixed && frame >= SHOP_WORD_FRAME && frame < ACT2_GRID_START_FRAME) || hookZoneBottom;

  // Damped physical micro-tugs when trapped cards collide against HUD chrome on spoken triggers
  const halfElapsed = frame - HALF_HOOK_FRAME;
  const halfTug =
    !isFixed && halfElapsed >= 0 && halfElapsed <= 28
      ? Math.sin(halfElapsed * 0.78) * Math.exp(-halfElapsed * 0.09) * 6.0
      : 0;

  const headlineElapsed = frame - HEADLINE_WORD_FRAME;
  const headlineTug =
    !isFixed && headlineElapsed >= 0 && headlineElapsed <= 22
      ? Math.sin(headlineElapsed * 0.82) * Math.exp(-headlineElapsed * 0.12) * 4.5
      : 0;

  const shopElapsed = frame - SHOP_WORD_FRAME;
  const shopTug =
    !isFixed && shopElapsed >= 0 && shopElapsed <= 22
      ? Math.sin(shopElapsed * 0.82) * Math.exp(-shopElapsed * 0.12) * 4.5
      : 0;

  // Smooth spring-interpolated HUD geometry across app modes & broken->fixed state
  const fromGeom = APP_HUD_GEOMETRY[prevAppMode];
  const toGeom = APP_HUD_GEOMETRY[appMode];
  const fromTopH = interpolate(p, [0, 1], [fromGeom.topBarBrokenHeight, fromGeom.topBarFixedHeight]);
  const toTopH = interpolate(p, [0, 1], [toGeom.topBarBrokenHeight, toGeom.topBarFixedHeight]);
  const clampOffset = !isFixed ? (1 - hookTikTokClamp) * 10 : 0;

  const topBarHeight = interpolate(modePop, [0, 1], [fromTopH, toTopH]) - clampOffset;
  const rightRailHeight = interpolate(modePop, [0, 1], [fromGeom.rightRailHeight, toGeom.rightRailHeight]);
  const rightRailBottom = interpolate(modePop, [0, 1], [fromGeom.rightRailBottom, toGeom.rightRailBottom]);
  const bottomBarHeight =
    interpolate(modePop, [0, 1], [fromGeom.bottomBarHeight, toGeom.bottomBarHeight]) - clampOffset;

  // Physical glide trajectories out from behind chrome into the clean Safe Center:
  // 1) Headline card glides down from top=68 (inside top HUD mask y=0..124, cleanly below header text y=35..59!) -> top=164
  const headlineTop = interpolate(p, [0, 1], [68, 164]) + halfTug + headlineTug;
  const headlineLeft = interpolate(p, [0, 1], [24, 26]);
  const headlineRight = interpolate(p, [0, 1], [24, 82]);

  // 2) Price/tag pill glides left & up from right=18, top=376 (right end cleanly occluded by high-opacity crimson Like/Share rail!) -> right=114, top=250
  const tagTop = interpolate(p, [0, 1], [376, 250]);
  const tagRight = interpolate(p, [0, 1], [18, 114]) - halfTug * 0.8;

  // 3) Shop CTA button glides up from bottom=82 (inside bottom caption danger mask, cleanly above @yourbrand y=676..730!) -> bottom=210
  const ctaBottom = interpolate(p, [0, 1], [82, 210]) - halfTug - shopTug;
  const ctaRight = interpolate(p, [0, 1], [72, 82]);

  const appIcon =
    appMode === 'TikTok'
      ? 'tiktok'
      : appMode === 'Shorts'
        ? 'shorts'
        : appMode === 'Reels'
          ? 'reels'
          : 'shield';

  const dangerHatchBg =
    'repeating-linear-gradient(-45deg, rgba(248, 113, 113, 0.28) 0px, rgba(248, 113, 113, 0.28) 8px, rgba(220, 38, 38, 0.05) 8px, rgba(220, 38, 38, 0.05) 16px)';

  const incomingOpacity = Math.min(1, Math.max(0, modePop));
  const outgoingOpacity = isMorphing ? Math.max(0, 1 - modePop * 1.25) : 0;
  const incomingShiftY = (1 - modePop) * 14;
  const outgoingShiftY = -modePop * 14;
  const incomingShiftX = (1 - modePop) * 16;
  const outgoingShiftX = modePop * 16;

  // Dashed blue Safe-Zone guide box snaps open on stage at frame 456, and pulses crisply on each platform switch
  const guideScale = interpolate(snapProgress, [0, 1], [0.76, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const guideOpacity = interpolate(snapProgress, [0, 0.25, 1], [0, 0.94, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const switchVerifyPulse = isFixed && isMorphing ? Math.max(0, 1 - Math.abs(modePop - 0.55) * 2.2) : 0;

  const topPillScale = (0.9 + 0.1 * modePop) * (0.94 + 0.06 * hookTikTokPop);

  return (
    <div
      style={{
        width: 620,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
      }}
    >
      {/* Active App View Pill Above Phone — pops crisply on every platform switch */}
      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          backgroundColor: tokens.surfaceBg,
          border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          boxShadow: tokens.cardShadow,
          transform: `scale(${topPillScale.toFixed(4)})`,
          whiteSpace: 'nowrap',
        }}
      >
        <ReelVectorIcon kind={appIcon} size={24} color={isFixed ? tokens.accent : '#DC2626'} />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 26,
            fontWeight: 820,
            color: tokens.ink,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {appMode} View
        </span>
      </div>

      {/* Recognizable 9:16 iPhone Screen (476 x 752 -> inner 466 x 742) */}
      <div
        style={{
          width: 476,
          height: 752,
          borderRadius: 48,
          backgroundColor: '#0F172A',
          border: `5px solid ${isFixed ? tokens.accent : '#0F172A'}`,
          boxShadow: tokens.cardShadow,
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Live Parallax Video Clip Photo */}
        <Img
          src={staticFile(HERO_PHOTO_SRC)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: `brightness(${hookZoneTop ? 0.72 : 0.84})`,
            transform: `translate(${photoPanX.toFixed(2)}px, ${photoPanY.toFixed(2)}px) scale(${photoScale.toFixed(4)})`,
          }}
        />

        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 11,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 106,
            height: 21,
            borderRadius: 999,
            backgroundColor: '#020617',
            zIndex: 25,
          }}
        />

        {/* Snapping Dashed Blue Safe-Zone Guide Box (snaps open on stage at frame 456!) */}
        {guideOpacity > 0.02 && (
          <div
            style={{
              position: 'absolute',
              top: 134,
              left: 16,
              right: 74,
              bottom: 182,
              borderRadius: 20,
              border: `3px dashed ${switchVerifyPulse > 0.25 ? '#7DD3FC' : '#38BDF8'}`,
              backgroundColor: `rgba(37, 99, 235, ${(0.16 + 0.1 * switchVerifyPulse).toFixed(2)})`,
              opacity: guideOpacity,
              transform: `scale(${(guideScale * (1 + 0.015 * switchVerifyPulse)).toFixed(4)})`,
              transformOrigin: 'center center',
              zIndex: 6,
              pointerEvents: 'none',
            }}
          >
            {[
              { top: -6, left: -6 },
              { top: -6, right: -6 },
              { bottom: -6, left: -6 },
              { bottom: -6, right: -6 },
            ].map((pos, idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  width: 12,
                  height: 12,
                  borderRadius: 2,
                  backgroundColor: '#38BDF8',
                  ...pos,
                }}
              />
            ))}
          </div>
        )}

        {/* POST ELEMENT 1: Creator Headline White Card ('Summer Drop · 30% Off' — 1 clean line, zero baseline soup, zero strikethrough line!) */}
        <div
          style={{
            position: 'absolute',
            top: headlineTop,
            left: headlineLeft,
            right: headlineRight,
            padding: '10px 14px',
            boxSizing: 'border-box',
            borderRadius: 16,
            backgroundColor: '#FFFFFF',
            border: `3px solid ${isFixed ? '#2563EB' : '#DC2626'}`,
            boxShadow: highlightHeadline
              ? '0 0 0 4px rgba(248, 113, 113, 0.95), 0 10px 24px rgba(15, 23, 42, 0.28)'
              : '0 8px 20px rgba(15, 23, 42, 0.22)',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 22.5,
              fontWeight: 850,
              color: isFixed ? '#0F172A' : '#991B1B',
              letterSpacing: '-0.025em',
              whiteSpace: 'nowrap',
            }}
          >
            Summer Drop · 30% Off
          </span>
        </div>

        {/* POST ELEMENT 2: Price / Tag Pill ('Ceramic · $48' — right side cleanly occluded under opaque crimson Like/Share rail until p -> 1!) */}
        <div
          style={{
            position: 'absolute',
            top: tagTop,
            right: tagRight,
            padding: '8px 16px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `2.5px solid ${isFixed ? '#2563EB' : '#DC2626'}`,
            boxShadow: highlightRightRail
              ? '0 0 0 4px rgba(248, 113, 113, 0.95), 0 8px 18px rgba(15, 23, 42, 0.28)'
              : '0 6px 16px rgba(15, 23, 42, 0.20)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            whiteSpace: 'nowrap',
            zIndex: 7,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: isFixed ? '#2563EB' : '#DC2626',
            }}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 20,
              fontWeight: 850,
              color: isFixed ? '#0F172A' : '#991B1B',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            Ceramic · $48
          </span>
        </div>

        {/* POST ELEMENT 3: Shop CTA Button ('Shop Collection →' — trapped inside bottom bar mask above @yourbrand, then glides clear!) */}
        <div
          style={{
            position: 'absolute',
            bottom: ctaBottom,
            left: 26,
            right: ctaRight,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 7,
          }}
        >
          <div
            style={{
              padding: '13px 24px',
              borderRadius: 999,
              backgroundColor: isFixed ? '#2563EB' : '#DC2626',
              border: '3px solid #FFFFFF',
              boxShadow: highlightShopCta
                ? '0 0 0 4px rgba(248, 113, 113, 0.95), 0 10px 24px rgba(15, 23, 42, 0.30)'
                : '0 8px 20px rgba(15, 23, 42, 0.24)',
              color: '#FFFFFF',
              fontFamily: REEL_FONTS.sans,
              fontSize: 22.5,
              fontWeight: 850,
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            Shop Collection →
          </div>
        </div>

        {/* MORPHING TOP APP HUD CHROME (Header text pinned at y=35..60; lower crimson veil y=62..124 encompasses headline card cleanly above border!) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: topBarHeight,
            boxSizing: 'border-box',
            background: isFixed
              ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.18) 100%)'
              : `linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, rgba(15, 23, 42, 0.92) 51%, rgba(220, 38, 38, ${(0.32 + 0.16 * dangerPulse).toFixed(2)}) 54%, rgba(220, 38, 38, ${(0.38 + 0.18 * dangerPulse).toFixed(2)}) 100%)`,
            borderBottom: isFixed
              ? appMode === 'All 3 Apps'
                ? '2px dashed rgba(56, 189, 248, 0.65)'
                : '1.5px solid rgba(255, 255, 255, 0.18)'
              : highlightHeadline
                ? '3px solid #FFFFFF'
                : `2.5px solid rgba(248, 113, 113, ${(0.82 + 0.18 * dangerPulse).toFixed(2)})`,
            overflow: 'hidden',
            zIndex: 12,
          }}
        >
          {/* Animated scrolling danger hatch blanketing the headline card while keeping every character sharp */}
          {!isFixed && (
            <div
              style={{
                position: 'absolute',
                left: -24,
                right: -24,
                top: 63,
                bottom: 0,
                backgroundImage: dangerHatchBg,
                transform: `translateX(${hatchOffsetPx.toFixed(1)}px)`,
                opacity: 0.36 + 0.24 * dangerPulse,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Cross-sliding Outgoing Top Header */}
          {outgoingOpacity > 0.02 && (
            <div
              style={{
                position: 'absolute',
                top: 35,
                left: 20,
                right: 20,
                height: 26,
                display: 'flex',
                alignItems: 'center',
                opacity: outgoingOpacity,
                transform: `translateY(${outgoingShiftY.toFixed(1)}px)`,
              }}
            >
              <TopHudHeaderContent mode={prevAppMode} />
            </div>
          )}

          {/* Cross-sliding Incoming Top Header */}
          <div
            style={{
              position: 'absolute',
              top: 35,
              left: 20,
              right: 20,
              height: 26,
              display: 'flex',
              alignItems: 'center',
              opacity: incomingOpacity,
              transform: `translateY(${incomingShiftY.toFixed(1)}px)`,
            }}
          >
            <TopHudHeaderContent mode={appMode} />
          </div>
        </div>

        {/* MORPHING RIGHT-SIDE ACTION RAIL (High-opacity crimson glass in broken mode so 'Ceramic · $48' tucks cleanly underneath without number overlap!) */}
        <div
          style={{
            position: 'absolute',
            right: 8 - clampOffset * 0.6,
            bottom: rightRailBottom,
            width: 58,
            height: rightRailHeight,
            borderRadius: 29,
            backgroundColor: isFixed
              ? appMode === 'All 3 Apps'
                ? 'rgba(15, 23, 42, 0.74)'
                : 'rgba(15, 23, 42, 0.58)'
              : `rgba(153, 27, 27, ${(0.91 + 0.07 * dangerPulse).toFixed(2)})`,
            border: isFixed
              ? appMode === 'All 3 Apps'
                ? '2px dashed rgba(56, 189, 248, 0.68)'
                : '1.5px solid rgba(255, 255, 255, 0.22)'
              : highlightRightRail
                ? '3px solid #FFFFFF'
                : `2.5px solid rgba(254, 202, 202, ${(0.82 + 0.18 * dangerPulse).toFixed(2)})`,
            boxShadow: !isFixed ? '0 8px 20px rgba(15, 23, 42, 0.35)' : undefined,
            overflow: 'hidden',
            zIndex: 13,
          }}
        >
          {!isFixed && (
            <div
              style={{
                position: 'absolute',
                inset: -24,
                backgroundImage: dangerHatchBg,
                transform: `translateY(${hatchOffsetPx.toFixed(1)}px)`,
                opacity: 0.34,
                pointerEvents: 'none',
              }}
            />
          )}

          {outgoingOpacity > 0.02 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                padding: '12px 0',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-around',
                opacity: outgoingOpacity,
                transform: `translateX(${outgoingShiftX.toFixed(1)}px)`,
              }}
            >
              <RightHudRailContent mode={prevAppMode} />
            </div>
          )}

          <div
            style={{
              position: 'absolute',
              inset: 0,
              padding: '12px 0',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-around',
              opacity: incomingOpacity,
              transform: `translateX(${incomingShiftX.toFixed(1)}px)`,
            }}
          >
            <RightHudRailContent mode={appMode} />
          </div>
        </div>

        {/* MORPHING BOTTOM CAPTION / SUBSCRIBE BAR (@yourbrand pinned cleanly at y=676..732 below covered CTA!) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: bottomBarHeight,
            padding: '14px 20px 18px 20px',
            boxSizing: 'border-box',
            background: isFixed
              ? 'linear-gradient(0deg, rgba(15, 23, 42, 0.90) 0%, rgba(15, 23, 42, 0.28) 100%)'
              : `linear-gradient(0deg, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.88) 44%, rgba(220, 38, 38, ${(0.40 + 0.18 * dangerPulse).toFixed(2)}) 100%)`,
            borderTop: isFixed
              ? appMode === 'All 3 Apps'
                ? '2px dashed rgba(56, 189, 248, 0.65)'
                : '1.5px solid rgba(255, 255, 255, 0.20)'
              : highlightBottomBar
                ? '3px solid #FFFFFF'
                : `2.5px solid rgba(248, 113, 113, ${(0.80 + 0.20 * dangerPulse).toFixed(2)})`,
            overflow: 'hidden',
            zIndex: 14,
          }}
        >
          {/* Animated scrolling danger veil inside bottom bar blanketing 'Shop Collection →' when p=0 */}
          {!isFixed && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: -24,
                right: -24,
                height: 84,
                backgroundImage: dangerHatchBg,
                transform: `translateX(${(-hatchOffsetPx).toFixed(1)}px)`,
                opacity: 0.44 + 0.28 * dangerPulse,
                pointerEvents: 'none',
              }}
            />
          )}

          {outgoingOpacity > 0.02 && (
            <div
              style={{
                position: 'absolute',
                left: 20,
                right: 20,
                bottom: 18,
                opacity: outgoingOpacity,
                transform: `translateY(${(-outgoingShiftY).toFixed(1)}px)`,
              }}
            >
              <BottomHudBarContent mode={prevAppMode} />
            </div>
          )}

          <div
            style={{
              position: 'absolute',
              left: 20,
              right: 20,
              bottom: 18,
              opacity: incomingOpacity,
              transform: `translateY(${(-incomingShiftY).toFixed(1)}px)`,
            }}
          >
            <BottomHudBarContent mode={appMode} />
          </div>

          {/* Live Video Player Scrub Line at bottom edge of phone */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 4,
              backgroundColor: 'rgba(255,255,255,0.22)',
            }}
          >
            <div
              style={{
                width: `${videoScrubPct.toFixed(1)}%`,
                height: '100%',
                backgroundColor: isFixed ? '#38BDF8' : '#F87171',
              }}
            />
          </div>
        </div>
      </div>

      {/* Plain-English Single-Line Status Pill Below Phone — flips in exact lockstep with phone cards at FIX_STATE_FLIP_FRAME */}
      <div
        style={{
          padding: '13px 28px',
          borderRadius: 999,
          backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220, 38, 38, 0.12)',
          border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          transform: `scale(${(0.92 + 0.08 * pillFlipPop).toFixed(4)})`,
          whiteSpace: 'nowrap',
        }}
      >
        <ReelVectorIcon
          kind={isFixed ? 'check' : 'alert'}
          size={24}
          color={isFixed ? tokens.accent : '#DC2626'}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 25.5,
            fontWeight: 820,
            color: isFixed ? tokens.accent : '#DC2626',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {isFixed ? 'Clear on TikTok, Reels & Shorts' : 'Buttons Cover Your Post'}
        </span>
      </div>
    </div>
  );
};

/**
 * Acts 1 & 2 (frames 0..591): Unified, persistent 2-surface studio stage.
 * - Act 1 (0..256): KineticSocialPhoneStage with live video parallax, clamping & pulsing danger masks,
 *   pointer-triggered TikTok -> Reels spring HUD morph at frame 42, 3-zone collision sweep on "half your post hidden",
 *   and zero baseline text soup across all 3 collisions.
 * - Act 2A/B (257..439): Smooth pan right across the persistent studio grid to @yourbrand's
 *   LiteralProfileGridStage slicing cover titles top & bottom, then gliding them to center at frame 385.
 * - Act 2C/D (440..584): Smooth return pan holding the phone 100% red/covered through frame 455 (including frame 450!),
 *   then snapping open the dashed blue safe-zone guides on stage at frame 456 as the cursor physically drags
 *   the post into the Safe Center and live-morphs across All 3 Apps -> TikTok (498) -> Reels (527) -> Shorts (555)!
 */
const PersistentStoryWorldActs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Smooth physical glide (0 -> 1) on Profile Grid triggered on spoken word "glide" (frame 385)
  const gridFixProgress =
    frame >= GLIDE_GRID_FRAME
      ? spring({
          frame: frame - GLIDE_GRID_FRAME,
          fps,
          config: { damping: 19, stiffness: 145, mass: 0.8 },
        })
      : 0;

  // Held strictly at 0 throughout the return pan (frames 440..455, including frame 450!),
  // then physically snaps open & glides into the safe center on stage at frame 456!
  const phoneFixProgress =
    frame >= PHONE_SNAP_FIX_FRAME
      ? spring({
          frame: frame - PHONE_SNAP_FIX_FRAME,
          fps,
          config: { damping: 18, stiffness: 152, mass: 0.78 },
        })
      : 0;

  const phoneSnapProgress =
    frame >= PHONE_SNAP_FIX_FRAME
      ? spring({
          frame: frame - PHONE_SNAP_FIX_FRAME,
          fps,
          config: { damping: 14, stiffness: 230, mass: 0.56 },
        })
      : 0;

  // Exact frame-locked flip at FIX_STATE_FLIP_FRAME (frame 458) so phone cards, HUD chrome, top pill & bottom pill flip simultaneously
  const isPhoneFixed = frame >= FIX_STATE_FLIP_FRAME;

  // Frame-exact appMode, prevAppMode & modeSwitchFrame synced to spoken words
  let appMode: SocialAppMode = 'TikTok';
  let prevAppMode: SocialAppMode = 'TikTok';
  let modeSwitchFrame = 0;

  if (frame >= SHORTS_CYCLE_FRAME) {
    appMode = 'Shorts';
    prevAppMode = 'Reels';
    modeSwitchFrame = SHORTS_CYCLE_FRAME;
  } else if (frame >= REELS_CYCLE_FRAME) {
    appMode = 'Reels';
    prevAppMode = 'TikTok';
    modeSwitchFrame = REELS_CYCLE_FRAME;
  } else if (frame >= TIKTOK_CYCLE_FRAME) {
    appMode = 'TikTok';
    prevAppMode = 'All 3 Apps';
    modeSwitchFrame = TIKTOK_CYCLE_FRAME;
  } else if (isPhoneFixed) {
    appMode = 'All 3 Apps';
    prevAppMode = 'Reels';
    modeSwitchFrame = FIX_STATE_FLIP_FRAME;
  } else if (frame >= REELS_HOOK_FRAME) {
    appMode = 'Reels';
    prevAppMode = 'TikTok';
    modeSwitchFrame = REELS_HOOK_FRAME;
  }

  // Out-of-phase Lissajous studio breathing so settled holds stay alive
  const phoneDriftX = Math.cos(frame / 17) * 3.2;
  const phoneDriftY = Math.sin(frame / 13) * 4.8;
  const gridDriftX = Math.sin(frame / 16) * 3.2;
  const gridDriftY = Math.cos(frame / 14) * 4.8;

  const surfaces: SpatialWorldSurface[] = [
    {
      id: 'phone',
      cx: 140,
      cy: 492,
      width: 620,
      content: (
        <div
          style={{
            position: 'relative',
            width: 620,
            display: 'flex',
            justifyContent: 'center',
            transform: `translate(${phoneDriftX.toFixed(2)}px, ${phoneDriftY.toFixed(2)}px)`,
          }}
        >
          <KineticSocialPhoneStage
            appMode={appMode}
            prevAppMode={prevAppMode}
            modeSwitchFrame={modeSwitchFrame}
            fixProgress={phoneFixProgress}
            snapProgress={phoneSnapProgress}
            isFixed={isPhoneFixed}
            fixFlipFrame={FIX_STATE_FLIP_FRAME}
          />

          {/* Act 1A hook pointer: arcs up to toggle 'TikTok View' -> 'Reels View' at frame 42 ("and Reels") so hook is tactile! */}
          <CurvedVectorCursor
            fromX={488}
            fromY={210}
            toX={334}
            toY={26}
            moveStartFrame={REELS_HOOK_FRAME - 14}
            moveDurationFrames={15}
            clickFrame={REELS_HOOK_FRAME}
            accentColor="#DC2626"
            hideAfterFrame={HALF_HOOK_FRAME - 5}
          />

          {/* Act 1B pointer 1: clicks right-side Like/Share + 'Ceramic · $48' collision ("buttons" @ 131) */}
          <CurvedVectorCursor
            fromX={560}
            fromY={336}
            toX={494}
            toY={444}
            moveStartFrame={LIKE_FRAME + 4}
            moveDurationFrames={18}
            clickFrame={BUTTONS_CLICK_FRAME}
            accentColor="#DC2626"
            hideAfterFrame={BOTTOM_BAR_FRAME - 1}
          />
          {/* Act 1B pointer 2: sweeps down to @yourbrand bottom caption bar ("caption" @ 164) */}
          <CurvedVectorCursor
            fromX={494}
            fromY={444}
            toX={252}
            toY={748}
            moveStartFrame={BOTTOM_BAR_FRAME}
            moveDurationFrames={13}
            clickFrame={CAPTION_CLICK_FRAME + 3}
            accentColor="#DC2626"
            hideAfterFrame={COVER_WORD_FRAME - 4}
          />
          {/* Act 1B pointer 3: clicks trapped 'Shop Collection →' CTA ("shop" @ 227) */}
          <CurvedVectorCursor
            fromX={460}
            fromY={520}
            toX={298}
            toY={702}
            moveStartFrame={SHOP_WORD_FRAME - 15}
            moveDurationFrames={17}
            clickFrame={SHOP_WORD_FRAME + 3}
            accentColor="#DC2626"
            hideAfterFrame={ACT2_GRID_START_FRAME - 4}
          />

          {/* Act 2D pointer approach -> drag-to-safe-center on settle (448..456 approach, 456..470 physical downward drag, hides 476!) */}
          <CurvedVectorCursor
            fromX={496}
            fromY={340}
            toX={292}
            toY={160}
            moveStartFrame={PHONE_SNAP_FIX_FRAME - 8}
            moveDurationFrames={8}
            clickFrame={PHONE_SNAP_FIX_FRAME}
            accentColor="#2563EB"
            hideAfterFrame={PHONE_SNAP_FIX_FRAME + 1}
          />
          <CurvedVectorCursor
            fromX={292}
            fromY={160}
            toX={292}
            toY={254}
            moveStartFrame={PHONE_SNAP_FIX_FRAME + 1}
            moveDurationFrames={13}
            clickFrame={PHONE_SNAP_FIX_FRAME + 1}
            accentColor="#2563EB"
            hideAfterFrame={PHONE_SNAP_FIX_FRAME + 20}
          />
        </div>
      ),
    },
    {
      id: 'grid',
      cx: 870,
      cy: 492,
      width: 780,
      content: (
        <div
          style={{
            position: 'relative',
            width: 780,
            display: 'flex',
            justifyContent: 'center',
            transform: `translate(${gridDriftX.toFixed(2)}px, ${gridDriftY.toFixed(2)}px)`,
          }}
        >
          <LiteralProfileGridStage
            handle="@yourbrand"
            fixProgress={gridFixProgress}
            cropModeLabel={gridFixProgress >= 0.5 ? 'Centered in Grid' : 'Titles Sliced Off'}
            styleId={STYLE_ID}
          />

          {/* Act 2A pointer inspection: highlights top sliced cover title edge ("slices" @ 304) */}
          <CurvedVectorCursor
            fromX={624}
            fromY={268}
            toX={392}
            toY={140}
            moveStartFrame={SLICES_CLICK_FRAME - 12}
            moveDurationFrames={15}
            clickFrame={SLICES_CLICK_FRAME + 2}
            accentColor="#DC2626"
            hideAfterFrame={GLIDE_GRID_FRAME - 6}
          />
        </div>
      ),
    },
  ];

  const shots: SpatialCameraShot[] = [
    // Act 1A (0..41): Open immediately on KineticSocialPhoneStage (TikTok View)
    { startFrame: 0, focusId: 'phone', scale: 0.91, offsetX: -16, offsetY: 2 },
    // Act 1A push-in on 'Reels' morph (42..105) so hook has tactile camera energy
    { startFrame: REELS_HOOK_FRAME, focusId: 'phone', scale: 0.94, offsetX: -16, offsetY: 0 },
    // Act 1B (106..256): Focal push onto covered headline, Like/Share + Ceramic · $48 & Shop Collection button
    { startFrame: LIKE_FRAME, focusId: 'phone', scale: 0.96, offsetX: -18, offsetY: -4 },
    // Act 2A (257..384): Smooth pan across the persistent studio grid to Instagram's LiteralProfileGridStage
    { startFrame: ACT2_GRID_START_FRAME, focusId: 'grid', scale: 0.95, offsetX: -16, offsetY: 0 },
    // Act 2B (385..439): Watch all 6 sliced Profile Grid cover titles physically glide into the safe center + 35f calm settle
    { startFrame: GLIDE_GRID_FRAME, focusId: 'grid', scale: 0.97, offsetX: -14, offsetY: 0 },
    // Act 2C/D (440..584): Return pan arrives while phone is still red/covered; at frame 456 safe-zone snaps open on stage!
    { startFrame: RETURN_PAN_START_FRAME, focusId: 'phone', scale: 0.94, offsetX: -16, offsetY: 0 },
  ];

  // Directional whip-up exit overlapping seamlessly with Act 3's whip-up entrance
  const exitProgress = interpolate(frame, [ACT3_ENDCARD_START_FRAME, ACT3_ENDCARD_START_FRAME + 7], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitTy = -exitProgress * 520;
  const exitBlur = exitProgress * 7.5;
  const exitOpacity = 1 - exitProgress;

  return (
    <div
      style={{
        position: 'absolute',
        top: 508,
        left: 0,
        width: 1080,
        height: 1018,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -508,
          left: 0,
          width: 1080,
          height: 1920,
          opacity: exitOpacity,
          filter: exitBlur > 0.25 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
          transform: `translateY(${exitTy.toFixed(1)}px)`,
        }}
      >
        <SpatialWorldCamera
          surfaces={surfaces}
          shots={shots}
          wires={[{ fromX: 380, fromY: 492, toX: 480, toY: 492, dashed: true }]}
          styleId={STYLE_ID}
        />
      </div>
    </div>
  );
};

/**
 * Act 3 (frames 585..683): Smooth whip-up into CleanPromptEndCard ('safezonecrop.com')
 * with plain-English platform chips and >= 45 frames of calm, alive settled hold.
 */
const PayoffEndCardAct: React.FC = () => {
  const localFrame = useCurrentFrame();
  const driftX = Math.cos(localFrame / 15) * 3.0;
  const driftY = Math.sin(localFrame / 11) * 4.5;

  return (
    <SceneFrame enterTransition="whip-up">
      <div
        style={{
          position: 'relative',
          width: '100%',
          transform: `translate(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px)`,
        }}
      >
        <CleanPromptEndCard
          domain="safezonecrop.com"
          tagline="Keep every headline, button, and cover clear."
          leadingIcon="crop"
          styleId={STYLE_ID}
          chips={[
            { icon: 'tiktok', label: 'TikTok' },
            { icon: 'reels', label: 'Instagram Reels' },
            { icon: 'shorts', label: 'YouTube Shorts' },
            { icon: 'layers', label: 'Profile Grid' },
          ]}
        />

        <CurvedVectorCursor
          fromX={742}
          fromY={308}
          toX={576}
          toY={94}
          moveStartFrame={24}
          moveDurationFrames={18}
          clickFrame={42}
          accentColor="#2563EB"
        />
      </div>
    </SceneFrame>
  );
};

export const RFV401Minimalistic: React.FC = () => {
  const frame = useCurrentFrame();
  const activeChapterIndex =
    frame < ACT2_GRID_START_FRAME ? 0 : frame < ACT3_ENDCARD_START_FRAME ? 1 : 2;

  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID}>
        <ReelSoundtrack
          clips={manifest.clips}
          fullVoAudioFile={manifest.fullVoAudioFile}
          fullVoStartFrame={manifest.fullVoStartFrame}
          fullVoPlaybackRate={1.0}
          musicBed="none"
          sfxEvents={SFX_EVENTS}
        />

        <ChapterPillBar
          steps={CHAPTER_STEPS}
          activeIndex={activeChapterIndex}
          styleId={STYLE_ID}
        />

        <EditorialCaptions
          clips={CAPTION_CLIPS}
          styleId={STYLE_ID}
          serifWords={['hidden', 'center']}
          maxWordsPerPhrase={4}
          hasChapterPill={true}
        />

        <Sequence
          from={0}
          durationInFrames={ACT3_ENDCARD_START_FRAME + 7}
          name="Act1And2-PersistentSafeZoneWorld"
        >
          <PersistentStoryWorldActs />
        </Sequence>

        <Sequence
          from={ACT3_ENDCARD_START_FRAME}
          durationInFrames={Math.max(1, manifest.totalFrames - ACT3_ENDCARD_START_FRAME)}
          name="Act3-CleanPromptEndCard"
        >
          <PayoffEndCardAct />
        </Sequence>
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};

/**
 * Self-Explanatory Side-by-Side Before vs. After Mini-Phones for the 3:4 & 1:1 Safe Cover.
 * - Single-line 'Summer Drop · 30% Off' card cleanly below 'Following | For You' AND cleanly inside the
 *   top crimson HUD danger mask (height 104, zero horizontal border strikethrough across text!).
 * - 'Ceramic · $48' squarely occluded behind the middle of the crimson Heart/Comment/Share rail on Broken phone.
 * - 'Shop Collection →' trapped inside bottom bar mask cleanly above '@yourbrand'.
 */
const CoverMiniPhone: React.FC<{ isFixed: boolean }> = ({ isFixed }) => {
  const tokens = REEL_STYLES[STYLE_ID];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div
        style={{
          width: 404,
          height: 616,
          borderRadius: 40,
          backgroundColor: '#0F172A',
          border: `4.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
          boxShadow: tokens.cardShadow,
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        <Img
          src={staticFile(HERO_PHOTO_SRC)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.84)',
          }}
        />

        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 90,
            height: 18,
            borderRadius: 999,
            backgroundColor: '#020617',
            zIndex: 20,
          }}
        />

        {/* Safe Zone Center Guide Box on Fixed Phone */}
        {isFixed && (
          <div
            style={{
              position: 'absolute',
              top: 108,
              left: 14,
              right: 64,
              bottom: 150,
              borderRadius: 18,
              border: '3px dashed #38BDF8',
              backgroundColor: 'rgba(37, 99, 235, 0.16)',
              zIndex: 6,
            }}
          >
            {[
              { top: -5, left: -5 },
              { top: -5, right: -5 },
              { bottom: -5, left: -5 },
              { bottom: -5, right: -5 },
            ].map((pos, idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  width: 10,
                  height: 10,
                  backgroundColor: '#38BDF8',
                  ...pos,
                }}
              />
            ))}
          </div>
        )}

        {/* Post Headline White Card — cleanly below 'Following | For You' (y=28..48) and above top mask border (y=104)! */}
        <div
          style={{
            position: 'absolute',
            top: isFixed ? 132 : 55,
            left: isFixed ? 20 : 18,
            right: isFixed ? 72 : 18,
            padding: '7px 10px',
            boxSizing: 'border-box',
            borderRadius: 13,
            backgroundColor: '#FFFFFF',
            border: `2.5px solid ${isFixed ? '#2563EB' : '#DC2626'}`,
            textAlign: 'center',
            whiteSpace: 'nowrap',
            zIndex: 7,
          }}
        >
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 18.5,
              fontWeight: 850,
              color: isFixed ? '#0F172A' : '#991B1B',
              letterSpacing: '-0.025em',
              whiteSpace: 'nowrap',
            }}
          >
            Summer Drop · 30% Off
          </span>
        </div>

        {/* Product Price / Tag Pill — squarely tucked behind middle of crimson Heart/Comment/Share rail on Broken phone */}
        <div
          style={{
            position: 'absolute',
            top: isFixed ? 208 : 386,
            right: isFixed ? 92 : 16,
            padding: '6px 13px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `2px solid ${isFixed ? '#2563EB' : '#DC2626'}`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            whiteSpace: 'nowrap',
            zIndex: 7,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: isFixed ? '#2563EB' : '#DC2626',
            }}
          />
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 16.5,
              fontWeight: 850,
              color: isFixed ? '#0F172A' : '#991B1B',
              whiteSpace: 'nowrap',
            }}
          >
            Ceramic · $48
          </span>
        </div>

        {/* Shop Collection CTA — trapped inside bottom bar danger veil cleanly above @yourbrand baseline on Broken phone */}
        <div
          style={{
            position: 'absolute',
            bottom: isFixed ? 174 : 70,
            left: 22,
            right: isFixed ? 72 : 62,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 7,
          }}
        >
          <div
            style={{
              padding: '10px 18px',
              borderRadius: 999,
              backgroundColor: isFixed ? '#2563EB' : '#DC2626',
              border: '2.5px solid #FFFFFF',
              color: '#FFFFFF',
              fontFamily: REEL_FONTS.sans,
              fontSize: 18.5,
              fontWeight: 850,
              whiteSpace: 'nowrap',
            }}
          >
            Shop Collection →
          </div>
        </div>

        {/* Top For You App Tabs — 'Following | For You' at y=28..48; border at y=104 cleanly below headline card (y=55..92) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: isFixed ? 84 : 104,
            paddingTop: 29,
            boxSizing: 'border-box',
            background: isFixed
              ? 'linear-gradient(180deg, rgba(15,23,42,0.84) 0%, rgba(15,23,42,0.16) 100%)'
              : 'linear-gradient(180deg, rgba(15,23,42,0.96) 0%, rgba(15,23,42,0.92) 48%, rgba(220,38,38,0.34) 52%, rgba(220,38,38,0.42) 100%)',
            borderBottom: isFixed ? 'none' : '2px solid #F87171',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            gap: 18,
            zIndex: 12,
          }}
        >
          <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 15.5, fontWeight: 600, color: 'rgba(255,255,255,0.74)' }}>
            Following
          </span>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 16.5,
              fontWeight: 850,
              color: '#FFFFFF',
              borderBottom: '2.5px solid #FFFFFF',
              paddingBottom: 2,
            }}
          >
            For You
          </span>
        </div>

        {/* Right Like / Share Rail */}
        <div
          style={{
            position: 'absolute',
            right: 8,
            bottom: 132,
            width: 50,
            padding: '12px 0',
            borderRadius: 26,
            backgroundColor: isFixed ? 'rgba(15, 23, 42, 0.54)' : 'rgba(153, 27, 27, 0.92)',
            border: isFixed ? '1.5px solid rgba(255,255,255,0.20)' : '2px solid #FECACA',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            zIndex: 13,
          }}
        >
          <svg width={22} height={22} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <svg width={20} height={20} viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          </svg>
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.4}>
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </div>

        {/* Bottom @yourbrand Caption Bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 134,
            padding: '12px 16px 14px 16px',
            boxSizing: 'border-box',
            background: isFixed
              ? 'linear-gradient(0deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.28) 100%)'
              : 'linear-gradient(0deg, rgba(15,23,42,0.95) 0%, rgba(15,23,42,0.86) 44%, rgba(220,38,38,0.44) 100%)',
            borderTop: isFixed ? '1.5px solid rgba(255,255,255,0.2)' : '2px solid #F87171',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: 5,
            zIndex: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: '#F8FAFC' }} />
            <span style={{ fontFamily: REEL_FONTS.sans, fontSize: 16, fontWeight: 800, color: '#FFFFFF' }}>
              @yourbrand
            </span>
          </div>
          <span
            style={{
              fontFamily: REEL_FONTS.sans,
              fontSize: 13.5,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.86)',
              whiteSpace: 'nowrap',
            }}
          >
            New summer collection drop...
          </span>
        </div>
      </div>

      <div
        style={{
          padding: '10px 22px',
          borderRadius: 999,
          backgroundColor: isFixed ? tokens.accentSoft : 'rgba(220, 38, 38, 0.12)',
          border: `2.5px solid ${isFixed ? tokens.accent : '#DC2626'}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          whiteSpace: 'nowrap',
        }}
      >
        <ReelVectorIcon
          kind={isFixed ? 'check' : 'alert'}
          size={22}
          color={isFixed ? tokens.accent : '#DC2626'}
        />
        <span
          style={{
            fontFamily: REEL_FONTS.sans,
            fontSize: 24,
            fontWeight: 820,
            color: isFixed ? tokens.accent : '#DC2626',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {isFixed ? 'Clear Center' : 'Covered Up'}
        </span>
      </div>
    </div>
  );
};

export const RFV401MinimalisticCover: React.FC = () => {
  return (
    <ReelFontLoader>
      <StudioGridCanvas styleId={STYLE_ID} subtleGridDrift={false}>
        <GridCoverFrame
          kicker="SAFEZONECROP.COM"
          headline="Keep Every Post Clear"
          accentWord="Clear"
          styleId={STYLE_ID}
          visualNode={
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
              <CoverMiniPhone isFixed={false} />
              <CoverMiniPhone isFixed={true} />
            </div>
          }
        />
      </StudioGridCanvas>
    </ReelFontLoader>
  );
};
