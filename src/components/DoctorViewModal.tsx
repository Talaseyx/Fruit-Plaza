import React, { useEffect, useRef, useState } from 'react';
import { Activity, Droplets, Eye, GripHorizontal, HeartPulse, Thermometer, Wind, X } from 'lucide-react';
import { Character, Lang } from '../game/types';
import { UI_TEXT } from '../game/i18n';
import { getFruitPalette } from '../game/pixelSprites';

interface DoctorViewModalProps {
  character: Character | null;
  lang: Lang;
  onClose: () => void;
}

export function DoctorViewModal({ character, lang, onClose }: DoctorViewModalProps) {
  const t = UI_TEXT[lang];
  const ecgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bpmRef = useRef(0);
  const aliveRef = useRef(false);
  const hpRatioRef = useRef(1);
  const arrestRef = useRef(false);
  const arrhythmiaRef = useRef(false);
  const flashIntensityRef = useRef(0);
  const prevCharIdRef = useRef<number | null>(null);
  const wasFlatlineRef = useRef(false);
  const flashTimeoutsRef = useRef<number[]>([]);

  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [monitorFlashOn, setMonitorFlashOn] = useState(false);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    origX: number;
    origY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);

  useEffect(() => {
    const clearFlashTimers = () => {
      for (const tid of flashTimeoutsRef.current) {
        window.clearTimeout(tid);
      }
      flashTimeoutsRef.current = [];
    };

    if (!character) {
      clearFlashTimers();
      setOffset({ x: 0, y: 0 });
      setDragging(false);
      setMonitorFlashOn(false);
      flashIntensityRef.current = 0;
      prevCharIdRef.current = null;
      wasFlatlineRef.current = false;
      dragStartRef.current = null;
      return;
    }

    const currBpm = Math.max(0, Math.round(character.heartRate));
    const currFlatline = !character.alive || currBpm <= 0;

    bpmRef.current = currBpm;
    aliveRef.current = character.alive;
    hpRatioRef.current = character.maxHp > 0 ? character.hp / character.maxHp : 0;
    arrestRef.current = Boolean(character.cardiacArrest);
    arrhythmiaRef.current = (character.taserArrhythmiaTimer ?? 0) > 0;

    if (prevCharIdRef.current !== character.id) {
      clearFlashTimers();
      prevCharIdRef.current = character.id;
      wasFlatlineRef.current = currFlatline;
      setMonitorFlashOn(false);
      flashIntensityRef.current = 0;
    } else if (!wasFlatlineRef.current && currFlatline) {
      // Heartbeat just dropped to 0 -> flash red twice!
      wasFlatlineRef.current = true;
      clearFlashTimers();
      setMonitorFlashOn(true);
      flashIntensityRef.current = 1;

      flashTimeoutsRef.current.push(
        window.setTimeout(() => {
          setMonitorFlashOn(false);
          flashIntensityRef.current = 0;
        }, 190),
        window.setTimeout(() => {
          setMonitorFlashOn(true);
          flashIntensityRef.current = 1;
        }, 340),
        window.setTimeout(() => {
          setMonitorFlashOn(false);
          flashIntensityRef.current = 0;
        }, 550)
      );
    } else if (!currFlatline) {
      wasFlatlineRef.current = false;
    }
  }, [character]);

  useEffect(() => {
    return () => {
      for (const tid of flashTimeoutsRef.current) {
        window.clearTimeout(tid);
      }
      flashTimeoutsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!character) return;
    const canvas = ecgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;
    let lastTime = performance.now();
    const samples: number[] = new Array(140).fill(0);

    const samplePQRST = (p: number) => {
      if (p > 0.10 && p < 0.18) {
        return -Math.sin(((p - 0.10) / 0.08) * Math.PI) * 0.18;
      }
      if (p >= 0.22 && p < 0.25) {
        return ((p - 0.22) / 0.03) * 0.22;
      }
      if (p >= 0.25 && p < 0.30) {
        const k = (p - 0.25) / 0.05;
        return 0.22 - k * 1.15;
      }
      if (p >= 0.30 && p < 0.35) {
        const k = (p - 0.30) / 0.05;
        return -0.93 + k * 1.25;
      }
      if (p >= 0.35 && p < 0.40) {
        const k = (p - 0.35) / 0.05;
        return 0.32 * (1 - k);
      }
      if (p >= 0.50 && p < 0.64) {
        return -Math.sin(((p - 0.50) / 0.14) * Math.PI) * 0.28;
      }
      return 0;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const bpm = bpmRef.current;
      const alive = aliveRef.current;
      const hpRatio = hpRatioRef.current;
      const isArrest = arrestRef.current;
      const isArrhythmia = arrhythmiaRef.current;
      const isFlatline = !alive || bpm <= 0;

      const w = canvas.width;
      const h = canvas.height;
      const midY = h * 0.56;
      const flashAlpha = flashIntensityRef.current;

      ctx.fillStyle = flashAlpha > 0 ? '#450a0a' : '#020617';
      ctx.fillRect(0, 0, w, h);
      if (flashAlpha > 0) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.36)';
        ctx.fillRect(0, 0, w, h);
      }

      ctx.strokeStyle = flashAlpha > 0 ? 'rgba(248, 113, 113, 0.45)' : 'rgba(51, 65, 85, 0.35)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 18) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 16) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      if (isFlatline) {
        samples.shift();
        samples.push(0);
      } else if (isArrhythmia) {
        const erraticRate = Math.max(0.45, (bpm / 60) * (0.75 + Math.sin(now * 0.017) * 0.65));
        const steps = 2;
        for (let s = 0; s < steps; s++) {
          phase = (phase + (dt / steps) * erraticRate) % 1;
          samples.shift();
          const tremor = (Math.sin(now * 0.09 + phase * 18) * 0.08) + (Math.random() - 0.5) * 0.06;
          const spike = samplePQRST(phase) * (0.85 + Math.sin(now * 0.023) * 0.35);
          samples.push(Math.max(-1.05, Math.min(1.05, spike + tremor)));
        }
      } else {
        const beatsPerSec = Math.max(0.25, bpm / 60);
        const steps = 2;
        for (let s = 0; s < steps; s++) {
          phase = (phase + (dt / steps) * beatsPerSec) % 1;
          samples.shift();
          samples.push(samplePQRST(phase));
        }
      }

      const strokeColor =
        flashAlpha > 0
          ? '#ff4d4f'
          : isFlatline
            ? '#94a3b8'
            : isArrest || isArrhythmia
              ? '#ef4444'
              : hpRatio <= 0.5
                ? '#facc15'
                : '#22c55e';

      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = flashAlpha > 0 ? 3.0 : 2.2;
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = flashAlpha > 0 ? 14 : isFlatline ? 0 : 7;
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const sx = (i / (samples.length - 1)) * w;
        const sy = midY + samples[i] * (h * 0.42);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();

      const lastVal = samples[samples.length - 1];
      ctx.fillStyle = flashAlpha > 0 ? '#fecaca' : '#f8fafc';
      ctx.beginPath();
      ctx.arc(w - 3, midY + lastVal * (h * 0.42), 2.5, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [Boolean(character)]);

  if (!character) return null;

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const panel = panelRef.current;
    if (!panel) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = panel.getBoundingClientRect();
    const minX = offset.x - (rect.left - 8);
    const maxX = offset.x + (window.innerWidth - 8 - rect.right);
    const minY = offset.y - (rect.top - 8);
    const maxY = offset.y + (window.innerHeight - 8 - rect.bottom);

    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: offset.x,
      origY: offset.y,
      minX,
      maxX,
      minY,
      maxY,
    };
    setDragging(true);
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    e.stopPropagation();
    const d = dragStartRef.current;
    const nextX = Math.max(d.minX, Math.min(d.maxX, d.origX + (e.clientX - d.pointerX)));
    const nextY = Math.max(d.minY, Math.min(d.maxY, d.origY + (e.clientY - d.pointerY)));
    setOffset({ x: nextX, y: nextY });
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    e.stopPropagation();
    dragStartRef.current = null;
    setDragging(false);
  };

  const pal = getFruitPalette(character.kind);
  const bpm = Math.max(0, Math.round(character.heartRate));
  const hpPct = character.maxHp > 0 ? Math.max(0, (character.hp / character.maxHp) * 100) : 0;
  const isFlatline = !character.alive || bpm <= 0;
  const isCardiacArrest = Boolean(character.cardiacArrest) && character.alive;
  const isArrhythmia = (character.taserArrhythmiaTimer ?? 0) > 0 && character.alive && !isCardiacArrest;
  const isWarningRate = !isFlatline && !isCardiacArrest && !isArrhythmia && hpPct <= 50;

  const bloodLossCount = Math.min(30, Number((character.bloodCounter ?? 0).toFixed(1)));
  const airwayPct = Math.max(0, Math.min(100, Math.round(character.airway)));
  const consciousnessPct = Math.max(0, Math.min(100, Math.round(character.consciousness ?? (character.alive ? 100 : 0))));

  const activeConditions: { label: string; tone: 'gray' | 'red' | 'amber' | 'sky' | 'purple' | 'emerald' }[] = [];
  if (!character.alive) {
    activeConditions.push({ label: t.doctorStatusDead, tone: 'gray' });
  }
  if (isCardiacArrest) {
    activeConditions.push({ label: t.doctorStatusCardiacArrest, tone: 'red' });
  }
  if (isArrhythmia) {
    activeConditions.push({ label: t.doctorStatusArrhythmia, tone: 'red' });
  }
  if (character.hasFlu) {
    activeConditions.push({ label: t.doctorStatusFlu, tone: 'amber' });
  }
  if (character.hasConjunctivitis) {
    activeConditions.push({ label: t.doctorStatusConjunctivitis, tone: 'red' });
  }
  if (character.anesthesiaTimer > 0) {
    activeConditions.push({ label: t.doctorStatusAnesthesia, tone: 'purple' });
  }
  if (character.bleedingTimer > 0 || bloodLossCount >= 8) {
    activeConditions.push({ label: t.doctorStatusBleeding, tone: 'red' });
  }
  if (
    character.toxicBurgerStage !== 'none' ||
    (character.poisonPillTimer ?? 0) > 0 ||
    character.suspiciousStage !== 'none' ||
    character.colaSick ||
    character.toxicColaTimer > 0
  ) {
    activeConditions.push({ label: t.doctorStatusPoisoned, tone: 'amber' });
  }
  if ((character.burningTimer ?? 0) > 0) {
    activeConditions.push({ label: t.doctorStatusBurning, tone: 'red' });
  }
  if (character.lungsDamaged) {
    activeConditions.push({ label: t.doctorStatusLungStabbed, tone: 'red' });
  }
  if (character.stomachDamaged) {
    activeConditions.push({ label: t.doctorStatusStomachStabbed, tone: 'red' });
  }
  if (character.footStabbed) {
    activeConditions.push({ label: t.doctorStatusFootStabbed, tone: 'amber' });
  }
  if (character.stabWoundPart === 'head' || (character.bonkedTimer ?? 0) > 0) {
    activeConditions.push({ label: t.doctorStatusHeadStabbed, tone: 'red' });
  }
  if ((character.chokingFoodTimer ?? 0) > 0 || airwayPct < 85) {
    activeConditions.push({ label: t.doctorStatusSuffocating, tone: 'purple' });
  }
  if (character.temperature < 34) {
    activeConditions.push({ label: t.doctorStatusHypothermia, tone: 'sky' });
  }
  if (activeConditions.length === 0) {
    activeConditions.push({ label: t.doctorStatusHealthy, tone: 'emerald' });
  }

  return (
    <div
      ref={panelRef}
      onPointerDown={(e) => e.stopPropagation()}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className="fixed top-12 right-2.5 z-40 w-[336px] sm:w-[374px] max-w-[calc(100vw-16px)] bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-200"
    >
      {/* Draggable Header */}
      <div
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
        className={`px-3 py-1.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/90 select-none touch-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <HeartPulse
            className={`w-4 h-4 shrink-0 ${
              isFlatline
                ? 'text-slate-400'
                : isCardiacArrest || isArrhythmia
                  ? 'text-rose-500 animate-pulse'
                  : isWarningRate
                    ? 'text-amber-400 animate-pulse'
                    : 'text-emerald-400 animate-pulse'
            }`}
          />
          <h2 className="text-xs font-bold text-white tracking-tight truncate">{t.doctorViewTitle}</h2>
        </div>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          aria-label={t.close}
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Compact Body */}
      <div className="p-2.5 space-y-2 text-[11px]">
        {/* Patient Identity + HP + Temp */}
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-slate-950/70 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center font-bold text-white text-xs shrink-0 border border-white/10"
              style={{ backgroundColor: pal.base }}
            >
              {character.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-bold text-white truncate">{character.name}</div>
              <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                {t.doctorHpLabel}: {Math.max(0, Math.round(character.hp))}/{character.maxHp} ({Math.round(hpPct)}%)
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono tabular-nums text-[10.5px] text-slate-200 shrink-0">
            <Thermometer className="w-3 h-3 text-sky-400" />
            <span>{character.temperature.toFixed(1)}°C</span>
          </div>
        </div>

        {/* ECG Oscilloscope & BPM Readout */}
        <div
          className={`p-2 rounded-lg border transition-colors duration-75 ${
            monitorFlashOn
              ? 'bg-red-600/45 border-red-400 shadow-[0_0_24px_rgba(239,68,68,0.85)]'
              : isFlatline
                ? 'bg-zinc-950/90 border-zinc-700'
                : isCardiacArrest || isArrhythmia
                  ? 'bg-rose-950/35 border-rose-600/60'
                  : isWarningRate
                    ? 'bg-amber-950/25 border-amber-500/50'
                    : 'bg-emerald-950/20 border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1 font-semibold text-[10px] uppercase tracking-wider">
              <Activity
                className={`w-3.5 h-3.5 ${
                  monitorFlashOn
                    ? 'text-red-200'
                    : isFlatline
                      ? 'text-slate-400'
                      : isCardiacArrest || isArrhythmia
                        ? 'text-rose-400'
                        : isWarningRate
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                }`}
              />
              <span
                className={
                  monitorFlashOn
                    ? 'text-red-100'
                    : isFlatline
                      ? 'text-slate-300'
                      : isCardiacArrest || isArrhythmia
                        ? 'text-rose-300'
                        : isWarningRate
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                }
              >
                {isFlatline
                  ? t.doctorFlatline
                  : isCardiacArrest
                    ? t.doctorCardiacArrest
                    : isArrhythmia
                      ? t.doctorArrhythmia
                      : t.doctorHeartRate}
              </span>
            </div>
            {(isCardiacArrest || isArrhythmia) && (
              <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold text-[9px] tracking-wide animate-pulse">
                {isCardiacArrest ? t.doctorCardiacArrest : t.doctorArrhythmia}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <canvas
              ref={ecgCanvasRef}
              width={236}
              height={54}
              className={`flex-1 min-w-0 h-[54px] rounded border transition-colors duration-75 ${
                monitorFlashOn ? 'border-red-400 bg-red-950' : 'border-slate-800 bg-slate-950'
              }`}
            />
            <div
              className={`w-20 shrink-0 h-[54px] flex flex-col items-center justify-center rounded border px-1 transition-colors duration-75 ${
                monitorFlashOn
                  ? 'bg-red-600/75 border-red-300 text-white'
                  : isFlatline
                    ? 'bg-zinc-900/95 border-zinc-700 text-zinc-400'
                    : isCardiacArrest || isArrhythmia
                      ? 'bg-rose-950/70 border-rose-500/60 text-rose-300'
                      : isWarningRate
                        ? 'bg-amber-950/60 border-amber-500/60 text-amber-300'
                        : 'bg-emerald-950/50 border-emerald-500/50 text-emerald-400'
              }`}
            >
              <span
                className={`font-black font-mono tabular-nums leading-none ${
                  monitorFlashOn
                    ? 'text-4xl text-white'
                    : isFlatline
                      ? 'text-4xl text-zinc-400'
                      : 'text-2xl'
                }`}
              >
                {isFlatline ? 0 : bpm}
              </span>
              <span className="text-[9px] font-bold tracking-widest mt-0.5 opacity-80">BPM</span>
            </div>
          </div>
        </div>

        {/* 3-Column Compact Vitals */}
        <div className="grid grid-cols-3 gap-1.5">
          {/* Blood Counter */}
          <div className="px-2 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-rose-300">
              <span className="flex items-center gap-0.5 truncate">
                <Droplets className="w-3 h-3 text-rose-400 shrink-0" />
                <span className="truncate">{t.doctorBloodCounter}</span>
              </span>
            </div>
            <div className="font-mono tabular-nums font-bold text-[11px] text-white leading-none">
              {bloodLossCount}/30
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  bloodLossCount >= 22 ? 'bg-rose-500' : bloodLossCount >= 10 ? 'bg-amber-500' : 'bg-rose-400/80'
                }`}
                style={{ width: `${Math.min(100, (bloodLossCount / 30) * 100)}%` }}
              />
            </div>
          </div>

          {/* Airway */}
          <div className="px-2 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-sky-300">
              <span className="flex items-center gap-0.5 truncate">
                <Wind className="w-3 h-3 text-sky-400 shrink-0" />
                <span className="truncate">{t.doctorAirway}</span>
              </span>
            </div>
            <div className="font-mono tabular-nums font-bold text-[11px] text-white leading-none">
              {airwayPct}%
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  airwayPct <= 35 ? 'bg-purple-500' : airwayPct <= 70 ? 'bg-amber-400' : 'bg-sky-400'
                }`}
                style={{ width: `${airwayPct}%` }}
              />
            </div>
          </div>

          {/* Consciousness */}
          <div className="px-2 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-emerald-300">
              <span className="flex items-center gap-0.5 truncate">
                <Eye className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{t.doctorConsciousness}</span>
              </span>
            </div>
            <div className="font-mono tabular-nums font-bold text-[11px] text-white leading-none">
              {consciousnessPct}%
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  consciousnessPct === 0
                    ? 'bg-zinc-500'
                    : consciousnessPct <= 15
                      ? 'bg-amber-500'
                      : 'bg-emerald-400'
                }`}
                style={{ width: `${consciousnessPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Status Strip */}
      <div className="px-2.5 py-1.5 border-t border-slate-800 bg-slate-950/95 flex flex-wrap items-center gap-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-0.5">
          {t.doctorStatusHeader}:
        </span>
        {activeConditions.map((cond, idx) => (
          <span
            key={idx}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide border ${
              cond.tone === 'red'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                : cond.tone === 'amber'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : cond.tone === 'purple'
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/50'
                    : cond.tone === 'sky'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/50'
                      : cond.tone === 'gray'
                        ? 'bg-zinc-700/60 text-zinc-200 border-zinc-500/50'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
            }`}
          >
            {cond.label}
          </span>
        ))}
      </div>
    </div>
  );
}
