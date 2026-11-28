import {
  Character,
  DrinkKind,
  FRUIT_BLOOD_COLORS,
  FirePatch,
  FoodKind,
  FruitChunk,
  MedicalKind,
  Piranha,
  PixelExplosion,
  PlayerVehicle,
  PropKind,
  RpgRocket,
  ToiletState,
  Vehicle,
  WeaponKind,
  WorldItem,
  WorldBush,
} from './types';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function gridRect(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  p: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(gx * p), Math.round(gy * p), Math.round(gw * p), Math.round(gh * p));
}

function blendHex(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped <= 0.005) return hexA;
  if (clamped >= 0.995) return hexB;
  const parse = (h: string) => {
    const clean = h.replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

interface Palette {
  base: string;
  shade: string;
  highlight: string;
  speckleDark: string;
  speckleLight: string;
  legBack: string;
}

export function getFruitPalette(kind: Character['kind']): Palette {
  if (kind === 'strawberry') {
    return {
      base: '#dc0000',
      shade: '#b91c1c',
      highlight: '#ef4444',
      speckleDark: '#880000',
      speckleLight: '#f97316',
      legBack: '#991b1b',
    };
  }
  if (kind === 'coconut') {
    return {
      base: '#6b3a1e',
      shade: '#522913',
      highlight: '#854d27',
      speckleDark: '#3b1d0a',
      speckleLight: '#fef3c7',
      legBack: '#451a03',
    };
  }
  if (kind === 'lemon') {
    return {
      base: '#facc15',
      shade: '#eab308',
      highlight: '#fef08a',
      speckleDark: '#ca8a04',
      speckleLight: '#ffffff',
      legBack: '#ca8a04',
    };
  }
  if (kind === 'orange') {
    return {
      base: '#f97316',
      shade: '#ea580c',
      highlight: '#fdba74',
      speckleDark: '#c2410c',
      speckleLight: '#fed7aa',
      legBack: '#c2410c',
    };
  }
  if (kind === 'police') {
    return {
      base: '#2563eb',
      shade: '#1d4ed8',
      highlight: '#60a5fa',
      speckleDark: '#1e3a8a',
      speckleLight: '#93c5fd',
      legBack: '#0f172a',
    };
  }
  if (kind === 'guard') {
    return {
      base: '#16a34a',
      shade: '#15803d',
      highlight: '#4ade80',
      speckleDark: '#14532d',
      speckleLight: '#bbf7d0',
      legBack: '#14532d',
    };
  }
  if (kind === 'cadet') {
    return {
      base: '#1e3a8a',
      shade: '#172554',
      highlight: '#3b82f6',
      speckleDark: '#0f172a',
      speckleLight: '#facc15',
      legBack: '#0f172a',
    };
  }
  if (kind === 'warden') {
    return {
      base: '#334155',
      shade: '#1e293b',
      highlight: '#64748b',
      speckleDark: '#0f172a',
      speckleLight: '#facc15',
      legBack: '#0f172a',
    };
  }
  return {
    base: '#f8fafc',
    shade: '#cbd5e1',
    highlight: '#ffffff',
    speckleDark: '#ef4444',
    speckleLight: '#fee2e2',
    legBack: '#94a3b8',
  };
}

export function drawPixelCharacter(
  ctx: CanvasRenderingContext2D,
  char: Character,
  time: number,
  floorY: number
) {
  const p = char.size / 37;
  const visualFruit =
    char.kind === 'paramedic'
      ? (char.paramedicFruit ?? 'strawberry')
      : char.kind === 'cashier'
        ? (char.cashierFruit ?? 'lemon')
        : char.kind === 'doctor'
          ? (char.doctorFruit ?? 'strawberry')
          : char.kind === 'police'
            ? (char.policeFruit ?? 'strawberry')
            : char.kind === 'guard'
              ? (char.guardFruit ?? 'strawberry')
              : char.kind === 'cadet'
                ? (char.cadetFruit ?? 'orange')
                : char.kind === 'warden'
                  ? (char.wardenFruit ?? 'coconut')
                  : char.kind === 'janitor'
                    ? (char.janitorFruit ?? 'lemon')
                    : char.kind === 'builder'
                      ? (char.builderFruit ?? 'orange')
                      : char.kind;
  const rawPal = getFruitPalette(visualFruit);
  const burnT = Math.max(0, Math.min(1, char.burnCharLevel ?? 0));
  const pal: Palette =
    burnT > 0.01
      ? {
          base: blendHex(rawPal.base, '#0a0a0c', burnT),
          shade: blendHex(rawPal.shade, '#030305', burnT),
          highlight: blendHex(rawPal.highlight, '#18181b', burnT),
          speckleDark: blendHex(rawPal.speckleDark, '#000000', burnT),
          speckleLight: blendHex(rawPal.speckleLight, '#27272a', burnT),
          legBack: blendHex(rawPal.legBack, '#030305', burnT),
        }
      : rawPal;
  const bloodPal = FRUIT_BLOOD_COLORS[visualFruit];
  const r = char.ragdoll;

  // Characters inside the toilet booth become invisible until they step back out
  if (char.inToilet) {
    if (char.speech && char.anesthesiaTimer <= 0) {
      drawSpeechBubble(ctx, char.x, Math.min(r.head.y, floorY - 122), char.speech.text, char.speech.tone);
    }
    return;
  }

  const isWalking =
    char.alive &&
    !char.collapsed &&
    !char.inAgony &&
    char.anesthesiaTimer <= 0 &&
    char.tasedTimer <= 0 &&
    Math.abs(char.vx) > 12;

  // Ground shadow beneath lowest body part
  const minFootX = (r.footL.x + r.footR.x) * 0.5;
  const heightAboveFloor = Math.max(0, floorY - Math.max(r.footL.y, r.footR.y, r.hip.y));
  if (heightAboveFloor < 180) {
    const shadowAlpha = Math.max(0.08, 0.34 - heightAboveFloor * 0.0016);
    ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha.toFixed(2)})`;
    const shadowW = char.collapsed || char.inAgony || !char.alive ? 24 * p : 14 * p;
    ctx.fillRect(Math.round(minFootX - shadowW / 2), Math.round(floorY - 2), Math.round(shadowW), Math.round(1.6 * p));
  }

  ctx.save();
  // Electric shake when tased, hyper vibration on energy drink, or shivering when freezing without a jacket
  if (char.tasedTimer > 0 && char.alive) {
    ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  } else if (char.energyDrinkActive && char.alive) {
    ctx.translate((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 3.5);
  } else if (char.alive && !char.hasJacket && char.temperature < 34.4) {
    const shiverAmp = char.temperature < 32.5 ? 2.1 : 1.15;
    ctx.translate(Math.sin(time * 54 + char.id * 3) * shiverAmp, 0);
  }

  // Pixel Medical Stretcher (Sedye) underneath patient when carried by paramedics
  if (char.onStretcher) {
    const sx = Math.round(char.x);
    const sy = Math.round(Math.max(r.hip.y, r.torsoTop.y) + 14);
    px(ctx, sx - 52, sy, 104, 6, '#e2e8f0'); // aluminum frame
    px(ctx, sx - 58, sy + 1, 8, 4, '#64748b'); // left handle
    px(ctx, sx + 50, sy + 1, 8, 4, '#64748b'); // right handle
    px(ctx, sx - 42, sy - 5, 84, 6, '#ef4444'); // red mattress pad
    px(ctx, sx - 38, sy + 6, 6, 12, '#334155'); // wheel strut L
    px(ctx, sx + 32, sy + 6, 6, 12, '#334155'); // wheel strut R
    px(ctx, sx - 40, sy + 16, 10, 6, '#0f172a'); // wheel L
    px(ctx, sx + 30, sy + 16, 10, 6, '#0f172a'); // wheel R
  }

  // FruitBeast Tripod Camera Rig when filming a trending event!
  if (char.isFruitBeast && char.cameraRigX != null && char.cameraRigY != null) {
    const cx = Math.round(char.cameraRigX);
    const cy = Math.round(char.cameraRigY);
    const camHeadY = cy - 42;
    ctx.save();
    // Tripod 3 legs
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, camHeadY + 6);
    ctx.lineTo(cx - 13, cy);
    ctx.moveTo(cx, camHeadY + 6);
    ctx.lineTo(cx + 13, cy);
    ctx.moveTo(cx, camHeadY + 6);
    ctx.lineTo(cx, cy - 2);
    ctx.stroke();
    // Tripod mount plate
    px(ctx, cx - 7, camHeadY + 2, 14, 5, '#334155');
    // Cinema camera body facing char.facing
    ctx.translate(cx, camHeadY - 4);
    ctx.scale(char.facing, 1);
    px(ctx, -11, -7, 20, 13, '#0f172a');
    px(ctx, -9, -5, 16, 9, '#1e293b');
    // Top handle + shotgun mic
    px(ctx, -7, -11, 12, 3, '#475569');
    px(ctx, 2, -14, 10, 3, '#64748b');
    // Big cinema lens + blue glass reflection
    px(ctx, 9, -5, 8, 9, '#334155');
    px(ctx, 14, -4, 3, 7, '#38bdf8');
    // Flip-out preview screen
    px(ctx, -15, -3, 4, 7, '#0284c7');
    // Blinking red REC light when filming
    const recBlink = char.fruitBeastStage === 'filming' && Math.floor(time * 4) % 2 === 0;
    if (char.fruitBeastStage === 'filming') {
      px(ctx, -8, -4, 4, 4, recBlink ? '#ef4444' : '#7f1d1d');
      ctx.scale(char.facing, 1);
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = recBlink ? '#ef4444' : '#fca5a5';
      ctx.fillText('● REC', 0, -18);
    }
    ctx.restore();
  }

  const legColorFront = blendHex(
    char.hasPants
      ? (char.pantsColor ?? '#1e3a8a')
      : char.isSwat
        ? '#09090b'
        : char.kind === 'police'
          ? '#1e293b'
          : char.kind === 'paramedic'
            ? '#dc2626'
            : char.kind === 'doctor'
              ? '#0f766e'
              : char.kind === 'guard'
                ? '#1e293b'
                : char.kind === 'cadet'
                  ? '#1e3a8a'
                  : char.kind === 'warden'
                    ? '#0f172a'
                    : char.kind === 'janitor'
                      ? '#0284c7'
                      : char.kind === 'builder'
                        ? '#1e293b'
                        : char.isPrisoner
                          ? '#ea580c'
                          : rawPal.base,
    '#0a0a0c',
    burnT
  );
  const legColorBack = blendHex(
    char.hasPants
      ? '#0f172a'
      : char.isSwat
        ? '#020617'
        : char.kind === 'police'
          ? '#0f172a'
          : char.kind === 'paramedic'
            ? '#991b1b'
            : char.kind === 'doctor'
              ? '#115e59'
              : char.kind === 'guard'
                ? '#0f172a'
                : char.kind === 'cadet'
                  ? '#0f172a'
                  : char.kind === 'warden'
                    ? '#020617'
                    : char.kind === 'janitor'
                      ? '#0369a1'
                      : char.kind === 'builder'
                        ? '#0f172a'
                        : char.isPrisoner
                          ? '#c2410c'
                          : rawPal.legBack,
    '#030305',
    burnT
  );

  // --- 1. LEGS FROM RAGDOLL HIP -> FOOTL / FOOTR (Articulated Image 7 Style + Per-Leg Stumps) ---
  const drawRagdollLeg = (
    foot: { x: number; y: number },
    color: string,
    rimColor: string,
    drawSpeckles: boolean
  ) => {
    const dx = foot.x - r.hip.x;
    const dy = foot.y - r.hip.y;
    const legAngle = Math.atan2(-dx, dy);
    const legLen = Math.max(6 * p, Math.hypot(dx, dy));
    const unitLen = legLen / p;

    ctx.save();
    ctx.translate(Math.round(r.hip.x), Math.round(r.hip.y));
    ctx.rotate(legAngle);
    ctx.scale(char.facing, 1);

    const shaftH = Math.max(4.5, unitLen - 2.0);
    // Crisp darker fruit-rind/fabric perimeter border matching Image 7 (no white gaps!)
    gridRect(ctx, -1.9, -0.2, 3.8, shaftH + 0.2, p, rimColor);
    gridRect(ctx, -1.35, 0.2, 2.7, shaftH - 0.3, p, color);

    if (char.hasPants) {
      gridRect(ctx, -1.8, 0, 3.6, 1.5, p, '#0f172a');
      gridRect(ctx, 0.5, 1.8, 0.7, Math.max(1.5, shaftH - 3.6), p, '#60a5fa');
      gridRect(ctx, -1.8, shaftH - 1.7, 3.6, 1.2, p, '#0f172a');
    } else if (char.isSwat) {
      gridRect(ctx, -1.9, shaftH * 0.42, 3.8, 2.2, p, '#27272a');
      gridRect(ctx, -1.4, shaftH * 0.46, 2.8, 1.3, p, '#3f3f46');
    } else if (
      drawSpeckles &&
      char.kind !== 'police' &&
      char.kind !== 'doctor' &&
      char.kind !== 'guard' &&
      char.kind !== 'cadet' &&
      char.kind !== 'warden' &&
      !char.isPrisoner
    ) {
      gridRect(ctx, -0.7, shaftH * 0.24, 0.85, 0.85, p, pal.speckleDark);
      gridRect(ctx, 0.35, shaftH * 0.58, 0.85, 0.85, p, pal.speckleDark);
      gridRect(ctx, -0.5, shaftH * 0.78, 0.8, 0.8, p, pal.speckleLight);
    }

    // L-shaped pixel foot with clean 1px border (Image 7)
    const darkBoot =
      char.hasPants ||
      char.isSwat ||
      char.kind === 'police' ||
      char.kind === 'doctor' ||
      char.kind === 'guard' ||
      char.kind === 'cadet' ||
      char.kind === 'warden' ||
      char.kind === 'janitor' ||
      char.kind === 'builder';
    gridRect(ctx, -1.9, shaftH - 0.4, 6.0, 2.6, p, darkBoot ? '#020617' : rimColor);
    gridRect(ctx, -1.35, shaftH + 0.05, 4.9, 1.65, p, darkBoot ? '#0f172a' : color);
    if (drawSpeckles && char.footStabbed) {
      gridRect(ctx, -1.2, shaftH - 1.3, 4.4, 2.3, p, bloodPal.primary);
      gridRect(ctx, -0.4, shaftH - 0.8, 2.2, 1.3, p, bloodPal.dark);
    }
    ctx.restore();
  };

  const drawLegStump = (offsetX: number) => {
    ctx.save();
    ctx.translate(Math.round(r.hip.x + offsetX * p), Math.round(r.hip.y));
    gridRect(ctx, -1.5, -0.4, 3.0, 2.6, p, pal.shade);
    gridRect(ctx, -1.1, 0.0, 2.2, 2.0, p, bloodPal.dark);
    gridRect(ctx, -0.8, 1.5, 1.6, 1.4, p, bloodPal.primary);
    ctx.restore();
  };

  if (char.legLDestroyed) {
    drawLegStump(-1.8);
  } else if (
    isWalking ||
    char.collapsed ||
    !char.alive ||
    char.grabbedPart !== null ||
    char.tasedTimer > 0 ||
    char.footStabbed
  ) {
    drawRagdollLeg(r.footL, legColorBack, pal.legBack, false);
  }

  if (char.legRDestroyed) {
    drawLegStump(1.8);
  } else {
    drawRagdollLeg(r.footR, legColorFront, pal.shade, true);
  }

  // --- 2. TORSO FROM RAGDOLL TORSOTOP -> HIP (Image 7 Connected Bordered Silhouette, NO white gaps!) ---
  const torsoDx = r.hip.x - r.torsoTop.x;
  const torsoDy = r.hip.y - r.torsoTop.y;
  const torsoAngle = Math.atan2(-torsoDx, torsoDy);
  const torsoBaseColor =
    char.isSwat
      ? '#18181b'
      : char.kind === 'police'
        ? '#1e3a8a'
        : char.kind === 'cadet'
          ? '#1e3a8a'
          : char.kind === 'paramedic' || char.kind === 'doctor'
            ? '#f8fafc'
            : char.kind === 'warden'
              ? '#334155'
              : char.kind === 'janitor'
                ? '#0284c7'
                : char.kind === 'builder'
                  ? '#ea580c'
                  : char.isPrisoner
                    ? '#ea580c'
                    : pal.base;

  const torsoRimColor =
    char.isSwat
      ? '#09090b'
      : char.kind === 'police'
        ? '#172554'
        : char.kind === 'cadet'
          ? '#172554'
          : char.kind === 'paramedic' || char.kind === 'doctor'
            ? '#cbd5e1'
            : char.kind === 'warden'
              ? '#1e293b'
              : char.kind === 'janitor'
                ? '#0369a1'
                : char.kind === 'builder'
                  ? '#9a3412'
                  : char.isPrisoner
                    ? '#c2410c'
                    : pal.shade;

  ctx.save();
  ctx.translate(Math.round(r.torsoTop.x), Math.round(r.torsoTop.y));
  ctx.rotate(torsoAngle);
  ctx.scale(char.facing, 1);

  // Outer darker fruit/cloth outline shell (seamless, zero white divider gap)
  gridRect(ctx, -4.3, -2.8, 8.6, 1.2, p, torsoRimColor);
  gridRect(ctx, -5.4, -1.8, 10.8, 14.2, p, torsoRimColor);
  gridRect(ctx, -4.3, 12.2, 8.6, 1.4, p, torsoRimColor);
  // Inner rich fill
  gridRect(ctx, -3.6, -2.1, 7.2, 1.1, p, torsoBaseColor);
  gridRect(ctx, -4.5, -1.1, 9.0, 12.8, p, torsoBaseColor);
  gridRect(ctx, -3.6, 11.5, 7.2, 1.2, p, torsoBaseColor);

  if (char.isSwat) {
    // Heavy Ballistic Tactical Kevlar Vest (completely distinct from regular police!)
    gridRect(ctx, -5.4, -1.8, 10.8, 11.4, p, '#09090b'); // thick armored vest shell
    gridRect(ctx, -4.6, -2.6, 2.2, 1.4, p, '#27272a'); // shoulder strap L
    gridRect(ctx, 2.4, -2.6, 2.2, 1.4, p, '#27272a'); // shoulder strap R
    gridRect(ctx, -4.4, 0.2, 8.8, 7.6, p, '#18181b'); // ceramic ballistic chest plate
    gridRect(ctx, -3.6, 1.4, 7.2, 1.5, p, '#f8fafc'); // crisp white SWAT chest stripe
    gridRect(ctx, -2.8, 1.8, 5.6, 0.7, p, '#09090b'); // stencil cut
    gridRect(ctx, -4.6, 5.2, 3.8, 2.4, p, '#27272a'); // tactical mag pouch L
    gridRect(ctx, 0.8, 5.2, 3.8, 2.4, p, '#27272a'); // tactical mag pouch R
    gridRect(ctx, -5.2, 8.6, 10.4, 2.1, p, '#020617'); // tactical utility belt
    gridRect(ctx, 0.2, 8.9, 2.4, 1.4, p, '#64748b'); // matte gunmetal buckle
  } else if (char.kind === 'police') {
    gridRect(ctx, -5.0, 8.8, 10.0, 1.8, p, '#0f172a');
    gridRect(ctx, 0.5, 9.0, 2.2, 1.4, p, '#facc15');
    gridRect(ctx, 1.5, 0.8, 1.8, 1.8, p, '#fbbf24');
  } else if (char.kind === 'cadet') {
    // Dark blue uniform underneath + high-vis yellow & blue construction-style safety vest
    gridRect(ctx, -5.2, -1.6, 10.4, 10.6, p, '#1d4ed8'); // blue vest backing
    gridRect(ctx, -4.8, -2.5, 2.3, 1.8, p, '#facc15'); // yellow vest shoulder strap L
    gridRect(ctx, 2.5, -2.5, 2.3, 1.8, p, '#facc15'); // yellow vest shoulder strap R
    gridRect(ctx, -4.8, -0.8, 4.1, 9.2, p, '#facc15'); // yellow construction vest panel L
    gridRect(ctx, 0.7, -0.8, 4.1, 9.2, p, '#facc15'); // yellow construction vest panel R
    gridRect(ctx, -5.2, -0.8, 0.9, 9.2, p, '#1e3a8a'); // dark blue vest side trim L
    gridRect(ctx, 4.3, -0.8, 0.9, 9.2, p, '#1e3a8a'); // dark blue vest side trim R
    gridRect(ctx, -0.7, -1.4, 1.4, 9.8, p, '#1e40af'); // blue center vest zipper strip
    gridRect(ctx, -4.9, 2.4, 9.8, 1.2, p, '#fef08a'); // upper reflective high-vis band
    gridRect(ctx, -4.9, 5.8, 9.8, 1.2, p, '#fef08a'); // lower reflective high-vis band
    gridRect(ctx, -0.7, 2.4, 1.4, 1.2, p, '#1e40af');
    gridRect(ctx, -0.7, 5.8, 1.4, 1.2, p, '#1e40af');
    gridRect(ctx, 1.4, 0.3, 2.0, 1.5, p, '#1e3a8a'); // cadet chest badge patch
    gridRect(ctx, 1.7, 0.6, 1.4, 0.9, p, '#fde047');
    gridRect(ctx, -5.2, 8.8, 10.4, 1.8, p, '#0f172a'); // trainee utility belt
    gridRect(ctx, 0.5, 9.0, 2.1, 1.4, p, '#e2e8f0'); // silver buckle
  } else if (char.kind === 'warden') {
    // Prison Warden (Bekçi / Sahip): Dark commander coat, gold epaulets, star badge, brass key ring
    gridRect(ctx, -5.0, -1.6, 2.2, 1.5, p, '#facc15'); // left gold shoulder epaulet
    gridRect(ctx, 2.8, -1.6, 2.2, 1.5, p, '#facc15'); // right gold shoulder epaulet
    gridRect(ctx, -0.3, -1.5, 0.7, 13.5, p, '#1e293b'); // center coat seam
    gridRect(ctx, 1.5, 1.0, 2.1, 2.1, p, '#facc15'); // golden commander star badge
    gridRect(ctx, -5.0, 8.6, 10.0, 1.9, p, '#0f172a'); // commander belt
    gridRect(ctx, 0.4, 8.8, 2.2, 1.5, p, '#facc15'); // gold belt buckle
    gridRect(ctx, -3.5, 9.6, 1.6, 2.2, p, '#eab308'); // brass cell key ring
  } else if (char.kind === 'paramedic') {
    // High-vis red medical stripe & cross on white paramedic uniform
    gridRect(ctx, -5.0, 8.2, 10.0, 2.0, p, '#dc2626');
    gridRect(ctx, 0.8, 1.8, 1.2, 3.6, p, '#ef4444');
    gridRect(ctx, -0.4, 3.0, 3.6, 1.2, p, '#ef4444');
  } else if (char.kind === 'doctor') {
    // Crisp Hospital Doctor White Lab Coat + Teal Scrub Shirt + Stethoscope + ID Badge!
    gridRect(ctx, -1.0, -2.0, 3.2, 4.6, p, '#0d9488'); // scrub collar
    gridRect(ctx, 0.4, -2.0, 0.6, 14.0, p, '#cbd5e1'); // coat lapel seam
    gridRect(ctx, -3.2, -2.0, 1.1, 6.2, p, '#0f172a'); // stethoscope strap left
    gridRect(ctx, 2.4, -2.0, 1.1, 5.5, p, '#0f172a'); // stethoscope strap right
    gridRect(ctx, -2.2, 3.8, 4.8, 1.0, p, '#334155'); // stethoscope chest loop
    gridRect(ctx, 0.4, 4.8, 2.2, 2.2, p, '#38bdf8'); // metallic stethoscope chestpiece
    gridRect(ctx, -3.8, 6.4, 2.8, 2.8, p, '#e2e8f0'); // coat pocket
    gridRect(ctx, -3.3, 5.4, 0.6, 1.4, p, '#0284c7'); // pocket pen
    gridRect(ctx, 1.8, 1.4, 2.2, 1.6, p, '#ef4444'); // doctor red badge
  } else if (char.kind === 'janitor') {
    // Janitor blue-teal custodial coveralls with yellow safety stripe & pocket sponge
    gridRect(ctx, -4.8, 3.2, 9.6, 1.3, p, '#facc15');
    gridRect(ctx, -4.8, 4.5, 9.6, 0.7, p, '#eab308');
    gridRect(ctx, 1.0, 0.4, 2.8, 2.0, p, '#f8fafc');
    gridRect(ctx, 1.4, 1.0, 1.8, 0.7, p, '#0284c7');
    gridRect(ctx, -3.5, 6.8, 6.8, 3.4, p, '#0369a1');
    gridRect(ctx, -2.6, 5.8, 2.2, 1.5, p, '#fde047'); // yellow cleaning sponge sticking out
  } else if (char.kind === 'builder') {
    // Illegal Builder high-vis orange/yellow construction safety vest & heavy tool belt
    gridRect(ctx, -5.0, -1.6, 10.0, 10.6, p, '#f97316'); // bright safety vest
    gridRect(ctx, -4.6, -2.5, 2.2, 1.6, p, '#ea580c'); // shoulder strap L
    gridRect(ctx, 2.4, -2.5, 2.2, 1.6, p, '#ea580c'); // shoulder strap R
    gridRect(ctx, -4.8, 1.6, 9.6, 1.3, p, '#fef08a'); // upper reflective high-vis strip
    gridRect(ctx, -4.8, 5.2, 9.6, 1.3, p, '#fef08a'); // lower reflective high-vis strip
    gridRect(ctx, -0.7, -1.4, 1.4, 10.2, p, '#334155'); // center work shirt seam
    gridRect(ctx, -5.2, 8.6, 10.4, 2.0, p, '#451a03'); // leather tool belt
    gridRect(ctx, 0.3, 8.8, 2.2, 1.5, p, '#94a3b8'); // steel buckle
    gridRect(ctx, -3.6, 9.2, 1.4, 2.4, p, '#64748b'); // belt pliers/tools
  } else if (char.isPrisoner) {
    // Bright orange prisoner jumpsuit with dark collar, horizontal prison stripes, and chest ID patch
    gridRect(ctx, -3.2, -2.4, 6.4, 1.3, p, '#9a3412'); // collar
    gridRect(ctx, -5.0, 3.6, 10.0, 1.0, p, '#1e293b'); // chest stripe
    gridRect(ctx, -5.0, 8.8, 10.0, 1.0, p, '#1e293b'); // waist stripe
    gridRect(ctx, 0.8, 0.6, 3.0, 2.0, p, '#fef3c7'); // inmate ID patch
    gridRect(ctx, 1.2, 1.2, 2.2, 0.7, p, '#0f172a');
  } else {
    gridRect(ctx, -2.5, 0.2, 0.9, 0.9, p, pal.speckleDark);
    gridRect(ctx, 1.2, 2.0, 1.0, 1.0, p, pal.speckleLight);
    gridRect(ctx, -3.2, 6.0, 1.0, 1.0, p, pal.speckleLight);
    gridRect(ctx, 2.2, 7.6, 0.9, 0.9, p, pal.speckleDark);
    gridRect(ctx, -0.6, 10.8, 1.0, 1.0, p, pal.speckleLight);
    gridRect(ctx, -1.5, 4.1, 0.9, 0.9, p, pal.speckleDark);
  }

  // Green grocery store apron & name tag badge for Store Cashier
  if (char.kind === 'cashier') {
    gridRect(ctx, -4.4, 2.0, 8.8, 10.6, p, '#059669');
    gridRect(ctx, -4.4, 2.0, 1.4, 10.6, p, '#047857');
    gridRect(ctx, -2.4, -0.8, 1.2, 2.8, p, '#047857'); // apron neck strap
    gridRect(ctx, 1.2, -0.8, 1.2, 2.8, p, '#047857');
    gridRect(ctx, -5.0, 2.2, 10.0, 1.0, p, '#f8fafc'); // crisp waist tie
    gridRect(ctx, 0.6, 4.2, 2.8, 1.5, p, '#fef08a'); // cashier name badge
    gridRect(ctx, -3.2, 7.2, 6.4, 3.2, p, '#047857'); // apron front pocket
  } else if (char.kind === 'guard') {
    // Prison Guard Green Apron (yeşil önlüklü gardiyan) over dark patrol trousers
    gridRect(ctx, -4.6, 1.5, 9.2, 11.2, p, '#16a34a');
    gridRect(ctx, -4.6, 1.5, 1.5, 11.2, p, '#15803d');
    gridRect(ctx, -2.6, -1.3, 1.3, 3.0, p, '#15803d'); // apron neck strap L
    gridRect(ctx, 1.3, -1.3, 1.3, 3.0, p, '#15803d'); // apron neck strap R
    gridRect(ctx, -5.0, 2.0, 10.0, 1.1, p, '#f8fafc'); // crisp white apron waist strap
    gridRect(ctx, 0.8, 4.0, 2.6, 1.8, p, '#e2e8f0'); // silver guard badge on green apron
    gridRect(ctx, -3.4, 7.2, 6.8, 3.2, p, '#14532d'); // utility pouch pocket on apron
  }

  // Fever, Cold Frost, or Cyanotic Purple Suffocation tint (skipped for lung-stab hypoxia: "ama morarmasın")
  if (char.airway < 95 && !char.noPurpleHypoxia) {
    const purpleAlpha = Math.min(0.62, ((100 - char.airway) / 100) * 0.62);
    ctx.fillStyle = `rgba(109, 40, 217, ${purpleAlpha})`;
    ctx.fillRect(Math.round(-5 * p), Math.round(-2.5 * p), Math.round(10 * p), Math.round(15.5 * p));
  } else if (char.temperature > 37.5) {
    ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.45, (char.temperature - 37.5) * 0.12)})`;
    ctx.fillRect(Math.round(-5 * p), Math.round(-2.5 * p), Math.round(10 * p), Math.round(15.5 * p));
  } else if (!char.hasJacket && char.temperature < 34.5) {
    ctx.fillStyle = `rgba(125, 211, 252, ${Math.min(0.55, (34.5 - char.temperature) * 0.11)})`;
    ctx.fillRect(Math.round(-5 * p), Math.round(-2.5 * p), Math.round(10 * p), Math.round(15.5 * p));
  }

  // Casual T-Shirt or FruitBeast Signature Hoodie on torso
  if (char.isFruitBeast && !char.hasJacket) {
    gridRect(ctx, -5.4, -2.0, 10.8, 11.4, p, '#0284c7'); // electric cyan Beast hoodie
    gridRect(ctx, -5.4, -2.0, 1.4, 11.4, p, '#0369a1');
    gridRect(ctx, -3.2, -3.0, 6.4, 1.5, p, '#0ea5e9'); // hoodie collar
    gridRect(ctx, -1.6, 1.0, 3.2, 3.2, p, '#facc15'); // yellow Beast emblem
    gridRect(ctx, -0.8, 1.7, 1.6, 1.8, p, '#38bdf8');
    gridRect(ctx, -5.4, 8.2, 10.8, 1.2, p, '#0f172a');
  } else if (char.hasTShirt && !char.hasJacket) {
    const tc = char.tshirtColor ?? '#38bdf8';
    gridRect(ctx, -5.2, -1.8, 10.4, 10.8, p, tc);
    gridRect(ctx, -5.2, -1.8, 1.3, 10.8, p, 'rgba(15, 23, 42, 0.22)');
    gridRect(ctx, -2.6, -2.6, 5.2, 1.4, p, '#0f172a'); // crew neck collar rim
    gridRect(ctx, -2.0, -2.3, 4.0, 0.9, p, tc);
    gridRect(ctx, -5.2, 2.5, 10.4, 1.6, p, '#f8fafc'); // sporty chest stripe
    gridRect(ctx, -1.4, 1.2, 2.8, 1.0, p, '#fef08a'); // chest logo pixel
    gridRect(ctx, -5.2, 8.1, 10.4, 0.9, p, 'rgba(15, 23, 42, 0.28)'); // bottom tee hem
  }

  // Pants waistband & belt across hip when wearing pants
  if (char.hasPants && !char.hasJacket) {
    const pc = char.pantsColor ?? '#1e3a8a';
    gridRect(ctx, -4.8, 9.4, 9.6, 3.6, p, pc);
    gridRect(ctx, -4.8, 9.3, 9.6, 1.1, p, '#0f172a'); // belt
    gridRect(ctx, 0.5, 9.3, 1.8, 1.1, p, '#cbd5e1'); // silver belt buckle
  }

  // Warm Insulated Winter Jacket (Sıcak Ceket) protecting from freezing!
  if (char.hasJacket) {
    const jacketPalettes = [
      { shell: '#ea580c', shade: '#c2410c', trim: '#fb923c' }, // warm amber-orange parka
      { shell: '#0284c7', shade: '#0369a1', trim: '#38bdf8' }, // winter cobalt parka
      { shell: '#be123c', shade: '#9f1239', trim: '#fb7185' }, // crimson winter coat
      { shell: '#059669', shade: '#047857', trim: '#34d399' }, // evergreen parka
    ];
    const jp = jacketPalettes[char.id % jacketPalettes.length];
    // Puffy quilted jacket body
    gridRect(ctx, -5.6, -1.6, 11.2, 13.4, p, jp.shell);
    gridRect(ctx, -5.6, -1.0, 1.5, 12.2, p, jp.shade);
    // Horizontal puffer ribs
    gridRect(ctx, -5.4, 2.2, 10.8, 0.7, p, jp.shade);
    gridRect(ctx, -5.4, 6.0, 10.8, 0.7, p, jp.shade);
    gridRect(ctx, -5.4, 9.6, 10.8, 0.7, p, jp.shade);
    // Cozy cream fur collar at neck
    gridRect(ctx, -5.2, -3.0, 10.4, 2.0, p, '#f8fafc');
    gridRect(ctx, -4.6, -2.7, 9.2, 1.0, p, '#e2e8f0');
    // Front zipper & warm trim
    gridRect(ctx, 1.6, -1.0, 1.0, 12.6, p, jp.trim);
    gridRect(ctx, 1.9, -1.0, 0.4, 12.6, p, '#f8fafc');
  } else if (char.hasMilitaryVest && !char.isSwat) {
    // Olive Tactical Military Vest (Askeri Yelek) on shotgun/buffed characters
    gridRect(ctx, -5.3, -1.6, 10.6, 10.8, p, '#365314'); // olive armor base
    gridRect(ctx, -5.3, -1.6, 1.4, 10.8, p, '#1a2e05'); // side shade
    gridRect(ctx, -4.4, -2.5, 2.0, 1.3, p, '#4d7c0f'); // shoulder strap L
    gridRect(ctx, 2.4, -2.5, 2.0, 1.3, p, '#4d7c0f'); // shoulder strap R
    gridRect(ctx, -4.1, 0.2, 8.2, 6.8, p, '#4d7c0f'); // front ballistic plate
    gridRect(ctx, -3.4, 1.4, 6.8, 1.4, p, '#65a30d'); // webbing molle strap
    gridRect(ctx, -4.4, 4.8, 3.6, 2.5, p, '#1e293b'); // dark ammo pouch L
    gridRect(ctx, 0.8, 4.8, 3.6, 2.5, p, '#1e293b'); // dark ammo pouch R
    gridRect(ctx, -5.1, 8.6, 10.2, 1.9, p, '#1e293b'); // tactical belt
    gridRect(ctx, 0.2, 8.9, 2.2, 1.3, p, '#a3a3a3'); // steel belt buckle
  }

  // Charred black skin & soot darkening overlay on torso
  if (burnT > 0.02) {
    ctx.fillStyle = `rgba(8, 8, 10, ${(burnT * 0.92).toFixed(2)})`;
    ctx.fillRect(Math.round(-5.4 * p), Math.round(-2.6 * p), Math.round(10.8 * p), Math.round(15.6 * p));
  }

  // Torso greening decay over 30s after death
  if (!char.alive && (char.corpseDecayTimer ?? 0) > 0) {
    const decay = Math.min(1, char.corpseDecayTimer! / 30.0);
    ctx.fillStyle = `rgba(34, 197, 94, ${(decay * 0.60).toFixed(2)})`;
    ctx.fillRect(Math.round(-5.2 * p), Math.round(-2.4 * p), Math.round(10.4 * p), Math.round(15.2 * p));
    const mossColors = ['#15803d', '#84cc16', '#14532d', '#4d7c0f'];
    const seed = char.id * 29;
    for (let i = 0; i < Math.floor(decay * 10); i++) {
      const mx = ((seed + i * 31) % 9) - 4.5;
      const my = -1 + ((seed + i * 47) % 12);
      gridRect(ctx, mx, my, 1.3, 1.3, p, mossColors[i % mossColors.length]);
    }
  }

  // Fruit-specific juice / blood stains on torso
  if (char.bleedingTimer > 0 || char.bloodLevel > 0.05) {
    const intensity = Math.max(char.bleedingTimer > 0 ? 0.7 : 0, char.bloodLevel);
    gridRect(ctx, 0.4, 3.3, 2.6, 4.6, p, bloodPal.dark);
    gridRect(ctx, 1.0, 6.1, 1.6, 4.4, p, bloodPal.primary);
    if (intensity > 0.35) {
      gridRect(ctx, -3.4, 1.0, 2.4, 3.0, p, bloodPal.primary);
      gridRect(ctx, -2.6, 8.2, 2.2, 3.2, p, bloodPal.dark);
    }
    if (intensity > 0.65) {
      gridRect(ctx, -1.0, -1.2, 3.2, 2.4, p, bloodPal.light);
      gridRect(ctx, 2.0, 9.4, 1.8, 3.0, p, bloodPal.primary);
    }
  }

  // Acid syringe tissue dissolution erosion on torso
  if (char.acidDissolve > 0.02) {
    const d = char.acidDissolve;
    const bubble = Math.floor(time * 8) % 2 === 0;
    gridRect(ctx, -2.2, 2.2, 4.2, 4.6, p, '#0f172a');
    gridRect(ctx, -1.6, 2.8, 3.0, 3.4, p, '#365314');
    gridRect(ctx, -2.6, 1.8, 1.1, 1.1, p, bubble ? '#a3e635' : '#84cc16');
    gridRect(ctx, 1.4, 5.6, 1.1, 1.1, p, bubble ? '#84cc16' : '#bef264');
    if (d > 0.35) {
      gridRect(ctx, -4.8, 4.5, 3.4, 5.0, p, '#0f172a');
      gridRect(ctx, 1.2, -1.0, 3.4, 3.6, p, '#1a2e05');
      gridRect(ctx, -3.8, 8.6, 1.4, 1.2, p, '#84cc16');
    }
    if (d > 0.68) {
      gridRect(ctx, -3.5, -2.0, 7.2, 13.0, p, 'rgba(15, 23, 42, 0.72)');
      gridRect(ctx, -1.2, 0.0, 2.4, 10.5, p, '#4d7c0f');
    }
  }

  // Explosive blast crater / torn torso when RPG blows torso apart
  if (char.torsoDestroyed) {
    gridRect(ctx, -3.8, 0.8, 7.6, 8.2, p, '#0f172a');
    gridRect(ctx, -3.1, 1.4, 6.2, 7.0, p, bloodPal.dark);
    gridRect(ctx, -2.2, 2.2, 4.4, 5.2, p, bloodPal.primary);
    gridRect(ctx, -4.4, 2.0, 1.4, 4.2, p, '#7f1d1d');
    gridRect(ctx, 2.8, 3.0, 1.4, 3.8, p, '#7f1d1d');
    gridRect(ctx, -1.5, 1.8, 3.0, 0.9, p, '#e2e8f0');
    gridRect(ctx, -1.2, 4.2, 2.4, 0.9, p, '#cbd5e1');
  }
  ctx.restore();

  // --- 3. HEAD FROM RAGDOLL HEAD -> TORSOTOP ---
  const neckDx = r.torsoTop.x - r.head.x;
  const neckDy = r.torsoTop.y - r.head.y;
  const headAngle = Math.atan2(-neckDx, neckDy);

  ctx.save();
  ctx.translate(Math.round(r.head.x), Math.round(r.head.y));
  ctx.rotate(headAngle);
  ctx.scale(char.facing, 1);

  // Offset head bottom around +4.5*p so 1px neck gap appears cleanly above torsoTop
  const hy = 4.5;

  if (char.headDestroyed) {
    // Stylized fruit pulp & juice splash at neck stump matching each fruit's own juice/rind
    gridRect(ctx, -3.2, hy - 1.4, 6.4, 2.0, p, pal.shade);
    gridRect(ctx, -2.5, hy - 2.3, 1.8, 1.3, p, bloodPal.dark);
    gridRect(ctx, -0.5, hy - 2.6, 2.2, 1.7, p, bloodPal.primary);
    gridRect(ctx, 1.3, hy - 2.0, 1.4, 1.2, p, pal.speckleLight);
    gridRect(ctx, -1.1, hy - 1.6, 1.5, 1.0, p, bloodPal.light);
    gridRect(ctx, -2.2, hy + 0.3, 1.0, 1.4, p, bloodPal.primary);
    gridRect(ctx, 1.1, hy + 0.4, 1.1, 1.5, p, bloodPal.dark);
    ctx.restore();
  } else {

  if (visualFruit === 'strawberry') {
    // Image 7 Strawberry silhouette with crisp dark crimson rind border + wide triangular base + upper-right leaf crown
    gridRect(ctx, -5.8, hy - 10.3, 6.4, 1.2, p, pal.shade);
    gridRect(ctx, -7.4, hy - 9.2, 9.6, 1.7, p, pal.shade);
    gridRect(ctx, -8.8, hy - 7.6, 11.9, 2.0, p, pal.shade);
    gridRect(ctx, -9.4, hy - 5.6, 13.7, 2.8, p, pal.shade);
    gridRect(ctx, -9.3, hy - 2.8, 14.3, 2.2, p, pal.shade);
    gridRect(ctx, -6.8, hy - 0.8, 11.0, 1.2, p, pal.shade);

    gridRect(ctx, -5.0, hy - 9.5, 5.0, 1.0, p, pal.base);
    gridRect(ctx, -6.5, hy - 8.5, 8.0, 1.5, p, pal.base);
    gridRect(ctx, -8.0, hy - 7.0, 10.5, 1.8, p, pal.base);
    gridRect(ctx, -8.5, hy - 5.2, 12.2, 2.6, p, pal.base);
    gridRect(ctx, -8.5, hy - 2.6, 13.0, 2.0, p, pal.base);
    gridRect(ctx, -6.0, hy - 0.6, 9.5, 0.9, p, pal.base);

    gridRect(ctx, -6.2, hy - 5.8, 0.9, 0.9, p, pal.speckleLight);
    gridRect(ctx, -2.2, hy - 7.4, 1.0, 1.0, p, pal.speckleLight);
    gridRect(ctx, -4.5, hy - 3.2, 0.9, 0.9, p, pal.speckleDark);
    gridRect(ctx, -0.5, hy - 4.5, 0.9, 0.9, p, pal.speckleDark);
    gridRect(ctx, -6.8, hy - 1.8, 0.9, 0.9, p, pal.speckleLight);

    // Green leafy stem (hidden under cap if paramedic, police, guard, or warden)
    if (
      char.kind !== 'paramedic' &&
      char.kind !== 'police' &&
      char.kind !== 'guard' &&
      char.kind !== 'warden'
    ) {
      gridRect(ctx, 1.5, hy - 8.8, 2.2, 3.6, p, '#4d7c0f');
      gridRect(ctx, 3.2, hy - 10.8, 1.4, 4.5, p, '#4d7c0f');
      gridRect(ctx, 3.8, hy - 7.8, 3.2, 1.2, p, '#65a30d');
      gridRect(ctx, 4.2, hy - 5.8, 4.4, 1.3, p, '#65a30d');
      gridRect(ctx, 3.0, hy - 5.2, 2.4, 1.6, p, '#4d7c0f');
    }
  } else if (visualFruit === 'coconut') {
    // Image 7 Coconut silhouette with dark brown border + tall oval shell + pores
    gridRect(ctx, -6.3, hy - 9.8, 10.1, 1.4, p, pal.shade);
    gridRect(ctx, -7.8, hy - 8.4, 12.6, 6.8, p, pal.shade);
    gridRect(ctx, -6.8, hy - 1.8, 11.0, 2.0, p, pal.shade);

    gridRect(ctx, -5.5, hy - 9.0, 8.5, 1.2, p, pal.base);
    gridRect(ctx, -7.0, hy - 7.8, 11.0, 6.2, p, pal.base);
    gridRect(ctx, -6.0, hy - 1.6, 9.5, 1.6, p, pal.base);
    gridRect(ctx, -5.5, hy - 8.0, 4.5, 1.0, p, '#fef3c7');
    gridRect(ctx, -5.0, hy - 6.0, 1.0, 1.0, p, pal.speckleDark);
    gridRect(ctx, -3.0, hy - 6.2, 1.0, 1.0, p, pal.speckleDark);
    gridRect(ctx, -4.0, hy - 4.2, 1.0, 1.0, p, pal.speckleDark);
  } else if (visualFruit === 'lemon') {
    // Image 7 Lemon silhouette with golden border + side citrus nubs
    gridRect(ctx, -5.8, hy - 9.9, 9.1, 1.4, p, pal.shade);
    gridRect(ctx, -8.2, hy - 8.6, 13.4, 7.0, p, pal.shade);
    gridRect(ctx, -9.2, hy - 6.4, 1.2, 3.0, p, pal.shade); // left lemon tip
    gridRect(ctx, 4.4, hy - 6.4, 1.2, 3.0, p, pal.shade); // right lemon tip
    gridRect(ctx, -6.3, hy - 1.8, 10.8, 2.0, p, pal.shade);

    gridRect(ctx, -5.0, hy - 9.2, 7.5, 1.2, p, pal.base);
    gridRect(ctx, -7.4, hy - 8.0, 11.8, 6.4, p, pal.base);
    gridRect(ctx, -8.5, hy - 5.9, 1.2, 2.0, p, pal.base);
    gridRect(ctx, 3.9, hy - 5.9, 1.2, 2.0, p, pal.base);
    gridRect(ctx, -5.5, hy - 1.6, 9.2, 1.6, p, pal.base);
    gridRect(ctx, -4.5, hy - 8.0, 4.5, 1.1, p, pal.highlight);
    gridRect(ctx, -5.5, hy - 3.5, 1.0, 1.0, p, pal.speckleDark);
    if (
      char.kind !== 'paramedic' &&
      char.kind !== 'cashier' &&
      char.kind !== 'police' &&
      char.kind !== 'guard' &&
      char.kind !== 'warden'
    ) {
      gridRect(ctx, 1.2, hy - 9.8, 1.6, 1.5, p, '#65a30d');
      gridRect(ctx, 2.5, hy - 10.5, 2.8, 1.3, p, '#22c55e');
    }
  } else if (visualFruit === 'orange') {
    // Round juicy orange with crisp dark orange border + pores & green leaf
    gridRect(ctx, -6.0, hy - 10.3, 10.0, 1.4, p, pal.shade);
    gridRect(ctx, -8.1, hy - 9.0, 13.6, 7.2, p, pal.shade);
    gridRect(ctx, -6.5, hy - 2.0, 11.0, 2.0, p, pal.shade);

    gridRect(ctx, -5.2, hy - 9.6, 8.4, 1.2, p, pal.base);
    gridRect(ctx, -7.4, hy - 8.4, 12.2, 6.6, p, pal.base);
    gridRect(ctx, -5.8, hy - 1.8, 9.6, 1.7, p, pal.base);
    gridRect(ctx, -4.8, hy - 8.2, 4.6, 1.2, p, pal.highlight);
    gridRect(ctx, -5.8, hy - 5.2, 0.9, 0.9, p, pal.speckleDark);
    gridRect(ctx, -3.4, hy - 2.9, 0.9, 0.9, p, pal.speckleDark);
    gridRect(ctx, -1.0, hy - 6.6, 0.9, 0.9, p, pal.speckleDark);
    if (
      char.kind !== 'paramedic' &&
      char.kind !== 'cashier' &&
      char.kind !== 'police' &&
      char.kind !== 'guard' &&
      char.kind !== 'warden'
    ) {
      gridRect(ctx, -1.2, hy - 10.8, 1.3, 1.5, p, '#65a30d');
      gridRect(ctx, 0.0, hy - 11.4, 3.6, 1.5, p, '#16a34a');
      gridRect(ctx, 0.8, hy - 10.8, 2.0, 0.7, p, '#4ade80');
    }
  }

  // Uniform Caps & Headgear Overlays (SWAT Balaclava + Helmet / Pompom Hat / Police / Guard / Cadet / Warden / Paramedic / Doctor / Cashier)
  if (char.isSwat) {
    // Big black tactical balaclava covering entire head + neck, leaving clear face cutout for Image 1 SWAT face
    gridRect(ctx, -8.8, hy - 10.2, 14.0, 10.8, p, '#09090b');
    gridRect(ctx, -8.2, hy - 9.6, 12.8, 9.6, p, '#020617');
    // Balaclava face window revealing fruit skin around SWAT eye & grim mouth
    gridRect(ctx, -1.6, hy - 7.0, 5.8, 5.8, p, pal.base);
    // Heavy black tactical ballistic SWAT helmet + goggles/visor + chin strap
    gridRect(ctx, -9.2, hy - 13.0, 14.8, 3.8, p, '#18181b');
    gridRect(ctx, -7.8, hy - 14.2, 11.8, 1.5, p, '#27272a');
    gridRect(ctx, -9.0, hy - 9.6, 14.8, 1.0, p, '#3f3f46'); // helmet brim
    gridRect(ctx, -0.4, hy - 11.4, 5.2, 2.0, p, '#0f172a'); // tactical goggles frame
    gridRect(ctx, 0.2, hy - 11.0, 4.2, 1.2, p, '#38bdf8'); // tactical visor lens
    gridRect(ctx, -6.5, hy - 11.8, 4.4, 1.0, p, '#f8fafc'); // white SWAT helmet badge
  } else if (char.hasHelmet) {
    // Olive Military Combat Helmet (Kask) leaving fruit eyes & face clearly visible
    gridRect(ctx, -8.4, hy - 12.8, 13.6, 3.6, p, '#365314'); // helmet shell
    gridRect(ctx, -7.2, hy - 14.0, 11.2, 1.5, p, '#4d7c0f'); // crown highlight
    gridRect(ctx, -8.6, hy - 9.4, 14.4, 1.2, p, '#1a2e05'); // reinforced helmet brim
    gridRect(ctx, -6.2, hy - 11.5, 3.2, 1.3, p, '#65a30d'); // camo patch L
    gridRect(ctx, 0.4, hy - 11.8, 2.8, 1.2, p, '#65a30d'); // camo patch R
    gridRect(ctx, -3.6, hy - 8.2, 1.1, 7.2, p, '#1e293b'); // chin strap
    gridRect(ctx, -3.8, hy - 1.2, 1.6, 1.2, p, '#475569'); // strap buckle
  } else if (char.hasPompomHat) {
    gridRect(ctx, -6.2, hy - 11.6, 10.4, 3.2, p, '#ef4444');
    gridRect(ctx, -5.6, hy - 10.2, 9.2, 1.0, p, '#f8fafc');
    gridRect(ctx, -6.8, hy - 8.8, 11.6, 1.6, p, '#f8fafc');
    gridRect(ctx, -1.4, hy - 14.6, 3.2, 3.2, p, '#fef08a');
  } else if (char.kind === 'police') {
    // Classic navy police peaked cap & gold badge on top of fruit head
    gridRect(ctx, -6.0, hy - 11.2, 10.0, 2.5, p, '#1e3a8a');
    gridRect(ctx, -6.6, hy - 9.1, 11.4, 1.6, p, '#172554');
    gridRect(ctx, 1.5, hy - 8.1, 4.6, 1.0, p, '#020617');
    gridRect(ctx, 1.0, hy - 10.5, 1.8, 1.4, p, '#facc15');
  } else if (char.kind === 'guard') {
    // Green-aproned Prison Guard cap with dark visor & silver emblem
    gridRect(ctx, -5.8, hy - 11.2, 9.6, 2.4, p, '#15803d');
    gridRect(ctx, -6.4, hy - 9.1, 11.0, 1.5, p, '#14532d');
    gridRect(ctx, 1.5, hy - 8.1, 4.6, 1.0, p, '#0f172a');
    gridRect(ctx, 0.8, hy - 10.5, 1.8, 1.3, p, '#e2e8f0');
  } else if (char.kind === 'warden') {
    // Prison Warden (Bekçi / Sahip) peaked commander cap with gold band & crest
    gridRect(ctx, -6.2, hy - 11.6, 10.4, 2.6, p, '#1e293b');
    gridRect(ctx, -6.8, hy - 9.3, 11.8, 1.6, p, '#0f172a');
    gridRect(ctx, -6.4, hy - 9.1, 10.8, 0.6, p, '#facc15'); // gold cap band
    gridRect(ctx, 1.6, hy - 8.1, 4.8, 1.0, p, '#020617');
    gridRect(ctx, 0.8, hy - 10.9, 2.0, 1.5, p, '#facc15'); // gold crest
  } else if (char.kind === 'paramedic') {
    gridRect(ctx, -5.2, hy - 11.2, 8.8, 2.6, p, '#f8fafc');
    gridRect(ctx, -5.8, hy - 9.0, 9.8, 1.2, p, '#e2e8f0');
    gridRect(ctx, 1.2, hy - 8.4, 4.2, 0.9, p, '#dc2626'); // red cap visor
    gridRect(ctx, -1.2, hy - 10.7, 0.9, 1.8, p, '#ef4444'); // red cross on cap
    gridRect(ctx, -1.7, hy - 10.2, 1.9, 0.9, p, '#ef4444');
  } else if (char.kind === 'doctor') {
    // Classic ENT silver medical head mirror + strap
    gridRect(ctx, -6.2, hy - 8.4, 10.2, 1.1, p, '#1e293b');
    gridRect(ctx, 0.2, hy - 9.6, 3.4, 3.4, p, '#e2e8f0');
    gridRect(ctx, 0.8, hy - 9.0, 2.2, 2.2, p, '#94a3b8');
    gridRect(ctx, 1.5, hy - 8.3, 0.8, 0.8, p, '#38bdf8');
  } else if (char.kind === 'cashier') {
    // Emerald store cap & visor for Cashier employee
    gridRect(ctx, -5.4, hy - 11.0, 9.0, 2.4, p, '#059669');
    gridRect(ctx, -5.8, hy - 8.9, 9.8, 1.1, p, '#047857');
    gridRect(ctx, 1.2, hy - 8.4, 4.4, 0.9, p, '#064e3b');
    gridRect(ctx, -0.4, hy - 10.4, 1.6, 1.2, p, '#fef08a');
  } else if (char.kind === 'janitor') {
    // Janitor custodial cap with yellow broom emblem
    gridRect(ctx, -5.4, hy - 11.0, 9.2, 2.4, p, '#0284c7');
    gridRect(ctx, -5.8, hy - 8.9, 10.0, 1.1, p, '#0369a1');
    gridRect(ctx, 1.2, hy - 8.4, 4.4, 0.9, p, '#0f172a');
    gridRect(ctx, -0.4, hy - 10.4, 1.6, 1.2, p, '#facc15');
  } else if (char.kind === 'builder') {
    // Yellow Construction Hard Hat (Baret)
    gridRect(ctx, -6.2, hy - 12.2, 10.6, 3.2, p, '#facc15');
    gridRect(ctx, -5.0, hy - 13.4, 8.2, 1.5, p, '#fde047');
    gridRect(ctx, -7.0, hy - 9.4, 12.8, 1.4, p, '#eab308');
    gridRect(ctx, 2.0, hy - 8.8, 4.4, 1.0, p, '#ca8a04');
    gridRect(ctx, -1.6, hy - 12.8, 2.0, 3.4, p, '#f97316'); // center hardhat ridge
  }

  // Disguise Overlays (Skinwalker / Near-Death Disguise: Wig or Fruit Mask)
  if (char.alive && char.wantedMasked && char.disguiseType === 'wig') {
    const wc = char.disguiseWigColor ?? '#78350f';
    const ws = '#1e293b';
    gridRect(ctx, -7.8, hy - 12.2, 12.8, 3.4, p, wc);
    gridRect(ctx, -6.4, hy - 13.4, 10.0, 1.6, p, wc);
    gridRect(ctx, -8.8, hy - 9.2, 2.8, 7.6, p, wc); // side hair curtain
    gridRect(ctx, -8.2, hy - 9.0, 0.9, 6.8, p, ws);
    gridRect(ctx, 2.4, hy - 10.2, 2.8, 2.4, p, wc); // front bangs
  } else if (char.alive && char.wantedMasked && char.disguiseType === 'fruit_mask') {
    const maskKind = char.disguiseFruitKind ?? 'lemon';
    const mPal = getFruitPalette(maskKind);
    // Elastic strap around head
    gridRect(ctx, -8.2, hy - 5.8, 12.8, 1.2, p, '#0f172a');
    // Pixel fruit mask plate strapped over front face
    gridRect(ctx, -2.8, hy - 8.4, 7.4, 7.8, p, mPal.shade);
    gridRect(ctx, -2.2, hy - 7.8, 6.2, 6.6, p, mPal.base);
    // Eyehole cutouts
    gridRect(ctx, 0.2, hy - 6.0, 2.2, 2.0, p, '#0f172a');
    gridRect(ctx, 0.6, hy - 5.6, 1.2, 1.2, p, '#f8fafc');
    // Fake mask smile / stem on top
    gridRect(ctx, -0.4, hy - 2.4, 2.8, 0.9, p, '#0f172a');
    gridRect(ctx, 0.6, hy - 9.6, 1.6, 1.4, p, '#22c55e');
  }

  // Face Overlays (cyanotic purple face when suffocating / dead from hypoxia, unless noPurpleHypoxia!)
  if (char.airway < 95 && !char.noPurpleHypoxia) {
    const purpleFace = Math.min(0.68, ((100 - char.airway) / 100) * 0.68);
    ctx.fillStyle = `rgba(109, 40, 217, ${purpleFace})`;
    ctx.fillRect(Math.round(-7 * p), Math.round((hy - 8.5) * p), Math.round(11 * p), Math.round(8.5 * p));
  } else if (char.toxicColaTimer > 0 && char.alive) {
    ctx.fillStyle = `rgba(109, 40, 217, ${Math.min(0.55, (char.toxicColaTimer / 2.0) * 0.55)})`;
    ctx.fillRect(Math.round(-7 * p), Math.round((hy - 8.5) * p), Math.round(11 * p), Math.round(8.5 * p));
  }
  if (char.bloodLevel > 0.45 || char.stomachDamaged || char.lungsDamaged) {
    gridRect(ctx, -4.8, hy - 5.0, 2.2, 2.4, p, bloodPal.primary);
    gridRect(ctx, -4.2, hy - 2.6, 1.3, 2.0, p, bloodPal.dark);
    if (char.stomachDamaged || char.lungsDamaged) {
      gridRect(ctx, -0.4, hy - 1.9, 2.6, 1.5, p, bloodPal.primary);
      gridRect(ctx, 0.2, hy - 0.5, 1.4, 1.3, p, bloodPal.dark);
    }
  }

  // Acid dissolution creeping onto head/face
  if (char.acidDissolve > 0.25) {
    const d = char.acidDissolve;
    const bubble = Math.floor(time * 9) % 2 === 0;
    gridRect(ctx, -5.8, hy - 5.6, 3.2, 3.6, p, '#0f172a');
    gridRect(ctx, -5.0, hy - 4.8, 1.8, 2.0, p, '#365314');
    gridRect(ctx, -6.2, hy - 3.0, 1.1, 1.1, p, bubble ? '#a3e635' : '#84cc16');
    if (d > 0.6) {
      gridRect(ctx, -3.0, hy - 8.2, 4.2, 3.2, p, '#0f172a');
      gridRect(ctx, -1.8, hy - 7.4, 2.0, 1.8, p, '#65a30d');
    }
  }

  // Charred black skin soot darkening overlay on head
  if (burnT > 0.02) {
    ctx.fillStyle = `rgba(8, 8, 10, ${(burnT * 0.92).toFixed(2)})`;
    ctx.fillRect(Math.round(-8.6 * p), Math.round((hy - 9.8) * p), Math.round(13.6 * p), Math.round(10.2 * p));
  }

  // Single front pixel face — exact pixel patterns matching Uploaded Images 1-6!
  const eyeGX = 0.6;
  const eyeGY = hy - 5.6;
  const mouthGX = -0.8;
  const mouthGY = hy - 2.2;
  const isBlinking =
    char.blinkTimer > 0 &&
    char.alive &&
    char.anesthesiaTimer <= 0 &&
    !char.inAgony &&
    !char.isSwat &&
    (char.eyeBurnTimer ?? 0) <= 0;
  const isFallingScream = char.vy < -260 && char.alive && !char.inToilet;
  const isPoisonFrozenDeath =
    !char.alive && (char.causeOfDeath.includes('Zehir') || char.causeOfDeath.includes('Poison'));
  const activeExpr = isPoisonFrozenDeath ? (char.frozenEmotion ?? 'happy') : char.emotion;

  const isRiotRampageFace =
    char.alive &&
    !char.isSwat &&
    char.anesthesiaTimer <= 0 &&
    ((char.rampageTimer ?? 0) === -1 ||
      (activeExpr === 'angry' && (char.isVillain || char.hostileToId !== null)));
  const isCryingFace = char.alive && (char.inAgony || (char.cryTimer ?? 0) > 0);
  const isChokingFace =
    char.alive &&
    (activeExpr === 'choking' || char.chokingFoodTimer > 0 || char.airway < 70 || char.lungsDamaged);
  const isShockedFace =
    char.alive &&
    (char.eyeBurnTimer ?? 0) <= 0 &&
    (isFallingScream ||
      (char.burningTimer ?? 0) > 0 ||
      (char.bonkedTimer ?? 0) > 0 ||
      activeExpr === 'shocked' ||
      activeExpr === 'hyper' ||
      char.tasedTimer > 0);

  if (!char.alive && !isPoisonFrozenDeath) {
    // Image 5: Dead face — crisp pixel X eye + flat horizontal mouth
    gridRect(ctx, eyeGX - 0.1, eyeGY - 0.1, 0.85, 0.85, p, '#0f172a');
    gridRect(ctx, eyeGX + 1.3, eyeGY - 0.1, 0.85, 0.85, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.6, eyeGY + 0.6, 0.85, 0.85, p, '#0f172a');
    gridRect(ctx, eyeGX - 0.1, eyeGY + 1.3, 0.85, 0.85, p, '#0f172a');
    gridRect(ctx, eyeGX + 1.3, eyeGY + 1.3, 0.85, 0.85, p, '#0f172a');
    gridRect(ctx, mouthGX + 0.2, mouthGY + 0.4, 2.9, 0.85, p, '#0f172a');
  } else if (isPoisonFrozenDeath) {
    // Frozen wide-open glassy eye after sudden poison syringe death
    gridRect(ctx, eyeGX - 0.1, eyeGY - 0.1, 2.0, 2.0, p, '#f8fafc');
    gridRect(ctx, eyeGX + 0.4, eyeGY + 0.4, 1.1, 1.1, p, '#0f172a');
    gridRect(ctx, mouthGX + 0.2, mouthGY + 0.2, 2.8, 0.8, p, '#0f172a');
  } else if (char.anesthesiaTimer > 0 && char.alive) {
    // Unconscious closed eye
    gridRect(ctx, eyeGX - 0.1, eyeGY + 0.8, 2.2, 0.7, p, '#0f172a');
    gridRect(ctx, mouthGX + 0.4, mouthGY + 0.2, 2.4, 0.7, p, '#0f172a');
  } else if (char.isSwat && char.alive) {
    // Image 1: SWAT Police face — stepped stern diagonal brow + intense L-eye + flat grim mouth
    gridRect(ctx, eyeGX - 1.1, eyeGY - 1.2, 0.85, 0.85, p, '#09090b');
    gridRect(ctx, eyeGX - 0.25, eyeGY - 0.4, 0.85, 1.85, p, '#09090b');
    gridRect(ctx, eyeGX + 0.6, eyeGY + 0.2, 1.65, 0.75, p, '#09090b');
    gridRect(ctx, eyeGX + 0.55, eyeGY + 0.9, 0.9, 0.65, p, '#09090b');
    gridRect(ctx, mouthGX - 0.5, mouthGY + 0.65, 4.1, 0.9, p, '#09090b');
  } else if (isRiotRampageFace) {
    // Image 6: Riot / Rampage face — steep furious diagonal brow + glowing red eye + snarling white-interior mouth!
    gridRect(ctx, eyeGX - 1.4, eyeGY - 2.3, 0.7, 0.7, p, '#0f172a');
    gridRect(ctx, eyeGX - 0.7, eyeGY - 1.6, 0.7, 0.7, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.0, eyeGY - 0.9, 0.7, 0.7, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.7, eyeGY - 0.4, 1.9, 0.95, p, '#0f172a');
    gridRect(ctx, eyeGX - 0.9, eyeGY + 0.65, 1.8, 0.8, p, '#ef4444');
    // Snarling open black-outlined mouth with bright white interior & snaggle tooth corner
    gridRect(ctx, mouthGX - 0.4, mouthGY - 0.25, 4.1, 2.35, p, '#0f172a');
    gridRect(ctx, mouthGX + 0.2, mouthGY + 0.2, 2.75, 1.4, p, '#ffffff');
    gridRect(ctx, mouthGX + 2.35, mouthGY + 0.25, 0.7, 0.65, p, '#0f172a');
  } else if (isChokingFace) {
    // Image 2: Choking face — '>' squeezed pained eye + vertical gasping mouth slit!
    gridRect(ctx, eyeGX - 0.4, eyeGY - 0.85, 0.9, 0.8, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.5, eyeGY - 0.2, 0.85, 0.75, p, '#0f172a');
    gridRect(ctx, eyeGX + 1.25, eyeGY + 0.4, 0.85, 0.75, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.5, eyeGY + 1.0, 0.85, 0.75, p, '#0f172a');
    gridRect(ctx, eyeGX - 0.4, eyeGY + 1.6, 0.9, 0.8, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.7, mouthGY - 0.2, 0.9, 2.4, p, '#0f172a');
  } else if (isCryingFace) {
    // Image 3: Crying face — upper right squinted brow + cyan/aqua tear block directly below + stepped '/' frown!
    gridRect(ctx, eyeGX + 1.15, eyeGY - 0.75, 1.05, 0.85, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.2, eyeGY - 0.05, 2.0, 0.85, p, '#0f172a');
    gridRect(ctx, eyeGX + 0.2, eyeGY + 0.8, 2.0, 1.0, p, '#4fffe0');
    const tearOff = (time * 5.5) % 2.1;
    gridRect(ctx, eyeGX + 0.5, eyeGY + 1.85 + tearOff * 0.45, 0.85, 0.85, p, '#2dd4bf');
    // Stepped downward '/' sad frown mouth
    gridRect(ctx, mouthGX + 1.35, mouthGY - 0.15, 2.0, 0.85, p, '#0f172a');
    gridRect(ctx, mouthGX + 0.45, mouthGY + 0.6, 0.95, 0.85, p, '#0f172a');
    gridRect(ctx, mouthGX - 0.45, mouthGY + 1.35, 0.95, 0.85, p, '#0f172a');
  } else if (isShockedFace) {
    // Image 4: Shocked face — cream sclera square with bottom-right pupil + stepped thick gaping black mouth!
    gridRect(ctx, eyeGX - 0.15, eyeGY - 0.4, 2.25, 2.25, p, '#fefce8');
    gridRect(ctx, eyeGX + 0.95, eyeGY + 0.7, 1.15, 1.15, p, '#09090b');
    gridRect(ctx, mouthGX + 0.9, mouthGY - 0.2, 2.55, 1.65, p, '#09090b');
    gridRect(ctx, mouthGX + 0.05, mouthGY + 0.45, 0.9, 1.0, p, '#09090b');
    gridRect(ctx, mouthGX - 0.8, mouthGY + 0.9, 0.9, 0.55, p, '#09090b');
  } else if ((char.eyeBurnTimer ?? 0) > 0 && char.alive) {
    // Eye Irritant burn: squeezed red inflamed eye + painful grimace while holding eyes
    gridRect(ctx, eyeGX - 0.3, eyeGY - 0.5, 2.3, 0.75, p, '#dc2626');
    gridRect(ctx, eyeGX + 0.5, eyeGY + 0.25, 1.5, 0.75, p, '#0f172a');
    gridRect(ctx, eyeGX - 0.3, eyeGY + 1.0, 2.3, 0.75, p, '#ef4444');
    gridRect(ctx, eyeGX + 0.2, eyeGY + 1.8, 0.85, 0.85, p, '#fca5a5');
    gridRect(ctx, mouthGX + 0.4, mouthGY - 0.2, 2.5, 1.6, p, '#0f172a');
    gridRect(ctx, mouthGX + 0.8, mouthGY + 0.2, 1.7, 0.8, p, '#fb7185');
  } else {
    // Standard expressions: blinking, conjunctivitis red eye, phone glow, neutral, flu, or cheerful eye
    if (isBlinking) {
      gridRect(ctx, eyeGX, eyeGY + 0.7, 2.0, 0.7, p, char.hasConjunctivitis ? '#dc2626' : '#0f172a');
    } else if (char.hasConjunctivitis) {
      // Inflamed red conjunctivitis eye + watery rim (blurry vision)
      gridRect(ctx, eyeGX - 0.25, eyeGY - 0.15, 2.3, 2.1, p, '#ef4444');
      gridRect(ctx, eyeGX + 0.35, eyeGY + 0.35, 1.15, 1.15, p, '#0f172a');
      gridRect(ctx, eyeGX + 0.5, eyeGY + 1.95, 0.8, 0.75, p, '#93c5fd');
    } else if (char.browsingPhone && char.backingAwayTimer <= 0 && !char.livestreaming) {
      gridRect(ctx, eyeGX, eyeGY + 0.4, 1.8, 1.7, p, '#0f172a');
      gridRect(ctx, eyeGX + 0.3, eyeGY + 0.6, 0.6, 0.6, p, '#38bdf8');
    } else if (activeExpr === 'neutral') {
      gridRect(ctx, eyeGX - 0.1, eyeGY + 0.4, 2.0, 1.3, p, '#0f172a');
      gridRect(ctx, eyeGX - 0.2, eyeGY - 0.1, 2.2, 0.5, p, pal.shade);
    } else if (char.hasFlu) {
      gridRect(ctx, eyeGX - 0.1, eyeGY + 0.5, 2.0, 1.2, p, '#0f172a');
      gridRect(ctx, eyeGX - 0.2, eyeGY - 0.2, 2.2, 0.7, p, pal.shade);
    } else {
      gridRect(ctx, eyeGX, eyeGY, 1.8, 1.8, p, burnT > 0.55 ? '#cbd5e1' : '#0f172a');
    }

    if (char.alive && char.hasFlu) {
      gridRect(ctx, eyeGX + 1.1, eyeGY + 1.9, 1.6, 1.2, p, '#ef4444');
      gridRect(ctx, eyeGX + 1.4, eyeGY + 2.1, 0.7, 0.6, p, '#fca5a5');
    }

    if (char.alive && (char.exhaustedTimer ?? 0) > 0) {
      const dropOff = (time * 3.5) % 1.4;
      gridRect(ctx, -3.4, hy - 6.8 + dropOff, 0.9, 1.4, p, '#38bdf8');
    }

    if (char.alive && (activeExpr === 'angry' || char.policeTargetId !== null)) {
      gridRect(ctx, eyeGX - 0.4, eyeGY - 1.1, 2.4, 0.7, p, '#0f172a');
    }

    // Stylish FruitBeast shades over eyes!
    if (char.alive && char.isFruitBeast) {
      gridRect(ctx, eyeGX - 2.4, eyeGY - 0.5, 5.2, 0.7, p, '#0f172a');
      gridRect(ctx, eyeGX - 0.5, eyeGY - 0.5, 3.4, 2.1, p, '#020617');
      gridRect(ctx, eyeGX - 0.1, eyeGY - 0.1, 2.4, 1.2, p, '#38bdf8');
    }

    // Standard mouth
    if (activeExpr === 'neutral') {
      gridRect(ctx, mouthGX + 0.2, mouthGY + 0.2, 2.8, 0.8, p, '#0f172a');
    } else if ((char.exhaustedTimer ?? 0) > 0 && char.alive) {
      const pantH = 0.9 + Math.abs(Math.sin(time * 9 + char.id)) * 1.1;
      gridRect(ctx, mouthGX + 0.4, mouthGY - 0.3, 2.4, pantH, p, '#0f172a');
      gridRect(ctx, mouthGX + 0.8, mouthGY, 1.6, pantH * 0.5, p, '#fb7185');
    } else if (activeExpr === 'sick' || char.toxicBurgerStage === 'vomiting') {
      gridRect(ctx, mouthGX + 0.3, mouthGY - 0.2, 2.6, 1.4, p, '#14532d');
      gridRect(ctx, mouthGX + 0.7, mouthGY + 0.2, 1.8, 0.8, p, '#84cc16');
    } else if (activeExpr === 'bleeding') {
      gridRect(ctx, mouthGX + 0.6, mouthGY - 0.8, 2.2, 2.4, p, '#0f172a');
      gridRect(ctx, mouthGX + 0.9, mouthGY - 0.4, 1.6, 1.6, p, '#fb7185');
    } else if (activeExpr === 'angry') {
      gridRect(ctx, mouthGX, mouthGY + 0.4, 3.2, 0.8, p, '#0f172a');
    } else {
      gridRect(ctx, mouthGX - 0.6, mouthGY - 0.6, 0.9, 0.9, p, '#0f172a');
      gridRect(ctx, mouthGX + 0.2, mouthGY, 3.4, 0.9, p, '#0f172a');
    }
  }

  // Wanted Stars floating above character head with jitter/shake animation (1..4 stars, GRAY when masked/hiding!)
  if ((char.wantedLevel ?? 0) > 0 && char.alive) {
    const stars = Math.min(4, Math.max(1, char.wantedLevel!));
    const isGrayDisguise = Boolean(char.wantedMasked || char.isHiding);
    const starP = (Math.sin(time * 6) + 1) * 0.5;
    const jitterX = isGrayDisguise ? 0 : Math.sin(time * 35 + char.id) * (stars * 1.8);
    const jitterY = isGrayDisguise ? 0 : Math.cos(time * 42 + char.id) * (stars * 1.2);
    ctx.save();
    ctx.translate(jitterX, jitterY);
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const starStr = isGrayDisguise
      ? '★'.repeat(stars)
      : stars === 1 ? '⭐' : stars === 2 ? '⭐⭐' : stars === 3 ? '⭐⭐⭐' : '⭐⭐⭐⭐';
    const bgW = stars * 14 + 10;
    const bgH = 15;
    const starY = (hy - 18) * p;
    ctx.fillStyle = isGrayDisguise
      ? 'rgba(71, 85, 105, 0.90)'
      : stars === 4
        ? `rgba(185, 28, 28, ${0.84 + starP * 0.16})`
        : stars === 3
          ? `rgba(225, 29, 72, ${0.75 + starP * 0.25})`
          : 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(Math.round(-bgW / 2), Math.round(starY - bgH / 2), bgW, bgH);
    ctx.strokeStyle = isGrayDisguise ? '#94a3b8' : stars === 4 ? (Math.floor(time * 12) % 2 === 0 ? '#fde047' : '#38bdf8') : '#facc15';
    ctx.lineWidth = stars === 4 && !isGrayDisguise ? 1.5 : 1;
    ctx.strokeRect(Math.round(-bgW / 2), Math.round(starY - bgH / 2), bgW, bgH);
    ctx.fillStyle = isGrayDisguise ? '#94a3b8' : '#facc15';
    ctx.fillText(starStr, 0, Math.round(starY));
    ctx.restore();
  }

  // Corpse decaying / greening over 30s ("yeşersin... yeşersin...")
  if (!char.alive && (char.corpseDecayTimer ?? 0) > 0) {
    const decay = Math.min(1, char.corpseDecayTimer! / 30.0);
    ctx.fillStyle = `rgba(34, 197, 94, ${(decay * 0.62).toFixed(2)})`;
    ctx.fillRect(Math.round(-8 * p), Math.round((hy - 9) * p), Math.round(16 * p), Math.round(18 * p));
    const mossColors = ['#15803d', '#84cc16', '#14532d', '#4d7c0f'];
    const seed = char.id * 19;
    for (let i = 0; i < Math.floor(decay * 12); i++) {
      const mx = ((seed + i * 37) % 15) - 7.5;
      const my = hy - 8 + ((seed + i * 53) % 16);
      gridRect(ctx, mx, my, 1.4, 1.4, p, mossColors[i % mossColors.length]);
    }
  }

  ctx.restore(); // end head
  } // end !char.headDestroyed

  // --- 4. ARTICULATED ARM FROM RAGDOLL TORSOTOP -> HAND (or bloody stump if torn off!) ---
  if (char.armDestroyed) {
    ctx.save();
    ctx.translate(Math.round(r.torsoTop.x), Math.round(r.torsoTop.y));
    ctx.scale(char.facing, 1);
    gridRect(ctx, -1.3, 0, 2.6, 2.6, p, pal.shade);
    gridRect(ctx, -0.9, 0.3, 1.8, 2.0, p, bloodPal.dark);
    gridRect(ctx, -0.6, 2.0, 1.3, 1.1, p, bloodPal.primary);
    ctx.restore();
  } else {
  // Draw secondary raised/head-holding arm when raising both hands or clutching head in pain
  if (
    char.alive &&
    !char.collapsed &&
    char.tasedTimer <= 0 &&
    ((char.handsUpTimer ?? 0) > 0 ||
      (char.holdingWound && (char.stabWoundPart === 'head' || (char.bonkedTimer ?? 0) > 0)))
  ) {
    const isHandsUp = (char.handsUpTimer ?? 0) > 0;
    const tx2 = isHandsUp ? r.torsoTop.x - char.facing * 12 : r.head.x - char.facing * 6;
    const ty2 = isHandsUp
      ? r.torsoTop.y - 26 + Math.sin(time * 16 + char.id) * 1.4
      : r.head.y - 3 + Math.cos(time * 36 + char.id) * 1.4;
    const adx2 = tx2 - r.torsoTop.x;
    const ady2 = ty2 - r.torsoTop.y;
    const ang2 = Math.atan2(-adx2, ady2);
    const len2 = Math.max(8.0, Math.min(13.0, Math.hypot(adx2, ady2) / p));
    ctx.save();
    ctx.translate(Math.round(r.torsoTop.x - char.facing * 4), Math.round(r.torsoTop.y));
    ctx.rotate(ang2);
    ctx.scale(char.facing, 1);
    gridRect(ctx, -1.5, -0.2, 3.0, len2 + 0.2, p, pal.shade);
    gridRect(ctx, -1.0, 0.25, 2.0, len2 - 0.5, p, pal.base);
    ctx.restore();
  }

  const armDx = r.hand.x - r.torsoTop.x;
  const armDy = r.hand.y - r.torsoTop.y;
  const armAngle = Math.atan2(-armDx, armDy);
  const armLenUnits = Math.max(8.5, Math.min(13.5, Math.hypot(armDx, armDy) / p));

  ctx.save();
  ctx.translate(Math.round(r.torsoTop.x), Math.round(r.torsoTop.y));
  ctx.rotate(armAngle);
  ctx.scale(char.facing, 1);

  const armColor = char.hasJacket
    ? ['#ea580c', '#0284c7', '#be123c', '#059669'][char.id % 4]
    : char.isSwat
      ? '#18181b'
      : char.kind === 'police'
        ? '#1d4ed8'
        : char.kind === 'cadet'
          ? '#1e3a8a'
          : char.kind === 'warden'
            ? '#334155'
            : char.isPrisoner
              ? '#ea580c'
              : pal.base;
  const armRim = char.hasJacket
    ? ['#c2410c', '#0369a1', '#9f1239', '#047857'][char.id % 4]
    : char.isSwat
      ? '#09090b'
      : char.kind === 'police'
        ? '#0f172a'
        : char.kind === 'cadet'
          ? '#172554'
          : char.kind === 'warden'
            ? '#1e293b'
            : char.isPrisoner
              ? '#c2410c'
              : pal.shade;
  // Articulated crisp bordered arm (Image 7 style, no white divider bars)
  gridRect(ctx, -1.65, -0.2, 3.3, armLenUnits + 0.2, p, armRim);
  gridRect(ctx, -1.1, 0.25, 2.2, armLenUnits - 0.5, p, armColor);
  if (char.hasJacket) {
    gridRect(ctx, -1.5, armLenUnits - 2.2, 3.0, 1.4, p, '#f8fafc');
  } else if (char.hasTShirt) {
    const tc = char.tshirtColor ?? '#38bdf8';
    gridRect(ctx, -1.6, 0, 3.2, armLenUnits * 0.44, p, tc);
    gridRect(ctx, -1.6, armLenUnits * 0.40, 3.2, 0.9, p, '#f8fafc');
  } else if (char.isSwat) {
    gridRect(ctx, -1.6, armLenUnits * 0.36, 3.2, 2.0, p, '#27272a');
    gridRect(ctx, -1.2, armLenUnits - 2.0, 2.4, 2.0, p, '#020617');
  } else if (char.kind === 'cadet') {
    gridRect(ctx, -1.5, armLenUnits - 1.8, 3.0, 0.9, p, '#172554');
  } else if (char.kind !== 'police' && char.kind !== 'warden' && !char.isPrisoner) {
    gridRect(ctx, -0.3, armLenUnits * 0.28, 0.9, 0.9, p, pal.speckleLight);
    gridRect(ctx, -0.4, armLenUnits * 0.68, 0.8, 0.8, p, pal.speckleDark);
  }
  if (burnT > 0.02) {
    ctx.fillStyle = `rgba(8, 8, 10, ${(burnT * 0.92).toFixed(2)})`;
    ctx.fillRect(Math.round(-1.6 * p), 0, Math.round(3.2 * p), Math.round(armLenUnits * p));
  }
  ctx.restore();

  // --- 5. HELD GEAR AT RAGDOLL HAND (Phone / Handcuffs / Realistic Weapons / Police Taser) ---
  if (char.handcuffed) {
    ctx.save();
    ctx.translate(Math.round(r.hand.x), Math.round(r.hand.y));
    ctx.scale(char.facing, 1);
    gridRect(ctx, -1.2, -0.8, 2.6, 1.6, p, '#94a3b8');
    gridRect(ctx, -0.7, -0.5, 0.6, 0.9, p, '#0f172a');
    gridRect(ctx, 0.3, -0.5, 0.6, 0.9, p, '#0f172a');
    ctx.restore();
  } else if (
    (char.livestreaming || char.browsingPhone || (char.onStretcher && char.stretcherVideoWatching)) &&
    char.alive &&
    (!char.collapsed || char.onStretcher) &&
    char.tasedTimer <= 0
  ) {
    ctx.save();
    ctx.translate(Math.round(r.hand.x), Math.round(r.hand.y));
    ctx.scale(char.facing, 1);
    const isCallingHelp = char.helperStage === 'calling_ambulance';
    const isWatchingVideo = Boolean(char.onStretcher && char.stretcherVideoWatching);
    gridRect(ctx, -0.5, -3.2, 2.2, 3.8, p, '#0f172a');
    gridRect(
      ctx,
      -0.2,
      -2.8,
      1.6,
      2.8,
      p,
      isCallingHelp ? '#22c55e' : char.livestreaming ? '#38bdf8' : isWatchingVideo ? '#a855f7' : '#7dd3fc'
    );
    if (isCallingHelp) {
      if (Math.floor(time * 6) % 2 === 0) {
        gridRect(ctx, 1.9, -2.6, 0.5, 1.2, p, '#4ade80');
        gridRect(ctx, 2.6, -3.0, 0.5, 2.0, p, '#86efac');
      }
    } else if (char.livestreaming) {
      if (Math.floor(time * 4) % 2 === 0) {
        gridRect(ctx, 0.0, -2.6, 0.7, 0.7, p, '#ef4444');
      }
    } else if (isWatchingVideo) {
      const frame = Math.floor(time * 6) % 3;
      gridRect(ctx, 0.0, -2.4, 1.2, 1.2, p, frame === 0 ? '#facc15' : frame === 1 ? '#fb7185' : '#38bdf8');
      gridRect(ctx, 0.2, -1.0, 0.8, 0.8, p, '#ffffff');
    } else {
      const scrollY = (Math.floor(time * 3) % 3) * 0.6;
      gridRect(ctx, -0.05, -2.5 + scrollY, 1.1, 0.45, p, '#ffffff');
    }
    ctx.restore();
  } else if (char.alive && !char.collapsed && char.tasedTimer <= 0) {
    if (
      char.kind === 'police' &&
      !char.isSwat &&
      (char.taserBeamTimer > 0 || char.aimingTaser || (char.policeTargetId !== null && !char.taserFired))
    ) {
      drawHeldTaser(ctx, r.hand.x, r.hand.y, char.facing, p);
    } else if (char.kind === 'doctor' && (char.doctorStage === 'approaching' || char.doctorStage === 'treating') && char.doctorTool) {
      drawHeldDoctorTool(ctx, char.doctorTool, r.hand.x, r.hand.y, char.facing, p, time, char.doctorStage === 'treating');
    } else if (char.kind === 'paramedic' && char.medicStage === 'treating') {
      // Pixel Medkit in hand while treating!
      ctx.save();
      ctx.translate(Math.round(r.hand.x), Math.round(r.hand.y));
      ctx.scale(char.facing, 1);
      gridRect(ctx, -0.5, -1.0, 3.6, 2.8, p, '#f8fafc');
      gridRect(ctx, 0.9, -0.4, 0.8, 1.6, p, '#ef4444');
      gridRect(ctx, 0.5, 0.0, 1.6, 0.8, p, '#ef4444');
      ctx.restore();
    } else if (char.holdingFlower) {
      const giveProg = char.flowerGiveProgress ?? 0;
      const arcX = giveProg * 14 * char.facing;
      const arcY = -Math.sin(giveProg * Math.PI) * 6;
      const tilt = giveProg * 0.42 * char.facing;
      drawHeldFlower(ctx, r.hand.x + arcX, r.hand.y + arcY, char.facing, p, tilt);
    } else if (char.kind === 'janitor' && !char.weapon) {
      drawHeldMop(ctx, r.hand.x, r.hand.y, char.facing, p, time, char.janitorState === 'cleaning');
    } else if (char.kind === 'builder' && !char.weapon) {
      drawHeldWrench(ctx, r.hand.x, r.hand.y, char.facing, p);
    } else if (char.weapon) {
      const aimRad =
        char.grabbedPart === 'hand'
          ? Math.atan2(r.hand.y - r.torsoTop.y, r.hand.x - r.torsoTop.x)
          : undefined;
      drawHeldWeapon(ctx, char.weapon, r.hand.x, r.hand.y, char.facing, p, aimRad);
    }
  }

  // Patient who received a flower bouquet holds it gently on their chest/side with subtle sway
  if (char.receivedFlower && !char.holdingFlower && char.alive) {
    const sway = Math.sin(time * 2.5 + char.id) * 0.06;
    drawHeldFlower(ctx, r.torsoTop.x + char.facing * 11, r.torsoTop.y + 7, char.facing, p * 0.88, sway);
  }

  // Always hold a crumpled white handkerchief (mendil) in hand while sick with the flu!
  if (char.hasFlu && char.alive && !char.handcuffed) {
    ctx.save();
    ctx.translate(Math.round(r.hand.x), Math.round(r.hand.y));
    ctx.scale(char.facing, 1);
    gridRect(ctx, -0.6, -1.6, 3.2, 2.8, p, '#f8fafc');
    gridRect(ctx, -0.2, -0.4, 2.4, 1.8, p, '#e2e8f0');
    gridRect(ctx, 0.6, -1.8, 1.8, 1.0, p, '#ffffff');
    gridRect(ctx, 0.0, 0.6, 2.4, 0.5, p, '#93c5fd'); // classic handkerchief border stripe
    ctx.restore();
  }
  } // end !char.armDestroyed

  // --- 6. ELECTRIC TASER SPARKS AROUND VICTIM ---
  if (char.tasedTimer > 0 && char.alive) {
    for (let i = 0; i < 10; i++) {
      const angle = time * 14 + i * 0.9;
      const rx = Math.cos(angle) * (16 + (i % 3) * 6);
      const ry = Math.sin(angle * 1.3) * (20 + (i % 2) * 8);
      const sx = r.torsoTop.x + rx + (Math.random() - 0.5) * 8;
      const sy = r.torsoTop.y + 10 + ry + (Math.random() - 0.5) * 8;
      px(ctx, sx, sy, 4, 4, i % 2 === 0 ? '#38bdf8' : '#fde047');
    }
    ctx.save();
    ctx.strokeStyle = Math.floor(time * 28) % 2 === 0 ? '#38bdf8' : '#fde047';
    ctx.lineWidth = 1.6;
    for (let a = 0; a < 3; a++) {
      const startX = r.torsoTop.x + (Math.random() - 0.5) * 18;
      const startY = r.torsoTop.y - 6 + Math.random() * 26;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX + (Math.random() - 0.5) * 26, startY + (Math.random() - 0.5) * 24);
      ctx.lineTo(startX + (Math.random() - 0.5) * 32, startY + (Math.random() - 0.5) * 28);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- 7. ACTIVE BURNING PIXEL FLAMES ON CHARACTER ---
  if ((char.burningTimer ?? 0) > 0) {
    const fTick = Math.floor(time * 16);
    const flameColors = ['#ef4444', '#f97316', '#facc15', '#fde047'];
    const cx = (r.torsoTop.x + r.hip.x) * 0.5;
    const cy = r.torsoTop.y;
    for (let i = 0; i < 7; i++) {
      const ox = Math.sin(time * 18 + i * 2.1 + char.id) * 14;
      const oy = -((fTick + i * 3) % 18) * 1.4 + (i % 3) * 10 - 6;
      const fw = 6 + ((fTick + i) % 4) * 2;
      const fh = 8 + ((fTick + i * 2) % 5) * 2;
      px(ctx, cx + ox - fw * 0.5, cy + oy, fw, fh, flameColors[(i + fTick) % flameColors.length]);
    }
    if (!char.headDestroyed) {
      for (let i = 0; i < 4; i++) {
        const hx = r.head.x + Math.cos(time * 22 + i * 1.7) * 10;
        const hyF = r.head.y - 10 - ((fTick + i * 2) % 10) * 1.5;
        px(ctx, hx - 3, hyF, 6, 8, i % 2 === 0 ? '#f97316' : '#facc15');
      }
    }
  }

  // --- 7b. REALISTIC DARK BLACK-PURPLE BRUISES + TRANSPARENT PURPLE HALO + SKIN TEAR ---
  if (char.bruisedParts && char.bruisedParts.length > 0) {
    for (const bp of char.bruisedParts) {
      let bx = (r.torsoTop.x + r.hip.x) * 0.5 + bp.xOffset;
      let by = (r.torsoTop.y + r.hip.y) * 0.5 + bp.yOffset;
      if (bp.part === 'head' && !char.headDestroyed) {
        bx = r.head.x + bp.xOffset;
        by = r.head.y + bp.yOffset;
      } else if (bp.part === 'arm' && !char.armDestroyed) {
        bx = (r.torsoTop.x + r.hand.x) * 0.5 + bp.xOffset;
        by = (r.torsoTop.y + r.hand.y) * 0.5 + bp.yOffset;
      } else if (bp.part === 'legL' && !char.legLDestroyed) {
        bx = (r.hip.x + r.footL.x) * 0.5 + bp.xOffset;
        by = (r.hip.y + r.footL.y) * 0.5 + bp.yOffset;
      } else if (bp.part === 'legR' && !char.legRDestroyed) {
        bx = (r.hip.x + r.footR.x) * 0.5 + bp.xOffset;
        by = (r.hip.y + r.footR.y) * 0.5 + bp.yOffset;
      }
      const rad = bp.radius ?? (bp.type === 'bruise' ? 7.2 : 8.2);
      const fadeAlpha = Math.min(1, Math.max(0.05, bp.timer / 3.5));
      ctx.save();
      ctx.globalAlpha *= fadeAlpha;
      const grad = ctx.createRadialGradient(bx, by, 0.5, bx, by, rad);
      grad.addColorStop(0.0, 'rgba(14, 2, 24, 0.95)'); // dip kara mor
      grad.addColorStop(0.45, 'rgba(59, 7, 100, 0.80)');
      grad.addColorStop(0.75, 'rgba(126, 34, 206, 0.34)'); // etrafı şeffaf mor
      grad.addColorStop(1.0, 'rgba(126, 34, 206, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();

      // If bruise took damage, render torn skin gash with fruit-juice crimson edge
      if (bp.hasTear) {
        ctx.strokeStyle = pal.highlight;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(bx - rad * 0.48, by - 1.4);
        ctx.lineTo(bx, by + 1.2);
        ctx.lineTo(bx + rad * 0.45, by - 0.8);
        ctx.stroke();
        ctx.strokeStyle = bloodPal.dark;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - rad * 0.45, by - 1.0);
        ctx.lineTo(bx, by + 1.5);
        ctx.lineTo(bx + rad * 0.42, by - 0.5);
        ctx.stroke();
        ctx.fillStyle = bloodPal.primary;
        ctx.fillRect(Math.round(bx - 1.5), Math.round(by), 3, 2);
      }
      ctx.restore();
    }
  }

  ctx.restore();

  // --- OVERHEAD INDICATORS ---
  if (!char.removed) {
    let overheadY = Math.min(r.head.y, r.torsoTop.y) - char.size * 0.25;

    if (char.temperature > 37.3) {
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef2f2';
      ctx.fillText(`🔥 ${char.temperature.toFixed(1)}°C`, r.head.x, overheadY);
      overheadY -= 14;
    } else if (char.temperature < 35.4 && char.alive) {
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = char.temperature < 32.8 ? '#38bdf8' : '#bae6fd';
      ctx.fillText(`❄️ ${char.temperature.toFixed(1)}°C`, r.head.x, overheadY);
      overheadY -= 14;
    }

    if ((char.toxicColaTimer > 0 || char.suspiciousStage === 'choking' || char.chokingFoodTimer > 0) && char.alive) {
      const total = char.chokingFoodTimer > 0 ? 5.0 : char.suspiciousStage === 'choking' ? 1.0 : 2.0;
      const elapsed =
        char.chokingFoodTimer > 0
          ? char.chokingFoodTimer
          : char.suspiciousStage === 'choking'
            ? char.suspiciousTimer
            : char.toxicColaTimer;
      const pct = Math.max(0, 1 - elapsed / total);
      const bw = 48;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(r.head.x - bw / 2, overheadY - 9, bw, 7);
      ctx.fillStyle = pct > 0.4 ? '#a855f7' : '#ef4444';
      ctx.fillRect(r.head.x - bw / 2 + 1, overheadY - 8, (bw - 2) * pct, 5);
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = char.chokingFoodTimer > 0 ? '#fca5a5' : '#e9d5ff';
      ctx.fillText(
        char.chokingFoodTimer > 0
          ? `BOĞAZDA ${Math.max(0, total - elapsed).toFixed(1)}s`
          : `NEFES ${Math.max(0, total - elapsed).toFixed(1)}s`,
        r.head.x,
        overheadY - 12
      );
      overheadY -= 24;
    }

    if ((char.poisonPillTimer ?? 0) > 0 && char.alive) {
      const dehyd = Math.max(0, Math.min(100, char.dehydration ?? 0));
      const waterLeftPct = Math.max(0, 1 - dehyd / 100);
      const bw = 54;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(r.head.x - bw / 2, overheadY - 9, bw, 7);
      ctx.fillStyle = waterLeftPct > 0.4 ? '#f97316' : '#ef4444';
      ctx.fillRect(r.head.x - bw / 2 + 1, overheadY - 8, (bw - 2) * waterLeftPct, 5);
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = dehyd > 65 ? '#fca5a5' : '#fdba74';
      ctx.fillText(`🔥 SUSUZLUK ${Math.round(dehyd)}%`, r.head.x, overheadY - 12);
      overheadY -= 24;
    }

    if (char.alive && (char.colaCount > 0 || char.waterCount > 0)) {
      const parts: string[] = [];
      if (char.colaCount > 0 && !char.colaSick) parts.push(`🥤${char.colaCount}/6`);
      if (char.waterCount > 0) parts.push(`💧${char.waterCount}/6`);
      if (parts.length > 0) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = char.waterCount > 0 ? '#7dd3fc' : '#fda4af';
        ctx.fillText(parts.join(' '), r.head.x, overheadY);
        overheadY -= 13;
      }
    }

    if (char.energyDrinkActive && char.alive) {
      const beatScale = 1 + Math.sin(time * (char.heartRate / 12)) * 0.15;
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.save();
      ctx.translate(r.head.x, overheadY);
      ctx.scale(beatScale, beatScale);
      ctx.fillText(`⚡ ${Math.round(char.heartRate)} BPM`, 0, 0);
      ctx.restore();
      overheadY -= 15;
    }

    if (char.alive && (char.stomachDamaged || char.lungsDamaged || char.footStabbed || char.stabWoundPart === 'head')) {
      const tags: string[] = [];
      if (char.stabWoundPart === 'head') tags.push('🤕 KAFA');
      if (char.stomachDamaged) tags.push('🩸 MİDE');
      if (char.lungsDamaged) tags.push('💧 AKCİĞER');
      if (char.footStabbed) tags.push('🦶 AYAK');
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = char.stomachDamaged ? '#fda4af' : char.lungsDamaged ? '#7dd3fc' : '#fcd34d';
      ctx.fillText(tags.join(' · '), r.head.x, overheadY);
      overheadY -= 14;
    }

    if (char.isFruitBeast && char.alive) {
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('⚡ FRUITBEAST', r.head.x, overheadY);
      overheadY -= 14;
    }

    if (char.livestreaming && char.alive && char.anesthesiaTimer <= 0) {
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const viewerLabel = char.liveViewers >= 1000 ? char.liveViewers.toLocaleString('tr-TR') : String(char.liveViewers);
      if (char.isTrendingStream) {
        ctx.fillStyle = Math.floor(time * 4) % 2 === 0 ? '#facc15' : '#ef4444';
        ctx.fillText(`🔥 TREND · ● CANLI · ${viewerLabel}`, r.head.x, overheadY);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.fillText(`● CANLI · ${viewerLabel}`, r.head.x, overheadY);
      }
      overheadY -= 14;
    }

    if (char.onStretcher && char.stretcherVideoWatching && char.alive) {
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#c084fc';
      ctx.fillText('📱▶ VİDEO İZLİYOR', r.head.x, overheadY);
      overheadY -= 13;
    }

    if (char.cardiacArrest && char.alive) {
      const pulse = Math.floor(time * 5) % 2 === 0;
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = pulse ? '#facc15' : '#ef4444';
      ctx.fillText(`💔 KALP DURMASI (${Math.round(char.heartRate)} BPM)`, r.head.x, overheadY);
      overheadY -= 14;
    }

    if ((char.danceTimer ?? 0) > 0 && char.alive) {
      const floatY = Math.sin(time * 8 + char.id) * 3;
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a78bfa';
      ctx.fillText('♪ ♫', r.head.x, overheadY + floatY);
      overheadY -= 15;
    }

    if (char.pinned) {
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('📌 SABİTLİ', r.head.x, overheadY);
      overheadY -= 13;
    }

    // Strictly suppress all speech bubbles while anesthetized (10s unconscious window)
    if (char.speech && char.anesthesiaTimer <= 0) {
      drawSpeechBubble(ctx, r.head.x, overheadY - 6, char.speech.text, char.speech.tone);
    }
  }
}

