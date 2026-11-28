export type Lang = 'tr' | 'en';

export type MapId = 'plaza' | 'store' | 'hospital' | 'pool' | 'prison' | 'tower' | 'infinite_plaza' | 'stairs' | 'house' | 'train_station';

export type ModId =
  | 'low_gravity'
  | 'giant_fruits'
  | 'chaos_weapons'
  | 'god_mode'
  | 'hyper_speed';

export interface ModInfo {
  id: ModId;
  accent: string;
}

export const AVAILABLE_MODS: ModInfo[] = [
  { id: 'low_gravity', accent: '#38bdf8' },
  { id: 'giant_fruits', accent: '#fb7185' },
  { id: 'chaos_weapons', accent: '#f59e0b' },
  { id: 'god_mode', accent: '#34d399' },
  { id: 'hyper_speed', accent: '#a78bfa' },
];

export type FruitKind =
  | 'strawberry'
  | 'coconut'
  | 'lemon'
  | 'orange'
  | 'police'
  | 'paramedic'
  | 'cashier'
  | 'doctor'
  | 'guard'
  | 'cadet'
  | 'warden'
  | 'janitor'
  | 'builder';

export type PrisonEventId = 'lights_out' | 'breakfast' | 'yard' | 'inspection';

export interface PrisonCellDoor {
  id: number;
  label: string;
  minX: number;
  maxX: number;
  open: boolean;
  openProgress: number;
}

export interface HospitalDoor {
  id: number;
  roomIndex: 1 | 2;
  x: number;
  floor: 2 | 3;
  y: number;
  isOpen: boolean;
  openProgress: number;
  openTimer: number;
}

export interface TaserDart {
  id: number;
  shooterId: number;
  targetId: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  attached: boolean;
  attachedPart?: 'head' | 'torsoTop' | 'hip' | 'hand' | 'footL' | 'footR';
  offsetX?: number;
  offsetY?: number;
  shockTimer: number;
  life: number;
}

export interface PrisonScheduleSnapshot {
  eventId: PrisonEventId;
  eventLabel: string;
  targetZoneLabel: string;
  timeLeft: number;
  lightsOff: boolean;
}

export type FoodKind =
  | 'burger'
  | 'apple'
  | 'sandwich'
  | 'ramen'
  | 'toxic_burger'
  | 'chips'
  | 'kfc_bucket'
  | 'fried_chicken'
  | 'poison_pill';

export type DrinkKind = 'cola' | 'water' | 'suspicious_drink' | 'toxic_cola' | 'energy_drink';

export type WeaponKind =
  | 'pistol_9mm'
  | 'revolver'
  | 'rifle_ak'
  | 'shotgun'
  | 'rpg'
  | 'knife'
  | 'baton'
  | 'pan'
  | 'molotov'
  | 'fire_extinguisher';

export type PropKind =
  | 'crate'
  | 'game_console'
  | 'television'
  | 'table'
  | 'chair'
  | 'brick_wall'
  | 'wood_wall'
  | 'lamp'
  | 'concrete_block'
  | 'bomb'
  | 'turret'
  | 'spike_trap';

export type GearKind = 'warm_jacket' | 'flower' | 'pompom_hat' | 'tshirt' | 'pants' | 'banana_peel';

export type MedicalKind =
  | 'acid_syringe'
  | 'heal_syringe'
  | 'poison_syringe'
  | 'anesthesia_syringe'
  | 'flu_syringe'
  | 'eye_irritant_syringe'
  | 'eye_drops'
  | 'flu_syrup'
  | 'medkit';

export type SeasonType = 'spring' | 'summer' | 'autumn' | 'winter';

export type WeatherType = 'clear' | 'rain' | 'snow' | 'acid_rain' | 'fog' | 'wind' | 'tornado';

export type PlayerVehicleKind = 'sports_car' | 'pickup_truck' | 'offroad_van';

export interface PlayerVehicle {
  id: number;
  kind: PlayerVehicleKind;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  facing: 1 | -1;
  wheelRot: number;
  throttle: number; // -1..1 from joystick
  boost: boolean;
  lightsOn: boolean;
  hornTimer: number;
  color: string;
  pinned?: boolean;
  onGround: boolean;
  hp: number;
  maxHp: number;
}

