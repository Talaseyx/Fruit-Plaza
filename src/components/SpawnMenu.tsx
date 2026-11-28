import { useState } from 'react';
import {
  Crosshair,
  Hand,
  Trash2,
  Utensils,
  Users,
  CupSoda,
  Swords,
  Zap,
  X,
  Move,
  CloudRain,
  Snowflake,
  Sun,
  Flame,
  CloudFog,
  Shirt,
  Plus,
  Activity,
  Link2,
  BoxSelect,
  Boxes,
  Pin,
  Save,
  Download,
  Moon,
  Clock,
  Wind,
  Tornado,
  Car,
} from 'lucide-react';
import { UI_TEXT } from '../game/i18n';
import {
  DrinkKind,
  FoodKind,
  Lang,
  MedicalKind,
  PlayerVehicleKind,
  PropKind,
  SavedBuildSlot,
  SpawnableKind,
  ToolMode,
  WeaponKind,
  WeatherType,
} from '../game/types';

type TabKey = 'characters' | 'food' | 'drinks' | 'weapons' | 'medical' | 'props' | 'vehicles' | 'clothes' | 'weather' | 'events';

interface SpawnMenuProps {
  lang: Lang;
  toolMode: ToolMode;
  selectedSpawn: SpawnableKind;
  weather: WeatherType;
  autoWeather: boolean;
  timeOfDay: number;
  autoDayNight: boolean;
  dayPhaseLabel: string;
  selectedCount: number;
  ropeCount: number;
  buildSlots: (SavedBuildSlot | null)[];
  onChangeToolMode: (mode: ToolMode) => void;
  onSelectSpawn: (spawn: SpawnableKind, preferredMode?: ToolMode) => void;
  onQuickSpawn: (spawn: SpawnableKind) => void;
  onTogglePinSelected: () => void;
  onDeleteSelected: () => void;
  onClearSelection: () => void;
  onSaveBuildSlot: (slotIdx: number) => void;
  onLoadBuildSlot: (slotIdx: number) => void;
  onClearBuildSlot: (slotIdx: number) => void;
  onSetWeather: (weather: WeatherType) => void;
  onToggleAutoWeather: () => void;
  onSetTimeOfDay: (hour: number) => void;
  onToggleAutoDayNight: () => void;
  onTriggerToxicBurger: () => void;
  onTriggerFight: () => void;
  onTriggerExplosion: () => void;
  onClose?: () => void;
}

interface SpawnOption {
  id: string;
  label: string;
  sub: string;
  swatch: string;
  spawn: SpawnableKind;
  preferredMode: ToolMode;
}