function drawHeldTaser(ctx: CanvasRenderingContext2D, hx: number, hy: number, facing: 1 | -1, p: number) {
  ctx.save();
  ctx.translate(Math.round(hx), Math.round(hy));
  ctx.scale(facing, 1);
  // Realistic yellow/black Police Taser X26 silhouette
  gridRect(ctx, -0.4, -1.5, 4.2, 1.5, p, '#facc15');
  gridRect(ctx, 2.8, -1.4, 1.2, 1.3, p, '#0f172a'); // black cartridge tip
  gridRect(ctx, 0.2, -1.8, 1.4, 0.4, p, '#1e293b'); // top sight
  gridRect(ctx, -0.2, 0, 1.4, 2.0, p, '#0f172a'); // ergonomic grip
  gridRect(ctx, 1.2, 0, 1.0, 0.9, p, '#334155'); // trigger guard
  ctx.restore();
}

function drawHeldDoctorTool(
  ctx: CanvasRenderingContext2D,
  tool: 'bandage' | 'syringe',
  hx: number,
  hy: number,
  facing: 1 | -1,
  p: number,
  time: number,
  isTreating: boolean
) {
  ctx.save();
  ctx.translate(Math.round(hx), Math.round(hy));
  ctx.scale(facing, 1);
  if (isTreating) {
    ctx.rotate(Math.sin(time * 12) * 0.18);
  }
  if (tool === 'syringe') {
    // Crisp pixel Medical Syringe (plunger, graduated cylinder, emerald serum, steel needle)
    gridRect(ctx, -1.8, -0.6, 0.5, 1.4, p, '#94a3b8'); // plunger thumb rest
    gridRect(ctx, -1.3, -0.25, 1.2, 0.65, p, '#cbd5e1'); // plunger rod
    gridRect(ctx, -0.1, -0.9, 3.2, 1.9, p, '#e2e8f0'); // glass barrel
    gridRect(ctx, 0.3, -0.55, 2.3, 1.2, p, '#34d399'); // bright healing serum
    gridRect(ctx, 0.7, -0.9, 0.28, 0.55, p, '#334155'); // gauge tick 1
    gridRect(ctx, 1.5, -0.9, 0.28, 0.55, p, '#334155'); // gauge tick 2
    gridRect(ctx, 2.3, -0.9, 0.28, 0.55, p, '#334155'); // gauge tick 3
    gridRect(ctx, 3.1, -0.45, 0.6, 1.0, p, '#38bdf8'); // needle hub
    gridRect(ctx, 3.7, -0.15, 2.0, 0.32, p, '#f8fafc'); // metallic needle tip
  } else {
    // Crisp pixel Bandage Roll / Gauze Dressing (Pansuman) with Red Cross & unrolling gauze flap
    gridRect(ctx, -0.6, -1.4, 3.1, 2.8, p, '#f8fafc'); // gauze roll body
    gridRect(ctx, -0.6, 0.8, 3.1, 0.6, p, '#cbd5e1'); // shading
    gridRect(ctx, 2.2, -1.2, 1.4, 0.9, p, '#e2e8f0'); // unrolling bandage strip
    gridRect(ctx, 0.6, -0.9, 0.7, 1.7, p, '#ef4444'); // red cross vertical
    gridRect(ctx, 0.1, -0.4, 1.7, 0.7, p, '#ef4444'); // red cross horizontal
  }
  ctx.restore();
}