export type SpawnableKind =
  | { category: 'character'; kind: FruitKind; armed?: WeaponKind; livestreamer?: boolean; isPrisoner?: boolean; isSwat?: boolean }
  | { category: 'food'; kind: FoodKind }
  | { category: 'drink'; kind: DrinkKind }
  | { category: 'weapon'; kind: WeaponKind }
  | { category: 'prop'; kind: PropKind }
  | { category: 'gear'; kind: GearKind }
  | { category: 'medical'; kind: MedicalKind }
  | { category: 'vehicle'; kind: PlayerVehicleKind };

export type ToolMode = 'drag' | 'pan' | 'spawn' | 'feed' | 'delete' | 'rope' | 'select';

export interface Piranha {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  biteCooldown: number;
  chompTimer: number;
  targetCharId: number | null;
  swimPhase: number;
}

export const FRUIT_BLOOD_COLORS: Record<
  FruitKind,
  { primary: string; dark: string; light: string }
> = {
  strawberry: { primary: '#fb7185', dark: '#e11d48', light: '#fda4af' }, // Pembemsi kırmızı çilek suyu
  coconut: { primary: '#f8fafc', dark: '#cbd5e1', light: '#ffffff' }, // Beyaz hindistan cevizi sütü
  lemon: { primary: '#fef08a', dark: '#eab308', light: '#fef9c3' }, // Açık sarı limon suyu
  orange: { primary: '#fb923c', dark: '#ea580c', light: '#fed7aa' }, // Turuncu portakal suyu
  police: { primary: '#818cf8', dark: '#4f46e5', light: '#c7d2fe' }, // Yabanmersini polis meyve suyu
  paramedic: { primary: '#fb7185', dark: '#e11d48', light: '#fda4af' },
  cashier: { primary: '#fef08a', dark: '#eab308', light: '#fef9c3' },
  doctor: { primary: '#fb7185', dark: '#e11d48', light: '#fda4af' },
  guard: { primary: '#4ade80', dark: '#15803d', light: '#bbf7d0' },
  cadet: { primary: '#7dd3fc', dark: '#0284c7', light: '#e0f2fe' },
  warden: { primary: '#f8fafc', dark: '#cbd5e1', light: '#ffffff' },
  janitor: { primary: '#fef08a', dark: '#eab308', light: '#fef9c3' },
  builder: { primary: '#fb923c', dark: '#ea580c', light: '#fed7aa' },
};

export type EmotionState =
  | 'happy'
  | 'neutral'
  | 'shocked'
  | 'sick'
  | 'choking'
  | 'hyper'
  | 'angry'
  | 'bleeding'
  | 'dead'
  | 'arrested';

export interface RagdollNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
}

export type RagdollPart = 'head' | 'torso' | 'hand' | 'footL' | 'footR';

export interface RagdollState {
  head: RagdollNode;
  torsoTop: RagdollNode;
  hip: RagdollNode;
  hand: RagdollNode;
  footL: RagdollNode;
  footR: RagdollNode;
}

export interface FruitChunk {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  angVel: number;
  skinColor: string;
  innerColor: string;
  seedColor: string;
  life: number;
  maxLife: number;
}

export interface SpeechBubble {
  text: string;
  timer: number;
  maxTimer: number;
  tone: 'normal' | 'alert' | 'panic' | 'live' | 'police' | 'happy';
}

