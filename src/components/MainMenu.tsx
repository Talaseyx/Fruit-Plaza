import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  Globe,
  Minus,
  Music,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Store,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  Wrench,
  Lock,
  TrendingUp,
  Infinity as InfinityIcon,
  Home,
  TrainFront,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { UI_TEXT } from '../game/i18n';
import { drawMenuWavingFruit } from '../game/pixelSprites';
import { AVAILABLE_MODS, Lang, MapId, ModId } from '../game/types';

type MenuSubView = 'home' | 'map_select' | 'workshop' | 'settings';

interface MainMenuProps {
  lang: Lang;
  activeMods: ModId[];
  muted: boolean;
  musicVolume: number;
  dayNightMusicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  onChangeLang: (lang: Lang) => void;
  onToggleMod: (modId: ModId) => void;
  onClearMods: () => void;
  onToggleMute: () => void;
  onChangeMusicVolume: (val: number) => void;
  onChangeDayNightMusicVolume: (val: number) => void;
  onChangeAmbienceVolume: (val: number) => void;
  onChangeSfxVolume: (val: number) => void;
  onPlay: (mapId: MapId) => void;
}

const LOGICAL_STAGE_W = 680;
const LOGICAL_STAGE_H = 540;

export function MainMenu({
  lang,
  activeMods,
  muted,
  musicVolume,
  dayNightMusicVolume,
  ambienceVolume,
  sfxVolume,
  onChangeLang,
  onToggleMod,
  onClearMods,
  onToggleMute,
  onChangeMusicVolume,
  onChangeDayNightMusicVolume,
  onChangeAmbienceVolume,
  onChangeSfxVolume,
  onPlay,
}: MainMenuProps) {
  const t = UI_TEXT[lang];
  const [subView, setSubView] = useState<MenuSubView>('home');
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubblesRef = useRef<{ [key in 'strawberry' | 'coconut' | 'lemon']?: { text: string; until: number } }>({});

  // Start eerie ambient menu music (unlocks immediately on any pointer/key interaction)
  useEffect(() => {
    const tryStart = () => {
      const ok = soundEngine.unlock();
      soundEngine.startMenuMusic();
      if (ok) setAudioUnlocked(true);
    };

    tryStart();
    const onInteract = () => {
      tryStart();
      setAudioUnlocked(true);
    };
    window.addEventListener('pointerdown', onInteract, { once: true });
    window.addEventListener('keydown', onInteract, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onInteract);
      window.removeEventListener('keydown', onInteract);
    };
  }, []);

  // Animated 3 waving fruits canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_STAGE_W * dpr;
    canvas.height = LOGICAL_STAGE_H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 97) % LOGICAL_STAGE_W),
      y: ((i * 71) % (LOGICAL_STAGE_H - 90)),
      s: 2 + (i % 3),
      sp: 6 + (i % 4) * 3,
    }));

    const renderLoop = (now: number) => {
      const time = (now - startMs) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      // Deep, hollow, slightly eerie atmospheric backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_STAGE_H);
      sky.addColorStop(0, '#040711');
      sky.addColorStop(0.6, '#0b1222');
      sky.addColorStop(1, '#111827');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_STAGE_W, LOGICAL_STAGE_H);

      // Subtle eerie radial moonlight behind the 3 characters
      const glow = ctx.createRadialGradient(
        LOGICAL_STAGE_W * 0.5,
        LOGICAL_STAGE_H * 0.45,
        20,
        LOGICAL_STAGE_W * 0.5,
        LOGICAL_STAGE_H * 0.45,
        290
      );
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.11)');
      glow.addColorStop(0.55, 'rgba(225, 29, 72, 0.05)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, LOGICAL_STAGE_W, LOGICAL_STAGE_H);

      // Distant dark pixel silhouettes
      ctx.fillStyle = '#090f1d';
      const bWidths = [74, 92, 68, 110, 82, 96, 80];
      let bx = 0;
      for (let i = 0; i < bWidths.length; i++) {
        const bw = bWidths[i];
        const bh = 95 + ((i * 47) % 125);
        ctx.fillRect(bx + 6, LOGICAL_STAGE_H - 94 - bh, bw - 8, bh);
        // Very dim lonely window lights
        ctx.fillStyle = 'rgba(250, 204, 21, 0.08)';
        if (i % 2 === 0) {
          ctx.fillRect(bx + 22, LOGICAL_STAGE_H - 94 - bh + 22, 8, 8);
          ctx.fillRect(bx + 44, LOGICAL_STAGE_H - 94 - bh + 48, 8, 8);
        }
        ctx.fillStyle = '#090f1d';
        bx += bw + 12;
      }

      // Drifting hollow dust motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const my = (m.y - time * m.sp + LOGICAL_STAGE_H) % (LOGICAL_STAGE_H - 94);
        const mx = m.x + Math.sin(time * 0.8 + i) * 10;
        ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.fillRect(Math.round(mx), Math.round(my), m.s, m.s);
      }

      // Ground sidewalk
      const floorY = LOGICAL_STAGE_H - 94;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, floorY, LOGICAL_STAGE_W, 12);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, floorY + 12, LOGICAL_STAGE_W, 90);
      ctx.fillStyle = '#334155';
      for (let tx = 0; tx < LOGICAL_STAGE_W; tx += 48) {
        ctx.fillRect(tx, floorY, 2, 12);
      }

      // Draw the 3 signature fruits facing player & waving!
      const blinkCycle = time % 4.5;
      const bStraw = blinkCycle > 4.25 && blinkCycle < 4.42;
      const bCoco = (time + 1.4) % 5.1 > 4.9;
      const bLemon = (time + 2.7) % 4.2 > 4.02;

      const getBubble = (k: 'strawberry' | 'coconut' | 'lemon') => {
        const b = bubblesRef.current[k];
        if (!b || b.until < time) return null;
        return b.text;
      };

      drawMenuWavingFruit(ctx, 'coconut', LOGICAL_STAGE_W * 0.23, floorY, 5.1, time, 0.0, bCoco, getBubble('coconut'));
      drawMenuWavingFruit(ctx, 'strawberry', LOGICAL_STAGE_W * 0.5, floorY, 5.5, time, 1.3, bStraw, getBubble('strawberry'));
      drawMenuWavingFruit(ctx, 'lemon', LOGICAL_STAGE_W * 0.77, floorY, 5.1, time, 2.5, bLemon, getBubble('lemon'));

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleStageClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    soundEngine.unlock();
    soundEngine.startMenuMusic();
    setAudioUnlocked(true);

    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_STAGE_W;
    const nowSec = performance.now() / 1000;
    const target: 'coconut' | 'strawberry' | 'lemon' =
      lx < LOGICAL_STAGE_W * 0.36 ? 'coconut' : lx < LOGICAL_STAGE_W * 0.64 ? 'strawberry' : 'lemon';

    const lines: Record<'coconut' | 'strawberry' | 'lemon', string> =
      lang === 'en'
        ? {
            strawberry: 'Hey! Ready to play?',
            coconut: 'Welcome to the Plaza!',
            lemon: 'Wave back at us!',
          }
        : {
            strawberry: 'Selam! Oynamaya hazır mısın?',
            coconut: 'Meyve Meydanına hoş geldin!',
            lemon: 'Hadi içeri gel!',
          };

    bubblesRef.current[target] = { text: lines[target], until: nowSec + 2.6 };
    soundEngine.playVoice(target, 'happy');
  };

  return (
    <div className="h-[100dvh] w-screen bg-slate-950 text-slate-100 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <div className="w-full max-w-[1280px] aspect-video max-h-full bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-2xl grid grid-cols-12">
        {/* Left Stage: 3 Pixel Fruits Facing Player & Waving */}
        <div className="col-span-7 relative bg-slate-950 border-r border-slate-800 flex flex-col overflow-hidden">
          <canvas
            ref={canvasRef}
            onPointerDown={handleStageClick}
            className="w-full h-full block cursor-pointer"
          />

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
            <span className="text-xs text-slate-400 font-medium">{t.waveHint}</span>
            {!audioUnlocked && !muted && (
              <span className="text-[11px] text-sky-300/80 font-medium">{t.menuAudioHint}</span>
            )}
          </div>
        </div>

        {/* Right Panel: Navigation / Workshop / Settings */}
        <div className="col-span-5 bg-slate-900 flex flex-col min-h-0 overflow-hidden">
          {subView === 'home' && (
            <div className="flex-1 flex flex-col justify-between p-5 sm:p-7 overflow-y-auto custom-scroll">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-rose-400">
                    {t.gameSubtitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.startMenuMusic();
                      setAudioUnlocked(true);
                      onToggleMute();
                    }}
                    title={muted ? t.unmuteTitle : t.muteTitle}
                    className="p-2 rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                  >
                    {muted ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                    )}
                  </button>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mt-2 text-balance">
                  {t.gameTitle}
                </h1>

                {activeMods.length > 0 && (
                  <p className="text-xs text-sky-300 font-medium mt-2">
                    {t.activeModsCount(activeMods.length)}
                  </p>
                )}
              </div>

              <nav className="flex flex-col gap-2.5 my-4">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.startMenuMusic();
                    setSubView('map_select');
                  }}
                  className="w-full flex items-center justify-between px-5 py-3.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-base transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.play}</span>
                  <Play className="w-5 h-5 fill-current" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.startMenuMusic();
                    setSubView('workshop');
                  }}
                  className="w-full flex items-center justify-between px-5 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.workshop}</span>
                  <Wrench className="w-4 h-4 text-sky-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.startMenuMusic();
                    setSubView('settings');
                  }}
                  className="w-full flex items-center justify-between px-5 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.settings}</span>
                  <Settings className="w-4 h-4 text-slate-300" />
                </button>
              </nav>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                <span>16:9 Sandbox</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'tr' ? 'Türkçe' : 'English'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  {muted ? t.soundOff : `${Math.round(musicVolume * 100)}%`}
                </span>
              </div>
            </div>
          )}

          {subView === 'map_select' && (
            <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 shrink-0">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">{t.mapSelectTitle}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{t.mapSelectDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubView('home')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.back}</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scroll py-4 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('plaza');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-rose-500 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-rose-500/15 text-rose-400 shrink-0">
                        <Trees className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.plaza.name}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{t.maps.plaza.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-rose-600 group-hover:bg-rose-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.plaza.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('store');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-emerald-500/15 text-emerald-400 shrink-0">
                        <Store className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.store.name}
                        </div>
                        <div className="text-[11px] text-emerald-300/90 mt-0.5">{t.maps.store.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 group-hover:bg-emerald-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.store.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('hospital');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-sky-500 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-sky-500/15 text-sky-400 shrink-0">
                        <Building2 className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.hospital.name}
                        </div>
                        <div className="text-[11px] text-sky-300/90 mt-0.5">{t.maps.hospital.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-sky-600 group-hover:bg-sky-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.hospital.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('pool');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-cyan-500/15 text-cyan-300 shrink-0">
                        <Waves className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.pool.name}
                        </div>
                        <div className="text-[11px] text-cyan-300/90 mt-0.5">{t.maps.pool.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-cyan-600 group-hover:bg-cyan-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.pool.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('prison');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-500 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-amber-500/15 text-amber-400 shrink-0">
                        <Lock className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.prison.name}
                        </div>
                        <div className="text-[11px] text-amber-300/90 mt-0.5">{t.maps.prison.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-amber-600 group-hover:bg-amber-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.prison.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('tower');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-indigo-500 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-indigo-500/15 text-indigo-400 shrink-0">
                        <Building2 className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.tower.name}
                        </div>
                        <div className="text-[11px] text-indigo-300/90 mt-0.5">{t.maps.tower.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-indigo-600 group-hover:bg-indigo-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.tower.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('infinite_plaza');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-teal-400 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-teal-500/15 text-teal-300 shrink-0">
                        <InfinityIcon className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.infinite_plaza.name}
                        </div>
                        <div className="text-[11px] text-teal-300/90 mt-0.5">{t.maps.infinite_plaza.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-teal-600 group-hover:bg-teal-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.infinite_plaza.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('stairs');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-amber-500/15 text-amber-300 shrink-0">
                        <TrendingUp className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.stairs.name}
                        </div>
                        <div className="text-[11px] text-amber-300/90 mt-0.5">{t.maps.stairs.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-amber-600 group-hover:bg-amber-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.stairs.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('house');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-yellow-400 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-yellow-500/15 text-yellow-300 shrink-0">
                        <Home className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.house.name}
                        </div>
                        <div className="text-[11px] text-yellow-300/90 mt-0.5">{t.maps.house.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-yellow-600 group-hover:bg-yellow-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.house.desc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    onPlay('train_station');
                  }}
                  className="w-full text-left p-4 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-md bg-cyan-500/15 text-cyan-300 shrink-0">
                        <TrainFront className="w-5 h-5" />
                      </span>
                      <div>
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          {t.maps.train_station.name}
                        </div>
                        <div className="text-[11px] text-cyan-300/90 mt-0.5">{t.maps.train_station.details}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-cyan-600 group-hover:bg-cyan-500 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                      <span>{t.startMap}</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{t.maps.train_station.desc}</p>
                </button>
              </div>
            </div>
          )}

          {subView === 'workshop' && (
            <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 shrink-0">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">{t.workshopTitle}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{t.workshopDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubView('home')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.back}</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scroll py-3 space-y-2">
                {AVAILABLE_MODS.map((mod) => {
                  const loaded = activeMods.includes(mod.id);
                  const copy = t.mods[mod.id];
                  return (
                    <div
                      key={mod.id}
                      className={`p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                        loaded
                          ? 'bg-slate-800 border-sky-500/70'
                          : 'bg-slate-950/60 border-slate-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: mod.accent }}
                          />
                          <span className="text-xs sm:text-sm font-semibold text-white truncate">
                            {copy.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug">{copy.desc}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playEat();
                          onToggleMod(mod.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                          loaded
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                        }`}
                      >
                        {loaded && <Check className="w-3.5 h-3.5" />}
                        <span>{loaded ? t.modLoaded : t.modLoad}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onClearMods}
                  disabled={activeMods.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.modResetAll}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.startMenuMusic();
                    setSubView('map_select');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-500 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{t.playWithMods}</span>
                </button>
              </div>
            </div>
          )}

          {subView === 'settings' && (
            <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 shrink-0">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">{t.settingsTitle}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{t.settingsDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubView('home')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.back}</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scroll py-4 space-y-5">
                {/* Language Selector */}
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-2">
                    <Globe className="w-4 h-4 text-sky-400" />
                    <span>{t.languageLabel}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => onChangeLang('tr')}
                      className={`py-2 px-3 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        lang === 'tr'
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {t.langTr}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeLang('en')}
                      className={`py-2 px-3 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        lang === 'en'
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {t.langEn}
                    </button>
                  </div>
                </div>

                {/* Audio & Volume Controls */}
                <div className="space-y-3.5 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                      <Music className="w-4 h-4 text-emerald-400" />
                      <span>{t.soundControlsLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        onToggleMute();
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        muted
                          ? 'bg-rose-600 text-white hover:bg-rose-500'
                          : 'bg-emerald-600 text-white hover:bg-emerald-500'
                      }`}
                    >
                      {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{muted ? t.unmuteAll : t.muteAll}</span>
                    </button>
                  </div>

                  {/* Menu Music Volume */}
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{t.musicVolumeLabel}</span>
                      <span className="font-mono-num text-sky-300">
                        {Math.round(musicVolume * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeMusicVolume(Math.max(0, Number((musicVolume - 0.1).toFixed(2))))}
                        aria-label="-"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(musicVolume * 100)}
                        onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                        className="flex-1 accent-rose-500 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => onChangeMusicVolume(Math.min(1, Number((musicVolume + 0.1).toFixed(2))))}
                        aria-label="+"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* In-Game Morning/Night Music Volume */}
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{t.dayNightMusicVolumeLabel}</span>
                      <span className="font-mono-num text-amber-300">
                        {Math.round(dayNightMusicVolume * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeDayNightMusicVolume(Math.max(0, Number((dayNightMusicVolume - 0.1).toFixed(2))))}
                        aria-label="-"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(dayNightMusicVolume * 100)}
                        onChange={(e) => onChangeDayNightMusicVolume(Number(e.target.value) / 100)}
                        className="flex-1 accent-amber-500 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => onChangeDayNightMusicVolume(Math.min(1, Number((dayNightMusicVolume + 0.1).toFixed(2))))}
                        aria-label="+"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* In-Game Background Ambient Volume */}
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{t.ambienceVolumeLabel}</span>
                      <span className="font-mono-num text-cyan-300">
                        {Math.round(ambienceVolume * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeAmbienceVolume(Math.max(0, Number((ambienceVolume - 0.1).toFixed(2))))}
                        aria-label="-"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(ambienceVolume * 100)}
                        onChange={(e) => onChangeAmbienceVolume(Number(e.target.value) / 100)}
                        className="flex-1 accent-cyan-500 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => onChangeAmbienceVolume(Math.min(1, Number((ambienceVolume + 0.1).toFixed(2))))}
                        aria-label="+"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* SFX Volume */}
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{t.sfxVolumeLabel}</span>
                      <span className="font-mono-num text-emerald-300">
                        {Math.round(sfxVolume * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.max(0, Number((sfxVolume - 0.1).toFixed(2)));
                          onChangeSfxVolume(next);
                          soundEngine.playEat();
                        }}
                        aria-label="-"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(sfxVolume * 100)}
                        onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                        className="flex-1 accent-emerald-500 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.min(1, Number((sfxVolume + 0.1).toFixed(2)));
                          onChangeSfxVolume(next);
                          soundEngine.playEat();
                        }}
                        aria-label="+"
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