function drawHeldMop(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  facing: 1 | -1,
  p: number,
  time: number,
  isCleaning: boolean
) {
  ctx.save();
  ctx.translate(Math.round(hx), Math.round(hy));
  ctx.scale(facing, 1);
  if (isCleaning) {
    ctx.rotate(Math.sin(time * 14) * 0.28);
  }
  // Yellow rubber cleaning glove on janitor hand
  gridRect(ctx, -0.8, -0.9, 2.0, 2.0, p, '#facc15');
  // Wooden mop pole extending down-forward
  gridRect(ctx, 0.4, -7.5, 0.8, 16.5, p, '#b45309');
  // Plastic mop head clamp & fluffy blue/white mop strands
  gridRect(ctx, -1.2, 8.6, 4.0, 1.0, p, '#0284c7');
  gridRect(ctx, -1.8, 9.6, 5.2, 1.6, p, '#e2e8f0');
  gridRect(ctx, -1.5, 10.6, 1.2, 1.0, p, '#bae6fd');
  gridRect(ctx, 0.4, 10.6, 1.2, 1.0, p, '#bae6fd');
  gridRect(ctx, 2.1, 10.6, 1.2, 1.0, p, '#bae6fd');
  ctx.restore();
}

function drawHeldWrench(ctx: CanvasRenderingContext2D, hx: number, hy: number, facing: 1 | -1, p: number) {
  ctx.save();
  ctx.translate(Math.round(hx), Math.round(hy));
  ctx.scale(facing, 1);
  gridRect(ctx, -0.3, -0.4, 4.4, 1.0, p, '#94a3b8');
  gridRect(ctx, 0.2, -0.2, 3.2, 0.5, p, '#cbd5e1');
  gridRect(ctx, 3.8, -1.2, 1.6, 2.5, p, '#64748b');
  gridRect(ctx, 4.6, -0.6, 1.0, 1.3, p, '#0f172a'); // wrench jaw opening
  ctx.restore();
}