export interface Character {
  id: number;
  kind: FruitKind;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  angVel: number;
  facing: 1 | -1;
  onGround: boolean;
  hp: number;
  maxHp: number;
  blood: number; // invisible 0..100 blood pool; 0 -> anemia death
  temperature: number; // baseline 36.6 C
  hasJacket: boolean; // warm insulated jacket protecting against freezing
  weatherReactCooldown: number;
  heartRate: number; // baseline 75 BPM
  airway: number; // 100 down to 0
  emotion: EmotionState;
  alive: boolean;
  collapsed: boolean;
  arrested: boolean;
  handcuffed: boolean;
  // Ragdoll physics
  ragdoll: RagdollState;
  grabbedPart: RagdollPart | null;
  liftedReactCooldown: number;
  thrownTimer: number;
  // Active status effects
  toxicBurgerStage: 'none' | 'tasting' | 'vomiting' | 'collapsed';
  toxicBurgerTimer: number;
  vomitTick: number;
  toxicColaTimer: number; // counts up to 2.0s before airway closes
  colaCount: number; // 6 colas -> upset stomach & vomiting
  waterCount: number; // 6 waters -> cures illness
  colaSick: boolean;
  suspiciousStage: 'none' | 'tasting' | 'coughing' | 'choking';
  suspiciousTimer: number;
  suspiciousCoughTick: number;
  energyDrinkActive: boolean;
  energyDrinkTimer: number;
  heartbeatTick: number;
  bleedingTimer: number;
  bleedTick: number;
  bloodLevel: number; // 0..1 visible fruit juice/blood stains on body
  // Flu (Grip) illness state
  hasFlu: boolean;
  fluTimer: number;
  fluCoughTimer: number;
  fluVomitTimer: number;
  fluSymptomTimer: number;
  // Taser & Police / Paramedic rescue transport
  tasedTimer: number;
  taserArrhythmiaTimer?: number;
  tasedByPoliceId: number | null;
  taserBeamTimer: number;
  taserTargetId: number | null;
  taserFired: boolean;
  assignedCarId: number | null;
  escortTargetCarId: number | null;
  paramedicFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  cashierFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  doctorFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  policeFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  policeEscortSuspectId?: number | null;
  escortedByPoliceId?: number | null;
  medicTargetId: number | null;
  medicStage: 'none' | 'approaching' | 'treating' | 'carrying' | 'returning';
  medicTreatTimer: number;
  doctorTreatCooldown?: number;
  doctorTargetId?: number | null;
  doctorStage?: 'idle' | 'approaching' | 'treating';
  doctorTreatTimer?: number;
  doctorTool?: 'bandage' | 'syringe' | null;
  onStretcher: boolean;
  stretcherCarrierId: number | null;
  // Held gear / social state
  weapon: WeaponKind | null;
  weaponCooldown: number;
  livestreaming: boolean;
  livestreamTimer: number;
  liveViewers: number;
  browsingPhone: boolean;
  phoneTimer: number;
  shockedTimer: number;
  backingAwayTimer: number;
  backingAwayFromX: number;
  // AI behavior
  aiWalkTimer: number;
  aiMoveDir: -1 | 0 | 1;
  aiChatTimer: number;
  targetCharId: number | null;
  hostileToId: number | null;
  policeTargetId: number | null;
  // Visual animation
  walkCycle: number;
  blinkTimer: number;
  blinkCooldown?: number;
  hasConjunctivitis?: boolean;
  fluOnsetTimer?: number;
  eyeBurnTimer?: number;
  speech: SpeechBubble | null;
  // Cleanup
  pickedUpByAmbulance: boolean;
  removed: boolean;
  // Syringes, Autopsy & Epidemiology
  acidDissolve: number; // 0 (normal) to 1 (fully dissolved)
  dissolvePart: RagdollPart | null;
  acidActive: boolean;
  causeOfDeath: string;
  damagedParts: { part: string; desc: string }[];
  infectionHistory: { sourceName: string; timeAgo: string; desc: string }[];
  poisonRealizationTimer: number;
  poisonRealized: boolean;
  bruisedParts?: {
    part: 'head' | 'torso' | 'arm' | 'legL' | 'legR' | string;
    type: 'bruise' | 'swelling';
    timer: number;
    xOffset: number;
    yOffset: number;
    radius?: number;
    hasTear?: boolean;
    dripDropsLeft?: number;
    dripTick?: number;
  }[];
  slipTimer?: number;
  // Agony, Anesthesia & Pool Water mechanics
  inAgony: boolean;
  agonyTimer: number;
  agonyCryTick: number;
  rescueTargetId: number | null;
  rescueTreatTimer: number;
  anesthesiaTimer: number; // >0 = knocked out with zero speech bubbles
  chokingFoodTimer: number; // >0 = fried chicken lodged in throat, rapid asphyxiation!
  inWater: boolean;
  piranhaBiteCooldown: number;
  knifeAggroTimer: number;
  frozenEmotion?: EmotionState;
  // 3-Story Hospital, X-Ray, Operating Room, Flowers & Hand-Knife Control
  bedPose?: 'none' | 'xray' | 'operating' | 'patient_bed';
  bedId?: 'xray' | 'operating' | 'room1' | 'room2' | null;
  sittingChairX?: number | null;
  isSitting?: boolean;
  holdingFlower?: boolean;
  receivedFlower?: boolean;
  flowerTargetId?: number | null;
  flowerGiveProgress?: number;
  cryTimer?: number;
  sadChatTimer?: number;
  knifeStabCooldown?: number;
  heimlichTargetId?: number | null;
  heimlichTimer?: number;
  heimlichCooldown?: number;
  poisonPillTimer?: number;
  poisonPillCoughTick?: number;
  poisonPillVomitTick?: number;
  dehydration?: number;
  // Different vomit colors, Stomach Blood Vomit & Lung Fruit-Juice Cough
  vomitColors?: [string, string];
  stomachDamaged?: boolean;
  stomachVomitTick?: number;
  lungsDamaged?: boolean;
  lungCoughTick?: number;
  // Prison Map Roles & Assignment
  guardFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  cadetFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  wardenFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  janitorFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  janitorState?: 'idle' | 'resting' | 'cleaning';
  janitorTimer?: number;
  fallScreamCooldown?: number;
  toiletCooldown?: number;
  sputumCooldown?: number;
  isPrisoner?: boolean;
  assignedCellId?: number | null;
  headDestroyed?: boolean;
  inToilet?: boolean;
  armDestroyed?: boolean;
  legLDestroyed?: boolean;
  legRDestroyed?: boolean;
  torsoDestroyed?: boolean;
  bonkedTimer?: number;
  lowHpHelpCooldown?: number;
  yapiliReactCooldown?: number;
  tombstoneSpawned?: boolean;
  corpseDecayTimer?: number;
  wantedLevel?: number;
  surrenderTimer?: number;
  surrendered?: boolean;
  isSwat?: boolean;
  swatKickCooldown?: number;
  hasPompomHat?: boolean;
  hasTShirt?: boolean;
  tshirtColor?: string;
  hasPants?: boolean;
  pantsColor?: string;
  rampageTimer?: number;
  burningTimer?: number;
  burnCharLevel?: number;
  burnScreamCooldown?: number;
  hasHelmet?: boolean;
  hasMilitaryVest?: boolean;
  pinned?: boolean;
  pinnedNodes?: Record<'head' | 'torsoTop' | 'hip' | 'hand' | 'footL' | 'footR', { x: number; y: number }>;
  bloodCounter: number; // 0..30 blood loss counter; >= 30 causes bleeding death
  consciousness: number; // 0..100 alertness percentage
  cardiacArrest?: boolean;
  cprTargetId?: number | null;
  cprTimer?: number;
  cprDecidedBy?: number[];
  stabWoundPart?: 'none' | 'head' | 'lung' | 'stomach' | 'foot';
  holdingWound?: boolean;
  painTrembleTimer?: number;
  painCryCooldown?: number;
  painDamageTick?: number;
  gunAimTargetId?: number | null;
  gunAimTimer?: number;
  gunAimCooldown?: number;
  handsUpTimer?: number;
  lungSuffocateTimer?: number;
  noPurpleHypoxia?: boolean;
  footStabbed?: boolean;
  isVillain?: boolean;
  isHiding?: boolean;
  hidingBushId?: number | null;
  hideCooldown?: number;
  hideTimer?: number;
  aimingTaser?: boolean;
  askedCharIds?: number[];
  askCooldown?: number;
  searchTimer?: number;
  searchTargetX?: number | null;
  knownSuspectBushId?: number | null;
  spawnImmunityTimer?: number;
  // Foot-shot delay -> crying & calling out livestreamers
  footShotDelayTimer?: number;
  streamerScoldCooldown?: number;
  livestreamTargetId?: number | null;
  neutralFaceTimer?: number;
  neutralLeaveTimer?: number;
  neutralLeaveFromX?: number;
  footSitX?: number;
  carriedByCharId?: number | null;
  carryStyle?: 'piggyback' | 'arms';
  helpingTargetId?: number | null;
  helperStage?: 'none' | 'approaching' | 'carrying' | 'calling_ambulance';
  helperSafeX?: number;
  helperTimer?: number;
  helperCarryStyle?: 'piggyback' | 'arms';
  helperDecidedForId?: number | null;
  // Player Control Panel (walk, run, stamina, dance, gestures)
  stamina: number;
  exhaustedTimer?: number;
  manualMoveDir?: -1 | 0 | 1;
  manualRunning?: boolean;
  danceType?: number;
  danceTimer?: number;
  danceNoteTick?: number;
  gestureType?: 'wave' | 'salute' | 'cheer' | 'none';
  gestureTimer?: number;
  // Near-death disguise / Skinwalker & Illegal Builder mechanics
  wantedMasked?: boolean;
  disguiseType?: 'none' | 'crowd_jacket' | 'fruit_mask' | 'wig' | 'hide_behind';
  disguiseFruitKind?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  disguiseWigColor?: string;
  hideBehindCharId?: number | null;
  unmaskedCooldown?: number;
  fleeingUnmaskedTimer?: number;
  forceTaserTimer?: number;
  builderFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
  builderDeployCooldown?: number;
  spikeHitCooldown?: number;
  isTrendingStream?: boolean;
  isFruitBeast?: boolean;
  fruitBeastStage?: 'arriving' | 'setting_camera' | 'filming' | 'done';
  fruitBeastTimer?: number;
  cameraRigX?: number | null;
  cameraRigY?: number | null;
  stretcherVideoWatching?: boolean;
  medicCarrySpeed?: number;
  isStreamerLemon?: boolean;
  lemonActivity?: 'gaming' | 'ordering' | 'cooking' | 'mukbang';
  lemonActivityTimer?: number;
  trainSeatIdx?: number | null;
  inTrain?: boolean;
}