export function SpawnMenu({
  lang,
  toolMode,
  selectedSpawn,
  weather,
  autoWeather,
  timeOfDay,
  autoDayNight,
  dayPhaseLabel,
  selectedCount,
  ropeCount,
  buildSlots,
  onChangeToolMode,
  onSelectSpawn,
  onQuickSpawn,
  onTogglePinSelected,
  onDeleteSelected,
  onClearSelection,
  onSaveBuildSlot,
  onLoadBuildSlot,
  onClearBuildSlot,
  onSetWeather,
  onToggleAutoWeather,
  onSetTimeOfDay,
  onToggleAutoDayNight,
  onTriggerToxicBurger,
  onTriggerFight,
  onTriggerExplosion,
  onClose,
}: SpawnMenuProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('food');
  const t = UI_TEXT[lang];

  const characterOptions: SpawnOption[] = [
    {
      id: 'char_strawberry',
      label: t.charOptions.strawberry.label,
      sub: t.charOptions.strawberry.desc,
      swatch: '#e11d48',
      spawn: { category: 'character', kind: 'strawberry' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_coconut',
      label: t.charOptions.coconut.label,
      sub: t.charOptions.coconut.desc,
      swatch: '#78350f',
      spawn: { category: 'character', kind: 'coconut' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_lemon',
      label: t.charOptions.lemon.label,
      sub: t.charOptions.lemon.desc,
      swatch: '#facc15',
      spawn: { category: 'character', kind: 'lemon' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_orange',
      label: t.charOptions.orange.label,
      sub: t.charOptions.orange.desc,
      swatch: '#f97316',
      spawn: { category: 'character', kind: 'orange' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_baton_orange',
      label: t.charOptions.batonOrange.label,
      sub: t.charOptions.batonOrange.desc,
      swatch: '#ea580c',
      spawn: { category: 'character', kind: 'orange', armed: 'baton' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_doctor',
      label: t.charOptions.doctor.label,
      sub: t.charOptions.doctor.desc,
      swatch: '#14b8a6',
      spawn: { category: 'character', kind: 'doctor' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_knifer',
      label: t.charOptions.knifer.label,
      sub: t.charOptions.knifer.desc,
      swatch: '#92400e',
      spawn: { category: 'character', kind: 'coconut', armed: 'knife' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_gunner',
      label: t.charOptions.gunner.label,
      sub: t.charOptions.gunner.desc,
      swatch: '#eab308',
      spawn: { category: 'character', kind: 'lemon', armed: 'pistol_9mm' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_streamer',
      label: t.charOptions.streamer.label,
      sub: t.charOptions.streamer.desc,
      swatch: '#ec4899',
      spawn: { category: 'character', kind: 'lemon', livestreamer: true },
      preferredMode: 'spawn',
    },
    {
      id: 'char_police',
      label: t.charOptions.police.label,
      sub: t.charOptions.police.desc,
      swatch: '#2563eb',
      spawn: { category: 'character', kind: 'police' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_cashier',
      label: t.charOptions.cashier.label,
      sub: t.charOptions.cashier.desc,
      swatch: '#059669',
      spawn: { category: 'character', kind: 'cashier' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_janitor',
      label: t.charOptions.janitor.label,
      sub: t.charOptions.janitor.desc,
      swatch: '#0284c7',
      spawn: { category: 'character', kind: 'janitor' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_shotgun',
      label: t.charOptions.shotgun.label,
      sub: t.charOptions.shotgun.desc,
      swatch: '#dc2626',
      spawn: { category: 'character', kind: 'strawberry', armed: 'shotgun' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_rpg',
      label: t.charOptions.rpgFruit.label,
      sub: t.charOptions.rpgFruit.desc,
      swatch: '#3f6212',
      spawn: { category: 'character', kind: 'coconut', armed: 'rpg' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_swat',
      label: t.charOptions.swat.label,
      sub: t.charOptions.swat.desc,
      swatch: '#020617',
      spawn: { category: 'character', kind: 'police', isSwat: true },
      preferredMode: 'spawn',
    },
    {
      id: 'char_guard',
      label: t.charOptions.guard.label,
      sub: t.charOptions.guard.desc,
      swatch: '#16a34a',
      spawn: { category: 'character', kind: 'guard', armed: 'pistol_9mm' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_cadet',
      label: t.charOptions.cadet.label,
      sub: t.charOptions.cadet.desc,
      swatch: '#3b82f6',
      spawn: { category: 'character', kind: 'cadet', armed: 'pistol_9mm' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_warden',
      label: t.charOptions.warden.label,
      sub: t.charOptions.warden.desc,
      swatch: '#ca8a04',
      spawn: { category: 'character', kind: 'warden', armed: 'revolver' },
      preferredMode: 'spawn',
    },
    {
      id: 'char_prisoner',
      label: t.charOptions.prisoner.label,
      sub: t.charOptions.prisoner.desc,
      swatch: '#ea580c',
      spawn: { category: 'character', kind: 'strawberry', isPrisoner: true },
      preferredMode: 'spawn',
    },
    {
      id: 'char_builder',
      label: t.charOptions.builder.label,
      sub: t.charOptions.builder.desc,
      swatch: '#facc15',
      spawn: { category: 'character', kind: 'builder' },
      preferredMode: 'spawn',
    },
  ];

  const foodOptions: SpawnOption[] = (
    ['burger', 'apple', 'sandwich', 'ramen', 'chips', 'kfc_bucket', 'fried_chicken', 'toxic_burger', 'poison_pill'] as FoodKind[]
  ).map((fk) => ({
    id: `food_${fk}`,
    label: t.foods[fk].label,
    sub: t.foods[fk].desc,
    swatch:
      fk === 'toxic_burger'
        ? '#65a30d'
        : fk === 'poison_pill'
          ? '#9333ea'
          : fk === 'apple'
            ? '#dc2626'
            : fk === 'ramen'
              ? '#fb923c'
              : fk === 'kfc_bucket'
                ? '#b91c1c'
                : fk === 'fried_chicken'
                  ? '#d97706'
                  : fk === 'chips'
                    ? '#ef4444'
                    : '#f59e0b',
    spawn: { category: 'food', kind: fk },
    preferredMode: fk === 'kfc_bucket' ? 'spawn' : 'feed',
  }));

  const drinkOptions: SpawnOption[] = (['cola', 'water', 'suspicious_drink', 'toxic_cola', 'energy_drink'] as DrinkKind[]).map(
    (dk) => ({
      id: `drink_${dk}`,
      label: t.drinks[dk].label,
      sub: t.drinks[dk].desc,
      swatch:
        dk === 'cola'
          ? '#dc2626'
          : dk === 'water'
            ? '#0284c7'
            : dk === 'suspicious_drink'
              ? '#9333ea'
              : dk === 'toxic_cola'
                ? '#7e22ce'
                : '#facc15',
      spawn: { category: 'drink', kind: dk },
      preferredMode: 'feed',
    })
  );

  const weaponOptions: SpawnOption[] = [
    ...(['pistol_9mm', 'revolver', 'rifle_ak', 'shotgun', 'rpg', 'knife', 'baton', 'pan', 'molotov', 'fire_extinguisher'] as WeaponKind[]).map((wk) => ({
      id: `wep_${wk}`,
      label: t.weapons[wk].label,
      sub: t.weapons[wk].desc,
      swatch:
        wk === 'knife'
          ? '#cbd5e1'
          : wk === 'baton'
            ? '#92400e'
            : wk === 'pan'
              ? '#334155'
              : wk === 'rpg'
                ? '#4d7c0f'
                : wk === 'molotov'
                  ? '#f97316'
                  : wk === 'fire_extinguisher'
                    ? '#dc2626'
                    : '#475569',
      spawn: { category: 'weapon', kind: wk } as SpawnableKind,
      preferredMode: (wk === 'fire_extinguisher' || wk === 'pan' ? 'spawn' : 'feed') as ToolMode,
    })),
  ];

  const propSwatch: Record<PropKind, string> = {
    game_console: '#22d3ee',
    television: '#0284c7',
    table: '#d97706',
    chair: '#b45309',
    brick_wall: '#b91c1c',
    wood_wall: '#92400e',
    lamp: '#facc15',
    concrete_block: '#64748b',
    crate: '#78350f',
    bomb: '#ef4444',
    turret: '#334155',
    spike_trap: '#94a3b8',
  };

  const propOptions: SpawnOption[] = (
    [
      'turret',
      'spike_trap',
      'bomb',
      'game_console',
      'television',
      'table',
      'chair',
      'brick_wall',
      'wood_wall',
      'lamp',
      'concrete_block',
      'crate',
    ] as PropKind[]
  ).map((pk) => ({
    id: `prop_${pk}`,
    label: t.props[pk].label,
    sub: t.props[pk].desc,
    swatch: propSwatch[pk],
    spawn: { category: 'prop', kind: pk },
    preferredMode: 'spawn',
  }));

  const vehicleOptions: SpawnOption[] = (
    ['sports_car', 'pickup_truck', 'offroad_van'] as PlayerVehicleKind[]
  ).map((vk) => ({
    id: `veh_${vk}`,
    label: t.vehicles[vk].label,
    sub: t.vehicles[vk].desc,
    swatch: vk === 'sports_car' ? '#dc2626' : vk === 'pickup_truck' ? '#2563eb' : '#059669',
    spawn: { category: 'vehicle', kind: vk },
    preferredMode: 'spawn',
  }));

  const medicalOptions: SpawnOption[] = [
    ...(['acid_syringe', 'heal_syringe', 'poison_syringe', 'anesthesia_syringe', 'medkit', 'flu_syringe', 'eye_irritant_syringe', 'eye_drops', 'flu_syrup'] as MedicalKind[]).map((mk) => ({
      id: `med_${mk}`,
      label: t.medical[mk].label,
      sub: t.medical[mk].desc,
      swatch:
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
                  : mk === 'eye_drops'
                    ? '#38bdf8'
                    : mk === 'flu_syrup'
                      ? '#34d399'
                      : mk === 'medkit'
                        ? '#f8fafc'
                        : '#e11d48',
      spawn: { category: 'medical', kind: mk } as SpawnableKind,
      preferredMode: 'feed' as ToolMode,
    })),
    {
      id: 'gear_flower',
      label: t.flowerLabel,
      sub: t.flowerDesc,
      swatch: '#fb7185',
      spawn: { category: 'gear', kind: 'flower' },
      preferredMode: 'feed',
    },
    {
      id: 'gear_banana_peel',
      label: t.bananaPeelLabel,
      sub: t.bananaPeelDesc,
      swatch: '#facc15',
      spawn: { category: 'gear', kind: 'banana_peel' },
      preferredMode: 'spawn',
    },
  ];

  const clothesOptions: SpawnOption[] = [
    {
      id: 'gear_pompom_hat',
      label: t.pompomHatLabel,
      sub: t.pompomHatDesc,
      swatch: '#ef4444',
      spawn: { category: 'gear', kind: 'pompom_hat' },
      preferredMode: 'spawn',
    },
    {
      id: 'gear_tshirt',
      label: t.tshirtLabel,
      sub: t.tshirtDesc,
      swatch: '#38bdf8',
      spawn: { category: 'gear', kind: 'tshirt' },
      preferredMode: 'spawn',
    },
    {
      id: 'gear_pants',
      label: t.pantsLabel,
      sub: t.pantsDesc,
      swatch: '#1e3a8a',
      spawn: { category: 'gear', kind: 'pants' },
      preferredMode: 'spawn',
    },
    {
      id: 'gear_warm_jacket',
      label: t.warmJacketLabel,
      sub: t.warmJacketDesc,
      swatch: '#ea580c',
      spawn: { category: 'gear', kind: 'warm_jacket' },
      preferredMode: 'spawn',
    },
  ];

  const isSelected = (opt: SpawnOption) => {
    if (opt.spawn.category !== selectedSpawn.category) return false;
    if (opt.spawn.kind !== selectedSpawn.kind) return false;
    if (opt.spawn.category === 'character' && selectedSpawn.category === 'character') {
      return (
        (opt.spawn.armed ?? null) === (selectedSpawn.armed ?? null) &&
        Boolean(opt.spawn.livestreamer) === Boolean(selectedSpawn.livestreamer) &&
        Boolean(opt.spawn.isSwat) === Boolean(selectedSpawn.isSwat) &&
        Boolean(opt.spawn.isPrisoner) === Boolean(selectedSpawn.isPrisoner)
      );
    }
    return true;
  };

  const currentList =
    activeTab === 'characters'
      ? characterOptions
      : activeTab === 'food'
        ? foodOptions
        : activeTab === 'drinks'
          ? drinkOptions
          : activeTab === 'weapons'
            ? weaponOptions
            : activeTab === 'medical'
              ? medicalOptions
              : activeTab === 'props'
                ? propOptions
                : activeTab === 'vehicles'
                  ? vehicleOptions
                  : activeTab === 'clothes'
                    ? clothesOptions
                    : [];

  return (
    <aside className="w-72 sm:w-80 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0 h-full overflow-hidden shadow-2xl lg:shadow-none">
      {/* Interaction Tool Modes */}
      <div className="p-3 sm:p-4 border-b border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-slate-400">{t.toolTitle}</h2>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="lg:hidden p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onChangeToolMode('drag')}
            className={`flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              toolMode === 'drag'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Hand className="w-3.5 h-3.5 shrink-0" />
            <span>{t.toolDrag}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeToolMode('feed')}
            className={`flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              toolMode === 'feed' || toolMode === 'spawn'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            <span>{t.toolFeed}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeToolMode('rope')}
            className={`flex items-center justify-between gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              toolMode === 'rope'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t.toolRope}</span>
            </span>
            {ropeCount > 0 && (
              <span className="text-[10px] font-mono opacity-80">{ropeCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeToolMode('select')}
            className={`flex items-center justify-between gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              toolMode === 'select'
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <BoxSelect className="w-3.5 h-3.5 shrink-0" />
              <span>{t.toolSelect}</span>
            </span>
            {selectedCount > 0 && (
              <span className="text-[10px] font-mono opacity-90">{selectedCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeToolMode('pan')}
            className={`flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              toolMode === 'pan'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Move className="w-3.5 h-3.5 shrink-0" />
            <span>{t.toolPan}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeToolMode('delete')}
            className={`flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              toolMode === 'delete'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>{t.toolDelete}</span>
          </button>
        </div>

        {selectedCount > 0 && (
          <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-semibold text-cyan-300 whitespace-nowrap">
              {t.selectedBanner(selectedCount)}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onTogglePinSelected}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-600/90 hover:bg-amber-500 text-white text-[11px] font-medium cursor-pointer whitespace-nowrap"
              >
                <Pin className="w-3 h-3" />
                <span>{t.pinSelected}</span>
              </button>
              <button
                type="button"
                onClick={onDeleteSelected}
                title={t.deleteSelected}
                className="p-1 rounded bg-rose-600/85 hover:bg-rose-500 text-white cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={onClearSelection}
                title={t.clearSelection}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Category Tabs */}
      <div className="px-3 pt-3 pb-2 border-b border-slate-800 flex items-center gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('characters')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'characters' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t.tabFruits}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('food')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'food' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          <span>{t.tabFood}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('drinks')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'drinks' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CupSoda className="w-3.5 h-3.5" />
          <span>{t.tabDrinks}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('weapons')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'weapons' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Swords className="w-3.5 h-3.5" />
          <span>{t.tabWeapons}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('medical')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'medical' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{t.tabMedical}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('props')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'props' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Boxes className="w-3.5 h-3.5" />
          <span>{t.tabProps}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vehicles')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'vehicles' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Car className="w-3.5 h-3.5" />
          <span>{t.tabVehicles}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('clothes')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'clothes' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shirt className="w-3.5 h-3.5" />
          <span>{t.tabClothes}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('weather')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'weather' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CloudRain className="w-3.5 h-3.5" />
          <span>{t.tabWeather}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('events')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            activeTab === 'events' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{t.tabEvents}</span>
        </button>
      </div>

      {/* Spawnable List, Props & 5 Build Slots, Weather Controls, or Quick Events */}
      <div className="flex-1 overflow-y-auto custom-scroll p-3 space-y-2">
        {activeTab === 'weather' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-slate-200">{t.weatherTitle}</div>
              <button
                type="button"
                onClick={onToggleAutoWeather}
                className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                  autoWeather
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.autoWeatherLabel}: {autoWeather ? t.autoWeatherOn : t.autoWeatherOff}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{t.weatherDesc}</p>

            {(
              [
                { id: 'clear', icon: Sun, accent: 'text-amber-300', border: 'border-amber-500' },
                { id: 'rain', icon: CloudRain, accent: 'text-sky-300', border: 'border-sky-500' },
                { id: 'snow', icon: Snowflake, accent: 'text-cyan-200', border: 'border-cyan-400' },
                { id: 'acid_rain', icon: Flame, accent: 'text-lime-400', border: 'border-lime-500' },
                { id: 'fog', icon: CloudFog, accent: 'text-slate-300', border: 'border-slate-400' },
                { id: 'wind', icon: Wind, accent: 'text-teal-300', border: 'border-teal-500' },
                { id: 'tornado', icon: Tornado, accent: 'text-violet-300', border: 'border-violet-500' },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = weather === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSetWeather(item.id)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 cursor-pointer ${
                    active
                      ? `bg-slate-800 ${item.border}`
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${item.accent}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100">{t.weatherTypes[item.id].label}</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
                      {t.weatherTypes[item.id].desc}
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="pt-2.5 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t.dayCycleTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleAutoDayNight}
                  className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    autoDayNight
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.autoDayNightLabel}: {autoDayNight ? t.autoWeatherOn : t.autoWeatherOff}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{t.dayCycleDesc}</p>

              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                    {timeOfDay >= 5 && timeOfDay < 17.5 ? (
                      <Sun className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-indigo-300" />
                    )}
                    <span>{dayPhaseLabel}</span>
                  </span>
                  <span className="font-mono-num text-amber-300 font-bold">
                    {String(Math.floor(timeOfDay) % 24).padStart(2, '0')}:
                    {String(Math.floor((timeOfDay % 1) * 60)).padStart(2, '0')}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={23.75}
                  step={0.25}
                  value={timeOfDay}
                  onChange={(e) => onSetTimeOfDay(parseFloat(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSetTimeOfDay(8)}
                    className="px-2 py-1.5 rounded bg-slate-800 hover:bg-amber-600/80 text-slate-200 hover:text-white text-[11px] font-medium cursor-pointer"
                  >
                    {t.morningBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTimeOfDay(13)}
                    className="px-2 py-1.5 rounded bg-slate-800 hover:bg-sky-600/80 text-slate-200 hover:text-white text-[11px] font-medium cursor-pointer"
                  >
                    {t.noonBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTimeOfDay(19)}
                    className="px-2 py-1.5 rounded bg-slate-800 hover:bg-orange-600/80 text-slate-200 hover:text-white text-[11px] font-medium cursor-pointer"
                  >
                    {t.eveningBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTimeOfDay(23)}
                    className="px-2 py-1.5 rounded bg-slate-800 hover:bg-indigo-600/80 text-slate-200 hover:text-white text-[11px] font-medium cursor-pointer"
                  >
                    {t.nightBtn}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => onSelectSpawn({ category: 'gear', kind: 'warm_jacket' }, 'feed')}
                className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 cursor-pointer ${
                  selectedSpawn.category === 'gear' && selectedSpawn.kind === 'warm_jacket'
                    ? 'bg-slate-800 border-orange-500'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                }`}
              >
                <Shirt className="w-4 h-4 mt-0.5 shrink-0 text-orange-400" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-orange-300">{t.warmJacketLabel}</div>
                  <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{t.warmJacketDesc}</div>
                </div>
              </button>
            </div>
          </div>
        ) : activeTab === 'events' ? (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-400 leading-relaxed">{t.eventsDesc}</p>
            <button
              type="button"
              onClick={onTriggerToxicBurger}
              className="w-full text-left p-3 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 transition-colors cursor-pointer"
            >
              <div className="text-xs font-semibold text-lime-400">{t.eventToxicBurgerTitle}</div>
              <div className="text-[11px] text-slate-400 mt-1">{t.eventToxicBurgerDesc}</div>
            </button>

            <button
              type="button"
              onClick={onTriggerFight}
              className="w-full text-left p-3 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 transition-colors cursor-pointer"
            >
              <div className="text-xs font-semibold text-rose-400">{t.eventFightTitle}</div>
              <div className="text-[11px] text-slate-400 mt-1">{t.eventFightDesc}</div>
            </button>

            <button
              type="button"
              onClick={onTriggerExplosion}
              className="w-full text-left p-3 rounded-lg bg-slate-800 hover:bg-slate-750 border border-orange-500/40 transition-colors cursor-pointer"
            >
              <div className="text-xs font-semibold text-orange-400">{t.eventExplosionTitle}</div>
              <div className="text-[11px] text-slate-400 mt-1">{t.eventExplosionDesc}</div>
            </button>
          </div>
        ) : (
          <>
            {currentList.map((opt) => {
              const active = isSelected(opt);
              const showDiseaseHeader = activeTab === 'medical' && opt.id === 'med_flu_syringe';
              return (
                <div key={opt.id} className="space-y-1.5">
                  {showDiseaseHeader && (
                    <div className="pt-2 mt-1 border-t border-slate-800 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                      {t.medicalDiseaseHeader}
                    </div>
                  )}
                  <div
                    className={`w-full rounded-lg border transition-colors flex items-center gap-2 p-2.5 ${
                      active
                        ? 'bg-slate-800 border-rose-500'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                    }`}
                  >
                  <button
                    type="button"
                    onClick={() => onSelectSpawn(opt.spawn, opt.preferredMode)}
                    className="flex-1 min-w-0 text-left flex items-start gap-2.5 cursor-pointer"
                  >
                    <span
                      className="w-4 h-4 rounded-sm mt-0.5 shrink-0 border border-black/30"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-100 truncate">{opt.label}</div>
                      <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{opt.sub}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickSpawn(opt.spawn)}
                    title={t.quickSpawnBtn}
                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white border border-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t.quickSpawnBtn}</span>
                  </button>
                  </div>
                </div>
              );
            })}

            {activeTab === 'props' && (
              <div className="pt-3 mt-3 border-t border-slate-800 space-y-2">
                <div>
                  <div className="text-xs font-semibold text-amber-300">{t.saveSlotsTitle}</div>
                  <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{t.saveSlotsHint}</p>
                </div>
                <div className="space-y-1.5">
                  {[0, 1, 2, 3, 4].map((idx) => {
                    const slotData = buildSlots[idx];
                    return (
                      <div
                        key={idx}
                        className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-200 truncate">
                            {t.slotLabel(idx + 1)}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {slotData
                              ? t.slotItemsCount(slotData.items.length, slotData.ropes.length)
                              : t.slotEmpty}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSaveBuildSlot(idx)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-sky-600/90 hover:bg-sky-500 text-white text-[11px] font-medium cursor-pointer whitespace-nowrap"
                          >
                            <Save className="w-3 h-3" />
                            <span>{t.slotSave}</span>
                          </button>
                          {slotData && (
                            <>
                              <button
                                type="button"
                                onClick={() => onLoadBuildSlot(idx)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-600/90 hover:bg-emerald-500 text-white text-[11px] font-medium cursor-pointer whitespace-nowrap"
                              >
                                <Download className="w-3 h-3" />
                                <span>{t.slotLoad}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onClearBuildSlot(idx)}
                                title={t.slotClear}
                                className="p-1 rounded bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