function drawHeldFlower(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  facing: 1 | -1,
  p: number,
  tiltRad = 0
) {
  ctx.save();
  ctx.translate(Math.round(hx), Math.round(hy));
  if (tiltRad !== 0) ctx.rotate(tiltRad);
  ctx.scale(facing, 1);
  // Green stems & paper wrap
  gridRect(ctx, -0.3, -1.6, 0.8, 2.6, p, '#15803d');
  gridRect(ctx, 0.5, -2.0, 0.8, 2.8, p, '#16a34a');
  gridRect(ctx, -0.6, -0.6, 2.2, 1.8, p, '#fde68a');
  gridRect(ctx, -0.4, -0.1, 1.8, 0.5, p, '#f43f5e'); // ribbon
  // Colorful flower blossoms
  gridRect(ctx, -1.0, -3.4, 1.4, 1.4, p, '#fb7185'); // pink rose
  gridRect(ctx, -0.6, -3.0, 0.6, 0.6, p, '#fef08a');
  gridRect(ctx, 0.6, -3.8, 1.5, 1.5, p, '#facc15'); // yellow daisy
  gridRect(ctx, 1.0, -3.4, 0.7, 0.7, p, '#ea580c');
  gridRect(ctx, -0.1, -4.4, 1.3, 1.3, p, '#38bdf8'); // sky forget-me-not
  ctx.restore();
}