export interface WorldBush {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rustleTimer?: number;
}

export interface Tombstone {
  id: number;
  x: number;
  y: number;
  name: string;
  fruitKind: FruitKind;
  causeOfDeath?: string;
  lastWords?: string;
  diedAt: number;
  bubbleText?: string;
  bubbleTimer?: number;
  spawnAnimTimer?: number;
}

export interface ToiletState {
  enabled: boolean;
  x: number;
  y: number;
  occupantId: number | null;
  occupantTimer: number;
  entryCooldownTimer?: number;
  usesSinceClean: number;
  dirty: boolean;
  doorProgress: number;
}

export interface XRayScanResult {
  charId: number;
  charName: string;
  hasAnyDamage: boolean;
  headFracture: boolean;
  torsoFracture: boolean;
  limbFracture: boolean;
  hpPct: number;
  scannedAt: number;
}

export interface WorldItem {
  id: number;
  category: 'food' | 'drink' | 'weapon' | 'prop' | 'gear' | 'medical';
  kind: FoodKind | DrinkKind | WeaponKind | PropKind | GearKind | MedicalKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  angle: number;
  angVel: number;
  onGround: boolean;
  hp: number;
  maxHp?: number;
  consumed: boolean;
  restingOnShelf?: boolean;
  packColor?: string;
  pinned?: boolean;
  powered?: boolean;
  fuseTimer?: number;
  molotovLit?: boolean;
  extinguisherActive?: boolean;
  facing?: 1 | -1;
  turretAngle?: number;
  turretCooldown?: number;
  turretTargetId?: number | null;
  turretOwnerId?: number | null;
  trapOwnerId?: number | null;
  panHitCooldown?: number;
}

