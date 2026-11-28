import React, { useEffect, useRef, useState } from 'react';
import {
  Car,
  Footprints,
  Gamepad2,
  Gauge,
  GripHorizontal,
  Hand,
  Lightbulb,
  Megaphone,
  Music,
  Sparkles,
  UserCheck,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { Character, Lang, PlayerVehicle } from '../game/types';
import { UI_TEXT } from '../game/i18n';
import { getFruitPalette } from '../game/pixelSprites';

interface CharacterControlPanelModalProps {
  character: Character | null;
  vehicle?: PlayerVehicle | null;
  lang: Lang;
  onMoveInput: (charId: number, moveDir: -1 | 0 | 1, running: boolean) => void;
  onRandomDance: (charId: number) => void;
  onGesture: (charId: number, gesture: 'wave' | 'salute' | 'cheer') => void;
  onVehicleInput?: (vehId: number, throttle: number, boost: boolean) => void;
  onVehicleHorn?: (vehId: number) => void;
  onVehicleToggleLights?: (vehId: number) => void;
  onClose: () => void;
}

const JOY_RADIUS = 44;

export function CharacterControlPanelModal({
  character,
  vehicle = null,
  lang,
  onMoveInput,
  onRandomDance,
  onGesture,
  onVehicleInput,
  onVehicleHorn,
  onVehicleToggleLights,
  onClose,
}: CharacterControlPanelModalProps) {
  const t = UI_TEXT[lang];
  const panelRef = useRef<HTMLDivElement | null>(null);
  const joyRef = useRef<HTMLDivElement | null>(null);
  const [running, setRunning] = useState(false);
  const [boostToggle, setBoostToggle] = useState(false);
  const [joyVec, setJoyVec] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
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

  const charId = character?.id ?? null;
  const vehId = vehicle?.id ?? null;
  const activeKey = vehId !== null ? `veh:${vehId}` : charId !== null ? `char:${charId}` : null;

  const onMoveInputRef = useRef(onMoveInput);
  onMoveInputRef.current = onMoveInput;
  const onVehicleInputRef = useRef(onVehicleInput);
  onVehicleInputRef.current = onVehicleInput;

  useEffect(() => {
    setJoyVec({ x: 0, y: 0 });
    setJoyActive(false);
    setRunning(false);
    setBoostToggle(false);
    setOffset({ x: 0, y: 0 });
    setDragging(false);
    dragStartRef.current = null;
  }, [activeKey]);

  // Sync character motion from joystick vector + run toggle
  useEffect(() => {
    if (charId === null || vehId !== null) return;
    const moveDir: -1 | 0 | 1 = joyVec.x < -0.22 ? -1 : joyVec.x > 0.22 ? 1 : 0;
    const sprintRequested = running || joyVec.y < -0.45 || Math.abs(joyVec.x) > 0.82;
    onMoveInputRef.current(charId, moveDir, sprintRequested && moveDir !== 0);
  }, [charId, vehId, joyVec, running]);

  // Sync vehicle throttle & boost from joystick vector + boost toggle
  useEffect(() => {
    if (vehId === null) return;
    const throttle = Math.abs(joyVec.x) < 0.1 ? 0 : Math.max(-1, Math.min(1, joyVec.x));
    const boost = boostToggle || joyVec.y < -0.45;
    onVehicleInputRef.current?.(vehId, throttle, boost);
  }, [vehId, joyVec, boostToggle]);

  // Turn off run toggle automatically if character becomes exhausted
  useEffect(() => {
    if (!character) return;
    if ((character.exhaustedTimer ?? 0) > 0 && running) {
      setRunning(false);
    }
  }, [character, running]);

  // Arrow / WASD keyboard support mapped directly to the virtual joystick
  useEffect(() => {
    if (activeKey === null) return;
    let leftDown = false;
    let rightDown = false;
    let upDown = false;
    let downDown = false;

    const syncKeys = () => {
      const x = leftDown && !rightDown ? -1 : rightDown && !leftDown ? 1 : 0;
      const y = upDown && !downDown ? -1 : downDown && !upDown ? 1 : 0;
      setJoyVec({ x, y });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || k === 'a') {
        e.preventDefault();
        if (!leftDown) {
          leftDown = true;
          syncKeys();
        }
      } else if (e.key === 'ArrowRight' || k === 'd') {
        e.preventDefault();
        if (!rightDown) {
          rightDown = true;
          syncKeys();
        }
      } else if (e.key === 'ArrowUp' || k === 'w') {
        e.preventDefault();
        if (!upDown) {
          upDown = true;
          syncKeys();
        }
      } else if (e.key === 'ArrowDown' || k === 's') {
        e.preventDefault();
        if (!downDown) {
          downDown = true;
          syncKeys();
        }
      } else if (e.key === 'Shift') {
        if (vehId !== null) setBoostToggle(true);
        else setRunning(true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || k === 'a') {
        leftDown = false;
        syncKeys();
      } else if (e.key === 'ArrowRight' || k === 'd') {
        rightDown = false;
        syncKeys();
      } else if (e.key === 'ArrowUp' || k === 'w') {
        upDown = false;
        syncKeys();
      } else if (e.key === 'ArrowDown' || k === 's') {
        downDown = false;
        syncKeys();
      } else if (e.key === 'Shift') {
        if (vehId !== null) setBoostToggle(false);
        else setRunning(false);
      }
    };

    const onBlur = () => {
      leftDown = false;
      rightDown = false;
      upDown = false;
      downDown = false;
      setJoyVec({ x: 0, y: 0 });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [activeKey, vehId]);

  useEffect(() => {
    if (!dragging) return;
    const onPointerMove = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const dx = e.clientX - dragStartRef.current.pointerX;
      const dy = e.clientY - dragStartRef.current.pointerY;
      const clampedX = Math.max(
        dragStartRef.current.minX,
        Math.min(dragStartRef.current.maxX, dragStartRef.current.origX + dx)
      );
      const clampedY = Math.max(
        dragStartRef.current.minY,
        Math.min(dragStartRef.current.maxY, dragStartRef.current.origY + dy)
      );
      setOffset({ x: clampedX, y: clampedY });
    };
    const stopDrag = () => {
      setDragging(false);
      dragStartRef.current = null;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, [dragging]);

  if (!character && !vehicle) return null;

  const isVehicle = Boolean(vehicle);
  const pal = character ? getFruitPalette(character.kind) : null;
  const stamina = character ? Math.max(0, Math.min(100, Math.round(character.stamina ?? 100))) : 100;
  const isExhausted = character ? (character.exhaustedTimer ?? 0) > 0 : false;
  const isDisabled = character
    ? !character.alive || character.collapsed || character.inAgony || character.anesthesiaTimer > 0
    : false;
  const canRun = character ? !isDisabled && !isExhausted && !character.footStabbed && stamina > 0 : false;

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: offset.x,
      origY: offset.y,
      minX: offset.x - rect.left + 8,
      maxX: offset.x + (vw - rect.right) - 8,
      minY: offset.y - rect.top + 8,
      maxY: offset.y + (vh - rect.bottom) - 8,
    };
    setDragging(true);
  };

  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const pad = joyRef.current;
    if (!pad || isDisabled) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > JOY_RADIUS) {
      dx = (dx / dist) * JOY_RADIUS;
      dy = (dy / dist) * JOY_RADIUS;
    }
    setJoyVec({ x: dx / JOY_RADIUS, y: dy / JOY_RADIUS });
  };

  const handleJoyPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDisabled) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setJoyActive(true);
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const handleJoyPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyActive || isDisabled) return;
    e.stopPropagation();
    updateJoystickFromPointer(e.clientX, e.clientY);
  };

  const releaseJoystick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyActive) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture wasn't active
    }
    setJoyActive(false);
    setJoyVec({ x: 0, y: 0 });
  };

  const staminaColor = isExhausted
    ? 'bg-rose-500'
    : stamina <= 30
      ? 'bg-amber-400'
      : 'bg-emerald-400';

  const speedKmh = vehicle ? Math.round(Math.abs(vehicle.vx) * 0.25) : 0;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none flex items-end justify-start p-3 sm:p-4">
      <div
        ref={panelRef}
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        className="pointer-events-auto w-full max-w-[340px] rounded-2xl bg-slate-950/95 backdrop-blur-md border border-slate-700/90 shadow-2xl overflow-hidden text-slate-100"
      >
        {/* Draggable Header */}
        <div
          onPointerDown={handleHeaderPointerDown}
          className={`flex items-center justify-between px-3.5 py-2.5 bg-slate-900/90 border-b border-slate-800 select-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {isVehicle ? (
              <Car className="w-4 h-4 text-teal-400 shrink-0" />
            ) : (
              <Gamepad2 className="w-4 h-4 text-sky-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0 border border-white/20"
                  style={{ backgroundColor: vehicle ? vehicle.color : pal?.base ?? '#38bdf8' }}
                />
                <span className="text-xs font-bold text-white truncate">
                  {vehicle ? vehicle.name : character?.name}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight truncate">
                {isVehicle ? t.vehiclePanelTitle : t.controlPanelTitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <GripHorizontal className="w-4 h-4 text-slate-600" />
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-3.5 space-y-3">
          {vehicle ? (
            /* Vehicle Telemetry Bar */
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                <Gauge className="w-4 h-4 text-teal-400" />
                <span>{t.vehicleSpeed}</span>
              </div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-teal-300">
                {speedKmh} km/h
              </div>
            </div>
          ) : (
            /* Character Stamina Meter */
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Wind className={`w-3.5 h-3.5 ${isExhausted ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`} />
                  <span>{t.controlStamina}</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-xs flex items-center gap-2">
                  {isExhausted && (
                    <span className="text-rose-400 font-sans font-bold">{t.controlOutOfBreath}</span>
                  )}
                  <span className={isExhausted ? 'text-rose-300' : 'text-slate-200'}>{stamina}%</span>
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700/70">
                <div
                  className={`h-full transition-all duration-150 ${staminaColor}`}
                  style={{ width: `${stamina}%` }}
                />
              </div>
            </div>
          )}

          {/* Virtual 2D Joystick + Action Controls */}
          <div className="flex items-center gap-3">
            {/* Analog Virtual Joystick Pad */}
            <div className="flex flex-col items-center gap-1 shrink-0">
              <div
                ref={joyRef}
                onPointerDown={handleJoyPointerDown}
                onPointerMove={handleJoyPointerMove}
                onPointerUp={releaseJoystick}
                onPointerCancel={releaseJoystick}
                className={`relative w-28 h-28 rounded-full border-2 bg-slate-900/95 shadow-inner flex items-center justify-center select-none touch-none ${
                  isDisabled
                    ? 'border-slate-800 opacity-40 cursor-not-allowed'
                    : joyActive
                      ? 'border-sky-400 shadow-sky-500/20 cursor-grabbing'
                      : 'border-slate-700 hover:border-slate-500 cursor-grab'
                }`}
              >
                {/* Crosshair guides */}
                <div className="absolute inset-x-4 top-1/2 h-px bg-slate-700/70 pointer-events-none" />
                <div className="absolute inset-y-4 left-1/2 w-px bg-slate-700/70 pointer-events-none" />
                <span className="absolute top-1.5 text-[9px] font-bold text-slate-500 pointer-events-none">
                  {isVehicle ? 'TURBO' : 'RUN'}
                </span>
                <span className="absolute left-2 text-[10px] font-bold text-slate-500 pointer-events-none">◀</span>
                <span className="absolute right-2 text-[10px] font-bold text-slate-500 pointer-events-none">▶</span>

                {/* Movable Knob */}
                <div
                  style={{
                    transform: `translate3d(${joyVec.x * JOY_RADIUS}px, ${joyVec.y * JOY_RADIUS}px, 0)`,
                  }}
                  className={`w-11 h-11 rounded-full border-2 shadow-lg pointer-events-none transition-colors ${
                    joyActive || Math.abs(joyVec.x) > 0.1 || Math.abs(joyVec.y) > 0.1
                      ? isVehicle
                        ? 'bg-teal-400 border-teal-200 shadow-teal-500/40'
                        : 'bg-sky-400 border-sky-200 shadow-sky-500/40'
                      : 'bg-slate-700 border-slate-500'
                  }`}
                />
              </div>
              <span className="text-[10px] text-slate-400 text-center leading-tight max-w-[116px]">
                {t.controlJoystickHint}
              </span>
            </div>

            {/* Right-side Controls */}
            {vehicle ? (
              <div className="flex-1 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setBoostToggle((prev) => !prev)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    boostToggle || joyVec.y < -0.45
                      ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>{t.vehicleBoost}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onVehicleHorn?.(vehicle.id)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-rose-600/85 hover:bg-rose-500 text-white border border-rose-400/50 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Megaphone className="w-4 h-4 shrink-0" />
                  <span>{t.vehicleHorn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onVehicleToggleLights?.(vehicle.id)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    vehicle.lightsOn
                      ? 'bg-yellow-400 text-slate-950 border-yellow-200'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>{t.vehicleLights}</span>
                </button>
              </div>
            ) : character ? (
              <div className="flex-1 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={!canRun}
                  onClick={() => setRunning((prev) => !prev)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    running && canRun
                      ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  <Footprints className="w-4 h-4 shrink-0" />
                  <span>{t.controlRun}</span>
                </button>

                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onRandomDance(character.id)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-violet-600/85 hover:bg-violet-500 text-white border border-violet-400/50 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Music className="w-4 h-4 shrink-0" />
                  <span>{t.controlRandomDance}</span>
                </button>

                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onGesture(character.id, 'wave')}
                    title={t.controlGestureWave}
                    className="min-h-[36px] px-1.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Hand className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate max-w-full">{t.controlGestureWave}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onGesture(character.id, 'salute')}
                    title={t.controlGestureSalute}
                    className="min-h-[36px] px-1.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="truncate max-w-full">{t.controlGestureSalute}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onGesture(character.id, 'cheer')}
                    title={t.controlGestureCheer}
                    className="min-h-[36px] px-1.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate max-w-full">{t.controlGestureCheer}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <p className="text-[11px] text-slate-400 text-center">{t.controlKeyboardHint}</p>
        </div>
      </div>
    </div>
  );
}