function drawHeldWeapon(
  ctx: CanvasRenderingContext2D,
  weapon: WeaponKind,
  hx: number,
  hy: number,
  facing: 1 | -1,
  p: number,
  aimAngleRad?: number
) {
  ctx.save();
  ctx.translate(Math.round(hx), Math.round(hy));
  if (aimAngleRad !== undefined) {
    ctx.rotate(aimAngleRad);
    if (Math.abs(aimAngleRad) > Math.PI / 2) {
      ctx.scale(1, -1);
    }
  } else {
    ctx.scale(facing, 1);
  }

  if (weapon === 'pistol_9mm') {
    // Detailed Glock-style 9mm tactical pistol
    gridRect(ctx, -0.6, -1.7, 5.2, 1.3, p, '#334155'); // slide
    gridRect(ctx, 0.6, -1.6, 1.1, 0.5, p, '#64748b'); // ejection port
    gridRect(ctx, -0.5, -1.3, 0.7, 0.8, p, '#1e293b'); // rear serrations
    gridRect(ctx, 4.0, -2.0, 0.5, 0.4, p, '#94a3b8'); // front sight
    gridRect(ctx, -0.2, -0.4, 4.5, 0.7, p, '#1e293b'); // lower polymer frame
    gridRect(ctx, -0.2, 0.3, 1.5, 2.3, p, '#0f172a'); // textured grip
    gridRect(ctx, 1.3, 0.3, 1.2, 0.9, p, '#1e293b'); // trigger guard
    gridRect(ctx, 1.6, 0.3, 0.35, 0.5, p, '#94a3b8'); // trigger
  } else if (weapon === 'revolver') {
    // Detailed .357 Chrome Magnum Revolver
    gridRect(ctx, 1.4, -1.9, 5.0, 1.2, p, '#cbd5e1'); // long ribbed barrel
    gridRect(ctx, 1.4, -1.2, 4.2, 0.5, p, '#94a3b8'); // underlug
    gridRect(ctx, -0.2, -1.8, 2.0, 1.7, p, '#64748b'); // fluted cylinder
    gridRect(ctx, 0.1, -1.5, 1.4, 0.4, p, '#475569'); // cylinder flute
    gridRect(ctx, -0.9, -2.1, 0.7, 0.6, p, '#94a3b8'); // hammer spur
    gridRect(ctx, -0.8, -0.2, 1.4, 2.5, p, '#78350f'); // curved walnut grip
    gridRect(ctx, 0.6, -0.1, 1.2, 0.9, p, '#475569'); // trigger guard
  } else if (weapon === 'rifle_ak') {
    // Detailed AK-47 Assault Rifle
    gridRect(ctx, -4.2, -0.8, 2.8, 1.8, p, '#92400e'); // wooden buttstock
    gridRect(ctx, -4.4, -0.8, 0.4, 1.8, p, '#1e293b'); // steel buttplate
    gridRect(ctx, -1.4, -1.4, 4.2, 1.6, p, '#1e293b'); // stamped receiver
    gridRect(ctx, 0.4, -1.2, 1.2, 0.5, p, '#64748b'); // bolt carrier
    gridRect(ctx, 2.8, -1.3, 2.6, 1.2, p, '#b45309'); // wood handguard
    gridRect(ctx, 5.4, -1.4, 3.4, 0.6, p, '#334155'); // long barrel
    gridRect(ctx, 2.8, -1.7, 2.6, 0.4, p, '#475569'); // gas tube
    gridRect(ctx, 8.2, -2.1, 0.5, 0.8, p, '#1e293b'); // front sight tower
    gridRect(ctx, 8.8, -1.5, 0.6, 0.7, p, '#0f172a'); // slanted muzzle brake
    gridRect(ctx, -0.6, 0.2, 1.2, 2.0, p, '#78350f'); // pistol grip
    gridRect(ctx, 1.5, 0.2, 1.4, 2.4, p, '#b45309'); // curved banana mag
    gridRect(ctx, 1.9, 2.4, 1.3, 1.1, p, '#92400e');
  } else if (weapon === 'shotgun') {
    // Detailed 12-Gauge Pump Shotgun
    gridRect(ctx, -4.0, -0.7, 2.7, 1.7, p, '#78350f'); // wood stock
    gridRect(ctx, -1.3, -1.3, 3.8, 1.5, p, '#334155'); // receiver
    gridRect(ctx, 0.4, -1.1, 1.3, 0.5, p, '#94a3b8'); // chrome bolt
    gridRect(ctx, 2.5, -1.3, 6.0, 0.7, p, '#475569'); // long barrel
    gridRect(ctx, 2.5, -0.6, 4.6, 0.5, p, '#64748b'); // magazine tube
    gridRect(ctx, 3.2, -0.7, 2.4, 1.1, p, '#92400e'); // ribbed pump forend
    gridRect(ctx, 0.2, 0.2, 1.2, 0.8, p, '#1e293b'); // trigger guard
  } else if (weapon === 'rpg') {
    // Shoulder-fired RPG-7 Rocket Launcher
    gridRect(ctx, -5.8, -1.7, 1.4, 2.2, p, '#334155'); // flared rear exhaust cone
    gridRect(ctx, -4.4, -1.3, 10.6, 1.4, p, '#3f6212'); // olive launch tube
    gridRect(ctx, -1.6, -1.5, 4.0, 1.8, p, '#92400e'); // wooden heatshield grip
    gridRect(ctx, 0.2, -2.6, 1.4, 1.1, p, '#0f172a'); // optical sight
    gridRect(ctx, 1.4, 0.1, 1.2, 2.1, p, '#1e293b'); // pistol grip
    gridRect(ctx, -1.2, 0.1, 1.0, 1.8, p, '#1e293b'); // rear grip
    gridRect(ctx, 5.8, -1.6, 1.4, 2.0, p, '#4d7c0f'); // muzzle collar
    // Protruding RPG warhead rocket inside barrel
    gridRect(ctx, 7.0, -1.4, 2.0, 1.5, p, '#65a30d');
    gridRect(ctx, 8.6, -1.1, 1.1, 0.9, p, '#ef4444'); // red nose fuse
  } else if (weapon === 'knife') {
    // Realistic Bowie / Combat Knife
    gridRect(ctx, -0.4, -0.5, 2.0, 1.1, p, '#78350f'); // wrapped handle
    gridRect(ctx, -0.6, -0.6, 0.4, 1.3, p, '#475569'); // pommel
    gridRect(ctx, 1.6, -1.1, 0.6, 2.3, p, '#94a3b8'); // steel crossguard
    gridRect(ctx, 2.2, -0.8, 4.2, 1.3, p, '#cbd5e1'); // blade spine
    gridRect(ctx, 2.2, 0.1, 4.4, 0.5, p, '#f8fafc'); // razor edge
    gridRect(ctx, 6.2, -0.5, 1.1, 0.8, p, '#f1f5f9'); // clip-point tip
  } else if (weapon === 'baton') {
    // Heavy Wooden/Tactical Striking Club / Baton ("DONK!" Stick)
    gridRect(ctx, -0.5, -0.6, 1.8, 1.2, p, '#1e293b'); // dark grip handle
    gridRect(ctx, 1.2, -0.9, 0.6, 1.8, p, '#475569'); // guard ring
    gridRect(ctx, 1.8, -0.85, 5.2, 1.65, p, '#92400e'); // thick wooden club body
    gridRect(ctx, 2.0, -0.55, 4.7, 0.55, p, '#d97706'); // wood sheen
    gridRect(ctx, 6.8, -1.05, 1.3, 2.05, p, '#78350f'); // bulbous heavy hitting tip
  } else if (weapon === 'pan') {
    // Heavy Cast-Iron Frying Pan (Demir Tava)
    gridRect(ctx, -0.5, -0.55, 3.2, 1.1, p, '#0f172a'); // black skillet handle
    gridRect(ctx, 2.6, -0.65, 0.8, 1.3, p, '#64748b'); // steel rivet neck
    gridRect(ctx, 3.4, -2.6, 4.8, 5.2, p, '#1e293b'); // outer skillet rim
    gridRect(ctx, 3.8, -2.1, 4.0, 4.2, p, '#0f172a'); // deep cast-iron basin
    gridRect(ctx, 4.2, -1.6, 1.6, 1.0, p, '#475569'); // metallic highlight
  } else if (weapon === 'molotov') {
    // Green glass Molotov bottle + fiery orange liquid + burning rag wick
    gridRect(ctx, -0.4, -0.8, 2.8, 3.6, p, '#15803d'); // glass bottle body
    gridRect(ctx, 0.0, 0.5, 2.0, 2.0, p, '#ea580c'); // glowing fuel inside
    gridRect(ctx, 0.4, -2.4, 1.2, 1.7, p, '#16a34a'); // bottleneck
    gridRect(ctx, 0.2, -3.3, 1.6, 1.1, p, '#f8fafc'); // cloth rag
    const fl = (Math.floor(Date.now() * 0.02) % 2) * 0.4;
    gridRect(ctx, 0.2, -4.8 - fl, 1.6, 1.7, p, '#f97316'); // flame
    gridRect(ctx, 0.5, -5.2 - fl, 1.0, 1.0, p, '#fde047'); // bright flame core
  } else if (weapon === 'fire_extinguisher') {
    // Red pressurized fire extinguisher cylinder + black spray horn nozzle
    gridRect(ctx, -0.4, -1.8, 3.2, 5.2, p, '#dc2626'); // red canister
    gridRect(ctx, 0.0, -1.4, 0.8, 4.4, p, '#ef4444'); // highlight
    gridRect(ctx, 0.4, -2.9, 1.6, 1.2, p, '#94a3b8'); // brass/steel valve
    gridRect(ctx, -0.2, -3.2, 2.2, 0.6, p, '#0f172a'); // trigger lever
    gridRect(ctx, 1.8, -2.6, 2.6, 0.8, p, '#1e293b'); // hose to horn
    gridRect(ctx, 4.0, -3.1, 1.8, 1.8, p, '#0f172a'); // spray nozzle cone
  }

  ctx.restore();
}

export function drawTaserBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  time: number,
  attached = true
) {
  ctx.save();
  // Thin dark/copper taser probe wires (no full-beam lightning from gun; sparks wait on the probe pin until contact!)
  for (let w = 0; w < 2; w++) {
    const offset = w === 0 ? -3 : 3;
    ctx.strokeStyle = attached ? (w === 0 ? '#38bdf8' : '#94a3b8') : '#64748b';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x1, y1 + offset * 0.5);
    const segments = 5;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const sag = attached ? Math.sin(time * 40 + i + w) * 2 : Math.sin(t * Math.PI) * 5;
      ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + offset + sag);
    }
    ctx.lineTo(x2, y2 + offset);
    ctx.stroke();
  }

  // Probe pin (pim) at tip: electricity builds & crackles on the pin in flight, then erupts around victim on contact!
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(Math.round(x2 - 4), Math.round(y2 - 2), 8, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(Math.round(x2 + 2), Math.round(y2 - 1), 3, 2);

  const sparkCount = attached ? 7 : 3;
  const spread = attached ? 20 : 8;
  for (let s = 0; s < sparkCount; s++) {
    const sx = x2 + (Math.sin(time * 52 + s * 2.3) * 0.8 + (Math.random() - 0.5) * 0.6) * spread;
    const sy = y2 + (Math.cos(time * 48 + s * 3.1) * 0.8 + (Math.random() - 0.5) * 0.6) * spread;
    ctx.fillStyle = s % 2 === 0 ? '#38bdf8' : '#fde047';
    ctx.fillRect(Math.round(sx - 1.5), Math.round(sy - 1.5), 3, 3);
  }
  ctx.restore();
}