export interface FirePatch {
  id: number;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  charId?: number;
  tag: 'FIRE';
}

export interface SurfaceScar {
  id: number;
  surface: 'ground' | 'wall';
  x: number;
  y: number;
  radius: number;
  scorch: boolean;
  branches: { dx1: number; dy1: number; dx2: number; dy2: number; w: number }[];
}

export interface RubbleRemnant {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
  color: string;
  shadeColor: string;
  rebar?: boolean;
}

export interface RopeEndpoint {
  kind: 'char' | 'item' | 'world';
  id: number;
  part?: RagdollPart;
  x: number;
  y: number;
}

export interface RopeLink {
  id: number;
  a: RopeEndpoint;
  b: RopeEndpoint;
  restLength: number;
  color: string;
}

export interface SavedBuildItem {
  category: WorldItem['category'];
  kind: WorldItem['kind'];
  dx: number;
  dy: number;
  width: number;
  height: number;
  angle: number;
  pinned?: boolean;
  powered?: boolean;
  packColor?: string;
}

export interface SavedBuildRope {
  aType: 'item' | 'world';
  aItemIndex?: number;
  aDx?: number;
  aDy?: number;
  bType: 'item' | 'world';
  bItemIndex?: number;
  bDx?: number;
  bDy?: number;
  restLength: number;
  color: string;
}

export interface SavedBuildSlot {
  slot: number;
  name: string;
  savedAt: number;
  items: SavedBuildItem[];
  ropes: SavedBuildRope[];
}

