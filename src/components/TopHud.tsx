import { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Music,
  Bell,
  BellOff,
  Gauge,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  Home,
  AlertTriangle,
  ScanLine,
  Sun,
  Moon,
  TrainFront,
  Crosshair,
  ChevronDown,
  X,
  Eraser,
} from 'lucide-react';
import { UI_TEXT } from '../game/i18n';
import { HudSnapshot, Lang, TrainStopId } from '../game/types';

interface TopHudProps {
  lang: Lang;
  hud: HudSnapshot;
  paused: boolean;
  slowMo: boolean;
  muted: boolean;
  musicMuted: boolean;
  sfxMuted: boolean;
  menuOpen: boolean;
  zoomPct: number;
  onBackToMenu: () => void;
  onTogglePause: () => void;
  onToggleSlowMo: () => void;
  onToggleMute: () => void;
  onMuteMusic: () => void;
  onMuteSfx: () => void;
  onToggleMenu: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetCamera: () => void;
  onCallAmbulance: () => void;
  onTriggerXray: () => void;
  onToggleDayNight: () => void;
  onReset: () => void;
  onClearMap: () => void;
  onClearCameraFollow: () => void;
  onTrainCommand: (dest: TrainStopId) => void;
  onFollowTrain: () => void;
}

export function TopHud({
  lang,
  hud,
  paused,
  slowMo,
  muted,
  musicMuted,
  sfxMuted,
  menuOpen,
  zoomPct,
  onBackToMenu,
  onTogglePause,
  onToggleSlowMo,
  onToggleMute,
  onMuteMusic,
  onMuteSfx,
  onToggleMenu,
  onZoomIn,
  onZoomOut,
  onResetCamera,
  onCallAmbulance,
  onTriggerXray,
  onToggleDayNight,
  onReset,
  onClearMap,
  onClearCameraFollow,
  onTrainCommand,
  onFollowTrain,
}: TopHudProps) {
  const t = UI_TEXT[lang];
  const [trainMenuOpen, setTrainMenuOpen] = useState(false);
  const trainMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!trainMenuOpen) return;
    const onDocPointerDown = (e: PointerEvent) => {
      if (trainMenuRef.current && !trainMenuRef.current.contains(e.target as Node)) {
        setTrainMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDocPointerDown);
    return () => window.removeEventListener('pointerdown', onDocPointerDown);
  }, [trainMenuOpen]);

  const isDay = hud.timeOfDay >= 5 && hud.timeOfDay < 17.5;
  const clockStr = `${String(Math.floor(hud.timeOfDay) % 24).padStart(2, '0')}:${String(
    Math.floor((hud.timeOfDay % 1) * 60)
  ).padStart(2, '0')}`;

  const stopLabel = (stop: TrainStopId) =>
    stop === 'plaza' ? t.trainDestPlaza : stop === 'house' ? t.trainDestHouse : t.trainDestStation;

  return (
    <header className="bg-slate-900 border-b border-slate-800 flex flex-col shrink-0 relative z-30 select-none">
      {/* Tier 1: Üst Bar (Navigasyon, Harita Adı, Canlı Telemetri, Spawn Menüsü Butonu) */}
      <div className="px-2.5 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900">
        {/* Sol Bölüm: Menüye Dönüş + Harita İsmi + Canlı Trend */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBackToMenu}
            title={t.menuBtn}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
          >
            <Home className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">{t.menuBtn}</span>
          </button>

          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap">
            {t.maps[hud.mapId].name}
          </span>

          {hud.hasTrendingStream && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/25 border border-amber-500/60 text-amber-300 animate-pulse text-[11px] font-bold font-mono-num shadow-lg shrink-0">
              <span>🔥 Trending!</span>
              <span className="text-white font-extrabold tracking-wider">100.000</span>
            </div>
          )}
        </div>

        {/* Orta Bölüm: Canlı Telemetri & Durum Göstergesi */}
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 font-mono-num whitespace-nowrap overflow-hidden">
          <span>
            {t.hudFruits}: <strong className="text-emerald-400 font-bold">{hud.aliveCount}</strong>/{hud.characterCount}
          </span>
          {hud.mapId === 'hospital' && hud.elevatorFloor && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-cyan-300">
                {lang === 'en' ? `Elevator ${hud.elevatorFloor}F` : `Asansör ${hud.elevatorFloor}. Kat`}
              </span>
            </>
          )}
          {hud.ambulanceCount > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-amber-300">
                {t.hudAmbulance}: {hud.ambulanceCount}
              </span>
            </>
          )}
          {hud.policeCount > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-sky-400">
                {t.hudPolice}: {hud.policeCount}
              </span>
            </>
          )}
          {(hud.guardCount ?? 0) > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-emerald-400">
                {t.hudGuards}: {hud.guardCount}
              </span>
            </>
          )}
          {hud.weather !== 'clear' && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span
                className={
                  hud.weather === 'acid_rain'
                    ? 'text-lime-400'
                    : hud.weather === 'snow'
                      ? 'text-cyan-200'
                      : hud.weather === 'rain'
                        ? 'text-sky-300'
                        : hud.weather === 'wind'
                          ? 'text-teal-300'
                          : hud.weather === 'tornado'
                            ? 'text-violet-300 font-semibold'
                            : 'text-slate-300'
                }
              >
                {t.weatherTypes[hud.weather].label}
              </span>
            </>
          )}
          {hud.toiletEnabled && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className={hud.toiletDirty ? 'text-lime-400 font-semibold' : 'text-slate-300'}>
                {hud.toiletDirty ? t.toiletDirty : `${t.toiletClean} ${hud.toiletUses ?? 0}/5`}
              </span>
            </>
          )}
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className={isDay ? 'text-amber-300' : 'text-indigo-300'}>
            {clockStr} {hud.dayPhaseLabel}
          </span>
        </div>

        {/* Sağ Bölüm: Spawn Menüsü Aç/Kapa Butonu */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMenu}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
              menuOpen
                ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-600/30 ring-1 ring-emerald-400'
                : 'bg-slate-800 text-slate-100 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-300" />
            <span>{t.spawnBtn}</span>
          </button>
        </div>
      </div>

      {/* Tier 2: Üst UI Butonlarının Tam Altındaki Aksiyon ve Kontrol Satırı */}
      {/* Tüm butonlar responsive olarak sarılır (flex-wrap) ve hiçbir buton ekran dışına taşmaz */}
      <div className="px-2.5 sm:px-4 py-1.5 bg-slate-950/85 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        {/* Sol Taraf: Haritayı Temizle + Sıfırla + Tren Kontrolleri + Kamera Takip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* HARİTAYI TEMİZLE BUTONU (Üst UI butonlarının tam altında) */}
          <button
            type="button"
            onClick={onClearMap}
            title={t.clearMap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-rose-600 hover:bg-rose-500 active:scale-95 text-white shadow-md border border-rose-500/60 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eraser className="w-3.5 h-3.5 text-rose-200" />
            <span>{t.clearMap}</span>
          </button>

          {/* SIFIRLA (DÜNYAYI RESETLE) BUTONU */}
          <button
            type="button"
            onClick={onReset}
            title={t.resetWorld}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 border border-slate-700 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            <span>{t.resetShort}</span>
          </button>

          {/* Tren İstasyonu Haritası Kontrolleri */}
          {hud.mapId === 'train_station' && hud.trainState && (
            <div ref={trainMenuRef} className="relative flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setTrainMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hud.trainState.traveling
                    ? 'bg-sky-600/90 border-sky-400/60 text-white hover:bg-sky-500'
                    : 'bg-cyan-600/90 border-cyan-400/60 text-white hover:bg-cyan-500'
                }`}
              >
                <TrainFront className="w-3.5 h-3.5 shrink-0" />
                <span>{t.trainWhereBtn}</span>
                {hud.trainState.traveling && (
                  <span className="px-1.5 py-0.2 rounded bg-slate-950/60 text-amber-300 font-mono-num text-[10.5px] font-bold">
                    {Math.max(1, Math.ceil(hud.trainState.timeLeft))}s
                  </span>
                )}
                <ChevronDown className="w-3 h-3 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (hud.cameraFollow?.kind === 'train') {
                    onClearCameraFollow();
                  } else {
                    onFollowTrain();
                  }
                }}
                title={t.trainFollowBtn}
                className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hud.cameraFollow?.kind === 'train'
                    ? 'bg-amber-500 text-slate-950 border-amber-300 hover:bg-amber-400'
                    : 'bg-slate-800 text-cyan-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">
                  {hud.cameraFollow?.kind === 'train' ? t.unfollowBtn : t.trainFollowBtn}
                </span>
              </button>

              {trainMenuOpen && (
                <div className="absolute left-0 top-full mt-1.5 z-50 w-60 rounded-xl bg-slate-950/95 backdrop-blur-md border border-slate-700 shadow-2xl overflow-hidden text-xs">
                  <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
                    <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                      <TrainFront className="w-3.5 h-3.5" />
                      <span>{t.trainWhereBtn}</span>
                    </span>
                    <span className="text-[10.5px] font-mono-num text-slate-400">
                      {hud.trainState.traveling
                        ? `${t.trainTraveling} · ${Math.max(1, Math.ceil(hud.trainState.timeLeft))}s`
                        : t.trainArrived}
                    </span>
                  </div>

                  {hud.trainState.traveling && (
                    <div className="px-3 pt-2 pb-1">
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 transition-all duration-150"
                          style={{ width: `${Math.round(hud.trainState.progress * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="p-1.5 flex flex-col gap-1">
                    {(['plaza', 'house', 'station'] as TrainStopId[]).map((stopId) => {
                      const isDest = hud.trainState!.destination === stopId;
                      const isHere = !hud.trainState!.traveling && hud.trainState!.currentStop === stopId;
                      return (
                        <button
                          key={stopId}
                          type="button"
                          onClick={() => {
                            onTrainCommand(stopId);
                            setTrainMenuOpen(false);
                          }}
                          className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 font-semibold transition-colors cursor-pointer ${
                            isHere
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : isDest && hud.trainState!.traveling
                                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-transparent'
                          }`}
                        >
                          <span className="truncate">{stopLabel(stopId)}</span>
                          <span className="text-[10px] font-mono-num shrink-0">
                            {isHere
                              ? `● ${t.trainArrived}`
                              : isDest && hud.trainState!.traveling
                                ? `${Math.max(1, Math.ceil(hud.trainState!.timeLeft))}s`
                                : '30s →'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Kamera Takip Göstergesi (Aktifse) */}
          {hud.cameraFollow && (
            <div className="flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-md bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-xs font-semibold shrink-0">
              <Crosshair className="w-3.5 h-3.5 text-cyan-300 shrink-0 animate-pulse" />
              <span className="hidden xl:inline text-cyan-300">{t.followingLabel}</span>
              <span className="max-w-[85px] sm:max-w-[125px] truncate text-white">{hud.cameraFollow.name}</span>
              <button
                type="button"
                onClick={onClearCameraFollow}
                title={t.unfollowBtn}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cyan-500/30 hover:bg-rose-500/70 text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
                <span className="hidden sm:inline">{t.unfollowBtn}</span>
              </button>
            </div>
          )}
        </div>

        {/* Sağ Taraf: Kamera Yakınlaştırma + Simülasyon Kontrolleri (Üst üste sığacak şekilde flex-wrap) */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {/* Kamera Zoom Kontrol Grubu */}
          <div className="flex items-center bg-slate-800 rounded-md overflow-hidden border border-slate-700 shrink-0">
            <button
              type="button"
              onClick={onZoomOut}
              title={t.zoomOut}
              className="px-2 py-1.5 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onResetCamera}
              title={t.resetCam}
              className="px-1.5 py-1.5 text-[11px] font-mono-num text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {zoomPct}%
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              title={t.zoomIn}
              className="px-2 py-1.5 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Duraklat / Devam Et */}
          <button
            type="button"
            onClick={onTogglePause}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              paused
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline">{paused ? t.resume : t.pause}</span>
          </button>

          {/* Ağır Çekim */}
          <button
            type="button"
            onClick={onToggleSlowMo}
            title={t.slowMo}
            className={`inline-flex items-center p-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              slowMo
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
          </button>

          {/* Gündüz / Gece Değiştirici */}
          <button
            type="button"
            onClick={onToggleDayNight}
            title={t.dayCycleTitle}
            className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isDay
                ? 'bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700'
                : 'bg-indigo-950 text-indigo-200 hover:bg-indigo-900 border border-indigo-500/40'
            }`}
          >
            {isDay ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* Ses ve Müzik Kapatma Grubu */}
          <div className="flex items-center bg-slate-800 rounded-md overflow-hidden border border-slate-700 shrink-0">
            <button
              type="button"
              onClick={onMuteMusic}
              title={musicMuted || muted ? t.unmuteMusicTitle : t.muteMusicTitle}
              className={`p-1.5 text-xs transition-colors cursor-pointer ${
                musicMuted || muted ? 'text-rose-400 hover:bg-slate-700' : 'text-amber-300 hover:bg-slate-700'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onMuteSfx}
              title={sfxMuted || muted ? t.unmuteSfxTitle : t.muteSfxTitle}
              className={`p-1.5 text-xs transition-colors cursor-pointer border-l border-slate-700 ${
                sfxMuted || muted ? 'text-rose-400 hover:bg-slate-700' : 'text-cyan-300 hover:bg-slate-700'
              }`}
            >
              {sfxMuted || muted ? <BellOff className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? t.unmuteTitle : t.muteTitle}
              className="p-1.5 text-xs text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer border-l border-slate-700"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          </div>

          {/* Hastane Röntgen Butonu (Sadece hastane haritasında) */}
          {hud.mapId === 'hospital' && (
            <button
              type="button"
              onClick={onTriggerXray}
              title={t.triggerXray}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hud.xrayScanning
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-cyan-600 text-white hover:bg-cyan-500'
              }`}
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.triggerXray}</span>
            </button>
          )}

          {/* Ambulans Çağır Butonu */}
          <button
            type="button"
            onClick={onCallAmbulance}
            title={
              hud.mapId === 'prison'
                ? lang === 'en'
                  ? 'Ambulances & police cars cannot enter Prison! Guards intervene.'
                  : 'Hapishaneye ambulans ve polis giremez! Gardiyanlar müdahale eder.'
                : t.callAmbulance
            }
            className={`inline-flex items-center justify-center p-2 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hud.mapId === 'prison'
                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                : 'bg-amber-600 text-white hover:bg-amber-500 shadow-xs'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
          </button>
        </div>
      </div>
    </header>
  );
}