export function drawFruitChunk(ctx: CanvasRenderingContext2D, chunk: FruitChunk) {
  ctx.save();
  ctx.globalAlpha = Math.max(0.15, Math.min(1, chunk.life / (chunk.maxLife * 0.35)));
  ctx.translate(Math.round(chunk.x), Math.round(chunk.y));
  ctx.rotate(chunk.angle);
  const w = chunk.w;
  const h = chunk.h;
  px(ctx, -w / 2, -h / 2, w, h, chunk.skinColor);
  px(ctx, -w / 2 + 2, -h / 2 + 2, Math.max(3, w - 4), Math.max(3, h - 4), chunk.innerColor);
  px(ctx, -2, -1, 3, 3, chunk.seedColor);
  ctx.restore();
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  bottomY: number,
  text: string,
  tone: 'normal' | 'alert' | 'panic' | 'live' | 'police' | 'happy'
) {
  ctx.save();
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  const paddingX = 10;
  const maxWidth = 190;
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth - paddingX * 2) {
      if (cur) lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const lineH = 16;
  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width), 28);
  const bw = Math.round(textW + paddingX * 2);
  const bh = Math.round(lines.length * lineH + 10);

  const left = Math.round(x - bw / 2);
  const top = Math.round(bottomY - bh - 6);

  const bg =
    tone === 'panic'
      ? '#fef2f2'
      : tone === 'live'
        ? '#fff1f2'
        : tone === 'police'
          ? '#eff6ff'
          : tone === 'alert'
            ? '#fefce8'
            : '#ffffff';

  const border =
    tone === 'panic'
      ? '#ef4444'
      : tone === 'live'
        ? '#e11d48'
        : tone === 'police'
          ? '#2563eb'
          : tone === 'alert'
            ? '#ca8a04'
            : '#0f172a';

  ctx.fillStyle = bg;
  ctx.fillRect(left, top, bw, bh);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(left, top, bw, bh);

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(x - 5, top + bh);
  ctx.lineTo(x + 5, top + bh);
  ctx.lineTo(x, top + bh + 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 5, top + bh);
  ctx.lineTo(x, top + bh + 6);
  ctx.lineTo(x + 5, top + bh);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, top + 6 + idx * lineH);
  });

  ctx.restore();
}

export function drawWorldItem(
  ctx: CanvasRenderingContext2D,
  item: WorldItem,
  time: number,
  isSelected = false
) {
  ctx.save();
  ctx.translate(Math.round(item.x), Math.round(item.y));
  ctx.rotate(item.angle);
  if (item.facing === -1) {
    ctx.scale(-1, 1);
  }
  const w = item.width;
  const h = item.height;
  const x0 = -w / 2;
  const y0 = -h / 2;

  if (item.category === 'food') {
    const fk = item.kind as FoodKind;
    if (fk === 'burger' || fk === 'toxic_burger') {
      const toxic = fk === 'toxic_burger';
      px(ctx, x0, y0, w, h * 0.3, toxic ? '#65a30d' : '#d97706');
      px(ctx, x0 - 1, y0 + h * 0.3, w + 2, h * 0.2, toxic ? '#a855f7' : '#22c55e');
      px(ctx, x0, y0 + h * 0.5, w, h * 0.25, toxic ? '#365314' : '#78350f');
      px(ctx, x0, y0 + h * 0.75, w, h * 0.25, toxic ? '#4d7c0f' : '#b45309');
      if (toxic && Math.floor(time * 5) % 2 === 0) {
        px(ctx, -4, y0 - 6, 3, 3, '#84cc16');
        px(ctx, 4, y0 - 8, 3, 3, '#a3e635');
      }
    } else if (fk === 'apple') {
      px(ctx, x0 + 2, y0 + 3, w - 4, h - 4, '#dc2626');
      px(ctx, x0 + 5, y0 + 5, 5, 5, '#fca5a5');
      px(ctx, -1, y0, 3, 5, '#16a34a');
    } else if (fk === 'sandwich') {
      px(ctx, x0, y0, w, h * 0.32, '#fde68a');
      px(ctx, x0, y0 + h * 0.32, w, h * 0.2, '#22c55e');
      px(ctx, x0, y0 + h * 0.52, w, h * 0.18, '#facc15');
      px(ctx, x0, y0 + h * 0.7, w, h * 0.3, '#f59e0b');
    } else if (fk === 'ramen') {
      // Ceramic bowl + warm broth + wavy noodles + half egg + chopsticks + rising steam
      px(ctx, x0 + 2, y0 + h * 0.42, w - 4, h * 0.52, '#dc2626'); // red lacquer bowl
      px(ctx, x0 + 5, y0 + h * 0.88, w - 10, h * 0.12, '#7f1d1d'); // bowl foot
      px(ctx, x0 + 1, y0 + h * 0.34, w - 2, h * 0.16, '#1e293b'); // dark rim
      px(ctx, x0 + 3, y0 + h * 0.24, w - 6, h * 0.18, '#fbbf24'); // golden noodles & broth
      px(ctx, x0 + 5, y0 + h * 0.2, 6, 4, '#f59e0b');
      px(ctx, x0 + w * 0.55, y0 + h * 0.16, 7, 6, '#f8fafc'); // boiled egg white
      px(ctx, x0 + w * 0.58, y0 + h * 0.18, 3, 3, '#f97316'); // egg yolk
      px(ctx, x0 + 8, y0 + h * 0.22, 4, 3, '#22c55e'); // green onion
      // Chopsticks resting across bowl
      px(ctx, x0 - 2, y0 + h * 0.18, w + 4, 2, '#d97706');
      px(ctx, x0 - 1, y0 + h * 0.24, w + 3, 2, '#b45309');
      // Gentle rising steam pixels
      const steamShift = Math.floor(time * 4) % 3;
      px(ctx, x0 + 7, y0 - 2 - steamShift, 2, 3, 'rgba(248,250,252,0.72)');
      px(ctx, x0 + w - 9, y0 - 4 - ((steamShift + 1) % 3), 2, 3, 'rgba(248,250,252,0.62)');
    } else if (fk === 'chips') {
      const bagColor = item.packColor ?? '#ef4444';
      px(ctx, x0, y0, w, h * 0.16, '#e2e8f0'); // crimped foil top
      px(ctx, x0, y0 + h * 0.84, w, h * 0.16, '#e2e8f0'); // crimped foil bottom
      px(ctx, x0 + 1, y0 + h * 0.16, w - 2, h * 0.68, bagColor); // foil bag body
      px(ctx, x0 + 3, y0 + h * 0.22, 3, h * 0.54, 'rgba(255,255,255,0.28)'); // highlight sheen
      px(ctx, x0 + 2, y0 + h * 0.36, w - 4, h * 0.26, '#fef08a'); // golden label band
      px(ctx, x0 + w * 0.34, y0 + h * 0.43, w * 0.32, h * 0.12, '#b45309'); // chip mark
    } else if (fk === 'kfc_bucket') {
      // Peeking golden crispy drumsticks on top of bucket
      px(ctx, x0 + 4, y0 + 2, 10, 12, '#d97706');
      px(ctx, x0 + 6, y0 + 1, 5, 6, '#f59e0b');
      px(ctx, x0 + w * 0.44, y0, 11, 13, '#b45309');
      px(ctx, x0 + w * 0.48, y0 + 2, 5, 5, '#fbbf24');
      px(ctx, x0 + w - 13, y0 + 3, 9, 11, '#d97706');
      // Red & White striped KFC Bucket body
      px(ctx, x0 + 2, y0 + 11, w - 4, h - 11, '#f8fafc');
      px(ctx, x0 + 2, y0 + 11, 6, h - 11, '#dc2626');
      px(ctx, x0 + w * 0.42, y0 + 11, 6, h - 11, '#dc2626');
      px(ctx, x0 + w - 8, y0 + 11, 6, h - 11, '#dc2626');
      px(ctx, x0, y0 + 10, w, 5, '#b91c1c'); // red rim
      px(ctx, x0 + 5, y0 + 20, w - 10, 9, '#0f172a'); // KFC badge band
      px(ctx, x0 + 9, y0 + 22, w - 18, 5, '#f8fafc');
    } else if (fk === 'fried_chicken') {
      // Crispy golden drumstick + protruding bone tip
      px(ctx, x0 + 1, y0 + 4, w * 0.65, h - 6, '#b45309');
      px(ctx, x0 + 3, y0 + 2, w * 0.56, h - 4, '#d97706');
      px(ctx, x0 + 6, y0 + 5, w * 0.34, 4, '#fbbf24'); // crispy highlight
      px(ctx, x0 + w * 0.64, y0 + h * 0.36, w * 0.28, h * 0.26, '#f8fafc'); // bone shaft
      px(ctx, x0 + w * 0.84, y0 + h * 0.24, 5, h * 0.52, '#e2e8f0'); // bone knob
    } else if (fk === 'poison_pill') {
      // Direct Two-Tone Toxic Poison Pill Capsule
      px(ctx, x0 + 1, y0 + 2, w * 0.52, h - 4, '#9333ea'); // purple toxic half
      px(ctx, x0 + 3, y0 + 4, w * 0.35, 3, '#c084fc'); // capsule shine
      px(ctx, x0 + w * 0.52, y0 + 2, w * 0.44, h - 4, '#f8fafc'); // white half
      px(ctx, x0 + w * 0.62, y0 + h * 0.36, 4, 4, '#dc2626'); // red poison skull dot
      if (Math.floor(time * 5) % 2 === 0) {
        px(ctx, -3, y0 - 5, 3, 3, '#a855f7');
        px(ctx, 4, y0 - 6, 2, 2, '#84cc16');
      }
    }
  } else if (item.category === 'drink') {
    const dk = item.kind as DrinkKind;
    if (dk === 'cola') {
      px(ctx, x0, y0 + h * 0.14, w, h * 0.86, '#dc2626'); // Classic red soda can
      px(ctx, x0 + 1, y0, w - 2, h * 0.16, '#cbd5e1'); // Silver lid
      px(ctx, x0 + 1, y0 + h * 0.9, w - 2, h * 0.1, '#94a3b8'); // Bottom rim
      px(ctx, x0, y0 + h * 0.44, w, h * 0.16, '#f8fafc'); // Crisp white wave band
      px(ctx, x0 + w * 0.2, y0 + h * 0.24, 3, h * 0.56, 'rgba(255,255,255,0.28)');
    } else if (dk === 'water') {
      px(ctx, x0 + w * 0.2, y0, w * 0.6, h * 0.18, '#2563eb');
      px(ctx, x0, y0 + h * 0.18, w, h * 0.82, '#bae6fd');
      px(ctx, x0 + w * 0.14, y0 + h * 0.4, w * 0.72, h * 0.32, '#0284c7');
    } else if (dk === 'suspicious_drink') {
      // Looks like a water bottle, but has a tiny poison pill capsule inside!
      px(ctx, x0 + w * 0.2, y0, w * 0.6, h * 0.18, '#475569');
      px(ctx, x0, y0 + h * 0.18, w, h * 0.82, '#bae6fd');
      px(ctx, x0 + w * 0.12, y0 + h * 0.38, w * 0.76, h * 0.32, '#7dd3fc');
      // Floating two-tone poison pill inside the bottle
      px(ctx, x0 + w * 0.3, y0 + h * 0.68, w * 0.22, h * 0.16, '#f8fafc');
      px(ctx, x0 + w * 0.52, y0 + h * 0.68, w * 0.22, h * 0.16, '#9333ea');
      if (Math.floor(time * 4) % 2 === 0) {
        px(ctx, x0 + w * 0.42, y0 + h * 0.5, 2, 2, '#a855f7');
      }
    } else if (dk === 'toxic_cola') {
      px(ctx, x0, y0, w, h, '#581c87');
      px(ctx, x0, y0, w, h * 0.18, '#cbd5e1');
      px(ctx, x0 + w * 0.14, y0 + h * 0.3, w * 0.72, h * 0.3, '#84cc16');
    } else if (dk === 'energy_drink') {
      px(ctx, x0, y0, w, h, '#0f172a');
      px(ctx, x0, y0, w, h * 0.18, '#38bdf8');
      px(ctx, x0 + w * 0.25, y0 + h * 0.3, w * 0.32, h * 0.36, '#facc15');
    }
  } else if (item.category === 'weapon') {
    const wk = item.kind as WeaponKind;
    if (wk === 'pistol_9mm') {
      px(ctx, x0, y0, w, h * 0.32, '#334155');
      px(ctx, x0 + w * 0.25, y0 + h * 0.04, w * 0.2, h * 0.12, '#64748b');
      px(ctx, x0 + w * 0.04, y0 + h * 0.32, w * 0.86, h * 0.18, '#1e293b');
      px(ctx, x0 + w * 0.08, y0 + h * 0.5, w * 0.28, h * 0.5, '#0f172a');
      px(ctx, x0 + w * 0.36, y0 + h * 0.5, w * 0.24, h * 0.2, '#334155');
    } else if (wk === 'revolver') {
      px(ctx, x0 + w * 0.32, y0, w * 0.68, h * 0.28, '#cbd5e1');
      px(ctx, x0 + w * 0.12, y0 + h * 0.04, w * 0.3, h * 0.38, '#64748b');
      px(ctx, x0 + w * 0.02, y0 + h * 0.4, w * 0.24, h * 0.6, '#78350f');
      px(ctx, x0 + w * 0.26, y0 + h * 0.4, w * 0.2, h * 0.2, '#475569');
    } else if (wk === 'rifle_ak') {
      px(ctx, x0, y0 + h * 0.24, w * 0.25, h * 0.42, '#92400e');
      px(ctx, x0 + w * 0.25, y0 + h * 0.12, w * 0.34, h * 0.34, '#1e293b');
      px(ctx, x0 + w * 0.59, y0 + h * 0.16, w * 0.2, h * 0.28, '#b45309');
      px(ctx, x0 + w * 0.79, y0 + h * 0.14, w * 0.21, h * 0.16, '#334155');
      px(ctx, x0 + w * 0.48, y0 + h * 0.46, w * 0.14, h * 0.54, '#b45309');
    } else if (wk === 'shotgun') {
      px(ctx, x0, y0 + h * 0.24, w * 0.25, h * 0.42, '#78350f');
      px(ctx, x0 + w * 0.25, y0 + h * 0.14, w * 0.28, h * 0.32, '#334155');
      px(ctx, x0 + w * 0.53, y0 + h * 0.14, w * 0.47, h * 0.18, '#475569');
      px(ctx, x0 + w * 0.58, y0 + h * 0.32, w * 0.22, h * 0.22, '#92400e');
    } else if (wk === 'rpg') {
      px(ctx, x0, y0 + h * 0.14, w * 0.12, h * 0.48, '#334155'); // rear venturi cone
      px(ctx, x0 + w * 0.12, y0 + h * 0.2, w * 0.62, h * 0.34, '#3f6212'); // main tube
      px(ctx, x0 + w * 0.28, y0 + h * 0.16, w * 0.26, h * 0.42, '#92400e'); // wood shield
      px(ctx, x0 + w * 0.42, y0 + h * 0.54, w * 0.1, h * 0.44, '#1e293b'); // pistol grip
      px(ctx, x0 + w * 0.72, y0 + h * 0.12, w * 0.18, h * 0.5, '#65a30d'); // warhead body
      px(ctx, x0 + w * 0.9, y0 + h * 0.22, w * 0.1, h * 0.3, '#ef4444'); // warhead tip
    } else if (wk === 'knife') {
      px(ctx, x0, y0 + h * 0.24, w * 0.28, h * 0.36, '#78350f');
      px(ctx, x0 + w * 0.28, y0 + h * 0.06, w * 0.08, h * 0.72, '#94a3b8');
      px(ctx, x0 + w * 0.36, y0 + h * 0.2, w * 0.64, h * 0.34, '#cbd5e1');
      px(ctx, x0 + w * 0.36, y0 + h * 0.44, w * 0.64, h * 0.12, '#f8fafc');
    } else if (wk === 'baton') {
      px(ctx, x0, y0 + h * 0.3, w * 0.24, h * 0.4, '#1e293b');
      px(ctx, x0 + w * 0.24, y0 + h * 0.16, w * 0.08, h * 0.68, '#64748b');
      px(ctx, x0 + w * 0.32, y0 + h * 0.2, w * 0.56, h * 0.58, '#92400e');
      px(ctx, x0 + w * 0.34, y0 + h * 0.26, w * 0.5, h * 0.18, '#d97706');
      px(ctx, x0 + w * 0.84, y0 + h * 0.1, w * 0.16, h * 0.8, '#78350f');
    } else if (wk === 'pan') {
      // Heavy Cast-Iron Frying Pan (Demir Tava)
      px(ctx, x0, y0 + h * 0.36, w * 0.42, h * 0.24, '#0f172a'); // handle
      px(ctx, x0 + w * 0.06, y0 + h * 0.42, w * 0.08, h * 0.1, '#64748b'); // hang hole
      px(ctx, x0 + w * 0.4, y0 + h * 0.34, w * 0.08, h * 0.28, '#475569'); // collar
      px(ctx, x0 + w * 0.46, y0 + h * 0.14, w * 0.54, h * 0.72, '#1e293b'); // outer rim
      px(ctx, x0 + w * 0.52, y0 + h * 0.22, w * 0.42, h * 0.56, '#0f172a'); // skillet dish
      px(ctx, x0 + w * 0.48, y0 + h * 0.16, w * 0.48, h * 0.08, '#94a3b8'); // steel top sheen
    } else if (wk === 'molotov') {
      // Green glass Molotov cocktail bottle with fuel & lit rag flame
      px(ctx, x0 + w * 0.24, y0 + h * 0.36, w * 0.52, h * 0.64, '#15803d'); // bottle body
      px(ctx, x0 + w * 0.3, y0 + h * 0.56, w * 0.4, h * 0.38, '#ea580c'); // glowing fuel
      px(ctx, x0 + w * 0.34, y0 + h * 0.42, w * 0.1, h * 0.48, '#4ade80'); // glass highlight
      px(ctx, x0 + w * 0.36, y0 + h * 0.18, w * 0.28, h * 0.22, '#16a34a'); // bottle neck
      px(ctx, x0 + w * 0.34, y0 + h * 0.1, w * 0.32, h * 0.12, '#f8fafc'); // soaked rag
      const flick = Math.floor(time * 14) % 2 === 0;
      px(ctx, x0 + w * 0.3, y0 - (flick ? 6 : 4), w * 0.4, 8, '#f97316'); // orange flame
      px(ctx, x0 + w * 0.38, y0 - (flick ? 8 : 5), w * 0.24, 5, '#fde047'); // yellow tip
    } else if (wk === 'fire_extinguisher') {
      // Red pressurized Fire Extinguisher canister with valve & black horn nozzle pointing +X (right)
      px(ctx, x0 + w * 0.16, y0 + h * 0.26, w * 0.46, h * 0.72, '#dc2626'); // cylinder
      px(ctx, x0 + w * 0.22, y0 + h * 0.32, w * 0.1, h * 0.6, '#ef4444'); // highlight
      px(ctx, x0 + w * 0.16, y0 + h * 0.52, w * 0.46, h * 0.14, '#fef08a'); // safety label band
      px(ctx, x0 + w * 0.28, y0 + h * 0.1, w * 0.22, h * 0.18, '#94a3b8'); // valve block
      px(ctx, x0 + w * 0.18, y0 + h * 0.04, w * 0.32, h * 0.08, '#0f172a'); // squeeze trigger
      px(ctx, x0 + w * 0.46, y0 + h * 0.16, w * 0.38, h * 0.1, '#1e293b'); // spray hose
      px(ctx, x0 + w * 0.78, y0 + h * 0.08, w * 0.22, h * 0.26, '#0f172a'); // flared nozzle horn
      if (item.extinguisherActive) {
        const j = (Math.floor(time * 24) % 3) * 3;
        px(ctx, x0 + w, y0 + h * 0.06, 14 + j, h * 0.32, 'rgba(248, 250, 252, 0.85)');
        px(ctx, x0 + w + 8, y0 + h * 0.0, 18 + j, h * 0.44, 'rgba(186, 230, 253, 0.55)');
      }
    }
  } else if (item.category === 'prop') {
    const pk = item.kind as PropKind;
    if (pk === 'crate') {
      px(ctx, x0, y0, w, h, '#92400e');
      px(ctx, x0 + 4, y0 + 4, w - 8, h - 8, '#b45309');
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(x0 + 4, y0 + 4, w - 8, h - 8);
      ctx.beginPath();
      ctx.moveTo(x0 + 5, y0 + 5);
      ctx.lineTo(x0 + w - 5, y0 + h - 5);
      ctx.stroke();
    } else if (pk === 'game_console') {
      const on = item.powered !== false;
      px(ctx, x0, y0 + h * 0.28, w, h * 0.72, '#0f172a'); // sleek console deck
      px(ctx, x0 + 3, y0 + h * 0.34, w - 6, 4, '#334155'); // vent slot
      px(ctx, x0 + 5, y0 + h * 0.65, 16, 4, on ? '#22d3ee' : '#475569'); // RGB LED bar
      px(ctx, x0 + w - 9, y0 + h * 0.64, 4, 4, on ? '#4ade80' : '#ef4444'); // power LED
      // Wireless Gamepad resting on top
      px(ctx, x0 + 9, y0, w - 18, h * 0.36, '#e2e8f0');
      px(ctx, x0 + 7, y0 + 3, 6, h * 0.34, '#cbd5e1');
      px(ctx, x0 + w - 13, y0 + 3, 6, h * 0.34, '#cbd5e1');
      px(ctx, x0 + 13, y0 + 3, 3, 3, '#334155'); // D-pad
      px(ctx, x0 + w - 16, y0 + 3, 3, 3, '#3b82f6'); // action buttons
    } else if (pk === 'television') {
      const on = item.powered !== false;
      px(ctx, x0, y0, w, h - 8, '#1e293b'); // bezel frame
      px(ctx, x0 + w * 0.42, y0 + h - 8, w * 0.16, 6, '#334155'); // stand neck
      px(ctx, x0 + w * 0.25, y0 + h - 3, w * 0.5, 3, '#475569'); // stand base
      if (on) {
        px(ctx, x0 + 4, y0 + 4, w - 8, h - 16, '#0284c7'); // lit screen
        const shift = Math.floor(time * 5) % 4;
        px(ctx, x0 + 6 + shift * 3, y0 + 8, 12, 10, '#facc15'); // animated pixel character on screen
        px(ctx, x0 + 24, y0 + 12, 14, 14, '#fb7185');
        px(ctx, x0 + 6, y0 + h - 20, w - 12, 5, '#16a34a'); // pixel game ground
        if (Math.floor(time * 8) % 2 === 0) {
          px(ctx, x0 + w - 10, y0 + 6, 4, 4, '#ef4444');
        }
      } else {
        px(ctx, x0 + 4, y0 + 4, w - 8, h - 16, '#0f172a');
      }
      px(ctx, x0 + w - 8, y0 + h - 10, 3, 2, on ? '#4ade80' : '#ef4444');
    } else if (pk === 'table') {
      // Sturdy wooden tabletop & four legs
      px(ctx, x0, y0, w, 10, '#b45309');
      px(ctx, x0, y0, w, 4, '#d97706');
      px(ctx, x0 + 4, y0 + 10, w - 8, 4, '#78350f');
      px(ctx, x0 + 8, y0 + 10, 8, h - 10, '#78350f');
      px(ctx, x0 + w - 16, y0 + 10, 8, h - 10, '#78350f');
    } else if (pk === 'chair') {
      // Wooden pixel chair
      px(ctx, x0 + 2, y0, 7, h * 0.56, '#92400e'); // backrest
      px(ctx, x0 + 2, y0 + h * 0.52, w - 4, 8, '#b45309'); // seat
      px(ctx, x0 + 4, y0 + h * 0.6, 6, h * 0.4, '#78350f'); // back leg
      px(ctx, x0 + w - 10, y0 + h * 0.6, 6, h * 0.4, '#78350f'); // front leg
    } else if (pk === 'brick_wall') {
      // Red brick masonry wall block
      px(ctx, x0, y0, w, h, '#94a3b8'); // mortar background
      const rows = 6;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const y = y0 + r * rh + 1.5;
        const offset = r % 2 === 0 ? 0 : w * 0.25;
        px(ctx, x0 + 1.5, y, w * 0.46 - offset * 0.3, rh - 3, r % 2 === 0 ? '#b91c1c' : '#991b1b');
        px(ctx, x0 + w * 0.5 - offset * 0.3, y, w * 0.48 + offset * 0.3 - 1.5, rh - 3, r % 2 === 0 ? '#dc2626' : '#b91c1c');
      }
    } else if (pk === 'wood_wall') {
      // Vertical timber planks + cross-beams
      px(ctx, x0, y0, w, h, '#78350f');
      const planks = 3;
      const pw = w / planks;
      for (let i = 0; i < planks; i++) {
        px(ctx, x0 + i * pw + 2, y0 + 2, pw - 4, h - 4, i % 2 === 0 ? '#a16207' : '#92400e');
      }
      px(ctx, x0, y0 + 8, w, 7, '#5c280b');
      px(ctx, x0, y0 + h - 15, w, 7, '#5c280b');
    } else if (pk === 'lamp') {
      const on = item.powered !== false;
      if (on) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.beginPath();
        ctx.moveTo(x0 + 4, y0 + 18);
        ctx.lineTo(x0 + w - 4, y0 + 18);
        ctx.lineTo(x0 + w + 24, y0 + h);
        ctx.lineTo(x0 - 24, y0 + h);
        ctx.closePath();
        ctx.fill();
      }
      px(ctx, x0 + w * 0.42, y0 + 18, 4, h - 22, '#64748b'); // pole
      px(ctx, x0 + 4, y0 + h - 5, w - 8, 5, '#334155'); // weighted base
      px(ctx, x0 + 2, y0, w - 4, 20, on ? '#fef08a' : '#94a3b8'); // shade
      px(ctx, x0, y0 + 16, w, 4, on ? '#facc15' : '#64748b');
    } else if (pk === 'concrete_block') {
      px(ctx, x0, y0, w, h, '#475569');
      px(ctx, x0 + 2, y0 + 2, w - 4, 5, '#94a3b8');
      px(ctx, x0 + 8, y0 + h * 0.5, 10, 4, '#334155');
      px(ctx, x0 + w * 0.5 - 5, y0 + h * 0.5, 10, 4, '#334155');
      px(ctx, x0 + w - 18, y0 + h * 0.5, 10, 4, '#334155');
    } else if (pk === 'bomb') {
      // Heavy iron explosive bomb with glowing hazard stripe and sizzling fuse
      px(ctx, x0 + 4, y0 + 8, w - 8, h - 8, '#1e293b');
      px(ctx, x0 + 2, y0 + 11, w - 4, h - 14, '#0f172a');
      px(ctx, x0 + 6, y0 + 11, 5, 5, '#475569');
      // Red danger stripe
      const blink = item.fuseTimer !== undefined && Math.floor(time * 12) % 2 === 0;
      px(ctx, x0 + 3, y0 + h * 0.56, w - 6, 4, blink ? '#fde047' : '#dc2626');
      // Fuse cap & cord
      px(ctx, -4, y0 + 4, 8, 5, '#64748b');
      px(ctx, -1, y0 - 1, 3, 6, '#a16207');
      if (item.fuseTimer !== undefined || Math.floor(time * 4) % 2 === 0) {
        px(ctx, -3, y0 - 5, 6, 4, item.fuseTimer !== undefined ? '#fde047' : '#f97316');
        if (item.fuseTimer !== undefined) {
          px(ctx, 2, y0 - 8, 3, 3, '#ef4444');
        }
      }
    } else if (pk === 'turret') {
      // Auto Headshot Turret: armored tripod + rotating head-tracking barrel + laser sensor
      // Tripod legs
      px(ctx, x0 + 3, y0 + h - 14, 6, 14, '#334155');
      px(ctx, x0 + w - 9, y0 + h - 14, 6, 14, '#334155');
      px(ctx, -3, y0 + h - 16, 6, 16, '#1e293b');
      // Armored base mount
      px(ctx, x0 + 6, y0 + h * 0.42, w - 12, 10, '#475569');
      px(ctx, x0 + 10, y0 + h * 0.36, w - 20, 6, '#64748b');
      // Rotating turret head & barrel aiming toward target head
      const aimAng = item.turretAngle ?? 0;
      ctx.save();
      ctx.translate(0, y0 + h * 0.34);
      ctx.rotate(aimAng);
      // Turret housing
      px(ctx, -10, -9, 20, 16, '#1e293b');
      px(ctx, -8, -7, 16, 5, '#475569');
      // Heavy precision barrel
      px(ctx, 8, -4, 18, 6, '#0f172a');
      px(ctx, 10, -2.5, 15, 2.5, '#94a3b8');
      px(ctx, 24, -5, 4, 8, '#334155'); // muzzle brake
      // Red laser eye & active indicator LED
      const locked = item.turretTargetId != null;
      px(ctx, 4, -7, 5, 4, locked ? '#ef4444' : '#38bdf8');
      if (locked) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(28, -1);
        ctx.lineTo(140, -1);
        ctx.stroke();
      }
      ctx.restore();
    } else if (pk === 'spike_trap') {
      // Heavy steel floor spike trap with sharp metallic blades
      px(ctx, x0, y0 + h - 5, w, 5, '#1e293b'); // dark steel plate
      px(ctx, x0 + 2, y0 + h - 4, w - 4, 2, '#eab308'); // hazard caution stripe
      const spikeCount = 5;
      const step = (w - 8) / spikeCount;
      for (let i = 0; i < spikeCount; i++) {
        const sx = x0 + 4 + i * step;
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(sx, y0 + h - 5);
        ctx.lineTo(sx + step * 0.5, y0);
        ctx.lineTo(sx + step, y0 + h - 5);
        ctx.closePath();
        ctx.fill();
        px(ctx, sx + step * 0.42, y0 + 2, 2, h - 7, '#f8fafc');
      }
    }

    // Permanent surface cracks etched into damaged walls/blocks/crates
    if (
      item.maxHp &&
      item.hp < item.maxHp * 0.88 &&
      (pk === 'brick_wall' || pk === 'wood_wall' || pk === 'concrete_block' || pk === 'crate')
    ) {
      const dmgRatio = 1 - item.hp / item.maxHp;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = dmgRatio > 0.5 ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x0 + w * 0.22, y0 + h * 0.18);
      ctx.lineTo(x0 + w * 0.45, y0 + h * 0.44);
      ctx.lineTo(x0 + w * 0.34, y0 + h * 0.72);
      if (dmgRatio > 0.35) {
        ctx.moveTo(x0 + w * 0.45, y0 + h * 0.44);
        ctx.lineTo(x0 + w * 0.76, y0 + h * 0.58);
        ctx.lineTo(x0 + w * 0.84, y0 + h * 0.85);
      }
      ctx.stroke();
    }
  } else if (item.category === 'gear') {
    if (item.kind === 'flower') {
      // Pixel Flower Bouquet item
      px(ctx, x0 + w * 0.42, y0 + h * 0.45, w * 0.16, h * 0.52, '#16a34a');
      px(ctx, x0 + w * 0.28, y0 + h * 0.56, w * 0.44, h * 0.28, '#fde68a');
      px(ctx, x0 + w * 0.3, y0 + h * 0.64, w * 0.4, h * 0.08, '#f43f5e');
      px(ctx, x0 + w * 0.14, y0 + h * 0.18, w * 0.28, h * 0.28, '#fb7185');
      px(ctx, x0 + w * 0.54, y0 + h * 0.16, w * 0.3, h * 0.3, '#facc15');
      px(ctx, x0 + w * 0.34, y0 + h * 0.04, w * 0.28, h * 0.26, '#38bdf8');
    } else if (item.kind === 'pompom_hat') {
      px(ctx, x0 + w * 0.12, y0 + h * 0.35, w * 0.76, h * 0.55, '#ef4444');
      px(ctx, x0 + w * 0.08, y0 + h * 0.72, w * 0.84, h * 0.22, '#f8fafc');
      px(ctx, x0 + w * 0.16, y0 + h * 0.48, w * 0.68, h * 0.12, '#f8fafc');
      px(ctx, x0 + w * 0.32, y0 + h * 0.05, w * 0.36, h * 0.32, '#fef08a');
    } else if (item.kind === 'tshirt') {
      px(ctx, x0 + w * 0.12, y0 + h * 0.15, w * 0.76, h * 0.8, '#38bdf8');
      px(ctx, x0 + w * 0.32, y0 + h * 0.1, w * 0.36, h * 0.16, '#0284c7');
      px(ctx, x0, y0 + h * 0.2, w * 0.2, h * 0.35, '#0284c7');
      px(ctx, x0 + w * 0.8, y0 + h * 0.2, w * 0.2, h * 0.35, '#0284c7');
    } else if (item.kind === 'pants') {
      px(ctx, x0 + w * 0.15, y0 + h * 0.1, w * 0.7, h * 0.35, '#1e3a8a');
      px(ctx, x0 + w * 0.15, y0 + h * 0.42, w * 0.32, h * 0.54, '#1d4ed8');
      px(ctx, x0 + w * 0.53, y0 + h * 0.42, w * 0.32, h * 0.54, '#1d4ed8');
    } else if (item.kind === 'banana_peel') {
      // Classic splayed bright-yellow pixel Banana Peel (never a jacket!)
      px(ctx, x0 + w * 0.42, y0 + h * 0.04, w * 0.16, h * 0.22, '#78350f'); // dark brown stem nub
      // Left splayed peel petal
      px(ctx, x0 + w * 0.04, y0 + h * 0.52, w * 0.38, h * 0.36, '#eab308');
      px(ctx, x0 + w * 0.12, y0 + h * 0.38, w * 0.32, h * 0.36, '#fde047');
      px(ctx, x0 + w * 0.04, y0 + h * 0.72, w * 0.14, h * 0.16, '#713f12'); // brown curl tip
      // Center-front splayed peel petal
      px(ctx, x0 + w * 0.34, y0 + h * 0.26, w * 0.32, h * 0.58, '#facc15');
      px(ctx, x0 + w * 0.40, y0 + h * 0.44, w * 0.20, h * 0.36, '#fef9c3'); // inner pale banana flesh
      // Right splayed peel petal
      px(ctx, x0 + w * 0.58, y0 + h * 0.52, w * 0.38, h * 0.36, '#eab308');
      px(ctx, x0 + w * 0.56, y0 + h * 0.36, w * 0.30, h * 0.36, '#fde047');
      px(ctx, x0 + w * 0.82, y0 + h * 0.72, w * 0.14, h * 0.16, '#713f12'); // brown curl tip
    } else {
      // Cozy Pixel Winter Jacket item
      px(ctx, x0 + w * 0.14, y0 + h * 0.18, w * 0.72, h * 0.8, '#ea580c');
      px(ctx, x0, y0 + h * 0.22, w * 0.22, h * 0.62, '#c2410c');
      px(ctx, x0 + w * 0.78, y0 + h * 0.22, w * 0.22, h * 0.62, '#c2410c');
      px(ctx, x0 + w * 0.22, y0, w * 0.56, h * 0.24, '#f8fafc');
      px(ctx, x0 + w * 0.46, y0 + h * 0.22, w * 0.08, h * 0.74, '#fed7aa');
    }
  } else if (item.category === 'medical') {
    const mk = item.kind as MedicalKind;
    if (mk === 'medkit') {
      // Crisp pixel First Aid Kit box with red cross
      px(ctx, x0 + w * 0.25, y0, w * 0.5, h * 0.16, '#475569'); // carry handle
      px(ctx, x0, y0 + h * 0.16, w, h * 0.84, '#f8fafc'); // white case
      px(ctx, x0, y0 + h * 0.16, w, h * 0.12, '#cbd5e1'); // lid rim
      px(ctx, x0 + w * 0.41, y0 + h * 0.34, w * 0.18, h * 0.48, '#ef4444'); // vertical cross
      px(ctx, x0 + w * 0.24, y0 + h * 0.49, w * 0.52, h * 0.18, '#ef4444'); // horizontal cross
    } else if (mk === 'eye_drops') {
      // Compact small Eye Drops bottle: pointy triangle nozzle on top + crisp eye symbol in middle
      // Pointy triangle dropper tip at top
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.lineTo(-w * 0.24, y0 + h * 0.27);
      ctx.lineTo(w * 0.24, y0 + h * 0.27);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Collar ring
      px(ctx, x0 + w * 0.22, y0 + h * 0.26, w * 0.56, h * 0.1, '#0284c7');
      // Small white bottle body
      px(ctx, x0 + w * 0.12, y0 + h * 0.36, w * 0.76, h * 0.64, '#f8fafc');
      px(ctx, x0 + w * 0.74, y0 + h * 0.36, w * 0.14, h * 0.64, '#cbd5e1');
      px(ctx, x0 + w * 0.12, y0 + h * 0.9, w * 0.76, h * 0.1, '#94a3b8');
      // Center eye symbol (eyelids + white sclera + blue iris + dark pupil)
      const eyeCy = y0 + h * 0.64;
      px(ctx, -4.5, eyeCy - 1.5, 9, 3, '#0369a1');
      px(ctx, -3, eyeCy - 2.5, 6, 5, '#0369a1');
      px(ctx, -3, eyeCy - 1.5, 6, 3, '#ffffff');
      px(ctx, -1.5, eyeCy - 1.5, 3, 3, '#38bdf8');
      px(ctx, -0.8, eyeCy - 0.8, 1.6, 1.6, '#0f172a');
    } else if (mk === 'flu_syrup') {
      // Compact small Flu Syrup bottle: small rectangle cap on top + tall/long square in middle
      // Small rectangle cap on top
      px(ctx, -3, y0, 6, h * 0.15, '#f8fafc');
      px(ctx, -3, y0 + h * 0.12, 6, h * 0.05, '#94a3b8');
      // Short bottle neck
      px(ctx, -2, y0 + h * 0.17, 4, h * 0.08, '#92400e');
      // Small amber syrup bottle body
      px(ctx, x0 + w * 0.12, y0 + h * 0.25, w * 0.76, h * 0.75, '#78350f');
      px(ctx, x0 + w * 0.18, y0 + h * 0.28, w * 0.14, h * 0.66, '#b45309');
      // Tall/long square emblem right in the middle
      px(ctx, -4, y0 + h * 0.36, 8, h * 0.52, '#34d399');
      px(ctx, -3, y0 + h * 0.4, 6, h * 0.44, '#065f46');
      px(ctx, -2, y0 + h * 0.44, 4, h * 0.36, '#a7f3d0');
    } else {
      const liquidColor =
        mk === 'acid_syringe'
          ? '#84cc16'
          : mk === 'heal_syringe'
            ? '#38bdf8'
            : mk === 'anesthesia_syringe'
              ? '#a855f7'
              : mk === 'flu_syringe'
                ? '#f59e0b'
                : mk === 'eye_irritant_syringe'
                  ? '#fb7185'
                  : '#e11d48';
      px(ctx, x0 + w * 0.35, y0, w * 0.3, h * 0.2, '#94a3b8'); // plunger top
      px(ctx, x0 + w * 0.25, y0 + h * 0.2, w * 0.5, h * 0.6, '#f8fafc'); // glass barrel outer
      px(ctx, x0 + w * 0.32, y0 + h * 0.3, w * 0.36, h * 0.45, liquidColor); // liquid inside
      px(ctx, x0 + w * 0.42, y0 + h * 0.8, w * 0.16, h * 0.2, '#cbd5e1'); // needle
    }
  }

  // Pinned / Frozen indicator dot in corner
  if (item.pinned) {
    px(ctx, x0 + w - 7, y0 + 2, 5, 5, '#f59e0b');
    px(ctx, x0 + w - 6, y0 + 3, 3, 3, '#fef08a');
  }

  // Multi-select highlight frame
  if (isSelected) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x0 - 3, y0 - 3, w + 6, h + 6);
    px(ctx, x0 - 5, y0 - 5, 4, 4, '#38bdf8');
    px(ctx, x0 + w + 1, y0 - 5, 4, 4, '#38bdf8');
    px(ctx, x0 - 5, y0 + h + 1, 4, 4, '#38bdf8');
    px(ctx, x0 + w + 1, y0 + h + 1, 4, 4, '#38bdf8');
  }

  ctx.restore();
}