export const MEDICAL_LABELS: Record<MedicalKind, { label: string; desc: string }> = {
  acid_syringe: {
    label: 'Asit Şırıngası',
    desc: 'Deri ve dokuyu temas ettiği yerden yavaşça eritir · Herkes tepki verir',
  },
  heal_syringe: {
    label: 'İyileştirme Şırıngası',
    desc: 'Asidin erittiği deriyi ve dokuyu eski haline getirip iyileştirir',
  },
  poison_syringe: {
    label: 'Ölüm İğnesi (Zehir)',
    desc: 'Aniden öldürür · Çevredekiler 5 sn sonra öldüğünü anlar',
  },
  anesthesia_syringe: {
    label: 'Anestezi İğnesi',
    desc: 'Karakteri 10 sn bayıltır · Baygınken hiçbir sohbet baloncuğu çıkmaz',
  },
  flu_syringe: {
    label: 'Grip İğnesi',
    desc: 'Enjekte edilince 2 sn içinde karakteri grip yapar',
  },
  eye_irritant_syringe: {
    label: 'Göz Yakıcı İğne',
    desc: 'Gözlerini tutmasına sebep olur ve ardından kokonjivit yapar',
  },
  eye_drops: {
    label: 'Göz Damlası',
    desc: 'Kokonjivit hastasının başına sürüklenince gözleri rahatlatır ve iyileştirir',
  },
  flu_syrup: {
    label: 'Grip Şurubu',
    desc: 'Grip hastasının başına sürüklenince öksürüğü azaltır ve iyileştirir',
  },
  medkit: {
    label: 'İlk Yardım Çantası',
    desc: 'Ağır yaralı (Agony) veya kanamalı meyveleri hızla tedavi edip kaldırır',
  },
};

export interface Bullet {
  id: number;
  ownerId: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  damage: number;
  knockback: number;
  bounces: number;
  life: number;
  color: string;
  weapon?: WeaponKind;
  targetId?: number;
  isTurretHeadshot?: boolean;
}

export interface RpgRocket {
  id: number;
  ownerId: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  angle: number;
  age: number;
}

export interface PixelExplosion {
  id: number;
  x: number;
  y: number;
  age: number;
  duration: number;
  scale: number;
  maxScale: number;
  angle: number;
  rotSpeed: number;
}

export interface ShellCasing {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  life: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  sticky?: boolean;
  puddle?: boolean;
  contagiousFlu?: boolean;
  fluOwnerId?: number;
}

export interface Vehicle {
  id: number;
  kind: 'ambulance' | 'police_car' | 'swat_heli';
  x: number;
  y: number;
  vx: number;
  targetX: number;
  patientId: number | null;
  state: 'arriving' | 'waiting' | 'leaving';
  waitTimer: number;
  leaveTimer: number;
  sirenPhase: number;
  passengers: number[];
  heliFireTimer?: number;
  hp?: number;
  maxHp?: number;
}

export interface ActivityPrompt {
  mode: 'equip_weapon' | 'fire_weapon';
  label: string;
  weaponKind?: WeaponKind;
  charId?: number;
  itemId?: number;
  isSticky?: boolean;
}

export interface GalleryPhoto {
  id: number;
  photographerName: string;
  photographerKind: FruitKind;
  timestampStr: string;
  caption: string;
  isFavorite: boolean;
  imageData?: string;
}

export interface ContextTarget {
  kind: 'character' | 'item' | 'vehicle' | 'train';
  id: number;
  name: string;
  pinned: boolean;
  screenX: number;
  screenY: number;
}

export interface CameraFollowTarget {
  kind: 'character' | 'item' | 'vehicle' | 'train';
  id: number;
  name: string;
}

export type TrainStopId = 'station' | 'plaza' | 'house';

export interface TrainSnapshot {
  destination: TrainStopId;
  currentStop: TrainStopId;
  traveling: boolean;
  progress: number;
  timeLeft: number;
  boardingOpen: boolean;
}

export interface HudSnapshot {
  mapId: MapId;
  characterCount: number;
  aliveCount: number;
  ambulanceCount: number;
  policeCount: number;
  hasTrendingStream: boolean;
  weather: WeatherType;
  autoWeather: boolean;
  eventFeed: { id: number; text: string; tone: string }[];
  inspectedCharacter: Character | null;
  doctorViewCharacter: Character | null;
  controlPanelCharacter: Character | null;
  controlPanelVehicle: PlayerVehicle | null;
  contextTarget: ContextTarget | null;
  cameraFollow: CameraFollowTarget | null;
  trainState?: TrainSnapshot;
  xrayScanning?: boolean;
  elevatorFloor?: 1 | 2 | 3;
  selectedCount?: number;
  ropeCount?: number;
  prisonSchedule?: PrisonScheduleSnapshot;
  guardCount?: number;
  activityPrompt?: ActivityPrompt | null;
  timeOfDay: number;
  autoDayNight: boolean;
  dayPhaseLabel: string;
  season: SeasonType;
  toiletEnabled?: boolean;
  toiletDirty?: boolean;
  toiletUses?: number;
  toiletOccupied?: boolean;
  photos: GalleryPhoto[];
}

