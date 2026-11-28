import { Star, X, User, Clock, Quote } from 'lucide-react';
import { GalleryPhoto, Lang } from '../game/types';
import { UI_TEXT } from '../game/i18n';

export function getFruitEmoji(kind: string): string {
  switch (kind) {
    case 'strawberry':
      return '🍓';
    case 'coconut':
      return '🥥';
    case 'lemon':
      return '🍋';
    case 'orange':
      return '🍊';
    case 'police':
      return '👮';
    case 'guard':
      return '🛡️';
    case 'warden':
      return '🎖️';
    case 'paramedic':
      return '🚑';
    case 'doctor':
      return '👨‍⚕️';
    case 'cashier':
      return '🛒';
    case 'janitor':
      return '🧹';
    case 'builder':
      return '👷';
    default:
      return '🍉';
  }
}

interface PhotoDetailModalProps {
  photo: GalleryPhoto;
  lang: Lang;
  onClose: () => void;
  onToggleFavorite: (id: number) => void;
}

export function PhotoDetailModal({
  photo,
  lang,
  onClose,
  onToggleFavorite,
}: PhotoDetailModalProps) {
  const t = UI_TEXT[lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm sm:max-w-md rounded-2xl bg-slate-950 border border-slate-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-2">
            <span className="text-base">📸</span>
            <span className="font-bold text-sm text-slate-100">{t.photoDetailTitle}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={t.photoClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Image Preview */}
        <div className="p-4 space-y-3">
          <div className="relative w-full h-44 sm:h-52 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center shadow-inner">
            {photo.imageData ? (
              <img
                src={photo.imageData}
                alt={photo.caption}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-4">
                <span className="text-5xl mb-2 drop-shadow-md">
                  {getFruitEmoji(photo.photographerKind)}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {photo.photographerName}
                </span>
              </div>
            )}

            {/* Corner Badge */}
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/80 backdrop-blur-sm border border-slate-700/80 text-slate-200 flex items-center gap-1 shadow">
              <span>{getFruitEmoji(photo.photographerKind)}</span>
              <span>{photo.photographerName}</span>
            </div>
          </div>

          {/* Star / Favorite Action Button */}
          <button
            type="button"
            onClick={() => onToggleFavorite(photo.id)}
            className={`w-full py-2 px-3 rounded-xl flex items-center justify-center gap-2 font-bold text-xs transition-all cursor-pointer shadow-sm ${
              photo.isFavorite
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 hover:bg-amber-500/30'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Star
              className={`w-4 h-4 transition-transform active:scale-125 ${
                photo.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
              }`}
            />
            <span>{photo.isFavorite ? t.unstarPhoto : t.starPhoto}</span>
          </button>

          {/* Metadata Card */}
          <div className="space-y-2 text-xs bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 text-slate-400">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.photoTakenBy}:</span>
              </span>
              <span className="font-semibold text-slate-200">
                {getFruitEmoji(photo.photographerKind)} {photo.photographerName}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.photoTakenAt}:</span>
              </span>
              <span className="font-mono text-slate-300">{photo.timestampStr}</span>
            </div>

            {photo.caption && (
              <div className="pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <Quote className="w-3.5 h-3.5 text-amber-400/70" />
                  <span>{t.photoQuote}:</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80 text-amber-200/90 italic font-medium leading-relaxed">
                  "{photo.caption}"
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-900/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          >
            {t.photoClose}
          </button>
        </div>
      </div>
    </div>
  );
}