export function drawFirePatch(ctx: CanvasRenderingContext2D, fire: FirePatch, time: number) {
  // Note: fire.tag === 'FIRE' is intentionally INVISIBLE metadata (never rendered as text!)
  const ratio = Math.max(0.15, Math.min(1, fire.life / fire.maxLife));
  const tick = Math.floor(time * 16 + fire.id * 3);
  const flames = 5;
  ctx.save();
  ctx.globalAlpha = Math.min(0.95, 0.45 + ratio * 0.55);
  for (let i = 0; i < flames; i++) {
    const spread = ((i - 2) / 2) * (fire.radius * 0.55);
    const sway = Math.sin(time * 14 + i * 1.9 + fire.id) * 4;
    const h = (14 + ((tick + i * 5) % 14)) * (0.65 + ratio * 0.5);
    const w = 7 + ((tick + i) % 4) * 2;
    const fx = Math.round(fire.x + spread + sway - w * 0.5);
    const fy = Math.round(fire.y - h);
    ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#f97316';
    ctx.fillRect(fx, fy, w, h);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(fx + 2, Math.round(fire.y - h * 0.65), Math.max(3, w - 4), Math.round(h * 0.55));
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(fx + 3, Math.round(fire.y - h * 0.35), Math.max(2, w - 6), Math.round(h * 0.28));
  }
  ctx.restore();
}

export function drawRopeLink(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  restLength: number,
  color = '#f59e0b',
  isPreview = false
) {
  ctx.save();
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const slack = Math.max(0, restLength - dist);
  const midX = (x1 + x2) * 0.5;
  const midY = (y1 + y2) * 0.5 + Math.min(48, slack * 0.45);

  ctx.strokeStyle = isPreview ? 'rgba(250, 204, 21, 0.78)' : color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  if (isPreview) ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(midX, midY, x2, y2);
  ctx.stroke();

  if (!isPreview) {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Brass knot pins on both ends
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(Math.round(x1 - 3.5), Math.round(y1 - 3.5), 7, 7);
  ctx.fillRect(Math.round(x2 - 3.5), Math.round(y2 - 3.5), 7, 7);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(Math.round(x1 - 1.5), Math.round(y1 - 1.5), 3, 3);
  ctx.fillRect(Math.round(x2 - 1.5), Math.round(y2 - 1.5), 3, 3);
  ctx.restore();
}

export function drawSelectionMarquee(
  ctx: CanvasRenderingContext2D,
  rect: { x1: number; y1: number; x2: number; y2: number }
) {
  const rx = Math.min(rect.x1, rect.x2);
  const ry = Math.min(rect.y1, rect.y2);
  const rw = Math.abs(rect.x2 - rect.x1);
  const rh = Math.abs(rect.y2 - rect.y1);
  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(rx, ry, rw, rh);
  ctx.restore();
}

export function drawPiranha(ctx: CanvasRenderingContext2D, piranha: Piranha, time: number) {
  ctx.save();
  ctx.translate(Math.round(piranha.x), Math.round(piranha.y));
  ctx.scale(piranha.facing, 1);

  const tailWag = Math.sin(time * 16 + piranha.swimPhase) * 2.5;
  const mouthOpen = piranha.chompTimer > 0 || piranha.targetCharId !== null;

  // Tail fin
  px(ctx, -18, -5 + tailWag * 0.4, 6, 10, '#0f766e');
  px(ctx, -21, -8 + tailWag * 0.6, 4, 5, '#14b8a6');
  px(ctx, -21, 3 + tailWag * 0.6, 4, 5, '#14b8a6');

  // Dorsal fin
  px(ctx, -5, -13, 8, 5, '#0f766e');

  // Plump pixel piranha body (teal-slate upper, crimson belly)
  px(ctx, -12, -9, 22, 10, '#1e293b');
  px(ctx, -10, -7, 18, 6, '#334155');
  px(ctx, -11, 1, 20, 7, '#dc2626'); // red piranha belly
  px(ctx, -7, 6, 12, 3, '#b91c1c');

  // Fierce pixel eye
  px(ctx, 3, -6, 5, 5, '#fef08a');
  px(ctx, 5, -5, 2, 2, '#0f172a');

  // Lower jaw & razor teeth
  if (mouthOpen) {
    px(ctx, 6, 1, 9, 5, '#7f1d1d'); // open mouth cavity
    px(ctx, 8, 0, 2, 2, '#ffffff'); // upper tooth
    px(ctx, 11, 0, 2, 2, '#ffffff');
    px(ctx, 9, 4, 2, 2, '#ffffff'); // lower tooth
    px(ctx, 12, 4, 2, 2, '#ffffff');
    px(ctx, 5, 6, 10, 3, '#ef4444'); // jutting lower jaw
  } else {
    px(ctx, 8, 1, 6, 2, '#ffffff');
    px(ctx, 6, 3, 9, 3, '#ef4444');
  }

  ctx.restore();
}

export function drawVehicle(ctx: CanvasRenderingContext2D, v: Vehicle, time: number) {
  ctx.save();
  ctx.translate(Math.round(v.x), Math.round(v.y));
  const dir = v.vx >= 0 ? 1 : -1;
  ctx.scale(dir * 1.16, 1.16);

  if (v.kind === 'ambulance') {
    px(ctx, -68, -54, 136, 46, '#f8fafc');
    px(ctx, -68, -24, 136, 10, '#ef4444');
    px(ctx, 32, -46, 28, 18, '#38bdf8');
    px(ctx, -38, -46, 8, 22, '#dc2626');
    px(ctx, -45, -39, 22, 8, '#dc2626');
    const flash = Math.floor(time * 8) % 2 === 0;
    px(ctx, 12, -62, 16, 8, flash ? '#ef4444' : '#ffffff');
    px(ctx, -44, -62, 12, 8, flash ? '#ffffff' : '#ef4444');
    px(ctx, -50, -14, 20, 14, '#0f172a');
    px(ctx, 30, -14, 20, 14, '#0f172a');
    px(ctx, -44, -10, 8, 6, '#94a3b8');
    px(ctx, 36, -10, 8, 6, '#94a3b8');
  } else if (v.kind === 'swat_heli') {
    // Tactical SWAT Attack Helicopter
    px(ctx, -55, -28, 110, 26, '#0f172a');
    px(ctx, 15, -26, 32, 18, '#38bdf8');
    px(ctx, -25, -22, 38, 12, '#1e293b');
    px(ctx, -18, -18, 24, 6, '#f8fafc');
    px(ctx, -100, -22, 48, 10, '#0f172a');
    px(ctx, -108, -34, 12, 22, '#1e293b');
    const trA = Math.sin(time * 48);
    px(ctx, -112, -34 + trA * 10, 5, 20, '#64748b');
    px(ctx, -6, -38, 12, 10, '#334155');
    const mrA = Math.sin(time * 54);
    px(ctx, -95 * mrA, -42, 190 * Math.abs(mrA), 4, '#cbd5e1');
    px(ctx, -95, -42, 190, 2, '#475569');
    px(ctx, -40, -2, 80, 4, '#334155');
    px(ctx, -25, -6, 6, 6, '#475569');
    px(ctx, 15, -6, 6, 6, '#475569');
    const flash = Math.floor(time * 12) % 2 === 0;
    px(ctx, -5, -46, 10, 5, flash ? '#ef4444' : '#38bdf8');
    px(ctx, -104, -36, 6, 4, flash ? '#ffffff' : '#ef4444');
    // Downward Spotlight Cone
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, 0, 280);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-75, 280);
    ctx.lineTo(85, 280);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    px(ctx, -64, -44, 128, 36, '#0f172a');
    px(ctx, -28, -44, 54, 36, '#f8fafc');
    px(ctx, -38, -60, 74, 18, '#1e3a8a');
    px(ctx, -24, -56, 48, 12, '#7dd3fc');
    const flash = Math.floor(time * 10) % 2 === 0;
    px(ctx, -14, -67, 14, 7, flash ? '#ef4444' : '#3b82f6');
    px(ctx, 0, -67, 14, 7, flash ? '#3b82f6' : '#ef4444');
    px(ctx, -48, -14, 20, 14, '#020617');
    px(ctx, 28, -14, 20, 14, '#020617');
    px(ctx, -42, -10, 8, 6, '#cbd5e1');
    px(ctx, 34, -10, 8, 6, '#cbd5e1');
  }
  ctx.restore();
}