export const WEAPON_STATS: Record<
  WeaponKind,
  {
    label: string;
    cooldown: number;
    bulletSpeed: number;
    damage: number;
    knockback: number;
    recoil: number;
    spread: number;
    pellets: number;
    isMelee?: boolean;
    casingColor: string;
  }
> = {
  pistol_9mm: {
    label: '9mm Tabanca',
    cooldown: 0.28,
    bulletSpeed: 980,
    damage: 24,
    knockback: 210,
    recoil: 90,
    spread: 0.04,
    pellets: 1,
    casingColor: '#eab308',
  },
  revolver: {
    label: 'Ağır Revolver',
    cooldown: 0.52,
    bulletSpeed: 1180,
    damage: 48,
    knockback: 380,
    recoil: 190,
    spread: 0.02,
    pellets: 1,
    casingColor: '#f59e0b',
  },
  rifle_ak: {
    label: 'Taarruz Tüfeği',
    cooldown: 0.11,
    bulletSpeed: 1280,
    damage: 19,
    knockback: 165,
    recoil: 115,
    spread: 0.06,
    pellets: 1,
    casingColor: '#fbbf24',
  },
  shotgun: {
    label: 'Pompalı Tüfek',
    cooldown: 0.72,
    bulletSpeed: 880,
    damage: 16,
    knockback: 260,
    recoil: 310,
    spread: 0.22,
    pellets: 5,
    casingColor: '#dc2626',
  },
  rpg: {
    label: 'RPG Roketatar',
    cooldown: 1.85,
    bulletSpeed: 760,
    damage: 165,
    knockback: 540,
    recoil: 380,
    spread: 0.01,
    pellets: 1,
    casingColor: '#3f6212',
  },
  knife: {
    label: 'Meyve Bıçağı',
    cooldown: 0.45,
    bulletSpeed: 0,
    damage: 5,
    knockback: 165,
    recoil: 0,
    spread: 0,
    pellets: 0,
    isMelee: true,
    casingColor: '#94a3b8',
  },
  baton: {
    label: 'Sert Sopa / Cop',
    cooldown: 0.56,
    bulletSpeed: 0,
    damage: 18,
    knockback: 310,
    recoil: 0,
    spread: 0,
    pellets: 0,
    isMelee: true,
    casingColor: '#92400e',
  },
  pan: {
    label: 'Demir Tava',
    cooldown: 0.55,
    bulletSpeed: 0,
    damage: 12,
    knockback: 260,
    recoil: 0,
    spread: 0,
    pellets: 0,
    isMelee: true,
    casingColor: '#334155',
  },
  molotov: {
    label: 'Molotof Kokteyli',
    cooldown: 0.85,
    bulletSpeed: 620,
    damage: 0,
    knockback: 120,
    recoil: 40,
    spread: 0.05,
    pellets: 0,
    casingColor: '#22c55e',
  },
  fire_extinguisher: {
    label: 'Yangın Söndürücü',
    cooldown: 0.14,
    bulletSpeed: 0,
    damage: 0,
    knockback: 40,
    recoil: 20,
    spread: 0.12,
    pellets: 0,
    casingColor: '#e2e8f0',
  },
};

export const FOOD_LABELS: Record<FoodKind, string> = {
  burger: 'Normal Burger',
  apple: 'Taze Elma',
  sandwich: 'Sandviç',
  ramen: 'Sıcak Ramen',
  toxic_burger: 'Zehirli Burger',
  chips: 'Cips Paketi',
  kfc_bucket: 'KFC Kovası',
  fried_chicken: 'Kızarmış Tavuk',
  poison_pill: 'Zehir Hapı',
};

export const DRINK_LABELS: Record<DrinkKind, string> = {
  cola: 'Kola',
  water: 'Su',
  suspicious_drink: 'Şüpheli İçecek',
  toxic_cola: 'Zehirli Kola',
  energy_drink: 'Enerji İçeceği',
};
