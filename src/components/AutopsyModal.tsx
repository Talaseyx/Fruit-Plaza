import React from 'react';
import { X, FileText, Activity, ShieldAlert, AlertTriangle } from 'lucide-react';
import { Character, Lang } from '../game/types';
import { UI_TEXT } from '../game/i18n';
import { getFruitPalette } from '../game/pixelSprites';

interface AutopsyModalProps {
  character: Character | null;
  lang: Lang;
  onClose: () => void;
}

export function AutopsyModal({ character, lang, onClose }: AutopsyModalProps) {
  const t = UI_TEXT[lang];

  if (!character) return null;

  const pal = getFruitPalette(character.kind);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-rose-500" />
            <h2 className="text-base font-bold text-white">{t.autopsyTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-300">
          {/* Character Identity */}
          <div className="flex items-center gap-3 p-3 bg-slate-950/40 rounded-lg border border-slate-800">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-sm shrink-0 shadow-inner"
              style={{ backgroundColor: pal.base }}
            >
              {character.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-bold text-white">{character.name}</div>
              <div className="text-slate-400 capitalize">
                {character.kind} · HP: {Math.max(0, Math.round(character.hp))} / {character.maxHp}
              </div>
            </div>
          </div>

          {/* Cause of Death */}
          <div className="p-3.5 bg-rose-950/30 border border-rose-900/50 rounded-lg space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-rose-400">
              <ShieldAlert className="w-4 h-4" />
              <span>{t.causeOfDeathLabel}</span>
            </div>
            <div className="text-sm font-medium text-rose-200">
              {character.causeOfDeath || (character.hp <= 0 ? 'Bilinmeyen Ölüm' : 'Karakter Henüz Hayatta')}
            </div>
          </div>

          {/* Damaged Parts */}
          <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-amber-400">
              <AlertTriangle className="w-4 h-4" />
              <span>{t.damagedPartsLabel}</span>
            </div>
            {character.damagedParts && character.damagedParts.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {character.damagedParts.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-amber-500/15 border border-amber-500/40 text-amber-300 rounded font-mono text-[11px]"
                  >
                    {item.part}: {item.desc}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-slate-400 italic">Hasarlı bölge kaydedilmedi.</div>
            )}
          </div>

          {/* Epidemiology & Infection History */}
          <div className="p-3.5 bg-slate-950/50 border border-slate-800 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-sky-400">
              <Activity className="w-4 h-4" />
              <span>{t.epidemiologyTitle}</span>
            </div>
            <div className="text-[11px] font-semibold text-slate-400">{t.infectionHistoryLabel}:</div>
            {character.infectionHistory && character.infectionHistory.length > 0 ? (
              <ul className="space-y-1 pl-4 list-disc text-slate-300">
                {character.infectionHistory.map((hist, idx) => (
                  <li key={idx} className="leading-relaxed">
                    <span className="font-semibold text-sky-300">{hist.sourceName}</span> ({hist.timeAgo}): {hist.desc}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-slate-400 italic">{t.noInfection}</div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