export function drawPlayerVehicle(
  ctx: CanvasRenderingContext2D,
  v: PlayerVehicle,
  time: number
) {
  ctx.save();
  ctx.translate(Math.round(v.x), Math.round(v.y));
  const bounce = Math.abs(v.vx) > 20 ? Math.sin(time * 26 + v.id) * 1.4 : 0;
  ctx.translate(0, bounce);
  ctx.scale(v.facing, 1);

  const hw = v.width / 2;
  const h = v.height;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.fillRect(Math.round(-hw + 4), -2, Math.round(v.width - 8), 5);

  if (v.kind === 'sports_car') {
    // Sleek Crimson/Amber Sports Coupe
    px(ctx, -hw, -h * 0.56, v.width, h * 0.42, v.color);
    px(ctx, -hw + 2, -h * 0.56, v.width - 14, 5, '#fca5a5'); // hood gloss
    px(ctx, -hw * 0.52, -h * 0.94, v.width * 0.54, h * 0.4, v.color); // coupe roof
    px(ctx, -hw * 0.36, -h * 0.88, v.width * 0.24, h * 0.28, '#38bdf8'); // rear glass
    px(ctx, -hw * 0.04, -h * 0.88, v.width * 0.26, h * 0.28, '#7dd3fc'); // windshield
    px(ctx, -hw - 4, -h * 0.68, 12, 5, '#0f172a'); // rear spoiler wing
    px(ctx, -hw, -h * 0.28, v.width, 6, '#0f172a'); // carbon side skirt
    px(ctx, hw - 7, -h * 0.48, 7, 7, v.lightsOn ? '#fef08a' : '#cbd5e1'); // headlight
    px(ctx, -hw, -h * 0.48, 5, 7, Math.abs(v.vx) < 15 || v.throttle * v.facing < 0 ? '#ef4444' : '#991b1b'); // brake light
  } else if (v.kind === 'pickup_truck') {
    // Rugged Pickup Truck with flatbed & bumper
    px(ctx, -hw, -h * 0.48, v.width * 0.46, h * 0.34, v.color); // cargo bed
    px(ctx, -hw + 3, -h * 0.48, v.width * 0.4, 5, '#1e293b'); // bed liner rim
    px(ctx, -hw * 0.08, -h * 0.96, v.width * 0.36, h * 0.5, v.color); // cab
    px(ctx, hw * 0.14, -h * 0.58, hw * 0.86, h * 0.44, v.color); // front engine hood
    px(ctx, 2, -h * 0.88, v.width * 0.22, h * 0.3, '#7dd3fc'); // cab window
    px(ctx, hw - 4, -h * 0.42, 6, 12, '#94a3b8'); // chrome bullbar
    px(ctx, hw - 6, -h * 0.48, 6, 6, v.lightsOn ? '#fef08a' : '#e2e8f0');
    px(ctx, -hw, -h * 0.44, 5, 7, '#ef4444');
  } else {
    // Heavy Offroad Utility Van
    px(ctx, -hw, -h * 0.94, v.width * 0.82, h * 0.78, v.color); // box body
    px(ctx, hw * 0.64, -h * 0.6, hw * 0.36, h * 0.44, v.color); // van nose
    px(ctx, -hw + 8, -h * 0.82, v.width * 0.34, h * 0.28, '#38bdf8'); // rear side window
    px(ctx, hw * 0.18, -h * 0.82, v.width * 0.26, h * 0.3, '#7dd3fc'); // front cab glass
    px(ctx, -hw + 6, -h * 0.42, v.width * 0.68, 5, '#f8fafc'); // racing/utility stripe
    px(ctx, hw - 6, -h * 0.5, 6, 6, v.lightsOn ? '#fef08a' : '#cbd5e1');
    px(ctx, -hw, -h * 0.45, 5, 8, '#ef4444');
  }

  // Headlight glow cone
  if (v.lightsOn) {
    ctx.save();
    const grad = ctx.createLinearGradient(hw, -h * 0.44, hw + 170, -h * 0.2);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(hw, -h * 0.46);
    ctx.lineTo(hw + 170, -h * 0.82);
    ctx.lineTo(hw + 170, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Spinning Pixel Wheels
  const wheelOffsets = [-hw * 0.62, hw * 0.58];
  const r = v.kind === 'sports_car' ? 11 : 13;
  for (const wx of wheelOffsets) {
    ctx.save();
    ctx.translate(Math.round(wx), -r + 2);
    ctx.rotate(v.wheelRot);
    px(ctx, -r, -r, r * 2, r * 2, '#09090b');
    px(ctx, -r + 3, -r + 3, r * 2 - 6, r * 2 - 6, '#334155');
    px(ctx, -r + 5, -2, r * 2 - 10, 4, '#cbd5e1');
    px(ctx, -2, -r + 5, 4, r * 2 - 10, '#cbd5e1');
    ctx.restore();
  }

  // Horn note pulse
  if (v.hornTimer > 0) {
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.fillText('📣 BEEP!', 0, -h - 10);
  }

  // Pinned indicator
  if (v.pinned) {
    px(ctx, hw - 10, -h + 4, 6, 6, '#f59e0b');
  }

  ctx.restore();
}

export function drawMenuWavingFruit(
  ctx: CanvasRenderingContext2D,
  kind: 'strawberry' | 'coconut' | 'lemon',
  x: number,
  floorY: number,
  scale: number,
  time: number,
  phaseOffset: number,
  blinking: boolean,
  bubbleText?: string | null
) {
  const p = scale;
  const pal = getFruitPalette(kind);
  const bob = Math.sin(time * 2.2 + phaseOffset) * 1.4 * p;
  const waveAngle = -2.15 + Math.sin(time * 6.2 + phaseOffset) * 0.48;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(Math.round(x - 7.5 * p), Math.round(floorY - 1.2 * p), Math.round(15 * p), Math.round(2.4 * p));

  ctx.save();
  ctx.translate(Math.round(x), Math.round(floorY - 22 * p + bob));

  // 1. Two pixel legs standing facing viewer
  gridRect(ctx, -3.8, 12.2, 2.8, 9.5, p, pal.legBack);
  gridRect(ctx, -4.4, 20.2, 3.8, 2.0, p, pal.legBack);
  gridRect(ctx, 1.0, 12.2, 2.8, 9.5, p, pal.base);
  gridRect(ctx, 0.8, 20.2, 3.8, 2.0, p, pal.base);

  // 2. Left resting arm
  gridRect(ctx, -7.2, 0.2, 2.2, 10.2, p, pal.shade);
  gridRect(ctx, -6.8, 0.6, 1.5, 9.4, p, pal.base);

  // 3. Chamfered pixel torso (facing viewer)
  gridRect(ctx, -4.0, -1.5, 8.0, 1.0, p, pal.base);
  gridRect(ctx, -5.0, -0.5, 10.0, 12.5, p, pal.base);
  gridRect(ctx, -4.0, 12.0, 8.0, 1.2, p, pal.base);
  gridRect(ctx, -5.0, 0.5, 1.1, 10.8, p, pal.shade);
  gridRect(ctx, -2.5, 1.2, 0.9, 0.9, p, pal.speckleDark);
  gridRect(ctx, 1.6, 3.2, 1.0, 1.0, p, pal.speckleLight);
  gridRect(ctx, -2.8, 7.2, 1.0, 1.0, p, pal.speckleLight);
  gridRect(ctx, 2.0, 8.6, 0.9, 0.9, p, pal.speckleDark);

  // 4. Articulated right waving arm!
  ctx.save();
  ctx.translate(Math.round(4.6 * p), Math.round(0.8 * p));
  ctx.rotate(waveAngle);
  gridRect(ctx, -1.3, 0, 2.6, 10.6, p, pal.shade);
  gridRect(ctx, -0.9, 0.4, 1.8, 9.8, p, pal.base);
  gridRect(ctx, -0.4, 4.0, 0.8, 0.8, p, pal.speckleLight);
  // Little pixel hand pad
  gridRect(ctx, -1.5, 9.5, 3.0, 2.2, p, pal.highlight);
  ctx.restore();

  // 5. Head (1px neck gap above torsoTop) looking straight toward player
  const hy = -2.8;
  if (kind === 'strawberry') {
    gridRect(ctx, -5.5, hy - 9.4, 11.0, 1.2, p, pal.base);
    gridRect(ctx, -7.2, hy - 8.2, 14.4, 1.8, p, pal.base);
    gridRect(ctx, -8.2, hy - 6.4, 16.4, 4.2, p, pal.base);
    gridRect(ctx, -6.8, hy - 2.2, 13.6, 2.0, p, pal.base);
    gridRect(ctx, -5.2, hy - 0.3, 10.4, 0.9, p, pal.base);
    // Seeds
    gridRect(ctx, -5.6, hy - 6.2, 0.9, 0.9, p, pal.speckleLight);
    gridRect(ctx, 4.4, hy - 6.8, 0.9, 0.9, p, pal.speckleLight);
    gridRect(ctx, -4.4, hy - 3.2, 0.9, 0.9, p, pal.speckleDark);
    gridRect(ctx, 4.2, hy - 2.6, 0.9, 0.9, p, pal.speckleDark);
    // Leafy crown
    gridRect(ctx, -2.5, hy - 11.2, 5.0, 2.0, p, '#4d7c0f');
    gridRect(ctx, -5.0, hy - 10.6, 3.4, 1.4, p, '#65a30d');
    gridRect(ctx, 1.6, hy - 10.6, 3.6, 1.4, p, '#65a30d');
    gridRect(ctx, -0.7, hy - 12.6, 1.6, 2.2, p, '#4d7c0f');
  } else if (kind === 'coconut') {
    gridRect(ctx, -5.8, hy - 9.2, 11.6, 1.4, p, pal.base);
    gridRect(ctx, -7.2, hy - 7.8, 14.4, 6.2, p, pal.base);
    gridRect(ctx, -5.8, hy - 1.6, 11.6, 1.8, p, pal.base);
    gridRect(ctx, -4.6, hy - 8.0, 5.2, 1.1, p, '#fef3c7');
    gridRect(ctx, -5.2, hy - 5.2, 1.0, 1.0, p, pal.speckleDark);
    gridRect(ctx, 4.2, hy - 4.4, 1.0, 1.0, p, pal.speckleDark);
    gridRect(ctx, -4.2, hy - 2.6, 1.0, 1.0, p, pal.speckleDark);
  } else {
    gridRect(ctx, -4.2, hy - 10.0, 8.4, 1.2, p, pal.base);
    gridRect(ctx, -6.8, hy - 8.8, 13.6, 1.6, p, pal.base);
    gridRect(ctx, -7.6, hy - 7.2, 15.2, 5.4, p, pal.base);
    gridRect(ctx, -6.0, hy - 1.8, 12.0, 1.8, p, pal.base);
    gridRect(ctx, -4.4, hy - 8.2, 5.0, 1.1, p, pal.highlight);
    gridRect(ctx, -5.4, hy - 3.6, 1.0, 1.0, p, pal.speckleDark);
    gridRect(ctx, 4.4, hy - 3.8, 1.0, 1.0, p, pal.speckleDark);
    // Lemon leaf & stem
    gridRect(ctx, -0.8, hy - 11.3, 1.8, 1.5, p, '#65a30d');
    gridRect(ctx, 0.8, hy - 12.0, 3.2, 1.4, p, '#22c55e');
  }

  // Single expressive pixel eye (on right-side of face, looking at player)
  const eyeX = 1.6;
  const eyeY = hy - 5.8;
  if (blinking) {
    gridRect(ctx, eyeX, eyeY + 0.8, 2.2, 0.7, p, '#0f172a');
  } else {
    gridRect(ctx, eyeX, eyeY, 2.1, 2.1, p, '#0f172a');
    gridRect(ctx, eyeX + 0.3, eyeY + 0.3, 0.7, 0.7, p, '#ffffff');
  }

  // Cute happy pixel mouth
  gridRect(ctx, -2.0, hy - 2.6, 0.9, 0.9, p, '#0f172a');
  gridRect(ctx, -1.2, hy - 1.9, 3.8, 0.9, p, '#0f172a');
  gridRect(ctx, 2.5, hy - 2.6, 0.9, 0.9, p, '#0f172a');

  // Optional pixel speech bubble above head
  if (bubbleText) {
    ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
    const textW = Math.max(48, ctx.measureText(bubbleText).width + 18);
    const bx = -textW / 2;
    const by = (hy - 18.5) * p;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(Math.round(bx), Math.round(by), Math.round(textW), 24);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(bx), Math.round(by), Math.round(textW), 24);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubbleText, 0, Math.round(by + 12));
  }

  ctx.restore();
}

export function drawToiletBooth(
  ctx: CanvasRenderingContext2D,
  toilet: ToiletState,
  time: number,
  lang: 'tr' | 'en'
) {
  if (!toilet.enabled) return;
  const tx = Math.round(toilet.x);
  const fy = Math.round(toilet.y);
  const w = 78;
  const h = 114;
  const left = tx - w / 2;
  const top = fy - h;
  const occupied = toilet.occupantId !== null;
  const dirty = toilet.usesSinceClean >= 5;

  ctx.save();
  // Booth outer tiled frame
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(left, top, w, h);
  ctx.strokeStyle = dirty ? '#84cc16' : '#64748b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(left, top, w, h);

  // Interior backdrop (tiles + pixel toilet bowl + sink)
  ctx.fillStyle = dirty ? '#1e2918' : '#0f172a';
  ctx.fillRect(left + 5, top + 22, w - 10, h - 22);
  ctx.fillStyle = dirty ? '#365314' : '#1e293b';
  for (let gy = top + 28; gy < fy - 8; gy += 16) {
    ctx.fillRect(left + 7, gy, w - 14, 1);
  }

  // Pixel Toilet Tank & Bowl inside cabin
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(tx - 16, fy - 42, 14, 24); // cistern tank
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(tx - 17, fy - 44, 16, 4); // tank lid
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(tx - 13, fy - 41, 4, 3); // flush handle
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(tx - 16, fy - 22, 26, 8); // seat rim
  ctx.fillRect(tx - 12, fy - 14, 18, 14); // pedestal base
  ctx.fillStyle = dirty ? '#65a30d' : '#38bdf8';
  ctx.fillRect(tx - 8, fy - 20, 12, 3); // bowl water (green if dirty!)

  // Tiny wall hand-sink on right wall inside booth
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(tx + 17, fy - 34, 14, 7);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(tx + 24, fy - 41, 4, 7);

  // Sliding/Closing Stall Door when occupied (1 fruit capacity)
  if (toilet.doorProgress > 0.04) {
    const doorW = Math.round((w - 12) * toilet.doorProgress);
    ctx.fillStyle = dirty ? '#4d7c0f' : '#0284c7';
    ctx.fillRect(left + 6, top + 24, doorW, h - 24);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 6, top + 24, doorW, h - 24);
    // Frosted vent louvers & door handle
    if (doorW > 22) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(left + 14, top + 34, Math.max(8, doorW - 22), 3);
      ctx.fillRect(left + 14, top + 41, Math.max(8, doorW - 22), 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(left + doorW - 4, fy - 52, 5, 10);
    }
  }

  // Overhead Signboard: WC / TUVALET + Vacancy (BOŞ / DOLU 1/1) + Usage Counter (0/5)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(left + 2, top + 2, w - 4, 18);
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const cooldownLeft = Math.ceil(toilet.entryCooldownTimer ?? 0);
  ctx.fillStyle = occupied ? '#f87171' : cooldownLeft > 0 ? '#fbbf24' : dirty ? '#a3e635' : '#4ade80';
  const statusStr = occupied
    ? lang === 'en'
      ? 'WC · FULL 1/1'
      : 'WC · DOLU 1/1'
    : cooldownLeft > 0
      ? lang === 'en'
        ? `WC · WAIT ${cooldownLeft}s`
        : `WC · BEKLE ${cooldownLeft}s`
      : dirty
        ? lang === 'en'
          ? `DIRTY ${toilet.usesSinceClean}/5!`
          : `KİRLİ ${toilet.usesSinceClean}/5!`
        : lang === 'en'
          ? `WC · ${toilet.usesSinceClean}/5`
          : `TUVALET ${toilet.usesSinceClean}/5`;
  ctx.fillText(statusStr, tx, top + 14);

  // Rising green stink fume pixels when dirty (>= 5 uses without cleaning!)
  if (dirty) {
    for (let i = 0; i < 4; i++) {
      const phase = (time * 1.4 + i * 0.7) % 1;
      const sx = tx - 22 + i * 15 + Math.sin(time * 3 + i) * 4;
      const sy = top - 4 - phase * 26;
      ctx.globalAlpha = 1 - phase;
      ctx.fillStyle = i % 2 === 0 ? '#84cc16' : '#a3e635';
      ctx.fillRect(Math.round(sx), Math.round(sy), 5, 5);
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

export function drawBush(ctx: CanvasRenderingContext2D, bush: WorldBush, time: number) {
  const bx = Math.round(bush.x);
  const by = Math.round(bush.y);
  ctx.save();
  ctx.fillStyle = '#15803d';
  ctx.fillRect(bx - bush.w / 2, by - bush.h, bush.w, bush.h);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(bx - bush.w / 2 + 4, by - bush.h - 8, bush.w - 8, bush.h * 0.7);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(bx - bush.w / 2 + 10, by - bush.h - 14, bush.w - 20, bush.h * 0.4);
  if ((bush.rustleTimer ?? 0) > 0) {
    const sh = Math.sin(time * 30) * 3;
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(bx - 12 + sh, by - bush.h * 0.5, 10, 10);
  }
  ctx.restore();
}

export function drawRpgRocket(ctx: CanvasRenderingContext2D, r: RpgRocket, time: number) {
  ctx.save();
  ctx.translate(Math.round(r.x), Math.round(r.y));
  ctx.rotate(r.angle);

  const p = 3;
  // Flickering rocket motor plume
  const flick = Math.floor(time * 36) % 2 === 0;
  px(ctx, -16 - (flick ? 4 : 1), -3, 10 + (flick ? 4 : 1), 6, '#f97316');
  px(ctx, -12 - (flick ? 3 : 0), -2, 7 + (flick ? 3 : 0), 4, '#fde047');

  // Stabilizer tail fins
  gridRect(ctx, -3.5, -2.2, 1.5, 4.4, p, '#64748b');
  // Propellant shaft
  gridRect(ctx, -2.5, -0.8, 3.0, 1.6, p, '#334155');
  // Fat RPG warhead cone + tip
  gridRect(ctx, 0.4, -1.5, 2.2, 3.0, p, '#4d7c0f');
  gridRect(ctx, 2.3, -1.1, 1.3, 2.2, p, '#65a30d');
  gridRect(ctx, 3.4, -0.7, 1.0, 1.4, p, '#cbd5e1');
  gridRect(ctx, 4.2, -0.45, 0.7, 0.9, p, '#ef4444');
  ctx.restore();
}

export function drawPixelExplosion(ctx: CanvasRenderingContext2D, exp: PixelExplosion) {
  const t = Math.max(0, Math.min(1, exp.age / Math.max(0.05, exp.duration)));
  // Rapid expansion while spinning (0 -> 0.42), then fade-up rising & vanishing (0.42 -> 1.0)
  let curAlpha = 1;
  let liftY = 0;
  if (t > 0.42) {
    const fadeT = (t - 0.42) / 0.58;
    curAlpha = Math.max(0, 1 - fadeT * fadeT);
    liftY = -fadeT * 52;
  }

  ctx.save();
  ctx.globalAlpha = curAlpha;
  ctx.translate(Math.round(exp.x), Math.round(exp.y + liftY));
  ctx.rotate(exp.angle);
  ctx.scale(exp.scale, exp.scale);

  // Realistic multi-layered pixel explosion texture (smoke cloud + red/orange lobes + blazing yellow-white core)
  const blk = (gx: number, gy: number, gw: number, gh: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(gx * 4), Math.round(gy * 4), Math.round(gw * 4), Math.round(gh * 4));
  };

  // Outer billowing dark smoke silhouette lobes
  blk(-8, -7, 5, 5, '#1e293b');
  blk(3, -8, 6, 5, '#334155');
  blk(-9, 1, 5, 6, '#334155');
  blk(4, 2, 5, 6, '#1e293b');
  blk(-3, -10, 6, 4, '#475569');
  blk(-4, 5, 7, 5, '#334155');
  blk(-10, -3, 4, 5, '#1e293b');
  blk(6, -3, 4, 5, '#475569');

  // Crimson / dark red blast shell
  blk(-7, -6, 14, 12, '#991b1b');
  blk(-6, -8, 12, 16, '#b91c1c');
  blk(-8, -4, 16, 8, '#dc2626');
  blk(-8, -7, 4, 4, '#dc2626');
  blk(4, -7, 4, 4, '#dc2626');
  blk(-7, 4, 4, 4, '#dc2626');
  blk(4, 4, 4, 4, '#dc2626');

  // Bright orange irregular fireball lobes
  blk(-6, -5, 12, 10, '#ea580c');
  blk(-5, -6.5, 10, 13, '#f97316');
  blk(-7, -2.5, 14, 5, '#f97316');
  blk(-6, -6, 3, 3, '#fb923c');
  blk(3, -6, 3, 3, '#fb923c');
  blk(-6, 3, 3, 3, '#fb923c');
  blk(3, 3, 3, 3, '#fb923c');

  // Hot yellow middle burst
  blk(-4, -3.5, 8, 7, '#facc15');
  blk(-3, -4.5, 6, 9, '#fde047');
  blk(-4.8, -1.5, 9.6, 3, '#fde047');

  // Blinding white-yellow inner core
  blk(-2.2, -2.2, 4.4, 4.4, '#fef9c3');
  blk(-1.2, -1.2, 2.4, 2.4, '#ffffff');

  // Detached flying pixel embers around explosion texture
  blk(-10, -8, 1.4, 1.4, '#f97316');
  blk(8.5, -8.5, 1.4, 1.4, '#fde047');
  blk(-9.5, 7.5, 1.4, 1.4, '#ef4444');
  blk(8, 7.5, 1.4, 1.4, '#f97316');
  blk(0, -11, 1.3, 1.3, '#fde047');
  blk(10.5, 0.5, 1.3, 1.3, '#facc15');

  ctx.restore();
}




