import React from 'react';
import { Star } from 'lucide-react';
import { GalleryPhoto } from '../game/types';
import { getFruitEmoji } from './PhotoDetailModal';

interface PhotoCardProps {
  photo: GalleryPhoto;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  starTooltip?: string;
}

export function PhotoCard({
  photo,
  onSelect,
  onToggleFavorite,
  starTooltip,
}: PhotoCardProps) {
  return (
    <div
      onClick={onSelect}
      className="group relative rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/60 overflow-hidden cursor-pointer transition-all hover:scale-[1.02] shadow hover:shadow-amber-500/10 flex flex-col"
    >
      {/* Thumbnail */}
      <div className="relative w-full h-20 sm:h-24 bg-slate-950 flex items-center justify-center overflow-hidden">
        {photo.imageData ? (
          <img
            src={photo.imageData}
            alt={photo.caption}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-2 text-center">
            <span className="text-2xl">{getFruitEmoji(photo.photographerKind)}</span>
          </div>
        )}

        {/* Star Button */}
        <button
          type="button"
          onClick={onToggleFavorite}
          title={starTooltip}
          className={`absolute top-1 right-1 p-1 rounded-md backdrop-blur-md transition-transform active:scale-125 z-10 cursor-pointer ${
            photo.isFavorite
              ? 'bg-amber-500/30 text-amber-300 border border-amber-400/50'
              : 'bg-slate-950/70 text-slate-400 hover:text-amber-300 hover:bg-slate-900/90'
          }`}
        >
          <Star
            className={`w-3.5 h-3.5 ${
              photo.isFavorite ? 'fill-amber-400 text-amber-400 drop-shadow' : ''
            }`}
          />
        </button>

        {/* Fruit Tag Pill */}
        <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-950/80 backdrop-blur-sm border border-slate-700/60 text-slate-300 flex items-center gap-1">
          <span>{getFruitEmoji(photo.photographerKind)}</span>
          <span className="truncate max-w-[80px]">{photo.photographerName}</span>
        </div>
      </div>

      {/* Info caption */}
      <div className="p-1.5 flex flex-col justify-between flex-1 bg-slate-900/90 text-left">
        <p className="text-[10px] text-slate-300 line-clamp-1 italic font-medium leading-tight">
          "{photo.caption}"
        </p>
        <span className="text-[8.5px] font-mono text-slate-500 mt-1 truncate">
          {photo.timestampStr}
        </span>
      </div>
    </div>
  );
}
