/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Camera, ChevronDown, ChevronUp, Crosshair, FlipHorizontal2, Gamepad2, Hand, List, Pin, PinOff, RotateCw, Star, Stethoscope, Trash2, X } from 'lucide-react';
import { MainMenu } from './components/MainMenu';
import { SpawnMenu } from './components/SpawnMenu';
import { TopHud } from './components/TopHud';
import { soundEngine } from './game/audio';
import { UI_TEXT } from './game/i18n';
import { SandboxEngine } from './game/engine';
import { GalleryPhoto, HudSnapshot, Lang, MapId, ModId, SavedBuildSlot, SpawnableKind, ToolMode } from './game/types';
import { AutopsyModal } from './components/AutopsyModal';
import { DoctorViewModal } from './components/DoctorViewModal';
import { CharacterControlPanelModal } from './components/CharacterControlPanelModal';
import { PhotoCard } from './components/PhotoCard';
import { PhotoDetailModal } from './components/PhotoDetailModal';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

export default function App() {
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SandboxEngine | null>(null);

  if (!engineRef.current) {
    engineRef.current = new SandboxEngine(LOGICAL_WIDTH, LOGICAL_HEIGHT);
  }

  // Multi-touch pointer tracking for pinch-to-zoom & two-finger pan
  const touchPointsRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStateRef = useRef<{ dist: number; midX: number; midY: number } | null>(null);
  const activityHoldIntervalRef = useRef<number | null>(null);

  const [screen, setScreen] = useState<'menu' | 'playing'>('menu');
  const [curtainVisible, setCurtainVisible] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);
  const [lang, setLang] = useState<Lang>('tr');
  const [activeMods, setActiveMods] = useState<ModId[]>([]);
  const [musicVolume, setMusicVolume] = useState(0.7);
  const [dayNightMusicVolume, setDayNightMusicVolume] = useState(0.65);
  const [ambienceVolume, setAmbienceVolume] = useState(0.75);
  const [sfxVolume, setSfxVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(false);

  const [paused, setPaused] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [toolMode, setToolMode] = useState<ToolMode>('drag');
  const [selectedSpawn, setSelectedSpawn] = useState<SpawnableKind>({
    category: 'food',
    kind: 'toxic_burger',
  });
  const [hud, setHud] = useState<HudSnapshot>(() => engineRef.current!.getHudSnapshot());
  const [buildSlots, setBuildSlots] = useState<(SavedBuildSlot | null)[]>(() =>
    engineRef.current!.getBuildSlots()
  );
  const [zoomPct, setZoomPct] = useState(100);

  const [menuOpen, setMenuOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 1024;
  });
  const [logOpen, setLogOpen] = useState<boolean>(true);
  const [logTab, setLogTab] = useState<'events' | 'gallery' | 'highlights'>('events');
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissPortraitHint, setDismissPortraitHint] = useState(false);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 960, h: 540 });

  const handleToggleFavoritePhoto = (photoId: number) => {
    if (engineRef.current) {
      engineRef.current.toggleFavoritePhoto(photoId);
      setHud(engineRef.current.getHudSnapshot());
      if (selectedPhoto && selectedPhoto.id === photoId) {
        setSelectedPhoto((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
      }
    }
  };

  const t = UI_TEXT[lang];

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (activityHoldIntervalRef.current !== null) {
        window.clearInterval(activityHoldIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (screen !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'KeyF') {
        const engine = engineRef.current;
        if (!engine) return;
        const prompt = engine.getActivityPrompt();
        if (prompt) {
          e.preventDefault();
          soundEngine.unlock();
          engine.triggerActivityAction();
          setHud(engine.getHudSnapshot());
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen]);

  const handleChangeLang = (nextLang: Lang) => {
    setLang(nextLang);
    if (engineRef.current) {
      engineRef.current.setLanguage(nextLang);
    }
  };

  const handleToggleMod = (modId: ModId) => {
    setActiveMods((prev) => {
      const next = prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId];
      engineRef.current?.setActiveMods(next);
      return next;
    });
  };

  const handleClearMods = () => {
    setActiveMods([]);
    engineRef.current?.setActiveMods([]);
  };

  const handleToggleMute = () => {
    soundEngine.unlock();
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleMuteMusic = () => {
    soundEngine.unlock();
    const next = !musicMuted;
    setMusicMuted(next);
    soundEngine.setMusicMuted(next);
  };

  const handleMuteSfx = () => {
    soundEngine.unlock();
    const next = !sfxMuted;
    setSfxMuted(next);
    soundEngine.setSfxMuted(next);
  };

  const handleChangeMusicVolume = (v: number) => {
    setMusicVolume(v);
    soundEngine.setMusicVolume(v);
  };

  const handleChangeDayNightMusicVolume = (v: number) => {
    setDayNightMusicVolume(v);
    soundEngine.setDayNightMusicVolume(v);
  };

  const handleChangeAmbienceVolume = (v: number) => {
    setAmbienceVolume(v);
    soundEngine.setAmbienceVolume(v);
  };

  const handleChangeSfxVolume = (v: number) => {
    setSfxVolume(v);
    soundEngine.setSfxVolume(v);
  };

  const handlePlayFromMenu = (mapId: MapId) => {
    if (curtainVisible) return;
    soundEngine.stopMenuMusic();
    setCurtainVisible(true);

    transitionTimerRef.current = window.setTimeout(() => {
      const engine = engineRef.current;
      if (engine) {
        engine.setLanguage(lang);
        engine.setActiveMods(activeMods);
        engine.setMap(mapId);
        engine.resetWorld();
        setHud(engine.getHudSnapshot());
        setZoomPct(100);
        setPaused(false);
        engine.paused = false;
      }
      setScreen('playing');
      soundEngine.startMapAmbience();

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setCurtainVisible(false);
        });
      });
    }, 450);
  };

  const handleBackToMenu = () => {
    if (curtainVisible) return;
    soundEngine.stopMapAmbience();
    setCurtainVisible(true);

    transitionTimerRef.current = window.setTimeout(() => {
      setScreen('menu');
      soundEngine.startMenuMusic();
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setCurtainVisible(false);
        });
      });
    }, 420);
  };

  // Compute exact 16:9 stage box fitting inside available space when playing
  useEffect(() => {
    if (screen !== 'playing') return;
    const wrapper = stageWrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const updateLayout = () => {
      const rect = wrapper.getBoundingClientRect();
      const availW = Math.max(320, rect.width);
      const availH = Math.max(180, rect.height);

      let boxW = availW;
      let boxH = (boxW * 9) / 16;
      if (boxH > availH) {
        boxH = availH;
        boxW = (boxH * 16) / 9;
      }

      setStageSize({ w: Math.floor(boxW), h: Math.floor(boxH) });

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = LOGICAL_WIDTH * dpr;
      canvas.height = LOGICAL_HEIGHT * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      setIsPortraitMobile(window.innerHeight > window.innerWidth && window.innerWidth < 768);
    };

    updateLayout();
    const ro = new ResizeObserver(updateLayout);
    ro.observe(wrapper);
    window.addEventListener('orientationchange', updateLayout);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', updateLayout);
    };
  }, [menuOpen, screen]);

  // Main requestAnimationFrame loop when playing
  useEffect(() => {
    if (screen !== 'playing') return;
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      engine.step(dt);
      engine.render(ctx);

      hudTimer += dt;
      if (hudTimer >= 0.12) {
        hudTimer = 0;
        setHud(engine.getHudSnapshot());
        setZoomPct(Math.round(engine.zoom * 100));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [screen]);

  // Map pointer position into 1280x720 logical 16:9 coordinates
  const getLogicalCoords = (clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getLogicalCoords(e.clientX, e.clientY, e.currentTarget);

    if (e.pointerType === 'touch') {
      touchPointsRef.current.set(e.pointerId, pt);
      if (touchPointsRef.current.size === 2) {
        engine.onPointerUp();
        const pts = Array.from(touchPointsRef.current.values());
        pinchStateRef.current = {
          dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
        };
        return;
      }
    }

    const forcePan = e.button === 1 || e.button === 2;
    engine.onPointerDown(pt.x, pt.y, forcePan, e.shiftKey);
    setHud(engine.getHudSnapshot());
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    const pt = getLogicalCoords(e.clientX, e.clientY, e.currentTarget);

    if (e.pointerType === 'touch' && touchPointsRef.current.has(e.pointerId)) {
      touchPointsRef.current.set(e.pointerId, pt);
      if (touchPointsRef.current.size === 2 && pinchStateRef.current) {
        const pts = Array.from(touchPointsRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;

        engine.panBy(midX - pinchStateRef.current.midX, midY - pinchStateRef.current.midY);
        if (pinchStateRef.current.dist > 10 && dist > 10) {
          engine.zoomAt(dist / pinchStateRef.current.dist, midX, midY);
          setZoomPct(Math.round(engine.zoom * 100));
        }

        pinchStateRef.current = { dist, midX, midY };
        return;
      }
    }

    engine.onPointerMove(pt.x, pt.y);
    const nextPrompt = engine.getActivityPrompt();
    if (Boolean(nextPrompt) !== Boolean(hud.activityPrompt) || nextPrompt?.mode !== hud.activityPrompt?.mode) {
      setHud(engine.getHudSnapshot());
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') {
      touchPointsRef.current.delete(e.pointerId);
      if (touchPointsRef.current.size < 2) {
        pinchStateRef.current = null;
      }
    }
    engineRef.current?.onPointerUp();
    if (engineRef.current) {
      setHud(engineRef.current.getHudSnapshot());
    }
  };

  const stopActivityHold = () => {
    if (activityHoldIntervalRef.current !== null) {
      window.clearInterval(activityHoldIntervalRef.current);
      activityHoldIntervalRef.current = null;
    }
  };

  const handleActivityButtonDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const engine = engineRef.current;
    if (!engine) return;
    soundEngine.unlock();
    engine.triggerActivityAction();
    setHud(engine.getHudSnapshot());

    stopActivityHold();
    if (engine.getActivityPrompt()?.mode === 'fire_weapon') {
      activityHoldIntervalRef.current = window.setInterval(() => {
        const curEngine = engineRef.current;
        if (!curEngine || curEngine.getActivityPrompt()?.mode !== 'fire_weapon') {
          stopActivityHold();
          return;
        }
        curEngine.triggerActivityAction();
        setHud(curEngine.getHudSnapshot());
      }, 160);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    const pt = getLogicalCoords(e.clientX, e.clientY, e.currentTarget);
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    engine.zoomAt(factor, pt.x, pt.y);
    setZoomPct(Math.round(engine.zoom * 100));
  };

  const handleChangeToolMode = (mode: ToolMode) => {
    setToolMode(mode);
    if (engineRef.current) engineRef.current.toolMode = mode;
  };

  const handleSelectSpawn = (spawn: SpawnableKind, preferredMode: ToolMode = 'spawn') => {
    setSelectedSpawn(spawn);
    setToolMode(preferredMode);
    if (engineRef.current) {
      engineRef.current.selectedSpawn = spawn;
      engineRef.current.toolMode = preferredMode;
    }
    if (window.innerWidth < 1024) {
      setMenuOpen(false);
    }
  };

  const transitionCurtain = (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 bg-slate-950 transition-opacity duration-500 ease-out pointer-events-none ${
        curtainVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0'
      }`}
    />
  );

  if (screen === 'menu') {
    return (
      <>
        <MainMenu
          lang={lang}
          activeMods={activeMods}
          muted={muted}
          musicVolume={musicVolume}
          dayNightMusicVolume={dayNightMusicVolume}
          ambienceVolume={ambienceVolume}
          sfxVolume={sfxVolume}
          onChangeLang={handleChangeLang}
          onToggleMod={handleToggleMod}
          onClearMods={handleClearMods}
          onToggleMute={handleToggleMute}
          onChangeMusicVolume={handleChangeMusicVolume}
          onChangeDayNightMusicVolume={handleChangeDayNightMusicVolume}
          onChangeAmbienceVolume={handleChangeAmbienceVolume}
          onChangeSfxVolume={handleChangeSfxVolume}
          onPlay={handlePlayFromMenu}
        />
        {transitionCurtain}
      </>
    );
  }

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <TopHud
        lang={lang}
        hud={hud}
        paused={paused}
        slowMo={slowMo}
        muted={muted}
        musicMuted={musicMuted}
        sfxMuted={sfxMuted}
        menuOpen={menuOpen}
        zoomPct={zoomPct}
        onBackToMenu={handleBackToMenu}
        onTogglePause={() => {
          const next = !paused;
          setPaused(next);
          if (engineRef.current) engineRef.current.paused = next;
        }}
        onToggleSlowMo={() => {
          const next = !slowMo;
          setSlowMo(next);
          if (engineRef.current) engineRef.current.slowMo = next;
        }}
        onToggleMute={handleToggleMute}
        onMuteMusic={handleMuteMusic}
        onMuteSfx={handleMuteSfx}
        onToggleMenu={() => setMenuOpen((v) => !v)}
        onZoomIn={() => {
          engineRef.current?.zoomAt(1.2);
          if (engineRef.current) setZoomPct(Math.round(engineRef.current.zoom * 100));
        }}
        onZoomOut={() => {
          engineRef.current?.zoomAt(0.83);
          if (engineRef.current) setZoomPct(Math.round(engineRef.current.zoom * 100));
        }}
        onResetCamera={() => {
          engineRef.current?.resetCamera();
          setZoomPct(100);
        }}
        onCallAmbulance={() => {
          soundEngine.unlock();
          engineRef.current?.callAmbulance();
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onTriggerXray={() => {
          soundEngine.unlock();
          engineRef.current?.triggerXRay();
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onToggleDayNight={() => {
          soundEngine.unlock();
          const engine = engineRef.current;
          if (!engine) return;
          engine.setAutoDayNight(false);
          engine.setTimeOfDay(engine.isDaytime() ? 22.5 : 8.5);
          setHud(engine.getHudSnapshot());
        }}
        onReset={() => {
          engineRef.current?.resetWorld();
          setHud(engineRef.current!.getHudSnapshot());
          setZoomPct(Math.round((engineRef.current?.zoom ?? 1) * 100));
        }}
        onClearMap={() => {
          soundEngine.unlock();
          engineRef.current?.clearMap();
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onClearCameraFollow={() => {
          engineRef.current?.clearCameraFollow();
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onTrainCommand={(dest) => {
          soundEngine.unlock();
          engineRef.current?.commandTrainTo(dest);
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onFollowTrain={() => {
          soundEngine.unlock();
          engineRef.current?.followTrain();
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
      />

      {isPortraitMobile && !dismissPortraitHint && (
        <div className="px-3 py-1.5 bg-amber-500/15 border-b border-amber-500/30 text-amber-200 text-xs flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <RotateCw className="w-3.5 h-3.5 shrink-0" />
            <span>{t.portraitHint}</span>
          </div>
          <button
            type="button"
            onClick={() => setDismissPortraitHint(true)}
            className="p-1 text-amber-200 hover:text-white cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {hud.mapId === 'prison' && hud.prisonSchedule && (
        <div className="px-3 sm:px-4 py-1.5 bg-slate-900/95 border-b border-amber-500/35 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`font-bold px-2 py-0.5 rounded text-[11px] tracking-wide ${
                hud.prisonSchedule.lightsOff
                  ? 'bg-indigo-950 text-indigo-200 border border-indigo-500/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}
            >
              {hud.prisonSchedule.eventLabel}
            </span>
            <span className="text-emerald-300 font-semibold">
              {lang === 'en' ? 'Required Zone:' : 'Olmaları Gereken Yer:'}{' '}
              <span className="text-white underline decoration-emerald-400/70">
                {hud.prisonSchedule.targetZoneLabel}
              </span>
            </span>
            <span className="font-mono-num text-amber-300 font-bold">
              {lang === 'en' ? 'Next in' : 'Sonraki etkinlik'}: {Math.ceil(hud.prisonSchedule.timeLeft)}s
            </span>
          </div>
          <span className="text-[11px] text-rose-300/90 hidden sm:inline">
            {lang === 'en'
              ? 'Click cells to open/lock · No ambulance/police cars (Guards handle emergencies)'
              : 'Hücrelere dokunup aç/kapat · Ambulans & polis giremez (Gardiyanlar müdahale eder)'}
          </span>
        </div>
      )}

      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Clean 16:9 Sandbox Stage (no bottom buttons!) */}
        <div
          ref={stageWrapperRef}
          className="flex-1 bg-slate-950 flex items-center justify-center overflow-hidden p-1 sm:p-2"
        >
          <div
            style={{ width: `${stageSize.w}px`, height: `${stageSize.h}px` }}
            className="relative bg-slate-900 border border-slate-800 rounded-md overflow-hidden shadow-xl shrink-0"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              onWheel={handleWheel}
              onContextMenu={(e) => e.preventDefault()}
              className={`block w-full h-full touch-none ${
                toolMode === 'pan'
                  ? 'cursor-move'
                  : toolMode === 'drag'
                    ? 'cursor-grab active:cursor-grabbing'
                    : toolMode === 'delete'
                      ? 'cursor-not-allowed'
                      : 'cursor-crosshair'
              }`}
            />

            {/* Meydan Günlüğü — top-right corner of the play stage; hidden on phones while SpawnMenu is open */}
            <div
              className={`absolute top-2 right-2 z-20 w-64 sm:w-80 md:w-96 max-w-[calc(100%-1rem)] rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800 shadow-2xl overflow-hidden transition-all duration-200 ${
                menuOpen ? 'max-lg:hidden' : ''
              }`}
            >
              {/* Header Toggle */}
              <button
                type="button"
                onClick={() => setLogOpen((v) => !v)}
                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-200 hover:bg-slate-900/80 cursor-pointer bg-slate-950/60"
              >
                <span className="flex items-center gap-2 truncate">
                  <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                  <span className="truncate">{t.squareLog}</span>
                  {hud.photos.filter((p) => p.isFavorite).length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono font-bold flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      <span>{hud.photos.filter((p) => p.isFavorite).length}</span>
                    </span>
                  )}
                </span>
                {logOpen ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
              </button>

              {logOpen && (
                <div className="flex flex-col border-t border-slate-800/80">
                  {/* Tabs: Events | Gallery | Highlights */}
                  <div className="flex border-b border-slate-800/80 bg-slate-900/50 divide-x divide-slate-800/60 text-[10.5px] sm:text-[11px]">
                    <button
                      type="button"
                      onClick={() => setLogTab('events')}
                      className={`flex-1 py-1.5 px-2 flex items-center justify-center gap-1 font-semibold transition-colors cursor-pointer ${
                        logTab === 'events'
                          ? 'text-amber-300 bg-amber-500/15 border-b-2 border-amber-400'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span className="truncate">{t.logTabEvents}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogTab('gallery')}
                      className={`flex-1 py-1.5 px-2 flex items-center justify-center gap-1 font-semibold transition-colors cursor-pointer ${
                        logTab === 'gallery'
                          ? 'text-amber-300 bg-amber-500/15 border-b-2 border-amber-400'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span className="truncate">{t.logTabGallery}</span>
                      {hud.photos.length > 0 && (
                        <span className="ml-1 px-1.5 py-0.2 rounded-full text-[9px] bg-slate-800 text-slate-300 font-mono">
                          {hud.photos.length}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogTab('highlights')}
                      className={`flex-1 py-1.5 px-2 flex items-center justify-center gap-1 font-semibold transition-colors cursor-pointer ${
                        logTab === 'highlights'
                          ? 'text-amber-300 bg-amber-500/15 border-b-2 border-amber-400'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="truncate">{t.logTabHighlights}</span>
                      {hud.photos.filter((p) => p.isFavorite).length > 0 && (
                        <span className="ml-1 px-1.5 py-0.2 rounded-full text-[9px] bg-amber-500/25 text-amber-300 font-bold font-mono">
                          {hud.photos.filter((p) => p.isFavorite).length}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Tab Content */}
                  <div className="max-h-52 sm:max-h-64 overflow-y-auto">
                    {logTab === 'events' && (
                      <div className="px-2.5 py-2 space-y-1">
                        {hud.eventFeed.length === 0 ? (
                          <div className="text-[11px] text-slate-500 py-2 text-center">—</div>
                        ) : (
                          hud.eventFeed.map((ev) => (
                            <div
                              key={ev.id}
                              className={`text-[10.5px] sm:text-[11px] leading-snug ${
                                ev.tone === 'danger'
                                  ? 'text-rose-300'
                                  : ev.tone === 'medical'
                                    ? 'text-emerald-300'
                                    : ev.tone === 'police'
                                      ? 'text-sky-300'
                                      : ev.tone === 'good'
                                        ? 'text-lime-300'
                                        : 'text-slate-300'
                              }`}
                            >
                              • {ev.text}
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {logTab === 'gallery' && (
                      <div className="p-2">
                        {hud.photos.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-400 leading-relaxed">
                            {t.noPhotosYet}
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {hud.photos.map((photo) => (
                              <PhotoCard
                                key={photo.id}
                                photo={photo}
                                onSelect={() => setSelectedPhoto(photo)}
                                onToggleFavorite={(e) => {
                                  e.stopPropagation();
                                  handleToggleFavoritePhoto(photo.id);
                                }}
                                starTooltip={photo.isFavorite ? t.unstarPhoto : t.starPhoto}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {logTab === 'highlights' && (
                      <div className="p-2">
                        {hud.photos.filter((p) => p.isFavorite).length === 0 ? (
                          <div className="p-4 text-center text-xs text-amber-300/80 leading-relaxed flex flex-col items-center gap-2">
                            <Star className="w-6 h-6 text-amber-400/50" />
                            <span>{t.noHighlightsYet}</span>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {hud.photos
                              .filter((p) => p.isFavorite)
                              .map((photo) => (
                                <PhotoCard
                                  key={photo.id}
                                  photo={photo}
                                  onSelect={() => setSelectedPhoto(photo)}
                                  onToggleFavorite={(e) => {
                                    e.stopPropagation();
                                    handleToggleFavoritePhoto(photo.id);
                                  }}
                                  starTooltip={t.unstarPhoto}
                                />
                              ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {hud.activityPrompt && (
              <>
                {(['left-4', 'right-4'] as const).map((sideClass) => {
                  const isEquip = hud.activityPrompt!.mode === 'equip_weapon';
                  return (
                    <button
                      key={sideClass}
                      type="button"
                      onPointerDown={handleActivityButtonDown}
                      onPointerUp={stopActivityHold}
                      onPointerCancel={stopActivityHold}
                      onPointerLeave={stopActivityHold}
                      aria-label={hud.activityPrompt!.label}
                      title={`${hud.activityPrompt!.label} (F / Space)`}
                      className={`absolute bottom-4 ${sideClass} z-20 flex flex-col items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 shadow-2xl backdrop-blur-sm transition-transform active:scale-90 select-none touch-none cursor-pointer ${
                        isEquip
                          ? 'bg-sky-500/85 hover:bg-sky-400 border-sky-200 text-slate-950 shadow-sky-500/40'
                          : 'bg-rose-600/85 hover:bg-rose-500 border-amber-300 text-white shadow-rose-600/45'
                      }`}
                    >
                      {isEquip ? (
                        <Hand className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4]" />
                      ) : (
                        <Crosshair className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4]" />
                      )}
                      <span className="mt-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-tight leading-none">
                        {hud.activityPrompt!.label}
                      </span>
                    </button>
                  );
                })}
              </>
            )}
            {hud.contextTarget && (() => {
              const ctxTarget = hud.contextTarget;
              const leftPct = Math.max(13, Math.min(87, (ctxTarget.screenX / LOGICAL_WIDTH) * 100));
              const topPct = Math.max(12, Math.min(84, (ctxTarget.screenY / LOGICAL_HEIGHT) * 100));
              const placeBelow = topPct < 34;
              return (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute z-30 -translate-x-1/2 ${
                    placeBelow ? 'translate-y-4' : '-translate-y-full -mt-3'
                  } w-44 sm:w-48 rounded-xl bg-slate-950/95 backdrop-blur-md border border-slate-700 shadow-2xl overflow-hidden text-xs`}
                >
                  <div className="px-2.5 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-100 truncate text-[11px]">{ctxTarget.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        engineRef.current?.clearContextTarget();
                        if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                      }}
                      aria-label={t.close}
                      className="p-0.5 text-slate-400 hover:text-white rounded cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-1.5 flex flex-col gap-1">
                    {(() => {
                      const isFollowing =
                        hud.cameraFollow?.kind === ctxTarget.kind && hud.cameraFollow?.id === ctxTarget.id;
                      return (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            if (isFollowing) {
                              engineRef.current?.clearCameraFollow();
                            } else {
                              engineRef.current?.setCameraFollow(ctxTarget.kind, ctxTarget.id);
                            }
                            if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                            isFollowing
                              ? 'bg-cyan-500/25 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/40'
                              : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300'
                          }`}
                        >
                          <Crosshair className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                          <span>{isFollowing ? t.contextUnfollowCam : t.contextFollowCam}</span>
                        </button>
                      );
                    })()}
                    {ctxTarget.kind === 'vehicle' && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          engineRef.current?.openControlPanelForVehicle(ctxTarget.id);
                          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.contextControlPanel}</span>
                      </button>
                    )}
                    {ctxTarget.kind === 'character' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            engineRef.current?.openControlPanel(ctxTarget.id);
                            if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.contextControlPanel}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            engineRef.current?.openDoctorView(ctxTarget.id);
                            if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.contextDoctorView}</span>
                        </button>
                      </>
                    )}
                    {ctxTarget.kind !== 'train' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            engineRef.current?.flipContextTarget(ctxTarget.kind, ctxTarget.id);
                            if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <FlipHorizontal2 className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                          <span>{t.contextFlip}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            engineRef.current?.togglePinContextTarget(ctxTarget.kind, ctxTarget.id);
                            if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                            ctxTarget.pinned
                              ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300'
                              : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-200'
                          }`}
                        >
                          {ctxTarget.pinned ? (
                            <PinOff className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                          ) : (
                            <Pin className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                          )}
                          <span>{ctxTarget.pinned ? t.contextUnfreeze : t.contextFreeze}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            engineRef.current?.deleteContextTarget(ctxTarget.kind, ctxTarget.id);
                            if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.contextDelete}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Responsive Spawn & Control Drawer */}
        {menuOpen && (
          <div className="max-lg:fixed max-lg:inset-0 max-lg:z-40 max-lg:flex max-lg:justify-end">
            <div
              className="hidden max-lg:block fixed inset-0 bg-black/50"
              onClick={() => setMenuOpen(false)}
            />
            <div className="relative z-10 h-full">
              <SpawnMenu
                lang={lang}
                toolMode={toolMode}
                selectedSpawn={selectedSpawn}
                weather={hud.weather}
                autoWeather={hud.autoWeather}
                timeOfDay={hud.timeOfDay}
                autoDayNight={hud.autoDayNight}
                dayPhaseLabel={hud.dayPhaseLabel}
                selectedCount={hud.selectedCount ?? 0}
                ropeCount={hud.ropeCount ?? 0}
                buildSlots={buildSlots}
                onChangeToolMode={handleChangeToolMode}
                onSelectSpawn={handleSelectSpawn}
                onQuickSpawn={(spawn) => {
                  soundEngine.unlock();
                  engineRef.current?.spawnAtViewCenter(spawn);
                }}
                onTogglePinSelected={() => {
                  soundEngine.unlock();
                  engineRef.current?.togglePinSelected();
                  if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                }}
                onDeleteSelected={() => {
                  soundEngine.unlock();
                  engineRef.current?.deleteSelected();
                  if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                }}
                onClearSelection={() => {
                  engineRef.current?.clearSelection();
                  if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                }}
                onSaveBuildSlot={(idx) => {
                  soundEngine.unlock();
                  const engine = engineRef.current;
                  if (!engine) return;
                  engine.saveBuildSlot(idx);
                  setBuildSlots(engine.getBuildSlots());
                  setHud(engine.getHudSnapshot());
                }}
                onLoadBuildSlot={(idx) => {
                  soundEngine.unlock();
                  const engine = engineRef.current;
                  if (!engine) return;
                  engine.loadBuildSlot(idx);
                  setHud(engine.getHudSnapshot());
                }}
                onClearBuildSlot={(idx) => {
                  soundEngine.unlock();
                  const engine = engineRef.current;
                  if (!engine) return;
                  engine.clearBuildSlot(idx);
                  setBuildSlots(engine.getBuildSlots());
                }}
                onSetWeather={(nextWeather) => {
                  soundEngine.unlock();
                  engineRef.current?.setWeather(nextWeather, true);
                  if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                }}
                onToggleAutoWeather={() => {
                  if (!engineRef.current) return;
                  engineRef.current.setAutoWeather(!engineRef.current.autoWeather);
                  setHud(engineRef.current.getHudSnapshot());
                }}
                onSetTimeOfDay={(hour) => {
                  soundEngine.unlock();
                  if (!engineRef.current) return;
                  engineRef.current.setAutoDayNight(false);
                  engineRef.current.setTimeOfDay(hour);
                  setHud(engineRef.current.getHudSnapshot());
                }}
                onToggleAutoDayNight={() => {
                  soundEngine.unlock();
                  if (!engineRef.current) return;
                  engineRef.current.setAutoDayNight(!engineRef.current.autoDayNight);
                  setHud(engineRef.current.getHudSnapshot());
                }}
                onTriggerToxicBurger={() => {
                  soundEngine.unlock();
                  engineRef.current?.triggerToxicBurgerScenario();
                }}
                onTriggerFight={() => {
                  soundEngine.unlock();
                  engineRef.current?.triggerFightScenario();
                }}
                onTriggerExplosion={() => {
                  soundEngine.unlock();
                  engineRef.current?.triggerExplosionWave();
                  if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
                }}
                onClose={() => setMenuOpen(false)}
              />
            </div>
          </div>
        )}
      </div>

      <AutopsyModal
        character={hud.inspectedCharacter && !hud.inspectedCharacter.alive ? hud.inspectedCharacter : null}
        lang={lang}
        onClose={() => {
          engineRef.current?.clearInspectedCharacter();
        }}
      />

      <DoctorViewModal
        character={hud.doctorViewCharacter ?? null}
        lang={lang}
        onClose={() => {
          engineRef.current?.closeDoctorView();
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
      />

      <CharacterControlPanelModal
        character={hud.controlPanelCharacter ?? null}
        vehicle={hud.controlPanelVehicle ?? null}
        lang={lang}
        onMoveInput={(charId, dir, running) => {
          engineRef.current?.setCharacterControlInput(charId, dir, running);
        }}
        onRandomDance={(charId) => {
          soundEngine.unlock();
          engineRef.current?.triggerCharacterRandomDance(charId);
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onGesture={(charId, gesture) => {
          soundEngine.unlock();
          engineRef.current?.triggerCharacterGesture(charId, gesture);
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onVehicleInput={(vehId, throttle, boost) => {
          engineRef.current?.setVehicleControlInput(vehId, throttle, boost);
        }}
        onVehicleHorn={(vehId) => {
          soundEngine.unlock();
          engineRef.current?.honkVehicle(vehId);
        }}
        onVehicleToggleLights={(vehId) => {
          soundEngine.unlock();
          engineRef.current?.toggleVehicleLights(vehId);
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
        onClose={() => {
          engineRef.current?.closeControlPanel();
          if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
        }}
      />

      {selectedPhoto && (
        <PhotoDetailModal
          photo={selectedPhoto}
          lang={lang}
          onClose={() => setSelectedPhoto(null)}
          onToggleFavorite={handleToggleFavoritePhoto}
        />
      )}

      {transitionCurtain}
    </div>
  );
}
