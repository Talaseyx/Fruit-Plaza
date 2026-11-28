import { soundEngine } from './audio';
import {
  drawFirePatch,
  drawFruitChunk,
  drawPiranha,
  drawPixelCharacter,
  drawPixelExplosion,
  drawRopeLink,
  drawRpgRocket,
  drawSelectionMarquee,
  drawTaserBeam,
  drawToiletBooth,
  drawVehicle,
  drawPlayerVehicle,
  drawWorldItem,
  drawSpeechBubble,
  getFruitPalette,
  drawBush,
} from './pixelSprites';
import {
  ActivityPrompt,
  Bullet,
  Character,
  ContextTarget,
  DrinkKind,
  FRUIT_BLOOD_COLORS,
  FirePatch,
  FoodKind,
  FruitChunk,
  FruitKind,
  GalleryPhoto,
  GearKind,
  HospitalDoor,
  HudSnapshot,
  Lang,
  MedicalKind,
  MapId,
  ModId,
  TaserDart,
  Particle,
  Piranha,
  PixelExplosion,
  PlayerVehicle,
  PlayerVehicleKind,
  PrisonCellDoor,
  PrisonEventId,
  PrisonScheduleSnapshot,
  PropKind,
  RagdollNode,
  RagdollPart,
  RagdollState,
  RopeEndpoint,
  RopeLink,
  RpgRocket,
  SavedBuildItem,
  SavedBuildRope,
  SavedBuildSlot,
  ShellCasing,
  SpawnableKind,
  ToiletState,
  ToolMode,
  Vehicle,
  WEAPON_STATS,
  WeaponKind,
  WeatherType,
  SeasonType,
  WorldItem,
  XRayScanResult,
  Tombstone,
  WorldBush,
} from './types';

const GRAVITY = 1120;
const GROUND_HEIGHT = 76;

const CASUAL_LINES_MAP: Record<Lang, string[]> = {
  tr: [
    'Selam! Bugün hava ne güzel.',
    'Meyve meydanı çok canlı!',
    'Canım taze bir şeyler çekiyor.',
    'Limon, bugün biraz ekşi misin?',
    'Çilek harika görünüyorsun!',
    'Hindistan cevizi, kabuğun çok sert!',
    'Hadi biraz sohbet edelim!',
    'Umarım kimse beni havaya fırlatmaz...',
  ],
  en: [
    'Hi! What a lovely day here.',
    'Fruit Plaza is so lively today!',
    'I could go for a fresh snack.',
    'Lemon, feeling a little sour today?',
    'Strawberry, looking great as always!',
    'Coconut, your shell is rock hard!',
    'Let us chat for a bit!',
    'Hope nobody flings me into the sky...',
  ],
};

const REPLY_LINES_MAP: Record<Lang, string[]> = {
  tr: [
    'Kesinlikle katılıyorum!',
    'Hahaha çok komiksin!',
    'Aynen öyle dostum!',
    'Dikkat et, meydanda her şey olabilir!',
    'Su içmeyi unutma!',
    'Vay be, iyi dedin!',
  ],
  en: [
    'Totally agree with you!',
    'Hahaha you are hilarious!',
    'So true my friend!',
    'Careful, anything can happen in the plaza!',
    'Do not forget to drink water!',
    'Whoa, well said!',
  ],
};

const LIFTED_LINES_MAP: Record<Lang, string[]> = {
  tr: [
    'Uçabiliyorum!',
    'Neler oluyor?!',
    'Aaa!! Bırak beni!',
    'Başım dönüyor, ayaklarım havada!',
    'İmdat! Yukarı çıkıyorum!',
  ],
  en: [
    'I can fly!!',
    'What is happening?!',
    'Aaa!! Put me down!',
    'My head is spinning, feet off the ground!',
    'Help! I am floating up!',
  ],
};

const SHOCK_LINES_MAP: Record<Lang, string[]> = {
  tr: [
    'NOLUYOR?!',
    'YARDIM EDİN!!',
    'İyi misin?!',
    'Aman tanrım yere yığıldı!',
    'Çabuk ambulans çağırın!',
  ],
  en: [
    'WHAT HAPPENED?!',
    'SOMEBODY HELP!!',
    'Are you okay?!',
    'Oh no, they collapsed!',
    'Call an ambulance quick!',
  ],
};

const LIVE_LINES_MAP: Record<Lang, string[]> = {
  tr: [
    'CANLI YAYINDAYIM! ŞOK OLAY!',
    'Arkadaşlar bakın biri fenalaştı!',
    'Yayın rekor kırıyor, ambulans yolda!',
    'Herkes paylaşsın, meyve meydanında kaos!',
  ],
  en: [
    'GOING LIVE! CRAZY SCENE!',
    'Guys look, someone just collapsed!',
    'Stream views spiking, ambulance incoming!',
    'Share this right now, chaos at Fruit Plaza!',
  ],
};

const MOCK_VILLAIN_LINES_MAP: Record<Lang, string[]> = {
  tr: [
    'HAHAHA!! İyi oldu sana kötü meyve!',
    'Oh olsun! Elindeki silahla hava atıyordun!',
    'HAHAHA! Layığını buldun!',
    'Beter ol! Kimse sana ambulans çağırmayacak!',
    'Gelin millet, bununla futbol oynayalım! ⚽',
    'Hahaha, korkutuyordun milleti ne oldu şimdi?!',
  ],
  en: [
    'HAHAHA!! Serves you right, evil fruit!',
    'Haha! Acting tough with that weapon and look at you now!',
    'HAHAHA! You got what you deserved!',
    'Nobody is calling an ambulance for you!',
    'Hey guys, let us play soccer with this one! ⚽',
    'Hahaha, who is laughing now?!',
  ],
};

const SOCCER_CORPSE_LINES_MAP: Record<Lang, string[]> = {
  tr: [
    'ŞUT VE GOL!! ⚽ Futbol topu gibi uçtu!',
    'HAHAHA! Pas ver pas, güzel orta açtım! ⚽',
    'GOOOOL!! Tam 90’a gönderdim! 😂',
    'Çalım atıyorum buna, süper maç oluyor! ⚽',
    'Hahaha top gibi yuvarlanıyor! İyi oldu sana!',
  ],
  en: [
    'SHOOT AND SCORE!! ⚽ Flew like a soccer ball!',
    'HAHAHA! Pass it over, great cross! ⚽',
    'GOOOAL!! Top corner!! 😂',
    'Dribbling right past them, best match ever! ⚽',
    'Hahaha rolling like a football! Serves you right!',
  ],
};

const WEATHER_LINES: Record<
  Lang,
  Record<'rain' | 'snow_cold' | 'snow_jacket' | 'acid_rain' | 'fog' | 'wind' | 'tornado' | 'clear', string[]>
> = {
  tr: {
    rain: ['Yağmur bastırdı, sırılsıklam oldum!', 'Brrr, yağmurda hava iyice soğudu...'],
    snow_cold: ['Çok soğuk! Titriyorum, ceketim yok!', 'Donuyorum! Birisi sıcak ceket versin!'],
    snow_jacket: ['İyi ki sıcak ceketim var, sıcacığım!', 'Kar yağıyor ama ceketim beni koruyor!'],
    acid_rain: ['AAAH! Asit yağmuru yakıyor!!', 'Lav damlaları yağıyor, çok acıyor!'],
    fog: ['Göz gözü görmüyor! Bu sis de ne?!', 'Etraf görünmüyor, biraz ürktüm...'],
    wind: ['Rüzgar bayağı esti, yavaşça sürükleniyorum!', 'Vay be, rüzgar yönüne doğru çekiliyoruz!'],
    tornado: [
      'HORTUUUM GELİYOR!! HERKES KAÇSIN!!',
      'ÇOK KORKUNÇ! HORTUM HER ŞEYİ İÇİNE ÇEKİYOR!',
      'TUTUNUN! HORTUM BİZİ PARÇALAYACAK!!',
    ],
    clear: ['Oh be, hava sonunda açıldı!', 'Güneşli sakin hava gibisi yok!'],
  },
  en: {
    rain: ['Rain is pouring, I am getting soaked!', 'Brrr, this rain is chilling me down...'],
    snow_cold: ['So cold! Shivering without a jacket!', 'I am freezing! Need a warm jacket!'],
    snow_jacket: ['Glad I have my warm jacket, super cozy!', 'Snowing hard, but my parka keeps me warm!'],
    acid_rain: ['OUCH! The acid rain is burning me!!', 'Molten drops from the sky, it stings!'],
    fog: ['I cannot see a thing in this dense fog!', 'Visibility is zero, pretty spooky...'],
    wind: ['Strong breeze! Slowly getting pulled with the wind!', 'Whoa, the wind is drifting us sideways!'],
    tornado: [
      'TORNADOOO!! EVERYONE RUN FOR YOUR LIVES!!',
      'SO SCARY! THE TORNADO IS SUCKING EVERYTHING IN!',
      'HOLD ON TIGHT! IT IS GOING TO SHRED US!!',
    ],
    clear: ['Phew, the weather finally cleared up!', 'Nothing beats clear calm skies!'],
  },
};

const POLICE_PATROL_LINES: Record<Lang, string[]> = {
  tr: [
    'Ben buranın polisiyim! Herkes kurallara uysun!',
    'ÇABUK YERE YAT! Kimse taşkınlık yapmasın!',
    'Meyve Meydanı benden sorulur! Gözüm üzerinizde!',
    'ELLER HAVAYA! Kıpırdamayın!',
    'Silahını bırak, kanuna karşı gelme!',
    'Burada düzeni ben sağlarım, herkes haddini bilsin!',
  ],
  en: [
    'I am the law around here! Follow the rules!',
    'GET ON THE GROUND NOW! Do not cause trouble!',
    'Fruit Plaza is under my watch! Eyes on everyone!',
    'HANDS UP! Nobody move!',
    'Drop any weapons, do not resist the law!',
    'I keep order in this plaza, stay in line!',
  ],
};

const POLICE_REPLY_LINES: Record<Lang, string[]> = {
  tr: [
    'Laubali olma! Ben buranın polisiyim!',
    'ÇABUK YERE YAT! Benimle şakalaşma!',
    'Görev başındayım, hemen uzaklaş!',
    'Kimlik kontrolü! Kıpırdama!',
  ],
  en: [
    'Watch your tone! I am the police here!',
    'GET ON THE GROUND NOW! Do not joke with me!',
    'On active duty, step back citizen!',
    'Show me some ID! Hold it right there!',
  ],
};

const SWAT_PATROL_LINES: Record<Lang, string[]> = {
  tr: [
    'SWAT devriyesi: Buralarda şüpheli bir durum var mı?',
    'Özel Harekat devriyede, şu an ortalık sakin görünüyor.',
    'Etrafı kontrol ediyoruz, bir şey görürseniz haber verin.',
    'Aranan bir şüpheli var mı, her şey yolunda mı?',
    'Rutin devriye yapıyoruz, lütfen sakin olun.',
  ],
  en: [
    'SWAT patrol: Any suspicious activity around here?',
    'Tactical unit on patrol, area looks calm right now.',
    'Checking the sector, let us know if you spot anything.',
    'Everything alright over here? Just doing a routine check.',
    'Routine tactical patrol, please carry on.',
  ],
};

const SWAT_COMBAT_LINES: Record<Lang, string[]> = {
  tr: [
    'HEDEF KİLİTLENDİ! ATEŞ SERBEST, İNDİRİN ŞUNU!',
    'TESLİM OLMA ŞANSIN BİTTİ! ATEŞ EDİYORUZ!',
    'SWAT SALDIRISI! KALKANI KIR, HEDEFİ VUR!',
    'KAÇAMAZSIN! MERMİ YAĞMURUNA TUTUN!',
  ],
  en: [
    'TARGET LOCKED! WEAPONS FREE, TAKE THEM DOWN!',
    'NO SURRENDER! OPENING FIRE NOW!',
    'SWAT ASSAULT! NEUTRALIZE THE THREAT!',
    'NOWHERE TO RUN! OPEN FIRE!',
  ],
};

const SWAT_CALM_REPLY_LINES: Record<Lang, string[]> = {
  tr: [
    'Şu an rutin devriyedeyiz, iyi günler.',
    'Herhangi bir tehdit yok, etrafı izliyoruz.',
    'Dikkatli olun, bir sorun olursa bize bildirin.',
  ],
  en: [
    'On routine patrol right now, have a good day.',
    'No threat spotted, just keeping an eye out.',
    'Stay safe, let us know if anything happens.',
  ],
};

const SWAT_REPLY_LINES: Record<Lang, string[]> = {
  tr: [
    'KES SESİNİ! GÖREV BÖLGESİNİ DERHAL TERK ET!',
    'SENİNLE SOHBET ETMİYORUZ! ÇEKİL YOLUMDAN!',
    'KONUŞMAYI KES YOKSA KELEPÇELENİRSİN!',
  ],
  en: [
    'SHUT IT! CLEAR THE TACTICAL PERIMETER NOW!',
    'WE DO NOT CHAT! STEP OUT OF OUR WAY!',
    'KEEP TALKING AND YOU ARE NEXT!',
  ],
};

const DOCTOR_ROUND_CHAT_LINES: Record<Lang, { doc: string; reply: string }[]> = {
  tr: [
    { doc: 'Nabzınız ve tansiyonunuz gayet düzenli görünüyor.', reply: 'Çok sağ olun doktor bey, kendimi daha iyi hissediyorum.' },
    { doc: 'İlaçlarınızı aksatmayın, bol su içmeyi unutmayın.', reply: 'Tamam doktor, söylediklerinizi uyguluyorum.' },
    { doc: 'Bugün kendinizi nasıl hissediyorsunuz? Ağrınız var mı?', reply: 'Biraz yorgunum doktor bey ama yavaş yavaş toparlıyorum.' },
    { doc: 'Röntgen ve tahlil sonuçlarınız temiz çıktı, merak etmeyin.', reply: 'Oh çok şükür doktor hanım/bey, içim rahatladı!' },
  ],
  en: [
    { doc: 'Your pulse and blood pressure look nice and steady.', reply: 'Thank you doctor, I am feeling much better.' },
    { doc: 'Do not skip your medicine and drink plenty of water.', reply: 'Got it doc, following every instruction.' },
    { doc: 'How are you feeling today? Any lingering pain?', reply: 'A bit tired doctor, but recovering step by step.' },
    { doc: 'Your X-ray and lab results came back clean, no worries.', reply: 'What a relief doctor, thank you!' },
  ],
};

function makeNode(x: number, y: number): RagdollNode {
  return { x, y, oldX: x, oldY: y };
}

function createRagdoll(x: number, y: number): RagdollState {
  // Centered around y with standing height ~114px
  return {
    head: makeNode(x, y - 40),
    torsoTop: makeNode(x, y - 19),
    hip: makeNode(x, y + 17),
    hand: makeNode(x + 4, y + 8),
    footL: makeNode(x - 4, y + 51),
    footR: makeNode(x + 4, y + 51),
  };
}

function solveDistance(a: RagdollNode, b: RagdollNode, targetDist: number, stiffness = 1, aWeight = 0.5) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 0.0001;
  const diff = ((dist - targetDist) / dist) * stiffness;
  const bWeight = 1 - aWeight;
  a.x += dx * diff * aWeight;
  a.y += dy * diff * aWeight;
  b.x -= dx * diff * bWeight;
  b.y -= dy * diff * bWeight;
}

function solveMinDistance(a: RagdollNode, b: RagdollNode, minDist: number, stiffness = 0.6) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 0.0001;
  if (dist < minDist) {
    const diff = ((dist - minDist) / dist) * stiffness * 0.5;
    a.x += dx * diff;
    a.y += dy * diff;
    b.x -= dx * diff;
    b.y -= dy * diff;
  }
}

export class SandboxEngine {
  public width = 1280;
  public height = 720;
  public time = 0;
  public paused = false;
  public slowMo = false;

  // Camera Pan & Zoom
  public camX = 640;
  public camY = 360;
  public zoom = 1;
  public readonly minZoom = 0.42;
  public readonly maxZoom = 2.5;
  public worldMinX = -320;
  public worldMaxX = 1600;

  public characters: Character[] = [];
  public items: WorldItem[] = [];
  public bullets: Bullet[] = [];
  public rpgRockets: RpgRocket[] = [];
  public explosions: PixelExplosion[] = [];
  public casings: ShellCasing[] = [];
  public particles: Particle[] = [];
  public chunks: FruitChunk[] = [];
  public vehicles: Vehicle[] = [];
  public playerVehicles: PlayerVehicle[] = [];
  public piranhas: Piranha[] = [];
  public ropes: RopeLink[] = [];
  public selectedItemIds: Set<number> = new Set();
  public tombstones: Tombstone[] = [];
  public bushes: WorldBush[] = [];
  public eventFeed: { id: number; text: string; tone: string }[] = [];
  public photos: GalleryPhoto[] = [];
  public pendingPhotoCapture: {
    photo: GalleryPhoto;
    worldX: number;
    worldY: number;
  } | null = null;
  private photoCooldown = 0;

  public lang: Lang = 'tr';
  public mapId: MapId = 'plaza';
  public readonly storeMinX = 240;
  public readonly storeMaxX = 1220;
  public readonly storeHeight = 305;
  public readonly hospitalMinX = 70;
  public readonly hospitalMaxX = 1230;
  public readonly hospitalFloorGap = 190;
  public readonly hospitalHeight = 570;
  public readonly towerMinX = 220;
  public readonly towerMaxX = 1060;
  public readonly elevatorMinX = 245;
  public readonly elevatorMaxX = 355;
  public elevatorFloor: 1 | 2 | 3 = 1;
  public elevatorY = 568;
  public elevatorDir: 1 | -1 = 1;
  public elevatorWaitTimer = 1.6;
  public elevatorHasFruit = false;
  private elevatorFruitStopApplied = false;
  public xrayScanTimer = 0;
  public lastXrayResult: XRayScanResult | null = null;
  public hospitalDoors: HospitalDoor[] = [];
  public taserDarts: TaserDart[] = [];
  private hospitalMonitorEcg: Record<1 | 2, { phase: number; samples: number[] }> = {
    1: { phase: 0, samples: new Array(44).fill(0) },
    2: { phase: 0, samples: new Array(44).fill(0) },
  };
  public readonly poolLeftX = 350;
  public readonly poolRightX = 930;
  public readonly poolDepth = 138;
  // Prison Map State & 30s Rotating Schedule
  public prisonCells: PrisonCellDoor[] = [];
  public prisonEvent: PrisonEventId = 'lights_out';
  public prisonEventTimer = 30.0;
  public readonly prisonMinX = -240;
  public readonly prisonIndoorMaxX = 1160;
  public readonly prisonHeight = 310;
  public readonly prisonCellDeckYOffset = 205;
  // Streamer Lemon's Destructible House Map State (works on both 'house' and 'train_station' connected stop!)
  public houseMinX = 290;
  public houseMaxX = 990;
  public readonly houseHeight = 260;
  public houseStructuralHp = 100;
  public houseRoofCollapsed = false;
  public houseRoofYOffset = 0;
  public houseRoofVy = 0;
  public houseRoofAngle = 0;
  public houseRoofCrashApplied = false;
  public houseLeftWallBroken = false;
  public houseRightWallBroken = false;
  public housePanicTimer = 0;
  public houseChatTimer = 0;
  public houseStreamerTalkTimer = 0;
  public houseGameType = 0; // 0: platformer, 1: shooter_fps, 2: racing, 3: shooter_space, 4: shooter_tactical
  public houseGameSwitchTimer = 10.0;
  public houseGameAnimTime = 0;
  public houseLemonDeathPosted = false;
  public houseViewerDecayTimer = 0;
  public houseChatMessages: { id: number; user: string; text: string; panic?: boolean }[] = [];
  // Train Station Map & Connected Railway World State
  public readonly trainWidth = 780;
  public readonly trainFloorOffset = 34;
  public readonly trainCeilingOffset = 186;
  public trainX = 250;
  public trainVx = 0;
  public trainStartX = -520;
  public trainTargetX = 250;
  public trainTravelElapsed = 0;
  public trainTravelDuration = 3.5;
  public trainTraveling = false;
  public trainCurrentStop: 'station' | 'plaza' | 'house' = 'station';
  public trainDestination: 'station' | 'plaza' | 'house' = 'station';
  public trainDoorsOpen = false;
  private trainClackTimer = 0;
  public trainSeats: { offsetX: number; occupantId: number | null }[] = [
    95, 153, 211, 269, 327, 385, 443, 501, 559, 617,
  ].map((offsetX) => ({ offsetX, occupantId: null }));
  public activeMods: Set<ModId> = new Set();

  // Controllable Day/Night Cycle (0..24h) & Public Toilet System (1-fruit capacity, 5-use dirty flu)
  public timeOfDay = 9.5;
  public autoDayNight = true;
  public season: SeasonType = 'spring';
  private seasonTimer = 0;
  // 30-second night cycle timer for procedural moon movement across the screen
  public nightCycleTimer = 0;
  public toilet: ToiletState = {
    enabled: false,
    x: 0,
    y: 0,
    occupantId: null,
    occupantTimer: 0,
    entryCooldownTimer: 0,
    usesSinceClean: 0,
    dirty: false,
    doorProgress: 0,
  };

  public setTimeOfDay(hour: number) {
    const h = ((hour % 24) + 24) % 24;
    this.timeOfDay = h;
    soundEngine.setDayTimeMode(this.isDaytime() ? 'day' : 'night');
    if (!this.isDaytime()) {
      // Map night hour to fraction of 30-second cycle
      const nightFrac = h >= 17.5 ? (h - 17.5) / 11.5 : (h + 6.5) / 11.5;
      this.nightCycleTimer = Math.max(0, Math.min(29.99, nightFrac * 30.0));
    } else {
      this.nightCycleTimer = 0;
    }
  }

  public setAutoDayNight(enabled: boolean) {
    this.autoDayNight = enabled;
  }

  public isDaytime(): boolean {
    const h = ((this.timeOfDay % 24) + 24) % 24;
    return h >= 5.0 && h < 17.5;
  }

  public getDayPhaseLabel(): string {
    const h = ((this.timeOfDay % 24) + 24) % 24;
    if (h >= 5.0 && h < 11.5) return this.tr('Sabah', 'Morning');
    if (h >= 11.5 && h < 17.5) return this.tr('Gündüz', 'Daytime');
    if (h >= 17.5 && h < 20.5) return this.tr('Akşam', 'Evening');
    return this.tr('Gece', 'Night');
  }

  public toolMode: ToolMode = 'drag';
  public selectedSpawn: SpawnableKind = { category: 'food', kind: 'toxic_burger' };
  public inspectedCharacter: Character | null = null;
  public doctorViewCharId: number | null = null;
  public controlPanelCharId: number | null = null;
  public controlPanelVehicleId: number | null = null;
  private contextTargetRef: { kind: 'character' | 'item' | 'vehicle' | 'train'; id: number } | null = null;
  private lastTapInfo: { time: number; x: number; y: number; kind: 'character' | 'item' | 'vehicle' | 'train'; id: number } | null = null;
  public cameraFollowTarget: { kind: 'character' | 'item' | 'vehicle' | 'train'; id: number; name: string } | null = null;
  private pendingAutopsyTimer: number | null = null;

  public clearInspectedCharacter() {
    this.inspectedCharacter = null;
  }

  public openDoctorView(charId: number) {
    this.doctorViewCharId = charId;
    this.contextTargetRef = null;
    this.inspectedCharacter = null;
    soundEngine.playClickToggle(true);
  }

  public closeDoctorView() {
    this.doctorViewCharId = null;
  }

  public openControlPanel(charId: number) {
    for (const ch of this.characters) {
      ch.manualMoveDir = 0;
      ch.manualRunning = false;
    }
    for (const pv of this.playerVehicles) {
      pv.throttle = 0;
      pv.boost = false;
    }
    this.controlPanelVehicleId = null;
    this.controlPanelCharId = charId;
    this.contextTargetRef = null;
    this.inspectedCharacter = null;
    soundEngine.playClickToggle(true);
  }

  public openControlPanelForVehicle(vehId: number) {
    for (const ch of this.characters) {
      ch.manualMoveDir = 0;
      ch.manualRunning = false;
    }
    for (const pv of this.playerVehicles) {
      pv.throttle = 0;
      pv.boost = false;
    }
    this.controlPanelCharId = null;
    this.controlPanelVehicleId = vehId;
    this.contextTargetRef = null;
    this.inspectedCharacter = null;
    soundEngine.playClickToggle(true);
  }

  public closeControlPanel() {
    if (this.controlPanelCharId !== null) {
      const ch = this.characters.find((c) => c.id === this.controlPanelCharId);
      if (ch) {
        ch.manualMoveDir = 0;
        ch.manualRunning = false;
      }
    }
    if (this.controlPanelVehicleId !== null) {
      const pv = this.playerVehicles.find((v) => v.id === this.controlPanelVehicleId);
      if (pv) {
        pv.throttle = 0;
        pv.boost = false;
      }
    }
    this.controlPanelCharId = null;
    this.controlPanelVehicleId = null;
  }

  public setVehicleControlInput(vehId: number, throttle: number, boost: boolean) {
    const pv = this.playerVehicles.find((v) => v.id === vehId);
    if (!pv) return;
    pv.throttle = Math.max(-1, Math.min(1, throttle));
    pv.boost = boost;
    if (Math.abs(pv.throttle) > 0.12) {
      pv.facing = pv.throttle > 0 ? 1 : -1;
    }
  }

  public honkVehicle(vehId: number) {
    const pv = this.playerVehicles.find((v) => v.id === vehId);
    if (!pv) return;
    pv.hornTimer = 0.45;
    soundEngine.playHorn();
    this.spawnBurst(pv.x + pv.facing * (pv.width * 0.48), pv.y - pv.height * 0.5, '#fde047', 6, 95);
  }

  public toggleVehicleLights(vehId: number) {
    const pv = this.playerVehicles.find((v) => v.id === vehId);
    if (!pv) return;
    pv.lightsOn = !pv.lightsOn;
    soundEngine.playClickToggle(pv.lightsOn);
  }

  public setCharacterControlInput(charId: number, moveDir: -1 | 0 | 1, running: boolean) {
    const c = this.characters.find((ch) => ch.id === charId && !ch.removed);
    if (!c) return;
    c.manualMoveDir = moveDir;
    c.manualRunning = running && (c.exhaustedTimer ?? 0) <= 0 && c.stamina > 0;
    if (moveDir !== 0 && c.alive && !c.collapsed && c.tasedTimer <= 0 && c.anesthesiaTimer <= 0) {
      c.facing = moveDir;
    }
  }

  public triggerCharacterRandomDance(charId: number) {
    const c = this.characters.find((ch) => ch.id === charId && !ch.removed && ch.alive);
    if (!c || c.collapsed || c.inAgony || c.tasedTimer > 0 || c.anesthesiaTimer > 0) return;
    const prev = c.danceType ?? 0;
    const pool = [1, 2, 3, 4].filter((n) => n !== prev);
    const nextStyle = pool[Math.floor(Math.random() * pool.length)];
    c.danceType = nextStyle;
    c.danceTimer = 3.4;
    c.danceNoteTick = 0.05;
    c.gestureTimer = 0;
    c.gestureType = 'none';
    c.browsingPhone = false;
    c.livestreaming = false;
    c.emotion = 'happy';
    soundEngine.playDanceChime(nextStyle);
    const lines =
      this.lang === 'en'
        ? ['🕺 Grooving now!', '💃 Random dance moves!', '🎶 Feeling the rhythm!', '🕺 Check this spin!']
        : ['🕺 Dans zamanı!', '💃 Harika ritim!', '🎶 İşte bu hareketler!', '🕺 Nasıl dans ama!'];
    this.say(c, lines[nextStyle - 1], 'happy', 2.2);
  }

  public triggerCharacterGesture(charId: number, gesture: 'wave' | 'salute' | 'cheer') {
    const c = this.characters.find((ch) => ch.id === charId && !ch.removed && ch.alive);
    if (!c || c.collapsed || c.inAgony || c.tasedTimer > 0 || c.anesthesiaTimer > 0) return;
    c.gestureType = gesture;
    c.gestureTimer = 1.9;
    c.danceTimer = 0;
    c.browsingPhone = false;
    c.emotion = 'happy';
    soundEngine.playDanceChime(gesture === 'wave' ? 0 : gesture === 'salute' ? 2 : 4);
    const label =
      gesture === 'wave'
        ? this.tr('👋 Selam millet!', '👋 Hey everyone!')
        : gesture === 'salute'
          ? this.tr('🫡 Emredersiniz!', '🫡 Yes sir!')
          : this.tr('🙌 Yaşasın!!', '🙌 Woohoo!!');
    this.say(c, label, 'happy', 1.8);
  }

  public clearContextTarget() {
    this.contextTargetRef = null;
  }

  public hasHouseZone(): boolean {
    return this.mapId === 'house' || this.mapId === 'train_station';
  }

  public setCameraFollow(kind: 'character' | 'item' | 'vehicle' | 'train', id: number) {
    let name = '';
    if (kind === 'character') {
      const c = this.characters.find((ch) => ch.id === id && !ch.removed);
      if (!c) return;
      name = c.name;
    } else if (kind === 'vehicle') {
      const pv = this.playerVehicles.find((v) => v.id === id);
      if (!pv) return;
      name = pv.name;
    } else if (kind === 'train') {
      if (this.mapId !== 'train_station') return;
      name = this.tr('Yolcu Treni', 'Passenger Train');
    } else {
      const it = this.items.find((i) => i.id === id && !i.consumed);
      if (!it) return;
      name = it.kind.replace(/_/g, ' ');
    }
    this.cameraFollowTarget = { kind, id, name };
    this.contextTargetRef = null;
    soundEngine.playClickToggle(true);
  }

  public followTrain() {
    this.setCameraFollow('train', 1);
  }

  public clearCameraFollow() {
    if (!this.cameraFollowTarget) return;
    this.cameraFollowTarget = null;
    soundEngine.playClickToggle(false);
  }

  public getTrainStopX(stop: 'station' | 'plaza' | 'house'): number {
    if (stop === 'plaza') return 12250;
    if (stop === 'house') return 23820;
    return 250;
  }

  public commandTrainTo(dest: 'station' | 'plaza' | 'house') {
    if (this.mapId !== 'train_station') return;
    const targetX = this.getTrainStopX(dest);
    if (!this.trainTraveling && Math.abs(this.trainX - targetX) < 4) {
      this.trainDoorsOpen = true;
      soundEngine.playTrainChime();
      return;
    }
    this.trainDestination = dest;
    this.trainStartX = this.trainX;
    this.trainTargetX = targetX;
    this.trainTravelElapsed = 0;
    this.trainTravelDuration = 30.0;
    this.trainTraveling = true;
    this.trainDoorsOpen = false;
    this.trainClackTimer = 0.2;
    soundEngine.playTrainChime();
    const stopLabel =
      dest === 'plaza'
        ? this.tr('Meyve Meydanı', 'Fruit Plaza')
        : dest === 'house'
          ? this.tr('Limon’un Evi', "Lemon's House")
          : this.tr('Tren İstasyonu', 'Train Station');
    this.logEvent(
      this.tr(
        `🚆 Tren ${stopLabel} yönüne doğru hareket etti (30 sn yolculuk)!`,
        `🚆 Train departed toward ${stopLabel} (30s smooth journey)!`
      ),
      'info'
    );
  }

  private snapshotPinnedCharacter(c: Character) {
    const r = c.ragdoll;
    c.pinnedNodes = {
      head: { x: r.head.x, y: r.head.y },
      torsoTop: { x: r.torsoTop.x, y: r.torsoTop.y },
      hip: { x: r.hip.x, y: r.hip.y },
      hand: { x: r.hand.x, y: r.hand.y },
      footL: { x: r.footL.x, y: r.footL.y },
      footR: { x: r.footR.x, y: r.footR.y },
    };
  }

  public flipContextTarget(kind: 'character' | 'item' | 'vehicle' | 'train', id: number) {
    if (kind === 'train') {
      this.contextTargetRef = null;
      return;
    }
    if (kind === 'character') {
      const c = this.characters.find((ch) => ch.id === id && !ch.removed);
      if (!c) return;
      c.facing = c.facing === 1 ? -1 : 1;
      const cx = (c.ragdoll.torsoTop.x + c.ragdoll.hip.x) * 0.5;
      const r = c.ragdoll;
      for (const n of [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR]) {
        n.x = cx - (n.x - cx);
        n.oldX = n.x;
      }
      if (c.pinned) this.snapshotPinnedCharacter(c);
      soundEngine.playClickToggle(true);
    } else if (kind === 'vehicle') {
      const pv = this.playerVehicles.find((v) => v.id === id);
      if (!pv) return;
      pv.facing = pv.facing === 1 ? -1 : 1;
      soundEngine.playClickToggle(true);
    } else {
      const it = this.items.find((i) => i.id === id && !i.consumed);
      if (!it) return;
      it.facing = it.facing === -1 ? 1 : -1;
      if (it.kind === 'brick_wall' || it.kind === 'wood_wall' || it.kind === 'concrete_block') {
        it.angle += Math.PI / 2;
      }
      soundEngine.playClickToggle(true);
    }
    this.contextTargetRef = null;
  }

  public togglePinContextTarget(kind: 'character' | 'item' | 'vehicle' | 'train', id: number) {
    if (kind === 'train') {
      this.contextTargetRef = null;
      return;
    }
    if (kind === 'character') {
      const c = this.characters.find((ch) => ch.id === id && !ch.removed);
      if (!c) return;
      c.pinned = !c.pinned;
      if (c.pinned) {
        this.snapshotPinnedCharacter(c);
        c.vx = 0;
        c.vy = 0;
        this.spawnBurst(c.x, c.y - 12, '#fbbf24', 8, 95);
        this.logEvent(this.tr(`📌 ${c.name} sabitlendi!`, `📌 ${c.name} was pinned in place!`), 'info');
      } else {
        c.pinnedNodes = undefined;
        this.spawnBurst(c.x, c.y - 12, '#94a3b8', 6, 80);
      }
      soundEngine.playClickToggle(Boolean(c.pinned));
    } else if (kind === 'vehicle') {
      const pv = this.playerVehicles.find((v) => v.id === id);
      if (!pv) return;
      pv.pinned = !pv.pinned;
      pv.vx = 0;
      pv.vy = 0;
      this.spawnBurst(pv.x, pv.y - pv.height * 0.5, pv.pinned ? '#fbbf24' : '#94a3b8', 8, 95);
      soundEngine.playClickToggle(Boolean(pv.pinned));
    } else {
      const it = this.items.find((i) => i.id === id && !i.consumed);
      if (!it) return;
      it.pinned = !it.pinned;
      it.vx = 0;
      it.vy = 0;
      it.angVel = 0;
      this.spawnBurst(it.x, it.y, it.pinned ? '#fbbf24' : '#94a3b8', 6, 80);
      soundEngine.playClickToggle(Boolean(it.pinned));
    }
    this.contextTargetRef = null;
  }

  public deleteContextTarget(kind: 'character' | 'item' | 'vehicle' | 'train', id: number) {
    if (kind === 'train') {
      this.contextTargetRef = null;
      return;
    }
    if (this.cameraFollowTarget && this.cameraFollowTarget.kind === kind && this.cameraFollowTarget.id === id) {
      this.cameraFollowTarget = null;
    }
    if (kind === 'character') {
      const c = this.characters.find((ch) => ch.id === id);
      if (c) {
        c.removed = true;
        this.fires = this.fires.filter((f) => f.charId !== c.id);
        this.ropes = this.ropes.filter(
          (r) => !(r.a.kind === 'char' && r.a.id === c.id) && !(r.b.kind === 'char' && r.b.id === c.id)
        );
        if (this.inspectedCharacter?.id === c.id) this.inspectedCharacter = null;
        if (this.doctorViewCharId === c.id) this.doctorViewCharId = null;
        if (this.controlPanelCharId === c.id) this.controlPanelCharId = null;
        this.spawnBurst(c.x, c.y, '#94a3b8', 10, 120);
        soundEngine.playClickToggle(false);
      }
    } else if (kind === 'vehicle') {
      const pv = this.playerVehicles.find((v) => v.id === id);
      if (pv) {
        this.playerVehicles = this.playerVehicles.filter((v) => v.id !== id);
        if (this.controlPanelVehicleId === id) this.controlPanelVehicleId = null;
        this.spawnBurst(pv.x, pv.y - pv.height * 0.5, '#94a3b8', 12, 130);
        soundEngine.playClickToggle(false);
      }
    } else {
      const it = this.items.find((i) => i.id === id);
      if (it) {
        it.consumed = true;
        this.selectedItemIds.delete(it.id);
        this.ropes = this.ropes.filter(
          (r) => !(r.a.kind === 'item' && r.a.id === it.id) && !(r.b.kind === 'item' && r.b.id === it.id)
        );
        this.spawnBurst(it.x, it.y, '#94a3b8', 8, 100);
        soundEngine.playClickToggle(false);
      }
    }
    this.contextTargetRef = null;
  }

  // Input state (stored in screen/logical viewport coordinates)
  public mouseX = 640;
  public mouseY = 360;
  public mouseDown = false;
  private panning = false;
  private panPrevScreenX = 0;
  private panPrevScreenY = 0;
  private pointerDownScreenX = 0;
  private pointerDownScreenY = 0;
  private pointerMovedDist = 0;
  private draggedCharId: number | null = null;
  private draggedPart: RagdollPart | null = null;
  private draggedItemId: number | null = null;
  private draggedVehicleId: number | null = null;
  private draggingGroup = false;
  private ropeDraft: { start: RopeEndpoint; curX: number; curY: number } | null = null;
  private selectionRect: { x1: number; y1: number; x2: number; y2: number } | null = null;
  private dragPrevX = 0;
  private dragPrevY = 0;
  private dragVelX = 0;
  private dragVelY = 0;
  private dragLastTime = 0;
  private stickyActivity: { kind: 'char_hand' | 'loose_weapon'; id: number; timer: number } | null = null;

  private nextId = 1;
  private fires: FirePatch[] = [];
  private ambulanceCooldown = 0;
  private policeCooldown = 0;
  private readonly BUILD_STORAGE_KEY = 'fruit_plaza_build_slots_v1';

  // Dynamic Weather System
  public weather: WeatherType = 'clear';
  public autoWeather = true;
  private weatherAutoTimer = 14 + Math.random() * 10;
  private weatherDurationTimer = 0;
  private weatherDrops: { x: number; y: number; vx: number; vy: number; len: number; size: number; lava?: boolean }[] = [];
  private snowCover = 0;
  private fogPhase = 0;
  private windDir: 1 | -1 = 1;
  private tornadoIntensity = 0;
  private tornadoX = 640;
  private tornadoDir: 1 | -1 = 1;
  private tornadoFearTimer = 0;
  private tornadoShatterSoundCooldown = 0;
  private tornadoDebris: { angle: number; heightPct: number; radius: number; speed: number; size: number; color: string }[] = [];

  constructor(width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.resetWorld();
  }

  public setMap(mapId: MapId) {
    this.mapId = mapId;
    if (mapId === 'infinite_plaza') {
      this.worldMinX = -18000;
      this.worldMaxX = 18000;
    } else if (mapId === 'train_station') {
      this.worldMinX = -520;
      this.worldMaxX = 26200;
      this.houseMinX = 24650;
      this.houseMaxX = 25350;
    } else if (mapId === 'stairs') {
      this.worldMinX = -450;
      this.worldMaxX = 1850;
    } else {
      this.worldMinX = -320;
      this.worldMaxX = 1600;
      this.houseMinX = 290;
      this.houseMaxX = 990;
    }
    soundEngine.setMap(mapId);
  }

  public isIndoors(x: number, y?: number): boolean {
    if (this.mapId === 'store') {
      const roofY = this.floorY() - this.storeHeight;
      return x >= this.storeMinX + 6 && x <= this.storeMaxX - 6 && (y === undefined || y >= roofY);
    }
    if (this.mapId === 'hospital') {
      const roofY = this.floorY() - this.hospitalHeight;
      return x >= this.hospitalMinX + 6 && x <= this.hospitalMaxX - 6 && (y === undefined || y >= roofY);
    }
    if (this.mapId === 'prison') {
      const roofY = this.floorY() - this.prisonHeight;
      return x >= this.prisonMinX + 4 && x <= this.prisonIndoorMaxX - 4 && (y === undefined || y >= roofY);
    }
    if (this.mapId === 'tower') {
      const roofY = this.floorY() - this.towerHeight;
      return x >= this.elevatorMinX - 12 && x <= this.elevatorMaxX + 12 && (y === undefined || y >= roofY);
    }
    if (this.hasHouseZone() && !this.houseRoofCollapsed) {
      const roofY = this.floorY() - this.houseHeight;
      if (x >= this.houseMinX + 6 && x <= this.houseMaxX - 6 && (y === undefined || y >= roofY)) {
        return true;
      }
    }
    if (this.mapId === 'train_station') {
      const trainRoofY = this.floorY() - this.trainCeilingOffset;
      return x >= this.trainX + 10 && x <= this.trainX + this.trainWidth - 10 && (y === undefined || y >= trainRoofY);
    }
    return false;
  }

  public readonly towerFloorGap = 1200;
  public readonly towerHeight = 4800;

  public getTowerFloorY(floorNum: 1 | 2 | 3 | 4): number {
    return this.floorY() - (floorNum - 1) * this.towerFloorGap;
  }

  public getHospitalFloorY(floorNum: 1 | 2 | 3): number {
    const base = this.floorY();
    if (floorNum === 1) return base;
    if (floorNum === 2) return base - this.hospitalFloorGap;
    return base - this.hospitalFloorGap * 2;
  }

  public getFloorYAt(x: number, y?: number): number {
    const base = this.floorY();
    if (this.mapId === 'pool' && x > this.poolLeftX + 2 && x < this.poolRightX - 2) {
      return base + this.poolDepth;
    }
    if (this.mapId === 'hospital' && x >= this.hospitalMinX + 4 && x <= this.hospitalMaxX - 4) {
      if (x >= this.elevatorMinX && x <= this.elevatorMaxX) {
        if (y !== undefined && y <= this.elevatorY + 28 && y >= this.elevatorY - 178) {
          return this.elevatorY;
        }
        return base;
      }
      if (y !== undefined) {
        const floor3 = base - this.hospitalFloorGap * 2;
        const floor2 = base - this.hospitalFloorGap;
        if (y <= floor3 + 18) return floor3;
        if (y <= floor2 + 18) return floor2;
      }
    }
    if (this.mapId === 'tower' && x >= this.towerMinX + 4 && x <= this.towerMaxX - 4) {
      if (x >= this.elevatorMinX && x <= this.elevatorMaxX) {
        if (y !== undefined && y <= this.elevatorY + 28 && y >= this.elevatorY - 178) {
          return this.elevatorY;
        }
        return base;
      }
      if (y !== undefined) {
        const roofY = base - this.towerHeight;
        if (y <= roofY + 18) return roofY;
        for (const fl of [4, 3, 2] as const) {
          const flY = this.getTowerFloorY(fl);
          if (y <= flY + 18) return flY;
        }
      }
    }
    if (this.mapId === 'prison' && x >= this.prisonMinX + 4 && x <= this.prisonIndoorMaxX - 4) {
      const roofY = base - this.prisonHeight;
      const cellDeckY = base - this.prisonCellDeckYOffset;
      if (y !== undefined && y <= roofY + 20) return roofY;
      if (y !== undefined && x <= this.prisonMinX + 675 && y <= cellDeckY + 18) return cellDeckY;
    }
    if (this.mapId === 'stairs') {
      if (x >= 60 && x <= 340) {
        return base - 460;
      }
      if (x > 340 && x <= 1260) {
        const stepIndex = Math.min(19, Math.max(0, Math.floor((x - 340) / 46)));
        return base - 460 + (stepIndex + 1) * 23;
      }
    }
    if (this.hasHouseZone() && !this.houseRoofCollapsed) {
      const roofY = base - this.houseHeight;
      if (x >= this.houseMinX - 10 && x <= this.houseMaxX + 10 && y !== undefined && y <= roofY + 20) {
        return roofY;
      }
    }
    if (this.mapId === 'train_station') {
      const trainLeft = this.trainX + 14;
      const trainRight = this.trainX + this.trainWidth - 16;
      if (x >= trainLeft && x <= trainRight) {
        const trainFloorY = base - this.trainFloorOffset;
        const trainRoofY = base - this.trainCeilingOffset;
        if (y !== undefined && y <= trainRoofY + 18) return trainRoofY;
        if (y !== undefined && y >= trainRoofY + 18 && y <= base - 4) return trainFloorY;
      }
    }
    return base;
  }

  public isInPoolWater(x: number, y: number): boolean {
    if (this.mapId !== 'pool') return false;
    return x > this.poolLeftX + 2 && x < this.poolRightX - 2 && y > this.floorY() + 8;
  }

  public screenToWorld(sx: number, sy: number) {
    return {
      x: (sx - this.width / 2) / this.zoom + this.camX,
      y: (sy - this.height / 2) / this.zoom + this.camY,
    };
  }

  public worldToScreen(wx: number, wy: number) {
    return {
      x: (wx - this.camX) * this.zoom + this.width / 2,
      y: (wy - this.camY) * this.zoom + this.height / 2,
    };
  }

  private clampCamera() {
    this.camX = Math.max(this.worldMinX + 180, Math.min(this.worldMaxX - 180, this.camX));
    const minCamY =
      this.mapId === 'tower'
        ? this.floorY() - this.towerHeight - 4000
        : this.mapId === 'hospital'
          ? -900
          : this.mapId === 'prison'
            ? -820
            : -700;
    this.camY = Math.max(minCamY, Math.min(560, this.camY));
  }

  public panBy(dxScreen: number, dyScreen: number) {
    this.cameraFollowTarget = null;
    const multX = this.mapId === 'tower' ? 1.6 : 1.0;
    const multY = this.mapId === 'tower' ? 4.2 : 1.0;
    this.camX -= (dxScreen * multX) / this.zoom;
    this.camY -= (dyScreen * multY) / this.zoom;
    this.clampCamera();
  }

  public zoomAt(factor: number, sx = this.width / 2, sy = this.height / 2) {
    const before = this.screenToWorld(sx, sy);
    const minZ = this.mapId === 'tower' ? 0.2 : this.minZoom;
    const nextZoom = Math.max(minZ, Math.min(this.maxZoom, this.zoom * factor));
    this.zoom = nextZoom;
    if (!this.cameraFollowTarget) {
      this.camX = before.x - (sx - this.width / 2) / this.zoom;
      this.camY = before.y - (sy - this.height / 2) / this.zoom;
    }
    this.clampCamera();
  }

  public resetCamera() {
    this.cameraFollowTarget = null;
    if (this.mapId === 'hospital') {
      this.camX = 650;
      this.camY = 335;
      this.zoom = 0.92;
    } else if (this.mapId === 'prison') {
      this.camX = 640;
      this.camY = 355;
      this.zoom = 0.72;
    } else if (this.mapId === 'tower') {
      this.camX = 640;
      this.camY = 340;
      this.zoom = 0.85;
    } else if (this.mapId === 'stairs') {
      this.camX = 720;
      this.camY = this.floorY() - 240;
      this.zoom = 0.78;
    } else if (this.mapId === 'house') {
      this.camX = (this.houseMinX + this.houseMaxX) * 0.5;
      this.camY = 340;
      this.zoom = 0.94;
    } else if (this.mapId === 'train_station') {
      this.camX = 640;
      this.camY = 355;
      this.zoom = 0.88;
    } else {
      this.camX = 640;
      this.camY = 360;
      this.zoom = 1;
    }
  }

  public floorY() {
    return this.height - GROUND_HEIGHT;
  }

  private logEvent(text: string, tone: 'info' | 'danger' | 'medical' | 'police' | 'good' = 'info') {
    this.eventFeed.unshift({ id: this.nextId++, text, tone });
    if (this.eventFeed.length > 6) this.eventFeed.length = 6;
  }

  public setLanguage(lang: Lang) {
    this.lang = lang;
  }

  public setActiveMods(mods: ModId[]) {
    this.activeMods = new Set(mods);
    const targetSize = this.activeMods.has('giant_fruits') ? 148 : 114;
    for (const c of this.characters) {
      if (c.kind !== 'police' && c.kind !== 'paramedic') {
        c.size = targetSize;
      }
    }
  }

  private getGravity(): number {
    return this.activeMods.has('low_gravity') ? GRAVITY * 0.38 : GRAVITY;
  }

  private getSpeedMult(): number {
    return this.activeMods.has('hyper_speed') ? 1.85 : 1.0;
  }

  private tr(trText: string, enText: string): string {
    return this.lang === 'en' ? enText : trText;
  }

  private initStarterPhotos() {
    const timeStr = `10:00 - ${this.getDayPhaseLabel()}`;
    const mapName =
      this.mapId === 'plaza' ? this.tr('Meyve Meydanı', 'Fruit Plaza') :
      this.mapId === 'infinite_plaza' ? this.tr('Sonsuz Meydan', 'Infinite Plaza') :
      this.mapId === 'store' ? this.tr('Süpermarket', 'Supermarket') :
      this.mapId === 'hospital' ? this.tr('Meyve Hastanesi', 'Fruit Hospital') :
      this.mapId === 'pool' ? this.tr('Piranha Havuzu', 'Piranha Pool') :
      this.mapId === 'prison' ? this.tr('Meyve Hapishanesi', 'Fruit Prison') :
      this.mapId === 'stairs' ? this.tr('Merdiven Haritası', 'Stairs Arena') :
      this.mapId === 'house' ? this.tr('Yayıncı Limon’un Evi', "Streamer Lemon's House") :
      this.mapId === 'train_station' ? this.tr('Tren İstasyonu', 'Train Station') :
      this.tr('Gökdelen Kule', 'Skyline Tower');

    this.photos = [
      {
        id: 1001,
        photographerName: 'Çilek',
        photographerKind: 'strawberry',
        timestampStr: `${timeStr} (${mapName})`,
        caption: this.tr('Güneşli günde meydanda yürüyüş keyfi! 🍓', 'Enjoying a sunny stroll in the plaza! 🍓'),
        isFavorite: true,
      },
      {
        id: 1002,
        photographerName: 'Limon & Portakal',
        photographerKind: 'lemon',
        timestampStr: `${timeStr} (${mapName})`,
        caption: this.tr('Limon ile Portakal buluşması: "İkimiz de ekşiyiz!" 🍋🍊', 'Lemon & Orange meetup: "We are both citrus!" 🍋🍊'),
        isFavorite: false,
      },
      {
        id: 1003,
        photographerName: 'Meyve Polisi',
        photographerKind: 'police',
        timestampStr: `${timeStr} (${mapName})`,
        caption: this.tr('Meyve Meydanı devriyesi tamamlandı, huzur yerinde! 👮', 'Fruit Plaza patrol completed, all peaceful! 👮'),
        isFavorite: true,
      },
    ];
  }

  public capturePhoto(
    photographer: Character,
    caption: string,
    focusX?: number,
    focusY?: number
  ): GalleryPhoto {
    const hours = Math.floor(this.timeOfDay).toString().padStart(2, '0');
    const dayNum = Math.floor(this.time / 300) + 1;
    const timeStr = `${hours}:00 - Gün ${dayNum}`;
    const mapName =
      this.mapId === 'plaza' ? this.tr('Meyve Meydanı', 'Fruit Plaza') :
      this.mapId === 'infinite_plaza' ? this.tr('Sonsuz Meydan', 'Infinite Plaza') :
      this.mapId === 'store' ? this.tr('Süpermarket', 'Supermarket') :
      this.mapId === 'hospital' ? this.tr('Meyve Hastanesi', 'Fruit Hospital') :
      this.mapId === 'pool' ? this.tr('Piranha Havuzu', 'Piranha Pool') :
      this.mapId === 'prison' ? this.tr('Meyve Hapishanesi', 'Fruit Prison') :
      this.mapId === 'stairs' ? this.tr('Merdiven Haritası', 'Stairs Arena') :
      this.mapId === 'house' ? this.tr('Yayıncı Limon’un Evi', "Streamer Lemon's House") :
      this.mapId === 'train_station' ? this.tr('Tren İstasyonu', 'Train Station') :
      this.tr('Gökdelen Kule', 'Skyline Tower');
    const fullTimeStr = `${timeStr} (${mapName})`;

    const photo: GalleryPhoto = {
      id: Date.now() + Math.random(),
      photographerName: photographer.name,
      photographerKind: photographer.kind,
      timestampStr: fullTimeStr,
      caption,
      isFavorite: false,
    };

    this.photos.unshift(photo);
    if (this.photos.length > 36) {
      this.photos.pop();
    }

    this.pendingPhotoCapture = {
      photo,
      worldX: focusX ?? photographer.x,
      worldY: focusY ?? (photographer.y - 25),
    };

    return photo;
  }

  public toggleFavoritePhoto(photoId: number): boolean {
    const photo = this.photos.find((p) => p.id === photoId);
    if (!photo) return false;
    photo.isFavorite = !photo.isFavorite;
    return photo.isFavorite;
  }

  public clearMap() {
    this.cameraFollowTarget = null;
    this.characters = [];
    this.items = [];
    this.bullets = [];
    this.casings = [];
    this.particles = [];
    this.chunks = [];
    this.fires = [];
    this.vehicles = [];
    this.playerVehicles = [];
    this.piranhas = [];
    this.ropes = [];
    this.selectedItemIds.clear();
    this.tombstones = [];
    this.bushes = [];
    this.taserDarts = [];
    this.rpgRockets = [];
    this.explosions = [];
    this.weatherDrops = [];
    this.tornadoDebris = [];
    this.draggedVehicleId = null;
    this.doctorViewCharId = null;
    this.controlPanelCharId = null;
    this.controlPanelVehicleId = null;
    this.contextTargetRef = null;
    this.lastTapInfo = null;
    for (const seat of this.trainSeats) seat.occupantId = null;
    this.logEvent(
      this.tr(
        '🧹 Harita temizlendi! Tüm meyveler, eşyalar ve kalıntılar kaldırıldı.',
        '🧹 Map cleared! All characters, items, and remnants removed.'
      ),
      'good'
    );
  }

  public resetWorld() {
    if (this.mapId === 'infinite_plaza') {
      this.worldMinX = -18000;
      this.worldMaxX = 18000;
      this.houseMinX = 290;
      this.houseMaxX = 990;
    } else if (this.mapId === 'train_station') {
      this.worldMinX = -520;
      this.worldMaxX = 26200;
      this.houseMinX = 24650;
      this.houseMaxX = 25350;
    } else if (this.mapId === 'stairs') {
      this.worldMinX = -450;
      this.worldMaxX = 1850;
      this.houseMinX = 290;
      this.houseMaxX = 990;
    } else {
      this.worldMinX = -320;
      this.worldMaxX = 1600;
      this.houseMinX = 290;
      this.houseMaxX = 990;
    }
    this.cameraFollowTarget = null;
    this.characters = [];
    this.items = [];
    this.bullets = [];
    this.casings = [];
    this.particles = [];
    this.chunks = [];
    this.fires = [];
    this.vehicles = [];
    this.playerVehicles = [];
    this.piranhas = [];
    this.ropes = [];
    this.selectedItemIds.clear();
    this.tombstones = [];
    this.bushes = [];
    this.ropeDraft = null;
    this.selectionRect = null;
    this.draggingGroup = false;
    this.draggedVehicleId = null;
    this.doctorViewCharId = null;
    this.controlPanelCharId = null;
    this.controlPanelVehicleId = null;
    this.contextTargetRef = null;
    this.lastTapInfo = null;
    if (this.pendingAutopsyTimer !== null) {
      window.clearTimeout(this.pendingAutopsyTimer);
      this.pendingAutopsyTimer = null;
    }
    this.eventFeed = [];
    if (this.photos.length === 0) {
      this.initStarterPhotos();
    }
    this.ambulanceCooldown = 0;
    this.policeCooldown = 0;
    this.weatherDrops = [];
    this.snowCover = 0;
    this.tornadoIntensity = 0;
    this.tornadoDebris = [];
    this.prisonCells = [];
    this.hospitalDoors = [];
    this.taserDarts = [];
    this.rpgRockets = [];
    this.explosions = [];
    this.houseStructuralHp = 100;
    this.houseRoofCollapsed = false;
    this.houseRoofYOffset = 0;
    this.houseRoofVy = 0;
    this.houseRoofAngle = 0;
    this.houseRoofCrashApplied = false;
    this.houseLeftWallBroken = false;
    this.houseRightWallBroken = false;
    this.housePanicTimer = 0;
    this.houseChatTimer = 0.8;
    this.houseStreamerTalkTimer = 3.0;
    this.houseGameType = 0;
    this.houseGameSwitchTimer = 10.0;
    this.houseGameAnimTime = 0;
    this.houseLemonDeathPosted = false;
    this.houseViewerDecayTimer = 0;
    this.houseChatMessages = [];
    this.trainX = -520;
    this.trainVx = 0;
    this.trainStartX = -520;
    this.trainTargetX = 250;
    this.trainTravelElapsed = 0;
    this.trainTravelDuration = 3.5;
    this.trainTraveling = this.mapId === 'train_station';
    this.trainCurrentStop = 'station';
    this.trainDestination = 'station';
    this.trainDoorsOpen = false;
    this.trainClackTimer = 0.25;
    for (const seat of this.trainSeats) seat.occupantId = null;
    this.hospitalMonitorEcg = {
      1: { phase: 0, samples: new Array(44).fill(0) },
      2: { phase: 0, samples: new Array(44).fill(0) },
    };
    this.toilet = {
      enabled: false,
      x: 0,
      y: 0,
      occupantId: null,
      occupantTimer: 0,
      entryCooldownTimer: 0,
      usesSinceClean: 0,
      dirty: false,
      doorProgress: 0,
    };
    soundEngine.setDayTimeMode(this.isDaytime() ? 'day' : 'night');
    soundEngine.setMap(this.mapId);

    const fy = this.floorY();

    if (this.mapId === 'infinite_plaza') {
      this.weather = 'clear';
      this.weatherAutoTimer = 24;
      this.weatherDurationTimer = 0;
      soundEngine.setWeatherAmbience('clear');
      this.resetCamera();
      this.logEvent(
        this.tr(
          'Sonsuz Meydan hazır! İstediğin meyveleri, araçları ve eşyaları yere kendin bırakıp sürebilirsin!',
          'Infinite Plaza ready! Spawn characters, vehicles, and props anywhere across the endless road!'
        ),
        'info'
      );
      return;
    }

    if (this.mapId === 'prison') {
      this.weather = 'clear';
      this.weatherAutoTimer = 28;
      this.weatherDurationTimer = 0;
      this.prisonEvent = 'lights_out';
      this.prisonEventTimer = 30.0;
      soundEngine.setWeatherAmbience('clear');

      this.bushes = [
        { id: this.nextId++, x: 350, y: fy, w: 64, h: 48 },
        { id: this.nextId++, x: 1280, y: fy, w: 72, h: 52 },
        { id: this.nextId++, x: 1520, y: fy, w: 68, h: 48 },
      ];

      for (let i = 0; i < 5; i++) {
        const minX = this.prisonMinX + 20 + i * 130;
        this.prisonCells.push({
          id: i + 1,
          label: this.tr(`Hücre ${i + 1}`, `Cell ${i + 1}`),
          minX,
          maxX: minX + 130,
          open: false,
          openProgress: 0,
        });
      }

      // 10 Prisoner Fruits (2 per locked cell) + Orange in Prison
      const inmateKinds: ('strawberry' | 'coconut' | 'lemon' | 'orange')[] = ['strawberry', 'coconut', 'lemon', 'orange'];
      for (let i = 0; i < 10; i++) {
        const cell = this.prisonCells[Math.floor(i / 2)];
        const fKind = inmateKinds[i % inmateKinds.length];
        const px = cell.minX + (i % 2 === 0 ? 40 : 90);
        this.spawnCharacter(fKind, px, fy - 60, {
          name: fKind === 'orange' ? this.tr(`Mahkum Portakal`, `Inmate Orange`) : this.tr(`Mahkum ${i + 1}`, `Inmate ${i + 1}`),
          isPrisoner: true,
          assignedCellId: cell.id,
          browsingPhone: false,
        });
      }

      // 5 Green-Aproned Prison Guards (1 on upper cell mezzanine catwalk, 3 in hall/cafeteria, 1 in yard)
      const guardPositions = [
        { x: 110, y: fy - this.prisonCellDeckYOffset - 56 },
        { x: 495, y: fy - 60 },
        { x: 710, y: fy - 60 },
        { x: 925, y: fy - 60 },
        { x: 1340, y: fy - 60 },
      ];
      const guardFruits: ('strawberry' | 'coconut' | 'lemon')[] = ['strawberry', 'lemon', 'coconut', 'strawberry', 'lemon'];
      for (let i = 0; i < 5; i++) {
        this.spawnCharacter('guard', guardPositions[i].x, guardPositions[i].y, {
          name: this.tr(`Gardiyan ${i + 1}`, `Guard ${i + 1}`),
          guardFruit: guardFruits[i],
          weapon: 'pistol_9mm',
        });
      }

      // 2 Prison Cadets assisting Guards
      this.spawnCharacter('cadet', 605, fy - 60, {
        name: this.tr('Kadet Çilek', 'Cadet Berry'),
        cadetFruit: 'strawberry',
        weapon: 'pistol_9mm',
      });
      this.spawnCharacter('cadet', 1245, fy - 60, {
        name: this.tr('Kadet Portakal', 'Cadet Orange'),
        cadetFruit: 'orange',
        weapon: 'pistol_9mm',
      });

      // 1 Prison Warden / Boss (Bekçi / Sahip)
      const warden = this.spawnCharacter('warden', 1055, fy - 60, {
        name: this.tr('Baş Bekçi / Müdür Koko', 'Head Warden Coco'),
        wardenFruit: 'coconut',
        weapon: 'revolver',
      });
      warden.facing = -1;

      // Cafeteria food ready on dining tables (food on floor only inside cafeteria!)
      this.spawnItem('food', 'burger', 540, fy - 48);
      this.spawnItem('food', 'apple', 670, fy - 48);
      this.spawnItem('food', 'sandwich', 800, fy - 48);
      this.spawnItem('drink', 'water', 730, fy - 48);

      // Single-occupancy Prison Restroom + Janitor Fruit
      this.toilet = {
        enabled: true,
        x: 895,
        y: fy,
        occupantId: null,
        occupantTimer: 0,
        entryCooldownTimer: 0,
        usesSinceClean: 0,
        dirty: false,
        doorProgress: 0,
      };
      this.spawnCharacter('janitor', 815, fy - 60, {
        name: this.tr('Temizlikçi Koko', 'Janitor Coco'),
        janitorFruit: 'coconut',
      });

      this.say(
        warden,
        this.tr(
          'IŞIKLAR KAPALI! Herkes hücrede! 30 sn sonra Kahvaltı başlayacak!',
          'LIGHTS OUT! Stay in your cells! Breakfast starts in 30s!'
        ),
        'police',
        4.2
      );

      this.resetCamera();
      this.logEvent(
        this.tr(
          'Meyve Hapishanesi açıldı! 10 mahkum, 5 gardiyan, 2 kadet ve 1 bekçi görevde. Hücrelere dokunarak kapıları açıp kapatabilirsiniz!',
          'Fruit Prison open! 10 inmates, 5 guards, 2 cadets & 1 warden on duty. Click cell doors to open/close!'
        ),
        'police'
      );
      return;
    }

    if (this.mapId === 'tower') {
      this.weather = 'clear';
      this.weatherAutoTimer = 30;
      this.weatherDurationTimer = 0;
      this.elevatorFloor = 1;
      this.elevatorY = fy;
      this.elevatorDir = 1;
      this.elevatorWaitTimer = 10.0;
      this.elevatorHasFruit = false;
      this.elevatorFruitStopApplied = false;
      soundEngine.setWeatherAmbience('clear');

      const climber1 = this.spawnCharacter('strawberry', 320, fy - 60, {
        name: this.tr('Kule Tırmanıcısı Çilek', 'Tower Climber Berry'),
      });
      const climber2 = this.spawnCharacter('coconut', 420, fy - 60, {
        name: this.tr('Kaşif Koko', 'Explorer Coco'),
        weapon: 'knife',
      });
      const climber3 = this.spawnCharacter('lemon', 880, fy - 60, {
        name: this.tr('Gökdelen Limon', 'Skyscraper Lemon'),
      });

      this.say(
        climber1,
        this.tr('Gökdelen kule çok yüksek! 5000 kilometre yukarı çıkıyoruz!', 'The skyscraper tower is so tall! Heading 5000km up!'),
        'happy',
        3.8
      );
      this.say(
        climber2,
        this.tr('Asansör 10 saniye duruyor, hemen binin!', 'The elevator pauses for 10 seconds, hop in!'),
        'alert',
        3.6
      );

      this.spawnItem('medical', 'medkit', 610, fy - 20);
      this.spawnItem('drink', 'energy_drink', 740, fy - 18);

      this.resetCamera();
      this.logEvent(
        this.tr(
          'Gökdelen Kule açıldı! 10 saniye duran asansör ile en üst kata çıkabilirsiniz.',
          'Skyscraper Tower open! 10-second pause elevator takes you to the top floor.'
        ),
        'info'
      );
      return;
    }

    if (this.mapId === 'hospital') {
      this.weather = 'clear';
      this.weatherAutoTimer = 24;
      this.weatherDurationTimer = 0;
      this.elevatorFloor = 1;
      this.elevatorY = fy;
      this.elevatorDir = 1;
      this.elevatorWaitTimer = 2.0;
      this.elevatorHasFruit = false;
      this.elevatorFruitStopApplied = false;
      this.xrayScanTimer = 0;
      this.lastXrayResult = null;
      soundEngine.setWeatherAmbience('clear');

      const f1Y = this.getHospitalFloorY(1);
      const f2Y = this.getHospitalFloorY(2);
      const f3Y = this.getHospitalFloorY(3);

      // Motion-activated Patient Room Automatic Doors on Floor 3 (5s open when moving object nearby, closed when stationary)
      this.hospitalDoors = [
        {
          id: this.nextId++,
          roomIndex: 1,
          x: 365,
          floor: 3,
          y: f3Y,
          isOpen: false,
          openProgress: 0,
          openTimer: 0,
        },
        {
          id: this.nextId++,
          roomIndex: 2,
          x: 785,
          floor: 3,
          y: f3Y,
          isOpen: false,
          openProgress: 0,
          openTimer: 0,
        },
      ];

      // Floor 1: Check-in, ER Doctor, Elevator lobby, Waiting Room & ER Corridor
      const receptionist = this.spawnCharacter('paramedic', 155, f1Y - 60, {
        name: this.tr('Kayıt Hemşiresi Çilek', 'Check-in Nurse Berry'),
        paramedicFruit: 'strawberry',
      });
      receptionist.facing = 1;
      const erDoctor = this.spawnCharacter('doctor', 218, f1Y - 60, {
        name: this.tr('Acil Doktoru Koko', 'ER Doctor Coco'),
        doctorFruit: 'coconut',
      });
      erDoctor.facing = 1;
      this.spawnCharacter('lemon', 440, f1Y - 60, {
        name: this.tr('Bekleyen Limon', 'Waiting Lemon'),
        browsingPhone: true,
      });
      const rider = this.spawnCharacter('coconut', 300, f1Y - 60, {
        name: this.tr('Asansör Yolcusu Koko', 'Elevator Rider Coco'),
      });

      // Floor 2: X-Ray Room (auto-bed + X-ray doctor) & Operating Room (auto-table + surgeon)
      const xrayPatient = this.spawnCharacter('strawberry', 540, f2Y - 50, {
        name: this.tr('Röntgen Hastası Çilek', 'X-Ray Berry'),
      });
      xrayPatient.hp = 68;
      xrayPatient.damagedParts.push({
        part: this.tr('Gövde / Kaburga', 'Torso / Ribs'),
        desc: this.tr('Düşme sonucu kaburga kırığı şüphesi', 'Suspected rib fracture from fall'),
      });
      const xrayDoctor = this.spawnCharacter('doctor', 625, f2Y - 60, {
        name: this.tr('Dr. Çilek (Röntgen)', 'Dr. Berry (X-Ray)'),
        doctorFruit: 'strawberry',
      });
      xrayDoctor.facing = -1;
      const surgeon = this.spawnCharacter('paramedic', 865, f2Y - 60, {
        name: this.tr('Cerrah Hindistan Cevizi', 'Surgeon Coconut'),
        paramedicFruit: 'coconut',
      });
      surgeon.facing = 1;
      const orPatient = this.spawnCharacter('lemon', 985, f2Y - 50, {
        name: this.tr('Ameliyat Hastası Limon', 'OR Patient Lemon'),
      });
      orPatient.hp = 62;
      orPatient.damagedParts.push({
        part: this.tr('Bacaklar / Kemik', 'Legs / Bone'),
        desc: this.tr('Ameliyat için hazırlanıyor', 'Prepping for orthopedic surgery'),
      });

      // Floor 3: Rounding Doctor + Two Patient Rooms with resting patients & chair-seated flower visitors!
      const floor3Doctor = this.spawnCharacter('doctor', 180, f3Y - 60, {
        name: this.tr('Uzman Dr. Limon', 'Dr. Lemon'),
        doctorFruit: 'lemon',
      });
      floor3Doctor.facing = 1;
      const pRoom1 = this.spawnCharacter('strawberry', 555, f3Y - 50, {
        name: this.tr('Yatan Hasta Çilek', 'Patient Berry'),
      });
      pRoom1.hp = 56;
      pRoom1.damagedParts.push({
        part: this.tr('Gövde', 'Torso'),
        desc: this.tr('Ağır yaralı, istirahat ediyor', 'Recovering from trauma'),
      });
      const visitor1 = this.spawnCharacter('lemon', 445, f3Y - 60, {
        name: this.tr('Ziyaretçi Limon', 'Visitor Lemon'),
        holdingFlower: true,
        flowerTargetId: pRoom1.id,
        sittingChairX: 445,
        cryTimer: 12,
        browsingPhone: false,
      });
      visitor1.facing = 1;

      const pRoom2 = this.spawnCharacter('coconut', 995, f3Y - 50, {
        name: this.tr('Yatan Hasta Koko', 'Patient Coco'),
      });
      pRoom2.hp = 54;
      pRoom2.damagedParts.push({
        part: this.tr('Kafa / Kabuk', 'Head / Shell'),
        desc: this.tr('Kabuk çatlağı tedavisi görüyor', 'Undergoing shell fracture care'),
      });
      const visitor2 = this.spawnCharacter('strawberry', 885, f3Y - 60, {
        name: this.tr('Ziyaretçi Çilek', 'Visitor Berry'),
        holdingFlower: true,
        flowerTargetId: pRoom2.id,
        sittingChairX: 885,
        cryTimer: 12,
        browsingPhone: false,
      });
      visitor2.facing = 1;

      this.say(
        erDoctor,
        this.tr('Doktor ekibimiz görevde! Yaralıları hemen muayene ediyoruz!', 'Hospital doctors on duty! Ready to examine and heal patients!'),
        'happy',
        3.8
      );
      this.say(
        rider,
        this.tr('Asansöre bindim, yukarı çıkıyorum!', 'Inside the elevator, heading up!'),
        'normal',
        3.2
      );
      this.say(
        xrayPatient,
        this.tr('Röntgen yatağına uzandım, Röntgen Çek butonuna basın!', 'Lying on the X-Ray bed, press Run X-Ray!'),
        'alert',
        3.6
      );

      // Stock medical gear & anesthesia across the 3 hospital floors
      this.spawnItem('medical', 'medkit', 210, f1Y - 20);
      this.spawnItem('drink', 'water', 520, f1Y - 18);
      this.spawnItem('medical', 'anesthesia_syringe', 840, f2Y - 18);
      this.spawnItem('medical', 'heal_syringe', 1120, f2Y - 18);
      this.spawnItem('medical', 'anesthesia_syringe', 660, f3Y - 18);
      this.spawnItem('medical', 'medkit', 1120, f3Y - 20);

      // Floor 1 Hospital Restroom (capacity 1) + Janitor Fruit
      this.toilet = {
        enabled: true,
        x: 1150,
        y: f1Y,
        occupantId: null,
        occupantTimer: 0,
        entryCooldownTimer: 0,
        usesSinceClean: 0,
        dirty: false,
        doorProgress: 0,
      };
      this.spawnCharacter('janitor', 1045, f1Y - 60, {
        name: this.tr('Temizlikçi Limon', 'Janitor Lemon'),
        janitorFruit: 'lemon',
      });

      this.resetCamera();
      this.logEvent(
        this.tr(
          '3 Katlı Şehir Hastanesi açıldı! Doktorlar, Röntgen, Ameliyat Odası ve Asansör hazır.',
          '3-Story City Hospital open! Doctors, X-Ray, Operating Room & Elevator ready.'
        ),
        'medical'
      );
      return;
    }

    if (this.mapId === 'pool') {
      this.weather = 'clear';
      this.weatherAutoTimer = 20;
      this.weatherDurationTimer = 0;
      soundEngine.setWeatherAmbience('clear');

      // Spawn 4 hungry piranhas patrolling the pool water
      const piranhaXs = [430, 560, 710, 845];
      for (let i = 0; i < piranhaXs.length; i++) {
        this.piranhas.push({
          id: this.nextId++,
          x: piranhaXs[i],
          y: fy + 58 + (i % 2) * 34,
          vx: (i % 2 === 0 ? 1 : -1) * (85 + i * 12),
          vy: 0,
          facing: i % 2 === 0 ? 1 : -1,
          biteCooldown: 0,
          chompTimer: 0,
          targetCharId: null,
          swimPhase: i * 1.4,
        });
      }

      const swimmer1 = this.spawnCharacter('strawberry', 215, fy - 60, {
        name: this.tr('Yüzücü Çilek', 'Swimmer Berry'),
      });
      const diver = this.spawnCharacter('coconut', 305, fy - 60, {
        name: this.tr('Dalgıç Koko', 'Diver Coco'),
        weapon: 'knife',
      });
      const sunbather = this.spawnCharacter('lemon', 1020, fy - 60, {
        name: this.tr('Güneşlenen Limon', 'Sunny Lemon'),
        browsingPhone: true,
      });
      this.spawnCharacter('strawberry', 1140, fy - 60, {
        name: this.tr('Cankurtaran Çilek', 'Lifeguard Berry'),
      });

      this.say(
        swimmer1,
        this.tr('Havuz çok güzel ama suda PİRANALAR VAR!!', 'The pool looks cool, wait—there are PIRANHAS in there!!'),
        'alert',
        3.6
      );
      this.say(
        diver,
        this.tr('Atlama tahtasından birini itmeyin sakın!', 'Nobody push anyone off the diving board!'),
        'normal',
        3.4
      );
      this.say(
        sunbather,
        this.tr('Ben havuz kenarında güvende kalayım!', 'I am staying safely on the poolside deck!'),
        'happy',
        3.0
      );

      this.spawnItem('medical', 'medkit', 1075, fy - 20);
      this.spawnItem('drink', 'cola', 980, fy - 18);
      this.spawnItem('weapon', 'knife', 260, fy - 16);

      this.resetCamera();
      this.logEvent(
        this.tr(
          'Piranalı Havuz hazır! Havuza düşen meyvelere piranalar saldırır!',
          'Piranha Pool ready! Piranhas attack any fruit that enters the water!'
        ),
        'danger'
      );
      return;
    }

    if (this.mapId === 'store') {
      // Store map opens with rain falling outside while the market interior is warm & heated
      this.weather = 'rain';
      this.weatherAutoTimer = 18;
      this.weatherDurationTimer = 42;
      this.seedWeatherDrops('rain');
      soundEngine.setWeatherAmbience('rain');

      const cashier = this.spawnCharacter('cashier', 1058, fy - 60, {
        name: this.tr('Kasiyer Limon', 'Cashier Lemon'),
        cashierFruit: 'lemon',
      });
      cashier.facing = -1;

      const shopper1 = this.spawnCharacter('strawberry', 420, fy - 60, {
        name: this.tr('Müşteri Çilek', 'Shopper Berry'),
      });
      const shopper2 = this.spawnCharacter('coconut', 585, fy - 60, {
        name: this.tr('Müşteri Koko', 'Shopper Coco'),
        browsingPhone: true,
      });
      this.spawnCharacter('lemon', 750, fy - 60, {
        name: this.tr('Müşteri Limon', 'Shopper Lemon'),
      });
      this.spawnCharacter('strawberry', 905, fy - 60, {
        name: this.tr('Tatlı Çilek', 'Sweet Berry'),
        browsingPhone: true,
      });

      this.say(
        cashier,
        this.tr('Hoş geldiniz! İçerisi sıcacık, cips reyonu dolu!', 'Welcome! Warm inside, chip aisles are stocked!'),
        'happy',
        3.6
      );
      this.say(
        shopper1,
        this.tr('Dışarıda yağmur var ama market sımsıcak!', 'Rainy outside, good thing the store is warm!'),
        'happy',
        3.4
      );
      this.say(
        shopper2,
        this.tr('Hangi cipsi alsam acaba?', 'Hmm, which chip bag should I pick?'),
        'happy',
        3.0
      );

      // Stock 4 store aisles (reons) with colorful chip bags ready to fly on gunfire!
      const aisleXs = [345, 505, 665, 825];
      const shelfOffsetsY = [fy - 188, fy - 128, fy - 68];
      const chipColors = ['#ef4444', '#f97316', '#0284c7', '#65a30d', '#9333ea'];
      let colorIdx = 0;
      for (const ax of aisleXs) {
        for (const sy of shelfOffsetsY) {
          for (const dx of [-18, 18]) {
            const bag = this.spawnItem('food', 'chips', ax + dx, sy);
            bag.restingOnShelf = true;
            bag.vx = 0;
            bag.vy = 0;
            bag.angVel = 0;
            bag.packColor = chipColors[colorIdx % chipColors.length];
            colorIdx++;
          }
        }
      }

      // Starter handgun item on floor near entrance so gunfire is easy to test
      this.spawnItem('weapon', 'pistol_9mm', 300, fy - 16);
      this.spawnItem('drink', 'water', 980, fy - 18);

      // Store Restroom (capacity 1) + Janitor Fruit
      this.toilet = {
        enabled: true,
        x: 1180,
        y: fy,
        occupantId: null,
        occupantTimer: 0,
        entryCooldownTimer: 0,
        usesSinceClean: 0,
        dirty: false,
        doorProgress: 0,
      };
      this.spawnCharacter('janitor', 965, fy - 60, {
        name: this.tr('Temizlikçi Çilek', 'Janitor Berry'),
        janitorFruit: 'strawberry',
      });

      this.resetCamera();
      this.logEvent(
        this.tr(
          'Meyve Marketi açık! Silah patlarsa cipsler uçar; hasta etmek için yağmurda bir meyveyi dışarı at!',
          'Fruit Mart open! Gunfire blasts chips everywhere; toss a fruit outside in the rain to make them sick!'
        ),
        'info'
      );
      return;
    }

    if (this.mapId === 'stairs') {
      this.weather = 'clear';
      this.weatherAutoTimer = 24;
      this.weatherDurationTimer = 0;
      soundEngine.setWeatherAmbience('clear');

      const topBalconyY = fy - 460;
      const cTop1 = this.spawnCharacter('strawberry', 155, topBalconyY - 60, {
        name: this.tr('Çilek', 'Strawberry'),
      });
      const cTop2 = this.spawnCharacter('lemon', 235, topBalconyY - 60, {
        name: this.tr('Limon', 'Lemon'),
      });
      this.spawnCharacter('coconut', 285, topBalconyY - 60, {
        name: this.tr('Koko', 'Coco'),
      });
      this.spawnCharacter('orange', 1380, fy - 60, {
        name: this.tr('İzleyici Portakal', 'Spectator Orange'),
      });
      this.spawnCharacter('strawberry', 1495, fy - 60, {
        name: this.tr('İzleyici Çilek', 'Spectator Berry'),
      });

      this.spawnItem('gear', 'banana_peel', 322, topBalconyY - 10);
      this.spawnItem('weapon', 'pan', 105, topBalconyY - 12);
      this.spawnItem('medical', 'medkit', 1320, fy - 20);

      this.say(
        cTop1,
        this.tr('Buradan aşağısı çok dik... kim muz kabuğu bıraktı oraya?!', 'It is so steep down from here... who left a banana peel there?!'),
        'alert',
        3.5
      );
      this.say(
        cTop2,
        this.tr('Dikkat et basarsan merdivenlerden yuvarlanırsın!', 'Careful, step on it and you will tumble down the stairs!'),
        'normal',
        3.5
      );

      this.resetCamera();
      this.logEvent(
        this.tr(
          '🪜 Merdiven Haritası hazır! Üst balkondaki muz kabuğuna basan meyveler 20 basamaktan yuvarlanır!',
          '🪜 Stairs Map ready! Stepping on the banana peel at the top sends fruits tumbling down 20 steps!'
        ),
        'info'
      );
      return;
    }

    if (this.mapId === 'house') {
      this.weather = 'clear';
      this.weatherAutoTimer = 28;
      this.weatherDurationTimer = 0;
      soundEngine.setWeatherAmbience('clear');
      this.spawnHouseZoneContents(fy, true);
      this.resetCamera();
      this.logEvent(
        this.tr(
          '🏠 Yayıncı Limon’un Evi hazır! Dışarıda patlama yapıp tepkisini izle ya da evi başına çökert!',
          "🏠 Streamer Lemon's House ready! Trigger explosions outside to scare chat or collapse the roof onto him!"
        ),
        'info'
      );
      return;
    }

    if (this.mapId === 'train_station') {
      this.weather = 'clear';
      this.weatherAutoTimer = 28;
      this.weatherDurationTimer = 0;
      soundEngine.setWeatherAmbience('clear');

      // Train Station Waiting Passengers on the Platform (around x = 220..920)
      const wait1 = this.spawnCharacter('strawberry', 350, fy - 60, {
        name: this.tr('Yolcu Çilek', 'Passenger Berry'),
      });
      const wait2 = this.spawnCharacter('coconut', 540, fy - 60, {
        name: this.tr('Yolcu Koko', 'Passenger Coco'),
        browsingPhone: true,
      });
      const wait3 = this.spawnCharacter('orange', 740, fy - 60, {
        name: this.tr('Yolcu Portakal', 'Passenger Orange'),
      });
      // Initial 2 passengers already riding the arriving train on seats 2 and 6!
      const trainFloorY = fy - this.trainFloorOffset;
      const rider1 = this.spawnCharacter('lemon', this.trainX + this.trainSeats[2].offsetX, trainFloorY - 46, {
        name: this.tr('Gezgin Limon', 'Traveler Lemon'),
      });
      rider1.isSitting = true;
      rider1.trainSeatIdx = 2;
      rider1.sittingChairX = this.trainX + this.trainSeats[2].offsetX;
      this.trainSeats[2].occupantId = rider1.id;

      const rider2 = this.spawnCharacter('strawberry', this.trainX + this.trainSeats[6].offsetX, trainFloorY - 46, {
        name: this.tr('Müzikçi Çilek', 'Chill Berry'),
      });
      rider2.isSitting = true;
      rider2.trainSeatIdx = 6;
      rider2.sittingChairX = this.trainX + this.trainSeats[6].offsetX;
      this.trainSeats[6].occupantId = rider2.id;

      this.say(wait1, this.tr('İşte tren geliyor! Hadi binip koltuklara oturalım!', 'Here comes the train! Let us board and sit!'), 'happy', 3.4);
      this.say(wait3, this.tr('İstasyonun müziği çok rahatlatıcı...', 'The station music is so relaxing...'), 'happy', 3.4);

      // Connected Stop 2: Meyve Meydanı (around x = 12000..13250, linked to railway!)
      const pBase = 12000;
      this.spawnCharacter('coconut', pBase + 380, fy - 60, { name: this.tr('Meydan Koko', 'Plaza Coco') });
      this.spawnCharacter('lemon', pBase + 620, fy - 60, { name: this.tr('Meydan Limon', 'Plaza Lemon'), browsingPhone: true });
      this.spawnCharacter('orange', pBase + 840, fy - 60, { name: this.tr('Meydan Portakal', 'Plaza Orange') });
      this.spawnCharacter('strawberry', pBase + 980, fy - 60, { name: this.tr('Meydan Çilek', 'Plaza Berry') });
      this.spawnItem('food', 'ramen', pBase + 640, fy - 24);
      this.spawnItem('drink', 'cola', pBase + 680, fy - 24);
      this.spawnItem('food', 'burger', pBase + 1095, fy - 24);

      // Connected Stop 3: Limon'un Evi (at houseMinX = 24650 .. 25350, linked to railway!)
      this.spawnHouseZoneContents(fy, false);

      this.resetCamera();
      soundEngine.playTrainChime();
      this.logEvent(
        this.tr(
          '🚆 Tren İstasyonu hazır! 10 koltuklu tren perona yanaşıyor — üst menüden Meyve Meydanı veya Limon’un Evi seç!',
          "🚆 Train Station ready! The 10-seat cutaway train is arriving — pick Fruit Plaza or Lemon's House from the top bar!"
        ),
        'info'
      );
      return;
    }

    this.weather = 'clear';
    this.weatherAutoTimer = 14 + Math.random() * 10;
    this.weatherDurationTimer = 0;
    soundEngine.setWeatherAmbience('clear');

    const straw1 = this.spawnCharacter('strawberry', this.width * 0.28, fy - 60, {
      name: this.tr('Çilek', 'Strawberry'),
    });
    const coco1 = this.spawnCharacter('coconut', this.width * 0.45, fy - 60, {
      name: this.tr('Hindistan Cevizi', 'Coconut'),
    });
    const lemon1 = this.spawnCharacter('lemon', this.width * 0.62, fy - 60, {
      name: this.tr('Limon', 'Lemon'),
      browsingPhone: true,
    });
    this.spawnCharacter('coconut', this.width * 0.78, fy - 60, {
      name: this.tr('Koko', 'Coco'),
    });
    this.spawnCharacter('orange', this.width * 0.88, fy - 60, {
      name: this.tr('Portakal', 'Orange'),
    });
    this.spawnCharacter('lemon', this.width * 0.14, fy - 60, {
      name: this.tr('Ekşi Limon', 'Sour Lemon'),
      browsingPhone: true,
    });
    this.spawnCharacter('strawberry', 1080, fy - 60, {
      name: this.tr('Tatlı Çilek', 'Sweet Berry'),
      browsingPhone: true,
    });

    this.say(
      straw1,
      this.tr('Selam arkadaşlar! Meyve standları harika görünüyor!', 'Hey friends! The fruit stands look awesome today!'),
      'happy',
      3.2
    );
    this.say(
      coco1,
      this.tr('Selam Çilek! Hindistan cevizi tezgahında keyifler yerinde!', 'Hey Strawberry! Vibes are great at the Coconut Stand!'),
      'happy',
      3.4
    );
    this.say(
      lemon1,
      this.tr('Limon standından taze içecek alalım mı?', 'Should we grab a fresh drink from the Lemon Stand?'),
      'happy',
      3.8
    );

    // Starter props & medical kit (no loose food on Plaza ground!)
    this.spawnItem('prop', 'crate', this.width * 0.52, fy - 30);
    this.spawnItem('prop', 'crate', this.width * 0.52, fy - 86);
    this.spawnItem('drink', 'water', this.width * 0.36, fy - 18);
    this.spawnItem('medical', 'medkit', 220, fy - 20);

    // Fruit Plaza Public Toilet (capacity 1) + Janitor Fruit
    this.toilet = {
      enabled: true,
      x: 1225,
      y: fy,
      occupantId: null,
      occupantTimer: 0,
      entryCooldownTimer: 0,
      usesSinceClean: 0,
      dirty: false,
      doorProgress: 0,
    };
    this.spawnCharacter('janitor', 1140, fy - 60, {
      name: this.tr('Temizlikçi Limon', 'Janitor Lemon'),
      janitorFruit: 'lemon',
    });

    this.bushes = [
      { id: this.nextId++, x: 120, y: fy, w: 64, h: 48 },
      { id: this.nextId++, x: 520, y: fy, w: 72, h: 52 },
      { id: this.nextId++, x: 1040, y: fy, w: 68, h: 48 },
      { id: this.nextId++, x: 1450, y: fy, w: 72, h: 52 },
    ];

    this.resetCamera();
    this.logEvent(
      this.tr(
        'Meyve Meydanı hazır! Hindistan cevizi, limon ve çilek standları açık.',
        'Fruit Plaza ready! Coconut, Lemon & Strawberry stands are open.'
      ),
      'info'
    );
  }

  private getVisualFruit(c: Character): FruitKind {
    if (c.kind === 'paramedic') return c.paramedicFruit ?? 'strawberry';
    if (c.kind === 'cashier') return c.cashierFruit ?? 'lemon';
    if (c.kind === 'doctor') return c.doctorFruit ?? 'strawberry';
    if (c.kind === 'police') return c.policeFruit ?? 'strawberry';
    if (c.kind === 'guard') return c.guardFruit ?? 'strawberry';
    if (c.kind === 'cadet') return c.cadetFruit ?? 'strawberry';
    if (c.kind === 'warden') return c.wardenFruit ?? 'coconut';
    if (c.kind === 'janitor') return c.janitorFruit ?? 'lemon';
    if (c.kind === 'builder') return c.builderFruit ?? 'orange';
    return c.kind;
  }

  public spawnCharacter(
    kind: FruitKind,
    x: number,
    y: number,
    opts?: {
      name?: string;
      weapon?: WeaponKind | null;
      livestreamer?: boolean;
      browsingPhone?: boolean;
      paramedicFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      cashierFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      doctorFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      policeFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      guardFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      cadetFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      wardenFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      janitorFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      builderFruit?: 'strawberry' | 'coconut' | 'lemon' | 'orange';
      isPrisoner?: boolean;
      isSwat?: boolean;
      assignedCellId?: number | null;
      holdingFlower?: boolean;
      flowerTargetId?: number | null;
      sittingChairX?: number | null;
      cryTimer?: number;
    }
  ): Character {
    const paramedicFruit =
      kind === 'paramedic'
        ? (opts?.paramedicFruit ?? (['strawberry', 'coconut', 'lemon'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const cashierFruit =
      kind === 'cashier'
        ? (opts?.cashierFruit ?? (['lemon', 'strawberry', 'coconut'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const doctorFruit =
      kind === 'doctor'
        ? (opts?.doctorFruit ?? (['strawberry', 'coconut', 'lemon'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const policeFruit =
      kind === 'police'
        ? (opts?.policeFruit ?? (['strawberry', 'coconut', 'lemon'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const guardFruit =
      kind === 'guard'
        ? (opts?.guardFruit ?? (['strawberry', 'coconut', 'lemon'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const cadetFruit =
      kind === 'cadet'
        ? (opts?.cadetFruit ?? (['strawberry', 'orange', 'lemon'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const wardenFruit =
      kind === 'warden'
        ? (opts?.wardenFruit ?? (['coconut', 'strawberry', 'lemon'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const janitorFruit =
      kind === 'janitor'
        ? (opts?.janitorFruit ?? (['lemon', 'strawberry', 'coconut'] as const)[Math.floor(Math.random() * 3)])
        : undefined;
    const builderFruit =
      kind === 'builder'
        ? (opts?.builderFruit ?? (['orange', 'lemon', 'coconut', 'strawberry'] as const)[Math.floor(Math.random() * 4)])
        : undefined;

    const names: Record<FruitKind, string[]> =
      this.lang === 'en'
        ? {
            strawberry: ['Strawberry', 'Berry', 'Sweet Berry'],
            coconut: ['Coconut', 'Coco', 'Hard Shell'],
            lemon: ['Lemon', 'Sunny Lemon', 'Sour'],
            police:
              policeFruit === 'coconut'
                ? ['Officer Coconut', 'Chief Coco']
                : policeFruit === 'lemon'
                  ? ['Officer Lemon', 'Sgt. Lemon']
                  : ['Officer Berry', 'Sgt. Strawberry'],
            paramedic:
              paramedicFruit === 'coconut'
                ? ['Paramedic Coconut', 'Medic Coco']
                : paramedicFruit === 'lemon'
                  ? ['Paramedic Lemon', 'Medic Lemon']
                  : ['Paramedic Berry', 'Medic Strawberry'],
            cashier: ['Cashier Lemon', 'Store Clerk', 'Cashier Berry'],
            doctor:
              doctorFruit === 'coconut'
                ? ['Dr. Coconut', 'Chief Coco MD']
                : doctorFruit === 'lemon'
                  ? ['Dr. Lemon', 'Specialist Lemon']
                  : ['Dr. Berry', 'Dr. Strawberry'],
            guard: ['Guard Berry', 'Guard Coco', 'Guard Lemon'],
            cadet: ['Cadet Berry', 'Cadet Orange', 'Cadet Lemon'],
            warden: ['Warden Coco', 'Chief Warden'],
            janitor: ['Janitor Lemon', 'Janitor Berry', 'Janitor Coco'],
            builder: ['Illegal Builder', 'Rogue Foreman', 'Site Wrecker'],
            orange: ['Orange', 'Tangerine', 'Sunny Orange'],
          }
        : {
            strawberry: ['Çilek', 'Çilekcan', 'Tatlı Çilek'],
            coconut: ['Hindistan Cevizi', 'Koko', 'Sert Kabuk'],
            lemon: ['Limon', 'Sarı Limon', 'Ekşi'],
            police:
              policeFruit === 'coconut'
                ? ['Polis Hindistan Cevizi', 'Komiser Koko']
                : policeFruit === 'lemon'
                  ? ['Polis Limon', 'Komiser Limon']
                  : ['Polis Çilek', 'Komiser Çilek'],
            paramedic:
              paramedicFruit === 'coconut'
                ? ['Paramedik Hindistan Cevizi', 'Sağlıkçı Koko']
                : paramedicFruit === 'lemon'
                  ? ['Paramedik Limon', 'Sağlıkçı Limon']
                  : ['Paramedik Çilek', 'Sağlıkçı Çilek'],
            cashier: ['Kasiyer Limon', 'Market Çalışanı', 'Kasiyer Çilek'],
            doctor:
              doctorFruit === 'coconut'
                ? ['Dr. Hindistan Cevizi', 'Başhekim Koko']
                : doctorFruit === 'lemon'
                  ? ['Dr. Limon', 'Uzman Dr. Limon']
                  : ['Dr. Çilek', 'Operatör Dr. Çilek'],
            guard: ['Gardiyan Çilek', 'Gardiyan Koko', 'Gardiyan Limon'],
            cadet: ['Kadet Çilek', 'Kadet Portakal', 'Kadet Limon'],
            warden: ['Baş Bekçi Koko', 'Hapishane Müdürü'],
            janitor: ['Temizlikçi Limon', 'Temizlikçi Çilek', 'Temizlikçi Koko'],
            builder: ['Kaçak İnşaatçı', 'Kaçak Usta', 'Şantiye Ustası'],
            orange: ['Portakal', 'Turuncu', 'Ekşi Portakal'],
          };
    const pool = names[kind];
    const baseName = pool[Math.floor(Math.random() * pool.length)];
    const swatNames =
      this.lang === 'en'
        ? ['SWAT Enforcer', 'SWAT Alpha', 'SWAT Commando']
        : ['SWAT Komandosu', 'SWAT Özel Tim', 'SWAT Operatörü'];
    const name =
      opts?.name ??
      (opts?.isSwat
        ? swatNames[Math.floor(Math.random() * swatNames.length)]
        : opts?.isPrisoner
          ? this.tr(`Mahkum ${baseName}`, `Inmate ${baseName}`)
          : opts?.weapon === 'baton' && kind === 'orange'
            ? this.tr('Sopalı Portakal', 'Baton Orange')
            : baseName);
    const defaultPhone =
      kind !== 'police' &&
      kind !== 'paramedic' &&
      kind !== 'cashier' &&
      kind !== 'doctor' &&
      kind !== 'guard' &&
      kind !== 'cadet' &&
      kind !== 'warden' &&
      kind !== 'janitor' &&
      kind !== 'builder' &&
      !opts?.isPrisoner &&
      !opts?.weapon &&
      !opts?.livestreamer &&
      Math.random() < 0.35;
    const browsingPhone = opts?.browsingPhone ?? defaultPhone;

    let weapon: WeaponKind | null = opts?.weapon ?? null;
    if (
      weapon === null &&
      this.activeMods.has('chaos_weapons') &&
      kind !== 'police' &&
      kind !== 'paramedic' &&
      kind !== 'cashier' &&
      kind !== 'doctor' &&
      kind !== 'guard' &&
      kind !== 'cadet' &&
      kind !== 'warden' &&
      kind !== 'janitor' &&
      kind !== 'builder' &&
      Math.random() < 0.75
    ) {
      const r = Math.random();
      if (r < 0.50) {
        weapon = 'knife';
      } else if (r < 0.60) {
        weapon = 'shotgun';
      } else {
        const others: WeaponKind[] = ['pistol_9mm', 'revolver', 'rifle_ak'];
        weapon = others[Math.floor(Math.random() * others.length)];
      }
    }

    const baseSize =
      kind !== 'police' &&
      kind !== 'paramedic' &&
      kind !== 'doctor' &&
      kind !== 'guard' &&
      kind !== 'cadet' &&
      kind !== 'warden' &&
      kind !== 'janitor' &&
      kind !== 'builder' &&
      this.activeMods.has('giant_fruits')
        ? 148
        : 114;

    const vomitPalettePool: [string, string][] = [
      ['#84cc16', '#4d7c0f'],
      ['#f59e0b', '#b45309'],
      ['#eab308', '#a16207'],
      ['#10b981', '#047857'],
      ['#a855f7', '#7e22ce'],
      ['#fb7185', '#be123c'],
      ['#d97706', '#78350f'],
      ['#22d3ee', '#0e7490'],
      ['#fde047', '#65a30d'],
    ];
    const cid = this.nextId++;
    const vomitColors = vomitPalettePool[cid % vomitPalettePool.length];

    const baseRoleHp =
      opts?.isSwat
        ? 360 // +50% HP for SWAT (from 240 -> 360)
        : kind === 'warden'
          ? 175
          : kind === 'police' || kind === 'guard'
            ? 150
            : kind === 'cadet'
              ? 135
              : kind === 'paramedic' || kind === 'doctor'
                ? 130
                : kind === 'builder'
                  ? 125
                  : kind === 'janitor'
                    ? 115
                    : 100;
    const isBuffedChar =
      !opts?.isSwat &&
      (weapon === 'shotgun' ||
        (kind !== 'police' &&
          kind !== 'paramedic' &&
          kind !== 'doctor' &&
          kind !== 'guard' &&
          kind !== 'cadet' &&
          kind !== 'warden' &&
          kind !== 'janitor' &&
          kind !== 'builder' &&
          this.activeMods.has('giant_fruits')));
    const finalMaxHp = isBuffedChar ? Math.round(baseRoleHp * 1.5) : baseRoleHp;

    const char: Character = {
      id: cid,
      kind,
      name,
      x,
      y,
      vx: 0,
      vy: 0,
      size: baseSize,
      angle: 0,
      angVel: 0,
      facing: Math.random() > 0.5 ? 1 : -1,
      onGround: false,
      hp: finalMaxHp,
      maxHp: finalMaxHp,
      blood: 100,
      bloodCounter: 0,
      consciousness: 100,
      cardiacArrest: false,
      cprTargetId: null,
      cprTimer: 0,
      cprDecidedBy: [],
      temperature: 36.6,
      hasJacket:
        this.isIndoors(x, y) || opts?.isSwat
          ? false
          : this.weather === 'snow'
            ? Math.random() < 0.5
            : this.weather === 'rain'
              ? Math.random() < 0.25
              : false,
      weatherReactCooldown: 0,
      heartRate: 76,
      airway: 100,
      emotion: opts?.isSwat ? 'neutral' : 'happy',
      alive: true,
      collapsed: false,
      arrested: false,
      handcuffed: false,
      ragdoll: createRagdoll(x, y),
      grabbedPart: null,
      liftedReactCooldown: 0,
      thrownTimer: 0,
      toxicBurgerStage: 'none',
      toxicBurgerTimer: 0,
      vomitTick: 0,
      toxicColaTimer: 0,
      colaCount: 0,
      waterCount: 0,
      colaSick: false,
      suspiciousStage: 'none',
      suspiciousTimer: 0,
      suspiciousCoughTick: 0,
      energyDrinkActive: false,
      energyDrinkTimer: 0,
      heartbeatTick: 0,
      bleedingTimer: 0,
      bleedTick: 0,
      bloodLevel: 0,
      hasFlu: false,
      fluTimer: 0,
      fluCoughTimer: 2 + Math.random() * 2.5,
      fluVomitTimer: 6 + Math.random() * 5,
      fluSymptomTimer: 3 + Math.random() * 3.5,
      tasedTimer: 0,
      taserArrhythmiaTimer: 0,
      tasedByPoliceId: null,
      taserBeamTimer: 0,
      taserTargetId: null,
      taserFired: false,
      assignedCarId: null,
      escortTargetCarId: null,
      paramedicFruit,
      cashierFruit,
      doctorFruit,
      policeFruit,
      guardFruit,
      cadetFruit,
      wardenFruit,
      janitorFruit,
      builderFruit,
      janitorState: 'idle',
      janitorTimer: 0,
      fallScreamCooldown: 0,
      toiletCooldown: 0,
      sputumCooldown: 0,
      isPrisoner: opts?.isPrisoner ?? false,
      assignedCellId: opts?.assignedCellId ?? null,
      policeEscortSuspectId: null,
      escortedByPoliceId: null,
      doctorTreatCooldown: 0,
      doctorTargetId: null,
      doctorStage: 'idle',
      doctorTreatTimer: 0,
      doctorTool: null,
      medicTargetId: null,
      medicStage: 'none',
      medicTreatTimer: 0,
      onStretcher: false,
      stretcherCarrierId: null,
      weapon,
      weaponCooldown: 0,
      livestreaming: false,
      livestreamTimer: 0,
      liveViewers: 0,
      isTrendingStream: false,
      isFruitBeast: false,
      cameraRigX: null,
      cameraRigY: null,
      stretcherVideoWatching: false,
      browsingPhone,
      phoneTimer: browsingPhone ? 5 + Math.random() * 7 : 3 + Math.random() * 6,
      shockedTimer: 0,
      backingAwayTimer: 0,
      backingAwayFromX: x,
      aiWalkTimer: 1 + Math.random() * 2,
      aiMoveDir: 0,
      aiChatTimer: 2 + Math.random() * 5,
      targetCharId: null,
      hostileToId: null,
      policeTargetId: null,
      walkCycle: 0,
      blinkTimer: 0,
      blinkCooldown: 1.0 + Math.random() * 4.0,
      hasConjunctivitis:
        !opts?.livestreamer &&
        kind !== 'police' &&
        kind !== 'paramedic' &&
        kind !== 'doctor' &&
        kind !== 'guard' &&
        kind !== 'warden' &&
        kind !== 'cadet' &&
        kind !== 'janitor' &&
        kind !== 'builder' &&
        this.getActiveConjunctivitisCount() < 2 &&
        Math.random() < 0.5,
      fluOnsetTimer: 0,
      eyeBurnTimer: 0,
      speech: null,
      pickedUpByAmbulance: false,
      removed: false,
      inToilet: false,
      armDestroyed: false,
      legLDestroyed: false,
      legRDestroyed: false,
      torsoDestroyed: false,
      bonkedTimer: 0,
      lowHpHelpCooldown: 0,
      yapiliReactCooldown: 2 + Math.random() * 4,
      acidDissolve: 0,
      dissolvePart: null,
      acidActive: false,
      causeOfDeath: '',
      damagedParts: [],
      infectionHistory: [],
      poisonRealizationTimer: 0,
      poisonRealized: false,
      inAgony: false,
      agonyTimer: 0,
      agonyCryTick: 0,
      rescueTargetId: null,
      rescueTreatTimer: 0,
      anesthesiaTimer: 0,
      chokingFoodTimer: 0,
      inWater: false,
      piranhaBiteCooldown: 0,
      knifeAggroTimer: weapon === 'knife' ? 4 + Math.random() * 4 : 0,
      frozenEmotion: undefined,
      bedPose: 'none',
      bedId: null,
      sittingChairX: opts?.sittingChairX ?? null,
      isSitting: false,
      holdingFlower: opts?.holdingFlower ?? false,
      receivedFlower: false,
      flowerTargetId: opts?.flowerTargetId ?? null,
      flowerGiveProgress: 0,
      cryTimer: opts?.cryTimer ?? 0,
      sadChatTimer: 1.5 + Math.random() * 2.0,
      knifeStabCooldown: 0,
      heimlichTargetId: null,
      heimlichTimer: 0,
      heimlichCooldown: 0,
      poisonPillTimer: 0,
      poisonPillCoughTick: 0,
      poisonPillVomitTick: 0,
      dehydration: 0,
      vomitColors,
      stomachDamaged: false,
      stomachVomitTick: 0,
      lungsDamaged: false,
      lungCoughTick: 0,
      tombstoneSpawned: false,
      corpseDecayTimer: 0,
      wantedLevel: 0,
      surrenderTimer: 0,
      surrendered: false,
      isSwat: opts?.isSwat ?? false,
      swatKickCooldown: 0,
      hasPompomHat: false,
      hasTShirt: false,
      hasPants: false,
      hasHelmet: weapon === 'shotgun' && !opts?.isSwat,
      hasMilitaryVest: weapon === 'shotgun' && !opts?.isSwat,
      pinned: false,
      stabWoundPart: 'none',
      holdingWound: false,
      painTrembleTimer: 0,
      painCryCooldown: 0,
      painDamageTick: 0,
      gunAimTargetId: null,
      gunAimTimer: 0,
      gunAimCooldown: 0,
      handsUpTimer: 0,
      lungSuffocateTimer: 0,
      noPurpleHypoxia: false,
      footStabbed: false,
      footSitX: undefined,
      carriedByCharId: null,
      helpingTargetId: null,
      helperStage: 'none',
      helperDecidedForId: null,
      isVillain:
        (weapon === 'shotgun' || weapon === 'knife') &&
        kind !== 'police' &&
        kind !== 'guard' &&
        kind !== 'warden' &&
        !opts?.isSwat,
      rampageTimer:
        weapon === 'shotgun' &&
        kind !== 'police' &&
        kind !== 'guard' &&
        kind !== 'warden' &&
        !opts?.isSwat
          ? 5.0
          : 0,
      spawnImmunityTimer: 2.5,
      isHiding: false,
      hidingBushId: null,
      aimingTaser: false,
      askedCharIds: [],
      askCooldown: 0,
      searchTimer: 0,
      searchTargetX: null,
      knownSuspectBushId: null,
      footShotDelayTimer: 0,
      streamerScoldCooldown: 0,
      livestreamTargetId: null,
      neutralFaceTimer: 0,
      neutralLeaveTimer: 0,
      neutralLeaveFromX: x,
      stamina: 100,
      exhaustedTimer: 0,
      manualMoveDir: 0,
      manualRunning: false,
      danceType: 0,
      danceTimer: 0,
      danceNoteTick: 0,
      gestureType: 'none',
      gestureTimer: 0,
      wantedMasked: false,
      disguiseType: 'none',
      hideBehindCharId: null,
      unmaskedCooldown: 0,
      fleeingUnmaskedTimer: 0,
      forceTaserTimer: 0,
      builderDeployCooldown: 0,
      spikeHitCooldown: 0,
    };

    this.characters.push(char);
    if (opts?.livestreamer) {
      this.startLivestream(char, null, 15, true);
    }
    if (char.hasConjunctivitis) {
      char.infectionHistory.push({
        sourceName: this.tr('Başlangıçtan beri', 'Since spawn'),
        timeAgo: this.tr('Başlangıçtan beri', 'Since spawn'),
        desc: this.tr('Kokonjivit ile başladı — bulanık görme, bulaşıcı değil', 'Started with conjunctivitis — blurry vision, non-contagious'),
      });
    }
    return char;
  }

  private spawnTombstone(c: Character) {
    const fy = this.getFloorYAt(c.x, c.y);
    const lastWords = c.speech?.text ?? c.causeOfDeath ?? `${c.name} (RIP)`;
    this.tombstones.push({
      id: this.nextId++,
      x: c.x,
      y: fy,
      name: c.name,
      fruitKind: this.getVisualFruit(c),
      causeOfDeath: c.causeOfDeath,
      lastWords,
      diedAt: this.time,
      spawnAnimTimer: 0.75,
    });
    this.spawnBurst(c.x, fy - 10, '#64748b', 14, 140);
    soundEngine.playThud(0.7);
    c.removed = true;
  }

  public spawnItem(
    category: 'food' | 'drink' | 'weapon' | 'prop' | 'gear' | 'medical',
    kind: FoodKind | DrinkKind | WeaponKind | PropKind | GearKind | MedicalKind,
    x: number,
    y: number
  ): WorldItem {
    const propDims: Record<PropKind, { w: number; h: number }> = {
      crate: { w: 56, h: 56 },
      game_console: { w: 44, h: 22 },
      television: { w: 64, h: 48 },
      table: { w: 96, h: 42 },
      chair: { w: 36, h: 44 },
      brick_wall: { w: 48, h: 96 },
      wood_wall: { w: 48, h: 96 },
      lamp: { w: 28, h: 68 },
      concrete_block: { w: 112, h: 24 },
      bomb: { w: 30, h: 32 },
      turret: { w: 42, h: 42 },
      spike_trap: { w: 48, h: 16 },
    };

    const dims =
      category === 'prop'
        ? propDims[kind as PropKind]
        : category === 'gear'
          ? kind === 'banana_peel'
            ? { w: 30, h: 16 }
            : { w: 34, h: 32 }
          : category === 'medical'
            ? kind === 'eye_drops'
              ? { w: 16, h: 22 }
              : kind === 'flu_syrup'
                ? { w: 18, h: 24 }
                : { w: 26, h: 32 }
            : category === 'weapon'
              ? kind === 'molotov'
                ? { w: 22, h: 32 }
                : kind === 'fire_extinguisher'
                  ? { w: 30, h: 42 }
                  : kind === 'pan'
                    ? { w: 42, h: 18 }
                    : kind === 'rpg'
                      ? { w: 62, h: 24 }
                      : { w: kind === 'rifle_ak' || kind === 'shotgun' ? 54 : 38, h: 24 }
              : category === 'drink'
                ? { w: 22, h: 32 }
                : kind === 'chips'
                  ? { w: 24, h: 30 }
                  : kind === 'kfc_bucket'
                    ? { w: 34, h: 38 }
                  : kind === 'fried_chicken'
                      ? { w: 32, h: 18 }
                      : kind === 'ramen'
                        ? { w: 32, h: 24 }
                        : kind === 'poison_pill'
                          ? { w: 22, h: 14 }
                          : { w: 32, h: 26 };

    const propHp =
      category === 'prop'
        ? kind === 'brick_wall' || kind === 'concrete_block'
          ? 260
          : kind === 'wood_wall' || kind === 'turret'
            ? 180
            : kind === 'spike_trap'
              ? 140
              : kind === 'crate' || kind === 'table'
                ? 110
                : 80
        : 999;

    const chipColors = ['#ef4444', '#f97316', '#0284c7', '#65a30d', '#9333ea'];
    const item: WorldItem = {
      id: this.nextId++,
      category,
      kind,
      x,
      y,
      vx: (Math.random() - 0.5) * 40,
      vy: -60,
      width: dims.w,
      height: dims.h,
      angle: 0,
      angVel: (Math.random() - 0.5) * 2,
      onGround: false,
      hp: propHp,
      consumed: false,
      restingOnShelf: false,
      powered:
        kind === 'game_console' || kind === 'television' || kind === 'lamp' ? true : undefined,
      pinned: false,
      turretAngle: kind === 'turret' ? 0 : undefined,
      turretCooldown: kind === 'turret' ? 0.35 : undefined,
      turretTargetId: kind === 'turret' ? null : undefined,
      packColor:
        kind === 'chips' ? chipColors[Math.floor(Math.random() * chipColors.length)] : undefined,
    };
    this.items.push(item);
    return item;
  }

  public say(
    char: Character,
    text: string,
    tone: 'normal' | 'alert' | 'panic' | 'live' | 'police' | 'happy' = 'normal',
    duration = 3.2
  ) {
    // Strictly zero speech bubbles while anesthetized
    if (char.anesthesiaTimer > 0) return;
    if (!char.alive && tone !== 'panic') return;
    char.speech = { text, timer: duration, maxTimer: duration, tone };
    soundEngine.playSpeechBeeps(this.getVisualFruit(char), text.length, char.id, tone);
  }

  public feedCharacter(
    char: Character,
    category: 'food' | 'drink' | 'weapon' | 'gear' | 'medical',
    kind: FoodKind | DrinkKind | WeaponKind | GearKind | MedicalKind
  ) {
    if (!char.alive && category !== 'medical') return;

    if (category === 'medical') {
      const mk = kind as MedicalKind;
      if (mk === 'acid_syringe') {
        soundEngine.playSyringe();
        char.acidActive = true;
        char.acidDissolve = Math.min(1, Math.max(0.28, char.acidDissolve + 0.35));
        char.dissolvePart = 'torso';
        char.stomachDamaged = true;
        char.bleedingTimer = Math.max(char.bleedingTimer, 6.0);
        if (!char.causeOfDeath) {
          char.causeOfDeath = this.tr('Asit Şırıngası Enjeksiyonu', 'Acid Syringe Injection');
        }
        char.damagedParts.push({
          part: 'Torso / Deri',
          desc: this.tr('Asit enjeksiyonu ile doku eridi', 'Tissue dissolved by acid injection'),
        });
        char.infectionHistory.push({
          sourceName: this.tr('Asit Şırıngası', 'Acid Syringe'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr(
            'Karaktere asit şırıngası batırıldı ve doku erozyonu oluştu',
            'Character was injected with acid syringe, causing tissue erosion'
          ),
        });
        if (char.alive) {
          this.applyHeavyDamage(
            char,
            42,
            10,
            this.tr('Asit Şırıngası', 'Acid Syringe'),
            'Torso / Deri',
            this.tr('Asit ile deri ve doku eridi', 'Skin and tissue dissolved by acid')
          );
          if (char.alive) {
            char.emotion = 'shocked';
            this.say(
              char,
              this.tr('AAAH DERİM ERİYOR! BU NE ACI!', 'AAAH MY SKIN IS MELTING! THE PAIN!'),
              'panic',
              3.8
            );
          }
        }
        this.spawnBurst(char.ragdoll.torsoTop.x, char.ragdoll.torsoTop.y, '#84cc16', 16, 150);
        this.logEvent(
          this.tr(
            `${char.name} asit şırıngasıyla vuruldu, derisi yavaşça eriyor!`,
            `${char.name} was hit with acid syringe, skin gradually dissolving!`
          ),
          'danger'
        );
        for (const other of this.characters) {
          if (
            other.id !== char.id &&
            other.alive &&
            other.anesthesiaTimer <= 0 &&
            !other.hasConjunctivitis &&
            (other.eyeBurnTimer ?? 0) <= 0 &&
            Math.hypot(other.x - char.x, other.y - char.y) < 240
          ) {
            other.emotion = 'shocked';
            other.shockedTimer = 3.0;
            this.say(
              other,
              this.tr('Derisi eriyor!! Çok korkunç, bakın!', 'Their skin is melting!! So horrifying!'),
              'panic',
              2.8
            );
          }
        }
      } else if (mk === 'flu_syringe') {
        soundEngine.playSyringe();
        if (!char.alive) return;
        if (!char.hasFlu) {
          char.fluOnsetTimer = 2.0;
        }
        char.infectionHistory.push({
          sourceName: this.tr('Grip İğnesi', 'Flu Syringe'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr(
            'Grip virüsü şırıngası enjekte edildi (2 saniye içinde etki eder)',
            'Injected with flu virus syringe (onset within 2 seconds)'
          ),
        });
        this.spawnBurst(char.ragdoll.torsoTop.x, char.ragdoll.torsoTop.y, '#f59e0b', 14, 130);
        this.say(
          char,
          this.tr('Bana grip iğnesi mi yaptın?! İçim ürperdi...', 'Did you just inject me with flu?! Feeling a chill...'),
          'alert',
          2.2
        );
        this.logEvent(
          this.tr(
            `💉 ${char.name} karakterine Grip İğnesi yapıldı — 2 saniye içinde grip olacak!`,
            `💉 ${char.name} was injected with Flu Syringe — onset in 2 seconds!`
          ),
          'danger'
        );
      } else if (mk === 'eye_irritant_syringe') {
        soundEngine.playSyringe();
        if (!char.alive) return;
        char.eyeBurnTimer = 2.6;
        char.policeTargetId = null;
        char.hostileToId = null;
        char.rescueTargetId = null;
        char.cprTargetId = null;
        char.livestreamTargetId = null;
        char.livestreaming = false;
        char.browsingPhone = false;
        char.backingAwayTimer = 0;
        char.neutralLeaveTimer = 0;
        if (char.isSwat) char.weapon = null;
        char.infectionHistory.push({
          sourceName: this.tr('Göz Yakıcı İğne', 'Eye Irritant Syringe'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr(
            'Göz yakıcı madde enjekte edildi — şiddetli göz yanması sonrası bulaşıcı olmayan kokonjivit',
            'Eye irritant administered — severe eye burning leading to non-contagious conjunctivitis'
          ),
        });
        this.spawnBurst(char.ragdoll.head.x, char.ragdoll.head.y, '#fb7185', 14, 130);
        this.say(
          char,
          this.tr('AAAH!! GÖZLERİM YANIYOR! HİÇBİR ŞEY GÖREMİYORUM!!', "AAAH!! MY EYES ARE BURNING! I CAN'T SEE!!"),
          'panic',
          2.8
        );
        this.logEvent(
          this.tr(
            `👁️ ${char.name} göz yakıcı iğneye maruz kaldı ve gözlerini tutuyor!`,
            `👁️ ${char.name} was hit with Eye Irritant Syringe and is holding their eyes!`
          ),
          'danger'
        );
      } else if (mk === 'heal_syringe') {
        soundEngine.playSyringe();
        soundEngine.playHealWater();
        char.acidActive = false;
        char.acidDissolve = 0;
        char.dissolvePart = null;
        char.hp = char.maxHp;
        char.blood = 100;
        char.bloodCounter = 0;
        char.bloodLevel = 0;
        char.cardiacArrest = false;
        char.cprDecidedBy = [];
        char.heartRate = 76;
        char.consciousness = 100;
        char.bleedingTimer = 0;
        char.hasFlu = false;
        char.fluOnsetTimer = 0;
        char.hasConjunctivitis = false;
        char.eyeBurnTimer = 0;
        char.inAgony = false;
        char.agonyTimer = 0;
        char.collapsed = false;
        char.anesthesiaTimer = 0;
        char.chokingFoodTimer = 0;
        char.poisonPillTimer = 0;
        char.dehydration = 0;
        char.stomachDamaged = false;
        char.stomachVomitTick = 0;
        char.lungsDamaged = false;
        char.lungCoughTick = 0;
        char.lungSuffocateTimer = 0;
        char.noPurpleHypoxia = false;
        char.footStabbed = false;
        char.footSitX = undefined;
        char.carriedByCharId = null;
        char.stabWoundPart = 'none';
        char.holdingWound = false;
        char.painTrembleTimer = 0;
        char.painCryCooldown = 0;
        char.airway = 100;
        char.armDestroyed = false;
        char.burningTimer = 0;
        char.burnCharLevel = 0;
        this.fires = this.fires.filter((f) => f.charId !== char.id);
        char.damagedParts = [];
        if (char.alive) {
          char.emotion = 'happy';
          this.say(
            char,
            this.tr('Oh be, deri ve vücudum tamamen geri geldi! İyileştim!', 'Ah, my skin and body restored! Fully healed!'),
            'happy',
            3.2
          );
        }
        this.spawnBurst(char.ragdoll.torsoTop.x, char.ragdoll.torsoTop.y, '#38bdf8', 18, 145);
        this.logEvent(
          this.tr(`${char.name} iyileştirme şırıngasıyla eski haline döndü!`, `${char.name} was restored by healing syringe!`),
          'good'
        );
      } else if (mk === 'eye_drops') {
        soundEngine.playHealWater();
        char.hasConjunctivitis = false;
        char.eyeBurnTimer = 0;
        char.infectionHistory.push({
          sourceName: this.tr('Göz Damlası', 'Eye Drops'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr('Göz damlası uygulandı ve kokonjivit iyileştirildi', 'Eye drops applied and conjunctivitis cured'),
        });
        if (char.alive) {
          char.emotion = 'happy';
          this.say(
            char,
            this.tr('Biraz rahatladım..', 'I feel a bit relieved..'),
            'happy',
            2.6
          );
        }
        this.spawnBurst(char.ragdoll.head.x, char.ragdoll.head.y, '#38bdf8', 14, 120);
        this.logEvent(
          this.tr(`👁️ ${char.name} karakterine göz damlası uygulandı, biraz rahatladı!`, `👁️ ${char.name} was given eye drops and feels a bit relieved!`),
          'good'
        );
      } else if (mk === 'flu_syrup') {
        soundEngine.playHealWater();
        char.hasFlu = false;
        char.fluOnsetTimer = 0;
        char.infectionHistory.push({
          sourceName: this.tr('Grip Şurubu', 'Flu Syrup'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr('Grip şurubu uygulandı ve grip/öksürük iyileştirildi', 'Flu syrup applied and flu/cough cured'),
        });
        if (char.alive) {
          char.emotion = 'happy';
          this.say(
            char,
            this.tr('(Öhö) öksürmem biraz azaldı iyileşiyorum!', '(Ahem) my cough eased a bit, I\'m healing!'),
            'happy',
            2.8
          );
        }
        this.spawnBurst(char.ragdoll.torsoTop.x, char.ragdoll.torsoTop.y, '#34d399', 14, 120);
        this.logEvent(
          this.tr(`💊 ${char.name} karakterine grip şurubu verildi, öksürüğü azaldı ve iyileşiyor!`, `💊 ${char.name} was given flu syrup, cough eased and is healing!`),
          'good'
        );
      } else if (mk === 'poison_syringe') {
        soundEngine.playSyringe();
        if (!char.alive) return;
        // Preserve exact mouth expression upon sudden poison death!
        char.frozenEmotion = char.emotion;
        char.hp = 0;
        char.alive = false;
        char.inAgony = false;
        char.collapsed = true;
        char.anesthesiaTimer = 0;
        char.emotion = 'dead';
        char.speech = null;
        char.causeOfDeath = this.tr('Zehir Şırıngası (Ani Ölüm)', 'Poison Syringe (Instant Death)');
        char.damagedParts.push({
          part: this.tr('Kalp / Sinir Sistemi', 'Heart / Nervous System'),
          desc: this.tr('Zehir enjeksiyonu ile ani kalp durması', 'Sudden cardiac arrest from poison injection'),
        });
        char.infectionHistory.push({
          sourceName: this.tr('Ölüm İğnesi (Zehir)', 'Poison Needle'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr('Zehir şırıngasıyla ani ölüm', 'Sudden death via poison needle injection'),
        });
        char.poisonRealizationTimer = 0;
        char.poisonRealized = false;
        soundEngine.playFlatline();
        this.spawnBurst(char.ragdoll.head.x, char.ragdoll.head.y, '#e11d48', 12, 110);
        this.logEvent(
          this.tr(`${char.name} zehir iğnesiyle donup yere yığıldı!`, `${char.name} froze and collapsed from the poison needle!`),
          'danger'
        );
        for (const other of this.characters) {
          if (
            other.id !== char.id &&
            other.alive &&
            other.anesthesiaTimer <= 0 &&
            !other.hasConjunctivitis &&
            (other.eyeBurnTimer ?? 0) <= 0 &&
            Math.hypot(other.x - char.x, other.y - char.y) < 240
          ) {
            other.emotion = 'shocked';
            other.shockedTimer = 2.4;
            this.say(
              other,
              this.tr('Deli misin niye yerde uzanıyorsun?', 'Are you crazy, why are you lying on the floor?'),
              'alert',
              2.8
            );
          }
        }
      } else if (mk === 'anesthesia_syringe') {
        soundEngine.playSyringe();
        soundEngine.playAnesthesia();
        if (!char.alive) return;
        // Knock out for 10 full seconds with STRICTLY ZERO speech bubbles!
        char.anesthesiaTimer = 10.0;
        char.speech = null;
        char.collapsed = true;
        char.inAgony = false;
        char.browsingPhone = false;
        char.livestreaming = false;
        char.hostileToId = null;
        char.infectionHistory.push({
          sourceName: this.tr('Anestezi İğnesi', 'Anesthesia Syringe'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr('10 saniyelik derin anestezi uygulandı', 'Administered 10-second deep anesthesia'),
        });
        this.spawnBurst(char.ragdoll.head.x, char.ragdoll.head.y, '#a855f7', 14, 120);
        this.logEvent(
          this.tr(
            `${char.name} anestezi iğnesiyle 10 saniyeliğine bayıltıldı!`,
            `${char.name} was knocked unconscious for 10 seconds with anesthesia!`
          ),
          'medical'
        );
        for (const other of this.characters) {
          if (
            other.id !== char.id &&
            other.alive &&
            other.anesthesiaTimer <= 0 &&
            Math.hypot(other.x - char.x, other.y - char.y) < 200
          ) {
            this.say(
              other,
              this.tr('Anestezi vuruldu, derin uykuya daldı!', 'Hit with anesthesia, knocked out cold!'),
              'alert',
              2.6
            );
            break;
          }
        }
      } else if (mk === 'medkit') {
        if (!char.alive) return;
        soundEngine.playHealWater();
        char.hp = Math.min(char.maxHp, char.hp + 70);
        char.blood = Math.min(100, char.blood + 55);
        char.bloodCounter = Math.max(0, char.bloodCounter - 18);
        char.cardiacArrest = false;
        char.cprDecidedBy = [];
        char.heartRate = 80;
        char.bleedingTimer = 0;
        char.bloodLevel = Math.max(0, char.bloodLevel - 0.6);
        char.inAgony = false;
        char.agonyTimer = 0;
        char.collapsed = false;
        char.chokingFoodTimer = 0;
        char.poisonPillTimer = 0;
        char.dehydration = 0;
        char.stomachDamaged = false;
        char.stomachVomitTick = 0;
        char.lungsDamaged = false;
        char.lungCoughTick = 0;
        char.lungSuffocateTimer = 0;
        char.noPurpleHypoxia = false;
        char.footStabbed = false;
        char.footSitX = undefined;
        char.carriedByCharId = null;
        char.stabWoundPart = 'none';
        char.holdingWound = false;
        char.painTrembleTimer = 0;
        char.painCryCooldown = 0;
        char.airway = 100;
        char.toxicBurgerStage = 'none';
        char.toxicBurgerTimer = 0;
        char.hasFlu = false;
        char.fluOnsetTimer = 0;
        char.hasConjunctivitis = false;
        char.eyeBurnTimer = 0;
        char.temperature = 36.6;
        char.burningTimer = 0;
        char.burnCharLevel = 0;
        if (char.hp > 46) {
          char.wantedMasked = false;
          char.disguiseType = 'none';
          char.hideBehindCharId = null;
        }
        this.fires = this.fires.filter((f) => f.charId !== char.id);
        char.emotion = 'happy';
        this.spawnBurst(char.x, char.y - 8, '#4ade80', 18, 145);
        this.say(
          char,
          this.tr('İlk yardım çantası hayatımı kurtardı! Çok teşekkürler!', 'The First Aid Kit saved me! Thank you so much!'),
          'happy',
          3.2
        );
        this.logEvent(
          this.tr(`${char.name} ilk yardım çantası ile tedavi edildi ve ayağa kalktı!`, `${char.name} was treated with a First Aid Kit and recovered!`),
          'good'
        );
      }
      return;
    }

    if (category === 'gear') {
      if (kind === 'flower') {
        char.holdingFlower = true;
        char.flowerGiveProgress = 0;
        char.isSitting = false;
        char.cryTimer = Math.max(char.cryTimer ?? 0, 8.0);
        char.sadChatTimer = 0.8;
        if (this.mapId === 'hospital' && char.flowerTargetId == null) {
          const roomPatient = this.characters.find(
            (p) =>
              p.id !== char.id &&
              !p.removed &&
              p.alive &&
              !p.holdingFlower &&
              (p.bedPose === 'patient_bed' || p.bedId === 'room1' || p.bedId === 'room2') &&
              Math.abs(p.y - char.y) < 110
          );
          if (roomPatient) char.flowerTargetId = roomPatient.id;
        }
        soundEngine.playEat();
        this.spawnBurst(char.x, char.y - 10, '#fb7185', 10, 120);
        this.say(
          char,
          this.tr('Bu çiçekleri hasta arkadaşıma vereceğim...', 'I will give these flowers to my sick friend...'),
          'alert',
          2.8
        );
        return;
      }
      if (kind === 'pompom_hat') {
        char.hasPompomHat = true;
        char.temperature = Math.max(char.temperature, Math.min(36.4, char.temperature + 1.1));
        soundEngine.playEat();
        this.spawnBurst(char.ragdoll.head.x, char.ragdoll.head.y - 10, '#ef4444', 10, 120);
        this.say(
          char,
          this.tr('Ponponlu bere başımı biraz ısıttı!', 'This pompom beanie keeps my head a bit warmer!'),
          'happy',
          2.6
        );
        this.logEvent(
          this.tr(`${char.name} ponponlu bere taktı!`, `${char.name} put on a pompom beanie!`),
          'good'
        );
        return;
      }
      if (kind === 'tshirt') {
        const teeColors = ['#38bdf8', '#f43f5e', '#a855f7', '#10b981', '#eab308'];
        char.hasTShirt = true;
        char.tshirtColor = teeColors[Math.floor(Math.random() * teeColors.length)];
        soundEngine.playEat();
        this.spawnBurst(char.ragdoll.torsoTop.x, char.ragdoll.torsoTop.y, char.tshirtColor, 10, 120);
        this.say(
          char,
          this.tr('Yeni renkli tişörtüm çok rahat!', 'My new t-shirt is super comfy!'),
          'happy',
          2.6
        );
        this.logEvent(
          this.tr(`${char.name} renkli tişört giydi!`, `${char.name} put on a casual t-shirt!`),
          'good'
        );
        return;
      }
      if (kind === 'pants') {
        const pantColors = ['#1e3a8a', '#334155', '#3f6212', '#4c1d95'];
        char.hasPants = true;
        char.pantsColor = pantColors[Math.floor(Math.random() * pantColors.length)];
        soundEngine.playEat();
        this.spawnBurst(char.ragdoll.hip.x, char.ragdoll.hip.y + 12, char.pantsColor, 10, 120);
        this.say(
          char,
          this.tr('Yeni pantolonum tam oturdu!', 'These new pants fit great!'),
          'happy',
          2.6
        );
        this.logEvent(
          this.tr(`${char.name} kot pantolon giydi!`, `${char.name} put on jeans!`),
          'good'
        );
        return;
      }
      if (kind === 'banana_peel') {
        char.collapsed = true;
        char.emotion = 'shocked';
        char.slipTimer = 2.0;
        this.applyNodeImpulse(char.ragdoll.footL, char.facing * 8, -4.5);
        this.applyNodeImpulse(char.ragdoll.footR, char.facing * 8, -4.5);
        this.applyNodeImpulse(char.ragdoll.head, -char.facing * 5, 2.0);
        this.spawnBurst(char.x, char.y - 4, '#facc15', 12, 120);
        soundEngine.playThud(0.7);
        this.say(char, this.tr('Ah! Kim bunu buraya bıraktı?!', 'Ouch! Who left this here?!'), 'panic', 2.8);
        const bystander = this.characters.find(
          (o) => o.id !== char.id && o.alive && !o.removed && Math.hypot(o.x - char.x, o.y - char.y) < 200
        );
        if (bystander) {
          this.say(bystander, 'ahahah şuna bak nasılda kaydı 🤣', 'happy', 2.8);
        }
        return;
      }
      char.hasJacket = true;
      char.temperature = Math.max(char.temperature, Math.min(36.6, char.temperature + 2.6));
      if (char.collapsed && char.toxicBurgerStage === 'none' && char.blood >= 45 && char.hp >= 35) {
        char.collapsed = false;
      }
      char.emotion = 'happy';
      soundEngine.playEat();
      this.spawnBurst(char.x, char.y - 10, '#fb923c', 12, 130);
      this.say(
        char,
        this.tr('Sıcak ceket harika! Artık donmam!', 'Warm jacket is awesome! I will not freeze now!'),
        'happy',
        2.8
      );
      this.logEvent(
        this.tr(`${char.name} sıcak kış ceketi giydi!`, `${char.name} put on a warm winter jacket!`),
        'good'
      );
      return;
    }

    if (category === 'weapon') {
      char.weapon = kind as WeaponKind;
      if (
        (kind === 'shotgun' || kind === 'knife') &&
        char.kind !== 'police' &&
        char.kind !== 'guard' &&
        char.kind !== 'warden' &&
        !char.isSwat
      ) {
        char.isVillain = true;
      }
      if (
        kind === 'shotgun' &&
        char.kind !== 'police' &&
        char.kind !== 'guard' &&
        char.kind !== 'warden' &&
        !char.isSwat
      ) {
        char.rampageTimer = 5.0;
        this.say(
          char,
          this.tr('5 saniye sonra burada isyan başlıyor...', 'In 5 seconds an uprising begins...'),
          'alert',
          2.6
        );
      } else {
        this.say(char, `${WEAPON_STATS[kind as WeaponKind].label} aldım!`, 'alert', 2.4);
      }
      soundEngine.playThud(0.4);
      return;
    }

    if (category === 'food') {
      const fk = kind as FoodKind;
      soundEngine.playEat(fk);
      if (fk === 'toxic_burger') {
        char.toxicBurgerStage = 'tasting';
        char.toxicBurgerTimer = 0;
        char.waterCount = 0;
        char.emotion = 'shocked';
        this.say(char, 'Bunun tadı garip...', 'alert', 2.2);
        this.logEvent(`${char.name} zehirli burger yedi!`, 'danger');
      } else if (fk === 'chips') {
        char.hp = Math.min(char.maxHp, char.hp + 18);
        char.emotion = 'happy';
        this.say(
          char,
          this.tr('Çıtır çıtır cips harika!', 'Crunchy chips, so tasty!'),
          'happy',
          2.6
        );
      } else if (fk === 'kfc_bucket' || fk === 'fried_chicken') {
        if (Math.random() < 0.10) {
          char.chokingFoodTimer = 0.01;
          char.emotion = 'choking';
          soundEngine.playCough();
          this.say(
            char,
            this.tr(
              'ÖHHÖ!! Kızarmış tavuk boğazımda kaldı! Nefes alamıyorum!!',
              'ACK!! Fried chicken is stuck in my throat! Can\'t breathe!!'
            ),
            'panic',
            3.2
          );
          this.logEvent(
            this.tr(
              `${char.name} kızarmış tavuk yerken %10 şansla boğazına kaçtı!`,
              `${char.name} got fried chicken stuck in their throat (10% chance)!`
            ),
            'danger'
          );
        } else {
          char.hp = Math.min(char.maxHp, char.hp + 28);
          char.emotion = 'happy';
          this.say(
            char,
            this.tr('Çıtır çıtır kızarmış tavuk nefis!', 'Crispy fried chicken is delicious!'),
            'happy',
            2.6
          );
        }
      } else if (fk === 'poison_pill') {
        char.poisonPillTimer = 0.01;
        char.poisonPillCoughTick = 0;
        char.poisonPillVomitTick = 0;
        char.dehydration = Math.max(char.dehydration ?? 0, 12);
        char.waterCount = 0;
        char.emotion = 'choking';
        soundEngine.playCough();
        this.spawnBurst(char.ragdoll.head.x, char.ragdoll.head.y + 8, '#f97316', 10, 110);
        this.say(
          char,
          this.tr(
            'AAAH! Zehir hapı! Boğazım alev gibi yanıyor!!',
            'AAAH! Poison pill! My throat is burning like fire!!'
          ),
          'panic',
          3.2
        );
        char.infectionHistory.push({
          sourceName: this.tr('Zehir Hapı', 'Poison Pill'),
          timeAgo: this.tr('Az önce', 'Just now'),
          desc: this.tr(
            'Doğrudan zehir hapı yuttu — boğaz yanması, şiddetli öksürük ve aşırı kusma',
            'Swallowed direct poison pill — throat burn, coughing and severe vomiting'
          ),
        });
        this.logEvent(
          this.tr(`${char.name} zehir hapı yuttu! Boğazı yanıyor!`, `${char.name} swallowed a poison pill! Throat is burning!`),
          'danger'
        );
      } else if (fk === 'ramen') {
        char.hp = Math.min(char.maxHp, char.hp + 34);
        char.temperature = Math.min(37.0, Math.max(char.temperature, 36.4));
        if ((char.dehydration ?? 0) > 0) char.dehydration = Math.max(0, (char.dehydration ?? 0) - 20);
        char.emotion = 'happy';
        this.spawnBurst(char.ragdoll.head.x, char.ragdoll.head.y - 6, '#fde047', 10, 105);
        this.say(
          char,
          this.tr('Mmm sıcacık ramen nefis! İçim ısındı!', 'Mmm steaming hot ramen is delicious!'),
          'happy',
          2.8
        );
      } else {
        char.hp = Math.min(char.maxHp, char.hp + 25);
        char.emotion = 'happy';
        const lines = ['Mmm çok lezzetli!', 'Harika bir tat!', 'Taze ve nefis!'];
        this.say(char, lines[Math.floor(Math.random() * lines.length)], 'happy', 2.6);
      }
      return;
    }

    if (category === 'drink') {
      const dk = kind as DrinkKind;
      soundEngine.playDrink(dk);
      if (dk === 'cola') {
        char.colaCount += 1;
        char.waterCount = 0;
        if (char.colaCount >= 6) {
          char.colaSick = true;
          char.vomitTick = 0;
          char.emotion = 'sick';
          soundEngine.playVomit();
          this.spawnVomit(char, char.ragdoll.head.x, char.ragdoll.head.y + 4, char.facing);
          this.say(
            char,
            this.tr('ÖĞĞHH! Çok fazla kola içtim, midem bozuldu!', 'UGH! Too much cola, my stomach is upset!'),
            'panic',
            3.4
          );
          this.logEvent(
            this.tr(`${char.name} 6 kola içip midesini bozdu ve kusuyor!`, `${char.name} drank 6 colas and is vomiting!`),
            'danger'
          );
        } else if (char.colaCount >= 4) {
          char.emotion = 'shocked';
          this.say(
            char,
            this.tr(`Midem biraz bulanıyor gibi... (${char.colaCount}/6)`, `My stomach feels uneasy... (${char.colaCount}/6)`),
            'alert',
            2.4
          );
        } else {
          char.hp = Math.min(char.maxHp, char.hp + 6);
          char.emotion = 'happy';
          this.say(
            char,
            this.tr(`Buz gibi kola! (${char.colaCount}/6)`, `Ice-cold cola! (${char.colaCount}/6)`),
            'happy',
            2.4
          );
        }
      } else if (dk === 'suspicious_drink') {
        char.suspiciousStage = 'tasting';
        char.suspiciousTimer = 0;
        char.suspiciousCoughTick = 0;
        char.waterCount = 0;
        char.emotion = 'shocked';
        this.say(
          char,
          this.tr('Suyun tadı böyle olmaz, bunun tadı acı!', "Water shouldn't taste like this, it's bitter!"),
          'alert',
          2.8
        );
        this.logEvent(
          this.tr(`${char.name} içinde zehir hapı olan şüpheli içecekten içti!`, `${char.name} drank the suspicious poison-pill drink!`),
          'danger'
        );
      } else if (dk === 'toxic_cola') {
        char.toxicColaTimer = 0.01;
        char.waterCount = 0;
        char.emotion = 'choking';
        this.say(char, 'Bu kola boğazımı yakıyor! Öhhö!', 'panic', 2.0);
        this.logEvent(`${char.name} zehirli kola içti — nefes borusu daralıyor!`, 'danger');
      } else if (dk === 'energy_drink') {
        char.energyDrinkActive = true;
        char.energyDrinkTimer = 0;
        char.heartbeatTick = 0;
        char.waterCount = 0;
        char.emotion = 'hyper';
        this.say(char, 'VUUU!! KALBİM ÇOK HIZLI ATIYOR!', 'alert', 2.5);
        this.logEvent(`${char.name} enerji içeceği içti — nabız fırladı!`, 'danger');
      } else if (dk === 'water') {
        const wasSick =
          char.colaSick ||
          char.colaCount >= 6 ||
          char.toxicBurgerStage !== 'none' ||
          char.toxicColaTimer > 0 ||
          char.suspiciousStage !== 'none' ||
          (char.poisonPillTimer ?? 0) > 0 ||
          char.stomachDamaged ||
          char.lungsDamaged ||
          char.energyDrinkActive ||
          char.bleedingTimer > 0 ||
          char.hasFlu ||
          char.blood < 95 ||
          char.hp < char.maxHp ||
          char.temperature < 35.5 ||
          char.temperature > 37.2;

        if (!wasSick) {
          this.spawnBurst(char.x, char.y - 8, '#38bdf8', 8, 95);
          this.say(char, this.tr('Taptaze su, ferahladım!', 'Fresh water, feels refreshing!'), 'happy', 2.4);
          return;
        }

        char.waterCount += 1;
        char.hp = Math.min(char.maxHp, char.hp + 8);
        char.blood = Math.min(100, char.blood + 6);
        if ((char.dehydration ?? 0) > 0) char.dehydration = Math.max(0, (char.dehydration ?? 0) - 28);
        if (char.toxicColaTimer > 0) char.toxicColaTimer = Math.max(0.01, char.toxicColaTimer - 0.35);
        if (char.suspiciousStage === 'choking') char.suspiciousTimer = Math.max(0, char.suspiciousTimer - 0.18);

        if (char.waterCount >= 6) {
          char.colaSick = false;
          char.colaCount = 0;
          char.waterCount = 0;
          char.toxicBurgerStage = 'none';
          char.toxicBurgerTimer = 0;
          char.toxicColaTimer = 0;
          char.chokingFoodTimer = 0;
          char.poisonPillTimer = 0;
          char.dehydration = 0;
          char.stomachDamaged = false;
          char.stomachVomitTick = 0;
          char.lungsDamaged = false;
          char.lungCoughTick = 0;
          char.lungSuffocateTimer = 0;
          char.noPurpleHypoxia = false;
          char.footStabbed = false;
          char.footSitX = undefined;
          char.carriedByCharId = null;
          char.stabWoundPart = 'none';
          char.holdingWound = false;
          char.painTrembleTimer = 0;
          char.painCryCooldown = 0;
          char.suspiciousStage = 'none';
          char.suspiciousTimer = 0;
          char.energyDrinkActive = false;
          char.energyDrinkTimer = 0;
          char.bleedingTimer = 0;
          char.hasFlu = false;
          char.fluTimer = 0;
          char.fluOnsetTimer = 0;
          char.hasConjunctivitis = false;
          char.eyeBurnTimer = 0;
          char.blood = 100;
          char.bloodCounter = 0;
          char.bloodLevel = 0;
          char.cardiacArrest = false;
          char.cprDecidedBy = [];
          char.consciousness = 100;
          char.temperature = 36.6;
          char.heartRate = 76;
          char.airway = 100;
          char.collapsed = false;
          char.hp = char.maxHp;
          char.emotion = 'happy';

          soundEngine.playHealWater();
          this.spawnBurst(char.x, char.y, '#38bdf8', 22, 190);
          this.say(
            char,
            this.tr('Ohhh! 6 kere su içtim, tamamen iyileştim!', 'Ah! 6 waters healed me completely!'),
            'happy',
            3.4
          );
          this.logEvent(
            this.tr(`${char.name} 6 kere su içerek tamamen iyileşti!`, `${char.name} drank 6 waters and recovered completely!`),
            'good'
          );
        } else {
          this.spawnBurst(char.x, char.y - 8, '#38bdf8', 7, 90);
          this.say(
            char,
            this.tr(`Su iyi geliyor... (${char.waterCount}/6)`, `Water helps... (${char.waterCount}/6)`),
            'normal',
            2.2
          );
        }
      }
    }
  }

  private spawnVomit(char: Character, x: number, y: number, facing: 1 | -1) {
    const bloodPal = FRUIT_BLOOD_COLORS[this.getVisualFruit(char)];
    const [c1, c2] = char.stomachDamaged
      ? [bloodPal.primary, bloodPal.dark]
      : (char.vomitColors ?? ['#84cc16', '#a16207']);
    for (let k = 0; k < 5; k++) {
      this.particles.push({
        x: x + facing * 14,
        y: y + 4,
        vx: facing * (65 + Math.random() * 85),
        vy: -35 + Math.random() * 55,
        size: 5,
        color: Math.random() > 0.35 ? c1 : c2,
        life: 4.5,
        maxLife: 4.5,
        gravity: 700,
        sticky: true,
        puddle: Boolean(char.stomachDamaged),
      });
    }
  }

  public setAutoWeather(enabled: boolean) {
    this.autoWeather = enabled;
    if (enabled && this.weather === 'clear') {
      this.weatherAutoTimer = 10 + Math.random() * 8;
    }
  }

  public setWeather(next: WeatherType, manual = false) {
    this.weather = next;
    soundEngine.setWeatherAmbience(next);

    if (next === 'clear') {
      this.weatherDurationTimer = 0;
      this.weatherAutoTimer = 16 + Math.random() * 14;
      this.weatherDrops = [];
    } else {
      this.weatherDurationTimer = manual ? (next === 'tornado' ? 22 : 26) : 17 + Math.random() * 9;
      if (next === 'wind') {
        this.windDir = Math.random() < 0.5 ? 1 : -1;
      } else if (next === 'tornado') {
        this.tornadoIntensity = 0.02;
        this.tornadoDir = Math.random() < 0.5 ? 1 : -1;
        this.tornadoX = Math.max(
          this.worldMinX + 240,
          Math.min(this.worldMaxX - 240, this.camX + (Math.random() > 0.5 ? -220 : 220))
        );
        this.tornadoFearTimer = 0.85;
        const debrisColors = ['#475569', '#64748b', '#94a3b8', '#78350f', '#cbd5e1'];
        this.tornadoDebris = Array.from({ length: 28 }, (_, i) => ({
          angle: Math.random() * Math.PI * 2,
          heightPct: Math.random(),
          radius: 18 + Math.random() * 95,
          speed: (5 + Math.random() * 7) * (i % 2 === 0 ? 1 : -1),
          size: 4 + Math.floor(Math.random() * 6),
          color: debrisColors[i % debrisColors.length],
        }));
      }
      this.seedWeatherDrops(next);
    }

    // Automatic warm jackets (~50%) when snow hits, or ~25% in rain (only for outdoors!)
    const aliveChars = this.characters.filter((c) => c.alive && !c.removed);
    if (next === 'snow') {
      let granted = 0;
      const unjacketed = aliveChars.filter((c) => !c.hasJacket && !this.isIndoors(c.x, c.y));
      for (let i = 0; i < unjacketed.length; i++) {
        const c = unjacketed[i];
        // Give roughly half of characters warm jackets automatically
        if ((i % 2 === 0 && Math.random() < 0.8) || (granted === 0 && i === unjacketed.length - 1 && unjacketed.length > 1)) {
          c.hasJacket = true;
          granted++;
        }
      }
    } else if (next === 'rain') {
      for (const c of aliveChars) {
        if (!c.hasJacket && !this.isIndoors(c.x, c.y) && Math.random() < 0.25) {
          c.hasJacket = true;
        }
      }
    }

    // Immediate mood & dialogue reflections on weather shift
    if (next === 'tornado') {
      for (const c of aliveChars) {
        if (c.anesthesiaTimer <= 0) {
          c.emotion = 'shocked';
          c.shockedTimer = 6.5;
          c.browsingPhone = false;
        }
      }
      this.triggerTornadoFearChat(true);
    } else {
      let speakers = 0;
      for (const c of aliveChars) {
        if (c.collapsed || c.tasedTimer > 0) continue;
        if (next === 'acid_rain') {
          c.emotion = 'shocked';
          c.shockedTimer = 3.2;
        } else if (next === 'fog') {
          c.emotion = 'neutral';
        } else if (next === 'wind') {
          c.emotion = 'shocked';
          c.shockedTimer = 2.0;
        } else if (next === 'snow') {
          c.emotion = c.hasJacket ? 'happy' : 'neutral';
        } else if (next === 'rain') {
          c.emotion = c.hasJacket ? 'happy' : 'neutral';
        } else if (next === 'clear' && c.toxicBurgerStage === 'none' && c.bleedingTimer <= 0) {
          c.emotion = 'happy';
        }

        if (speakers < 3 && Math.random() < 0.65) {
          const key =
            next === 'snow'
              ? c.hasJacket
                ? 'snow_jacket'
                : 'snow_cold'
              : next;
          const pool = WEATHER_LINES[this.lang][key];
          const tone = next === 'acid_rain' ? 'panic' : next === 'clear' || (next === 'snow' && c.hasJacket) ? 'happy' : 'alert';
          this.say(c, pool[Math.floor(Math.random() * pool.length)], tone, 3.0);
          c.weatherReactCooldown = 6 + Math.random() * 5;
          speakers++;
        }
      }
    }

    const logMsg: Record<WeatherType, { text: string; tone: 'info' | 'danger' | 'medical' | 'police' | 'good' }> = {
      clear: {
        text: this.tr('Hava açıldı! Meydan tekrar güneşli ve ılık.', 'Skies cleared! Fruit Plaza is warm again.'),
        tone: 'good',
      },
      rain: {
        text: this.tr('Normal yağmur başladı — meyveler yavaşça üşüyor.', 'Rain started — fruits are cooling down.'),
        tone: 'police',
      },
      snow: {
        text: this.tr(
          'Kar yağışı başladı! Bazı meyvelere otomatik sıcak ceket verildi.',
          'Snowfall began! Some fruits automatically received warm jackets.'
        ),
        tone: 'police',
      },
      acid_rain: {
        text: this.tr(
          'TEHLİKE: Asit / Lav yağmuru yağıyor! Meyveler hafif hasar alıyor!',
          'DANGER: Acid / Lava rain is falling! Fruits are taking light damage!'
        ),
        tone: 'danger',
      },
      fog: {
        text: this.tr('Yoğun sis çöktü — görüş alanı kısıtlandı!', 'Dense fog rolled in — visibility is restricted!'),
        tone: 'info',
      },
      wind: {
        text: this.tr(
          'Rüzgar çıktı! Karakterler rüzgarın yönüne doğru yavaşça çekiliyor.',
          'Wind picked up! Characters are gently pulled in the wind direction.'
        ),
        tone: 'info',
      },
      tornado: {
        text: this.tr(
          '🌪️ ACİL DURUM: DEV HORTUM BELİRİYOR! Eşyalar parçalanıyor, herkes panikte!',
          '🌪️ EMERGENCY: MASSIVE TORNADO FORMING! Everything is getting shredded and flung!'
        ),
        tone: 'danger',
      },
    };
    const entry = logMsg[next];
    this.logEvent(entry.text, entry.tone);
  }

  private seedWeatherDrops(weather: WeatherType) {
    this.weatherDrops = [];
    if (weather === 'clear' || weather === 'fog') return;
    const count =
      weather === 'snow'
        ? 140
        : weather === 'acid_rain'
          ? 150
          : weather === 'wind'
            ? 95
            : weather === 'tornado'
              ? 85
              : 180;
    const fy = this.floorY();
    for (let i = 0; i < count; i++) {
      this.weatherDrops.push(this.createWeatherDrop(weather, Math.random() * (fy + 300) - 300));
    }
  }

  private createWeatherDrop(weather: WeatherType, initialY = -340) {
    const x = this.worldMinX - 180 + Math.random() * (this.worldMaxX - this.worldMinX + 360);
    if (weather === 'snow') {
      return {
        x,
        y: initialY,
        vx: -24 + Math.random() * 48,
        vy: 68 + Math.random() * 58,
        len: 4,
        size: 3 + Math.floor(Math.random() * 3),
      };
    }
    if (weather === 'wind') {
      return {
        x,
        y: Math.max(-240, Math.min(this.floorY() - 10, initialY)),
        vx: this.windDir * (380 + Math.random() * 190),
        vy: 18 + Math.random() * 35,
        len: 26 + Math.random() * 18,
        size: 2,
      };
    }
    if (weather === 'tornado') {
      const dir = Math.random() > 0.5 ? 1 : -1;
      return {
        x,
        y: Math.max(-280, Math.min(this.floorY() - 10, initialY)),
        vx: dir * (460 + Math.random() * 240),
        vy: -30 + Math.random() * 75,
        len: 24 + Math.random() * 20,
        size: 2,
      };
    }
    if (weather === 'acid_rain') {
      return {
        x,
        y: initialY,
        vx: -75 - Math.random() * 40,
        vy: 560 + Math.random() * 210,
        len: 13 + Math.random() * 8,
        size: 3,
        lava: Math.random() < 0.36,
      };
    }
    // normal rain
    return {
      x,
      y: initialY,
      vx: -95 - Math.random() * 30,
      vy: 640 + Math.random() * 200,
      len: 14 + Math.random() * 10,
      size: 2,
    };
  }

  public triggerFightScenario() {
    const alive = this.characters.filter((c) => c.alive && c.kind !== 'police' && !c.arrested);
    if (alive.length < 2) {
      const f1 = this.spawnCharacter('coconut', this.width * 0.42, this.floorY() - 60, { weapon: 'knife' });
      const f2 = this.spawnCharacter('lemon', this.width * 0.56, this.floorY() - 60);
      this.startFight(f1, f2);
      return;
    }
    let knifer = alive.find((c) => c.weapon === 'knife');
    if (!knifer) {
      knifer = alive[0];
      knifer.weapon = 'knife';
    }
    knifer.isVillain = true;
    const target = alive.find((c) => c.id !== knifer!.id) ?? alive[1];
    this.startFight(knifer, target);
  }

  public triggerExplosionWave() {
    soundEngine.playExplosion();
    soundEngine.playShatter();
    const cx = this.camX;
    const cy = this.camY;
    this.explosions.push({
      id: this.nextId++,
      x: cx,
      y: cy,
      age: 0,
      duration: 1.05,
      scale: 0.24,
      maxScale: 2.5,
      angle: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * 7.5,
    });
    this.spawnBurst(cx, cy, '#ea580c', 35, 340);
    this.logEvent(
      this.tr(
        '💥 Patlama Şok Dalgası tetiklendi! Çevre sallandı!',
        '💥 Explosion Shockwave triggered! Blast wave ripples through the plaza!'
      ),
      'danger'
    );
    for (const c of this.characters) {
      if (c.removed) continue;
      const dist = Math.hypot(c.x - cx, c.y - cy);
      if (dist < 320) {
        this.applyHeavyDamage(
          c,
          50,
          320,
          this.tr('Patlama Şok Dalgası', 'Explosion Shockwave'),
          this.tr('Genel Vücut', 'Whole Body'),
          this.tr('Patlama basıncı ile hasar aldı', 'Damaged by explosive shockwave pressure')
        );
      }
    }
    this.onExplosionEvent(cx, cy, 55);
  }

  public triggerToxicBurgerScenario() {
    const victim =
      this.characters.find((c) => c.alive && c.kind !== 'police' && c.toxicBurgerStage === 'none') ??
      this.spawnCharacter('lemon', this.width * 0.48, this.floorY() - 60);
    this.feedCharacter(victim, 'food', 'toxic_burger');
  }

  public startFight(aggressor: Character, victim: Character) {
    aggressor.hostileToId = victim.id;
    aggressor.browsingPhone = false;
    aggressor.emotion = 'angry';
    this.say(aggressor, 'Bana bulaşma yoksa savunurum!', 'panic', 2.5);
    victim.facing = aggressor.x > victim.x ? 1 : -1;
    victim.browsingPhone = false;
    this.say(victim, 'Ne diyorsun sen?!', 'alert', 2.0);
    this.triggerNearbyQuietRetreat(aggressor.x, aggressor.y, [aggressor.id, victim.id]);
    this.logEvent(`${aggressor.name} ile ${victim.name} arasında kavga çıktı!`, 'danger');
  }

  public callAmbulance() {
    if (this.mapId === 'prison') {
      soundEngine.playPrisonBuzzer();
      this.logEvent(
        this.tr(
          'HAPİSHANE KURALI: Ambulans ve polis aracı buraya giremez! Sadece gardiyanlar müdahale edebilir.',
          'PRISON RULE: Ambulances & police cars cannot enter Prison! Only guards can intervene.'
        ),
        'danger'
      );
      return;
    }
    const candidates = this.characters.filter(
      (c) =>
        !c.removed &&
        !c.onStretcher &&
        c.kind !== 'paramedic' &&
        !(!c.alive && (c.wantedLevel ?? 0) >= 3) &&
        !this.vehicles.some((v) => v.kind === 'ambulance' && v.patientId === c.id)
    );
    const injured = candidates.find(
      (c) =>
        c.alive &&
        (c.wantedLevel ?? 0) < 3 &&
        (c.inAgony ||
          c.collapsed ||
          c.bleedingTimer > 0 ||
          c.toxicBurgerStage !== 'none' ||
          c.hp < 75 ||
          c.blood < 75)
    );
    const dead = candidates.find((c) => !c.alive && (c.wantedLevel ?? 0) < 3);
    const target = injured ?? dead ?? candidates[0];
    if (!target) {
      this.logEvent(
        this.tr('Ambulans için taşınacak karakter bulunamadı.', 'No character found to dispatch an ambulance for.'),
        'medical'
      );
      return;
    }
    this.ambulanceCooldown = 0;
    this.dispatchAmbulance(target, true);
  }

  public triggerXRay() {
    if (this.mapId !== 'hospital') return;
    const f2Y = this.getHospitalFloorY(2);
    soundEngine.playXrayScan();
    this.xrayScanTimer = 3.2;

    const subject = this.characters.find(
      (c) =>
        !c.removed &&
        Math.abs(c.x - 540) < 92 &&
        Math.abs(c.y - (f2Y - 40)) < 95
    );

    if (!subject) {
      this.lastXrayResult = null;
      this.logEvent(
        this.tr(
          'Röntgen çalıştı ama yatakta hasta yok! Kat 2 Röntgen yatağına bir meyve koyun.',
          'X-Ray ran, but the bed is empty! Place a fruit on the Floor 2 X-Ray bed.'
        ),
        'medical'
      );
      return;
    }

    const partsText = subject.damagedParts.map((p) => `${p.part} ${p.desc}`).join(' ');
    const headFracture = /kafa|head|skull|beyin|kabuk/i.test(partsText);
    const limbFracture = /bacak|kol|uzuv|leg|arm|limb|foot/i.test(partsText) || subject.hp < 58;
    const torsoFracture =
      /gövde|torso|göğüs|chest|karın|kaburga|rib|kemik|bone|fracture|abdomen/i.test(partsText) ||
      subject.inAgony ||
      subject.hp < 82 ||
      subject.bleedingTimer > 0;
    const hasAnyDamage =
      headFracture || torsoFracture || limbFracture || subject.damagedParts.length > 0 || subject.hp < 92;

    this.lastXrayResult = {
      charId: subject.id,
      charName: subject.name,
      hasAnyDamage,
      headFracture,
      torsoFracture,
      limbFracture,
      hpPct: Math.max(0, Math.round((subject.hp / subject.maxHp) * 100)),
      scannedAt: this.time,
    };

    if (hasAnyDamage) {
      this.logEvent(
        this.tr(
          `RÖNTGEN SONUCU: ${subject.name} adlı meyvede KIRIK KEMİK / HASAR tespit edildi!`,
          `X-RAY RESULT: FRACTURED BONE / DAMAGE detected on ${subject.name}!`
        ),
        'danger'
      );
      if (subject.alive && subject.anesthesiaTimer <= 0) {
        this.say(
          subject,
          this.tr('Eyvah! Röntgende kırık kemik çıktı! Ameliyat odasına gitmeliyim!', 'Oh no! X-Ray shows a broken bone! To the Operating Room!'),
          'panic',
          3.4
        );
      }
    } else {
      this.logEvent(
        this.tr(
          `RÖNTGEN SONUCU: ${subject.name} tamamen sağlam, kırık yok!`,
          `X-RAY RESULT: ${subject.name} bones are completely intact!`
        ),
        'good'
      );
      if (subject.alive && subject.anesthesiaTimer <= 0) {
        this.say(
          subject,
          this.tr('Harika, kemiklerim sapasağlam çıktı!', 'Awesome, my bones look completely intact!'),
          'happy',
          2.8
        );
      }
    }
  }

  private isEvilAttacker(c: Character): boolean {
    if (
      c.kind === 'police' ||
      c.kind === 'paramedic' ||
      c.kind === 'doctor' ||
      c.kind === 'guard' ||
      c.kind === 'warden' ||
      c.isSwat
    ) {
      return false;
    }
    return Boolean(
      c.isVillain ||
      c.weapon === 'shotgun' ||
      c.weapon === 'knife' ||
      c.rampageTimer === -1 ||
      (c.rampageTimer ?? 0) > 0 ||
      (c.wantedLevel ?? 0) >= 1
    );
  }

  private getBuildingBounds(): { minX: number; maxX: number } | null {
    if (this.mapId === 'store') return { minX: this.storeMinX, maxX: this.storeMaxX };
    if (this.mapId === 'hospital') return { minX: this.hospitalMinX, maxX: this.hospitalMaxX };
    if (this.mapId === 'prison') return { minX: this.prisonMinX, maxX: this.prisonIndoorMaxX };
    if (this.hasHouseZone()) return { minX: this.houseMinX, maxX: this.houseMaxX };
    return null;
  }

  private dispatchAmbulance(patient: Character, force = false) {
    if (this.mapId === 'prison') return;
    if ((patient.wantedLevel ?? 0) >= 3 || this.isEvilAttacker(patient)) return;
    if ((!force && this.ambulanceCooldown > 0) || patient.removed) return;
    if (this.vehicles.some((v) => v.kind === 'ambulance' && v.patientId === patient.id)) return;
    this.ambulanceCooldown = 3.0;

    const bounds = this.getBuildingBounds();
    let fromLeft: boolean;
    let targetX: number;
    if (bounds) {
      const mid = (bounds.minX + bounds.maxX) * 0.5;
      fromLeft = patient.x <= mid;
      targetX = fromLeft
        ? Math.max(this.worldMinX + 95, bounds.minX - 95)
        : Math.min(this.worldMaxX - 95, bounds.maxX + 95);
    } else {
      fromLeft = patient.x > this.width * 0.5;
      targetX = Math.max(
        this.worldMinX + 120,
        Math.min(this.worldMaxX - 120, patient.x + (fromLeft ? -115 : 115))
      );
      if (this.mapId === 'pool' && targetX > this.poolLeftX - 90 && targetX < this.poolRightX + 90) {
        targetX = patient.x < (this.poolLeftX + this.poolRightX) * 0.5 ? this.poolLeftX - 105 : this.poolRightX + 105;
      }
    }
    const startX = fromLeft ? this.worldMinX - 90 : this.worldMaxX + 90;

    this.vehicles.push({
      id: this.nextId++,
      kind: 'ambulance',
      x: startX,
      y: this.floorY(),
      vx: fromLeft ? 380 : -380,
      targetX,
      patientId: patient.id,
      state: 'arriving',
      waitTimer: 38.0,
      leaveTimer: 0,
      sirenPhase: 0,
      passengers: [],
    });
    this.logEvent(
      this.tr(
        `Ambulans çağrıldı! Paramedik ekibi ${patient.name} için yola çıktı.`,
        `Ambulance dispatched! Paramedics en route for ${patient.name}.`
      ),
      'medical'
    );
  }

  private dispatchPolice(suspect: Character) {
    if (this.mapId === 'prison') {
      const guard = this.characters.find(
        (g) => g.alive && !g.removed && (g.kind === 'guard' || g.kind === 'warden') && g.policeTargetId === null
      );
      if (guard) {
        guard.policeTargetId = suspect.id;
      }
      this.logEvent(
        this.tr(
          'Polis aracı hapishaneye giremez — yeşil önlüklü gardiyanlar müdahale ediyor!',
          'Police cars cannot enter Prison — green-aproned guards are intervening!'
        ),
        'police'
      );
      return;
    }
    if (this.policeCooldown > 0) return;
    if (this.vehicles.some((v) => v.kind === 'police_car' && v.patientId === suspect.id)) return;
    this.policeCooldown = 4.0;

    const bounds = this.getBuildingBounds();
    let fromLeft: boolean;
    let targetX: number;
    if (bounds) {
      const mid = (bounds.minX + bounds.maxX) * 0.5;
      fromLeft = suspect.x <= mid;
      targetX = fromLeft
        ? Math.max(this.worldMinX + 95, bounds.minX - 95)
        : Math.min(this.worldMaxX - 95, bounds.maxX + 95);
    } else {
      fromLeft = suspect.x > this.width * 0.5;
      targetX = Math.max(
        this.worldMinX + 120,
        Math.min(this.worldMaxX - 120, suspect.x + (fromLeft ? -140 : 140))
      );
    }
    const startX = fromLeft ? this.worldMinX - 90 : this.worldMaxX + 90;

    this.vehicles.push({
      id: this.nextId++,
      kind: 'police_car',
      x: startX,
      y: this.floorY(),
      vx: fromLeft ? 390 : -390,
      targetX,
      patientId: suspect.id,
      state: 'arriving',
      waitTimer: 42.0,
      leaveTimer: 0,
      sirenPhase: 0,
      passengers: [],
    });
    this.logEvent(`Suç ihbarı! Meyve Polis ekibi tazer ile olay yerine sevk edildi!`, 'police');
  }

  private dispatchSwatHeli(suspect: Character, allowSecond = false) {
    if (this.mapId === 'prison' || suspect.removed) return;
    const activeForSuspect = this.vehicles.filter(
      (v) => v.kind === 'swat_heli' && v.patientId === suspect.id
    ).length;
    if (activeForSuspect >= (allowSecond ? 2 : 1)) return;

    const fromLeft = allowSecond && activeForSuspect === 1 ? suspect.x <= this.width * 0.5 : suspect.x > this.width * 0.5;
    const startX = fromLeft ? this.worldMinX - 160 : this.worldMaxX + 160;
    const targetX = Math.max(
      this.worldMinX + 160,
      Math.min(this.worldMaxX - 160, suspect.x + (allowSecond && activeForSuspect === 1 ? 110 : 0))
    );

    this.vehicles.push({
      id: this.nextId++,
      kind: 'swat_heli',
      x: startX,
      y: this.floorY() - (allowSecond && activeForSuspect === 1 ? 320 : 270),
      vx: fromLeft ? 440 : -440,
      targetX,
      patientId: suspect.id,
      state: 'arriving',
      waitTimer: 26.0,
      leaveTimer: 0,
      sirenPhase: 0,
      passengers: [],
      heliFireTimer: 0.45,
      hp: 100,
      maxHp: 100,
    });
    const wStars = suspect.wantedLevel ?? 3;
    this.logEvent(
      wStars >= 4
        ? this.tr(
            `🚁⭐⭐⭐⭐ 4. YILDIZ MAKSİMUM ALARM! ${suspect.name} için ağır SWAT helikopter desteği sevk edildi!`,
            `🚁⭐⭐⭐⭐ 4-STAR MAXIMUM ALERT! Heavy SWAT chopper reinforcement dispatched for ${suspect.name}!`
          )
        : this.tr(
            `🚁 3. YILDIZ SWAT ALARMI! ${suspect.name} için SWAT helikopteri ve özel tim sevk edildi!`,
            `🚁 3-STAR SWAT ALERT! Tactical chopper & SWAT team dispatched for ${suspect.name}!`
          ),
      'police'
    );
  }

  private escalateWanted(attacker: Character, victim: Character, wasKill: boolean, hitHeli = false) {
    if (
      attacker.removed ||
      !attacker.alive ||
      attacker.kind === 'police' ||
      attacker.kind === 'guard' ||
      attacker.kind === 'cadet' ||
      attacker.kind === 'warden' ||
      attacker.isSwat
    ) {
      return;
    }
    const prev = attacker.wantedLevel ?? 0;
    const victimIsLaw =
      victim.kind === 'police' ||
      victim.isSwat ||
      victim.kind === 'guard' ||
      victim.kind === 'cadet' ||
      victim.kind === 'warden';
    const isRampagingShotgun = attacker.weapon === 'shotgun' || attacker.rampageTimer === -1;

    let next = prev;
    if (hitHeli) {
      next = Math.max(prev, 4);
    } else if (victimIsLaw) {
      if (prev === 0) {
        next = wasKill ? 2 : 1;
      } else if (prev === 1) {
        // Escalates from 1 -> 2 ONLY when attacking/shooting police (or RPG)
        next = 2;
      } else if (prev === 2 && (wasKill || isRampagingShotgun || attacker.weapon === 'rpg' || Math.random() < 0.75)) {
        next = 3;
      } else if (prev === 3 && (victim.isSwat || wasKill || attacker.weapon === 'rpg' || Math.random() < 0.65)) {
        next = 4;
      }
    } else if (prev === 0) {
      next = attacker.weapon === 'rpg' ? 2 : 1;
    } else if (prev === 1 && attacker.weapon === 'rpg') {
      next = 2;
    } else if (prev === 2 && wasKill && (isRampagingShotgun || attacker.weapon === 'rpg')) {
      next = 3;
    } else if (prev === 3 && wasKill && (isRampagingShotgun || attacker.weapon === 'rpg')) {
      next = 4;
    }

    if (next <= prev) return;
    attacker.wantedLevel = next;
    attacker.isVillain = true;
    if (next === 1) {
      this.dispatchPolice(attacker);
      this.logEvent(
        this.tr(
          `⭐ 1. YILDIZ! ${attacker.name} aranıyor — polisler tazer ile müdahale ediyor!`,
          `⭐ 1-STAR WANTED! ${attacker.name} is wanted — police responding with tasers!`
        ),
        'police'
      );
    } else if (next === 2) {
      this.dispatchPolice(attacker);
      this.logEvent(
        this.tr(
          `⭐⭐ 2. YILDIZ! ${attacker.name} polise ateş etti / ağır silah kullandı — polisler gerçek mermi sıkıyor!`,
          `⭐⭐ 2-STAR WANTED! ${attacker.name} attacked police / fired heavy weapons — live rounds authorized!`
        ),
        'danger'
      );
    } else if (next === 3) {
      this.dispatchSwatHeli(attacker, false);
    } else if (next >= 4) {
      this.dispatchPolice(attacker);
      this.dispatchSwatHeli(attacker, true);
    }
  }

  private igniteCharacter(c: Character, duration = 11.5) {
    if (c.removed) return;
    c.burningTimer = Math.max(c.burningTimer ?? 0, duration);
    c.burnCharLevel = c.burnCharLevel ?? 0;
    c.burnScreamCooldown = Math.min(c.burnScreamCooldown ?? 0.05, 0.08);
    c.browsingPhone = false;
    c.livestreaming = false;
    if (!this.fires.some((f) => f.charId === c.id)) {
      this.fires.push({
        id: this.nextId++,
        x: c.x,
        y: c.y,
        radius: 36,
        life: duration,
        maxLife: duration,
        charId: c.id,
        tag: 'FIRE',
      });
    }
    if (c.alive && c.anesthesiaTimer <= 0) {
      c.emotion = 'shocked';
      c.shockedTimer = 3.5;
      soundEngine.playBurnScream();
      this.say(
        c,
        this.tr('YANIYORUM!! ATEŞİ SÖNDÜRÜN!! AĞĞH!!', 'I AM BURNING!! PUT IT OUT!! AHHH!!'),
        'panic',
        3.0
      );
    }
  }

  private igniteArea(x: number, y: number, radius = 96) {
    soundEngine.playMolotovShatter();
    this.spawnBurst(x, y - 6, '#f97316', 22, 230);
    this.spawnBurst(x, y - 8, '#fde047', 14, 180);
    this.spawnBurst(x, y - 4, '#4ade80', 8, 150);

    const fy = this.getFloorYAt(x, y);
    for (let i = -1; i <= 1; i++) {
      const fx = Math.max(this.worldMinX + 24, Math.min(this.worldMaxX - 24, x + i * 28));
      const localY = this.getFloorYAt(fx, y);
      this.fires.push({
        id: this.nextId++,
        x: fx,
        y: Math.min(localY, fy + 2),
        radius: 34,
        life: 9.5 + Math.random() * 2.5,
        maxLife: 12.0,
        tag: 'FIRE',
      });
    }

    let burnedCount = 0;
    for (const c of this.characters) {
      if (c.removed) continue;
      if (Math.hypot(c.x - x, c.y - y) <= radius) {
        this.igniteCharacter(c, 11.5);
        burnedCount++;
      }
    }
    this.triggerNearbyQuietRetreat(x, y, []);
    this.logEvent(
      burnedCount > 0
        ? this.tr(
            `🔥 Molotof patladı! ${burnedCount} meyve karakter alev aldı!`,
            `🔥 Molotov shattered! ${burnedCount} fruit characters caught fire!`
          )
        : this.tr('🔥 Molotof yere çarptı ve etraf alev aldı!', '🔥 Molotov shattered and set the area ablaze!'),
      'danger'
    );
  }

  private sprayExtinguisher(nozzleX: number, nozzleY: number, fire: FirePatch, dt: number) {
    soundEngine.playExtinguisherSpray();
    const dx = fire.x - nozzleX;
    const dy = fire.y - nozzleY;
    const dist = Math.hypot(dx, dy) || 1;
    const dirX = dx / dist;
    const dirY = dy / dist;

    // Pressurized white/cyan CO2 extinguishing foam particles
    if (Math.random() < 0.85) {
      for (let i = 0; i < 2; i++) {
        const sp = 290 + Math.random() * 140;
        const spread = (Math.random() - 0.5) * 0.28;
        const ang = Math.atan2(dirY, dirX) + spread;
        this.particles.push({
          x: nozzleX,
          y: nozzleY,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          size: 4 + Math.floor(Math.random() * 4),
          color: Math.random() > 0.35 ? '#f8fafc' : '#bae6fd',
          life: 0.38,
          maxLife: 0.38,
          gravity: 110,
        });
      }
    }

    // Extinguish target fire and any nearby FIRE-tagged patches in spray cone
    for (const f of this.fires) {
      if (f.tag !== 'FIRE') continue;
      if (Math.hypot(f.x - fire.x, f.y - fire.y) < 76) {
        f.life -= dt * 5.2;
        if (f.charId != null) {
          const burningChar = this.characters.find((c) => c.id === f.charId && !c.removed);
          if (burningChar && (burningChar.burningTimer ?? 0) > 0) {
            burningChar.burningTimer = Math.max(0, (burningChar.burningTimer ?? 0) - dt * 5.6);
            burningChar.temperature = Math.max(36.6, burningChar.temperature - dt * 3.2);
            if (burningChar.burningTimer <= 0) {
              f.life = 0;
              if (burningChar.alive && burningChar.anesthesiaTimer <= 0) {
                burningChar.emotion = 'happy';
                this.say(
                  burningChar,
                  this.tr('OH BE!! Yangın söndürücü hayatımı kurtardı!', 'WHEW!! The fire extinguisher saved my life!'),
                  'happy',
                  3.0
                );
              }
              this.logEvent(
                this.tr(
                  `🧯 Yangın söndürücü ${burningChar.name} üzerindeki alevleri söndürdü!`,
                  `🧯 Fire extinguisher put out the flames on ${burningChar.name}!`
                ),
                'good'
              );
            }
          }
        }
      }
    }
  }

  public fireWeapon(shooter: Character, aimX: number, aimY: number, targetId?: number) {
    if (!shooter.alive || !shooter.weapon || shooter.weaponCooldown > 0 || shooter.handcuffed || shooter.tasedTimer > 0) return;

    const stats = WEAPON_STATS[shooter.weapon];
    shooter.weaponCooldown = stats.cooldown;
    const dx = aimX - shooter.x;
    const dy = aimY - shooter.y;
    const baseAngle = Math.atan2(dy, dx);
    shooter.facing = dx >= 0 ? 1 : -1;

    if (shooter.weapon === 'molotov') {
      const mx = shooter.ragdoll.hand.x + shooter.facing * 10;
      const my = shooter.ragdoll.hand.y - 4;
      const bottle = this.spawnItem('weapon', 'molotov', mx, my);
      bottle.vx = Math.cos(baseAngle) * 620;
      bottle.vy = Math.sin(baseAngle) * 620 - 150;
      bottle.angVel = shooter.facing * 12;
      bottle.molotovLit = true;
      shooter.weapon = null;
      soundEngine.playThud(0.5);
      this.spawnBurst(mx, my, '#f97316', 6, 110);
      this.escalateWanted(shooter, shooter, false);
      return;
    }

    if (shooter.weapon === 'fire_extinguisher') {
      const mx = shooter.ragdoll.hand.x + shooter.facing * 18;
      const my = shooter.ragdoll.hand.y - 4;
      const nearestFire =
        this.fires.find((f) => f.tag === 'FIRE' && Math.hypot(f.x - shooter.x, f.y - shooter.y) < 380) ??
        ({
          id: -1,
          x: aimX,
          y: aimY,
          radius: 40,
          life: 1,
          maxLife: 1,
          tag: 'FIRE',
        } as FirePatch);
      this.sprayExtinguisher(mx, my, nearestFire, 0.16);
      return;
    }

    if (stats.isMelee) {
      if (shooter.weapon === 'baton') {
        this.applyNodeImpulse(shooter.ragdoll.torsoTop, shooter.facing * 6, -1);
        this.spawnBurst(shooter.ragdoll.hand.x + shooter.facing * 14, shooter.ragdoll.hand.y, '#fbbf24', 7, 110);
        for (const target of this.characters) {
          if (target.id === shooter.id || !target.alive || target.removed) continue;
          const dist = Math.hypot(target.x - shooter.x, target.y - shooter.y);
          if (dist < 88) {
            this.applyBatonHit(shooter, target, stats.damage, stats.knockback);
            break;
          }
        }
        return;
      }

      if (shooter.weapon === 'pan') {
        soundEngine.playPanClang();
        this.applyNodeImpulse(shooter.ragdoll.torsoTop, shooter.facing * 7, -1);
        this.spawnBurst(shooter.ragdoll.hand.x + shooter.facing * 14, shooter.ragdoll.hand.y, '#94a3b8', 8, 120);
        for (const target of this.characters) {
          if (target.id === shooter.id || !target.alive || target.removed) continue;
          const dist = Math.hypot(target.x - shooter.x, target.y - shooter.y);
          if (dist < 88) {
            this.applyNodeImpulse(target.ragdoll.head, shooter.facing * 10, -3.5);
            this.applyNodeImpulse(target.ragdoll.torsoTop, shooter.facing * 11, -2.5);
            this.addRealisticBruise(target, 'head', true, 30);
            target.holdingWound = true;
            target.stabWoundPart = 'head';
            target.bonkedTimer = 3.5;
            target.painTrembleTimer = 4.5;
            target.painCryCooldown = 1.8;
            this.applyHeavyDamage(
              target,
              stats.damage,
              0,
              this.tr('Demir Tava Darbesi (ÇANG!)', 'Cast Iron Pan Strike (CLANG!)'),
              this.tr('Kafa', 'Head'),
              this.tr('Demir tava ile başından darbe aldı — anında morarma ve acı titremesi', 'Hit by frying pan — instant bruise and pain tremor'),
              true
            );
            if (target.alive && target.anesthesiaTimer <= 0) {
              this.say(target, this.tr('ÇANG!! AHH! acıttınnn!', 'CLANG!! AHH! That hurts so much!'), 'panic', 2.6);
            }
            break;
          }
        }
        return;
      }

      soundEngine.playKnifeStab();
      this.applyNodeImpulse(shooter.ragdoll.torsoTop, shooter.facing * 6, -1);
      this.spawnBurst(shooter.ragdoll.hand.x + shooter.facing * 14, shooter.ragdoll.hand.y, '#e2e8f0', 6, 90);

      for (const target of this.characters) {
        if (target.id === shooter.id || !target.alive || target.removed) continue;
        const dist = Math.hypot(target.x - shooter.x, target.y - shooter.y);
        if (dist < 84) {
          this.applyStab(shooter, target, stats.damage, stats.knockback);
          break;
        }
      }
      return;
    }

    if (shooter.weapon === 'rpg') {
      soundEngine.playRocketLaunch();
      const muzzleX = shooter.ragdoll.hand.x + Math.cos(baseAngle) * 32;
      const muzzleY = shooter.ragdoll.hand.y + Math.sin(baseAngle) * 20;
      const backX = shooter.ragdoll.hand.x - Math.cos(baseAngle) * 24;
      const backY = shooter.ragdoll.hand.y - Math.sin(baseAngle) * 14;
      this.spawnBurst(backX, backY, '#94a3b8', 10, 150);
      this.spawnBurst(backX, backY, '#f97316', 7, 130);
      this.spawnBurst(muzzleX, muzzleY, '#fde047', 6, 110);
      this.applyNodeImpulse(shooter.ragdoll.torsoTop, -Math.cos(baseAngle) * 14, -1.5);
      this.rpgRockets.push({
        id: this.nextId++,
        ownerId: shooter.id,
        x: muzzleX,
        y: muzzleY,
        prevX: muzzleX,
        prevY: muzzleY,
        vx: Math.cos(baseAngle) * stats.bulletSpeed,
        vy: Math.sin(baseAngle) * stats.bulletSpeed,
        angle: baseAngle,
        age: 0,
      });

      // Firing an RPG immediately grants 2 wanted stars!
      const isLaw =
        shooter.kind === 'police' ||
        shooter.isSwat ||
        shooter.kind === 'guard' ||
        shooter.kind === 'cadet' ||
        shooter.kind === 'warden';
      if (!isLaw && (shooter.wantedLevel ?? 0) < 2) {
        shooter.wantedLevel = 2;
        shooter.isVillain = true;
        this.dispatchPolice(shooter);
        this.logEvent(
          this.tr(
            `🚀⭐⭐ ${shooter.name} RPG ateşledi — ANINDA 2. YILDIZ!`,
            `🚀⭐⭐ ${shooter.name} fired an RPG — INSTANT 2 STARS!`
          ),
          'danger'
        );
      }
      return;
    }

    // Gunfire!
    soundEngine.playGunshot(shooter.weapon);
    const muzzleX = shooter.ragdoll.hand.x + Math.cos(baseAngle) * 24;
    const muzzleY = shooter.ragdoll.hand.y + Math.sin(baseAngle) * 16;

    this.spawnBurst(muzzleX, muzzleY, '#fde047', 6, 130);
    this.applyNodeImpulse(shooter.ragdoll.torsoTop, -Math.cos(baseAngle) * (stats.recoil * 0.03), 0);

    // Shockwave from gunfire blasts chip bags off store shelves!
    this.blastNearbyShelfSnacks(muzzleX, muzzleY, shooter.facing);

    this.casings.push({
      x: shooter.ragdoll.hand.x,
      y: shooter.ragdoll.hand.y - 4,
      vx: -shooter.facing * (70 + Math.random() * 80),
      vy: -130 - Math.random() * 80,
      angle: Math.random() * Math.PI,
      angVel: (Math.random() - 0.5) * 18,
      life: 3.5,
      color: stats.casingColor,
    });

    const effectiveTargetId =
      targetId ?? (shooter.kind === 'police' ? (shooter.policeTargetId ?? undefined) : undefined);

    const bulletDamage = shooter.kind === 'police' && !shooter.isSwat ? 10 : stats.damage;

    for (let i = 0; i < stats.pellets; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * stats.spread;
      this.bullets.push({
        id: this.nextId++,
        ownerId: shooter.id,
        x: muzzleX,
        y: muzzleY,
        prevX: muzzleX,
        prevY: muzzleY,
        vx: Math.cos(angle) * stats.bulletSpeed,
        vy: Math.sin(angle) * stats.bulletSpeed,
        damage: bulletDamage,
        knockback: stats.knockback,
        bounces: 1,
        life: 1.8,
        color: '#fef08a',
        weapon: shooter.weapon,
        targetId: effectiveTargetId,
      });
    }
  }

  private blastNearbyShelfSnacks(ox: number, oy: number, dir: number) {
    let blasted = 0;
    for (const it of this.items) {
      if (it.consumed || !it.restingOnShelf) continue;
      if (Math.hypot(it.x - ox, it.y - oy) < 980) {
        it.restingOnShelf = false;
        it.vx = (Math.random() - 0.5) * 560 + dir * 160;
        it.vy = -240 - Math.random() * 340;
        it.angVel = (Math.random() - 0.5) * 22;
        blasted++;
      }
    }
    if (blasted > 0) {
      this.spawnBurst(ox, oy, '#fde047', 10, 170);
      const cashier = this.characters.find((c) => c.alive && !c.removed && c.kind === 'cashier');
      if (cashier) {
        cashier.emotion = 'shocked';
        cashier.shockedTimer = 3.2;
        this.say(
          cashier,
          this.tr('EYVAH!! Silah patladı, reyonlardaki cipsler uçtu!', 'WHOA!! Gunfire! Chips are flying off the aisles!'),
          'panic',
          3.4
        );
      }
      this.logEvent(
        this.tr(
          `Silah patladı! Mağaza reyonlarındaki ${blasted} cips paketi havaya uçtu!`,
          `Gunshot shockwave! ${blasted} chip bags blasted off store shelves!`
        ),
        'danger'
      );
    }
  }

  private fireLooseWeapon(item: WorldItem) {
    if (item.category !== 'weapon' || item.kind === 'knife') return;
    if (item.kind === 'pan') {
      soundEngine.playPanClang();
      this.spawnBurst(item.x, item.y, '#94a3b8', 7, 110);
      for (const target of this.characters) {
        if (target.removed || !target.alive) continue;
        if (Math.hypot(target.x - item.x, target.y - item.y) < 62) {
          this.addRealisticBruise(target, 'head', true, 30);
          target.holdingWound = true;
          target.stabWoundPart = 'head';
          target.bonkedTimer = 3.5;
          target.painTrembleTimer = Math.max(target.painTrembleTimer ?? 0, 4.5);
          this.applyHeavyDamage(
            target,
            12,
            0,
            this.tr('Demir Tava Darbesi (ÇANG!)', 'Cast Iron Pan Strike (CLANG!)'),
            this.tr('Kafa', 'Head'),
            this.tr('Demir tava darbesi — koyu morluk ve ağrı', 'Frying pan hit — dark bruise and pain tremor'),
            true
          );
          if (target.alive && target.anesthesiaTimer <= 0) {
            this.say(target, this.tr('ÇANG!! AHH! acıttınnn!', 'CLANG!! AHH! That hurts so much!'), 'panic', 2.6);
          }
          break;
        }
      }
      return;
    }
    if (item.kind === 'baton') {
      for (const target of this.characters) {
        if (target.removed || !target.alive) continue;
        if (Math.hypot(target.x - item.x, target.y - item.y) < 62) {
          this.applyBatonHit(null, target, 14, 240);
          break;
        }
      }
      return;
    }
    if (item.kind === 'molotov') {
      item.consumed = true;
      this.igniteArea(item.x, item.y, 100);
      return;
    }
    if (item.kind === 'fire_extinguisher') {
      const nearestFire =
        this.fires.find((f) => f.tag === 'FIRE' && Math.hypot(f.x - item.x, f.y - item.y) < 380) ??
        ({
          id: -1,
          x: item.x + Math.cos(item.angle) * 160,
          y: item.y + Math.sin(item.angle) * 160,
          radius: 40,
          life: 1,
          maxLife: 1,
          tag: 'FIRE',
        } as FirePatch);
      item.angle = Math.atan2(nearestFire.y - item.y, nearestFire.x - item.x);
      item.extinguisherActive = true;
      this.sprayExtinguisher(item.x + Math.cos(item.angle) * 18, item.y + Math.sin(item.angle) * 18, nearestFire, 0.25);
      return;
    }
    const wk = item.kind as WeaponKind;
    const stats = WEAPON_STATS[wk];

    const cosA = Math.cos(item.angle);
    const sinA = Math.sin(item.angle);
    const dir = cosA >= 0 ? 1 : -1;
    const muzzleX = item.x + cosA * (item.width * 0.52);
    const muzzleY = item.y + sinA * (item.width * 0.52) - 3;

    if (wk === 'rpg') {
      soundEngine.playRocketLaunch();
      this.spawnBurst(item.x - cosA * 24, item.y - sinA * 24, '#94a3b8', 10, 150);
      this.spawnBurst(muzzleX, muzzleY, '#f97316', 8, 130);
      item.vx -= cosA * stats.recoil * 0.9;
      item.vy -= 75 + sinA * stats.recoil * 0.4;
      item.angVel += (Math.random() - 0.5) * 10;
      this.rpgRockets.push({
        id: this.nextId++,
        ownerId: -1,
        x: muzzleX,
        y: muzzleY,
        prevX: muzzleX,
        prevY: muzzleY,
        vx: cosA * stats.bulletSpeed,
        vy: sinA * stats.bulletSpeed,
        angle: item.angle,
        age: 0,
      });
      return;
    }

    soundEngine.playGunshot(wk);

    this.spawnBurst(muzzleX, muzzleY, '#fde047', 6, 140);
    this.blastNearbyShelfSnacks(muzzleX, muzzleY, dir);
    item.vx -= cosA * stats.recoil * 0.9;
    item.vy -= 75 + sinA * stats.recoil * 0.4;
    item.angVel += (Math.random() - 0.5) * 10;

    this.casings.push({
      x: item.x,
      y: item.y - 4,
      vx: -dir * (70 + Math.random() * 80),
      vy: -130 - Math.random() * 80,
      angle: Math.random() * Math.PI,
      angVel: (Math.random() - 0.5) * 18,
      life: 3.5,
      color: stats.casingColor,
    });

    for (let i = 0; i < stats.pellets; i++) {
      const angle = item.angle + (Math.random() - 0.5) * (stats.spread + 0.06);
      this.bullets.push({
        id: this.nextId++,
        ownerId: -1,
        x: muzzleX,
        y: muzzleY,
        prevX: muzzleX,
        prevY: muzzleY,
        vx: Math.cos(angle) * stats.bulletSpeed,
        vy: Math.sin(angle) * stats.bulletSpeed,
        damage: stats.damage,
        knockback: stats.knockback,
        bounces: 1,
        life: 1.8,
        color: '#fef08a',
        weapon: wk,
      });
    }
  }

  private applyNodeImpulse(node: RagdollNode, ix: number, iy: number) {
    node.oldX -= ix;
    node.oldY -= iy;
  }

  private spawnFruitBlood(char: Character, x: number, y: number, count: number, speed: number, stainGain = 0.25) {
    const pal = FRUIT_BLOOD_COLORS[this.getVisualFruit(char)];
    char.bloodLevel = Math.min(1, char.bloodLevel + stainGain);

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.25 + Math.random() * 0.85) * speed;
      const color = i % 5 === 0 ? pal.light : i % 2 === 0 ? pal.primary : pal.dark;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 55,
        size: 4 + Math.floor(Math.random() * 5),
        color,
        life: 10 + Math.random() * 4,
        maxLife: 14,
        gravity: 780,
        sticky: true,
        puddle: true,
      });
    }
  }

  private shatterCharacter(char: Character) {
    if (char.removed) return;
    const visualFruit = this.getVisualFruit(char);
    const pal = getFruitPalette(visualFruit);
    const bloodPal = FRUIT_BLOOD_COLORS[visualFruit];
    const cx = char.x;
    const cy = char.y;

    soundEngine.playShatter();
    soundEngine.playFlatline();

    // Big fruit juice splash
    this.spawnFruitBlood(char, cx, cy, 28, 340, 1.0);

    // Dismembered physical fruit chunks!
    const chunkShapes = [
      { w: 22, h: 18 },
      { w: 20, h: 16 },
      { w: 18, h: 24 },
      { w: 16, h: 22 },
      { w: 14, h: 14 },
      { w: 12, h: 18 },
      { w: 15, h: 12 },
      { w: 14, h: 15 },
      { w: 11, h: 11 },
      { w: 13, h: 10 },
    ];
    for (let i = 0; i < chunkShapes.length; i++) {
      const sh = chunkShapes[i];
      const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
      const spd = 160 + Math.random() * 340;
      this.chunks.push({
        id: this.nextId++,
        x: cx + (Math.random() - 0.5) * 26,
        y: cy - 10 + (Math.random() - 0.5) * 26,
        vx: Math.cos(angle) * spd * (Math.random() > 0.5 ? 1 : -1),
        vy: -Math.abs(Math.sin(angle) * spd) - 60,
        w: sh.w,
        h: sh.h,
        angle: Math.random() * Math.PI * 2,
        angVel: (Math.random() - 0.5) * 14,
        skinColor: i % 3 === 0 ? pal.shade : pal.base,
        innerColor: bloodPal.primary,
        seedColor: pal.speckleLight,
        life: 16,
        maxLife: 16,
      });
    }

    char.alive = false;
    char.blood = 0;
    char.onStretcher = false;
    char.removed = true;
    this.logEvent(`${char.name} çok sert düştü ve meyve suları içinde parçalandı!`, 'danger');
    this.alertNearbyShocked(char, false);
  }

  private enterAgony(victim: Character) {
    if (!victim.alive || victim.inAgony || victim.anesthesiaTimer > 0) return;
    // Sürünmeye başlaması için karakterin en fazla 20 canı olması gerekir
    if (victim.hp > 20) return;
    victim.inAgony = true;
    victim.agonyTimer = 0;
    victim.agonyCryTick = 0.8;
    victim.collapsed = false;
    victim.browsingPhone = false;
    victim.livestreaming = false;
    victim.hostileToId = null;
    victim.emotion = 'bleeding';
    soundEngine.playCry();
    this.say(
      victim,
      this.tr('AĞĞHH! Ağır yaralandım... sürünüyorum, yardım edin!', 'AAAHH! Badly hurt... crawling, somebody help me!'),
      'panic',
      3.8
    );
    this.logEvent(
      this.tr(`${victim.name} ağır hasar aldı ve acı içinde sürünüyor!`, `${victim.name} suffered heavy damage and is crawling in agony!`),
      'danger'
    );
    if (victim.hp <= 34 && victim.kind !== 'police' && victim.kind !== 'paramedic' && !this.isEvilAttacker(victim)) {
      this.dispatchAmbulance(victim);
    }
  }

  private triggerNearDeathDisguise(victim: Character) {
    if (
      !victim.alive ||
      victim.removed ||
      victim.arrested ||
      victim.surrendered ||
      victim.inAgony ||
      victim.wantedMasked ||
      (victim.wantedLevel ?? 0) < 1 ||
      (victim.unmaskedCooldown ?? 0) > 0 ||
      victim.hp <= 34 ||
      victim.hp > 46
    ) {
      return;
    }

    const crowd = this.characters.filter(
      (o) =>
        o.id !== victim.id &&
        o.alive &&
        !o.removed &&
        o.kind !== 'police' &&
        !o.isSwat &&
        o.kind !== 'guard' &&
        o.kind !== 'cadet' &&
        o.kind !== 'warden' &&
        !o.inAgony &&
        !o.collapsed &&
        Math.hypot(o.x - victim.x, o.y - victim.y) < 480
    );

    const clearCopLocks = () => {
      for (const cop of this.characters) {
        if ((cop.kind === 'police' || cop.kind === 'guard' || cop.kind === 'cadet' || cop.kind === 'warden') && cop.policeTargetId === victim.id) {
          cop.policeTargetId = null;
          cop.taserFired = false;
        }
      }
    };

    victim.wantedMasked = true;
    victim.hostileToId = null;
    victim.fleeingUnmaskedTimer = 0;
    victim.browsingPhone = false;
    clearCopLocks();

    if (crowd.length >= 3) {
      victim.disguiseType = 'crowd_jacket';
      victim.hasJacket = true;
      victim.hideBehindCharId = null;
      this.spawnBurst(victim.x, victim.y - 10, '#94a3b8', 10, 100);
      if (victim.anesthesiaTimer <= 0) {
        this.say(
          victim,
          this.tr('Ölümün eşiğindeyim! Ceketimi giyip kalabalığa karışıyorum!', 'On the edge! Putting on a jacket and blending into the crowd!'),
          'alert',
          3.0
        );
      }
      this.logEvent(
        this.tr(
          `🕶️ ${victim.name} ceket giyerek kalabalığa sızdı — yıldızlar griye döndü!`,
          `🕶️ ${victim.name} infiltrated the crowd with a jacket — stars turned gray!`
        ),
        'police'
      );
      return;
    }

    const bystander = crowd.find((o) => o.kind !== 'builder' && Math.hypot(o.x - victim.x, o.y - victim.y) < 380);
    const roll = Math.random();
    if (bystander && roll < 0.4) {
      victim.disguiseType = 'hide_behind';
      victim.hideBehindCharId = bystander.id;
      this.spawnBurst(victim.x, victim.y - 10, '#94a3b8', 8, 90);
      if (victim.anesthesiaTimer <= 0) {
        this.say(
          victim,
          this.tr('Kimse görmesin... şu meyvenin arkasına saklanayım!', 'Stay hidden... hiding behind this bystander!'),
          'alert',
          2.8
        );
      }
      this.logEvent(
        this.tr(
          `🙈 ${victim.name}, ${bystander.name} arkasına saklanarak gizlendi — yıldızlar gri!`,
          `🙈 ${victim.name} hid behind ${bystander.name} — stars turned gray!`
        ),
        'police'
      );
    } else if (roll < 0.72) {
      const ownFruit = this.getVisualFruit(victim);
      const maskOptions = (['strawberry', 'coconut', 'lemon', 'orange'] as const).filter((f) => f !== ownFruit);
      victim.disguiseType = 'fruit_mask';
      victim.disguiseFruitKind = maskOptions[Math.floor(Math.random() * maskOptions.length)];
      victim.hideBehindCharId = null;
      this.spawnBurst(victim.ragdoll.head.x, victim.ragdoll.head.y, '#94a3b8', 8, 90);
      if (victim.anesthesiaTimer <= 0) {
        this.say(
          victim,
          this.tr('Farklı meyve maskesi taktım, beni tanıyamazlar!', 'Put on a fruit mask — nobody will recognize me!'),
          'alert',
          2.8
        );
      }
      this.logEvent(
        this.tr(
          `🎭 ${victim.name} farklı meyve maskesi taktı — yıldızlar gri!`,
          `🎭 ${victim.name} put on a fruit mask — stars turned gray!`
        ),
        'police'
      );
    } else {
      const wigColors = ['#78350f', '#facc15', '#dc2626', '#0f172a'];
      victim.disguiseType = 'wig';
      victim.disguiseWigColor = wigColors[Math.floor(Math.random() * wigColors.length)];
      victim.hideBehindCharId = null;
      this.spawnBurst(victim.ragdoll.head.x, victim.ragdoll.head.y - 6, '#94a3b8', 8, 90);
      if (victim.anesthesiaTimer <= 0) {
        this.say(
          victim,
          this.tr('Peruk taktım! Kimliğimi gizliyorum...', 'Put on a wig! Hiding my identity...'),
          'alert',
          2.8
        );
      }
      this.logEvent(
        this.tr(
          `💇 ${victim.name} peruk takarak kimliğini gizledi — yıldızlar gri!`,
          `💇 ${victim.name} put on a wig to hide — stars turned gray!`
        ),
        'police'
      );
    }
  }

  private applyHeavyDamage(
    victim: Character,
    damage: number,
    bloodLoss: number,
    causeLabel: string,
    bodyPart: string,
    injuryDesc: string,
    skipImmediateAgony = false
  ) {
    if (victim.removed) return;
    if (victim.isSwat) {
      // SWAT heavy ballistic Kevlar vest & tactical armor absorb most damage so they endure much longer
      damage *= 0.22;
      bloodLoss *= 0.25;
    } else if (victim.hasMilitaryVest) {
      // Military ballistic vest (e.g. Shotgun Fruit) significantly reduces damage & blood loss
      damage *= 0.52;
      bloodLoss *= 0.55;
    }
    if (!this.activeMods.has('god_mode')) {
      victim.hp -= damage;
      victim.blood = Math.max(0, victim.blood - bloodLoss);
      victim.bloodCounter = Math.min(30, victim.bloodCounter + (bloodLoss / 100) * 30);
    }
    if (!victim.causeOfDeath) {
      victim.causeOfDeath = causeLabel;
    }
    if (victim.damagedParts.length < 10) {
      victim.damagedParts.push({ part: bodyPart, desc: injuryDesc });
    }

    if (victim.alive && !this.activeMods.has('god_mode') && Math.random() < 0.65) {
      const partLower = bodyPart.toLowerCase();
      const bruisePart: 'head' | 'torso' | 'arm' | 'legL' | 'legR' =
        partLower.includes('head') || partLower.includes('kafa')
          ? 'head'
          : partLower.includes('foot') || partLower.includes('ayak') || partLower.includes('leg') || partLower.includes('bacak')
            ? (Math.random() < 0.5 ? 'legL' : 'legR')
            : partLower.includes('arm') || partLower.includes('kol')
              ? 'arm'
              : 'torso';
      this.addRealisticBruise(victim, bruisePart, damage >= 18 || bloodLoss > 0);
    }

    if (victim.alive && !this.activeMods.has('god_mode')) {
      if (victim.hp <= 0 || victim.blood <= 0 || victim.bloodCounter >= 30) {
        victim.hp = Math.max(0, victim.hp);
        victim.alive = false;
        victim.inAgony = false;
        victim.cardiacArrest = false;
        victim.heartRate = 0;
        victim.consciousness = 0;
        victim.collapsed = true;
        victim.emotion = 'dead';
        victim.causeOfDeath =
          victim.bloodCounter >= 30 || victim.blood <= 0
            ? this.tr('Aşırı Kanama (Kan Sayacı 30)', 'Exsanguination (Blood Counter 30)')
            : causeLabel;
        soundEngine.playFlatline();
        this.alertNearbyShocked(victim, false);
      } else if (!skipImmediateAgony && victim.hp <= 20) {
        this.enterAgony(victim);
      } else if (victim.hp > 20 && victim.hp <= 35 && (victim.wantedLevel ?? 0) >= 1) {
        this.triggerNearDeathDisguise(victim);
      }
    }

    const isGunInjury =
      causeLabel.includes('Kurşun') ||
      causeLabel.includes('Gunshot') ||
      causeLabel.includes('Mermi') ||
      causeLabel.includes('Bullet') ||
      causeLabel.includes('Pompalı') ||
      causeLabel.includes('Shotgun') ||
      causeLabel.includes('Taret') ||
      causeLabel.includes('Turret');
    if (
      !isGunInjury &&
      (bodyPart.includes('Head') || bodyPart.includes('Kafa')) &&
      !victim.headDestroyed &&
      victim.alive
    ) {
      victim.bonkedTimer = Math.max(victim.bonkedTimer ?? 0, 3.5);
      victim.holdingWound = true;
      victim.stabWoundPart = 'head';
      victim.painTrembleTimer = Math.max(victim.painTrembleTimer ?? 0, 5.0);
      victim.painCryCooldown = Math.max(victim.painCryCooldown ?? 0, 2.0);
    }
  }

  private addRealisticBruise(
    c: Character,
    part: 'head' | 'torso' | 'arm' | 'legL' | 'legR',
    withTear: boolean,
    duration = 30.0
  ) {
    if (!c.bruisedParts) c.bruisedParts = [];
    if (c.bruisedParts.length >= 6) {
      c.bruisedParts.shift();
    }
    const maxSpread = part === 'head' ? 8 : part === 'torso' ? 12 : 6;
    c.bruisedParts.push({
      part,
      type: 'bruise',
      timer: duration - 1.5 + Math.random() * 3.0, // ~30 saniye
      xOffset: (Math.random() - 0.5) * maxSpread,
      yOffset: (Math.random() - 0.5) * maxSpread,
      radius: 6.2 + Math.random() * 2.4,
      hasTear: withTear,
      dripDropsLeft: withTear ? 4 + Math.floor(Math.random() * 3) : 0,
      dripTick: 0.16,
    });
  }

  private detectKnifeZone(victim: Character, hitY?: number): 'head' | 'lung' | 'stomach' | 'foot' {
    if (hitY !== undefined) {
      const r = victim.ragdoll;
      if (hitY <= r.torsoTop.y - 6) return 'head';
      if (hitY >= r.hip.y + 10) return 'foot';
      if (hitY <= r.torsoTop.y + 16) return 'lung';
      return 'stomach';
    }
    const roll = Math.random();
    if (roll < 0.25) return 'head';
    if (roll < 0.50) return 'lung';
    if (roll < 0.75) return 'stomach';
    return 'foot';
  }

  private applyBatonHit(
    attacker: Character | null,
    victim: Character,
    damage: number,
    knockback: number,
    fallbackDir: 1 | -1 = 1
  ) {
    const dir: 1 | -1 = attacker ? attacker.facing : fallbackDir;
    soundEngine.playDonk();
    this.applyNodeImpulse(victim.ragdoll.head, dir * (knockback * 0.032), -4.2);
    this.applyNodeImpulse(victim.ragdoll.torsoTop, dir * (knockback * 0.038), -3.2);
    this.applyNodeImpulse(victim.ragdoll.hip, dir * (knockback * 0.028), -2.0);
    this.spawnBurst(victim.ragdoll.head.x, victim.ragdoll.head.y - 6, '#fbbf24', 10, 150);
    victim.bonkedTimer = 3.5;
    victim.holdingWound = true;
    victim.stabWoundPart = 'head';
    victim.painTrembleTimer = 5.0;
    victim.painCryCooldown = 2.0;
    victim.emotion = 'shocked';
    victim.shockedTimer = Math.max(victim.shockedTimer, 2.0);
    victim.browsingPhone = false;
    if (victim.weapon) {
      const dropped = this.spawnItem('weapon', victim.weapon, victim.x, victim.y - 12);
      dropped.vx = (Math.random() - 0.5) * 60;
      dropped.vy = -80;
      victim.weapon = null;
    }
    this.applyHeavyDamage(
      victim,
      damage,
      0,
      this.tr('Sert Sopa Darbesi (DONK!)', 'Heavy Baton Strike (DONK!)'),
      this.tr('Kafa', 'Head'),
      this.tr('Sert sopa darbesi — başını tutarak acıdan titriyor', 'Heavy baton bonk — holding head and trembling in pain'),
      true
    );
    if (victim.alive && victim.anesthesiaTimer <= 0) {
      const painCry = Math.random() < 0.5
        ? this.tr('AHH! acıttınnn!', 'AHH! That hurts so much!')
        : this.tr('ÜFF! ACIYOOOOR!', 'OOF! IT HURTS!');
      this.say(victim, painCry, 'panic', 2.8);
    }
    if (attacker && attacker.alive && attacker.anesthesiaTimer <= 0) {
      this.say(attacker, 'DONK!!', 'alert', 1.3);
    }
  }

  public spawnPlayerVehicle(kind: PlayerVehicleKind, x: number, y: number): PlayerVehicle {
    const specs: Record<PlayerVehicleKind, { nameTr: string; nameEn: string; w: number; h: number; color: string; hp: number }> = {
      sports_car: { nameTr: 'Spor Araba', nameEn: 'Sports Car', w: 126, h: 48, color: '#ef4444', hp: 220 },
      pickup_truck: { nameTr: 'Kamyonet (Pickup)', nameEn: 'Pickup Truck', w: 142, h: 56, color: '#2563eb', hp: 320 },
      offroad_van: { nameTr: 'Arazi Vanı', nameEn: 'Offroad Van', w: 148, h: 62, color: '#16a34a', hp: 360 },
    };
    const sp = specs[kind];
    const fy = this.getFloorYAt(x, y);
    const pv: PlayerVehicle = {
      id: this.nextId++,
      kind,
      name: this.tr(sp.nameTr, sp.nameEn),
      x,
      y: Math.min(y, fy),
      vx: 0,
      vy: 0,
      width: sp.w,
      height: sp.h,
      facing: 1,
      wheelRot: 0,
      throttle: 0,
      boost: false,
      lightsOn: true,
      hornTimer: 0,
      color: sp.color,
      pinned: false,
      onGround: false,
      hp: sp.hp,
      maxHp: sp.hp,
    };
    this.playerVehicles.push(pv);
    this.spawnBurst(pv.x, pv.y - pv.height * 0.5, '#38bdf8', 10, 120);
    soundEngine.playHorn();
    return pv;
  }

  private findPlayerVehicleAt(x: number, y: number): PlayerVehicle | null {
    for (let i = this.playerVehicles.length - 1; i >= 0; i--) {
      const pv = this.playerVehicles[i];
      if (
        x >= pv.x - pv.width * 0.52 &&
        x <= pv.x + pv.width * 0.52 &&
        y >= pv.y - pv.height - 6 &&
        y <= pv.y + 8
      ) {
        return pv;
      }
    }
    return null;
  }

  private stepPlayerVehicles(dt: number, floorY: number) {
    for (const pv of this.playerVehicles) {
      if (pv.hornTimer > 0) pv.hornTimer = Math.max(0, pv.hornTimer - dt);
      if (pv.pinned) {
        pv.vx = 0;
        pv.vy = 0;
        continue;
      }

      const inWater = this.isInPoolWater(pv.x, pv.y);
      pv.vy += (inWater ? GRAVITY * 0.35 : GRAVITY) * dt;

      const maxSpd = pv.boost ? 760 : 480;
      const accel = pv.boost ? 1150 : 760;
      if (Math.abs(pv.throttle) > 0.04) {
        const targetVx = pv.throttle * maxSpd;
        pv.vx += Math.sign(targetVx - pv.vx) * Math.min(Math.abs(targetVx - pv.vx), accel * dt);
        pv.facing = pv.throttle > 0 ? 1 : -1;
      } else {
        pv.vx *= Math.pow(0.03, dt);
        if (Math.abs(pv.vx) < 4) pv.vx = 0;
      }

      pv.x += pv.vx * dt;
      pv.y += pv.vy * dt;
      pv.wheelRot += pv.vx * dt * 0.048;

      const localFloorY = Math.min(floorY, this.getFloorYAt(pv.x, pv.y));
      if (pv.y >= localFloorY) {
        pv.y = localFloorY;
        pv.vy = 0;
        pv.onGround = true;
      } else {
        pv.onGround = false;
      }

      const halfW = pv.width * 0.5;
      if (pv.x - halfW < this.worldMinX + 8) {
        pv.x = this.worldMinX + 8 + halfW;
        pv.vx = Math.max(0, pv.vx);
      } else if (pv.x + halfW > this.worldMaxX - 8) {
        pv.x = this.worldMaxX - 8 - halfW;
        pv.vx = Math.min(0, pv.vx);
      }

      // Ram characters if driving fast
      const speedAbs = Math.abs(pv.vx);
      if (speedAbs > 130 && pv.id !== this.draggedVehicleId) {
        const dir = pv.vx >= 0 ? 1 : -1;
        for (const c of this.characters) {
          if (c.removed || c.inToilet || (c.bonkedTimer ?? 0) > 0.7) continue;
          if (
            Math.abs(c.x - pv.x) < pv.width * 0.52 + 16 &&
            c.y >= pv.y - pv.height - 28 &&
            c.y <= pv.y + 12
          ) {
            soundEngine.playCarImpact();
            c.bonkedTimer = 1.05;
            this.applyNodeImpulse(c.ragdoll.head, dir * Math.min(28, speedAbs * 0.045), -5.5);
            this.applyNodeImpulse(c.ragdoll.torsoTop, dir * Math.min(32, speedAbs * 0.055), -6.5);
            this.applyNodeImpulse(c.ragdoll.hip, dir * Math.min(28, speedAbs * 0.045), -5.0);
            this.spawnBurst(c.x, c.y - 12, '#fde047', 8, 150);
            if (c.alive && !this.activeMods.has('god_mode')) {
              const dmg = Math.min(45, Math.round((speedAbs - 110) * 0.075));
              this.applyHeavyDamage(
                c,
                dmg,
                6,
                this.tr('Araç Çarpması', 'Vehicle Impact'),
                this.tr('Gövde', 'Torso'),
                this.tr('Hızlı araç çarpması', 'High-speed vehicle collision'),
                true
              );
              if (c.alive && c.anesthesiaTimer <= 0) {
                this.say(c, this.tr('AAHH! Araba çarptı!!', 'OUCH! Hit by a car!!'), 'panic', 2.0);
              }
            }
          }
        }
      }

      // Follow camera smoothly when player is actively driving a vehicle
      if (this.controlPanelVehicleId === pv.id && Math.abs(pv.vx) > 25) {
        this.camX += (pv.x - this.camX) * Math.min(1, dt * 6.5);
        this.clampCamera();
      }
    }
  }

  private applyStab(
    attacker: Character | null,
    victim: Character,
    damage: number,
    knockback: number,
    hitY?: number,
    fallbackDir: 1 | -1 = 1
  ) {
    const dir: 1 | -1 = attacker ? attacker.facing : fallbackDir;
    const zone = this.detectKnifeZone(victim, hitY);
    const actualDamage = 5; // Bıçak artık tüm vücut bölgeleri ve kafa için sadece -5 can götürür
    this.applyNodeImpulse(victim.ragdoll.torsoTop, dir * (knockback * 0.03), -1.8);
    this.applyNodeImpulse(victim.ragdoll.hip, dir * (knockback * 0.025), -1.2);
    victim.bleedingTimer = Math.max(victim.bleedingTimer, zone === 'stomach' ? 8.0 : zone === 'lung' ? 6.0 : 4.0);
    victim.stabWoundPart = zone;
    victim.holdingWound = true;
    victim.painTrembleTimer = 5.0;
    victim.painCryCooldown = 2.0;
    this.spawnFruitBlood(victim, victim.x, hitY ?? victim.y, 16, 180, 0.35);

    if (victim.weapon) {
      const dropped = this.spawnItem('weapon', victim.weapon, victim.x, victim.y - 12);
      dropped.vx = (Math.random() - 0.5) * 60;
      dropped.vy = -80;
      victim.weapon = null;
    }

    let causeLabel = this.tr('Meyve Bıçağı Yarası', 'Fruit Knife Stab Wound');
    let bodyPart = this.tr('Gövde', 'Torso');
    let injuryDesc = this.tr('Bıçak darbesi (-5 can)', 'Knife stab wound (-5 HP)');

    if (zone === 'head') {
      victim.bonkedTimer = 3.5;
      victim.emotion = 'shocked';
      causeLabel = this.tr('Kafa Bıçaklanması', 'Head Knife Wound');
      bodyPart = this.tr('Kafa', 'Head');
      injuryDesc = this.tr('Kafaya bıçak darbesi (-5 can) — başını tutarak acıdan titriyor', 'Head knife strike (-5 HP) — holding head and trembling in pain');
    } else if (zone === 'lung') {
      victim.lungsDamaged = true;
      victim.lungCoughTick = 0.05;
      victim.lungSuffocateTimer = 5.0;
      victim.noPurpleHypoxia = true;
      victim.airway = Math.min(victim.airway, 78);
      victim.emotion = 'choking';
      causeLabel = this.tr('Akciğer Bıçaklanması (Havasızlıktan Ölüm)', 'Lung Stab Wound (Asphyxiation)');
      bodyPart = this.tr('Göğüs / Akciğer', 'Chest / Lungs');
      injuryDesc = this.tr('Akciğere bıçak darbesi (-5 can) — meyve suyu öksürüğü ve nefes darlığı', 'Lung punctured (-5 HP) — coughing fruit juice');
    } else if (zone === 'stomach') {
      victim.stomachDamaged = true;
      victim.stomachVomitTick = 0.05;
      victim.emotion = 'sick';
      causeLabel = this.tr('Mide Bıçaklanması (Kanama)', 'Stomach Stab Wound');
      bodyPart = this.tr('Mide / Karın', 'Stomach / Abdomen');
      injuryDesc = this.tr('Mideye bıçak darbesi (-5 can) — kan kusma', 'Stomach punctured (-5 HP) — blood vomiting');
    } else {
      victim.footStabbed = true;
      victim.footSitX = undefined;
      victim.emotion = 'shocked';
      victim.backingAwayTimer = 0;
      victim.vx = 0;
      victim.cryTimer = Math.max(victim.cryTimer ?? 0, 15.0);
      victim.streamerScoldCooldown = 1.6;
      soundEngine.playCry();
      causeLabel = this.tr('Ayak Bıçaklanması', 'Foot Stab Wound');
      bodyPart = this.tr('Ayak / Alt Bacak', 'Foot / Lower Leg');
      injuryDesc = this.tr('Ayağa bıçak saplandı (-5 can) — ayağını tutarak titriyor', 'Foot stabbed (-5 HP) — holding foot & trembling');
    }

    this.applyHeavyDamage(victim, actualDamage, 14, causeLabel, bodyPart, injuryDesc, true);

    if (victim.alive && !victim.inAgony && victim.anesthesiaTimer <= 0) {
      const painCry = Math.random() < 0.5
        ? this.tr('AHH! acıttınnn!', 'AHH! That hurts so much!')
        : this.tr('ÜFF! ACIYOOOOR!', 'OOF! IT HURTS!');

      if (zone === 'head') {
        this.say(victim, painCry, 'panic', 3.0);
      } else if (zone === 'lung') {
        this.say(
          victim,
          Math.random() < 0.45
            ? painCry
            : this.tr('ÖHÖ ÖHÖ!! Akciğerime saplandı... nefes alamıyorum!!', "COUGH!! Punctured my lung... I can't breathe!!"),
          'panic',
          3.4
        );
      } else if (zone === 'stomach') {
        this.say(
          victim,
          Math.random() < 0.45
            ? painCry
            : this.tr('ÖĞĞHH! Midemden bıçaklandım!! Kan kusuyorum!', 'UGH! Stabbed in stomach!! Vomiting blood!'),
          'panic',
          3.4
        );
      } else {
        const hasStreamer = this.hasNearbyLivestreamer(victim, 420);
        this.say(
          victim,
          hasStreamer
            ? this.tr('Hey sen şu telefonu bırak!', 'Hey you, put down that phone!')
            : this.tr('Yardım edin yardım!', 'Help me, help!!'),
          'panic',
          3.5
        );
      }
    }
    this.logEvent(
      zone === 'head'
        ? this.tr(`${victim.name} kafasından bıçaklandı! (-5 can)`, `${victim.name} was stabbed in the head! (-5 HP)`)
        : zone === 'lung'
          ? this.tr(`${victim.name} akciğerinden bıçaklandı! (-5 can)`, `${victim.name} was stabbed in the lung! (-5 HP)`)
          : zone === 'stomach'
            ? this.tr(`${victim.name} midesinden bıçaklandı! (-5 can)`, `${victim.name} was stabbed in the stomach! (-5 HP)`)
            : this.tr(`${victim.name} ayağından bıçaklandı! (-5 can)`, `${victim.name} was stabbed in the foot! (-5 HP)`),
      'danger'
    );

    if (!victim.alive && (victim.blood <= 0 || victim.bloodCounter >= 30)) {
      this.logEvent(this.tr(`${victim.name} kan kaybından öldü!`, `${victim.name} died from blood loss!`), 'danger');
    }

    this.triggerNearbyQuietRetreat(victim.x, victim.y, attacker ? [attacker.id, victim.id] : [victim.id]);
    if (zone === 'foot' || !victim.alive) {
      this.alertNearbyShocked(victim, true, !victim.alive);
    }
    if (attacker) {
      this.escalateWanted(attacker, victim, !victim.alive);
      if (attacker.kind !== 'police' && (attacker.wantedLevel ?? 0) === 0) {
        this.dispatchPolice(attacker);
      }
    }
  }

  private triggerNearbyQuietRetreat(incidentX: number, incidentY: number, excludeIds: number[]) {
    for (const c of this.characters) {
      if (
        excludeIds.includes(c.id) ||
        !c.alive ||
        c.collapsed ||
        c.inAgony ||
        c.anesthesiaTimer > 0 ||
        c.footStabbed ||
        c.hasConjunctivitis ||
        (c.eyeBurnTimer ?? 0) > 0 ||
        c.carriedByCharId != null ||
        c.helpingTargetId != null ||
        c.kind === 'police' ||
        c.kind === 'guard' ||
        c.kind === 'cadet' ||
        c.kind === 'warden' ||
        c.hostileToId !== null ||
        c.removed
      ) {
        continue;
      }
      const dist = Math.hypot(c.x - incidentX, c.y - incidentY);
      if (dist < 330) {
        c.browsingPhone = false;
        c.backingAwayFromX = incidentX;
        c.backingAwayTimer = 2.8 + Math.random() * 1.2;
        c.facing = incidentX >= c.x ? 1 : -1;
      }
    }
  }

  private hasNearbyLivestreamer(c: Character, radius = 420): boolean {
    return this.characters.some(
      (o) =>
        o.id !== c.id &&
        o.alive &&
        !o.removed &&
        o.livestreaming &&
        o.anesthesiaTimer <= 0 &&
        Math.hypot(o.x - c.x, o.y - c.y) < radius
    );
  }

  private detonateBomb(it: WorldItem, sourceChar?: Character) {
    if (it.consumed) return;
    it.consumed = true;
    const ex = it.x;
    const ey = it.y;
    soundEngine.playExplosion();
    soundEngine.playShatter();
    this.explosions.push({
      id: this.nextId++,
      x: ex,
      y: ey,
      age: 0,
      duration: 1.05,
      scale: 0.24,
      maxScale: 2.6,
      angle: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * 7.8,
    });
    this.spawnBurst(ex, ey, '#f97316', 28, 360);
    this.spawnBurst(ex, ey, '#fde047', 16, 280);
    this.spawnBurst(ex, ey, '#334155', 14, 240);

    for (const other of this.items) {
      if (other.consumed || other.id === it.id) continue;
      const dist = Math.hypot(other.x - ex, other.y - ey);
      if (dist < 185) {
        if (other.kind === 'bomb') {
          this.detonateBomb(other, sourceChar);
          continue;
        }
        if (other.category === 'prop' && dist < 130) {
          other.hp -= 180;
          if (other.hp <= 0) {
            other.consumed = true;
            this.spawnBurst(other.x, other.y, '#92400e', 14, 240);
            continue;
          }
        }
        if (!other.pinned) {
          const ang = Math.atan2(other.y - ey, other.x - ex);
          const force = (1 - dist / 185) * 620 + 180;
          other.restingOnShelf = false;
          other.vx += Math.cos(ang) * force;
          other.vy += Math.sin(ang) * force - 260;
          other.angVel += (Math.random() - 0.5) * 24;
        }
      }
    }

    const blastRadius = 175;
    for (const c of this.characters) {
      if (c.removed) continue;
      const dist = Math.hypot(c.x - ex, c.y - ey);
      if (dist > blastRadius) continue;
      const r = c.ragdoll;
      const ang = Math.atan2(c.y - ey, c.x - ex);
      const ratio = Math.max(0.18, 1 - dist / blastRadius);
      const push = 16 * ratio + 6;
      const lift = -9 * ratio - 4;
      for (const n of [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR]) {
        this.applyNodeImpulse(n, Math.cos(ang) * push, Math.sin(ang) * push * 0.6 + lift);
      }
      if (!this.activeMods.has('god_mode')) {
        this.applyHeavyDamage(
          c,
          Math.round(55 * ratio + 15),
          20,
          this.tr('Bomba Patlaması', 'Bomb Explosion'),
          this.tr('Genel Vücut', 'Whole Body'),
          this.tr('Şiddetli bomba patlamasıyla savruldu ve yaralandı', 'Blasted and injured by explosive bomb detonation')
        );
      }
    }
    this.onExplosionEvent(ex, ey, 80);
  }

  private spawnHouseZoneContents(fy: number, greet: boolean) {
    const hx = this.houseMinX;
    const chairX = hx + 300;
    const lemon = this.spawnCharacter('lemon', chairX, fy - 58, {
      name: this.tr('Yayıncı Limon', 'Streamer Lemon'),
      browsingPhone: false,
    });
    lemon.isStreamerLemon = true;
    lemon.isSitting = true;
    lemon.sittingChairX = chairX;
    lemon.facing = 1;
    lemon.livestreaming = true;
    lemon.isTrendingStream = false;
    lemon.livestreamTimer = 999999;
    lemon.liveViewers = 420;
    lemon.emotion = 'happy';
    lemon.lemonActivity = 'gaming';
    lemon.lemonActivityTimer = 15.0;

    this.spawnCharacter('strawberry', hx - 165, fy - 60, {
      name: this.tr('Komşu Çilek', 'Neighbor Berry'),
    });
    this.spawnItem('prop', 'bomb', this.houseMaxX + 185, fy - 20);
    this.spawnItem('weapon', 'rpg', hx - 110, fy - 18);

    // Ready-to-eat Ramen & Drink right at Limon's desk/kitchen area!
    const readyRamen = this.spawnItem('food', 'ramen', hx + 465, fy - 58);
    readyRamen.vx = 0;
    readyRamen.vy = 0;
    const readyDrink = this.spawnItem('drink', 'cola', hx + 496, fy - 60);
    readyDrink.vx = 0;
    readyDrink.vy = 0;

    this.houseChatMessages = [
      { id: this.nextId++, user: 'LimonFan99', text: this.tr('Oyun oyna, hadi', 'Play the game, come on') },
      { id: this.nextId++, user: 'KokoGamer', text: this.tr('Hadi geç şu bölümü!', 'Beat this level already!') },
      { id: this.nextId++, user: 'ChatReis', text: this.tr('Selam chat iyi yayınlar', 'Hey chat good stream') },
    ];

    if (greet) {
      this.say(
        lemon,
        this.tr('Selam chat! Bugün canlı yayında efsane oyun oynuyoruz!', "Hey chat! Playing an epic game on stream today!"),
        'live',
        3.6
      );
    }
  }

  private onExplosionEvent(ex: number, ey: number, blastPower: number) {
    if (!this.hasHouseZone()) return;
    const nearAnyHouse = ex >= this.houseMinX - 550 && ex <= this.houseMaxX + 550;
    if (!nearAnyHouse) return;
    this.triggerHousePanicReaction();

    const floorY = this.floorY();
    const roofY = floorY - this.houseHeight;
    const nearHouse =
      ex >= this.houseMinX - 115 &&
      ex <= this.houseMaxX + 115 &&
      ey >= roofY - 120 &&
      ey <= floorY + 45;
    if (!nearHouse || this.houseRoofCollapsed) return;

    this.houseStructuralHp = Math.max(0, this.houseStructuralHp - blastPower);
    if (ex < this.houseMinX + 120) this.houseLeftWallBroken = true;
    if (ex > this.houseMaxX - 120) this.houseRightWallBroken = true;

    const directHit =
      ex >= this.houseMinX - 45 &&
      ex <= this.houseMaxX + 45 &&
      (blastPower >= 55 || Math.abs(ey - roofY) < 110);
    if (directHit || this.houseStructuralHp <= 0) {
      this.collapseHouse(ex);
    }
  }

  private pushHouseChat(user: string, text: string, panic = false) {
    this.houseChatMessages.push({ id: this.nextId++, user, text, panic });
    if (this.houseChatMessages.length > 5) {
      this.houseChatMessages.shift();
    }
  }

  private triggerHousePanicReaction() {
    if (!this.hasHouseZone()) return;
    const lemon = this.characters.find((c) => !c.removed && c.isStreamerLemon);
    if (lemon && !lemon.alive) return;
    this.housePanicTimer = 7.0;
    const panicChats =
      this.lang === 'en'
        ? [
            { u: 'LimonFan99', t: 'what happened?!' },
            { u: 'ChatReis', t: 'WAS THAT AN EXPLOSION?!' },
            { u: 'KokoGamer', t: 'WHAT JUST HAPPENED!!' },
            { u: 'CilekKral', t: 'RUN LEMON WATCH OUT!' },
          ]
        : [
            { u: 'LimonFan99', t: 'ne oldu?!' },
            { u: 'ChatReis', t: 'PATLAMA MI OLDU?!' },
            { u: 'KokoGamer', t: 'NOLDUUU NE OLDU!!' },
            { u: 'CilekKral', t: 'DIŞARI BAK LİMON!' },
          ];
    const p1 = panicChats[Math.floor(Math.random() * panicChats.length)];
    let p2 = panicChats[Math.floor(Math.random() * panicChats.length)];
    if (p2.t === p1.t) p2 = panicChats[(panicChats.indexOf(p1) + 1) % panicChats.length];
    this.pushHouseChat(p1.u, p1.t, true);
    this.pushHouseChat(p2.u, p2.t, true);

    if (lemon && lemon.alive && lemon.anesthesiaTimer <= 0) {
      lemon.emotion = 'shocked';
      lemon.shockedTimer = Math.max(lemon.shockedTimer, 4.5);
      const reactions =
        this.lang === 'en'
          ? [
              'WHAT IS HAPPENING OUTSIDE CHAT?! WAS THAT A BOMB?!',
              'CHAT DID YOU HEAR THAT?! THE WHOLE HOUSE SHOOK!!',
              'OMG EXPLOSION RIGHT OUTSIDE!! WHAT DO I DO CHAT?!',
            ]
          : [
              'CHAT NE OLUYOR DIŞARIDA?! PATLAMA MI OLDU?!',
              'DUYDUNUZ MU CHAT?! EV SALLANDI ÇOK KORKTUM!!',
              'EYVAH PATLAMA OLDU!! CHAT NE YAPAYIM BEN?!',
            ];
      this.say(lemon, reactions[Math.floor(Math.random() * reactions.length)], 'panic', 3.8);
    }
  }

  private collapseHouse(impactX?: number) {
    if (this.houseRoofCollapsed) return;
    const houseCenter = (this.houseMinX + this.houseMaxX) * 0.5;
    const hitX = impactX ?? houseCenter;
    this.houseRoofCollapsed = true;
    this.houseStructuralHp = 0;
    this.houseLeftWallBroken = true;
    this.houseRightWallBroken = true;
    this.houseRoofVy = 420;
    this.houseRoofAngle = hitX < houseCenter ? 0.08 : -0.08;
    this.housePanicTimer = 9.0;

    soundEngine.playExplosion();
    soundEngine.playShatter();
    soundEngine.playThud(1.3);

    const fy = this.floorY();
    const roofY = fy - this.houseHeight;
    for (let rx = this.houseMinX + 35; rx <= this.houseMaxX - 35; rx += 55) {
      this.spawnBurst(rx, roofY + 14, '#78350f', 7, 210);
      this.spawnBurst(rx, roofY + 14, '#94a3b8', 5, 180);
      for (let k = 0; k < 2; k++) {
        this.chunks.push({
          id: this.nextId++,
          x: rx + (Math.random() - 0.5) * 32,
          y: roofY + 10,
          vx: (Math.random() - 0.5) * 240,
          vy: 40 + Math.random() * 140,
          w: 14 + Math.floor(Math.random() * 14),
          h: 8 + Math.floor(Math.random() * 8),
          angle: Math.random() * Math.PI * 2,
          angVel: (Math.random() - 0.5) * 14,
          skinColor: k % 2 === 0 ? '#78350f' : '#475569',
          innerColor: '#94a3b8',
          seedColor: '#cbd5e1',
          life: 16,
          maxLife: 16,
        });
      }
    }

    this.pushHouseChat('ChatReis', this.tr('EV ÇÖKTÜ!! NE OLDU!!', 'HOUSE COLLAPSED!! WHAT HAPPENED!!'), true);
    this.pushHouseChat('LimonFan99', this.tr('LİMON İYİ MİSİN?!', 'LEMON ARE YOU OKAY?!'), true);
    this.logEvent(
      this.tr(
        '🏠💥 YAYINCI LİMON’UN EVİ BAŞINA ÇÖKTÜ! Çatı hızla aşağı düşüyor!',
        "🏠💥 STREAMER LEMON'S HOUSE COLLAPSED! The roof is crashing down!"
      ),
      'danger'
    );
  }

  private stepHouse(dt: number, floorY: number) {
    if (!this.hasHouseZone()) return;

    const hx = this.houseMinX;
    const chairX = hx + 300;
    const stoveX = hx + 115;

    if (this.housePanicTimer > 0) {
      this.housePanicTimer = Math.max(0, this.housePanicTimer - dt);
    }

    // Falling collapsed roof slams down onto Streamer Lemon & anyone indoors!
    if (this.houseRoofCollapsed && this.houseRoofYOffset < this.houseHeight - 62) {
      this.houseRoofVy += 1550 * dt;
      this.houseRoofYOffset += this.houseRoofVy * dt;
      if (this.houseRoofYOffset >= this.houseHeight - 62) {
        this.houseRoofYOffset = this.houseHeight - 62;
        this.houseRoofVy = 0;
        soundEngine.playThud(1.4);
        soundEngine.playShatter();
        for (let sx = this.houseMinX + 40; sx <= this.houseMaxX - 40; sx += 75) {
          this.spawnBurst(sx, floorY - 58, '#cbd5e1', 8, 190);
        }
        if (!this.houseRoofCrashApplied) {
          this.houseRoofCrashApplied = true;
          for (const c of this.characters) {
            if (c.removed || c.x < this.houseMinX - 10 || c.x > this.houseMaxX + 10) continue;
            if (c.y < floorY - this.houseHeight - 30) continue;
            c.isSitting = false;
            c.sittingChairX = undefined;
            const r = c.ragdoll;
            this.applyNodeImpulse(r.head, (Math.random() - 0.5) * 6, 14);
            this.applyNodeImpulse(r.torsoTop, (Math.random() - 0.5) * 8, 10);
            if (!this.activeMods.has('god_mode')) {
              c.bonkedTimer = Math.max(c.bonkedTimer ?? 0, 4.5);
              c.holdingWound = true;
              c.stabWoundPart = 'head';
              c.painTrembleTimer = Math.max(c.painTrembleTimer ?? 0, 4.5);
              c.painDamageTick = 0.85;
              this.addRealisticBruise(c, 'head', true, 24);
              this.applyHeavyDamage(
                c,
                24,
                20,
                this.tr('Çöken Ev Çatısı Çarpması', 'Collapsed House Roof Impact'),
                this.tr('Kafa / Üst Vücut', 'Head / Upper Body'),
                this.tr('Ev çatısı kafasına çöktü ve koyu morluk oluşturdu', 'House roof collapsed onto head leaving dark bruise'),
                true
              );
            }
            if (c.alive && c.anesthesiaTimer <= 0) {
              this.say(
                c,
                c.isStreamerLemon
                  ? this.tr('AAHH!! EV BAŞIMA ÇÖKTÜ!! CHAT İMDAT!!', 'AAHH!! THE ROOF FELL ON MY HEAD!! CHAT HELP!!')
                  : this.tr('AAHH! Çatı başımıza düştü!!', 'AAHH! The roof fell on us!!'),
                'panic',
                4.2
              );
            }
          }
        }
      }
    }

    const lemon = this.characters.find((c) => !c.removed && c.isStreamerLemon);

    // Game switches every 10s while Lemon is alive; freezes completely on the exact frame when Lemon dies!
    if (lemon && lemon.alive) {
      this.houseGameAnimTime += dt;
      this.houseGameSwitchTimer -= dt;
      if (this.houseGameSwitchTimer <= 0) {
        this.houseGameSwitchTimer = 10.0;
        this.houseGameType = (this.houseGameType + 1) % 5;
        if (
          lemon.anesthesiaTimer <= 0 &&
          !lemon.collapsed &&
          !lemon.inAgony &&
          lemon.lemonActivity === 'gaming' &&
          this.housePanicTimer <= 0
        ) {
          const isShooter = this.houseGameType === 1 || this.houseGameType === 3 || this.houseGameType === 4;
          this.say(
            lemon,
            isShooter
              ? this.tr('Chat şimdi efsane silahlı oyun açtım, headshot zamanı!', 'Chat switched to a shooter game, time for headshots!')
              : this.tr('Hadi chat başka oyuna geçiyoruz!', 'Switching to the next game, chat!'),
            'live',
            2.6
          );
        }
      }

      // Streamer Lemon Mukbang Cycle: periodically orders delivery OR walks to stove to cook himself!
      if (!this.houseRoofCollapsed && this.housePanicTimer <= 0 && !lemon.collapsed && !lemon.inAgony && lemon.anesthesiaTimer <= 0) {
        lemon.lemonActivityTimer = (lemon.lemonActivityTimer ?? 15.0) - dt;
        const act = lemon.lemonActivity ?? 'gaming';
        if (act === 'gaming' && lemon.lemonActivityTimer <= 0) {
          if (Math.random() < 0.5) {
            // Order Food Delivery -> spawns ramen + drink & enters Mukbang!
            lemon.lemonActivity = 'ordering';
            lemon.lemonActivityTimer = 3.0;
            this.say(
              lemon,
              this.tr('Chat çok acıktım, yemek sipariş ettim! Birazdan mukbang başlıyor!', 'Chat I am starving, ordered food delivery! Mukbang time soon!'),
              'live',
              3.2
            );
            this.pushHouseChat('LimonFan99', this.tr('Mukbang geliyorr!', 'Mukbang incoming!'), false);
          } else {
            // Cook Food Himself at kitchenette stove!
            lemon.lemonActivity = 'cooking';
            lemon.lemonActivityTimer = 5.5;
            lemon.isSitting = false;
            lemon.sittingChairX = undefined;
            this.say(
              lemon,
              this.tr('Bugün yemeği kendim yapıyorum chat! Ocağın başına geçelim!', 'Cooking my own meal today chat! Heading to the stove!'),
              'live',
              3.2
            );
          }
        } else if (act === 'ordering' && lemon.lemonActivityTimer <= 0) {
          const orderedFood = Math.random() < 0.65 ? 'ramen' : Math.random() < 0.5 ? 'burger' : 'fried_chicken';
          this.spawnItem('food', orderedFood, chairX + 46, floorY - 58);
          this.spawnItem('drink', 'cola', chairX + 76, floorY - 58);
          soundEngine.playBucketPop();
          lemon.lemonActivity = 'mukbang';
          lemon.lemonActivityTimer = 9.0;
          lemon.isSitting = true;
          lemon.sittingChairX = chairX;
          this.say(
            lemon,
            this.tr('Sipariş geldi!! Hadi MUKBANG yapalım chat, afiyet olsun!', 'Delivery arrived!! MUKBANG time chat, bon appetit!'),
            'live',
            3.5
          );
          this.pushHouseChat('ChatReis', this.tr('Afiyet olsun Limon!', 'Enjoy your meal Lemon!'), false);
        } else if (act === 'cooking') {
          if (Math.abs(lemon.x - stoveX) < 34 && Math.random() < 0.45) {
            this.particles.push({
              x: stoveX + (Math.random() - 0.5) * 14,
              y: floorY - 56,
              vx: (Math.random() - 0.5) * 18,
              vy: -42 - Math.random() * 24,
              size: 3,
              color: Math.random() > 0.4 ? '#f8fafc' : '#fbbf24',
              life: 0.55,
              maxLife: 0.55,
              gravity: -35,
            });
          }
          if (lemon.lemonActivityTimer <= 0) {
            this.spawnItem('food', 'ramen', chairX + 44, floorY - 58);
            this.spawnItem('drink', 'water', chairX + 74, floorY - 58);
            lemon.lemonActivity = 'mukbang';
            lemon.lemonActivityTimer = 9.0;
            this.say(
              lemon,
              this.tr('Mis gibi ev yapımı ramen pişti! Masaya geçip mukbang yapalım!', 'Homemade ramen is ready! Back to the desk for mukbang!'),
              'live',
              3.4
            );
          }
        } else if (act === 'mukbang') {
          if (Math.abs(lemon.x - chairX) < 42 && !lemon.isSitting) {
            lemon.isSitting = true;
            lemon.sittingChairX = chairX;
          }
          if (Math.random() < dt * 0.48 && lemon.isSitting) {
            soundEngine.playEat('ramen');
            lemon.hp = Math.min(lemon.maxHp, lemon.hp + 3);
            this.spawnBurst(lemon.ragdoll.head.x + 8, lemon.ragdoll.head.y + 4, '#fbbf24', 5, 70);
            if (!lemon.speech) {
              const mukLines =
                this.lang === 'en'
                  ? ['*Slurp* This ramen is SO good chat!!', '10/10 mukbang, look at this broth!']
                  : ['*Hüpürdetme* Çok lezzetli olmuş chat!!', 'Efsane mukbang, mis gibi sıcak ramen!'];
              this.say(lemon, mukLines[Math.floor(Math.random() * mukLines.length)], 'happy', 2.4);
            }
          }
          if (lemon.lemonActivityTimer <= 0) {
            lemon.lemonActivity = 'gaming';
            lemon.lemonActivityTimer = 18.0;
            this.say(
              lemon,
              this.tr('Doydum chat, şimdi tekrar oyunlara dönüyoruz!', 'Full now chat, back to gaming!'),
              'live',
              2.8
            );
          }
        }
      }
    } else if (lemon && !lemon.alive) {
      // Lemon died -> Game screen stays frozen, live viewers drop, chat posts disbelief reactions!
      if (!this.houseLemonDeathPosted) {
        this.houseLemonDeathPosted = true;
        this.housePanicTimer = Math.max(this.housePanicTimer, 10.0);
        this.pushHouseChat('LimonFan99', this.tr('Şaka yapma komik değilsin', 'Stop joking not funny'), true);
        this.pushHouseChat('ChatReis', this.tr('Kanka kalk şaka değil mi bu?!', 'Bro get up is this a prank?!'), true);
        this.pushHouseChat('KokoGamer', this.tr('Oyun ekranı dondu kımıldamıyor!', 'Game screen froze!'), true);
      }
      this.houseViewerDecayTimer -= dt;
      if (this.houseViewerDecayTimer <= 0) {
        this.houseViewerDecayTimer = 0.75;
        if ((lemon.liveViewers ?? 0) > 2) {
          lemon.liveViewers = Math.max(2, Math.floor((lemon.liveViewers ?? 0) * 0.84) - 5);
        }
      }
    }

    // Dual Upper Chat Monitor periodic messages (dead disbelief vs explosion panic vs normal gaming/mukbang!)
    this.houseChatTimer -= dt;
    if (this.houseChatTimer <= 0) {
      this.houseChatTimer = (lemon && !lemon.alive) || this.housePanicTimer > 0 ? 1.15 + Math.random() * 0.75 : 1.7 + Math.random() * 1.3;
      const users = ['LimonFan99', 'KokoGamer', 'CilekKral', 'PortakalYT', 'ChatReis', 'PixelAvcısı'];
      const user = users[Math.floor(Math.random() * users.length)];
      if (lemon && !lemon.alive) {
        const deadChatPool =
          this.lang === 'en'
            ? [
                'Stop joking, not funny',
                'Wait why is Lemon not moving?!',
                'Screen froze?! Is this a prank?!',
                'Dude wake up please...',
                'Viewers are leaving!!',
              ]
            : [
                'Şaka yapma komik değilsin',
                'Niye hareket etmiyor?!',
                'Ekran dondu bu şaka değil mi?!',
                'Lütfen kalk Limon...',
                'İzleyiciler çıkıyor!!',
              ];
        this.pushHouseChat(user, deadChatPool[Math.floor(Math.random() * deadChatPool.length)], true);
      } else if (this.housePanicTimer > 0 || this.houseRoofCollapsed) {
        const panicPool =
          this.lang === 'en'
            ? ['what happened?!', 'NO WAY WHAT WAS THAT', 'DID SOMETHING EXPLODE?!', 'ARE YOU OKAY LEMON?!', 'WHAT HAPPENED']
            : ['ne oldu', 'NOLDUUUU?!', 'PATLAMA MI OLDU?!', 'İYİ MİSİN LİMON?!', 'NE OLDU CHAT'];
        this.pushHouseChat(user, panicPool[Math.floor(Math.random() * panicPool.length)], true);
      } else if (lemon?.lemonActivity === 'mukbang') {
        const mukChatPool =
          this.lang === 'en'
            ? ['Looks delicious!', 'Enjoy your meal Lemon!', 'Slurp ASMR lol', 'Order some for me too!']
            : ['Afiyet olsun Limon!', 'Çok güzel duruyor!', 'Canım çekti bee', 'Mukbang kralı!!'];
        this.pushHouseChat(user, mukChatPool[Math.floor(Math.random() * mukChatPool.length)], false);
      } else {
        const normalPool =
          this.lang === 'en'
            ? ['Play the game, come on', 'Beat this boss already!', 'Go right go right!', 'GG nice move!', 'Focus on the game!!']
            : ['Oyun oyna, hadi', 'Hadi geç şu bölümü!', 'Sağdan zıpla Limon!', 'Oyuna odaklan hadi!', 'GG güzel oynuyon!'];
        this.pushHouseChat(user, normalPool[Math.floor(Math.random() * normalPool.length)], false);
      }
    }

    // Streamer Lemon ambient gaming commentary when safe and seated at desk
    this.houseStreamerTalkTimer -= dt;
    if (this.houseStreamerTalkTimer <= 0) {
      this.houseStreamerTalkTimer = 4.6 + Math.random() * 3.0;
      if (lemon && lemon.alive && !lemon.speech && !lemon.collapsed && !lemon.inAgony && lemon.anesthesiaTimer <= 0) {
        if (this.housePanicTimer <= 0 && !this.houseRoofCollapsed && lemon.isSitting && lemon.lemonActivity === 'gaming') {
          const gameLines =
            this.lang === 'en'
              ? [
                  'Chat watch me beat this level right now!',
                  'Wait chat why are you spamming play the game lol',
                  'Easy clutch for Streamer Lemon!!',
                ]
              : [
                  'Chat izleyin bu bölümü tek seferde geçiyorum!',
                  'Dur chat niye oyun oyna hadi yazıp duruyorsunuz haha!',
                  'Yayıncı Limon farkıyla efsane oynuyorum!!',
                ];
          this.say(lemon, gameLines[Math.floor(Math.random() * gameLines.length)], 'live', 3.0);
        }
      }
    }
  }

  private getMapStreetlightXs(visStart: number, visEnd: number): number[] {
    if (this.mapId === 'infinite_plaza') {
      const xs: number[] = [];
      const first = Math.floor(visStart / 720) * 720;
      for (let x = first; x <= visEnd; x += 720) {
        xs.push(x);
      }
      return xs;
    }
    if (this.mapId === 'train_station') {
      const xs = [110, 1140, 11960, 13260, 23740, this.houseMinX - 125, this.houseMaxX + 145];
      for (let x = 2200; x <= 23200; x += 1500) {
        if (Math.abs(x - 12640) > 780) xs.push(x);
      }
      return xs.filter((lx) => lx >= visStart - 160 && lx <= visEnd + 160);
    }
    if (this.mapId === 'plaza') return [-210, 320, 960, 1470];
    if (this.mapId === 'store') return [110, 1365];
    if (this.mapId === 'hospital') return [-45, 1345];
    if (this.mapId === 'pool') return [185, 1095];
    if (this.mapId === 'prison') return [-285, 1465];
    if (this.mapId === 'tower') return [105, 1185];
    if (this.mapId === 'stairs') return [-45, 1425];
    if (this.mapId === 'house') return [165, 1135];
    return [-160, 1440];
  }

  private drawStreetlightPoles(ctx: CanvasRenderingContext2D, visStart: number, visEnd: number, floorY: number, isNight: boolean) {
    const xs = this.getMapStreetlightXs(visStart, visEnd);
    for (const lx of xs) {
      const baseFloor = this.getFloorYAt(lx, floorY - 10);
      const poleH = 198;
      const topY = baseFloor - poleH;
      // Base pedestal
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(lx - 9, baseFloor - 14, 18, 14);
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx - 6, baseFloor - 22, 12, 8);
      // Pole shaft
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx - 3, topY, 6, poleH - 22);
      ctx.fillStyle = '#475569';
      ctx.fillRect(lx - 1, topY, 2, poleH - 22);
      // Crossbar & lantern cap
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(lx - 15, topY - 6, 30, 7);
      ctx.fillRect(lx - 11, topY - 11, 22, 5);
      // Lantern glass bulb
      ctx.fillStyle = isNight ? '#fb923c' : '#94a3b8';
      ctx.fillRect(lx - 9, topY + 1, 18, 9);
      if (isNight) {
        ctx.fillStyle = '#fed7aa';
        ctx.fillRect(lx - 5, topY + 2, 10, 5);
      }
    }
  }

  private drawStreetlightGlows(ctx: CanvasRenderingContext2D, visStart: number, visEnd: number, floorY: number, nightAlpha: number) {
    const isNight = !this.isDaytime() || nightAlpha > 0.14;
    if (!isNight) return;
    const glowStrength = Math.max(0.55, Math.min(1, nightAlpha * 1.25 + (!this.isDaytime() ? 0.72 : 0)));
    const xs = this.getMapStreetlightXs(visStart, visEnd);
    ctx.save();
    for (const lx of xs) {
      const baseFloor = this.getFloorYAt(lx, floorY - 10);
      const bulbY = baseFloor - 193;

      // Soft orange radial halo around lamp bulb
      const halo = ctx.createRadialGradient(lx, bulbY, 4, lx, bulbY, 72);
      halo.addColorStop(0, `rgba(254, 215, 170, ${(0.75 * glowStrength).toFixed(2)})`);
      halo.addColorStop(0.35, `rgba(251, 146, 60, ${(0.46 * glowStrength).toFixed(2)})`);
      halo.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, bulbY, 72, 0, Math.PI * 2);
      ctx.fill();

      // Downward warm orange streetlamp beam onto sidewalk
      const beamGrad = ctx.createLinearGradient(lx, bulbY, lx, baseFloor + 10);
      beamGrad.addColorStop(0, `rgba(251, 146, 60, ${(0.34 * glowStrength).toFixed(2)})`);
      beamGrad.addColorStop(0.7, `rgba(249, 115, 22, ${(0.16 * glowStrength).toFixed(2)})`);
      beamGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(lx - 11, bulbY + 4);
      ctx.lineTo(lx + 11, bulbY + 4);
      ctx.lineTo(lx + 110, baseFloor + 8);
      ctx.lineTo(lx - 110, baseFloor + 8);
      ctx.closePath();
      ctx.fill();

      // Warm orange ground pool
      const groundGlow = ctx.createRadialGradient(lx, baseFloor, 8, lx, baseFloor, 115);
      groundGlow.addColorStop(0, `rgba(251, 146, 60, ${(0.38 * glowStrength).toFixed(2)})`);
      groundGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = groundGlow;
      ctx.fillRect(lx - 115, baseFloor - 18, 230, 36);
    }
    ctx.restore();
  }

  private canOpenLivestream(c: Character): boolean {
    if (
      c.removed ||
      !c.alive ||
      c.collapsed ||
      c.inAgony ||
      c.anesthesiaTimer > 0 ||
      c.tasedTimer > 0 ||
      c.footStabbed ||
      c.hasConjunctivitis ||
      (c.eyeBurnTimer ?? 0) > 0 ||
      c.carriedByCharId != null ||
      c.helpingTargetId != null ||
      c.isFruitBeast ||
      // Never bed patients, stretcher patients, or police targets!
      (c.bedPose != null && c.bedPose !== 'none') ||
      c.bedId != null ||
      c.onStretcher ||
      (c.wantedLevel ?? 0) >= 1 ||
      c.isVillain ||
      c.arrested ||
      c.handcuffed ||
      c.wantedMasked
    ) {
      return false;
    }
    if (
      ['police', 'guard', 'cadet', 'warden', 'paramedic', 'doctor', 'builder', 'cashier', 'janitor'].includes(c.kind) ||
      c.isSwat
    ) {
      return false;
    }
    return true;
  }

  private spawnFruitBeast(focusX: number, focusY: number) {
    if (this.characters.some((o) => !o.removed && o.alive && o.isFruitBeast)) return;

    const minBound =
      this.mapId === 'store'
        ? this.storeMinX + 45
        : this.mapId === 'hospital'
          ? this.hospitalMinX + 45
          : this.mapId === 'prison'
            ? this.prisonMinX + 45
            : this.worldMinX + 55;
    const maxBound =
      this.mapId === 'store'
        ? this.storeMaxX - 45
        : this.mapId === 'hospital'
          ? this.hospitalMaxX - 45
          : this.mapId === 'prison'
            ? this.prisonIndoorMaxX - 45
            : this.worldMaxX - 55;

    const side = focusX > (minBound + maxBound) * 0.5 ? -1 : 1;
    const spawnOffset = this.mapId === 'hospital' || this.mapId === 'store' || this.mapId === 'prison' ? 230 : 340;
    const spawnX = Math.max(minBound, Math.min(maxBound, focusX + side * spawnOffset));
    const standX = Math.max(minBound + 20, Math.min(maxBound - 20, focusX + side * 95));
    const spawnFloorY = this.getFloorYAt(spawnX, focusY);
    const fbKind: FruitKind = Math.random() < 0.5 ? 'orange' : 'strawberry';
    const fb = this.spawnCharacter(fbKind, spawnX, spawnFloorY - 88, { name: 'FruitBeast', browsingPhone: false });
    fb.hasConjunctivitis = false;
    fb.browsingPhone = false;
    fb.livestreaming = false;
    fb.isFruitBeast = true;
    fb.fruitBeastStage = 'arriving';
    fb.fruitBeastTimer = 0;
    fb.searchTargetX = standX;
    fb.cameraRigX = null;
    fb.cameraRigY = null;
    fb.facing = standX >= fb.x ? 1 : -1;

    this.spawnBurst(fb.x, fb.y - 16, '#38bdf8', 16, 150);
    this.say(
      fb,
      this.tr('⚡ BEN FRUITBEAST! Efsane video çekmeye geldim!!', "⚡ I'M FRUITBEAST! Here to shoot an insane video!!"),
      'happy',
      3.4
    );
    this.logEvent(
      this.tr('⚡ FruitBeast (MrBeast) trend olay için kamerasıyla sahneye giriş yaptı!', '⚡ FruitBeast (MrBeast) entered the scene with a camera for the trending event!'),
      'good'
    );
  }

  private startLivestream(c: Character, targetId: number | null, duration = 12, forceReplace = false): boolean {
    if (!this.canOpenLivestream(c)) return false;
    if (forceReplace) {
      for (const o of this.characters) {
        if (o.id !== c.id && o.livestreaming) {
          o.livestreaming = false;
          o.isTrendingStream = false;
          o.livestreamTargetId = null;
        }
      }
    } else if (this.characters.some((o) => o.id !== c.id && !o.removed && o.alive && o.livestreaming)) {
      return false;
    }

    const goesTrending = Math.random() < 0.42;
    c.livestreaming = true;
    c.isTrendingStream = goesTrending;
    c.livestreamTargetId = targetId;
    c.livestreamTimer = goesTrending ? Math.max(duration, 18) : duration;
    c.liveViewers = goesTrending ? 100000 : 25 + Math.floor(Math.random() * 80);
    c.browsingPhone = false;
    c.backingAwayTimer = 0;

    if (goesTrending) {
      const target = targetId != null ? this.characters.find((t) => t.id === targetId && !t.removed) : null;
      const focusX = target ? target.x : c.x;
      const focusY = target ? target.y : c.y;
      this.spawnBurst(c.x, c.y - 34, '#facc15', 16, 150);
      this.logEvent(
        this.tr(
          `🔥 ${c.name} canlı yayını TREND OLDU! Anında 100.000 izleyici!`,
          `🔥 ${c.name}'s livestream went TRENDING! Instant 100,000 viewers!`
        ),
        'info'
      );
      if (Math.random() < 0.5) {
        this.spawnFruitBeast(focusX, focusY);
      }
    }
    return true;
  }

  private alertNearbyShocked(subject: Character, callLivestreamers: boolean, highLivestreamChance = false) {
    const evilSubject = this.isEvilAttacker(subject);
    const streamChance = highLivestreamChance ? 0.92 : 0.72;
    const fallbackCandidates: Character[] = [];
    let hasGlobalStreamer = this.characters.some((o) => !o.removed && o.alive && o.livestreaming);

    for (const c of this.characters) {
      if (
        c.id === subject.id ||
        !c.alive ||
        c.collapsed ||
        c.inAgony ||
        c.anesthesiaTimer > 0 ||
        c.footStabbed ||
        c.hasConjunctivitis ||
        (c.eyeBurnTimer ?? 0) > 0 ||
        c.carriedByCharId != null ||
        c.helpingTargetId != null ||
        c.isFruitBeast ||
        c.kind === 'police' ||
        c.kind === 'guard' ||
        c.kind === 'cadet' ||
        c.kind === 'warden' ||
        c.kind === 'paramedic' ||
        c.kind === 'doctor' ||
        c.removed
      ) {
        continue;
      }
      const dist = Math.hypot(c.x - subject.x, c.y - subject.y);
      if (dist < 480) {
        c.facing = subject.x > c.x ? 1 : -1;
        c.browsingPhone = false;
        if (evilSubject && subject.alive) {
          // Never shout "Call an ambulance!" for living evil shotgun/knife attackers — laugh & mock instead!
          c.shockedTimer = 0;
          c.emotion = 'happy';
          const mockPool = MOCK_VILLAIN_LINES_MAP[this.lang];
          this.say(c, mockPool[Math.floor(Math.random() * mockPool.length)], 'happy', 3.0);
        } else {
          c.shockedTimer = 4.5;
          c.emotion = 'shocked';
          if (
            callLivestreamers &&
            !hasGlobalStreamer &&
            this.canOpenLivestream(c) &&
            Math.random() < streamChance &&
            this.startLivestream(c, subject.id, highLivestreamChance ? 14 : 10)
          ) {
            hasGlobalStreamer = true;
            if (c.isTrendingStream) {
              this.say(
                c,
                this.tr('🔥 TREND OLDUK!! CANLI YAYIN ANINDA 100.000 İZLEYİCİ!!', '🔥 WE ARE TRENDING!! 100,000 LIVE VIEWERS INSTANTLY!!'),
                'live',
                3.6
              );
            } else {
              const pool = LIVE_LINES_MAP[this.lang];
              const corpseLine = !subject.alive
                ? this.tr('🔴 CANLI YAYIN! Yerde biri yatıyor, hemen izleyin!!', '🔴 LIVE! Someone is down right here, tune in!!')
                : pool[Math.floor(Math.random() * pool.length)];
              this.say(c, corpseLine, 'live', 3.4);
            }
          } else {
            fallbackCandidates.push(c);
            if (!c.speech) {
              const pool = SHOCK_LINES_MAP[this.lang];
              this.say(c, pool[Math.floor(Math.random() * pool.length)], 'panic', 2.8);
            }
          }
        }
      }
    }
    // Guarantee strictly 1 nearby eligible person starts livestreaming on foot-injury / corpse events if nobody is streaming yet
    if (callLivestreamers && highLivestreamChance && !evilSubject && !hasGlobalStreamer) {
      for (const c of fallbackCandidates) {
        if (this.startLivestream(c, subject.id, 14)) {
          if (c.isTrendingStream) {
            this.say(
              c,
              this.tr('🔥 TREND OLDUK!! CANLI YAYIN ANINDA 100.000 İZLEYİCİ!!', '🔥 WE ARE TRENDING!! 100,000 LIVE VIEWERS INSTANTLY!!'),
              'live',
              3.6
            );
          } else {
            const pool = LIVE_LINES_MAP[this.lang];
            this.say(c, pool[Math.floor(Math.random() * pool.length)], 'live', 3.4);
          }
          break;
        }
      }
    }
  }

  public spawnBurst(x: number, y: number, color: string, count: number, speed: number, sticky = false) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        size: 3 + Math.floor(Math.random() * 4),
        color,
        life: sticky ? 6.5 : 0.7 + Math.random() * 0.6,
        maxLife: sticky ? 6.5 : 1.3,
        gravity: 650,
        sticky,
      });
    }
  }

  private getRagdollNode(c: Character, part: RagdollPart): RagdollNode {
    if (part === 'head') return c.ragdoll.head;
    if (part === 'hand') return c.ragdoll.hand;
    if (part === 'footL') return c.ragdoll.footL;
    if (part === 'footR') return c.ragdoll.footR;
    return c.ragdoll.torsoTop;
  }

  private findCharacterPartAt(x: number, y: number): { char: Character; part: RagdollPart } | null {
    for (let i = this.characters.length - 1; i >= 0; i--) {
      const c = this.characters[i];
      if (c.removed) continue;
      const r = c.ragdoll;
      // Prioritize grabbing the knife hand directly when holding a knife!
      if (c.weapon === 'knife' && c.alive && !c.handcuffed) {
        const knifeTipDist = Math.hypot(x - (r.hand.x + c.facing * 12), y - r.hand.y);
        const handDist = Math.hypot(x - r.hand.x, y - r.hand.y);
        if (knifeTipDist <= 34 || handDist <= 32) {
          return { char: c, part: 'hand' };
        }
      }
      const candidates: { part: RagdollPart; nx: number; ny: number; rad: number }[] = [
        { part: 'footL', nx: r.footL.x, ny: r.footL.y, rad: 22 },
        { part: 'footR', nx: r.footR.x, ny: r.footR.y, rad: 22 },
        { part: 'hand', nx: r.hand.x, ny: r.hand.y, rad: 26 },
        { part: 'head', nx: r.head.x, ny: r.head.y, rad: 28 },
        { part: 'torso', nx: (r.torsoTop.x + r.hip.x) * 0.5, ny: (r.torsoTop.y + r.hip.y) * 0.5, rad: 34 },
      ];
      let best: { part: RagdollPart; dist: number } | null = null;
      for (const cand of candidates) {
        const d = Math.hypot(x - cand.nx, y - cand.ny);
        if (d <= cand.rad && (!best || d < best.dist)) {
          best = { part: cand.part, dist: d };
        }
      }
      if (best) return { char: c, part: best.part };
    }
    return null;
  }

  private findCharacterAt(x: number, y: number): Character | undefined {
    const hit = this.findCharacterPartAt(x, y);
    if (hit) return hit.char;
    for (let i = this.characters.length - 1; i >= 0; i--) {
      const c = this.characters[i];
      if (c.removed) continue;
      const halfW = c.collapsed || c.inAgony ? 54 : 36;
      const halfH = c.collapsed || c.inAgony ? 32 : 60;
      if (Math.abs(x - c.x) <= halfW && Math.abs(y - c.y) <= halfH) {
        return c;
      }
    }
    return undefined;
  }

  private findItemAt(x: number, y: number): WorldItem | undefined {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (it.consumed) continue;
      if (Math.abs(x - it.x) <= it.width * 0.9 && Math.abs(y - it.y) <= it.height * 0.9) {
        return it;
      }
    }
    return undefined;
  }

  private findGearBodyMatch(item: WorldItem): Character | undefined {
    if (item.category !== 'gear') return undefined;
    for (let i = this.characters.length - 1; i >= 0; i--) {
      const c = this.characters[i];
      if (c.removed || !c.alive) continue;
      const r = c.ragdoll;
      if (item.kind === 'banana_peel') {
        if (
          Math.hypot(item.x - r.footL.x, item.y - r.footL.y) < 30 ||
          Math.hypot(item.x - r.footR.x, item.y - r.footR.y) < 30 ||
          Math.hypot(item.x - r.hip.x, item.y - r.hip.y) < 32
        ) {
          return c;
        }
      } else if (item.kind === 'pompom_hat') {
        if (Math.hypot(item.x - r.head.x, item.y - r.head.y) < 42) return c;
      } else if (item.kind === 'tshirt' || item.kind === 'warm_jacket') {
        const torsoCX = (r.torsoTop.x + r.hip.x) * 0.5;
        const torsoCY = (r.torsoTop.y + r.hip.y) * 0.5;
        if (
          Math.hypot(item.x - r.torsoTop.x, item.y - r.torsoTop.y) < 40 ||
          Math.hypot(item.x - torsoCX, item.y - torsoCY) < 42
        ) {
          return c;
        }
      } else if (item.kind === 'pants') {
        const legLX = (r.hip.x + r.footL.x) * 0.5;
        const legLY = (r.hip.y + r.footL.y) * 0.5;
        const legRX = (r.hip.x + r.footR.x) * 0.5;
        const legRY = (r.hip.y + r.footR.y) * 0.5;
        if (
          Math.hypot(item.x - r.hip.x, item.y - r.hip.y) < 40 ||
          Math.hypot(item.x - legLX, item.y - legLY) < 38 ||
          Math.hypot(item.x - legRX, item.y - legRY) < 38 ||
          Math.hypot(item.x - r.footL.x, item.y - r.footL.y) < 36 ||
          Math.hypot(item.x - r.footR.x, item.y - r.footR.y) < 36
        ) {
          return c;
        }
      } else {
        if (
          Math.hypot(item.x - r.head.x, item.y - r.head.y) < 40 ||
          Math.hypot(item.x - r.torsoTop.x, item.y - r.torsoTop.y) < 40 ||
          Math.hypot(item.x - r.hand.x, item.y - r.hand.y) < 40
        ) {
          return c;
        }
      }
    }
    return undefined;
  }

  private findRopeEndpointAt(x: number, y: number): RopeEndpoint {
    const partHit = this.findCharacterPartAt(x, y);
    if (partHit) {
      const node = this.getRagdollNode(partHit.char, partHit.part);
      return { kind: 'char', id: partHit.char.id, part: partHit.part, x: node.x, y: node.y };
    }
    const itemHit = this.findItemAt(x, y);
    if (itemHit) {
      return { kind: 'item', id: itemHit.id, x: itemHit.x, y: itemHit.y };
    }
    return { kind: 'world', id: 0, x, y };
  }

  private resolveRopeEndpointPos(ep: RopeEndpoint): { x: number; y: number } | null {
    if (ep.kind === 'world') {
      return { x: ep.x, y: ep.y };
    }
    if (ep.kind === 'item') {
      const it = this.items.find((i) => i.id === ep.id && !i.consumed);
      return it ? { x: it.x, y: it.y } : null;
    }
    const ch = this.characters.find((c) => c.id === ep.id && !c.removed);
    if (!ch) return null;
    const node = this.getRagdollNode(ch, ep.part ?? 'torso');
    return { x: node.x, y: node.y };
  }

  private findRopeNear(x: number, y: number): RopeLink | undefined {
    for (let i = this.ropes.length - 1; i >= 0; i--) {
      const r = this.ropes[i];
      const p1 = this.resolveRopeEndpointPos(r.a);
      const p2 = this.resolveRopeEndpointPos(r.b);
      if (!p1 || !p2) continue;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const lenSq = dx * dx + dy * dy;
      const t = lenSq > 0.001 ? Math.max(0, Math.min(1, ((x - p1.x) * dx + (y - p1.y) * dy) / lenSq)) : 0;
      const px = p1.x + t * dx;
      const py = p1.y + t * dy;
      if (Math.hypot(x - px, y - py) <= 14) {
        return r;
      }
    }
    return undefined;
  }

  public togglePinSelected() {
    if (this.selectedItemIds.size === 0) return;
    const items = this.items.filter((i) => !i.consumed && this.selectedItemIds.has(i.id));
    if (items.length === 0) return;
    const allPinned = items.every((i) => i.pinned);
    const nextPinned = !allPinned;
    for (const it of items) {
      it.pinned = nextPinned;
      it.vx = 0;
      it.vy = 0;
      it.angVel = 0;
    }
    soundEngine.playClickToggle(nextPinned);
    this.logEvent(
      nextPinned
        ? this.tr(`${items.length} seçili eşya sabitlendi.`, `Pinned ${items.length} selected items.`)
        : this.tr(`${items.length} seçili eşyanın sabitlemesi kaldırıldı.`, `Unpinned ${items.length} selected items.`),
      'info'
    );
  }

  public deleteSelected() {
    if (this.selectedItemIds.size === 0) return;
    const ids = new Set(this.selectedItemIds);
    for (const it of this.items) {
      if (ids.has(it.id)) {
        it.consumed = true;
        this.spawnBurst(it.x, it.y, '#94a3b8', 6, 90);
      }
    }
    this.ropes = this.ropes.filter(
      (r) =>
        !(r.a.kind === 'item' && ids.has(r.a.id)) &&
        !(r.b.kind === 'item' && ids.has(r.b.id))
    );
    this.selectedItemIds.clear();
  }

  public clearSelection() {
    this.selectedItemIds.clear();
    this.selectionRect = null;
  }

  public getBuildSlots(): (SavedBuildSlot | null)[] {
    try {
      const raw = window.localStorage.getItem(this.BUILD_STORAGE_KEY);
      if (!raw) return [null, null, null, null, null];
      const parsed = JSON.parse(raw) as (SavedBuildSlot | null)[];
      return [0, 1, 2, 3, 4].map((idx) => parsed[idx] ?? null);
    } catch {
      return [null, null, null, null, null];
    }
  }

  private writeBuildSlots(slots: (SavedBuildSlot | null)[]) {
    try {
      window.localStorage.setItem(this.BUILD_STORAGE_KEY, JSON.stringify(slots));
    } catch {
      // ignore storage quota failures
    }
  }

  public saveBuildSlot(slotIdx: number) {
    if (slotIdx < 0 || slotIdx > 4) return;
    const pool =
      this.selectedItemIds.size > 0
        ? this.items.filter((i) => !i.consumed && this.selectedItemIds.has(i.id))
        : this.items.filter((i) => !i.consumed && !i.restingOnShelf);
    if (pool.length === 0) {
      this.logEvent(
        this.tr('Kaydedilecek eşya bulunamadı! Önce eşya yerleştirin veya seçin.', 'No items to save! Place or select items first.'),
        'info'
      );
      return;
    }

    const avgX = pool.reduce((sum, i) => sum + i.x, 0) / pool.length;
    const avgY = pool.reduce((sum, i) => sum + i.y, 0) / pool.length;
    const indexById = new Map<number, number>();
    const savedItems: SavedBuildItem[] = pool.map((it, idx) => {
      indexById.set(it.id, idx);
      return {
        category: it.category,
        kind: it.kind,
        dx: Math.round(it.x - avgX),
        dy: Math.round(it.y - avgY),
        width: it.width,
        height: it.height,
        angle: Number(it.angle.toFixed(3)),
        pinned: Boolean(it.pinned),
        powered: it.powered,
        packColor: it.packColor,
      };
    });

    const savedRopes: SavedBuildRope[] = [];
    for (const r of this.ropes) {
      const aOk = (r.a.kind === 'item' && indexById.has(r.a.id)) || r.a.kind === 'world';
      const bOk = (r.b.kind === 'item' && indexById.has(r.b.id)) || r.b.kind === 'world';
      if (!aOk || !bOk) continue;
      if (r.a.kind === 'world' && r.b.kind === 'world') continue;

      savedRopes.push({
        aType: r.a.kind === 'world' ? 'world' : 'item',
        aItemIndex: r.a.kind === 'item' ? indexById.get(r.a.id) : undefined,
        aDx: r.a.kind === 'world' ? Math.round(r.a.x - avgX) : undefined,
        aDy: r.a.kind === 'world' ? Math.round(r.a.y - avgY) : undefined,
        bType: r.b.kind === 'world' ? 'world' : 'item',
        bItemIndex: r.b.kind === 'item' ? indexById.get(r.b.id) : undefined,
        bDx: r.b.kind === 'world' ? Math.round(r.b.x - avgX) : undefined,
        bDy: r.b.kind === 'world' ? Math.round(r.b.y - avgY) : undefined,
        restLength: Math.round(r.restLength),
        color: r.color,
      });
    }

    const slots = this.getBuildSlots();
    slots[slotIdx] = {
      slot: slotIdx + 1,
      name: `Slot ${slotIdx + 1}`,
      savedAt: Date.now(),
      items: savedItems,
      ropes: savedRopes,
    };
    this.writeBuildSlots(slots);
    soundEngine.playClickToggle(true);
    this.logEvent(
      this.tr(
        `Yapı Kayıt Slotu ${slotIdx + 1} kaydedildi (${savedItems.length} eşya, ${savedRopes.length} ip)!`,
        `Saved ${savedItems.length} items & ${savedRopes.length} ropes to Build Slot ${slotIdx + 1}!`
      ),
      'good'
    );
  }

  public loadBuildSlot(slotIdx: number) {
    if (slotIdx < 0 || slotIdx > 4) return;
    const slots = this.getBuildSlots();
    const slot = slots[slotIdx];
    if (!slot || slot.items.length === 0) return;

    const center = this.screenToWorld(this.width * 0.5, this.height * 0.5);
    const maxDy = Math.max(...slot.items.map((i) => i.dy));
    const groundY = this.getFloorYAt(center.x) - 36;
    const anchorY = Math.min(center.y, groundY - maxDy);

    const spawned: WorldItem[] = [];
    this.selectedItemIds.clear();
    for (const si of slot.items) {
      const it = this.spawnItem(si.category, si.kind, center.x + si.dx, anchorY + si.dy);
      it.vx = 0;
      it.vy = 0;
      it.angVel = 0;
      it.angle = si.angle ?? 0;
      it.pinned = Boolean(si.pinned);
      if (si.powered !== undefined) it.powered = si.powered;
      if (si.packColor) it.packColor = si.packColor;
      spawned.push(it);
      this.selectedItemIds.add(it.id);
    }

    for (const sr of slot.ropes) {
      let aEp: RopeEndpoint | null = null;
      let bEp: RopeEndpoint | null = null;
      if (sr.aType === 'world') {
        aEp = { kind: 'world', id: 0, x: center.x + (sr.aDx ?? 0), y: anchorY + (sr.aDy ?? 0) };
      } else if (sr.aItemIndex !== undefined && spawned[sr.aItemIndex]) {
        const a = spawned[sr.aItemIndex];
        aEp = { kind: 'item', id: a.id, x: a.x, y: a.y };
      }
      if (sr.bType === 'world') {
        bEp = { kind: 'world', id: 0, x: center.x + (sr.bDx ?? 0), y: anchorY + (sr.bDy ?? 0) };
      } else if (sr.bItemIndex !== undefined && spawned[sr.bItemIndex]) {
        const b = spawned[sr.bItemIndex];
        bEp = { kind: 'item', id: b.id, x: b.x, y: b.y };
      }
      if (!aEp || !bEp) continue;
      this.ropes.push({
        id: this.nextId++,
        a: aEp,
        b: bEp,
        restLength: sr.restLength,
        color: sr.color,
      });
    }

    soundEngine.playRopeTie();
    this.spawnBurst(center.x, anchorY, '#38bdf8', 14, 140);
    this.logEvent(
      this.tr(
        `Slot ${slotIdx + 1} yüklendi (${spawned.length} eşya sahneye yerleştirildi ve seçildi)!`,
        `Loaded Slot ${slotIdx + 1} (${spawned.length} items placed & selected)!`
      ),
      'good'
    );
  }

  public clearBuildSlot(slotIdx: number) {
    if (slotIdx < 0 || slotIdx > 4) return;
    const slots = this.getBuildSlots();
    slots[slotIdx] = null;
    this.writeBuildSlots(slots);
    soundEngine.playClickToggle(false);
  }

  // Pointer Events (sx, sy are logical 1280x720 viewport coordinates)
  public onPointerDown(sx: number, sy: number, forcePan = false, shiftKey = false) {
    soundEngine.unlock();
    this.mouseX = sx;
    this.mouseY = sy;
    this.mouseDown = true;
    this.pointerDownScreenX = sx;
    this.pointerDownScreenY = sy;
    this.pointerMovedDist = 0;
    this.panPrevScreenX = sx;
    this.panPrevScreenY = sy;

    if (forcePan || this.toolMode === 'pan') {
      this.contextTargetRef = null;
      this.panning = true;
      return;
    }

    const { x, y } = this.screenToWorld(sx, sy);
    this.dragPrevX = x;
    this.dragPrevY = y;
    this.dragVelX = 0;
    this.dragVelY = 0;
    this.dragLastTime = performance.now();

    // Direct in-world X-Ray machine button click inside Floor 2 X-Ray Room
    if (this.mapId === 'hospital') {
      const f2Y = this.getHospitalFloorY(2);
      if (x >= 642 && x <= 764 && y >= f2Y - 104 && y <= f2Y - 64) {
        this.triggerXRay();
        return;
      }
    }

    // Touch-to-open/close Prison Cell Door top latch sign directly in Prison Map
    if (this.mapId === 'prison') {
      const fy = this.floorY();
      for (const cell of this.prisonCells) {
        if (x >= cell.minX + 10 && x <= cell.maxX - 10 && y >= fy - 216 && y <= fy - 160) {
          this.togglePrisonCell(cell);
          return;
        }
      }
    }

    if (this.toolMode === 'rope') {
      const start = this.findRopeEndpointAt(x, y);
      this.ropeDraft = { start, curX: x, curY: y };
      return;
    }

    if (this.toolMode === 'select' || (this.toolMode === 'drag' && shiftKey)) {
      const hitItem = this.findItemAt(x, y);
      if (hitItem && this.selectedItemIds.has(hitItem.id) && !shiftKey) {
        hitItem.restingOnShelf = false;
        this.draggedItemId = hitItem.id;
        this.draggingGroup = true;
        return;
      }
      this.selectionRect = { x1: x, y1: y, x2: x, y2: y };
      return;
    }

    if (this.toolMode === 'spawn' || this.toolMode === 'feed') {
      const hitGear = this.findItemAt(x, y);
      if (hitGear && hitGear.category === 'gear') {
        hitGear.restingOnShelf = false;
        this.draggedItemId = hitGear.id;
        this.draggingGroup = false;
        this.stickyActivity = null;
        return;
      }
    }

    if (this.toolMode === 'drag') {
      const hit = this.findCharacterPartAt(x, y);
      if (hit) {
        this.draggedCharId = hit.char.id;
        this.draggedPart = hit.part;
        hit.char.grabbedPart = hit.part;
        hit.char.onStretcher = false;
        hit.char.stretcherCarrierId = null;
        hit.char.carriedByCharId = null;
        hit.char.footSitX = undefined;
        hit.char.browsingPhone = false;
        if (hit.part === 'hand') {
          this.stickyActivity = { kind: 'char_hand', id: hit.char.id, timer: 6.5 };
        } else {
          this.stickyActivity = null;
        }
        const node = this.getRagdollNode(hit.char, hit.part);
        node.x = x;
        node.y = y;
        node.oldX = x;
        node.oldY = y;
        return;
      }
      const hitVeh = this.findPlayerVehicleAt(x, y);
      if (hitVeh) {
        this.draggedVehicleId = hitVeh.id;
        this.stickyActivity = null;
        return;
      }
      const it = this.findItemAt(x, y);
      if (it) {
        it.restingOnShelf = false;
        this.draggedItemId = it.id;
        this.draggingGroup = this.selectedItemIds.has(it.id) && this.selectedItemIds.size > 1;
        if (it.category === 'weapon') {
          this.stickyActivity = { kind: 'loose_weapon', id: it.id, timer: 6.5 };
        } else {
          this.stickyActivity = null;
        }
        return;
      }
      this.stickyActivity = null;
      this.panning = true;
    }
  }

  public getActivityPrompt(): ActivityPrompt | null {
    // 1. Currently dragging a character's hand
    if (this.draggedCharId !== null && this.draggedPart === 'hand') {
      const c = this.characters.find((ch) => ch.id === this.draggedCharId && !ch.removed && ch.alive);
      if (c) {
        if (c.weapon) {
          return {
            mode: 'fire_weapon',
            label:
              c.weapon === 'knife'
                ? this.tr('Sapla', 'Slash')
                : c.weapon === 'molotov'
                  ? this.tr('Fırlat (Yak)', 'Throw (Ignite)')
                  : c.weapon === 'fire_extinguisher'
                    ? this.tr('Söndür', 'Spray')
                    : this.tr('Ateş Et', 'Fire'),
            weaponKind: c.weapon,
            charId: c.id,
          };
        }
        const nearWep = this.findNearestLooseWeapon(c.ragdoll.hand.x, c.ragdoll.hand.y, 320);
        if (nearWep) {
          return {
            mode: 'equip_weapon',
            label: this.tr('Silahı Al', 'Grab Weapon'),
            weaponKind: nearWep.kind as WeaponKind,
            charId: c.id,
            itemId: nearWep.id,
          };
        }
      }
    }

    // 2. Currently dragging a loose weapon item
    if (this.draggedItemId !== null) {
      const it = this.items.find((i) => i.id === this.draggedItemId && !i.consumed && i.category === 'weapon');
      if (it) {
        return {
          mode: 'fire_weapon',
          label:
            it.kind === 'knife'
              ? this.tr('Sapla', 'Slash')
              : it.kind === 'pan' || it.kind === 'baton'
                ? this.tr('Vur', 'Strike')
                : it.kind === 'molotov'
                  ? this.tr('Patlat / Yak', 'Detonate')
                  : it.kind === 'fire_extinguisher'
                    ? this.tr('Söndür', 'Spray')
                    : this.tr('Ateş Et', 'Fire'),
          weaponKind: it.kind as WeaponKind,
          itemId: it.id,
        };
      }
    }

    // 3. Sticky prompt after releasing hand/weapon (allows single-pointer mouse click on activity buttons!)
    if (this.stickyActivity) {
      if (this.stickyActivity.kind === 'char_hand') {
        const c = this.characters.find((ch) => ch.id === this.stickyActivity!.id && !ch.removed && ch.alive);
        if (c) {
          if (c.weapon) {
            return {
              mode: 'fire_weapon',
              label:
                c.weapon === 'knife'
                  ? this.tr('Sapla', 'Slash')
                  : c.weapon === 'pan' || c.weapon === 'baton'
                    ? this.tr('Vur', 'Strike')
                    : c.weapon === 'molotov'
                      ? this.tr('Fırlat (Yak)', 'Throw (Ignite)')
                      : c.weapon === 'fire_extinguisher'
                        ? this.tr('Söndür', 'Spray')
                        : this.tr('Ateş Et', 'Fire'),
              weaponKind: c.weapon,
              charId: c.id,
              isSticky: true,
            };
          }
          const nearWep = this.findNearestLooseWeapon(c.ragdoll.hand.x, c.ragdoll.hand.y, 320);
          if (nearWep) {
            return {
              mode: 'equip_weapon',
              label: this.tr('Silahı Al', 'Grab Weapon'),
              weaponKind: nearWep.kind as WeaponKind,
              charId: c.id,
              itemId: nearWep.id,
              isSticky: true,
            };
          }
        }
      } else if (this.stickyActivity.kind === 'loose_weapon') {
        const it = this.items.find((i) => i.id === this.stickyActivity!.id && !i.consumed && i.category === 'weapon');
        if (it) {
          return {
            mode: 'fire_weapon',
            label:
              it.kind === 'knife'
                ? this.tr('Sapla', 'Slash')
                : it.kind === 'pan' || it.kind === 'baton'
                  ? this.tr('Vur', 'Strike')
                  : it.kind === 'molotov'
                    ? this.tr('Patlat / Yak', 'Detonate')
                    : it.kind === 'fire_extinguisher'
                      ? this.tr('Söndür', 'Spray')
                      : this.tr('Ateş Et', 'Fire'),
            weaponKind: it.kind as WeaponKind,
            itemId: it.id,
            isSticky: true,
          };
        }
      }
    }

    return null;
  }

  private findNearestLooseWeapon(x: number, y: number, maxDist: number): WorldItem | null {
    let best: WorldItem | null = null;
    let bestD = maxDist;
    for (const it of this.items) {
      if (it.consumed || it.category !== 'weapon') continue;
      const d = Math.hypot(it.x - x, it.y - y);
      if (d < bestD) {
        bestD = d;
        best = it;
      }
    }
    return best;
  }

  public triggerActivityAction() {
    const prompt = this.getActivityPrompt();
    if (!prompt) return;

    if (prompt.mode === 'equip_weapon' && prompt.charId != null && prompt.itemId != null) {
      const c = this.characters.find((ch) => ch.id === prompt.charId && !ch.removed && ch.alive);
      const it = this.items.find((i) => i.id === prompt.itemId && !i.consumed && i.category === 'weapon');
      if (c && it) {
        it.consumed = true;
        c.weapon = it.kind as WeaponKind;
        if (
          (c.weapon === 'shotgun' || c.weapon === 'knife') &&
          c.kind !== 'police' &&
          c.kind !== 'guard' &&
          c.kind !== 'warden' &&
          !c.isSwat
        ) {
          c.isVillain = true;
        }
        c.browsingPhone = false;
        c.holdingFlower = false;
        soundEngine.playClickToggle(true);
        this.spawnBurst(c.ragdoll.hand.x, c.ragdoll.hand.y, '#38bdf8', 8, 110);
        this.say(c, `${WEAPON_STATS[c.weapon].label} aldım!`, 'alert', 2.0);
        this.stickyActivity = { kind: 'char_hand', id: c.id, timer: 6.5 };
      }
      return;
    }

    if (prompt.mode === 'fire_weapon') {
      if (prompt.charId != null) {
        const c = this.characters.find((ch) => ch.id === prompt.charId && !ch.removed && ch.alive);
        if (c && c.weapon) {
          this.stickyActivity = { kind: 'char_hand', id: c.id, timer: 6.5 };
          const dx = c.ragdoll.hand.x - c.ragdoll.torsoTop.x;
          const dy = c.ragdoll.hand.y - c.ragdoll.torsoTop.y;
          const len = Math.hypot(dx, dy);
          const aimX = len > 4 ? c.ragdoll.hand.x + (dx / len) * 260 : c.ragdoll.hand.x + c.facing * 260;
          const aimY = len > 4 ? c.ragdoll.hand.y + (dy / len) * 260 : c.ragdoll.hand.y;
          // Allow rapid manual shots with slight bypass if user taps quickly
          c.weaponCooldown = Math.min(c.weaponCooldown, 0);
          this.fireWeapon(c, aimX, aimY);
        }
      } else if (prompt.itemId != null) {
        const it = this.items.find((i) => i.id === prompt.itemId && !i.consumed && i.category === 'weapon');
        if (it) {
          this.stickyActivity = { kind: 'loose_weapon', id: it.id, timer: 6.5 };
          if (it.kind === 'knife') {
            soundEngine.playKnifeStab();
            this.spawnBurst(it.x, it.y, '#e2e8f0', 6, 95);
            for (const target of this.characters) {
              if (target.removed) continue;
              if (Math.hypot(target.x - it.x, target.y - it.y) < 58) {
                if (target.alive) {
                  this.applyStab(null, target, 5, 140, it.y, target.x >= it.x ? 1 : -1);
                } else {
                  this.spawnFruitBlood(target, it.x, it.y, 12, 160, 0.3);
                }
                break;
              }
            }
          } else {
            this.fireLooseWeapon(it);
          }
        }
      }
    }
  }

  private togglePrisonCell(cell: PrisonCellDoor) {
    cell.open = !cell.open;
    soundEngine.playPrisonDoor(cell.open);
    const fy = this.floorY();
    this.spawnBurst((cell.minX + cell.maxX) * 0.5, fy - 120, cell.open ? '#4ade80' : '#f87171', 8, 95);
    this.logEvent(
      cell.open
        ? this.tr(`${cell.label} kapısı açıldı!`, `${cell.label} door opened!`)
        : this.tr(`${cell.label} kapısı kilitlendi!`, `${cell.label} door locked!`),
      cell.open ? 'good' : 'police'
    );
  }

  private executeTapAction(sx: number, sy: number) {
    const { x, y } = this.screenToWorld(sx, sy);

    if (this.toolMode === 'delete') {
      const rope = this.findRopeNear(x, y);
      if (rope) {
        this.ropes = this.ropes.filter((r) => r.id !== rope.id);
        this.spawnBurst(x, y, '#fbbf24', 6, 80);
        return;
      }
      const c = this.findCharacterAt(x, y);
      if (c) {
        c.removed = true;
        this.ropes = this.ropes.filter(
          (r) => !(r.a.kind === 'char' && r.a.id === c.id) && !(r.b.kind === 'char' && r.b.id === c.id)
        );
        this.spawnBurst(c.x, c.y, '#94a3b8', 10, 120);
        return;
      }
      const hitVeh = this.findPlayerVehicleAt(x, y);
      if (hitVeh) {
        this.deleteContextTarget('vehicle', hitVeh.id);
        return;
      }
      const it = this.findItemAt(x, y);
      if (it) {
        it.consumed = true;
        this.selectedItemIds.delete(it.id);
        this.ropes = this.ropes.filter(
          (r) => !(r.a.kind === 'item' && r.a.id === it.id) && !(r.b.kind === 'item' && r.b.id === it.id)
        );
        this.spawnBurst(it.x, it.y, '#94a3b8', 8, 100);
      }
      return;
    }

    if (this.toolMode === 'feed') {
      const target = this.findCharacterAt(x, y);
      if (target) {
        if (!target.alive && !(this.selectedSpawn.category === 'medical' && this.selectedSpawn.kind === 'acid_syringe')) {
          this.inspectedCharacter = target;
          return;
        }
        if (
          this.selectedSpawn.category === 'food' ||
          this.selectedSpawn.category === 'drink' ||
          this.selectedSpawn.category === 'weapon' ||
          this.selectedSpawn.category === 'gear' ||
          this.selectedSpawn.category === 'medical'
        ) {
          this.feedCharacter(target, this.selectedSpawn.category, this.selectedSpawn.kind);
          return;
        }
      }
      this.spawnSelectedAt(x, y);
      return;
    }

    if (this.toolMode === 'spawn' || this.toolMode === 'drag') {
      const clickedDead = this.findCharacterAt(x, y);
      if (clickedDead && !clickedDead.alive) {
        this.inspectedCharacter = clickedDead;
        return;
      }
      if (this.toolMode === 'spawn') {
        this.spawnSelectedAt(x, y);
      }
    }
  }

  public spawnAtViewCenter(s: SpawnableKind) {
    const center = this.screenToWorld(this.width * 0.5, this.height * 0.5);
    const jitter = (Math.random() - 0.5) * 90;
    const x = Math.max(this.worldMinX + 40, Math.min(this.worldMaxX - 40, center.x + jitter));
    const y = this.getFloorYAt(x) - 95;
    if (s.category === 'vehicle') {
      this.spawnPlayerVehicle(s.kind, x, this.getFloorYAt(x));
      return;
    }
    if (s.category === 'character') {
      const defaultWep = s.isSwat
        ? null
        : (s.armed ??
          (s.kind === 'guard' || s.kind === 'cadet'
            ? 'pistol_9mm'
            : s.kind === 'warden'
              ? 'revolver'
              : null));
      const c = this.spawnCharacter(s.kind, x, y, {
        weapon: defaultWep,
        livestreamer: s.livestreamer,
        isPrisoner: s.isPrisoner,
        isSwat: s.isSwat,
      });
      if (s.isSwat) {
        const swatLine = SWAT_PATROL_LINES[this.lang][Math.floor(Math.random() * SWAT_PATROL_LINES[this.lang].length)];
        this.say(c, swatLine, 'police', 2.8);
      } else if (c.weapon === 'baton') {
        this.say(c, this.tr('Sopam elimde, yaklaşma DONK yaparım!', 'Got my baton ready — DONK!'), 'alert', 2.4);
      } else if (c.weapon === 'shotgun' && (c.rampageTimer ?? 0) > 0) {
        this.say(c, this.tr('5 saniye sonra burada isyan başlıyor...', 'In 5 seconds an uprising begins...'), 'alert', 2.8);
      } else {
        this.say(
          c,
          s.livestreamer
            ? c.isTrendingStream
              ? this.tr('🔥 TREND YAYIN AÇILDI!! ANINDA 100.000 İZLEYİCİ!!', '🔥 TRENDING STREAM!! 100,000 VIEWERS INSTANTLY!!')
              : this.tr('Canlı yayına bağlandım arkadaşlar!', 'Going live now everyone!')
            : s.kind === 'guard'
              ? this.tr('Gardiyan görev başında! Kural ihlali yasak!', 'Prison Guard on duty! No rule breaking!')
              : s.kind === 'cadet'
                ? this.tr('Kadet göreve hazır! Gardiyanlara destek oluyorum!', 'Cadet ready! Assisting prison guards!')
                : s.kind === 'warden'
                  ? this.tr('Burası benden sorulur! Düzeni ben sağlarım!', 'I run this prison! Follow my orders!')
                  : s.kind === 'janitor'
                    ? this.tr('Temizlikçi geldi! Tuvaleti kontrol ediyorum.', 'Janitor arrived! Checking the restroom.')
                    : s.kind === 'builder'
                      ? this.tr('Kaçak inşaatçı geldi! Hedefi taret & tuzakla korurum!', 'Illegal builder ready! Guarding targets with turrets & traps!')
                      : s.isPrisoner
                        ? this.tr('Mahkumum... kapıyı açacak mısın?', 'I am an inmate... are you opening the cell door?')
                        : 'Merhaba Meyve Meydanı!',
          s.livestreamer ? 'live' : s.kind === 'guard' || s.kind === 'warden' || s.kind === 'cadet' ? 'police' : 'happy',
          2.6
        );
      }
    } else {
      this.spawnItem(s.category, s.kind, x, y);
      this.spawnBurst(x, y, '#38bdf8', 6, 70);
    }
  }

  public spawnSelectedAt(x: number, y: number) {
    const s = this.selectedSpawn;
    if (s.category === 'vehicle') {
      this.spawnPlayerVehicle(s.kind, x, Math.max(y, this.getFloorYAt(x) - 10));
      return;
    }
    if (s.category === 'character') {
      const defaultWep = s.isSwat
        ? null
        : (s.armed ??
          (s.kind === 'guard' || s.kind === 'cadet'
            ? 'pistol_9mm'
            : s.kind === 'warden'
              ? 'revolver'
              : null));
      const c = this.spawnCharacter(s.kind, x, y, {
        weapon: defaultWep,
        livestreamer: s.livestreamer,
        isPrisoner: s.isPrisoner,
        isSwat: s.isSwat,
      });
      if (s.isSwat) {
        const swatLine = SWAT_PATROL_LINES[this.lang][Math.floor(Math.random() * SWAT_PATROL_LINES[this.lang].length)];
        this.say(c, swatLine, 'police', 2.8);
      } else if (c.weapon === 'baton') {
        this.say(c, this.tr('Sopam elimde — DONK!', 'Baton in hand — DONK!'), 'alert', 2.4);
      } else if (c.weapon === 'shotgun' && (c.rampageTimer ?? 0) > 0) {
        this.say(c, this.tr('5 saniye sonra burada isyan başlıyor...', 'In 5 seconds an uprising begins...'), 'alert', 2.8);
      } else if (s.livestreamer) {
        this.say(
          c,
          c.isTrendingStream
            ? this.tr('🔥 TREND YAYIN AÇILDI!! ANINDA 100.000 İZLEYİCİ!!', '🔥 TRENDING STREAM!! 100,000 VIEWERS INSTANTLY!!')
            : this.tr('Canlı yayına bağlandım arkadaşlar!', 'Going live now everyone!'),
          'live',
          3.2
        );
      } else if (s.kind === 'guard' || s.kind === 'warden' || s.kind === 'cadet') {
        this.say(
          c,
          s.kind === 'warden'
            ? this.tr('Bekçi geldi! Herkes yerine!', 'Warden here! Everyone in place!')
            : s.kind === 'cadet'
              ? this.tr('Kadet devriyede! Gardiyanlara destek!', 'Cadet on patrol! Supporting guards!')
              : this.tr('Gardiyan devriyede!', 'Guard on patrol!'),
          'police',
          2.4
        );
      } else if (s.kind === 'janitor') {
        this.say(c, this.tr('Temizlikçi görevde! Tuvaletlere bakayım.', 'Janitor on duty! Checking the toilet.'), 'happy', 2.4);
      } else if (s.kind === 'builder') {
        this.say(c, this.tr('Kaçak inşaatçı iş başında! Polis gelirse taret kurarım!', 'Illegal builder here! Ready to deploy turrets & traps!'), 'alert', 2.6);
      } else {
        this.say(c, 'Merhaba Meyve Meydanı!', 'happy', 2.2);
      }
    } else {
      const item = this.spawnItem(s.category, s.kind, x, y);
      if (
        s.category === 'food' ||
        s.category === 'drink' ||
        s.category === 'weapon' ||
        s.category === 'medical'
      ) {
        const target = this.findCharacterAt(x, y);
        if (target && (target.alive || (s.category === 'medical' && s.kind === 'acid_syringe'))) {
          item.consumed = true;
          this.feedCharacter(target, s.category, s.kind);
        }
      }
    }
  }

  public onPointerMove(sx: number, sy: number) {
    this.mouseX = sx;
    this.mouseY = sy;

    if (this.mouseDown) {
      this.pointerMovedDist = Math.max(
        this.pointerMovedDist,
        Math.hypot(sx - this.pointerDownScreenX, sy - this.pointerDownScreenY)
      );
      if (
        this.draggedCharId === null &&
        this.draggedItemId === null &&
        this.draggedVehicleId === null &&
        !this.ropeDraft &&
        !this.selectionRect &&
        !this.panning &&
        this.pointerMovedDist >= 7
      ) {
        this.panning = true;
      }
    }

    if (this.panning) {
      this.panBy(sx - this.panPrevScreenX, sy - this.panPrevScreenY);
      this.panPrevScreenX = sx;
      this.panPrevScreenY = sy;
      return;
    }

    this.panPrevScreenX = sx;
    this.panPrevScreenY = sy;

    const now = performance.now();
    const dtMove = Math.max(0.006, Math.min(0.06, (now - this.dragLastTime) / 1000));
    this.dragLastTime = now;

    const { x, y } = this.screenToWorld(sx, sy);
    const deltaX = x - this.dragPrevX;
    const deltaY = y - this.dragPrevY;
    const instVx = deltaX / dtMove;
    const instVy = deltaY / dtMove;
    this.dragVelX = this.dragVelX * 0.45 + instVx * 0.55;
    this.dragVelY = this.dragVelY * 0.45 + instVy * 0.55;
    this.dragPrevX = x;
    this.dragPrevY = y;

    if (this.ropeDraft) {
      this.ropeDraft.curX = x;
      this.ropeDraft.curY = y;
      return;
    }

    if (this.selectionRect) {
      this.selectionRect.x2 = x;
      this.selectionRect.y2 = y;
      return;
    }

    if (this.draggedVehicleId !== null) {
      const pv = this.playerVehicles.find((v) => v.id === this.draggedVehicleId);
      if (pv) {
        pv.x = x;
        pv.y = Math.min(this.getFloorYAt(x, y), y + pv.height * 0.4);
        pv.vx = 0;
        pv.vy = 0;
      }
      return;
    }

    if (this.draggedCharId !== null && this.draggedPart !== null) {
      const c = this.characters.find((ch) => ch.id === this.draggedCharId);
      if (c) {
        const node = this.getRagdollNode(c, this.draggedPart);
        node.x = x;
        node.y = y;
        node.oldX = x;
        node.oldY = y;

        // Hand-controlled Fruit Knife & Baton & Firearm aiming!
        if (this.draggedPart === 'hand' && c.alive && c.weapon && !c.handcuffed) {
          c.facing = x >= c.ragdoll.torsoTop.x ? 1 : -1;
          if (c.weapon === 'baton') {
            const dragSpeed = Math.hypot(this.dragVelX, this.dragVelY);
            if ((c.knifeStabCooldown ?? 0) <= 0 && dragSpeed > 95) {
              for (const target of this.characters) {
                if (target.id === c.id || target.removed || !target.alive) continue;
                const tr = target.ragdoll;
                if (
                  Math.hypot(x - tr.head.x, y - tr.head.y) < 34 ||
                  Math.hypot(x - tr.torsoTop.x, y - tr.torsoTop.y) < 36
                ) {
                  c.knifeStabCooldown = 0.48;
                  this.applyBatonHit(c, target, 18, 310);
                  break;
                }
              }
            }
          } else if (c.weapon === 'knife') {
            const armAngle = Math.atan2(y - c.ragdoll.torsoTop.y, x - c.ragdoll.torsoTop.x);
            const bladeTipX = x + Math.cos(armAngle) * 26;
            const bladeTipY = y + Math.sin(armAngle) * 26;
            const dragSpeed = Math.hypot(this.dragVelX, this.dragVelY);
            if ((c.knifeStabCooldown ?? 0) <= 0 && dragSpeed > 90) {
              for (const target of this.characters) {
                if (target.id === c.id || target.removed) continue;
                const tr = target.ragdoll;
                const hitHead = Math.hypot(bladeTipX - tr.head.x, bladeTipY - tr.head.y) < 28 || Math.hypot(x - tr.head.x, y - tr.head.y) < 24;
                const hitTorso = Math.hypot(bladeTipX - tr.torsoTop.x, bladeTipY - tr.torsoTop.y) < 32 || Math.hypot(x - tr.torsoTop.x, y - tr.torsoTop.y) < 28;
                const hitHip = Math.hypot(bladeTipX - tr.hip.x, bladeTipY - tr.hip.y) < 30;
                const hitFoot =
                  Math.hypot(bladeTipX - tr.footL.x, bladeTipY - tr.footL.y) < 28 ||
                  Math.hypot(bladeTipX - tr.footR.x, bladeTipY - tr.footR.y) < 28 ||
                  Math.hypot(x - tr.footL.x, y - tr.footL.y) < 24 ||
                  Math.hypot(x - tr.footR.x, y - tr.footR.y) < 24;
                if (hitHead || hitTorso || hitHip || hitFoot) {
                  c.knifeStabCooldown = 0.42;
                  soundEngine.playKnifeStab();
                  this.spawnBurst(bladeTipX, bladeTipY, '#e2e8f0', 6, 110);
                  if (target.alive) {
                    this.applyStab(c, target, 5, 150, hitHead ? tr.head.y : bladeTipY);
                  } else {
                    this.spawnFruitBlood(target, bladeTipX, bladeTipY, 10, 140, 0.25);
                    this.applyNodeImpulse(tr.torsoTop, c.facing * 5, -2);
                  }
                  break;
                }
              }
            }
          }
        } else if (c.alive && c.anesthesiaTimer <= 0) {
          const isLimb = this.draggedPart === 'hand' || this.draggedPart === 'footL' || this.draggedPart === 'footR';
          const liftedHigh = Math.max(c.ragdoll.footL.y, c.ragdoll.footR.y) < this.getFloorYAt(c.x, c.y) - 28;
          if ((isLimb || liftedHigh) && c.liftedReactCooldown <= 0) {
            c.emotion = 'shocked';
            c.shockedTimer = 1.6;
            c.liftedReactCooldown = 2.8;
            const pool = LIFTED_LINES_MAP[this.lang];
            const line = pool[Math.floor(Math.random() * pool.length)];
            this.say(c, line, 'panic', 2.2);
          }
        }
      }
    } else if (this.draggedItemId !== null) {
      if (this.draggingGroup && this.selectedItemIds.size > 1) {
        for (const item of this.items) {
          if (item.consumed || !this.selectedItemIds.has(item.id)) continue;
          item.restingOnShelf = false;
          item.x += deltaX;
          item.y += deltaY;
          item.vx = 0;
          item.vy = 0;
        }
        return;
      }

      const it = this.items.find((i) => i.id === this.draggedItemId);
      if (it) {
        it.x = x;
        it.y = y;
        it.vx = 0;
        it.vy = 0;
        // Force-feed / inject / wear on exact matching body part when dragged to a character
        if (it.category === 'gear') {
          const target = this.findGearBodyMatch(it);
          if (target) {
            it.consumed = true;
            this.feedCharacter(target, 'gear', it.kind as GearKind);
            this.draggedItemId = null;
            this.mouseDown = false;
            return;
          }
        } else if (
          it.category === 'food' ||
          it.category === 'drink' ||
          it.category === 'medical'
        ) {
          for (let i = this.characters.length - 1; i >= 0; i--) {
            const target = this.characters[i];
            if (target.removed) continue;
            if (!target.alive && !(it.category === 'medical' && it.kind === 'acid_syringe')) continue;
            if (it.category === 'medical') {
              const distHead = Math.hypot(it.x - target.ragdoll.head.x, it.y - target.ragdoll.head.y);
              const distTorso = Math.hypot(it.x - target.ragdoll.torsoTop.x, it.y - target.ragdoll.torsoTop.y);
              const distHip = Math.hypot(it.x - target.ragdoll.hip.x, it.y - target.ragdoll.hip.y);
              const headOnly = it.kind === 'eye_drops' || it.kind === 'flu_syrup';
              if (headOnly ? distHead < 42 : distHead < 42 || distTorso < 44 || distHip < 42) {
                it.consumed = true;
                this.feedCharacter(target, 'medical', it.kind as MedicalKind);
                this.draggedItemId = null;
                this.mouseDown = false;
                return;
              }
            } else {
              const hitNode = target.ragdoll.head;
              const dist = Math.hypot(it.x - hitNode.x, it.y - hitNode.y);
              if (dist < 38) {
                it.consumed = true;
                this.feedCharacter(target, it.category, it.kind as FoodKind & DrinkKind);
                this.draggedItemId = null;
                this.mouseDown = false;
                return;
              }
            }
          }
        }
      }
    }
  }

  private handleDoubleTapTarget(kind: 'character' | 'item' | 'vehicle' | 'train', id: number, sx: number, sy: number): boolean {
    const now = performance.now();
    if (
      this.lastTapInfo &&
      now - this.lastTapInfo.time < 380 &&
      Math.hypot(sx - this.lastTapInfo.x, sy - this.lastTapInfo.y) < 32 &&
      this.lastTapInfo.kind === kind &&
      this.lastTapInfo.id === id
    ) {
      this.lastTapInfo = null;
      if (this.pendingAutopsyTimer !== null) {
        window.clearTimeout(this.pendingAutopsyTimer);
        this.pendingAutopsyTimer = null;
      }
      this.inspectedCharacter = null;
      this.contextTargetRef = { kind, id };
      soundEngine.playClickToggle(true);
      return true;
    }
    this.lastTapInfo = { time: now, x: sx, y: sy, kind, id };
    return false;
  }

  public onPointerUp() {
    const wasTap = this.mouseDown && !this.panning && this.pointerMovedDist < 7;
    const tapX = this.mouseX;
    const tapY = this.mouseY;

    this.mouseDown = false;
    this.panning = false;

    if (wasTap) {
      const wpt = this.screenToWorld(tapX, tapY);
      for (const tom of this.tombstones) {
        if (Math.hypot(wpt.x - tom.x, wpt.y - (tom.y - 14)) < 30) {
          tom.bubbleText = tom.lastWords ?? tom.causeOfDeath ?? tom.name;
          tom.bubbleTimer = 4.0;
          this.contextTargetRef = null;
          soundEngine.playClickToggle(true);
          return;
        }
      }
    }

    if (this.ropeDraft) {
      const startPos = this.resolveRopeEndpointPos(this.ropeDraft.start);
      const endEp = this.findRopeEndpointAt(this.ropeDraft.curX, this.ropeDraft.curY);
      const endPos = this.resolveRopeEndpointPos(endEp);
      const sameTarget =
        this.ropeDraft.start.kind === endEp.kind &&
        this.ropeDraft.start.id === endEp.id &&
        this.ropeDraft.start.part === endEp.part &&
        endEp.kind !== 'world';
      if (startPos && endPos && !sameTarget) {
        const dist = Math.hypot(endPos.x - startPos.x, endPos.y - startPos.y);
        if (dist > 8) {
          this.ropes.push({
            id: this.nextId++,
            a: this.ropeDraft.start,
            b: endEp,
            restLength: Math.max(22, dist),
            color: '#f59e0b',
          });
          soundEngine.playRopeTie();
          this.spawnBurst(endPos.x, endPos.y, '#fbbf24', 6, 85);
        }
      }
      this.ropeDraft = null;
      return;
    }

    if (this.selectionRect) {
      const minX = Math.min(this.selectionRect.x1, this.selectionRect.x2);
      const maxX = Math.max(this.selectionRect.x1, this.selectionRect.x2);
      const minY = Math.min(this.selectionRect.y1, this.selectionRect.y2);
      const maxY = Math.max(this.selectionRect.y1, this.selectionRect.y2);
      const boxW = maxX - minX;
      const boxH = maxY - minY;
      this.selectionRect = null;

      if (boxW > 8 || boxH > 8) {
        this.selectedItemIds.clear();
        for (const it of this.items) {
          if (it.consumed || it.restingOnShelf) continue;
          if (
            it.x + it.width * 0.5 >= minX &&
            it.x - it.width * 0.5 <= maxX &&
            it.y + it.height * 0.5 >= minY &&
            it.y - it.height * 0.5 <= maxY
          ) {
            this.selectedItemIds.add(it.id);
          }
        }
        if (this.selectedItemIds.size > 0) {
          soundEngine.playClickToggle(true);
          this.logEvent(
            this.tr(`${this.selectedItemIds.size} eşya seçildi!`, `Selected ${this.selectedItemIds.size} items!`),
            'info'
          );
        }
      } else {
        const hitItem = this.findItemAt(minX, minY);
        if (hitItem) {
          if (this.selectedItemIds.has(hitItem.id)) {
            this.selectedItemIds.delete(hitItem.id);
          } else {
            this.selectedItemIds.add(hitItem.id);
          }
          soundEngine.playClickToggle(this.selectedItemIds.has(hitItem.id));
        } else {
          this.selectedItemIds.clear();
        }
      }
      return;
    }

    const heldDurationSinceMove = performance.now() - this.dragLastTime;
    const throwScale = heldDurationSinceMove > 75 ? 0 : 1.0;

    if (this.draggedVehicleId !== null) {
      const pv = this.playerVehicles.find((v) => v.id === this.draggedVehicleId);
      if (pv) {
        if (wasTap) {
          this.handleDoubleTapTarget('vehicle', pv.id, tapX, tapY);
        } else if (!pv.pinned) {
          pv.vx = Math.max(-900, Math.min(900, this.dragVelX * throwScale));
          pv.vy = Math.max(-750, Math.min(750, this.dragVelY * throwScale));
        }
      }
      this.draggedVehicleId = null;
      return;
    }

    if (this.draggedCharId !== null) {
      const c = this.characters.find((ch) => ch.id === this.draggedCharId);
      if (c && this.draggedPart) {
        let tvx = Math.max(-1500, Math.min(1500, this.dragVelX * throwScale));
        let tvy = Math.max(-1500, Math.min(1500, this.dragVelY * throwScale));
        if (Math.hypot(tvx, tvy) < 90) {
          tvx = 0;
          tvy = 0;
        }
        const stepDx = tvx * 0.016;
        const stepDy = tvy * 0.016;
        const r = c.ragdoll;
        for (const n of [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR]) {
          n.oldX = n.x - stepDx;
          n.oldY = n.y - stepDy;
        }
        c.vx = tvx;
        c.vy = tvy;
        c.grabbedPart = null;
        if (c.pinned) {
          this.snapshotPinnedCharacter(c);
          c.vx = 0;
          c.vy = 0;
        } else {
          if (Math.hypot(tvx, tvy) >= 90) {
            c.thrownTimer = 2.4;
          }
          if (Math.hypot(tvx, tvy) > 220) {
            this.triggerNearbyQuietRetreat(c.x, c.y, [c.id]);
          }
        }
        if (wasTap) {
          const openedMenu = this.handleDoubleTapTarget('character', c.id, tapX, tapY);
          if (!openedMenu) {
            this.contextTargetRef = null;
            if (!c.alive) {
              if (this.pendingAutopsyTimer !== null) window.clearTimeout(this.pendingAutopsyTimer);
              const charRef = c;
              this.pendingAutopsyTimer = window.setTimeout(() => {
                this.pendingAutopsyTimer = null;
                if (!charRef.removed && this.contextTargetRef === null) {
                  this.inspectedCharacter = charRef;
                }
              }, 260);
            }
          }
        } else {
          this.contextTargetRef = null;
        }
      }
      this.draggedCharId = null;
      this.draggedPart = null;
      return;
    }

    if (this.draggedItemId !== null) {
      const wasGroup = this.draggingGroup;
      this.draggingGroup = false;
      const it = this.items.find((i) => i.id === this.draggedItemId);
      if (it && !wasGroup) {
        if (wasTap && this.handleDoubleTapTarget('item', it.id, tapX, tapY)) {
          this.draggedItemId = null;
          return;
        }
        if (wasTap) {
          this.contextTargetRef = null;
        }
        // Clicking KFC Bucket pops out a crispy Fried Chicken drumstick!
        if (wasTap && it.kind === 'kfc_bucket') {
          soundEngine.playBucketPop();
          const drum = this.spawnItem('food', 'fried_chicken', it.x, it.y - 26);
          drum.vx = (Math.random() - 0.5) * 160;
          drum.vy = -270;
          drum.angVel = (Math.random() - 0.5) * 8;
          this.spawnBurst(it.x, it.y - 16, '#fbbf24', 8, 120);
          this.draggedItemId = null;
          return;
        }
        // Clicking TV, Console or Lamp toggles power ON/OFF
        if (
          wasTap &&
          (it.kind === 'game_console' || it.kind === 'television' || it.kind === 'lamp')
        ) {
          it.powered = it.powered === false;
          soundEngine.playClickToggle(it.powered);
          this.spawnBurst(it.x, it.y - 8, it.powered ? '#fde047' : '#64748b', 5, 70);
          this.draggedItemId = null;
          return;
        }
        if (wasTap && it.kind === 'bomb') {
          this.detonateBomb(it);
          this.draggedItemId = null;
          return;
        }
        if (wasTap && it.category === 'weapon' && it.kind !== 'knife') {
          this.fireLooseWeapon(it);
          this.draggedItemId = null;
          return;
        }
        if (!it.pinned) {
          it.vx = Math.max(-1300, Math.min(1300, this.dragVelX * throwScale));
          it.vy = Math.max(-1300, Math.min(1300, this.dragVelY * throwScale));
          if (it.kind === 'molotov' && Math.hypot(it.vx, it.vy) > 150) {
            it.molotovLit = true;
          }
        }
        if (it.category === 'gear') {
          const hitChar = this.findGearBodyMatch(it);
          if (hitChar) {
            it.consumed = true;
            this.feedCharacter(hitChar, 'gear', it.kind as GearKind);
          }
        } else if (
          it.category === 'food' ||
          it.category === 'drink' ||
          it.category === 'medical'
        ) {
          const hitChar = this.findCharacterAt(it.x, it.y);
          if (hitChar && (hitChar.alive || (it.category === 'medical' && it.kind === 'acid_syringe'))) {
            it.consumed = true;
            this.feedCharacter(hitChar, it.category, it.kind as FoodKind & DrinkKind & MedicalKind);
          }
        }
      }
      this.draggedItemId = null;
      return;
    }

    if (wasTap) {
      this.contextTargetRef = null;
    }

    if (wasTap && this.mapId === 'prison' && this.toolMode === 'drag') {
      const wpt = this.screenToWorld(tapX, tapY);
      const fy = this.floorY();
      for (const cell of this.prisonCells) {
        if (wpt.x >= cell.minX + 6 && wpt.x <= cell.maxX - 6 && wpt.y >= fy - 216 && wpt.y <= fy - 6) {
          this.togglePrisonCell(cell);
          return;
        }
      }
    }

    if (wasTap && this.mapId === 'train_station' && this.toolMode === 'drag') {
      const wpt = this.screenToWorld(tapX, tapY);
      const fy = this.floorY();
      if (
        wpt.x >= this.trainX &&
        wpt.x <= this.trainX + this.trainWidth &&
        wpt.y >= fy - this.trainCeilingOffset - 22 &&
        wpt.y <= fy - 4
      ) {
        this.contextTargetRef = { kind: 'train', id: 1 };
        soundEngine.playClickToggle(true);
        return;
      }
    }

    if (wasTap && this.toolMode !== 'pan' && this.toolMode !== 'drag') {
      this.executeTapAction(tapX, tapY);
    }
  }

  private stepCameraFollow(rawDt: number) {
    if (!this.cameraFollowTarget) return;
    let tx: number | null = null;
    let ty: number | null = null;
    if (this.cameraFollowTarget.kind === 'character') {
      const c = this.characters.find((ch) => ch.id === this.cameraFollowTarget!.id && !ch.removed);
      if (c) {
        tx = c.ragdoll.torsoTop.x;
        ty = c.ragdoll.torsoTop.y - 16;
      }
    } else if (this.cameraFollowTarget.kind === 'vehicle') {
      const pv = this.playerVehicles.find((v) => v.id === this.cameraFollowTarget!.id);
      if (pv) {
        tx = pv.x;
        ty = pv.y - pv.height * 0.55;
      }
    } else if (this.cameraFollowTarget.kind === 'train') {
      if (this.mapId === 'train_station') {
        tx = this.trainX + this.trainWidth * 0.5;
        ty = this.floorY() - 95;
      }
    } else {
      const it = this.items.find((i) => i.id === this.cameraFollowTarget!.id && !i.consumed);
      if (it) {
        tx = it.x;
        ty = it.y - 12;
      }
    }
    if (tx === null || ty === null) {
      this.cameraFollowTarget = null;
      return;
    }
    const k = Math.min(1, rawDt * 9.0);
    this.camX += (tx - this.camX) * k;
    this.camY += (ty - this.camY) * k;
    this.clampCamera();
  }

  private stepTrain(dt: number, floorY: number) {
    if (this.mapId !== 'train_station') return;

    const prevTrainX = this.trainX;
    if (this.trainTraveling) {
      this.trainTravelElapsed += dt;
      const rawT = Math.min(1, this.trainTravelElapsed / Math.max(0.1, this.trainTravelDuration));
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * rawT);
      this.trainX = this.trainStartX + (this.trainTargetX - this.trainStartX) * eased;
      this.trainVx = (this.trainX - prevTrainX) / Math.max(0.001, dt);

      this.trainClackTimer -= dt * (0.4 + Math.min(1.6, Math.abs(this.trainVx) / 420));
      if (this.trainClackTimer <= 0) {
        this.trainClackTimer = 0.55;
        soundEngine.playTrainClack();
      }

      if (rawT >= 1) {
        this.trainX = this.trainTargetX;
        this.trainVx = 0;
        this.trainTraveling = false;
        this.trainCurrentStop = this.trainDestination;
        this.trainDoorsOpen = true;
        soundEngine.playTrainChime();
        const stopLabel =
          this.trainCurrentStop === 'plaza'
            ? this.tr('Meyve Meydanı', 'Fruit Plaza')
            : this.trainCurrentStop === 'house'
              ? this.tr('Limon’un Evi', "Lemon's House")
              : this.tr('Tren İstasyonu', 'Train Station');
        this.logEvent(
          this.tr(`🚆 Tren ${stopLabel} durağına vardı, kapılar açıldı!`, `🚆 Train arrived at ${stopLabel}, doors open!`),
          'good'
        );
      }
    } else {
      this.trainVx = 0;
    }

    const trainDx = this.trainX - prevTrainX;
    const trainFloorY = floorY - this.trainFloorOffset;
    const trainRoofY = floorY - this.trainCeilingOffset;

    // Move characters riding inside or on top of the train smoothly with trainDx
    if (Math.abs(trainDx) > 0.0001) {
      for (const c of this.characters) {
        if (c.removed || c.grabbedPart !== null) continue;
        const onTrain =
          c.trainSeatIdx != null ||
          (c.x >= prevTrainX - 6 &&
            c.x <= prevTrainX + this.trainWidth + 6 &&
            c.y >= trainRoofY - 68 &&
            c.y <= floorY - 8);
        if (!onTrain) continue;
        const r = c.ragdoll;
        for (const n of [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR]) {
          n.x += trainDx;
          n.oldX += trainDx;
        }
        c.x += trainDx;
        if (c.sittingChairX != null) c.sittingChairX += trainDx;
        if (c.footSitX != null) c.footSitX += trainDx;
      }

      for (const it of this.items) {
        if (it.consumed || it.pinned || it.id === this.draggedItemId) continue;
        if (
          it.x >= prevTrainX - 4 &&
          it.x <= prevTrainX + this.trainWidth + 4 &&
          it.y >= trainRoofY - 40 &&
          it.y <= floorY - 6
        ) {
          it.x += trainDx;
        }
      }
    }

    // Clear invalid seat occupancies
    for (let i = 0; i < this.trainSeats.length; i++) {
      const seat = this.trainSeats[i];
      if (seat.occupantId == null) continue;
      const occ = this.characters.find((c) => c.id === seat.occupantId && !c.removed);
      const seatWorldX = this.trainX + seat.offsetX;
      if (
        !occ ||
        !occ.alive ||
        occ.grabbedPart !== null ||
        occ.collapsed ||
        occ.inAgony ||
        occ.footStabbed ||
        !occ.isSitting ||
        occ.trainSeatIdx !== i ||
        Math.abs((occ.sittingChairX ?? occ.x) - seatWorldX) > 36
      ) {
        if (occ && occ.trainSeatIdx === i) occ.trainSeatIdx = null;
        seat.occupantId = null;
      }
    }

    // Character collision seating onto any of the 10 seats inside the train!
    for (const c of this.characters) {
      if (
        c.removed ||
        !c.alive ||
        c.grabbedPart !== null ||
        c.collapsed ||
        c.inAgony ||
        c.handcuffed ||
        c.footStabbed ||
        c.anesthesiaTimer > 0 ||
        c.tasedTimer > 0
      ) {
        continue;
      }
      const inCarriage =
        c.x >= this.trainX + 40 &&
        c.x <= this.trainX + this.trainWidth - 85 &&
        c.y >= trainRoofY + 26 &&
        c.y <= trainFloorY + 14;
      c.inTrain = inCarriage;
      if (!inCarriage) {
        if (c.trainSeatIdx != null) {
          this.trainSeats[c.trainSeatIdx].occupantId = null;
          c.trainSeatIdx = null;
          c.isSitting = false;
          c.sittingChairX = undefined;
        }
        continue;
      }
      if (!c.isSitting && c.trainSeatIdx == null) {
        // Collide with nearest free seat among the 10 seats
        let bestIdx = -1;
        let bestDist = 26;
        for (let i = 0; i < this.trainSeats.length; i++) {
          if (this.trainSeats[i].occupantId !== null) continue;
          const sx = this.trainX + this.trainSeats[i].offsetX;
          const d = Math.abs(c.x - sx);
          if (d < bestDist && Math.abs(c.y - (trainFloorY - 26)) < 56) {
            bestDist = d;
            bestIdx = i;
          }
        }
        if (bestIdx >= 0) {
          this.trainSeats[bestIdx].occupantId = c.id;
          c.trainSeatIdx = bestIdx;
          c.isSitting = true;
          c.sittingChairX = this.trainX + this.trainSeats[bestIdx].offsetX;
          c.facing = 1;
          c.vx = 0;
        }
      }
    }
  }

  public step(rawDt: number) {
    if (this.paused) return;
    const dt = Math.min(0.033, rawDt) * (this.slowMo ? 0.35 : 1);
    this.time += dt;
    if (this.ambulanceCooldown > 0) this.ambulanceCooldown -= dt;
    if (this.policeCooldown > 0) this.policeCooldown -= dt;
    if (this.photoCooldown > 0) this.photoCooldown -= dt;

    const floorY = this.floorY();

    // Advance Day / Night Cycle (24h in ~150s when autoDayNight enabled) and sync Music Mode
    if (this.autoDayNight) {
      this.timeOfDay = (this.timeOfDay + dt * (24 / 150)) % 24;
    }
    soundEngine.setDayTimeMode(this.isDaytime() ? 'day' : 'night');

    // 30-second Night Cycle Timer: Advances 0..30s during nighttime to move the procedural moon smoothly across the screen
    const isNightNow = !this.isDaytime() || this.timeOfDay >= 17.5 || this.timeOfDay < 5.0;
    if (isNightNow) {
      this.nightCycleTimer = (this.nightCycleTimer + dt) % 30.0;
    } else {
      this.nightCycleTimer = 0;
    }

    // 5-minute (300s) Season Rotation System
    this.seasonTimer += dt;
    if (this.seasonTimer >= 300.0) {
      this.seasonTimer = 0;
      const seasons: SeasonType[] = ['spring', 'summer', 'autumn', 'winter'];
      const idx = seasons.indexOf(this.season);
      this.season = seasons[(idx + 1) % seasons.length];
      if (this.season === 'winter') {
        this.snowCover = 1.0;
        for (const c of this.characters) {
          if (c.alive) c.hasJacket = true;
        }
        this.logEvent(
          this.tr('❄️ Kış mevsimi geldi! Yerler karla kaplandı ve tüm meyvelere ceket giydirildi.', '❄️ Winter has arrived! Ground is snowy and all fruits are wearing warm jackets.'),
          'info'
        );
      } else if (this.season === 'autumn') {
        this.logEvent(
          this.tr('🍂 Sonbahar mevsimi başladı! Sarı ve turuncu yapraklar havada uçuşuyor.', '🍂 Autumn has begun! Yellow and orange leaves are drifting in the air.'),
          'info'
        );
      } else if (this.season === 'summer') {
        this.logEvent(
          this.tr('☀️ Yaz mevsimi başladı! Güneşli ve sıcak bir gün.', '☀️ Summer season has begun! Warm sunny day.'),
          'info'
        );
      } else {
        this.logEvent(
          this.tr('🌱 İlkbahar mevsimi geldi! Doğa yeniden canlanıyor.', '🌱 Spring season has arrived! Nature is blooming.'),
          'info'
        );
      }
    }

    if (this.season === 'winter') {
      this.snowCover = Math.min(1, this.snowCover + dt * 0.18);
      for (const c of this.characters) {
        if (c.alive) c.hasJacket = true;
      }
    }

    if (this.xrayScanTimer > 0) {
      this.xrayScanTimer = Math.max(0, this.xrayScanTimer - dt);
    }
    this.stepTrain(dt, floorY);
    this.stepHouse(dt, floorY);
    this.stepCameraFollow(rawDt);

    for (const tom of this.tombstones) {
      if ((tom.bubbleTimer ?? 0) > 0) {
        tom.bubbleTimer = Math.max(0, (tom.bubbleTimer ?? 0) - dt);
      }
      if ((tom.spawnAnimTimer ?? 0) > 0) {
        tom.spawnAnimTimer = Math.max(0, (tom.spawnAnimTimer ?? 0) - dt);
      }
    }

    // Sticky hand/weapon activity prompt countdown
    if (this.stickyActivity) {
      const activelyDraggingSame =
        (this.stickyActivity.kind === 'char_hand' &&
          this.draggedCharId === this.stickyActivity.id &&
          this.draggedPart === 'hand') ||
        (this.stickyActivity.kind === 'loose_weapon' && this.draggedItemId === this.stickyActivity.id);
      if (activelyDraggingSame) {
        this.stickyActivity.timer = 6.5;
      } else {
        this.stickyActivity.timer -= rawDt;
        if (this.stickyActivity.timer <= 0) {
          this.stickyActivity = null;
        }
      }
    }

    // Update Automatic Elevator (Hospital / Tower)
    this.stepElevator(dt, floorY);

    // Update Prison 30s Schedule & Cell Door Animations
    this.stepPrisonSchedule(dt, floorY);

    // Update Single-Occupancy Restroom & 5-Use Dirty Flu Risk
    this.stepToilet(dt, floorY);

    // Update Random & Active Weather Effects
    this.stepWeather(dt, floorY);

    // Decay drag velocity if user pauses holding character still in mid-air
    if (this.draggedCharId !== null && performance.now() - this.dragLastTime > 36) {
      this.dragVelX *= Math.pow(0.005, rawDt);
      this.dragVelY *= Math.pow(0.005, rawDt);
    }

    // Auto-pan camera upward/downward when lifting a held ragdoll or item near edges (stronger on Tower!)
    const autoPanSpd = this.mapId === 'tower' ? 2400 : 420;
    if (this.draggedCharId !== null && this.draggedPart !== null && this.mouseDown) {
      if (this.mouseY < 85) {
        this.camY -= (autoPanSpd / this.zoom) * rawDt;
        this.clampCamera();
        const held = this.characters.find((c) => c.id === this.draggedCharId);
        if (held) {
          const wpt = this.screenToWorld(this.mouseX, this.mouseY);
          const node = this.getRagdollNode(held, this.draggedPart);
          node.x = wpt.x;
          node.y = wpt.y;
          node.oldX = wpt.x;
          node.oldY = wpt.y;
          this.dragPrevX = wpt.x;
          this.dragPrevY = wpt.y;
        }
      } else if (this.mouseY > this.height - 65 && this.camY < 360) {
        this.camY += (autoPanSpd / this.zoom) * rawDt;
        this.clampCamera();
        const held = this.characters.find((c) => c.id === this.draggedCharId);
        if (held) {
          const wpt = this.screenToWorld(this.mouseX, this.mouseY);
          const node = this.getRagdollNode(held, this.draggedPart);
          node.x = wpt.x;
          node.y = wpt.y;
          node.oldX = wpt.x;
          node.oldY = wpt.y;
          this.dragPrevX = wpt.x;
          this.dragPrevY = wpt.y;
        }
      }
    }

    // Update Characters
    for (const c of this.characters) {
      if (c.removed) continue;
      if (!c.alive && !c.tombstoneSpawned) {
        c.corpseDecayTimer = (c.corpseDecayTimer ?? 0) + dt;
        if (c.corpseDecayTimer >= 30.0) {
          c.tombstoneSpawned = true;
          this.spawnTombstone(c);
        }
      }

      if (c.weaponCooldown > 0) c.weaponCooldown -= dt * ((c.wantedLevel ?? 0) >= 1 ? 1.35 : 1.0);
      if ((c.knifeStabCooldown ?? 0) > 0) c.knifeStabCooldown = Math.max(0, (c.knifeStabCooldown ?? 0) - dt);
      if ((c.doctorTreatCooldown ?? 0) > 0) c.doctorTreatCooldown = Math.max(0, (c.doctorTreatCooldown ?? 0) - dt);
      if ((c.fallScreamCooldown ?? 0) > 0) c.fallScreamCooldown = Math.max(0, (c.fallScreamCooldown ?? 0) - dt);
      if ((c.toiletCooldown ?? 0) > 0) c.toiletCooldown = Math.max(0, (c.toiletCooldown ?? 0) - dt);
      if ((c.sputumCooldown ?? 0) > 0) c.sputumCooldown = Math.max(0, (c.sputumCooldown ?? 0) - dt);
      if ((c.janitorTimer ?? 0) > 0) c.janitorTimer = Math.max(0, (c.janitorTimer ?? 0) - dt);
      if ((c.swatKickCooldown ?? 0) > 0) c.swatKickCooldown = Math.max(0, (c.swatKickCooldown ?? 0) - dt);
      if ((c.burnScreamCooldown ?? 0) > 0) c.burnScreamCooldown = Math.max(0, (c.burnScreamCooldown ?? 0) - dt);
      if ((c.spawnImmunityTimer ?? 0) > 0) c.spawnImmunityTimer = Math.max(0, (c.spawnImmunityTimer ?? 0) - dt);
      if ((c.bonkedTimer ?? 0) > 0) c.bonkedTimer = Math.max(0, (c.bonkedTimer ?? 0) - dt);
      if ((c.gunAimCooldown ?? 0) > 0) c.gunAimCooldown = Math.max(0, (c.gunAimCooldown ?? 0) - dt);
      if ((c.handsUpTimer ?? 0) > 0) c.handsUpTimer = Math.max(0, (c.handsUpTimer ?? 0) - dt);
      if ((c.painTrembleTimer ?? 0) > 0) {
        c.painTrembleTimer = Math.max(0, (c.painTrembleTimer ?? 0) - dt);
        c.painCryCooldown = Math.max(0, (c.painCryCooldown ?? 0) - dt);
        c.painDamageTick = (c.painDamageTick ?? 0.9) - dt;
        if (c.painDamageTick <= 0 && c.alive && !this.activeMods.has('god_mode')) {
          c.painDamageTick = 0.9;
          c.hp = Math.max(0, c.hp - 1);
          if (c.hp <= 0) {
            c.alive = false;
            c.inAgony = false;
            c.cardiacArrest = false;
            c.heartRate = 0;
            c.consciousness = 0;
            c.collapsed = true;
            c.emotion = 'dead';
            if (!c.causeOfDeath) {
              c.causeOfDeath = this.tr('Ağır Acı Şoku', 'Severe Pain Shock');
            }
            soundEngine.playFlatline();
            this.alertNearbyShocked(c, false);
          } else if (c.hp <= 20 && !c.inAgony) {
            this.enterAgony(c);
          }
        }
        if (c.alive && c.anesthesiaTimer <= 0 && !c.inAgony && (c.painCryCooldown ?? 0) <= 0) {
          c.painCryCooldown = 2.4 + Math.random() * 1.6;
          const painCry = Math.random() < 0.5
            ? this.tr('AHH! acıttınnn!', 'AHH! That hurts so much!')
            : this.tr('ÜFF! ACIYOOOOR!', 'OOF! IT HURTS!');
          this.say(c, painCry, 'panic', 2.2);
        }
      }
      if (
        c.holdingWound &&
        (c.painTrembleTimer ?? 0) <= 0 &&
        (c.bonkedTimer ?? 0) <= 0 &&
        c.bleedingTimer <= 0 &&
        !c.lungsDamaged &&
        !c.stomachDamaged &&
        !c.footStabbed
      ) {
        c.holdingWound = false;
        c.stabWoundPart = 'none';
      }
      if ((c.lowHpHelpCooldown ?? 0) > 0) c.lowHpHelpCooldown = Math.max(0, (c.lowHpHelpCooldown ?? 0) - dt);
      if ((c.yapiliReactCooldown ?? 0) > 0) c.yapiliReactCooldown = Math.max(0, (c.yapiliReactCooldown ?? 0) - dt);
      if ((c.unmaskedCooldown ?? 0) > 0) c.unmaskedCooldown = Math.max(0, (c.unmaskedCooldown ?? 0) - dt);
      if ((c.fleeingUnmaskedTimer ?? 0) > 0) c.fleeingUnmaskedTimer = Math.max(0, (c.fleeingUnmaskedTimer ?? 0) - dt);
      if ((c.forceTaserTimer ?? 0) > 0) c.forceTaserTimer = Math.max(0, (c.forceTaserTimer ?? 0) - dt);
      if ((c.builderDeployCooldown ?? 0) > 0) c.builderDeployCooldown = Math.max(0, (c.builderDeployCooldown ?? 0) - dt);
      if ((c.spikeHitCooldown ?? 0) > 0) c.spikeHitCooldown = Math.max(0, (c.spikeHitCooldown ?? 0) - dt);
      if (c.wantedMasked && (!c.alive || c.arrested || c.inAgony || c.hp > 46)) {
        c.wantedMasked = false;
        c.disguiseType = 'none';
        c.hideBehindCharId = null;
      }

      // Active Molotov Burning State: writhing, black skin charring & muffled thin high-pitched screams!
      if ((c.burningTimer ?? 0) > 0) {
        c.burningTimer = Math.max(0, (c.burningTimer ?? 0) - dt);
        c.burnCharLevel = Math.min(1, (c.burnCharLevel ?? 0) + dt * 0.145);
        c.temperature = Math.min(43.5, c.temperature + dt * 3.8);
        if (!this.fires.some((f) => f.charId === c.id)) {
          this.fires.push({
            id: this.nextId++,
            x: c.x,
            y: c.y,
            radius: 36,
            life: c.burningTimer,
            maxLife: 11.5,
            charId: c.id,
            tag: 'FIRE',
          });
        }
        // Dark smoke & bright ember sparks rising from burning body
        if (Math.random() < 0.45) {
          this.particles.push({
            x: c.ragdoll.torsoTop.x + (Math.random() - 0.5) * 20,
            y: c.ragdoll.torsoTop.y - 6,
            vx: (Math.random() - 0.5) * 35,
            vy: -70 - Math.random() * 60,
            size: Math.random() > 0.45 ? 4 : 5,
            color: Math.random() > 0.4 ? '#f97316' : Math.random() > 0.5 ? '#fde047' : '#27272a',
            life: 0.45,
            maxLife: 0.45,
            gravity: -60,
          });
        }
        if (c.alive) {
          c.emotion = 'shocked';
          c.shockedTimer = 1.5;
          c.browsingPhone = false;
          c.livestreaming = false;

          // Writhe & try frantically to pat out the fire!
          const writhePhase = this.time * 22 + c.id;
          this.applyNodeImpulse(c.ragdoll.torsoTop, Math.sin(writhePhase) * 2.4, Math.cos(writhePhase * 1.3) * 1.4);
          this.applyNodeImpulse(c.ragdoll.head, Math.cos(writhePhase * 1.5) * 1.8, -0.4);
          this.applyNodeImpulse(c.ragdoll.hand, Math.sin(writhePhase * 2.2) * 3.2, Math.cos(writhePhase * 2) * 2.5);

          // Pixelated, muffled, thin pain screams
          if ((c.burnScreamCooldown ?? 0) <= 0 && c.anesthesiaTimer <= 0) {
            c.burnScreamCooldown = 0.58 + Math.random() * 0.34;
            soundEngine.playBurnScream();
            if (!c.speech && Math.random() < 0.72) {
              const burnLines =
                this.lang === 'en'
                  ? ['*Muffled scream* I AM ON FIRE!!', 'AAAHH!! GET IT OFF ME!!', 'SO HOT!! PUT ME OUT!!']
                  : ['*Boğuk çığlık* YANIYORUM!! AĞĞH!!', 'İHH!! SÖNDÜRÜN BENİ!!', 'DERİM YANIYOR!! İMDAT!!'];
              this.say(c, burnLines[Math.floor(Math.random() * burnLines.length)], 'panic', 1.8);
            }
          }

          if (!this.activeMods.has('god_mode')) {
            c.hp = Math.max(0, c.hp - dt * 13.5);
            if (c.hp <= 0) {
              c.alive = false;
              c.inAgony = false;
              c.collapsed = true;
              c.burnCharLevel = 1.0;
              c.emotion = 'dead';
              c.causeOfDeath = this.tr('Molotof Yanığı (Kömürleşme)', 'Molotov Burns (Charred Black)');
              soundEngine.playFlatline();
              this.logEvent(
                this.tr(
                  `🔥 ${c.name} yanarak kömür gibi karardı ve öldü!`,
                  `🔥 ${c.name} burned completely black and died!`
                ),
                'danger'
              );
              this.alertNearbyShocked(c, false);
            }
          }
        }
      }
      if (c.taserBeamTimer > 0) c.taserBeamTimer -= dt;
      if ((c.taserArrhythmiaTimer ?? 0) > 0) {
        c.taserArrhythmiaTimer = Math.max(0, (c.taserArrhythmiaTimer ?? 0) - dt);
      }
      if (c.liftedReactCooldown > 0) c.liftedReactCooldown -= dt;
      if (c.thrownTimer > 0) c.thrownTimer = Math.max(0, c.thrownTimer - dt);
      if (c.weatherReactCooldown > 0) c.weatherReactCooldown -= dt;
      if (c.piranhaBiteCooldown > 0) c.piranhaBiteCooldown -= dt;
      if (c.blinkTimer > 0) {
        c.blinkTimer = Math.max(0, c.blinkTimer - dt);
      } else if (
        c.alive &&
        !c.collapsed &&
        !c.inAgony &&
        c.anesthesiaTimer <= 0 &&
        c.tasedTimer <= 0 &&
        !c.headDestroyed &&
        (c.eyeBurnTimer ?? 0) <= 0
      ) {
        c.blinkCooldown = (c.blinkCooldown ?? 5.0) - dt;
        if (c.blinkCooldown <= 0) {
          c.blinkCooldown = 5.0;
          c.blinkTimer = 0.22;
          if (!c.hasConjunctivitis && !c.inToilet && this.getActiveConjunctivitisCount() < 2 && Math.random() < 0.045) {
            this.infectWithConjunctivitis(c, 'blink');
          }
        }
      }

      // Flu Syringe 2-second delayed infection
      if (c.alive && (c.fluOnsetTimer ?? 0) > 0) {
        c.fluOnsetTimer = Math.max(0, (c.fluOnsetTimer ?? 0) - dt);
        if (c.fluOnsetTimer <= 0 && !c.hasFlu) {
          this.infectWithFlu(c, false, undefined, 'syringe');
        }
      }

      // Eye Irritant Syringe: holds burning eyes, then develops non-contagious conjunctivitis
      if (c.alive && (c.eyeBurnTimer ?? 0) > 0) {
        c.eyeBurnTimer = Math.max(0, (c.eyeBurnTimer ?? 0) - dt);
        c.browsingPhone = false;
        c.livestreaming = false;
        c.livestreamTargetId = null;
        c.backingAwayTimer = 0;
        c.neutralLeaveTimer = 0;
        if (Math.random() < dt * 3.5) {
          this.particles.push({
            x: c.ragdoll.head.x + c.facing * 6 + (Math.random() - 0.5) * 6,
            y: c.ragdoll.head.y + 1,
            vx: (Math.random() - 0.5) * 28,
            vy: -12,
            size: 3,
            color: '#fda4af',
            life: 0.55,
            maxLife: 0.55,
            gravity: 320,
          });
        }
        if (c.eyeBurnTimer <= 0) {
          this.infectWithConjunctivitis(c, 'eye_irritant');
        }
      }

      // Shotgun uprising 5-second countdown -> starts rampage and attacks everyone!
      if (
        c.alive &&
        c.weapon === 'shotgun' &&
        (c.rampageTimer ?? 0) > 0 &&
        c.anesthesiaTimer <= 0 &&
        !c.arrested &&
        c.tasedTimer <= 0
      ) {
        c.rampageTimer = (c.rampageTimer ?? 0) - dt;
        if (c.rampageTimer <= 0) {
          c.rampageTimer = -1;
          c.emotion = 'angry';
          c.browsingPhone = false;
          c.wantedLevel = Math.max(1, c.wantedLevel ?? 0);
          this.dispatchPolice(c);
          this.say(
            c,
            this.tr('İSYAN BAŞLADI!! HERKESİ VURACAĞIM!!', 'UPRISING STARTED!! NOBODY SURVIVES!!'),
            'panic',
            3.4
          );
          this.logEvent(
            this.tr(
              `🔥 ${c.name} pompalı tüfeğiyle 5 saniyenin ardından İSYAN başlattı!`,
              `🔥 ${c.name} started a shotgun UPRISING after 5 seconds!`
            ),
            'danger'
          );
        }
      }

      // NPC Phone Calls (skipped if collapsed/unconscious/exhausted/inToilet)
      if (
        c.alive &&
        c.browsingPhone &&
        !c.collapsed &&
        !c.inAgony &&
        !c.inToilet &&
        !c.headDestroyed &&
        (c.exhaustedTimer ?? 0) <= 0 &&
        c.anesthesiaTimer <= 0 &&
        !c.speech
      ) {
        c.phoneTimer = (c.phoneTimer ?? 0) + dt;
        if (c.phoneTimer >= 7.5 + Math.random() * 5.0) {
          c.phoneTimer = 0;
          const phoneLines =
            this.lang === 'en'
              ? [
                  'Hello mom, yes I am getting groceries!',
                  'Hey buddy, how are you doing?',
                  'Mom I will call you back later, busy now!',
                  'Yeah at the plaza, hanging out with friends.',
                ]
              : [
                  'Alo anne, evet marketteyim ekmek alıyorum!',
                  'Nasılsın kanka, iyi valla takılıyoruz.',
                  'Anne sonra ararım, oyindayım şimdi!',
                  'Evet dostum meydandayım, bekliyorum.',
                ];
          const line = phoneLines[Math.floor(Math.random() * phoneLines.length)];
          this.say(c, line, 'happy', 2.8);
          this.capturePhoto(c, line, c.x, c.y - 30);
        }
      }

      // Anesthesia 10-second knockout: STRICTLY ZERO speech bubbles allowed!
      if (c.anesthesiaTimer > 0) {
        c.anesthesiaTimer = Math.max(0, c.anesthesiaTimer - dt);
        c.speech = null;
        c.cryTimer = 0;
        c.collapsed = true;
        c.inAgony = false;
        c.browsingPhone = false;
        c.livestreaming = false;
        c.hostileToId = null;
        if (c.anesthesiaTimer <= 0 && c.alive) {
          c.collapsed = false;
          c.emotion = 'shocked';
          c.shockedTimer = 2.0;
          this.say(c, this.tr('Başım dönüyor... ne oldu, uyumuşum!', 'So dizzy... what happened, I passed out!'), 'alert', 2.8);
        }
      }

      // Sad Crying Tears for Hospital Flower Visitors, Foot-Shot Victims & Emotional Patients
      if (c.alive && (c.cryTimer ?? 0) > 0 && c.anesthesiaTimer <= 0) {
        c.cryTimer = Math.max(0, (c.cryTimer ?? 0) - dt);
        if (Math.random() < dt * 2.2) {
          this.particles.push({
            x: c.ragdoll.head.x + c.facing * 5 + (Math.random() - 0.5) * 6,
            y: c.ragdoll.head.y + 3,
            vx: (Math.random() - 0.5) * 26,
            vy: -12,
            size: 3,
            color: '#38bdf8',
            life: 0.65,
            maxLife: 0.65,
            gravity: 460,
          });
        }
      }

      // Foot shot initial normal/startled pause -> sits pinned crying & calls out nearby livestreamers or cries for help
      if (c.alive && (c.footShotDelayTimer ?? 0) > 0 && c.anesthesiaTimer <= 0) {
        c.footShotDelayTimer = Math.max(0, (c.footShotDelayTimer ?? 0) - dt);
        if (c.footShotDelayTimer <= 0) {
          c.footStabbed = true;
          c.footSitX = undefined;
          c.backingAwayTimer = 0;
          c.vx = 0;
          c.cryTimer = Math.max(c.cryTimer ?? 0, 20.0);
          c.streamerScoldCooldown = 0.7;
          soundEngine.playCry();
          const hasStreamer = this.hasNearbyLivestreamer(c, 420);
          this.say(
            c,
            hasStreamer
              ? this.tr('Hey sen şu telefonu bırak!', 'Hey you, put down that phone!')
              : this.tr('Yardım edin yardım!', 'Help me, help!!'),
            'panic',
            3.8
          );
        }
      }

      if (c.alive && (c.cryTimer ?? 0) > 0 && c.footStabbed && c.anesthesiaTimer <= 0 && c.carriedByCharId == null) {
        if (Math.random() < dt * 0.24) {
          soundEngine.playCry();
        }
        c.streamerScoldCooldown = Math.max(0, (c.streamerScoldCooldown ?? 0) - dt);
        if (c.streamerScoldCooldown <= 0) {
          const streamers = this.characters.filter(
            (o) =>
              o.id !== c.id &&
              o.alive &&
              !o.removed &&
              o.anesthesiaTimer <= 0 &&
              !o.hasConjunctivitis &&
              (o.eyeBurnTimer ?? 0) <= 0 &&
              o.livestreaming &&
              (o.helperStage ?? 'none') === 'none' &&
              Math.hypot(o.x - c.x, o.y - c.y) < 420
          );
          if (streamers.length > 0) {
            c.streamerScoldCooldown = 4.4;
            c.facing = streamers[0].x >= c.x ? 1 : -1;
            this.say(
              c,
              this.tr('Hey sen şu telefonu bırak!', 'Hey you, put down that phone!'),
              'panic',
              3.8
            );

            let hasHelper = this.characters.some(
              (h) => !h.removed && h.alive && h.helpingTargetId === c.id
            );
            for (const st of streamers) {
              if (st.helperDecidedForId === c.id) continue;
              st.helperDecidedForId = c.id;
              const eligibleHelper =
                !hasHelper &&
                !['police', 'guard', 'cadet', 'warden', 'doctor', 'paramedic', 'cashier'].includes(st.kind) &&
                !st.isVillain &&
                !st.footStabbed &&
                (st.wantedLevel ?? 0) < 1;
              // Strictly 2 outcomes when a streamer is near a foot-injured fruit:
              // 1) Stream goes Trending & FruitBeast arrives, OR 2) Streamer drops phone & helps!
              const goTrendingOutcome = Boolean(st.isTrendingStream) || !eligibleHelper || Math.random() < 0.5;
              if (goTrendingOutcome) {
                st.isTrendingStream = true;
                st.liveViewers = 100000;
                st.livestreamTimer = Math.max(st.livestreamTimer, 18);
                st.livestreamTargetId = c.id;
                this.spawnBurst(st.x, st.y - 34, '#facc15', 16, 150);
                this.say(
                  st,
                  this.tr(
                    '🔥 TREND OLDUK!! 100.000 İZLEYİCİ! FRUITBEAST GELİYOR!!',
                    '🔥 WE ARE TRENDING!! 100,000 VIEWERS! FRUITBEAST IS COMING!!'
                  ),
                  'live',
                  3.8
                );
                this.logEvent(
                  this.tr(
                    `🔥 ${st.name} yayını trend oldu (100.000 izleyici) ve FruitBeast sahneye geliyor!`,
                    `🔥 ${st.name}'s stream went trending (100,000 viewers) and FruitBeast is arriving!`
                  ),
                  'good'
                );
                this.spawnFruitBeast(c.x, c.y);
              } else {
                hasHelper = true;
                let safeX = c.x + (Math.random() < 0.5 ? -360 : 360);
                if (this.mapId === 'hospital') {
                  safeX = this.hospitalMinX + 190;
                } else if (this.mapId === 'store') {
                  safeX = this.storeMinX + 260;
                } else if (this.mapId === 'pool') {
                  safeX =
                    c.x < (this.poolLeftX + this.poolRightX) * 0.5
                      ? this.poolLeftX - 240
                      : this.poolRightX + 240;
                } else if (this.hasHouseZone()) {
                  safeX = c.x < (this.houseMinX + this.houseMaxX) * 0.5 ? this.houseMinX + 160 : this.houseMaxX - 160;
                } else {
                  const threat = this.characters.find(
                    (th) =>
                      th.id !== c.id &&
                      th.alive &&
                      !th.removed &&
                      (this.isEvilAttacker(th) || th.hostileToId === c.id || th.weapon === 'knife') &&
                      Math.abs(th.x - c.x) < 520
                  );
                  const dirAway = threat ? (c.x >= threat.x ? 1 : -1) : c.x < (this.worldMinX + this.worldMaxX) * 0.5 ? 1 : -1;
                  safeX = Math.max(
                    this.worldMinX + 120,
                    Math.min(this.worldMaxX - 120, c.x + dirAway * (340 + Math.random() * 80))
                  );
                }
                st.livestreaming = false;
                st.isTrendingStream = false;
                st.livestreamTargetId = null;
                st.browsingPhone = false;
                st.shockedTimer = 0;
                st.backingAwayTimer = 0;
                st.helpingTargetId = c.id;
                st.helperStage = 'approaching';
                st.helperSafeX = safeX;
                st.helperCarryStyle = Math.random() < 0.5 ? 'piggyback' : 'arms';
                this.say(
                  st,
                  this.tr(
                    'Tamam telefonu bıraktım! Sana yardım edeceğim!',
                    'Okay putting down my phone! I will help you!'
                  ),
                  'happy',
                  3.0
                );
              }
            }
          } else {
            c.streamerScoldCooldown = 4.2;
            this.say(c, this.tr('Yardım edin yardım!', 'Help me, help!!'), 'panic', 3.4);
          }
        }
      }

      // Bystander livestreamer calmly says "..." with a neutral face and walks away (never if blurry vision / conjunctivitis)
      if (c.alive && (c.neutralLeaveTimer ?? 0) > 0 && c.anesthesiaTimer <= 0) {
        if (c.hasConjunctivitis || (c.eyeBurnTimer ?? 0) > 0) {
          c.neutralLeaveTimer = 0;
          c.backingAwayTimer = 0;
        } else {
          c.neutralLeaveTimer = Math.max(0, (c.neutralLeaveTimer ?? 0) - dt);
          if (c.neutralLeaveTimer <= 0) {
            c.livestreaming = false;
            c.livestreamTargetId = null;
            c.browsingPhone = false;
            c.shockedTimer = 0;
            c.emotion = 'neutral';
            c.neutralFaceTimer = 6.0;
            c.backingAwayFromX = c.neutralLeaveFromX ?? c.x;
            c.backingAwayTimer = 4.6;
            this.say(c, '...', 'normal', 2.8);
          }
        }
      }

      if ((c.neutralFaceTimer ?? 0) > 0) {
        c.neutralFaceTimer = Math.max(0, (c.neutralFaceTimer ?? 0) - dt);
        if (c.alive && !c.inAgony && !c.collapsed && c.anesthesiaTimer <= 0) {
          c.emotion = 'neutral';
        }
        if (c.neutralFaceTimer <= 0 && c.alive && c.emotion === 'neutral') {
          c.emotion = 'happy';
        }
      }

      // Running heart rate acceleration
      if (c.alive && !c.collapsed && ((c.manualRunning && (c.manualMoveDir ?? 0) !== 0) || Math.abs(c.vx) > 135)) {
        c.heartRate += (152 - c.heartRate) * Math.min(1, dt * 1.5);
      } else if (c.alive && !c.collapsed) {
        c.heartRate += (76 - c.heartRate) * Math.min(1, dt * 0.9);
      }

      // Banana peel instant ragdoll slip check
      for (const it of this.items) {
        if (!it.consumed && it.kind === 'banana_peel' && it.id !== this.draggedItemId) {
          const r = c.ragdoll;
          const hitFeet =
            Math.hypot(r.footL.x - it.x, r.footL.y - it.y) < 28 ||
            Math.hypot(r.footR.x - it.x, r.footR.y - it.y) < 28 ||
            (Math.abs(c.x - it.x) < 26 && Math.abs(c.y + 38 - it.y) < 28);
          if (c.alive && !c.collapsed && !c.onStretcher && hitFeet) {
            it.consumed = true;
            c.collapsed = true;
            c.emotion = 'shocked';
            c.slipTimer = 2.2;
            const slideDir = this.mapId === 'stairs' && c.x >= 260 ? 1 : (c.vx !== 0 ? Math.sign(c.vx) : c.facing);
            this.applyNodeImpulse(r.footL, slideDir * 9.5, -5.0);
            this.applyNodeImpulse(r.footR, slideDir * 9.5, -5.0);
            this.applyNodeImpulse(r.head, -slideDir * 4.5, 2.2);
            this.applyNodeImpulse(r.torsoTop, slideDir * 3.0, -1.5);
            soundEngine.playThud(0.75);
            this.spawnBurst(c.x, it.y - 4, '#facc15', 12, 120);
            this.say(c, this.tr('Ah! Kim bunu buraya bıraktı?!', 'Ouch! Who left this here?!'), 'panic', 2.8);
            const bystander = this.characters.find(
              (o) => o.id !== c.id && o.alive && !o.removed && Math.hypot(o.x - c.x, o.y - c.y) < 220
            );
            if (bystander) {
              this.say(bystander, 'ahahah şuna bak nasılda kaydı 🤣', 'happy', 2.8);
            }
          }
        }
      }
      if (c.slipTimer && c.slipTimer > 0) {
        c.slipTimer -= dt;
        c.collapsed = true;
        if (c.slipTimer <= 0 && c.alive) {
          c.collapsed = false;
          c.emotion = 'happy';
        }
      }

      if (c.bruisedParts && c.bruisedParts.length > 0) {
        const bPal = FRUIT_BLOOD_COLORS[this.getVisualFruit(c)];
        for (const bp of c.bruisedParts) {
          bp.timer -= dt;
          if (bp.hasTear && (bp.dripDropsLeft ?? 0) > 0) {
            bp.dripTick = (bp.dripTick ?? 0.25) - dt;
            if (bp.dripTick <= 0) {
              bp.dripTick = 0.28;
              bp.dripDropsLeft = (bp.dripDropsLeft ?? 1) - 1;
              const r = c.ragdoll;
              let bx = (r.torsoTop.x + r.hip.x) * 0.5 + bp.xOffset;
              let by = (r.torsoTop.y + r.hip.y) * 0.5 + bp.yOffset;
              if (bp.part === 'head') {
                bx = r.head.x + bp.xOffset;
                by = r.head.y + bp.yOffset;
              } else if (bp.part === 'arm') {
                bx = (r.torsoTop.x + r.hand.x) * 0.5 + bp.xOffset;
                by = (r.torsoTop.y + r.hand.y) * 0.5 + bp.yOffset;
              } else if (bp.part === 'legL') {
                bx = (r.hip.x + r.footL.x) * 0.5 + bp.xOffset;
                by = (r.hip.y + r.footL.y) * 0.5 + bp.yOffset;
              } else if (bp.part === 'legR') {
                bx = (r.hip.x + r.footR.x) * 0.5 + bp.xOffset;
                by = (r.hip.y + r.footR.y) * 0.5 + bp.yOffset;
              }
              this.particles.push({
                x: bx + (Math.random() - 0.5) * 3,
                y: by + 1,
                vx: (Math.random() - 0.5) * 16,
                vy: 14,
                size: 3,
                color: Math.random() < 0.5 ? bPal.primary : bPal.dark,
                life: 5.0,
                maxLife: 5.0,
                gravity: 620,
                sticky: true,
                puddle: true,
              });
            }
          }
        }
        const beforeCount = c.bruisedParts.length;
        c.bruisedParts = c.bruisedParts.filter((bp) => bp.timer > 0);
        const healedCount = beforeCount - c.bruisedParts.length;
        if (healedCount > 0 && c.alive) {
          c.hp = Math.min(c.maxHp, c.hp + healedCount * 12);
          c.blood = Math.min(100, c.blood + healedCount * 6);
          if (c.bruisedParts.length === 0) {
            c.painTrembleTimer = 0;
            c.bonkedTimer = 0;
            if (!c.lungsDamaged && !c.stomachDamaged && !c.footStabbed && c.bleedingTimer <= 0) {
              c.holdingWound = false;
              c.stabWoundPart = 'none';
            }
            if (c.hp > 20) {
              c.inAgony = false;
              if (
                !c.cardiacArrest &&
                c.anesthesiaTimer <= 0 &&
                c.tasedTimer <= 0 &&
                (c.slipTimer ?? 0) <= 0
              ) {
                c.collapsed = false;
              }
            }
            if (!c.hasFlu && c.toxicBurgerStage === 'none' && c.bleedingTimer <= 0 && !c.cardiacArrest) {
              c.emotion = 'happy';
            }
            this.spawnBurst(c.x, c.y - 10, '#4ade80', 10, 110);
            if (c.anesthesiaTimer <= 0 && !c.speech) {
              this.say(
                c,
                this.tr('Morluklarım geçti, tamamen iyileştim!', 'My bruises faded away, I am healed!'),
                'happy',
                2.6
              );
            }
          } else {
            this.spawnBurst(c.x, c.y - 8, '#86efac', 5, 80);
          }
        }
      }

      // Stamina (30 seconds continuous run -> nefes nefese exhaustion, then slow recovery)
      const isActivelyRunning =
        this.controlPanelCharId === c.id &&
        c.alive &&
        !c.collapsed &&
        !c.inAgony &&
        c.tasedTimer <= 0 &&
        c.anesthesiaTimer <= 0 &&
        Boolean(c.manualRunning) &&
        (c.manualMoveDir ?? 0) !== 0 &&
        !c.footStabbed &&
        (c.exhaustedTimer ?? 0) <= 0 &&
        c.stamina > 0;

      if (isActivelyRunning) {
        // 100 stamina / 30 seconds = 3.3333 per second
        c.stamina = Math.max(0, c.stamina - dt * (100 / 30));
        c.heartRate = Math.min(168, c.heartRate + dt * 11);
        if (c.stamina <= 0) {
          c.stamina = 0;
          c.manualRunning = false;
          c.exhaustedTimer = 5.0;
          soundEngine.playPantBreath();
          if (c.anesthesiaTimer <= 0) {
            this.say(
              c,
              this.tr('*Hıh... hıh...* Çok koştum, nefes nefese kaldım!', '*Panting...* Out of breath from running!'),
              'alert',
              3.2
            );
          }
        }
      } else if (c.alive) {
        if ((c.exhaustedTimer ?? 0) > 0) {
          c.exhaustedTimer = Math.max(0, (c.exhaustedTimer ?? 0) - dt);
          // Slowly recover stamina while catching breath
          c.stamina = Math.min(100, c.stamina + dt * 5.2);
          if (Math.random() < dt * 0.65) {
            soundEngine.playPantBreath();
          }
        } else if (c.stamina < 100) {
          const regenRate = (c.manualMoveDir ?? 0) !== 0 ? 4.5 : 7.5;
          c.stamina = Math.min(100, c.stamina + dt * regenRate);
        }
      }

      if (c.speech) {
        if (c.anesthesiaTimer > 0) {
          c.speech = null;
        } else {
          c.speech.timer -= dt;
          if (c.speech.timer <= 0) c.speech = null;
        }
      }

      // Acid Syringe progressive skin erosion
      if (c.acidActive && !c.removed) {
        c.acidDissolve = Math.min(1, c.acidDissolve + dt * 0.085);
        if (Math.random() < 0.16) {
          this.particles.push({
            x: c.ragdoll.torsoTop.x + (Math.random() - 0.5) * 26,
            y: c.ragdoll.torsoTop.y + (Math.random() - 0.5) * 24,
            vx: (Math.random() - 0.5) * 28,
            vy: -35 - Math.random() * 25,
            size: 3,
            color: Math.random() > 0.4 ? '#a3e635' : '#65a30d',
            life: 0.45,
            maxLife: 0.45,
            gravity: 60,
          });
        }
        if (c.alive && !this.activeMods.has('god_mode')) {
          c.hp = Math.max(0, c.hp - dt * 6.5);
          if (c.hp <= 0) {
            c.alive = false;
            c.inAgony = false;
            c.collapsed = true;
            c.emotion = 'dead';
            c.causeOfDeath = this.tr('Asit Şırıngası (Doku Erimesi)', 'Acid Syringe (Tissue Dissolution)');
            soundEngine.playFlatline();
            this.logEvent(
              this.tr(`${c.name} asit şırıngasından eriyerek öldü!`, `${c.name} dissolved from the acid syringe!`),
              'danger'
            );
            this.alertNearbyShocked(c, false);
          }
        }
      }

      // Poison Syringe 5-second bystander realization
      if (!c.alive && !c.poisonRealized && (c.causeOfDeath.includes('Zehir Şırıngası') || c.causeOfDeath.includes('Poison Syringe'))) {
        c.poisonRealizationTimer += dt;
        if (c.poisonRealizationTimer >= 5.0) {
          c.poisonRealized = true;
          this.logEvent(
            this.tr(`Herkes 5 saniye sonra ${c.name} adlı meyvenin gerçekten öldüğünü fark etti!`, `After 5 seconds, everyone realized ${c.name} is actually dead!`),
            'danger'
          );
          for (const other of this.characters) {
            if (
              other.id !== c.id &&
              other.alive &&
              other.anesthesiaTimer <= 0 &&
              !other.inAgony &&
              !other.hasConjunctivitis &&
              (other.eyeBurnTimer ?? 0) <= 0 &&
              Math.hypot(other.x - c.x, other.y - c.y) < 280
            ) {
              other.emotion = 'shocked';
              other.shockedTimer = 3.2;
              this.say(
                other,
                this.tr('HAYIR! Şaka yapmıyormuş... GERÇEKTEN ÖLMÜŞ!!', 'NO! Not joking... THEY ARE ACTUALLY DEAD!!'),
                'panic',
                3.2
              );
            }
          }
        }
      }

      // Agony State (Crawling, Crying, Shedding Tears)
      if (c.alive && c.inAgony && c.anesthesiaTimer <= 0) {
        c.agonyTimer += dt;
        c.agonyCryTick += dt;
        c.emotion = 'bleeding';
        if (c.agonyCryTick >= 1.65) {
          c.agonyCryTick = 0;
          soundEngine.playCry();
          for (let t = 0; t < 2; t++) {
            this.particles.push({
              x: c.ragdoll.head.x + c.facing * 6 + (Math.random() - 0.5) * 8,
              y: c.ragdoll.head.y + 4,
              vx: (Math.random() - 0.5) * 35,
              vy: -15,
              size: 3,
              color: '#38bdf8',
              life: 0.65,
              maxLife: 0.65,
              gravity: 480,
            });
          }
          if (!c.speech && Math.random() < 0.6) {
            const cries =
              this.lang === 'en'
                ? ['*Sobbing* Help... I can barely crawl...', 'It hurts so much... somebody save me!']
                : ['*Ağlıyor* Ühühü... sürünüyorum, yardım edin!', 'Çok acıyor... biri beni kurtarsın!'];
            this.say(c, cries[Math.floor(Math.random() * cries.length)], 'panic', 2.4);
          }
        }
      }

      if ((c.heimlichCooldown ?? 0) > 0) {
        c.heimlichCooldown = Math.max(0, (c.heimlichCooldown ?? 0) - dt);
      }

      if (c.shockedTimer > 0) {
        c.shockedTimer -= dt;
        if (
          c.shockedTimer <= 0 &&
          c.alive &&
          !c.collapsed &&
          !c.inAgony &&
          c.anesthesiaTimer <= 0 &&
          c.toxicBurgerStage === 'none' &&
          (c.poisonPillTimer ?? 0) <= 0 &&
          c.bleedingTimer <= 0 &&
          c.tasedTimer <= 0
        ) {
          c.emotion = 'happy';
        }
      }

      if (c.livestreaming) {
        const minActiveStreamerId = this.characters.reduce<number>(
          (minId, o) => (!o.removed && o.alive && o.livestreaming && o.id < minId ? o.id : minId),
          Infinity
        );
        if (!this.canOpenLivestream(c) || c.id > minActiveStreamerId) {
          c.livestreaming = false;
          c.isTrendingStream = false;
          c.livestreamTargetId = null;
        } else if (c.isStreamerLemon && this.hasHouseZone() && !this.houseRoofCollapsed) {
          c.livestreamTimer = 999999;
          if (!c.isTrendingStream && Math.random() < 0.05) {
            c.liveViewers = Math.max(320, Math.min(890, c.liveViewers + Math.floor(Math.random() * 7) - 3));
          }
        } else {
          c.livestreamTimer -= dt;
          if (!c.isTrendingStream && Math.random() < 0.04) c.liveViewers += Math.floor(Math.random() * 5);
          if (c.livestreamTimer <= 0) {
            c.livestreaming = false;
            c.isTrendingStream = false;
            c.livestreamTargetId = null;
          }
        }
      }

      // Taser electrocution timer -> dramatic writhing & convulsing on the floor!
      if (c.tasedTimer > 0 && c.alive) {
        c.tasedTimer -= dt;
        c.collapsed = true;
        c.emotion = 'shocked';
        const r = c.ragdoll;
        const w1 = Math.sin(this.time * 46 + c.id * 1.3);
        const w2 = Math.cos(this.time * 39 + c.id * 2.1);
        this.applyNodeImpulse(r.head, w2 * 3.8 + (Math.random() - 0.5) * 3.0, -Math.abs(w1) * 2.2);
        this.applyNodeImpulse(r.torsoTop, w1 * 6.5 + (Math.random() - 0.5) * 4.5, w2 * 4.2 - 1.2);
        this.applyNodeImpulse(r.hip, -w1 * 5.2 + (Math.random() - 0.5) * 3.8, -w2 * 3.4);
        this.applyNodeImpulse(r.hand, -w2 * 7.8 + (Math.random() - 0.5) * 5.5, w1 * 5.8 - 1.6);
        this.applyNodeImpulse(r.footL, w1 * 6.6 + (Math.random() - 0.5) * 4.5, -Math.abs(w2) * 3.2);
        this.applyNodeImpulse(r.footR, -w1 * 6.6 + (Math.random() - 0.5) * 4.5, -Math.abs(w1) * 3.2);
        if (c.tasedTimer <= 0) {
          c.tasedByPoliceId = null;
          if (!c.arrested) c.collapsed = false;
        }
      }

      // 1. Toxic Burger progression
      if (c.alive && c.toxicBurgerStage !== 'none') {
        c.toxicBurgerTimer += dt;
        if (c.toxicBurgerStage === 'tasting') {
          c.temperature += dt * 1.1;
          if (c.toxicBurgerTimer >= 1.3) {
            c.toxicBurgerStage = 'vomiting';
            c.emotion = 'sick';
            this.say(c, 'Öğğğ! Kusuyorum, çok kötüyüm!', 'panic', 2.4);
          }
        } else if (c.toxicBurgerStage === 'vomiting') {
          c.temperature += dt * 1.25;
          c.vomitTick += dt;
          if (c.vomitTick >= 0.16) {
            c.vomitTick = 0;
            soundEngine.playVomit();
            for (let k = 0; k < 4; k++) {
              this.particles.push({
                x: c.ragdoll.head.x + c.facing * 16,
                y: c.ragdoll.head.y + 8,
                vx: c.facing * (70 + Math.random() * 90),
                vy: -40 + Math.random() * 60,
                size: 5,
                color: Math.random() > 0.35 ? '#84cc16' : '#eab308',
                life: 4.5,
                maxLife: 4.5,
                gravity: 700,
                sticky: true,
              });
            }
          }
          if (c.toxicBurgerTimer >= 3.5) {
            c.toxicBurgerStage = 'collapsed';
            c.collapsed = true;
            c.emotion = 'sick';
            soundEngine.playThud(1.1);
            this.say(c, 'Ateşim yanıyor... *yığıldı*', 'panic', 3.5);
            this.alertNearbyShocked(c, true);
            this.dispatchAmbulance(c);
          }
        } else if (c.toxicBurgerStage === 'collapsed') {
          c.temperature = Math.min(41.8, c.temperature + dt * 0.45);
          if (Math.random() < 0.08) {
            this.particles.push({
              x: c.ragdoll.head.x + (Math.random() - 0.5) * 24,
              y: c.ragdoll.head.y - 14,
              vx: (Math.random() - 0.5) * 20,
              vy: -55,
              size: 4,
              color: '#f87171',
              life: 0.7,
              maxLife: 0.7,
              gravity: -20,
            });
          }
        }
      }

      // 2. Toxic Cola progression (airway closes in 2.0 seconds)
      if (c.alive && c.toxicColaTimer > 0) {
        c.toxicColaTimer += dt;
        c.airway = Math.max(0, 100 * (1 - c.toxicColaTimer / 2.0));
        c.emotion = 'choking';
        if (c.toxicColaTimer >= 2.0) {
          if (this.activeMods.has('god_mode')) {
            c.toxicColaTimer = 0;
            c.airway = 100;
            c.emotion = 'happy';
          } else {
            c.airway = 0;
            c.alive = false;
            c.collapsed = true;
            c.emotion = 'dead';
            c.causeOfDeath = this.tr('Zehirli Kola (Boğulma)', 'Toxic Cola (Asphyxiation)');
            soundEngine.playFlatline();
            this.say(c, this.tr('Nefes borum kapandı...', 'My airway closed up...'), 'panic', 2.8);
            this.logEvent(
              this.tr(`${c.name} zehirli koladan boğularak öldü!`, `${c.name} suffocated from toxic cola!`),
              'danger'
            );
            this.alertNearbyShocked(c, false);
          }
        }
      }

      // 2b. Over-cola upset stomach & vomiting (after 6 colas -> cured by 6 waters)
      if (c.alive && c.colaSick) {
        c.emotion = 'sick';
        c.vomitTick += dt;
        if (!this.activeMods.has('god_mode')) {
          c.hp = Math.max(18, c.hp - dt * 1.1);
        }
        if (c.vomitTick >= 1.1) {
          c.vomitTick = 0;
          soundEngine.playVomit();
          this.spawnVomit(c, c.ragdoll.head.x, c.ragdoll.head.y + 4, c.facing);
          if (Math.random() < 0.45 && !c.speech) {
            this.say(
              c,
              this.tr('Midem çok kötü... *öğğ* Su lazım!', 'My stomach hurts so bad... *ugh* Need water!'),
              'alert',
              2.0
            );
          }
        }
      }

      // 2c. Suspicious Poison-Pill Drink progression:
      // Bitter taste -> coughs within 3s -> airway closes within 1s -> turns purple & suffocates!
      if (c.alive && c.suspiciousStage !== 'none') {
        c.suspiciousTimer += dt;
        if (c.suspiciousStage === 'tasting') {
          c.emotion = 'shocked';
          if (c.suspiciousTimer >= 2.4) {
            c.suspiciousStage = 'coughing';
            c.suspiciousTimer = 0;
            c.suspiciousCoughTick = 0;
            c.emotion = 'sick';
            soundEngine.playCough();
            this.say(
              c,
              this.tr('Ne oluyor yahu öksürüyorum!', 'What is going on, I am coughing!'),
              'alert',
              2.1
            );
          }
        } else if (c.suspiciousStage === 'coughing') {
          c.emotion = 'sick';
          c.suspiciousCoughTick += dt;
          if (c.suspiciousCoughTick >= 0.6) {
            c.suspiciousCoughTick = 0;
            soundEngine.playCough();
          }
          if (c.suspiciousTimer >= 1.3) {
            c.suspiciousStage = 'choking';
            c.suspiciousTimer = 0;
            c.emotion = 'choking';
            this.say(
              c,
              this.tr('Nefes almak çok zor... boğuluyorum!', "It's so hard to breathe... I'm suffocating!"),
              'panic',
              2.2
            );
          }
        } else if (c.suspiciousStage === 'choking') {
          c.airway = Math.max(0, 100 * (1 - c.suspiciousTimer / 1.0));
          c.emotion = 'choking';
          if (c.suspiciousTimer >= 0.45 && c.suspiciousTimer - dt < 0.45) {
            this.say(
              c,
              this.tr('Nefes almak çok zor!', "It's so hard to breathe!"),
              'panic',
              1.6
            );
          }
          if (c.suspiciousTimer >= 1.0) {
            if (this.activeMods.has('god_mode')) {
              c.suspiciousStage = 'none';
              c.suspiciousTimer = 0;
              c.airway = 100;
              c.emotion = 'happy';
            } else {
              c.suspiciousStage = 'none';
              c.suspiciousTimer = 0;
              c.airway = 0; // stays purple after hypoxia death
              c.alive = false;
              c.collapsed = true;
              c.emotion = 'dead';
              c.causeOfDeath = this.tr('Zehir Haplı İçecek (Havasızlık)', 'Poison-Pill Drink (Hypoxia)');
              soundEngine.playFlatline();
              this.say(c, this.tr('Nefes... yolum kapandı...', "Can't... breathe..."), 'panic', 2.8);
              this.logEvent(
                this.tr(`${c.name} zehirli haptan havasızlıktan morarıp öldü!`, `${c.name} turned purple and suffocated from the poison pill!`),
                'danger'
              );
              this.alertNearbyShocked(c, false);
            }
          }
        }
      }

      // 2d. Fried Chicken / KFC 10% Throat-Choking Progression (suffocates in 5.0s unless saved by Heimlich / doctor!)
      if (c.alive && (c.chokingFoodTimer ?? 0) > 0) {
        const beingHeimliched = this.characters.some(
          (o) => !o.removed && o.alive && o.kind === 'police' && o.heimlichTargetId === c.id && (o.heimlichTimer ?? 0) > 0
        );
        const prevT = c.chokingFoodTimer ?? 0;
        const nextT = prevT + dt * (beingHeimliched ? 0.45 : 1);
        c.chokingFoodTimer = nextT;
        c.airway = Math.max(0, 100 * (1 - nextT / 5.0));
        c.emotion = 'choking';
        if (Math.floor(nextT * 2.2) !== Math.floor(prevT * 2.2)) {
          soundEngine.playCough();
        }
        if (nextT >= 5.0) {
          if (this.activeMods.has('god_mode')) {
            c.chokingFoodTimer = 0;
            c.airway = 100;
            c.emotion = 'happy';
          } else {
            c.chokingFoodTimer = 0;
            c.airway = 0;
            c.alive = false;
            c.inAgony = false;
            c.collapsed = true;
            c.emotion = 'dead';
            c.causeOfDeath = this.tr('Boğulma (Boğazda Kızarmış Tavuk Kaldı)', 'Asphyxiation (Choked on Fried Chicken)');
            c.damagedParts.push({
              part: this.tr('Boğaz / Solunum Yolu', 'Throat / Airway'),
              desc: this.tr('Kızarmış tavuk parçası nefes borusunu tıkadı', 'Fried chicken piece obstructed the airway'),
            });
            soundEngine.playFlatline();
            this.say(c, this.tr('Nefes... boğazım tıkandı...', "Can't breathe... choked..."), 'panic', 2.8);
            this.logEvent(
              this.tr(`${c.name} boğazında kızarmış tavuk kaldığı için nefessizlikten öldü!`, `${c.name} choked to death on fried chicken!`),
              'danger'
            );
            this.alertNearbyShocked(c, false);
          }
        }
      }

      // 2e. Direct Poison Pill Progression: Burning Throat + Simultaneous Coughing & Heavy Vomiting -> Fatal Dehydration!
      if (c.alive && (c.poisonPillTimer ?? 0) > 0) {
        const prevP = c.poisonPillTimer ?? 0;
        const nextP = prevP + dt;
        c.poisonPillTimer = nextP;
        c.dehydration = Math.min(100, (c.dehydration ?? 0) + dt * 13.5);
        c.emotion = nextP < 1.5 ? 'choking' : 'sick';
        if (!this.activeMods.has('god_mode')) {
          c.hp = Math.max(6, c.hp - dt * 5.2);
        }

        // Burning throat orange/red flame-like embers near neck/mouth
        if (Math.random() < 0.28) {
          this.particles.push({
            x: c.ragdoll.head.x + c.facing * 5 + (Math.random() - 0.5) * 8,
            y: c.ragdoll.head.y + 8 + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 24,
            vy: -42 - Math.random() * 28,
            size: 3.5,
            color: Math.random() > 0.4 ? '#f97316' : '#ef4444',
            life: 0.42,
            maxLife: 0.42,
            gravity: -25,
          });
        }

        // Simultaneous violent coughing
        c.poisonPillCoughTick = (c.poisonPillCoughTick ?? 0) + dt;
        if (c.poisonPillCoughTick >= 0.58) {
          c.poisonPillCoughTick = 0;
          soundEngine.playCough();
          this.applyNodeImpulse(c.ragdoll.head, c.facing * 2.2, 1.5);
        }

        // Heavy relentless vomiting draining hydration
        c.poisonPillVomitTick = (c.poisonPillVomitTick ?? 0) + dt;
        if (c.poisonPillVomitTick >= 0.36) {
          c.poisonPillVomitTick = 0;
          soundEngine.playVomit();
          this.spawnVomit(c, c.ragdoll.head.x, c.ragdoll.head.y + 4, c.facing);
        }

        if (prevP < 2.2 && nextP >= 2.2 && c.anesthesiaTimer <= 0) {
          this.say(
            c,
            this.tr(
              'ÖHÖ ÖĞĞHH! Hem öksürüyorum hem kusuyorum... boğazım yanıyor!!',
              'COUGH ACK! Coughing and throwing up nonstop... my throat is on fire!!'
            ),
            'panic',
            2.6
          );
        } else if (prevP < 4.5 && nextP >= 4.5 && c.anesthesiaTimer <= 0) {
          this.say(
            c,
            this.tr(
              'Çok kustum, hiç suyum kalmadı!! Susuzluktan öleceğim!',
              'Vomited so much, totally dehydrated!! Going to die of thirst!'
            ),
            'panic',
            2.8
          );
        }

        if ((c.dehydration ?? 0) >= 100) {
          if (this.activeMods.has('god_mode')) {
            c.poisonPillTimer = 0;
            c.dehydration = 0;
            c.emotion = 'happy';
          } else {
            c.poisonPillTimer = 0;
            c.alive = false;
            c.inAgony = false;
            c.collapsed = true;
            c.emotion = 'dead';
            c.causeOfDeath = this.tr(
              'Aşırı Kusmaya Bağlı Susuzluk (Zehir Hapı Dehidrasyonu)',
              'Severe Dehydration from Vomiting (Poison Pill)'
            );
            c.damagedParts.push({
              part: this.tr('Boğaz / Mide / Sıvı Dengesi', 'Throat / Stomach / Hydration'),
              desc: this.tr(
                'Boğaz yanması ve aşırı kusma nedeniyle vücut tamamen susuz kaldı',
                'Throat chemical burn and total dehydration from heavy vomiting'
              ),
            });
            soundEngine.playFlatline();
            this.say(
              c,
              this.tr('Çok kustum... içimde bir damla su kalmadı...', 'Vomited too much... zero water left in me...'),
              'panic',
              3.0
            );
            this.logEvent(
              this.tr(
                `${c.name} zehir hapı yüzünden çok kusup susuzluktan (dehidrasyon) öldü!`,
                `${c.name} died of dehydration after throwing up heavily from the poison pill!`
              ),
              'danger'
            );
            this.alertNearbyShocked(c, false);
          }
        }
      }

      // 3. Energy Drink progression
      if (c.alive && c.energyDrinkActive) {
        c.energyDrinkTimer += dt;
        c.heartRate = Math.min(330, 85 + c.energyDrinkTimer * 76);
        c.emotion = 'hyper';
        const beatInterval = Math.max(0.11, 60 / c.heartRate);
        c.heartbeatTick += dt;
        if (c.heartbeatTick >= beatInterval) {
          c.heartbeatTick = 0;
          soundEngine.playHeartbeat(c.heartRate);
        }
        if (c.heartRate >= 315) {
          c.energyDrinkActive = false;
          if (this.activeMods.has('god_mode')) {
            c.heartRate = 85;
            c.emotion = 'happy';
          } else {
            c.heartRate = 0;
            c.alive = false;
            c.collapsed = true;
            c.emotion = 'dead';
            c.causeOfDeath = this.tr('Kalp Krizi (Enerji İçeceği)', 'Cardiac Arrest (Energy Drink)');
            soundEngine.playFlatline();
            this.say(c, this.tr('KALBİM... DURDU!', 'MY HEART... STOPPED!'), 'panic', 3.0);
            this.logEvent(
              this.tr(`${c.name} enerji içeceğinden kalp krizi geçirdi!`, `${c.name} suffered cardiac arrest!`),
              'danger'
            );
            this.alertNearbyShocked(c, false);
          }
        }
      }

      // Stomach Damage -> Blood Vomiting in character's own fruit juice color & rapid blood loss
      if (c.alive && c.stomachDamaged) {
        c.stomachVomitTick = (c.stomachVomitTick ?? 0) + dt;
        const holdFactor =
          c.holdingWound && !c.armDestroyed && c.anesthesiaTimer <= 0 && c.grabbedPart !== 'hand' ? 0.8 : 1.0;
        if (!this.activeMods.has('god_mode')) {
          c.blood = Math.max(0, c.blood - dt * 6.8 * holdFactor);
          c.bloodCounter = Math.min(30, c.bloodCounter + dt * 2.2 * holdFactor);
        }
        if (c.stomachVomitTick >= 0.88) {
          c.stomachVomitTick = 0;
          soundEngine.playVomit();
          this.spawnVomit(c, c.ragdoll.head.x, c.ragdoll.head.y + 4, c.facing);
          if (!this.activeMods.has('god_mode')) {
            c.blood = Math.max(0, c.blood - 4.5 * holdFactor);
            c.bloodCounter = Math.min(30, c.bloodCounter + 1.45 * holdFactor);
            c.hp = Math.max(0, c.hp - 1.5);
          }
          c.emotion = 'sick';
          if (!c.speech && Math.random() < 0.65) {
            this.say(
              c,
              this.tr('ÖĞĞHH! Midemden kan kusuyorum!!', 'UGH! Vomiting blood from stomach damage!!'),
              'panic',
              2.4
            );
          }
        }
      }

      // Lung Damage -> Fruit Juice Coughing in character's own juice color + 5s suffocation (NO purple tint!) -> Death
      if (c.alive && c.lungsDamaged) {
        if ((c.lungSuffocateTimer ?? 0) > 0) {
          c.lungSuffocateTimer = Math.max(0, (c.lungSuffocateTimer ?? 0) - dt);
          c.airway = Math.max(6, (c.lungSuffocateTimer / 5.0) * 72);
          c.noPurpleHypoxia = true;
          if (c.lungSuffocateTimer <= 0 && !this.activeMods.has('god_mode')) {
            c.airway = 0;
            c.alive = false;
            c.inAgony = false;
            c.cardiacArrest = false;
            c.heartRate = 0;
            c.consciousness = 0;
            c.collapsed = true;
            c.emotion = 'dead';
            c.causeOfDeath = this.tr(
              'Akciğer Bıçaklanması (5 sn Boğulma)',
              'Lung Stab Wound (5s Suffocation)'
            );
            soundEngine.playFlatline();
            this.say(
              c,
              this.tr('Nefes... alamıyorum... akciğerim...', "Can't... breathe... my lung..."),
              'panic',
              2.6
            );
            this.logEvent(
              this.tr(
                `${c.name} akciğerine bıçak saplandıktan sonra 5 saniye içinde boğularak öldü!`,
                `${c.name} suffocated within 5 seconds after being stabbed in the lung!`
              ),
              'danger'
            );
            this.alertNearbyShocked(c, false);
          }
        }

        if (c.alive) {
          c.lungCoughTick = (c.lungCoughTick ?? 0) + dt;
          if (c.lungCoughTick >= 0.65) {
            c.lungCoughTick = 0;
            soundEngine.playCough();
            this.applyNodeImpulse(c.ragdoll.head, c.facing * 2.5, 1.2);
            const bloodPal = FRUIT_BLOOD_COLORS[this.getVisualFruit(c)];
            for (let k = 0; k < 6; k++) {
              this.particles.push({
                x: c.ragdoll.head.x + c.facing * 14,
                y: c.ragdoll.head.y + 6,
                vx: c.facing * (65 + Math.random() * 85),
                vy: -32 + Math.random() * 48,
                size: 4.5,
                color: Math.random() > 0.35 ? bloodPal.primary : bloodPal.dark,
                life: 4.5,
                maxLife: 4.5,
                gravity: 650,
                sticky: true,
                puddle: true,
              });
            }
            if (!this.activeMods.has('god_mode')) {
              c.blood = Math.max(0, c.blood - dt * 2.2);
            }
            c.emotion = 'choking';
            if (!c.speech && Math.random() < 0.65) {
              this.say(
                c,
                this.tr('ÖHÖ ÖHÖ! Akciğerimden meyve suyu geliyor, boğuluyorum!', 'COUGH! Coughing fruit juice from my lung, suffocating!'),
                'panic',
                2.4
              );
            }
          }
        }
      }

      // 4. Invisible 100 Blood System & Blood Counter (0..30) -> Exsanguination Death at 30!
      if (c.alive && c.bleedingTimer > 0) {
        c.bleedingTimer -= dt;
        c.bleedTick += dt;
        const holdMitigation =
          c.holdingWound && !c.armDestroyed && c.anesthesiaTimer <= 0 && c.grabbedPart !== 'hand' ? 0.76 : 1.0;
        if (!this.activeMods.has('god_mode')) {
          c.blood = Math.max(0, c.blood - dt * 8.5 * holdMitigation);
          c.bloodCounter = Math.min(30, c.bloodCounter + dt * 2.4 * holdMitigation);
          c.hp = Math.max(0, c.hp - dt * 1.4 * holdMitigation);
        }
        if (c.bleedTick >= 0.22) {
          c.bleedTick = 0;
          const bloodPal = FRUIT_BLOOD_COLORS[this.getVisualFruit(c)];
          this.particles.push({
            x: c.ragdoll.torsoTop.x + (Math.random() - 0.5) * 16,
            y: c.footStabbed ? c.ragdoll.footR.y - 4 : c.ragdoll.hip.y,
            vx: (Math.random() - 0.5) * 50,
            vy: -25,
            size: 5,
            color: Math.random() > 0.35 ? bloodPal.primary : bloodPal.dark,
            life: 9.0,
            maxLife: 9.0,
            gravity: 650,
            sticky: true,
            puddle: true,
          });
        }
        if (
          c.blood < 45 &&
          c.hp <= 20 &&
          !c.inAgony &&
          !c.collapsed &&
          !c.footStabbed &&
          !c.lungsDamaged &&
          !c.stomachDamaged &&
          c.anesthesiaTimer <= 0 &&
          c.kind !== 'police' &&
          c.kind !== 'paramedic'
        ) {
          this.enterAgony(c);
        }
      }

      if (c.alive && !this.activeMods.has('god_mode') && (c.bleedingTimer > 0 || c.stomachDamaged)) {
        if (c.blood <= 0 || c.bloodCounter >= 30) {
          c.blood = 0;
          c.bloodCounter = 30;
          c.alive = false;
          c.inAgony = false;
          c.cardiacArrest = false;
          c.heartRate = 0;
          c.consciousness = 0;
          c.collapsed = true;
          c.emotion = 'dead';
          c.causeOfDeath = this.tr('Aşırı Kanama (Kan Sayacı 30/30)', 'Exsanguination (Blood Counter 30/30)');
          soundEngine.playFlatline();
          this.say(c, this.tr('Başım dönüyor... çok kan kaybettim...', 'Dizzy... lost too much blood...'), 'panic', 3.0);
          this.logEvent(
            this.tr(`${c.name} kan sayacı 30'a ulaştığı için kanamadan öldü!`, `${c.name} died from bleeding (Blood Counter 30)!`),
            'danger'
          );
          this.alertNearbyShocked(c, false);
        } else if (c.hp <= 0) {
          c.alive = false;
          c.inAgony = false;
          c.cardiacArrest = false;
          c.heartRate = 0;
          c.consciousness = 0;
          c.collapsed = true;
          c.emotion = 'dead';
          soundEngine.playFlatline();
          this.logEvent(
            this.tr(`${c.name} aldığı yaralar yüzünden öldü!`, `${c.name} died from injuries!`),
            'danger'
          );
          this.alertNearbyShocked(c, false);
        }
      }

      // 4b. Heartbeat BPM, <=50% HP Tachycardia (Yellow), <=10% HP Cardiac Arrest -> Gradual Flatline (Gray 0), & Consciousness %
      if (!c.alive) {
        c.heartRate = 0;
        c.consciousness = 0;
        c.cardiacArrest = false;
      } else {
        const hpRatio = c.maxHp > 0 ? c.hp / c.maxHp : 0;
        if (!c.energyDrinkActive) {
          if (hpRatio <= 0.10) {
            if (!c.cardiacArrest) {
              c.cardiacArrest = true;
              c.inAgony = false;
              c.collapsed = true;
              c.browsingPhone = false;
              c.livestreaming = false;
              c.hostileToId = null;
              c.heartRate = Math.max(46, Math.min(108, c.heartRate));
              if (c.anesthesiaTimer <= 0 && !c.speech) {
                this.say(
                  c,
                  this.tr('KALBİM... YAVAŞLIYOR... KALP DURMASI!!', 'MY HEART... SLOWING... CARDIAC ARREST!!'),
                  'panic',
                  3.0
                );
              }
              this.logEvent(
                this.tr(
                  `💔 ${c.name} %10 canın altına düştü — KALP DURMASI (Cardiac Arrest)!`,
                  `💔 ${c.name} dropped below 10% HP — CARDIAC ARREST!`
                ),
                'danger'
              );
            }
            const beingCpred = this.characters.some(
              (o) => !o.removed && o.alive && o.cprTargetId === c.id && (o.cprTimer ?? 0) > 0
            );
            c.heartRate = Math.max(0, c.heartRate - dt * (beingCpred ? 4.2 : 12.5));
            c.emotion = 'choking';
            if (c.heartRate <= 0) {
              if (this.activeMods.has('god_mode')) {
                c.cardiacArrest = false;
                c.heartRate = 76;
                c.collapsed = false;
              } else {
                c.heartRate = 0;
                c.alive = false;
                c.inAgony = false;
                c.cardiacArrest = false;
                c.collapsed = true;
                c.emotion = 'dead';
                c.consciousness = 0;
                if (!c.causeOfDeath) {
                  c.causeOfDeath = this.tr('Kalp Durması (Cardiac Arrest)', 'Cardiac Arrest (Flatline)');
                }
                soundEngine.playFlatline();
                this.logEvent(
                  this.tr(`🖤 ${c.name} kalbi tamamen durdu (0 BPM)!`, `🖤 ${c.name} flatlined (0 BPM)!`),
                  'danger'
                );
                this.alertNearbyShocked(c, false);
              }
            }
          } else if ((c.taserArrhythmiaTimer ?? 0) > 0) {
            // Taser cardiac arrhythmia: rapidly spikes high and drops low!
            c.cardiacArrest = false;
            const osc = Math.sin(this.time * 15 + c.id) * 0.6 + Math.sin(this.time * 27.7 + c.id * 2) * 0.4;
            const targetArrhythmiaBpm = osc >= 0 ? 158 + osc * 58 : 44 + (1 + osc) * 18;
            c.heartRate += (targetArrhythmiaBpm - c.heartRate) * Math.min(1, dt * 15);
          } else if (hpRatio <= 0.50) {
            if (c.cardiacArrest && hpRatio > 0.16) {
              c.cardiacArrest = false;
            }
            if (!c.cardiacArrest) {
              const targetFastBpm = 136 + (0.50 - hpRatio) * 65;
              c.heartRate += (targetFastBpm - c.heartRate) * Math.min(1, dt * 4.5);
            }
          } else {
            c.cardiacArrest = false;
            const targetBaseBpm =
              76 + ((c.burningTimer ?? 0) > 0 ? 44 : c.hasFlu ? 18 : c.bleedingTimer > 0 ? 20 : 0);
            c.heartRate += (targetBaseBpm - c.heartRate) * Math.min(1, dt * 3.5);
          }
        }

        // Consciousness (Uyanıklık %) calculation
        if (!c.alive || c.heartRate <= 0 || c.anesthesiaTimer > 0) {
          c.consciousness = 0;
        } else if (
          c.hasFlu ||
          (c.collapsed &&
            (c.toxicBurgerStage !== 'none' ||
              (c.poisonPillTimer ?? 0) > 0 ||
              c.suspiciousStage !== 'none' ||
              c.colaSick ||
              c.toxicColaTimer > 0))
        ) {
          c.consciousness = 10;
        } else if (c.cardiacArrest) {
          c.consciousness = 5;
        } else if (c.collapsed || c.inAgony || c.tasedTimer > 0) {
          c.consciousness = 35;
        } else {
          c.consciousness = 100;
        }
      }

      // 5. Weather Temperature, Acid/Lava Damage & Mood Effects
      this.applyWeatherToCharacter(c, dt);

      // 6. Flu (Grip) Illness: fatigue, coughing contagious sputum, vomiting & stuffy nose
      if (c.alive && c.hasFlu && c.anesthesiaTimer <= 0) {
        this.applyFluEffects(c, dt);
      }

      // 6b. Dynamic Injury Help Dialogue (<30% HP) — unconscious/exhausted/inToilet/headDestroyed never talk
      if (
        c.alive &&
        !c.inToilet &&
        !c.collapsed &&
        !c.inAgony &&
        !c.headDestroyed &&
        (c.exhaustedTimer ?? 0) <= 0 &&
        c.anesthesiaTimer <= 0 &&
        c.hp / Math.max(1, c.maxHp) < 0.3 &&
        (c.lowHpHelpCooldown ?? 0) <= 0 &&
        !c.speech
      ) {
        c.lowHpHelpCooldown = 5.5 + Math.random() * 4.5;
        const helpLines =
          this.lang === 'en'
            ? ['Help me!!', 'I am over here! Help!!', 'Please... anybody help me!']
            : ['Yardım edin!!', 'Buradayım! Yardım edin!!', 'Lütfen... biri yardım etsin!'];
        this.say(c, helpLines[Math.floor(Math.random() * helpLines.length)], 'panic', 2.6);

        const helper = this.characters.find(
          (o) =>
            o.id !== c.id &&
            o.alive &&
            !o.removed &&
            !o.collapsed &&
            !o.inAgony &&
            !o.inToilet &&
            !o.headDestroyed &&
            (o.exhaustedTimer ?? 0) <= 0 &&
            o.anesthesiaTimer <= 0 &&
            o.hp / Math.max(1, o.maxHp) >= 0.5 &&
            !o.speech &&
            Math.hypot(o.x - c.x, o.y - c.y) < 320
        );
        if (helper) {
          helper.facing = c.x >= helper.x ? 1 : -1;
          this.say(
            helper,
            this.tr('Dayan, yardıma geliyorum!', 'Hang in there, help is coming!'),
            'alert',
            2.4
          );
        }
      }

      // Autonomous Movement & AI (only when not grabbed, not on stretcher, alive, not collapsed/tased/anesthetized)
      if (c.alive && !c.collapsed && !c.onStretcher && c.tasedTimer <= 0 && c.anesthesiaTimer <= 0 && c.grabbedPart === null) {
        this.stepCharacterAI(c, dt);
      } else {
        c.vx *= Math.pow(0.08, dt);
      }

      // Integrate Ragdoll Verlet Physics
      this.stepRagdoll(c, dt, floorY);

      if (c.removed) continue;
    }

    // Step Piranhas in Pool Map
    this.stepPiranhas(dt, floorY);

    // Characters pass cleanly through each other (no character-to-character blocking push)

    // Update World Items (including pinned props, prop stacking, water buoyancy, pan & thrown knife!)
    for (const it of this.items) {
      if (it.consumed) continue;
      if ((it.panHitCooldown ?? 0) > 0) {
        it.panHitCooldown = Math.max(0, (it.panHitCooldown ?? 0) - dt);
      }

      // Frying Pan thrown or swung from distance instantly bruises the exact struck body part!
      if (it.category === 'weapon' && it.kind === 'pan' && (it.panHitCooldown ?? 0) <= 0) {
        const isDragged = it.id === this.draggedItemId;
        const speed = isDragged ? Math.hypot(this.dragVelX, this.dragVelY) : Math.hypot(it.vx, it.vy);
        if (speed > (isDragged ? 105 : 145)) {
          const hitVx = isDragged ? this.dragVelX : it.vx;
          for (const target of this.characters) {
            if (target.removed || !target.alive) continue;
            const tr = target.ragdoll;
            const partCandidates: { part: 'head' | 'torso' | 'arm' | 'legL' | 'legR'; x: number; y: number }[] = [
              { part: 'head', x: tr.head.x, y: tr.head.y },
              { part: 'torso', x: (tr.torsoTop.x + tr.hip.x) * 0.5, y: (tr.torsoTop.y + tr.hip.y) * 0.5 },
              { part: 'arm', x: (tr.torsoTop.x + tr.hand.x) * 0.5, y: (tr.torsoTop.y + tr.hand.y) * 0.5 },
              { part: 'legL', x: (tr.hip.x + tr.footL.x) * 0.5, y: (tr.hip.y + tr.footL.y) * 0.5 },
              { part: 'legR', x: (tr.hip.x + tr.footR.x) * 0.5, y: (tr.hip.y + tr.footR.y) * 0.5 },
            ];
            let bestPart: 'head' | 'torso' | 'arm' | 'legL' | 'legR' | null = null;
            let bestDist = 36;
            for (const cand of partCandidates) {
              const d = Math.hypot(it.x - cand.x, it.y - cand.y);
              if (d < bestDist) {
                bestDist = d;
                bestPart = cand.part;
              }
            }
            if (bestPart) {
              it.panHitCooldown = 0.42;
              soundEngine.playPanClang();
              const dir = hitVx >= 0 ? 1 : -1;
              const node =
                bestPart === 'head'
                  ? tr.head
                  : bestPart === 'arm'
                    ? tr.hand
                    : bestPart === 'legL'
                      ? tr.footL
                      : bestPart === 'legR'
                        ? tr.footR
                        : tr.torsoTop;
              this.applyNodeImpulse(node, dir * Math.min(18, speed * 0.025), -3.2);
              this.spawnBurst(it.x, it.y, '#a855f7', 8, 120);
              this.addRealisticBruise(target, bestPart, true, 30);
              target.holdingWound = true;
              target.stabWoundPart =
                bestPart === 'head'
                  ? 'head'
                  : bestPart === 'legL' || bestPart === 'legR'
                    ? 'foot'
                    : bestPart === 'arm'
                      ? 'lung'
                      : 'stomach';
              if (bestPart === 'head') target.bonkedTimer = 3.5;
              target.painTrembleTimer = Math.max(target.painTrembleTimer ?? 0, 4.5);
              target.painCryCooldown = 2.0;
              const partLabel =
                bestPart === 'head'
                  ? this.tr('Kafa', 'Head')
                  : bestPart === 'arm'
                    ? this.tr('Kol', 'Arm')
                    : bestPart === 'legL' || bestPart === 'legR'
                      ? this.tr('Bacak', 'Leg')
                      : this.tr('Gövde', 'Torso');
              this.applyHeavyDamage(
                target,
                12,
                0,
                this.tr('Fırlatılan Demir Tava (ÇANG!)', 'Thrown Frying Pan (CLANG!)'),
                partLabel,
                this.tr('Tava çarptığı an deride koyu morluk ve hafif yırtık oluştu', 'Frying pan caused an instant dark bruise and minor skin tear'),
                true
              );
              if (target.alive && target.anesthesiaTimer <= 0) {
                this.say(target, this.tr('ÇANG!! AHH! acıttınnn!', 'CLANG!! AHH! That hurts so much!'), 'panic', 2.6);
              }
              if (!isDragged) {
                it.vx = -dir * 120;
                it.vy = -140;
                it.angVel = -dir * 10;
              }
              break;
            }
          }
        }
      }

      if (it.id === this.draggedItemId || it.restingOnShelf) continue;

      if (!it.pinned) {
        const inWater = this.isInPoolWater(it.x, it.y);
        it.vy += (inWater ? GRAVITY * 0.25 : GRAVITY) * dt;
        if (inWater) {
          it.vx *= Math.pow(0.25, dt);
          it.vy *= Math.pow(0.18, dt);
        }
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.angle += it.angVel * dt;

        // Fast thrown loose knife stabs characters on collision!
        if (it.category === 'weapon' && it.kind === 'knife' && Math.hypot(it.vx, it.vy) > 360) {
          for (const target of this.characters) {
            if (target.removed || !target.alive) continue;
            const tr = target.ragdoll;
            const hitCenter = Math.hypot(it.x - target.x, it.y - target.y) < 36;
            const hitFeet =
              Math.hypot(it.x - tr.footL.x, it.y - tr.footL.y) < 28 ||
              Math.hypot(it.x - tr.footR.x, it.y - tr.footR.y) < 28;
            if (hitCenter || hitFeet) {
              soundEngine.playKnifeStab();
              this.applyStab(null, target, 5, 140, it.y, it.vx >= 0 ? 1 : -1);
              it.vx *= -0.25;
              it.vy = -80;
              break;
            }
          }
        }

        // Thrown/moving Molotov shatters & ignites characters or ground immediately on impact!
        if (
          it.category === 'weapon' &&
          it.kind === 'molotov' &&
          (it.molotovLit || Math.hypot(it.vx, it.vy) > 130)
        ) {
          let shattered = false;
          for (const target of this.characters) {
            if (target.removed) continue;
            if (Math.hypot(it.x - target.x, it.y - target.y) < 36) {
              it.consumed = true;
              this.igniteArea(it.x, it.y, 100);
              shattered = true;
              break;
            }
          }
          if (shattered) continue;
        }

        const itemFloorY = this.getFloorYAt(it.x, it.y);
        if (it.y + it.height / 2 >= itemFloorY) {
          const hitSpeed = Math.abs(it.vy);
          it.y = itemFloorY - it.height / 2;

          if (it.category === 'weapon' && it.kind === 'molotov' && (it.molotovLit || hitSpeed > 130)) {
            it.consumed = true;
            this.igniteArea(it.x, it.y, 100);
            continue;
          }

          if (hitSpeed > 90) it.vy = -it.vy * 0.32;
          else it.vy = 0;
          it.vx *= Math.pow(0.01, dt);
          it.angVel *= Math.pow(0.01, dt);
          it.angle *= Math.pow(0.08, dt);
          it.onGround = true;

          if (hitSpeed > 320 && it.kind === 'bomb') {
            this.detonateBomb(it);
            continue;
          }

          if (hitSpeed > 380 && it.category === 'weapon' && it.kind !== 'knife' && it.kind !== 'fire_extinguisher') {
            this.fireLooseWeapon(it);
          }
        }

        // Support resting items on solid prop surfaces (table, concrete_block, crate, walls, chair)
        for (const sup of this.items) {
          if (
            sup.id === it.id ||
            sup.consumed ||
            sup.category !== 'prop' ||
            sup.kind === 'lamp' ||
            sup.kind === 'game_console' ||
            sup.kind === 'television'
          ) {
            continue;
          }
          if (Math.abs(it.x - sup.x) < sup.width * 0.48 + it.width * 0.3) {
            const supTop = sup.y - sup.height / 2;
            const prevBottom = it.y + it.height / 2 - it.vy * dt;
            if (it.vy >= 0 && prevBottom <= supTop + 14 && it.y + it.height / 2 >= supTop) {
              it.y = supTop - it.height / 2;
              it.vy = 0;
              it.vx *= Math.pow(0.04, dt);
              it.angVel *= Math.pow(0.02, dt);
              it.angle *= Math.pow(0.1, dt);
              it.onGround = true;
            }
          }
        }

        // Pool basin side walls for submerged items
        if (this.mapId === 'pool' && it.y > floorY + 14) {
          if (it.x - it.width / 2 < this.poolLeftX + 6) {
            it.x = this.poolLeftX + 6 + it.width / 2;
            it.vx = Math.abs(it.vx) * 0.5;
          } else if (it.x + it.width / 2 > this.poolRightX - 6) {
            it.x = this.poolRightX - 6 - it.width / 2;
            it.vx = -Math.abs(it.vx) * 0.5;
          }
        }

        // Prison Building exterior walls & locked cell bars for loose items
        if (this.mapId === 'prison') {
          const roofY = floorY - this.prisonHeight;
          const prevX = it.x - it.vx * dt;
          if (it.y >= roofY && it.y <= floorY + 8) {
            if (prevX >= this.prisonMinX && it.x - it.width / 2 < this.prisonMinX + 8) {
              it.x = this.prisonMinX + 8 + it.width / 2;
              it.vx = Math.abs(it.vx) * 0.45;
            } else if (prevX < this.prisonMinX && it.x + it.width / 2 > this.prisonMinX - 8) {
              it.x = this.prisonMinX - 8 - it.width / 2;
              it.vx = -Math.abs(it.vx) * 0.45;
            }
            if (it.y < floorY - 125) {
              if (prevX <= this.prisonIndoorMaxX && it.x + it.width / 2 > this.prisonIndoorMaxX - 8) {
                it.x = this.prisonIndoorMaxX - 8 - it.width / 2;
                it.vx = -Math.abs(it.vx) * 0.45;
              } else if (prevX > this.prisonIndoorMaxX && it.x - it.width / 2 < this.prisonIndoorMaxX + 8) {
                it.x = this.prisonIndoorMaxX + 8 + it.width / 2;
                it.vx = Math.abs(it.vx) * 0.45;
              }
            }
            if (it.y > floorY - this.prisonCellDeckYOffset) {
              for (const cell of this.prisonCells) {
                if (cell.open) continue;
                if (prevX >= cell.minX && prevX <= cell.maxX) {
                  if (it.x - it.width / 2 < cell.minX + 6) {
                    it.x = cell.minX + 6 + it.width / 2;
                    it.vx = Math.abs(it.vx) * 0.4;
                  } else if (it.x + it.width / 2 > cell.maxX - 6) {
                    it.x = cell.maxX - 6 - it.width / 2;
                    it.vx = -Math.abs(it.vx) * 0.4;
                  }
                }
              }
            }
          }
        }

        // Hospital Building Exterior Walls, Interior Room Walls & Closed Automatic Doors for loose items
        if (this.mapId === 'hospital') {
          const roofY = floorY - this.hospitalHeight;
          const f1Y = this.getHospitalFloorY(1);
          const f2Y = this.getHospitalFloorY(2);
          const f3Y = this.getHospitalFloorY(3);
          const prevX = it.x - it.vx * dt;
          if (it.y >= roofY && it.y <= f1Y + 8) {
            // Exterior walls above ground-floor ER exits (open doorway below f1Y - 125)
            if (it.y < f1Y - 125) {
              if (prevX >= this.hospitalMinX && it.x - it.width / 2 < this.hospitalMinX + 8) {
                it.x = this.hospitalMinX + 8 + it.width / 2;
                it.vx = Math.abs(it.vx) * 0.45;
              } else if (prevX < this.hospitalMinX && it.x + it.width / 2 > this.hospitalMinX - 8) {
                it.x = this.hospitalMinX - 8 - it.width / 2;
                it.vx = -Math.abs(it.vx) * 0.45;
              }
              if (prevX <= this.hospitalMaxX && it.x + it.width / 2 > this.hospitalMaxX - 8) {
                it.x = this.hospitalMaxX - 8 - it.width / 2;
                it.vx = -Math.abs(it.vx) * 0.45;
              } else if (prevX > this.hospitalMaxX && it.x - it.width / 2 < this.hospitalMaxX + 8) {
                it.x = this.hospitalMaxX + 8 + it.width / 2;
                it.vx = Math.abs(it.vx) * 0.45;
              }
            }
            // Floor 2 & Floor 3 interior room walls (at x=365 and x=785) + closed Floor 3 automatic doors
            const wallXs = [365, 785];
            for (const wx of wallXs) {
              const onF2Upper = it.y >= f2Y - this.hospitalFloorGap && it.y <= f2Y - 108;
              const onF3Upper = it.y >= f3Y - this.hospitalFloorGap && it.y <= f3Y - 108;
              const f3Door = this.hospitalDoors.find((d) => Math.abs(d.x - wx) < 8);
              const blockedByDoor = Boolean(
                f3Door && !f3Door.isOpen && f3Door.openProgress < 0.35 && it.y > f3Y - 108 && it.y <= f3Y + 4
              );
              if (onF2Upper || onF3Upper || blockedByDoor) {
                if (prevX <= wx && it.x + it.width / 2 > wx - 5) {
                  it.x = wx - 5 - it.width / 2;
                  it.vx = -Math.abs(it.vx) * 0.4;
                } else if (prevX >= wx && it.x - it.width / 2 < wx + 5) {
                  it.x = wx + 5 + it.width / 2;
                  it.vx = Math.abs(it.vx) * 0.4;
                }
              }
            }
          }
        }

        // Tower Building Exterior Walls & Shaft Walls for loose items
        if (this.mapId === 'tower') {
          const roofY = floorY - this.towerHeight;
          const prevX = it.x - it.vx * dt;
          if (it.y >= roofY && it.y <= floorY - 120) {
            if (prevX >= this.towerMinX && it.x - it.width / 2 < this.towerMinX + 8) {
              it.x = this.towerMinX + 8 + it.width / 2;
              it.vx = Math.abs(it.vx) * 0.45;
            } else if (prevX < this.towerMinX && it.x + it.width / 2 > this.towerMinX - 8) {
              it.x = this.towerMinX - 8 - it.width / 2;
              it.vx = -Math.abs(it.vx) * 0.45;
            }
            if (prevX <= this.towerMaxX && it.x + it.width / 2 > this.towerMaxX - 8) {
              it.x = this.towerMaxX - 8 - it.width / 2;
              it.vx = -Math.abs(it.vx) * 0.45;
            } else if (prevX > this.towerMaxX && it.x - it.width / 2 < this.towerMaxX + 8) {
              it.x = this.towerMaxX + 8 + it.width / 2;
              it.vx = Math.abs(it.vx) * 0.45;
            }
          }
        }

        // Train interior end walls, closed doors & roof containment for loose items
        if (this.mapId === 'train_station') {
          const tFloorY = floorY - this.trainFloorOffset;
          const tRoofY = floorY - this.trainCeilingOffset;
          const prevX = it.x - it.vx * dt;
          const leftWall = this.trainX + 12;
          const cabWall = this.trainX + 695;
          if (it.y >= tRoofY && it.y <= tFloorY + 6) {
            if (prevX >= leftWall && prevX <= cabWall) {
              if (it.x - it.width / 2 < leftWall) {
                it.x = leftWall + it.width / 2;
                it.vx = Math.abs(it.vx) * 0.35;
              } else if (it.x + it.width / 2 > cabWall) {
                it.x = cabWall - it.width / 2;
                it.vx = -Math.abs(it.vx) * 0.35;
              }
              if (!this.trainDoorsOpen) {
                if (it.x - it.width / 2 < leftWall + 14) {
                  it.x = leftWall + 14 + it.width / 2;
                  it.vx = Math.abs(it.vx) * 0.35;
                } else if (it.x + it.width / 2 > cabWall - 10) {
                  it.x = cabWall - 10 - it.width / 2;
                  it.vx = -Math.abs(it.vx) * 0.35;
                }
              }
            }
          }
        }

        if (it.x - it.width / 2 < this.worldMinX + 12) {
          it.x = this.worldMinX + 12 + it.width / 2;
          it.vx = Math.abs(it.vx) * 0.5;
        } else if (it.x + it.width / 2 > this.worldMaxX - 12) {
          it.x = this.worldMaxX - 12 - it.width / 2;
          it.vx = -Math.abs(it.vx) * 0.5;
        }
      }

      // Solid prop collision with upright characters
      if (
        it.category === 'prop' &&
        (it.kind === 'crate' ||
          it.kind === 'table' ||
          it.kind === 'chair' ||
          it.kind === 'brick_wall' ||
          it.kind === 'wood_wall' ||
          it.kind === 'concrete_block')
      ) {
        for (const c of this.characters) {
          if (
            c.removed ||
            c.collapsed ||
            c.inAgony ||
            c.grabbedPart !== null ||
            c.onStretcher ||
            c.arrested ||
            (c.kind === 'paramedic' && c.medicStage !== 'none') ||
            (c.kind === 'police' && (c.policeTargetId !== null || c.policeEscortSuspectId != null))
          ) {
            continue;
          }
          const dx = c.x - it.x;
          const dy = c.y - it.y;
          const ox = 24 + it.width / 2 - Math.abs(dx);
          const oy = c.size / 2 + it.height / 2 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (oy < ox && dy < 0) {
              const shiftY = it.y - it.height / 2 - c.size / 2 - c.y;
              for (const n of [c.ragdoll.head, c.ragdoll.torsoTop, c.ragdoll.hip, c.ragdoll.hand, c.ragdoll.footL, c.ragdoll.footR]) {
                n.y += shiftY;
                n.oldY = n.y;
              }
              c.vy = 0;
              c.onGround = true;
            } else {
              const dir = dx > 0 ? 1 : -1;
              if (!it.pinned) {
                it.vx -= dir * 40 * dt * 20;
              }
              const shiftX = dir * ox * (it.pinned ? 1.0 : 0.5);
              for (const n of [c.ragdoll.head, c.ragdoll.torsoTop, c.ragdoll.hip, c.ragdoll.hand, c.ragdoll.footL, c.ragdoll.footR]) {
                n.x += shiftX;
              }
            }
          }
        }
      }
    }

    // Solve Rope Constraints (4 iterations for tight physical tying!)
    this.stepRopes();

    // Update Shattered Fruit Chunks
    for (const ch of this.chunks) {
      ch.life -= dt;
      ch.vy += GRAVITY * dt;
      ch.x += ch.vx * dt;
      ch.y += ch.vy * dt;
      ch.angle += ch.angVel * dt;
      const chunkFloorY = this.getFloorYAt(ch.x, ch.y);
      if (ch.y + ch.h / 2 >= chunkFloorY) {
        ch.y = chunkFloorY - ch.h / 2;
        if (Math.abs(ch.vy) > 95) ch.vy = -ch.vy * 0.35;
        else ch.vy = 0;
        ch.vx *= Math.pow(0.02, dt);
        ch.angVel *= Math.pow(0.02, dt);
      }
      if (this.mapId === 'prison') {
        const roofY = floorY - this.prisonHeight;
        if (ch.y >= roofY && ch.y <= floorY + 6) {
          if (ch.x < this.prisonMinX + 10 && ch.x > this.prisonMinX - 14) {
            ch.x = this.prisonMinX + 10;
            ch.vx = Math.abs(ch.vx) * 0.4;
          }
          if (ch.y > floorY - this.prisonCellDeckYOffset) {
            for (const cell of this.prisonCells) {
              if (cell.open) continue;
              if (Math.abs(ch.x - cell.minX) < 6) {
                ch.vx = -ch.vx * 0.4;
              } else if (Math.abs(ch.x - cell.maxX) < 6) {
                ch.vx = -ch.vx * 0.4;
              }
            }
          }
        }
      }
      if (this.mapId === 'tower') {
        const roofY = floorY - this.towerHeight;
        if (ch.y >= roofY && ch.y <= floorY - 120) {
          if (Math.abs(ch.x - this.towerMinX) < 10) {
            ch.vx = -ch.vx * 0.45;
            ch.x += ch.x < this.towerMinX ? -6 : 6;
          } else if (Math.abs(ch.x - this.towerMaxX) < 10) {
            ch.vx = -ch.vx * 0.45;
            ch.x += ch.x < this.towerMaxX ? -6 : 6;
          }
        }
      }
      if (ch.x < this.worldMinX + 12) {
        ch.x = this.worldMinX + 12;
        ch.vx = Math.abs(ch.vx) * 0.5;
      } else if (ch.x > this.worldMaxX - 12) {
        ch.x = this.worldMaxX - 12;
        ch.vx = -Math.abs(ch.vx) * 0.5;
      }
    }

    // Update Bullets (with Headshot instant kill + 100 blood drain + Agony on heavy torso shots!)
    for (const b of this.bullets) {
      b.prevX = b.x;
      b.prevY = b.y;
      b.vy += 120 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      const bulletFloorY = this.getFloorYAt(b.x, b.y);
      if (b.y >= bulletFloorY) {
        b.y = bulletFloorY - 1;
        if (b.bounces > 0) {
          b.bounces--;
          b.vy = -Math.abs(b.vy) * 0.45;
          b.vx *= 0.72;
          this.spawnBurst(b.x, b.y, '#94a3b8', 4, 80);
        } else {
          b.life = 0;
        }
      }

      if (b.x < this.worldMinX + 8 || b.x > this.worldMaxX - 8) {
        if (b.bounces > 0) {
          b.bounces--;
          b.vx = -b.vx * 0.6;
        } else {
          b.life = 0;
        }
      }

      // Hit props & explosive bombs
      for (const it of this.items) {
        if (it.consumed || it.category !== 'prop') continue;
        if (Math.abs(b.x - it.x) < it.width * 0.6 && Math.abs(b.y - it.y) < it.height * 0.6) {
          if (it.kind === 'bomb') {
            b.life = 0;
            this.detonateBomb(it);
            break;
          }
          it.hp -= b.damage;
          it.vx += Math.sign(b.vx) * 90;
          b.life = 0;
          this.spawnBurst(b.x, b.y, '#b45309', 8, 130);
          if (it.hp <= 0) {
            it.consumed = true;
            this.spawnBurst(it.x, it.y, '#92400e', 16, 180);
            soundEngine.playThud(1.0);
          }
          break;
        }
      }
      if (b.life <= 0) continue;

      // Hit Streamer Lemon's House walls/roof
      if (this.hasHouseZone() && !this.houseRoofCollapsed) {
        const roofY = floorY - this.houseHeight;
        const hitLeftWall =
          !this.houseLeftWallBroken &&
          b.y >= roofY &&
          b.y <= floorY - 108 &&
          ((b.prevX >= this.houseMinX && b.x < this.houseMinX + 8) ||
            (b.prevX < this.houseMinX && b.x > this.houseMinX - 8));
        const hitRightWall =
          !this.houseRightWallBroken &&
          b.y >= roofY &&
          b.y <= floorY &&
          ((b.prevX <= this.houseMaxX && b.x > this.houseMaxX - 8) ||
            (b.prevX > this.houseMaxX && b.x < this.houseMaxX + 8));
        const hitRoofSlab =
          b.x >= this.houseMinX - 10 &&
          b.x <= this.houseMaxX + 10 &&
          ((b.prevY < roofY && b.y >= roofY) || (b.prevY > roofY + 14 && b.y <= roofY + 14));
        if (hitLeftWall || hitRightWall || hitRoofSlab) {
          b.life = 0;
          this.spawnBurst(b.x, b.y, '#94a3b8', 7, 120);
          this.houseStructuralHp = Math.max(0, this.houseStructuralHp - Math.max(4, b.damage * 0.25));
          this.triggerHousePanicReaction();
          if (this.houseStructuralHp <= 0) {
            this.collapseHouse(b.x);
          }
          continue;
        }
      }

      // Hit Prison building concrete walls & locked cell bars with bullets
      if (this.mapId === 'prison') {
        const roofY = floorY - this.prisonHeight;
        const hitLeftWall = b.x <= this.prisonMinX + 10 && b.prevX > this.prisonMinX + 10 && b.y >= roofY && b.y <= floorY;
        const hitLeftOutWall = b.x >= this.prisonMinX - 8 && b.prevX < this.prisonMinX - 8 && b.y >= roofY && b.y <= floorY;
        const hitRightUpperWall =
          Math.abs(b.x - this.prisonIndoorMaxX) < 10 && b.y >= roofY && b.y <= floorY - 125;
        let hitLockedCellBar = false;
        if (b.y > floorY - this.prisonCellDeckYOffset && b.y <= floorY) {
          for (const cell of this.prisonCells) {
            if (cell.open) continue;
            if (
              (b.prevX < cell.minX && b.x >= cell.minX) ||
              (b.prevX > cell.minX && b.x <= cell.minX) ||
              (b.prevX < cell.maxX && b.x >= cell.maxX) ||
              (b.prevX > cell.maxX && b.x <= cell.maxX)
            ) {
              hitLockedCellBar = true;
              break;
            }
          }
        }
        if (hitLeftWall || hitLeftOutWall || hitRightUpperWall || hitLockedCellBar) {
          b.life = 0;
          this.spawnBurst(b.x, b.y, '#94a3b8', 6, 110);
          continue;
        }
      }

      // Hit Hospital exterior walls, interior walls & closed room doors with bullets
      if (this.mapId === 'hospital') {
        const roofY = floorY - this.hospitalHeight;
        const f1Y = this.getHospitalFloorY(1);
        const f2Y = this.getHospitalFloorY(2);
        const f3Y = this.getHospitalFloorY(3);
        const hitLeftOut =
          b.y >= roofY &&
          b.y <= f1Y - 125 &&
          ((b.prevX >= this.hospitalMinX && b.x < this.hospitalMinX + 8) ||
            (b.prevX < this.hospitalMinX && b.x > this.hospitalMinX - 8));
        const hitRightOut =
          b.y >= roofY &&
          b.y <= f1Y - 125 &&
          ((b.prevX <= this.hospitalMaxX && b.x > this.hospitalMaxX - 8) ||
            (b.prevX > this.hospitalMaxX && b.x < this.hospitalMaxX + 8));
        let hitRoomWall = false;
        for (const wx of [365, 785]) {
          const crossed = (b.prevX <= wx && b.x >= wx) || (b.prevX >= wx && b.x <= wx);
          if (!crossed) continue;
          const onF2Upper = b.y >= f2Y - this.hospitalFloorGap && b.y <= f2Y - 108;
          const onF3Upper = b.y >= f3Y - this.hospitalFloorGap && b.y <= f3Y - 108;
          const f3Door = this.hospitalDoors.find((d) => Math.abs(d.x - wx) < 8);
          const blockedDoor = Boolean(
            f3Door && !f3Door.isOpen && f3Door.openProgress < 0.35 && b.y > f3Y - 108 && b.y <= f3Y
          );
          if (onF2Upper || onF3Upper || blockedDoor) {
            hitRoomWall = true;
            break;
          }
        }
        if (hitLeftOut || hitRightOut || hitRoomWall) {
          b.life = 0;
          this.spawnBurst(b.x, b.y, '#94a3b8', 6, 110);
          continue;
        }
      }

      // Hit Tower exterior walls & roof slab with bullets
      if (this.mapId === 'tower') {
        const roofY = floorY - this.towerHeight;
        const hitLeft =
          b.y >= roofY &&
          b.y <= floorY - 120 &&
          ((b.prevX >= this.towerMinX && b.x < this.towerMinX + 8) ||
            (b.prevX < this.towerMinX && b.x > this.towerMinX - 8));
        const hitRight =
          b.y >= roofY &&
          b.y <= floorY - 120 &&
          ((b.prevX <= this.towerMaxX && b.x > this.towerMaxX - 8) ||
            (b.prevX > this.towerMaxX && b.x < this.towerMaxX + 8));
        if (hitLeft || hitRight) {
          b.life = 0;
          this.spawnBurst(b.x, b.y, '#38bdf8', 6, 110);
          continue;
        }
      }

      // Hit characters (Headshot check first, then torso!)
      for (const c of this.characters) {
        if (c.removed || c.id === b.ownerId) continue;
        // Police / SWAT / Helicopter bullets strictly pass cleanly through innocent bystanders!
        if (b.targetId != null && c.id !== b.targetId) continue;
        const r = c.ragdoll;
        const headRadius = b.weapon === 'shotgun' ? 28 : 23;
        const isHeadshot = !c.headDestroyed && Math.hypot(b.x - r.head.x, b.y - r.head.y) < headRadius;
        const nearFootL = Math.hypot(b.x - r.footL.x, b.y - r.footL.y) < 22;
        const nearFootR = Math.hypot(b.x - r.footR.x, b.y - r.footR.y) < 22;
        const nearLowerLeg =
          !isHeadshot &&
          b.y >= r.hip.y + 6 &&
          b.y <= Math.max(r.footL.y, r.footR.y) + 18 &&
          Math.abs(b.x - (r.hip.x + r.footL.x + r.footR.x) / 3) < 26;
        const isFootHit = !isHeadshot && (nearFootL || nearFootR || nearLowerLeg);
        const bodyCenterX = (r.torsoTop.x + r.hip.x) * 0.5;
        const bodyCenterY = (r.torsoTop.y + r.hip.y) * 0.5;
        const isBodyHit = !isFootHit && Math.hypot(b.x - bodyCenterX, b.y - bodyCenterY) < 34;

        if (isHeadshot || isFootHit || isBodyHit) {
          b.life = 0;
          if (isHeadshot || b.isTurretHeadshot) {
            if (b.isTurretHeadshot && !this.activeMods.has('god_mode')) {
              c.cardiacArrest = true;
              c.inAgony = false;
              c.collapsed = true;
              c.hp = Math.max(2, Math.min(c.hp, Math.floor(c.maxHp * 0.08)));
              c.blood = Math.max(10, c.blood - 22);
              c.heartRate = Math.min(c.heartRate || 76, 46);
              c.cprDecidedBy = [];
              c.hostileToId = null;
              c.emotion = 'shocked';
              c.causeOfDeath = this.tr('Taret Headshot (Kalp Durması)', 'Turret Headshot (Cardiac Arrest)');
              if (c.damagedParts.length < 10) {
                c.damagedParts.push({
                  part: this.tr('Kafa / Kalp Durması', 'Head / Cardiac Arrest'),
                  desc: this.tr('Otomatik taret tam kafa isabetiyle kalp durmasına yol açtı', 'Auto turret headshot caused cardiac arrest'),
                });
              }
              this.applyNodeImpulse(r.head, Math.sign(b.vx) * 14, -4);
              this.applyNodeImpulse(r.torsoTop, Math.sign(b.vx) * 8, -2);
              this.spawnFruitBlood(c, r.head.x, r.head.y, 18, 220, 0.45);
              this.spawnBurst(r.head.x, r.head.y, '#ef4444', 10, 140);
              soundEngine.playThud(1.0);
              if (c.anesthesiaTimer <= 0) {
                this.say(c, this.tr('HEADSHOT!! Kalbim duruyor!!', 'HEADSHOT!! Cardiac arrest!!'), 'panic', 2.8);
              }
              this.logEvent(
                this.tr(
                  `🎯 TARET HEADSHOT! ${c.name} tam kafadan vuruldu ve kalp durması yaşıyor!`,
                  `🎯 TURRET HEADSHOT! ${c.name} suffered a direct headshot and entered cardiac arrest!`
                ),
                'danger'
              );
              this.triggerNearbyQuietRetreat(c.x, c.y, [c.id]);
              this.alertNearbyShocked(c, true, true);
              break;
            }
            if ((c.isSwat || c.hasHelmet) && !this.activeMods.has('god_mode')) {
              // Tactical ballistic helmet absorbs/deflects lethal headshots!
              soundEngine.playThud(0.95);
              this.spawnBurst(r.head.x, r.head.y - 4, '#facc15', 8, 150);
              this.spawnBurst(r.head.x, r.head.y - 4, '#cbd5e1', 6, 120);
              this.applyNodeImpulse(r.head, Math.sign(b.vx) * 8, -2);
              const helmDmg = c.isSwat
                ? b.weapon === 'shotgun'
                  ? b.damage * 0.45
                  : b.damage * 0.30
                : b.weapon === 'shotgun'
                  ? b.damage * 0.65
                  : b.damage * 0.50;
              this.applyHeavyDamage(
                c,
                helmDmg,
                6,
                this.tr('Kask İle Durdurulan Mermi', 'Helmet-Mitigated Headshot'),
                this.tr('Kafa / Balistik Kask', 'Head / Ballistic Helmet'),
                this.tr('Balistik kask mermiyi sektirdi', 'Ballistic helmet deflected lethal headshot')
              );
              if (c.alive && c.anesthesiaTimer <= 0) {
                if (c.isSwat && b.ownerId > 0) {
                  c.policeTargetId = b.ownerId;
                  c.weapon = 'rifle_ak';
                }
                c.emotion = c.isSwat && !c.weapon ? 'shocked' : 'angry';
                this.say(
                  c,
                  c.isSwat
                    ? c.weapon
                      ? this.tr('KASK DAYANDI! ATEŞE DEVAM!', 'HELMET HELD! KEEP FIRING!')
                      : this.tr('Dikkat! Kaskıma bir şey çarptı!', 'Watch out! Something hit my helmet!')
                    : this.tr('Kaskım kurtardı!!', 'My helmet saved me!!'),
                  c.isSwat ? 'police' : 'alert',
                  2.0
                );
              }
            } else if (b.weapon === 'shotgun' && !this.activeMods.has('god_mode')) {
              // Shotgun headshot: obliterates head in blood and flying fruit chunks!
              const firstBlow = !c.headDestroyed;
              c.headDestroyed = true;
              c.hp = 0;
              c.blood = 0;
              c.alive = false;
              c.inAgony = false;
              c.collapsed = true;
              c.emotion = 'dead';
              c.speech = null;
              c.causeOfDeath = this.tr('Pompalı Tüfekle Kafa Patlaması', 'Shotgun Head Explosion');
              if (firstBlow) {
                c.damagedParts.push({
                  part: this.tr('Kafa (Patladı)', 'Head (Exploded)'),
                  desc: this.tr('Pompalı tüfek saçmalarıyla kanlar içinde patladı', 'Head exploded in blood from shotgun blast'),
                });
                const visualFruit = this.getVisualFruit(c);
                const pal = getFruitPalette(visualFruit);
                const bloodPal = FRUIT_BLOOD_COLORS[visualFruit];
                for (let k = 0; k < 8; k++) {
                  const ang = (Math.random() - 0.5) * 2.4 + (b.vx >= 0 ? 0 : Math.PI);
                  const spd = 160 + Math.random() * 240;
                  this.chunks.push({
                    id: this.nextId++,
                    x: r.head.x + (Math.random() - 0.5) * 14,
                    y: r.head.y + (Math.random() - 0.5) * 14,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - 140,
                    w: 6 + Math.floor(Math.random() * 7),
                    h: 6 + Math.floor(Math.random() * 7),
                    angle: Math.random() * Math.PI * 2,
                    angVel: (Math.random() - 0.5) * 16,
                    skinColor: k % 2 === 0 ? '#dc2626' : pal.base,
                    innerColor: k % 3 === 0 ? '#991b1b' : bloodPal.primary,
                    seedColor: pal.speckleDark,
                    life: 10,
                    maxLife: 10,
                  });
                }
                for (let g = 0; g < 24; g++) {
                  const a = Math.random() * Math.PI * 2;
                  const sp = 80 + Math.random() * 300;
                  this.particles.push({
                    x: r.head.x + (Math.random() - 0.5) * 12,
                    y: r.head.y + (Math.random() - 0.5) * 12,
                    vx: Math.cos(a) * sp,
                    vy: Math.sin(a) * sp - 70,
                    size: 4 + Math.floor(Math.random() * 5),
                    color: g % 3 === 0 ? '#991b1b' : g % 2 === 0 ? '#dc2626' : '#ef4444',
                    life: 11 + Math.random() * 4,
                    maxLife: 15,
                    gravity: 780,
                    sticky: true,
                    puddle: true,
                  });
                }
                this.spawnFruitBlood(c, r.head.x, r.head.y, 28, 340, 0.9);
                soundEngine.playShatter();
                soundEngine.playFlatline();
                this.logEvent(
                  this.tr(
                    `💥 POMPALI KAFADAN VURDU! ${c.name} kafası kanlar içinde patladı!`,
                    `💥 SHOTGUN HEADSHOT! ${c.name}'s head exploded in blood!`
                  ),
                  'danger'
                );
                this.triggerNearbyQuietRetreat(c.x, c.y, [c.id, b.ownerId]);
                this.alertNearbyShocked(c, true, true);
              }
              this.applyNodeImpulse(r.head, Math.sign(b.vx) * 20, -6);
              this.applyNodeImpulse(r.torsoTop, Math.sign(b.vx) * 12, -3);
            } else {
              // Non-shotgun ranged headshot triggers instant Cardiac Arrest + "NE YAPTIN! ACIYOR!"
              c.hp = Math.max(2, Math.min(c.hp, Math.floor(c.maxHp * 0.08)));
              c.blood = Math.max(20, c.blood - 22);
              c.cardiacArrest = true;
              c.inAgony = false;
              c.collapsed = true;
              c.browsingPhone = false;
              c.livestreaming = false;
              c.hostileToId = null;
              c.heartRate = Math.min(c.heartRate || 76, 48);
              c.holdingWound = true;
              c.stabWoundPart = 'head';
              c.painTrembleTimer = 4.0;
              c.emotion = 'shocked';
              c.causeOfDeath = this.tr('Kafadan Vurulma (Kalp Durması)', 'Gunshot Headshot (Cardiac Arrest)');
              c.damagedParts.push({
                part: this.tr('Kafa', 'Head'),
                desc: this.tr('Mermi isabeti ile anında kalp durması (Cardiac Arrest)', 'Gunshot headshot causing immediate cardiac arrest'),
              });
              this.addRealisticBruise(c, 'head', true, 30);
              this.applyNodeImpulse(r.head, Math.sign(b.vx) * 14, -3.5);
              this.applyNodeImpulse(r.torsoTop, Math.sign(b.vx) * 7, -1.5);
              this.spawnFruitBlood(c, r.head.x, r.head.y, 18, 220, 0.45);
              soundEngine.playThud(1.0);
              if (c.anesthesiaTimer <= 0) {
                this.say(
                  c,
                  this.tr('NE YAPTIN! ACIYOR!! Kalbim duruyor!!', 'WHAT DID YOU DO! IT HURTS!! Cardiac arrest!!'),
                  'panic',
                  3.5
                );
              }
              this.logEvent(
                this.tr(
                  `💔🔫 ${c.name} kafasından vuruldu — ANINDA KALP DURMASI (Cardiac Arrest)!`,
                  `💔🔫 ${c.name} was shot in the head — INSTANT CARDIAC ARREST!`
                ),
                'danger'
              );
              this.triggerNearbyQuietRetreat(c.x, c.y, [c.id, b.ownerId]);
              this.alertNearbyShocked(c, true, true);
            }
          } else if (isFootHit) {
            c.bleedingTimer = Math.max(c.bleedingTimer, 5.5);
            this.applyNodeImpulse(nearFootL ? r.footL : r.footR, Math.sign(b.vx) * (b.knockback * 0.05), -2.5);
            this.spawnFruitBlood(c, b.x, b.y, 14, 180, 0.32);
            soundEngine.playThud(0.75);
            const footDmg = Math.min(24, Math.max(10, b.damage * 0.65));
            this.applyHeavyDamage(
              c,
              footDmg,
              10,
              this.tr('Ayaktan Silahla Vurulma', 'Foot Gunshot Wound'),
              this.tr('Ayak / Alt Bacak', 'Foot / Lower Leg'),
              this.tr('Ayağa mermi isabet etti — kanama ve topallama', 'Bullet hit foot — bleeding and limping'),
              true
            );
            this.logEvent(
              this.tr(`🦶 ${c.name} ayağından vuruldu!`, `🦶 ${c.name} was shot in the foot!`),
              'danger'
            );
            if (c.alive && !c.inAgony && c.anesthesiaTimer <= 0) {
              // Appears relatively normal at first for ~1.5s, then starts crying and scolding livestreamers
              c.emotion = 'neutral';
              c.neutralFaceTimer = 1.45;
              c.footShotDelayTimer = 1.5;
              this.say(c, this.tr('Ha..? Ayağıma bir şey çarptı...', 'Huh..? Something hit my foot...'), 'normal', 1.4);
              const attacker = this.characters.find((o) => o.id === b.ownerId);
              if (attacker && c.weapon) {
                c.hostileToId = attacker.id;
              }
            }
            // Foot-shot victim checks if anyone is livestreaming nearby
            this.alertNearbyShocked(c, true, false);
          } else {
            c.bleedingTimer = Math.max(c.bleedingTimer, 6.0);
            this.applyNodeImpulse(r.torsoTop, Math.sign(b.vx) * (b.knockback * 0.045), -2);
            this.applyNodeImpulse(r.hip, Math.sign(b.vx) * (b.knockback * 0.035), -1);
            this.spawnFruitBlood(c, b.x, b.y, 16, 200, 0.3);
            soundEngine.playThud(0.8);
            this.applyHeavyDamage(
              c,
              b.damage,
              20,
              this.tr('Ateşli Silah Yarası', 'Gunshot Wound'),
              this.tr('Gövde / Göğüs', 'Torso / Chest'),
              this.tr('Mermi girişi ve kanama', 'Bullet impact & internal bleeding')
            );
            this.triggerNearbyQuietRetreat(c.x, c.y, [c.id, b.ownerId]);

            if (!c.alive) {
              this.alertNearbyShocked(c, true, true);
            } else if (!c.inAgony && c.anesthesiaTimer <= 0) {
              c.emotion = c.isSwat ? 'angry' : 'shocked';
              c.shockedTimer = 2.0;
              if (!c.isSwat) {
                this.say(c, this.tr('AHH! Vuruldum!', 'AHH! I got shot!'), 'panic', 2.0);
              }
              const attacker = this.characters.find((o) => o.id === b.ownerId);
              if (attacker && c.weapon) {
                c.hostileToId = attacker.id;
              }
            }
          }
          if (b.ownerId > 0) {
            const attacker = this.characters.find((o) => o.id === b.ownerId);
            if (attacker) {
              this.escalateWanted(attacker, c, !c.alive);
            }
          }
          break;
        }
      }
    }

    // Update Shell Casings
    for (const sc of this.casings) {
      sc.vy += GRAVITY * dt;
      sc.x += sc.vx * dt;
      sc.y += sc.vy * dt;
      sc.angle += sc.angVel * dt;
      sc.life -= dt;
      const scFloorY = this.getFloorYAt(sc.x, sc.y);
      if (sc.y >= scFloorY - 2) {
        sc.y = scFloorY - 2;
        if (Math.abs(sc.vy) > 60) sc.vy = -sc.vy * 0.45;
        else sc.vy = 0;
        sc.vx *= 0.8;
        sc.angVel *= 0.7;
      }
    }

    // Update Particles & Contagious Cough Sputum Contact Spread!
    for (const p of this.particles) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const pFloorY = this.getFloorYAt(p.x, p.y);
      if (p.y >= pFloorY - p.size / 2) {
        p.y = pFloorY - p.size / 2;
        p.vy = 0;
        p.vx *= 0.65;
      }

      if (p.contagiousFlu && p.life > 0) {
        for (const target of this.characters) {
          if (
            target.removed ||
            !target.alive ||
            target.hasFlu ||
            target.id === p.fluOwnerId ||
            (target.sputumCooldown ?? 0) > 0
          ) {
            continue;
          }
          const r = target.ragdoll;
          const hitFoot =
            Math.hypot(p.x - r.footL.x, p.y - r.footL.y) < 22 ||
            Math.hypot(p.x - r.footR.x, p.y - r.footR.y) < 22;
          const hitBody =
            Math.hypot(p.x - target.x, p.y - target.y) < 28 ||
            Math.hypot(p.x - r.head.x, p.y - r.head.y) < 24;
          if (hitFoot || hitBody) {
            p.life = 0;
            if (Math.random() < 0.14) {
              this.infectWithFlu(target, true, p.fluOwnerId, 'sputum');
            } else {
              target.sputumCooldown = 3.5;
            }
            break;
          }
        }
      }
    }

    // Step Active Fires (invisible FIRE tag) & Auto-Aiming Fire Extinguishers
    for (const f of this.fires) {
      if (f.charId != null) {
        const bc = this.characters.find((c) => c.id === f.charId && !c.removed);
        if (!bc || (bc.burningTimer ?? 0) <= 0) {
          f.life = 0;
        } else {
          f.x = bc.x;
          f.y = bc.y;
          f.life = bc.burningTimer!;
        }
      } else {
        f.life -= dt;
        if (Math.random() < 0.35) {
          this.particles.push({
            x: f.x + (Math.random() - 0.5) * f.radius * 0.9,
            y: f.y - 6,
            vx: (Math.random() - 0.5) * 28,
            vy: -65 - Math.random() * 55,
            size: 4,
            color: Math.random() > 0.45 ? '#f97316' : '#fde047',
            life: 0.4,
            maxLife: 0.4,
            gravity: -50,
          });
        }
        // Any character stepping into an active ground fire ignites!
        for (const c of this.characters) {
          if (c.removed || (c.burningTimer ?? 0) > 1.5) continue;
          if (Math.hypot(c.x - f.x, c.y - f.y) < f.radius + 12) {
            this.igniteCharacter(c, 10.5);
          }
        }
      }
    }
    this.fires = this.fires.filter((f) => f.life > 0);

    // Fire Extinguishers automatically detect nearby invisible FIRE tag, turn toward it, and spray!
    for (const it of this.items) {
      if (it.consumed || it.category !== 'weapon' || it.kind !== 'fire_extinguisher') continue;
      let nearestFire: FirePatch | null = null;
      let bestScore = Infinity;
      for (const f of this.fires) {
        if (f.tag !== 'FIRE' || f.life <= 0) continue;
        const dist = Math.hypot(f.x - it.x, f.y - it.y);
        if (dist <= 380) {
          const score = f.charId != null ? dist * 0.75 : dist;
          if (score < bestScore) {
            bestScore = score;
            nearestFire = f;
          }
        }
      }
      if (nearestFire) {
        it.extinguisherActive = true;
        const targetAng = Math.atan2(nearestFire.y - it.y, nearestFire.x - it.x);
        const diff = Math.atan2(Math.sin(targetAng - it.angle), Math.cos(targetAng - it.angle));
        it.angle += diff * Math.min(1, dt * 16);
        it.angVel = 0;
        const nozzleX = it.x + Math.cos(it.angle) * (it.width * 0.5);
        const nozzleY = it.y + Math.sin(it.angle) * (it.width * 0.5);
        this.sprayExtinguisher(nozzleX, nozzleY, nearestFire, dt);
      } else {
        it.extinguisherActive = false;
      }
    }

    // Update Taser Probe Darts, Turrets, Spike Traps, RPG Rockets, Pixel Explosions, Hospital Doors & Monitors
    this.stepTaserDarts(dt, floorY);
    this.stepTurrets(dt);
    this.stepSpikeTraps(dt);
    this.stepRpgRockets(dt, floorY);
    this.stepExplosions(dt);
    this.stepHospitalDoors(dt);
    this.stepHospitalMonitors(dt);

    // Update Vehicles
    this.stepVehicles(dt);
    this.stepPlayerVehicles(dt, floorY);

    // Cleanup & performance caps
    this.characters = this.characters.filter((c) => !c.removed);
    this.items = this.items.filter((i) => !i.consumed);
    this.bullets = this.bullets.filter((b) => b.life > 0);
    this.taserDarts = this.taserDarts.filter((d) => d.life > 0);
    this.explosions = this.explosions.filter((e) => e.age < e.duration);
    this.casings = this.casings.filter((s) => s.life > 0);
    this.particles = this.particles.filter((p) => p.life > 0);
    this.chunks = this.chunks.filter((ch) => ch.life > 0);
    if (this.particles.length > 260) this.particles.splice(0, this.particles.length - 260);
    if (this.chunks.length > 48) this.chunks.splice(0, this.chunks.length - 48);
    if (this.casings.length > 48) this.casings.splice(0, this.casings.length - 48);
  }

  public getHospitalFloorNum(y: number): 1 | 2 | 3 {
    const f2Y = this.getHospitalFloorY(2);
    const f3Y = this.getHospitalFloorY(3);
    if (y <= f3Y + 26) return 3;
    if (y <= f2Y + 26) return 2;
    return 1;
  }

  private segPointDist(ax: number, ay: number, bx: number, by: number, px: number, py: number) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    const t = lenSq > 0.0001 ? Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq)) : 0;
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    return { dist: Math.hypot(px - cx, py - cy), cx, cy };
  }

  private stepTaserDarts(dt: number, floorY: number) {
    for (const d of this.taserDarts) {
      const shooter = this.characters.find((c) => c.id === d.shooterId && !c.removed);
      if (!shooter || !shooter.alive) {
        d.life = 0;
        continue;
      }

      if (!d.attached) {
        d.prevX = d.x;
        d.prevY = d.y;
        d.vy += 90 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.life -= dt;

        // Subtle electric spark waiting right on the flying probe pin
        if (Math.random() < 0.45) {
          this.particles.push({
            x: d.x + (Math.random() - 0.5) * 6,
            y: d.y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 28,
            size: 2.5,
            color: Math.random() > 0.5 ? '#38bdf8' : '#fde047',
            life: 0.16,
            maxLife: 0.16,
            gravity: 0,
          });
        }

        const dartFloor = this.getFloorYAt(d.x, d.y);
        if (d.y > Math.max(floorY, dartFloor) + 8) {
          d.life = 0;
          continue;
        }

        // Check contact against ANY character and ANY body part — sticks wherever it lands and shocks instantly!
        let hitChar: Character | null = null;
        let hitPart: 'head' | 'torsoTop' | 'hip' | 'hand' | 'footL' | 'footR' = 'torsoTop';
        let hitDist = Infinity;
        let hitX = d.x;
        let hitY = d.y;

        const partDefs: { key: 'head' | 'torsoTop' | 'hip' | 'hand' | 'footL' | 'footR'; rad: number }[] = [
          { key: 'head', rad: 22 },
          { key: 'torsoTop', rad: 20 },
          { key: 'hip', rad: 20 },
          { key: 'hand', rad: 16 },
          { key: 'footL', rad: 16 },
          { key: 'footR', rad: 16 },
        ];

        for (const c of this.characters) {
          if (c.removed || !c.alive || c.id === d.shooterId) continue;
          // Taser passes cleanly through police officers and innocent bystanders — collides ONLY with target!
          if (d.targetId > 0) {
            if (c.id !== d.targetId) continue;
          } else {
            const isLaw = c.kind === 'police' || c.isSwat || c.kind === 'guard' || c.kind === 'cadet' || c.kind === 'warden';
            if (isLaw || ((c.wantedLevel ?? 0) <= 0 && !c.isVillain)) continue;
          }
          for (const pd of partDefs) {
            if (pd.key === 'head' && c.headDestroyed) continue;
            if (pd.key === 'hand' && c.armDestroyed) continue;
            if (pd.key === 'footL' && c.legLDestroyed) continue;
            if (pd.key === 'footR' && c.legRDestroyed) continue;
            const node = c.ragdoll[pd.key];
            const seg = this.segPointDist(d.prevX, d.prevY, d.x, d.y, node.x, node.y);
            if (seg.dist <= pd.rad && seg.dist < hitDist) {
              hitDist = seg.dist;
              hitChar = c;
              hitPart = pd.key;
              hitX = seg.cx;
              hitY = seg.cy;
            }
          }
        }

        if (hitChar) {
          const hitNode = hitChar.ragdoll[hitPart];
          d.attached = true;
          d.targetId = hitChar.id;
          d.attachedPart = hitPart;
          d.offsetX = Math.max(-10, Math.min(10, hitX - hitNode.x));
          d.offsetY = Math.max(-10, Math.min(10, hitY - hitNode.y));
          d.x = hitNode.x + d.offsetX;
          d.y = hitNode.y + d.offsetY;
          d.shockTimer = 3.0;
          d.life = 3.0;
          soundEngine.playTaser();
          hitChar.tasedTimer = 3.0;
          hitChar.tasedByPoliceId = shooter.id;
          hitChar.taserArrhythmiaTimer = 7.5;
          hitChar.collapsed = true;
          hitChar.hostileToId = null;
          hitChar.emotion = 'shocked';
          this.spawnBurst(d.x, d.y, '#38bdf8', 14, 160);
          this.spawnBurst(d.x, d.y, '#fde047', 10, 150);
          this.say(hitChar, this.tr('BZZZT!! Kıvranıyorum!!', 'BZZZT!! AHHH!!'), 'panic', 2.8);
          this.logEvent(
            this.tr(
              `⚡ ${shooter.name} tazer pimini ${hitChar.name} vücuduna sapladı — anında elektroşok!`,
              `⚡ ${shooter.name} stuck a taser probe into ${hitChar.name} — instant electrocution!`
            ),
            'police'
          );
        }
      } else {
        const target = this.characters.find((c) => c.id === d.targetId && !c.removed);
        if (!target || !target.alive || d.shockTimer <= 0) {
          d.life = 0;
          continue;
        }
        const node = target.ragdoll[d.attachedPart ?? 'torsoTop'];
        d.x = node.x + (d.offsetX ?? 0);
        d.y = node.y + (d.offsetY ?? 0);
        d.shockTimer -= dt;
        d.life = Math.min(d.life, d.shockTimer);
        if (Math.random() < 0.45) {
          this.particles.push({
            x: target.x + (Math.random() - 0.5) * 34,
            y: target.y + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 65,
            vy: -30 + (Math.random() - 0.5) * 60,
            size: 3,
            color: Math.random() > 0.5 ? '#38bdf8' : '#fde047',
            life: 0.22,
            maxLife: 0.22,
            gravity: 40,
          });
        }
      }
    }
  }

  private stepTurrets(dt: number) {
    for (const it of this.items) {
      if (it.consumed || it.category !== 'prop' || it.kind !== 'turret' || it.id === this.draggedItemId) continue;
      it.turretCooldown = Math.max(0, (it.turretCooldown ?? 0) - dt);
      const pivotX = it.x;
      const pivotY = it.y - 8;

      let bestTarget: Character | null = null;
      let bestDist = 580;
      for (const c of this.characters) {
        if (
          c.removed ||
          !c.alive ||
          c.cardiacArrest ||
          c.headDestroyed ||
          c.inToilet ||
          c.onStretcher ||
          c.kind === 'builder' ||
          (c.wantedLevel ?? 0) >= 1 ||
          c.isVillain
        ) {
          continue;
        }
        if (this.mapId === 'hospital' && Math.abs(c.y - it.y) > 120) continue;
        const d = Math.hypot(c.ragdoll.head.x - pivotX, c.ragdoll.head.y - pivotY);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = c;
        }
      }

      if (!bestTarget) {
        it.turretTargetId = null;
        continue;
      }

      it.turretTargetId = bestTarget.id;
      const targetAng = Math.atan2(bestTarget.ragdoll.head.y - pivotY, bestTarget.ragdoll.head.x - pivotX);
      const curAng = it.turretAngle ?? 0;
      const diff = Math.atan2(Math.sin(targetAng - curAng), Math.cos(targetAng - curAng));
      it.turretAngle = curAng + diff * Math.min(1, dt * 15);

      if (Math.abs(diff) < 0.18 && (it.turretCooldown ?? 0) <= 0) {
        it.turretCooldown = 0.95;
        const muzzleX = pivotX + Math.cos(targetAng) * 24;
        const muzzleY = pivotY + Math.sin(targetAng) * 24;
        soundEngine.playGunshot('rifle_ak');
        this.spawnBurst(muzzleX, muzzleY, '#fde047', 6, 130);
        this.bullets.push({
          id: this.nextId++,
          ownerId: -it.id,
          x: muzzleX,
          y: muzzleY,
          prevX: muzzleX,
          prevY: muzzleY,
          vx: Math.cos(targetAng) * 1150,
          vy: Math.sin(targetAng) * 1150,
          damage: 0,
          knockback: 180,
          bounces: 0,
          life: 1.0,
          color: '#ef4444',
          weapon: 'rifle_ak',
          targetId: bestTarget.id,
          isTurretHeadshot: true,
        });
      }
    }
  }

  private stepSpikeTraps(_dt: number) {
    for (const it of this.items) {
      if (it.consumed || it.category !== 'prop' || it.kind !== 'spike_trap' || it.id === this.draggedItemId) continue;
      for (const c of this.characters) {
        if (
          c.removed ||
          !c.alive ||
          c.onStretcher ||
          c.inToilet ||
          c.kind === 'builder' ||
          (c.wantedLevel ?? 0) >= 1 ||
          c.isVillain ||
          (c.spikeHitCooldown ?? 0) > 0
        ) {
          continue;
        }
        const footY = Math.max(c.ragdoll.footL.y, c.ragdoll.footR.y);
        if (
          Math.abs(c.x - it.x) < it.width * 0.58 &&
          Math.abs(footY - it.y) < 26 &&
          Math.abs(c.y - it.y) < 65
        ) {
          c.spikeHitCooldown = 0.85;
          c.bleedingTimer = Math.max(c.bleedingTimer, 5.0);
          soundEngine.playKnifeStab();
          this.spawnFruitBlood(c, c.x, it.y - 6, 14, 190, 0.25);
          this.applyNodeImpulse(c.ragdoll.footL, -c.facing * 6, -6);
          this.applyNodeImpulse(c.ragdoll.footR, -c.facing * 6, -6);
          this.applyNodeImpulse(c.ragdoll.hip, -c.facing * 5, -5);
          this.applyHeavyDamage(
            c,
            26,
            14,
            this.tr('Diken Tuzağı', 'Spike Trap'),
            this.tr('Ayaklar / Bacak', 'Feet / Legs'),
            this.tr('Kaçak inşaatçının diken tuzağına bastı', 'Stepped on an illegal builder spike trap')
          );
          if (c.alive && c.anesthesiaTimer <= 0) {
            this.say(c, this.tr('AĞĞH!! Diken tuzağına bastım!!', 'AAAHH!! Stepped on spikes!!'), 'panic', 2.2);
          }
        }
      }
    }
  }

  private stepExplosions(dt: number) {
    for (const exp of this.explosions) {
      exp.age += dt;
      const t = Math.min(1, exp.age / Math.max(0.05, exp.duration));
      // Rapidly grows & spins during impact phase, then drifts slightly higher while fading out
      const growT = Math.min(1, t / 0.42);
      const easeOut = 1 - Math.pow(1 - growT, 3);
      exp.scale = 0.2 + (exp.maxScale - 0.2) * easeOut + (t > 0.42 ? (t - 0.42) * 0.45 : 0);
      exp.angle += exp.rotSpeed * dt * (t < 0.42 ? 1.25 : 0.45);
    }
  }

  private stepRpgRockets(dt: number, floorY: number) {
    const keepRockets: RpgRocket[] = [];
    for (const r of this.rpgRockets) {
      r.prevX = r.x;
      r.prevY = r.y;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.age += dt;

      // Rocket smoke & fiery exhaust trail
      if (Math.random() < 0.85) {
        this.particles.push({
          x: r.x - Math.cos(r.angle) * 14 + (Math.random() - 0.5) * 4,
          y: r.y - Math.sin(r.angle) * 14 + (Math.random() - 0.5) * 4,
          vx: -r.vx * 0.08 + (Math.random() - 0.5) * 28,
          vy: -r.vy * 0.08 - 16 + (Math.random() - 0.5) * 24,
          size: 4 + Math.floor(Math.random() * 4),
          color: Math.random() > 0.45 ? '#cbd5e1' : '#f97316',
          life: 0.45,
          maxLife: 0.45,
          gravity: -25,
        });
      }

      // Extreme safety horizon cap only (allows practically infinite straight flight)
      if (Math.abs(r.x) > 120000 || r.y < -60000 || r.y > floorY + 4000) {
        continue;
      }

      let detonated = false;

      // 1. Check collision with SWAT Helicopters
      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        if (v.kind !== 'swat_heli') continue;
        const seg = this.segPointDist(r.prevX, r.prevY, r.x, r.y, v.x, v.y - 18);
        if (seg.dist < 56 || (Math.abs(r.x - v.x) < 72 && Math.abs(r.y - (v.y - 18)) < 32)) {
          this.triggerRpgExplosion(seg.cx, seg.cy, r.ownerId, v);
          detonated = true;
          break;
        }
      }
      if (detonated) continue;

      // 2. Check collision with any Character (any body node)
      for (const c of this.characters) {
        if (c.removed || (c.id === r.ownerId && r.age < 0.14)) continue;
        const nodes: RagdollNode[] = [
          c.ragdoll.head,
          c.ragdoll.torsoTop,
          c.ragdoll.hip,
          c.ragdoll.hand,
          c.ragdoll.footL,
          c.ragdoll.footR,
        ];
        for (const n of nodes) {
          const seg = this.segPointDist(r.prevX, r.prevY, r.x, r.y, n.x, n.y);
          if (seg.dist <= 26) {
            this.triggerRpgExplosion(seg.cx, seg.cy, r.ownerId);
            detonated = true;
            break;
          }
        }
        if (detonated) break;
      }
      if (detonated) continue;

      // 3. Check collision with solid WorldItems / Props
      for (const it of this.items) {
        if (it.consumed || it.category !== 'prop') continue;
        if (Math.abs(r.x - it.x) < it.width * 0.55 && Math.abs(r.y - it.y) < it.height * 0.55) {
          this.triggerRpgExplosion(r.x, r.y, r.ownerId);
          detonated = true;
          break;
        }
      }
      if (detonated) continue;

      // 4. Check collision with building walls & floor (never bounce on open-air map borders!)
      const inMapFloorX =
        this.mapId === 'infinite_plaza' || (r.x >= this.worldMinX - 80 && r.x <= this.worldMaxX + 80);
      if (inMapFloorX) {
        const localFloor = this.getFloorYAt(r.x, r.y);
        if (r.y >= localFloor - 3) {
          this.triggerRpgExplosion(r.x, localFloor - 4, r.ownerId);
          continue;
        }
      }

      if (this.mapId === 'hospital') {
        const roofY = floorY - this.hospitalHeight;
        const f1Y = this.getHospitalFloorY(1);
        const f2Y = this.getHospitalFloorY(2);
        const f3Y = this.getHospitalFloorY(3);
        const hitLeftOut =
          r.y >= roofY &&
          r.y <= f1Y - 125 &&
          ((r.prevX >= this.hospitalMinX && r.x < this.hospitalMinX + 8) ||
            (r.prevX < this.hospitalMinX && r.x > this.hospitalMinX - 8));
        const hitRightOut =
          r.y >= roofY &&
          r.y <= f1Y - 125 &&
          ((r.prevX <= this.hospitalMaxX && r.x > this.hospitalMaxX - 8) ||
            (r.prevX > this.hospitalMaxX && r.x < this.hospitalMaxX + 8));
        let hitRoomWall = false;
        for (const wx of [365, 785]) {
          const crossed = (r.prevX <= wx && r.x >= wx) || (r.prevX >= wx && r.x <= wx);
          if (!crossed) continue;
          const onF2Upper = r.y >= f2Y - this.hospitalFloorGap && r.y <= f2Y - 108;
          const onF3Upper = r.y >= f3Y - this.hospitalFloorGap && r.y <= f3Y - 108;
          const f3Door = this.hospitalDoors.find((d) => Math.abs(d.x - wx) < 8);
          const blockedDoor = Boolean(
            f3Door && !f3Door.isOpen && f3Door.openProgress < 0.35 && r.y > f3Y - 108 && r.y <= f3Y
          );
          if (onF2Upper || onF3Upper || blockedDoor) {
            hitRoomWall = true;
            break;
          }
        }
        if (hitLeftOut || hitRightOut || hitRoomWall) {
          this.triggerRpgExplosion(r.x, r.y, r.ownerId);
          continue;
        }
      }

      if (this.mapId === 'prison') {
        const roofY = floorY - this.prisonHeight;
        const hitWall =
          r.y >= roofY &&
          r.y <= floorY &&
          ((r.x <= this.prisonMinX + 10 && r.prevX > this.prisonMinX + 10) ||
            (r.x >= this.prisonMinX - 8 && r.prevX < this.prisonMinX - 8) ||
            (Math.abs(r.x - this.prisonIndoorMaxX) < 10 && r.y <= floorY - 125));
        if (hitWall) {
          this.triggerRpgExplosion(r.x, r.y, r.ownerId);
          continue;
        }
      }

      if (this.mapId === 'tower') {
        const roofY = floorY - this.towerHeight;
        const hitWall =
          r.y >= roofY &&
          r.y <= floorY - 120 &&
          (((r.prevX >= this.towerMinX && r.x < this.towerMinX + 8) ||
            (r.prevX < this.towerMinX && r.x > this.towerMinX - 8)) ||
            ((r.prevX <= this.towerMaxX && r.x > this.towerMaxX - 8) ||
              (r.prevX > this.towerMaxX && r.x < this.towerMaxX + 8)));
        if (hitWall) {
          this.triggerRpgExplosion(r.x, r.y, r.ownerId);
          continue;
        }
      }

      if (this.hasHouseZone() && !this.houseRoofCollapsed) {
        const roofY = floorY - this.houseHeight;
        const hitLeftWall =
          r.y >= roofY &&
          r.y <= floorY - 108 &&
          ((r.prevX >= this.houseMinX && r.x < this.houseMinX + 10) ||
            (r.prevX < this.houseMinX && r.x > this.houseMinX - 10));
        const hitRightWall =
          r.y >= roofY &&
          r.y <= floorY &&
          ((r.prevX <= this.houseMaxX && r.x > this.houseMaxX - 10) ||
            (r.prevX > this.houseMaxX && r.x < this.houseMaxX + 10));
        const hitRoofSlab =
          r.x >= this.houseMinX - 12 &&
          r.x <= this.houseMaxX + 12 &&
          r.y >= roofY - 12 &&
          r.y <= roofY + 16;
        if (hitLeftWall || hitRightWall || hitRoofSlab) {
          this.triggerRpgExplosion(r.x, r.y, r.ownerId);
          continue;
        }
      }

      keepRockets.push(r);
    }
    this.rpgRockets = keepRockets;
  }

  private triggerRpgExplosion(ex: number, ey: number, ownerId: number, hitHeli?: Vehicle) {
    soundEngine.playExplosion();
    soundEngine.playShatter();

    // Realistic pixel explosion texture: rapidly grows while spinning, then fades upward
    this.explosions.push({
      id: this.nextId++,
      x: ex,
      y: ey,
      age: 0,
      duration: 1.05,
      scale: 0.22,
      maxScale: hitHeli ? 2.85 : 2.35,
      angle: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * 7.8,
    });

    // Blast embers & smoke sparks outward
    this.spawnBurst(ex, ey, '#f97316', 26, 360);
    this.spawnBurst(ex, ey, '#fde047', 16, 290);
    this.spawnBurst(ex, ey, '#334155', 14, 240);

    const attacker = ownerId > 0 ? this.characters.find((o) => o.id === ownerId && !o.removed) : undefined;

    // Helicopter destruction & flying metal wreckage!
    if (hitHeli) {
      for (let k = 0; k < 14; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 180 + Math.random() * 340;
        this.chunks.push({
          id: this.nextId++,
          x: hitHeli.x + (Math.random() - 0.5) * 60,
          y: hitHeli.y - 16 + (Math.random() - 0.5) * 24,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 140,
          w: 10 + Math.floor(Math.random() * 12),
          h: 6 + Math.floor(Math.random() * 9),
          angle: Math.random() * Math.PI * 2,
          angVel: (Math.random() - 0.5) * 18,
          skinColor: k % 4 === 0 ? '#38bdf8' : k % 2 === 0 ? '#0f172a' : '#334155',
          innerColor: k % 3 === 0 ? '#f97316' : '#64748b',
          seedColor: '#fde047',
          life: 14,
          maxLife: 14,
        });
      }
      this.vehicles = this.vehicles.filter((v) => v.id !== hitHeli.id);
      this.logEvent(
        this.tr(
          '💥🚁 RPG ROKETİ SWAT HELİKOPTERİNİ PATLATTI! Enkaz gökyüzünden saçıldı!',
          '💥🚁 RPG ROCKET DESTROYED THE SWAT HELICOPTER IN MIDAIR!'
        ),
        'danger'
      );
      if (attacker) {
        this.escalateWanted(attacker, attacker, true, true);
      }
    }

    // Blast nearby loose items & chunks radially outward
    for (const it of this.items) {
      if (it.consumed) continue;
      const dist = Math.hypot(it.x - ex, it.y - ey);
      if (dist < 175) {
        if (it.kind === 'bomb') {
          this.detonateBomb(it, attacker);
          continue;
        }
        if (it.category === 'prop' && dist < 120) {
          it.hp -= 180;
          if (it.hp <= 0) {
            it.consumed = true;
            this.spawnBurst(it.x, it.y, '#92400e', 14, 240);
            continue;
          }
        }
        if (!it.pinned) {
          const ang = Math.atan2(it.y - ey, it.x - ex);
          const force = (1 - dist / 175) * 620 + 180;
          it.restingOnShelf = false;
          it.vx += Math.cos(ang) * force;
          it.vy += Math.sin(ang) * force - 260;
          it.angVel += (Math.random() - 0.5) * 24;
        }
      }
    }
    this.onExplosionEvent(ex, ey, 72);

    for (const ch of this.chunks) {
      const dist = Math.hypot(ch.x - ex, ch.y - ey);
      if (dist < 180) {
        const ang = Math.atan2(ch.y - ey, ch.x - ex);
        const force = (1 - dist / 180) * 520 + 160;
        ch.vx += Math.cos(ang) * force;
        ch.vy += Math.sin(ang) * force - 220;
        ch.angVel += (Math.random() - 0.5) * 20;
      }
    }

    // Blast & dismember characters within blast radius!
    const blastRadius = 158;
    for (const c of this.characters) {
      if (c.removed) continue;
      const dist = Math.hypot(c.x - ex, c.y - ey);
      if (dist > blastRadius) continue;

      const r = c.ragdoll;
      const ang = Math.atan2(c.y - ey, c.x - ex);
      const ratio = Math.max(0.15, 1 - dist / blastRadius);
      const push = 16 * ratio + 6;
      const lift = -9 * ratio - 4;
      for (const n of [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR]) {
        this.applyNodeImpulse(n, Math.cos(ang) * push, Math.sin(ang) * push * 0.6 + lift);
      }

      if (this.activeMods.has('god_mode')) continue;

      const visualFruit = this.getVisualFruit(c);
      const pal = getFruitPalette(visualFruit);
      const bloodPal = FRUIT_BLOOD_COLORS[visualFruit];
      const spawnLimbBlast = (px: number, py: number, count: number) => {
        this.spawnFruitBlood(c, px, py, count * 3, 300, 0.32);
        for (let k = 0; k < count; k++) {
          const cAng = Math.atan2(py - ey, px - ex) + (Math.random() - 0.5) * 1.6;
          const spd = 210 + Math.random() * 310;
          this.chunks.push({
            id: this.nextId++,
            x: px + (Math.random() - 0.5) * 10,
            y: py + (Math.random() - 0.5) * 10,
            vx: Math.cos(cAng) * spd,
            vy: Math.sin(cAng) * spd - 160,
            w: 8 + Math.floor(Math.random() * 9),
            h: 8 + Math.floor(Math.random() * 9),
            angle: Math.random() * Math.PI * 2,
            angVel: (Math.random() - 0.5) * 18,
            skinColor: k % 2 === 0 ? pal.shade : pal.base,
            innerColor: bloodPal.primary,
            seedColor: pal.speckleLight,
            life: 14,
            maxLife: 14,
          });
        }
      };

      // Dismember specific limbs/parts near the blast center
      const dHead = Math.hypot(r.head.x - ex, r.head.y - ey);
      const dArm = Math.hypot(r.hand.x - ex, r.hand.y - ey);
      const dLegL = Math.hypot(r.footL.x - ex, r.footL.y - ey);
      const dLegR = Math.hypot(r.footR.x - ex, r.footR.y - ey);
      const dTorso = Math.hypot(r.torsoTop.x - ex, r.torsoTop.y - ey);

      let partsBlown = 0;
      if (!c.armDestroyed && (dArm < 115 || dist < 95)) {
        c.armDestroyed = true;
        c.weapon = null;
        partsBlown++;
        spawnLimbBlast(r.hand.x, r.hand.y, 4);
      }
      if (!c.legLDestroyed && (dLegL < 115 || dist < 95)) {
        c.legLDestroyed = true;
        c.footStabbed = true;
        partsBlown++;
        spawnLimbBlast(r.footL.x, r.footL.y, 4);
      }
      if (!c.legRDestroyed && (dLegR < 115 || (dist < 85 && Math.random() < 0.75))) {
        c.legRDestroyed = true;
        c.footStabbed = true;
        partsBlown++;
        spawnLimbBlast(r.footR.x, r.footR.y, 4);
      }
      if (!c.torsoDestroyed && dTorso < 82) {
        c.torsoDestroyed = true;
        c.stomachDamaged = true;
        c.lungsDamaged = true;
        partsBlown++;
        spawnLimbBlast(r.torsoTop.x, r.torsoTop.y + 12, 5);
      }
      if (!c.headDestroyed && !(c.isSwat || c.hasHelmet) && (dHead < 85 || dist < 68)) {
        c.headDestroyed = true;
        partsBlown++;
        spawnLimbBlast(r.head.x, r.head.y, 5);
      }

      if (partsBlown > 0) {
        c.bleedingTimer = Math.max(c.bleedingTimer, 9.0);
        c.damagedParts.push({
          part: this.tr('RPG Patlama Parçalanması', 'RPG Blast Dismemberment'),
          desc: this.tr('Roket patlamasıyla uzuvlar koptu', 'Limbs blown apart by RPG explosion'),
        });
      }

      const dmg = Math.round((c.headDestroyed || dist < 65 ? 165 : 115) * ratio + 25);
      this.applyHeavyDamage(
        c,
        dmg,
        Math.round(35 * ratio + 15),
        this.tr('RPG Roket Patlaması', 'RPG Rocket Explosion'),
        this.tr('Vücut / Uzuvlar', 'Body / Limbs'),
        this.tr('RPG patlaması ile parçalandı', 'Blasted apart by RPG explosion')
      );

      if (dist < 75 && Math.random() < 0.55) {
        this.igniteCharacter(c, 7.5);
      }

      if (attacker && attacker.id !== c.id) {
        this.escalateWanted(attacker, c, !c.alive);
      }
    }

    this.triggerNearbyQuietRetreat(ex, ey, attacker ? [attacker.id] : []);
  }

  private stepHospitalDoors(dt: number) {
    if (this.mapId !== 'hospital') return;
    for (const door of this.hospitalDoors) {
      let movingObjectNear = false;
      for (const c of this.characters) {
        if (c.removed) continue;
        if (Math.abs(c.x - door.x) < 62 && Math.abs(c.y - (door.y - 45)) < 85) {
          const ragSpeed =
            Math.hypot(c.ragdoll.hip.x - c.ragdoll.hip.oldX, c.ragdoll.hip.y - c.ragdoll.hip.oldY) /
            Math.max(0.005, dt);
          const dragSpeed = c.id === this.draggedCharId ? Math.hypot(this.dragVelX, this.dragVelY) : 0;
          if (Math.hypot(c.vx, c.vy) > 12 || ragSpeed > 18 || dragSpeed > 14) {
            movingObjectNear = true;
            break;
          }
        }
      }
      if (!movingObjectNear) {
        for (const it of this.items) {
          if (it.consumed) continue;
          if (Math.abs(it.x - door.x) < 56 && Math.abs(it.y - (door.y - 40)) < 78) {
            const dragSpeed = it.id === this.draggedItemId ? Math.hypot(this.dragVelX, this.dragVelY) : 0;
            if (Math.hypot(it.vx, it.vy) > 12 || dragSpeed > 14) {
              movingObjectNear = true;
              break;
            }
          }
        }
      }

      if (movingObjectNear) {
        door.openTimer = 5.0;
        door.isOpen = true;
      } else {
        if (door.openTimer > 0) {
          door.openTimer = Math.max(0, door.openTimer - dt);
          if (door.openTimer <= 0) {
            door.isOpen = false;
          }
        } else {
          door.isOpen = false;
        }
      }

      const targetProg = door.isOpen ? 1 : 0;
      if (door.openProgress < targetProg) {
        door.openProgress = Math.min(1, door.openProgress + dt * 5.2);
      } else if (door.openProgress > targetProg) {
        door.openProgress = Math.max(0, door.openProgress - dt * 4.5);
      }
    }
  }

  private getHospitalRoomBedPatient(roomIndex: 1 | 2): Character | null {
    if (this.mapId !== 'hospital') return null;
    const bedId = roomIndex === 1 ? 'room1' : 'room2';
    const bedX = roomIndex === 1 ? 555 : 995;
    const f3Y = this.getHospitalFloorY(3);
    return (
      this.characters.find((c) => !c.removed && c.bedId === bedId) ??
      this.characters.find(
        (c) =>
          !c.removed &&
          c.kind !== 'doctor' &&
          c.kind !== 'paramedic' &&
          c.kind !== 'police' &&
          c.kind !== 'janitor' &&
          c.kind !== 'builder' &&
          !c.holdingFlower &&
          c.sittingChairX == null &&
          Math.abs(c.x - bedX) < 52 &&
          Math.abs(c.y - (f3Y - 40)) < 45
      ) ??
      null
    );
  }

  private sampleEcgPqrst(p: number): number {
    if (p > 0.1 && p < 0.18) return -Math.sin(((p - 0.1) / 0.08) * Math.PI) * 0.18;
    if (p >= 0.22 && p < 0.25) return ((p - 0.22) / 0.03) * 0.22;
    if (p >= 0.25 && p < 0.3) return 0.22 - ((p - 0.25) / 0.05) * 1.15;
    if (p >= 0.3 && p < 0.35) return -0.93 + ((p - 0.3) / 0.05) * 1.25;
    if (p >= 0.35 && p < 0.4) return 0.32 * (1 - (p - 0.35) / 0.05);
    if (p >= 0.5 && p < 0.64) return -Math.sin(((p - 0.5) / 0.14) * Math.PI) * 0.28;
    return 0;
  }

  private stepHospitalMonitors(dt: number) {
    if (this.mapId !== 'hospital') return;
    for (const roomIdx of [1, 2] as const) {
      const patient = this.getHospitalRoomBedPatient(roomIdx);
      const mon = this.hospitalMonitorEcg[roomIdx];
      if (!patient || !patient.alive || patient.heartRate <= 0) {
        mon.samples.shift();
        mon.samples.push(0);
      } else {
        const isArrhythmia = (patient.taserArrhythmiaTimer ?? 0) > 0;
        const rateMult = isArrhythmia ? 0.75 + Math.sin(this.time * 17) * 0.65 : 1;
        const beatsPerSec = Math.max(0.25, (patient.heartRate / 60) * rateMult);
        mon.phase = (mon.phase + dt * beatsPerSec) % 1;
        mon.samples.shift();
        const tremor = isArrhythmia ? Math.sin(this.time * 45 + mon.phase * 18) * 0.1 : 0;
        mon.samples.push(Math.max(-1, Math.min(1, this.sampleEcgPqrst(mon.phase) + tremor)));
      }
    }
  }

  private stepElevator(dt: number, _floorY: number) {
    if (this.mapId !== 'hospital' && this.mapId !== 'tower') return;

    const passengers = this.characters.filter(
      (c) =>
        !c.removed &&
        c.grabbedPart === null &&
        c.x >= this.elevatorMinX &&
        c.x <= this.elevatorMaxX &&
        c.y <= this.elevatorY + 20 &&
        c.y >= this.elevatorY - 165
    );
    const hadFruit = this.elevatorHasFruit;
    this.elevatorHasFruit = passengers.length > 0;

    // Check if an emergency responder (police / paramedic) inside or waiting for elevator needs a specific floor
    let urgentDesiredFloor: 1 | 2 | 3 | null = null;
    if (this.mapId === 'hospital') {
      const urgentPassenger = passengers.find(
        (p) =>
          (p.kind === 'police' && (p.policeTargetId != null || p.policeEscortSuspectId != null || p.assignedCarId != null)) ||
          (p.kind === 'paramedic' && (p.medicTargetId != null || p.assignedCarId != null))
      );
      if (urgentPassenger) {
        const target =
          urgentPassenger.policeTargetId != null
            ? this.characters.find((t) => t.id === urgentPassenger.policeTargetId && !t.removed)
            : urgentPassenger.medicTargetId != null
              ? this.characters.find((t) => t.id === urgentPassenger.medicTargetId && !t.removed)
              : null;
        if (target) {
          urgentDesiredFloor = this.getHospitalFloorNum(target.y);
        } else if (urgentPassenger.assignedCarId != null) {
          urgentDesiredFloor = 1;
        }
      } else {
        const waitingResponder = this.characters.find(
          (w) =>
            !w.removed &&
            w.alive &&
            (w.kind === 'police' || w.kind === 'paramedic') &&
            (w.policeTargetId != null || w.medicTargetId != null || w.policeEscortSuspectId != null) &&
            Math.abs(w.x - (this.elevatorMinX + this.elevatorMaxX) * 0.5) < 130 &&
            (w.x < this.elevatorMinX || w.x > this.elevatorMaxX)
        );
        if (waitingResponder) {
          urgentDesiredFloor = this.getHospitalFloorNum(waitingResponder.y);
        }
      }
    }

    const stopDuration =
      this.mapId === 'tower'
        ? 10.0
        : urgentDesiredFloor != null && urgentDesiredFloor !== this.elevatorFloor
          ? 0.45
          : 5.0;
    const maxFloor = this.mapId === 'tower' ? 4 : 3;

    if (this.elevatorWaitTimer > 0) {
      if (!hadFruit && this.elevatorHasFruit && !this.elevatorFruitStopApplied) {
        this.elevatorWaitTimer = stopDuration;
        this.elevatorFruitStopApplied = true;
        soundEngine.playElevatorDing();
      }
      if (urgentDesiredFloor != null && urgentDesiredFloor !== this.elevatorFloor) {
        this.elevatorWaitTimer = Math.min(this.elevatorWaitTimer, 0.45);
      }
      this.elevatorWaitTimer = Math.max(0, this.elevatorWaitTimer - dt);
      return;
    }

    let nextFloorNum: number = this.elevatorFloor + this.elevatorDir;
    if (urgentDesiredFloor != null && urgentDesiredFloor !== this.elevatorFloor) {
      this.elevatorDir = urgentDesiredFloor > this.elevatorFloor ? 1 : -1;
      nextFloorNum = this.elevatorFloor + this.elevatorDir;
    } else if (nextFloorNum > maxFloor) {
      this.elevatorDir = -1;
      nextFloorNum = maxFloor - 1;
    } else if (nextFloorNum < 1) {
      this.elevatorDir = 1;
      nextFloorNum = 2;
    }

    const targetY =
      this.mapId === 'tower'
        ? this.getTowerFloorY(nextFloorNum as 1 | 2 | 3 | 4)
        : this.getHospitalFloorY(nextFloorNum as 1 | 2 | 3);
    const diff = targetY - this.elevatorY;
    const speed = this.mapId === 'tower' ? 240 : urgentDesiredFloor != null ? 185 : 130;
    const stepDist = speed * dt;
    const prevY = this.elevatorY;

    if (Math.abs(diff) <= stepDist) {
      this.elevatorY = targetY;
      this.elevatorFloor = nextFloorNum as any;
      soundEngine.playElevatorDing();
      const reachedUrgent = urgentDesiredFloor != null && nextFloorNum === urgentDesiredFloor;
      this.elevatorWaitTimer = reachedUrgent ? 3.5 : this.elevatorHasFruit ? stopDuration : 1.4;
      this.elevatorFruitStopApplied = this.elevatorHasFruit;
      if (this.elevatorHasFruit) {
        this.logEvent(
          this.tr(
            `Asansör ${nextFloorNum}. kata ulaştı — ${this.elevatorWaitTimer.toFixed(0)} saniye duruyor.`,
            `Elevator reached Floor ${nextFloorNum} — stopping for ${this.elevatorWaitTimer.toFixed(0)}s.`
          ),
          'info'
        );
      }
    } else {
      this.elevatorY += Math.sign(diff) * stepDist;
    }

    const dy = this.elevatorY - prevY;
    if (Math.abs(dy) > 0.0001) {
      for (const c of passengers) {
        const r = c.ragdoll;
        for (const n of [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR]) {
          n.y += dy;
          n.oldY += dy;
        }
        c.y += dy;
      }
      for (const it of this.items) {
        if (
          !it.consumed &&
          it.id !== this.draggedItemId &&
          it.x >= this.elevatorMinX &&
          it.x <= this.elevatorMaxX &&
          it.y >= this.elevatorY - 170 &&
          it.y <= this.elevatorY + 10
        ) {
          it.y += dy;
        }
      }
    }
  }

  private stepPrisonSchedule(dt: number, floorY: number) {
    if (this.mapId !== 'prison') return;

    for (const cell of this.prisonCells) {
      const target = cell.open ? 1 : 0;
      if (cell.openProgress < target) {
        cell.openProgress = Math.min(1, cell.openProgress + dt * 3.4);
      } else if (cell.openProgress > target) {
        cell.openProgress = Math.max(0, cell.openProgress - dt * 3.4);
      }
    }

    this.prisonEventTimer -= dt;
    if (this.prisonEventTimer <= 0) {
      this.prisonEventTimer = 30.0;
      const order: PrisonEventId[] = ['lights_out', 'breakfast', 'yard', 'inspection'];
      const nextIdx = (order.indexOf(this.prisonEvent) + 1) % order.length;
      this.prisonEvent = order[nextIdx];
      soundEngine.playPrisonBuzzer();

      const warden = this.characters.find((c) => c.alive && !c.removed && c.kind === 'warden');

      if (this.prisonEvent === 'lights_out') {
        for (const cell of this.prisonCells) {
          cell.open = false;
        }
        soundEngine.playPrisonDoor(false);
        if (warden) {
          this.say(
            warden,
            this.tr('IŞIKLAR KAPANDI! Hücre kapıları kilitlendi, herkes yatağa!', 'LIGHTS OUT! Cell doors locked, back to bunks!'),
            'police',
            4.2
          );
        }
        this.logEvent(
          this.tr('Hapishane Etkinliği: Işıklar Kapandı — Hücreler kilitlendi!', 'Prison Event: Lights Out — Cells locked!'),
          'police'
        );
      } else if (this.prisonEvent === 'breakfast') {
        for (const cell of this.prisonCells) {
          cell.open = true;
        }
        soundEngine.playPrisonDoor(true);
        const existingFoods = this.items.filter(
          (i) => !i.consumed && (i.category === 'food' || i.category === 'drink') && i.x >= 440 && i.x <= 920
        ).length;
        if (existingFoods < 4) {
          this.spawnItem('food', 'burger', 540, floorY - 50);
          this.spawnItem('food', 'apple', 655, floorY - 50);
          this.spawnItem('food', 'sandwich', 775, floorY - 50);
          this.spawnItem('drink', 'water', 715, floorY - 50);
        }
        if (warden) {
          this.say(
            warden,
            this.tr('KAHVALTI VAKTİ! Hücreler açıldı, herkes yemekhaneye!', 'BREAKFAST TIME! Cells open, head to the cafeteria!'),
            'police',
            4.2
          );
        }
        this.logEvent(
          this.tr('Hapishane Etkinliği: Kahvaltı — Yemekhanede yemek yeme zamanı!', 'Prison Event: Breakfast — Cafeteria is open!'),
          'good'
        );
      } else if (this.prisonEvent === 'yard') {
        for (const cell of this.prisonCells) {
          cell.open = true;
        }
        soundEngine.playPrisonDoor(true);
        if (warden) {
          this.say(
            warden,
            this.tr('AVLU VAKTİ! Herkes dışarıdaki avluya çıksın!', 'YARD TIME! Everyone move out to the prison yard!'),
            'police',
            4.2
          );
        }
        this.logEvent(
          this.tr('Hapishane Etkinliği: Avlu Zamanı — Mahkumlar dış avluya çıkıyor!', 'Prison Event: Yard Time — Inmates heading outside!'),
          'info'
        );
      } else {
        for (const cell of this.prisonCells) {
          cell.open = true;
        }
        soundEngine.playPrisonDoor(true);
        if (warden) {
          this.say(
            warden,
            this.tr('SAYIM & KONTROL! Herkes merkez koridorda hizaya geçsin!', 'ROLL CALL & INSPECTION! Line up in the central hall!'),
            'police',
            4.2
          );
        }
        this.logEvent(
          this.tr('Hapishane Etkinliği: Sayım & Kontrol — Merkez koridorda toplanın!', 'Prison Event: Inspection — Gather in central hall!'),
          'police'
        );
      }
    }
  }

  private isUnableToUseToilet(c: Character): boolean {
    return (
      !c.alive ||
      c.removed ||
      c.inAgony ||
      c.collapsed ||
      c.anesthesiaTimer > 0 ||
      c.tasedTimer > 0 ||
      c.arrested ||
      c.handcuffed ||
      c.onStretcher ||
      (c.bedPose !== undefined && c.bedPose !== 'none') ||
      (c.chokingFoodTimer ?? 0) > 0 ||
      (c.poisonPillTimer ?? 0) > 0 ||
      Boolean(c.stomachDamaged) ||
      Boolean(c.lungsDamaged) ||
      Boolean(c.footStabbed) ||
      c.hp <= 40
    );
  }

  private stepToilet(dt: number, _floorY: number) {
    if (!this.toilet.enabled) return;

    if ((this.toilet.entryCooldownTimer ?? 0) > 0) {
      this.toilet.entryCooldownTimer = Math.max(0, (this.toilet.entryCooldownTimer ?? 0) - dt);
    }

    // Guarantee nobody remains invisible outside active toilet occupancy
    for (const c of this.characters) {
      if (c.inToilet && c.id !== this.toilet.occupantId) {
        c.inToilet = false;
      }
    }

    const targetDoor = this.toilet.occupantId !== null ? 1 : 0;
    if (this.toilet.doorProgress < targetDoor) {
      this.toilet.doorProgress = Math.min(1, this.toilet.doorProgress + dt * 5.0);
    } else if (this.toilet.doorProgress > targetDoor) {
      this.toilet.doorProgress = Math.max(0, this.toilet.doorProgress - dt * 5.0);
    }

    // 1. Update / Release active occupant (capacity strictly = 1)
    if (this.toilet.occupantId !== null) {
      const occ = this.characters.find((c) => c.id === this.toilet.occupantId && !c.removed);
      if (!occ || occ.grabbedPart !== null || this.isUnableToUseToilet(occ)) {
        if (occ) occ.inToilet = false;
        this.toilet.occupantId = null;
        this.toilet.occupantTimer = 0;
      } else {
        occ.inToilet = true;
        this.toilet.occupantTimer -= dt;
        // Gently keep occupant centered inside booth while using toilet
        const centerDiff = this.toilet.x - occ.x;
        if (Math.abs(centerDiff) > 4) {
          for (const n of [
            occ.ragdoll.head,
            occ.ragdoll.torsoTop,
            occ.ragdoll.hip,
            occ.ragdoll.hand,
            occ.ragdoll.footL,
            occ.ragdoll.footR,
          ]) {
            n.x += centerDiff * Math.min(1, dt * 6);
          }
        }
        if (this.toilet.occupantTimer <= 0) {
          occ.inToilet = false;
          this.toilet.occupantId = null;
          this.toilet.occupantTimer = 0;
          this.toilet.usesSinceClean++;
          this.toilet.dirty = this.toilet.usesSinceClean >= 5;
          occ.toiletCooldown = 20;
          // Step cleanly outside booth
          const exitOffset = occ.x >= this.toilet.x ? 52 : -52;
          for (const n of [
            occ.ragdoll.head,
            occ.ragdoll.torsoTop,
            occ.ragdoll.hip,
            occ.ragdoll.hand,
            occ.ragdoll.footL,
            occ.ragdoll.footR,
          ]) {
            n.x += exitOffset;
            n.oldX = n.x;
          }
          if (this.toilet.usesSinceClean === 5) {
            this.logEvent(
              this.tr(
                '🚽 Tuvaleti 5 kişi kullandı ve çok kirlendi! Temizlikçi temizlemezse sonraki girenler grip kapacak!',
                '🚽 Toilet reached 5 uses and is filthy! If the Janitor does not clean it, the next fruit inside gets the flu!'
              ),
              'medical'
            );
          }
        }
      }
    }

    // 2. Enforce strict capacity = 1 and 20s restroom entry lockout!
    const cooldownActive = (this.toilet.entryCooldownTimer ?? 0) > 0;
    for (const c of this.characters) {
      if (
        c.removed ||
        !c.alive ||
        c.grabbedPart !== null ||
        c.id === this.toilet.occupantId ||
        Math.abs(c.y - this.toilet.y) > 90
      ) {
        continue;
      }

      const distX = c.x - this.toilet.x;
      if (this.toilet.occupantId !== null || cooldownActive) {
        // Occupied OR inside 20-second lockout: block non-janitors from spamming entry!
        if (Math.abs(distX) < 38 && c.kind !== 'janitor') {
          const pushDir = distX >= 0 ? 1 : -1;
          const shift = pushDir * (44 - Math.abs(distX));
          for (const n of [c.ragdoll.head, c.ragdoll.torsoTop, c.ragdoll.hip, c.ragdoll.hand, c.ragdoll.footL, c.ragdoll.footR]) {
            n.x += shift;
            n.oldX = n.x;
          }
          c.vx = pushDir * 85;
          if (!c.speech && (c.toiletCooldown ?? 0) <= 0) {
            c.toiletCooldown = 4.5;
            this.say(
              c,
              this.toilet.occupantId !== null
                ? this.tr('Tuvalet dolu, sadece 1 meyve girebilir!', 'Restroom occupied, only 1 fruit fits!')
                : this.tr(
                    `Tuvalet bekleme süresinde (${Math.ceil(this.toilet.entryCooldownTimer ?? 0)} sn)!`,
                    `Restroom on cooldown (${Math.ceil(this.toilet.entryCooldownTimer ?? 0)}s)!`
                  ),
              'alert',
              2.0
            );
          }
        }
        continue;
      }

      // Booth is free & 20s cooldown expired: check if an eligible healthy fruit walked/got placed inside
      if (
        Math.abs(distX) < 24 &&
        c.kind !== 'janitor' &&
        c.kind !== 'police' &&
        c.kind !== 'paramedic' &&
        !this.isUnableToUseToilet(c) &&
        (c.toiletCooldown ?? 0) <= 0
      ) {
        this.toilet.occupantId = c.id;
        this.toilet.occupantTimer = 2.4;
        this.toilet.entryCooldownTimer = 20;
        c.inToilet = true;
        if (this.toilet.usesSinceClean >= 5) {
          // Dirty toilet (>5 uses without cleaning): fruit catches the flu!
          this.infectWithFlu(c, false, undefined, 'toilet');
        } else {
          this.say(c, this.tr('Birazdan çıkarım...', 'Just a moment...'), 'normal', 1.8);
        }
        break;
      }
    }
  }

  public getPrisonScheduleSnapshot(): PrisonScheduleSnapshot {
    const labels: Record<PrisonEventId, { tr: string; en: string; zoneTr: string; zoneEn: string }> = {
      lights_out: {
        tr: '🌙 IŞIKLAR KAPALI',
        en: '🌙 LIGHTS OUT',
        zoneTr: 'Hücreler (Kilitli)',
        zoneEn: 'Locked Cells',
      },
      breakfast: {
        tr: '🍳 KAHVALTI SAATİ',
        en: '🍳 BREAKFAST TIME',
        zoneTr: 'Yemekhane',
        zoneEn: 'Cafeteria',
      },
      yard: {
        tr: '🏀 AVLU VAKTİ',
        en: '🏀 YARD TIME',
        zoneTr: 'Açık Avlu',
        zoneEn: 'Outdoor Yard',
      },
      inspection: {
        tr: '📋 SAYIM & KONTROL',
        en: '📋 ROLL CALL',
        zoneTr: 'Merkez Koridor',
        zoneEn: 'Central Hall',
      },
    };
    const meta = labels[this.prisonEvent];
    return {
      eventId: this.prisonEvent,
      eventLabel: this.lang === 'en' ? meta.en : meta.tr,
      targetZoneLabel: this.lang === 'en' ? meta.zoneEn : meta.zoneTr,
      timeLeft: Math.max(0, this.prisonEventTimer),
      lightsOff: this.prisonEvent === 'lights_out',
    };
  }

  private stepPiranhas(dt: number, floorY: number) {
    if (this.mapId !== 'pool' || this.piranhas.length === 0) return;

    const minX = this.poolLeftX + 20;
    const maxX = this.poolRightX - 20;
    const waterTop = floorY + 22;
    const waterBottom = floorY + this.poolDepth - 14;

    for (const p of this.piranhas) {
      p.swimPhase += dt * 7;
      if (p.biteCooldown > 0) p.biteCooldown -= dt;
      if (p.chompTimer > 0) p.chompTimer -= dt;

      // Find nearest character inside pool water
      let nearest: Character | null = null;
      let bestDist = Infinity;
      for (const c of this.characters) {
        if (c.removed || !c.alive || c.onStretcher) continue;
        if (!this.isInPoolWater(c.x, c.ragdoll.hip.y) && !this.isInPoolWater(c.x, c.y)) continue;
        const d = Math.hypot(c.x - p.x, c.ragdoll.hip.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = c;
        }
      }

      if (nearest) {
        p.targetCharId = nearest.id;
        const dx = nearest.x - p.x;
        const dy = nearest.ragdoll.hip.y - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const chaseSpeed = 235;
        p.vx += ((dx / dist) * chaseSpeed - p.vx) * Math.min(1, dt * 6);
        p.vy += ((dy / dist) * chaseSpeed - p.vy) * Math.min(1, dt * 6);
        p.facing = dx >= 0 ? 1 : -1;

        if (dist < 36 && p.biteCooldown <= 0) {
          p.biteCooldown = 0.95;
          p.chompTimer = 0.38;
          soundEngine.playPiranhaBite();
          this.spawnFruitBlood(nearest, p.x, p.y, 12, 160, 0.2);
          this.spawnBurst(p.x, p.y - 6, '#7dd3fc', 8, 110);
          this.applyNodeImpulse(nearest.ragdoll.hip, p.facing * 6, -3);
          nearest.bleedingTimer = Math.max(nearest.bleedingTimer, 5.5);
          this.applyHeavyDamage(
            nearest,
            18,
            12,
            this.tr('Pirana Saldırısı', 'Piranha Attack'),
            this.tr('Bacaklar / Gövde', 'Legs / Lower Torso'),
            this.tr('Havuzda piranalar tarafından ısırıldı', 'Bitten by hungry piranhas in the pool')
          );
          if (nearest.alive && nearest.anesthesiaTimer <= 0 && nearest.piranhaBiteCooldown <= 0) {
            nearest.piranhaBiteCooldown = 1.6;
            this.say(
              nearest,
              this.tr('AAAAHH! PİRANALAR ISIRIYOR! İMDAT!!', 'AAAAHH! PIRANHAS ARE BITING ME! HELP!!'),
              'panic',
              2.6
            );
            this.logEvent(
              this.tr(`${nearest.name} havuzda pirana saldırısına uğradı!`, `${nearest.name} was bitten by piranhas in the pool!`),
              'danger'
            );
          }
        }
      } else {
        p.targetCharId = null;
        if (Math.abs(p.vx) < 40) p.vx = p.facing * 95;
        p.vy += (Math.sin(p.swimPhase * 0.35 + p.id) * 28 - p.vy) * Math.min(1, dt * 4);
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.x < minX) {
        p.x = minX;
        p.vx = Math.abs(p.vx);
        p.facing = 1;
      } else if (p.x > maxX) {
        p.x = maxX;
        p.vx = -Math.abs(p.vx);
        p.facing = -1;
      }
      if (p.y < waterTop) {
        p.y = waterTop;
        p.vy = Math.abs(p.vy) * 0.5;
      } else if (p.y > waterBottom) {
        p.y = waterBottom;
        p.vy = -Math.abs(p.vy) * 0.5;
      }
    }
  }

  private nudgeNode(n: RagdollNode, targetX: number, targetY: number, k: number) {
    const dx = (targetX - n.x) * k;
    const dy = (targetY - n.y) * k;
    n.x += dx;
    n.y += dy;
    // Shift old position nearly equally so posture alignment never injects fake upward velocity
    n.oldX += dx * 0.92;
    n.oldY += dy * 0.92;
  }

  private stepRagdoll(c: Character, dt: number, floorY: number) {
    const r = c.ragdoll;

    // Pinned / Frozen in place ("Dondur / Sabitle")
    if (c.pinned && c.grabbedPart === null && c.pinnedNodes) {
      const keys = ['head', 'torsoTop', 'hip', 'hand', 'footL', 'footR'] as const;
      for (const k of keys) {
        const pt = c.pinnedNodes[k];
        r[k].x = pt.x;
        r[k].y = pt.y;
        r[k].oldX = pt.x;
        r[k].oldY = pt.y;
      }
      c.x = (r.torsoTop.x + r.hip.x) * 0.5;
      c.y = (r.torsoTop.y + r.hip.y) * 0.5;
      c.vx = 0;
      c.vy = 0;
      return;
    }

    // Patient riding smoothly on paramedic stretcher (paramedics walk completely unobstructed right through/behind it!)
    if (c.onStretcher && c.grabbedPart === null) {
      const carrier =
        c.stretcherCarrierId !== null
          ? this.characters.find((m) => m.id === c.stretcherCarrierId && !m.removed)
          : null;
      if (carrier) {
        const dir = carrier.facing;
        const cx = carrier.x + dir * 24;
        const cy = this.getFloorYAt(carrier.x, carrier.y) - 22;
        const setNode = (n: RagdollNode, nx: number, ny: number) => {
          n.x = nx;
          n.y = ny;
          n.oldX = nx;
          n.oldY = ny;
        };
        setNode(r.head, cx + dir * 26, cy - 3);
        setNode(r.torsoTop, cx + dir * 8, cy);
        setNode(r.hip, cx - dir * 14, cy);
        if (c.alive && c.stretcherVideoWatching) {
          setNode(r.hand, cx + dir * 18, cy - 11);
        } else {
          setNode(r.hand, cx + dir * 6, cy + 5);
        }
        setNode(r.footL, cx - dir * 32, cy - 1);
        setNode(r.footR, cx - dir * 34, cy + 2);
        c.x = cx;
        c.y = cy;
        c.vx = carrier.vx;
        c.vy = 0;
        c.facing = dir;
        c.onGround = true;
        return;
      } else {
        c.onStretcher = false;
        c.stretcherCarrierId = null;
      }
    }

    // Foot-injured victim carried on a helper's back (sırtında) or cradled in arms (kucağında)
    if (c.carriedByCharId != null && c.grabbedPart === null) {
      const carrier = this.characters.find(
        (m) =>
          m.id === c.carriedByCharId &&
          !m.removed &&
          m.alive &&
          !m.collapsed &&
          !m.inAgony &&
          m.anesthesiaTimer <= 0 &&
          m.tasedTimer <= 0 &&
          m.grabbedPart === null
      );
      if (carrier) {
        const dir = carrier.facing;
        const cr = carrier.ragdoll;
        const bob = Math.abs(Math.sin(carrier.walkCycle)) * 2.2;
        const setNode = (n: RagdollNode, nx: number, ny: number) => {
          n.x = nx;
          n.y = ny;
          n.oldX = nx;
          n.oldY = ny;
        };
        if (c.carryStyle === 'arms') {
          const cy = cr.torsoTop.y + 16 - bob * 0.5;
          setNode(r.head, cr.torsoTop.x + dir * 20, cy - 6);
          setNode(r.torsoTop, cr.torsoTop.x + dir * 10, cy);
          setNode(r.hip, cr.torsoTop.x + dir * 1, cy + 3);
          setNode(r.hand, cr.torsoTop.x + dir * 10, cy + 6);
          setNode(r.footL, cr.torsoTop.x - dir * 12, cy + 6);
          setNode(r.footR, cr.torsoTop.x - dir * 10, cy + 9);
        } else {
          // Piggyback on carrier's back
          setNode(r.head, cr.torsoTop.x - dir * 13, cr.head.y + 6 - bob * 0.5);
          setNode(r.torsoTop, cr.torsoTop.x - dir * 16, cr.torsoTop.y + 8 - bob * 0.5);
          setNode(r.hip, cr.hip.x - dir * 16, cr.hip.y - 4 - bob * 0.5);
          setNode(r.hand, cr.torsoTop.x - dir * 1, cr.torsoTop.y + 5 - bob * 0.5);
          setNode(r.footL, cr.hip.x - dir * 8, cr.hip.y + 7 - bob * 0.5);
          setNode(r.footR, cr.hip.x - dir * 10, cr.hip.y + 9 - bob * 0.5);
        }
        c.x = (r.torsoTop.x + r.hip.x) * 0.5;
        c.y = (r.torsoTop.y + r.hip.y) * 0.5;
        c.vx = carrier.vx;
        c.vy = 0;
        c.facing = dir;
        c.onGround = true;
        c.footSitX = undefined;
        return;
      } else {
        c.carriedByCharId = null;
      }
    }

    const nodes: RagdollNode[] = [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR];
    const localFloorY = this.getFloorYAt(c.x, r.hip.y);

    // Hospital Auto-Lying Bed Pose detection (X-Ray Bed, Operating Table & Patient Room Beds)
    // Strictly max 1 patient per bed; doctors/staff/visitors excluded; zero speech bubbles on bed occupancy
    c.bedPose = 'none';
    const prevBedId = c.bedId;
    c.bedId = undefined;
    const isStaffOrVisitor =
      c.kind === 'doctor' ||
      c.kind === 'paramedic' ||
      c.kind === 'police' ||
      c.kind === 'janitor' ||
      c.kind === 'builder' ||
      c.kind === 'guard' ||
      c.kind === 'cadet' ||
      c.kind === 'warden' ||
      c.holdingFlower ||
      c.flowerTargetId != null ||
      c.sittingChairX != null;
    if (
      this.mapId === 'hospital' &&
      c.alive &&
      c.grabbedPart === null &&
      !isStaffOrVisitor &&
      !c.arrested &&
      !c.handcuffed &&
      c.tasedTimer <= 0 &&
      c.hostileToId == null
    ) {
      const f2Y = this.getHospitalFloorY(2);
      const f3Y = this.getHospitalFloorY(3);
      let candidatePose: Character['bedPose'] = 'none';
      let candidateBedId: Character['bedId'] = undefined;
      if (Math.abs(localFloorY - f2Y) < 16) {
        if (Math.abs(c.x - 540) < 58) {
          candidatePose = 'xray';
          candidateBedId = 'xray';
        } else if (Math.abs(c.x - 985) < 62) {
          candidatePose = 'operating';
          candidateBedId = 'operating';
        }
      } else if (Math.abs(localFloorY - f3Y) < 16) {
        if (Math.abs(c.x - 555) < 56) {
          candidatePose = 'patient_bed';
          candidateBedId = 'room1';
        } else if (Math.abs(c.x - 995) < 56) {
          candidatePose = 'patient_bed';
          candidateBedId = 'room2';
        }
      }
      if (candidateBedId) {
        const occupied = this.characters.some(
          (o) =>
            o.id !== c.id &&
            !o.removed &&
            o.alive &&
            o.grabbedPart === null &&
            o.bedId === candidateBedId
        );
        if (!occupied || prevBedId === candidateBedId) {
          // If somehow two shared prevBedId, lowest id keeps it
          const conflictLowerId = this.characters.some(
            (o) =>
              o.id < c.id &&
              !o.removed &&
              o.alive &&
              o.grabbedPart === null &&
              o.bedId === candidateBedId
          );
          if (!conflictLowerId) {
            c.bedPose = candidatePose;
            c.bedId = candidateBedId;
          }
        }
      }
    }

    // Operating Room auto-surgery healing when lying on Operating Table with surgeon nearby or anesthetized
    if (c.bedPose === 'operating' && c.alive && (c.hp < c.maxHp || c.damagedParts.length > 0)) {
      const surgeonNear = this.characters.some(
        (m) =>
          !m.removed &&
          m.alive &&
          m.kind === 'paramedic' &&
          m.anesthesiaTimer <= 0 &&
          Math.hypot(m.x - c.x, m.y - c.y) < 220
      );
      if (surgeonNear || c.anesthesiaTimer > 0) {
        c.hp = Math.min(c.maxHp, c.hp + dt * 9);
        c.blood = Math.min(100, c.blood + dt * 9);
        c.bloodCounter = Math.max(0, (c.bloodCounter ?? 0) - dt * 2.5);
        c.cardiacArrest = false;
        c.bleedingTimer = 0;
        c.inAgony = false;
        if (Math.random() < dt * 2.5) {
          this.particles.push({
            x: c.x + (Math.random() - 0.5) * 32,
            y: localFloorY - 40,
            vx: (Math.random() - 0.5) * 18,
            vy: -36,
            size: 3,
            color: '#34d399',
            life: 0.5,
            maxLife: 0.5,
            gravity: -10,
          });
        }
        if (c.hp >= c.maxHp - 1 && c.damagedParts.length > 0) {
          c.damagedParts = [];
          c.hp = c.maxHp;
          c.blood = 100;
          c.bloodCounter = 0;
          c.cardiacArrest = false;
          c.stomachDamaged = false;
          c.lungsDamaged = false;
          c.lungSuffocateTimer = 0;
          c.noPurpleHypoxia = false;
          c.footStabbed = false;
          c.footSitX = undefined;
          c.carriedByCharId = null;
          c.stabWoundPart = 'none';
          c.holdingWound = false;
          c.painTrembleTimer = 0;
          c.painCryCooldown = 0;
          c.emotion = 'happy';
          soundEngine.playHealWater();
          this.spawnBurst(c.x, localFloorY - 38, '#4ade80', 14, 120);
          if (c.anesthesiaTimer <= 0) {
            this.say(c, this.tr('Ameliyatım başarılı geçti! Kırıklarım iyileşti!', 'Surgery succeeded! My bones are healed!'), 'happy', 3.2);
          }
          this.logEvent(
            this.tr(`${c.name} ameliyat odasında başarıyla tedavi edildi!`, `${c.name} was successfully treated in the Operating Room!`),
            'good'
          );
        }
      }
    }

    const nowInWater = this.isInPoolWater(c.x, r.hip.y);
    if (!c.inWater && nowInWater) {
      soundEngine.playSplash();
      this.spawnBurst(c.x, floorY + 12, '#7dd3fc', 16, 175);
      if (c.alive && c.anesthesiaTimer <= 0 && !c.speech) {
        this.say(
          c,
          this.tr('ŞLAP! Suya düştüm! Piranalara dikkat!!', 'SPLASH! Fell in the pool! Watch out for piranhas!!'),
          'alert',
          2.6
        );
      }
    }
    c.inWater = nowInWater;
    if (nowInWater && Math.random() < 0.08) {
      this.particles.push({
        x: r.head.x + (Math.random() - 0.5) * 10,
        y: r.head.y - 6,
        vx: (Math.random() - 0.5) * 18,
        vy: -55 - Math.random() * 25,
        size: 3,
        color: '#bae6fd',
        life: 0.45,
        maxLife: 0.45,
        gravity: -40,
      });
    }

    const isLyingOnBed = c.bedPose !== 'none' && c.grabbedPart === null;
    const isSittingPose =
      Boolean(c.isSitting) &&
      c.sittingChairX != null &&
      !isLyingOnBed &&
      c.alive &&
      !c.collapsed &&
      !c.inAgony &&
      c.tasedTimer <= 0 &&
      c.anesthesiaTimer <= 0 &&
      c.grabbedPart === null &&
      !c.holdingFlower;
    if (!isSittingPose && c.isSitting) {
      c.isSitting = false;
    }
    const isUpright =
      c.alive &&
      !isLyingOnBed &&
      !isSittingPose &&
      !c.collapsed &&
      !c.inAgony &&
      c.tasedTimer <= 0 &&
      c.anesthesiaTimer <= 0 &&
      !c.handcuffed;
    const isCrawlingAgony =
      c.alive &&
      !isLyingOnBed &&
      !isSittingPose &&
      c.inAgony &&
      !c.collapsed &&
      c.tasedTimer <= 0 &&
      c.anesthesiaTimer <= 0 &&
      !c.handcuffed;

    const keepInsideStore =
      this.mapId === 'store' &&
      c.kind !== 'police' &&
      c.kind !== 'paramedic' &&
      !c.arrested &&
      c.grabbedPart === null &&
      c.thrownTimer <= 0 &&
      c.x >= this.storeMinX + 20 &&
      c.x <= this.storeMaxX - 20 &&
      c.y >= floorY - this.storeHeight;

    const keepInsideHospital =
      this.mapId === 'hospital' &&
      c.kind !== 'police' &&
      c.kind !== 'paramedic' &&
      !c.arrested &&
      c.grabbedPart === null &&
      c.thrownTimer <= 0 &&
      c.x >= this.hospitalMinX + 20 &&
      c.x <= this.hospitalMaxX - 20 &&
      c.y >= floorY - this.hospitalHeight;

    // Anti-float / grounding safeguard: instantly snap any floating character down to the floor
    const initialLowestFootY = Math.max(r.footL.y, r.footR.y);
    if (c.grabbedPart === null && c.alive && !c.onStretcher && !nowInWater && !isLyingOnBed && c.thrownTimer <= 0 && initialLowestFootY < localFloorY - 16) {
      const dropDy = localFloorY - initialLowestFootY;
      r.head.y += dropDy;
      r.head.oldY += dropDy;
      r.torsoTop.y += dropDy;
      r.torsoTop.oldY += dropDy;
      r.hip.y += dropDy;
      r.hip.oldY += dropDy;
      r.hand.y += dropDy;
      r.hand.oldY += dropDy;
      r.footL.y += dropDy;
      r.footL.oldY += dropDy;
      r.footR.y += dropDy;
      r.footR.oldY += dropDy;
      c.vy = 0;
    }

    // Determine real ground contact BEFORE upright posture springs so mid-air bodies NEVER float!
    const lowestFootY = Math.max(r.footL.y, r.footR.y);
    const nearFloor = lowestFootY >= localFloorY - 14 || r.hip.y >= localFloorY - 46;
    c.onGround = c.grabbedPart === null && (nearFloor || nowInWater || isLyingOnBed || isSittingPose);

    const damping = nowInWater ? 0.88 : isLyingOnBed || isSittingPose ? 0.72 : isUpright && c.onGround ? 0.86 : 0.97;
    const gravStep = this.getGravity() * (nowInWater ? 0.24 : 1) * dt * dt;

    // 1. Verlet integration (always applies gravity to unpinned nodes)
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (c.grabbedPart !== null) {
        const pinned = this.getRagdollNode(c, c.grabbedPart);
        if (n === pinned) continue;
      }
      const vx = Math.max(-45, Math.min(45, (n.x - n.oldX) * damping));
      const vy = Math.max(-45, Math.min(45, (n.y - n.oldY) * damping));
      n.oldX = n.x;
      n.oldY = n.y;
      n.x += vx;
      n.y += vy + gravStep;
    }

    // 2. Active lying-on-bed, sitting-on-chair, walking, swimming, or agony crawling posture
    if (isLyingOnBed) {
      const bedCenterX =
        c.bedPose === 'xray'
          ? 540
          : c.bedPose === 'operating'
            ? 985
            : c.bedId === 'room1' || Math.abs(c.x - 555) < Math.abs(c.x - 995)
              ? 555
              : 995;
      const bedTopY = localFloorY - 36;
      const kBed = Math.min(1, dt * 14);
      c.facing = 1;
      c.vx = 0;
      this.nudgeNode(r.head, bedCenterX - 30, bedTopY - 8, kBed);
      this.nudgeNode(r.torsoTop, bedCenterX - 10, bedTopY - 6, kBed);
      this.nudgeNode(r.hip, bedCenterX + 14, bedTopY - 5, kBed);
      this.nudgeNode(r.hand, bedCenterX - 4, bedTopY + 2, kBed);
      this.nudgeNode(r.footL, bedCenterX + 36, bedTopY - 5, kBed);
      this.nudgeNode(r.footR, bedCenterX + 38, bedTopY - 2, kBed);
    } else if (isSittingPose && c.sittingChairX != null) {
      const chairX = c.sittingChairX;
      const kChair = Math.min(1, dt * 16);
      c.facing = 1;
      c.vx = 0;
      this.nudgeNode(r.hip, chairX, localFloorY - 22, kChair);
      this.nudgeNode(r.torsoTop, chairX - 1, localFloorY - 56, kChair);
      this.nudgeNode(r.head, chairX + 1, localFloorY - 77, kChair);
      this.nudgeNode(r.footL, chairX + 12, localFloorY - 4, kChair);
      this.nudgeNode(r.footR, chairX + 16, localFloorY - 4, kChair);
      if (c.hasConjunctivitis || (c.eyeBurnTimer ?? 0) > 0) {
        const activeScratch = (this.time + c.id * 1.7) % 12 < 5 || (c.eyeBurnTimer ?? 0) > 0;
        if (activeScratch) {
          const scratchOffset = Math.sin(this.time * 20 + c.id * 13) * 10;
          this.nudgeNode(r.hand, r.torsoTop.x + 6, r.torsoTop.y - 20 + scratchOffset, kChair);
        } else {
          this.nudgeNode(r.hand, chairX + 10, localFloorY - 31, kChair);
        }
      } else if (c.isStreamerLemon && this.hasHouseZone()) {
        const panicJitter = this.housePanicTimer > 0 ? Math.sin(this.time * 34) * 2.2 : 0;
        const typeTap = c.lemonActivity === 'mukbang' ? Math.sin(this.time * 8) * 6 : Math.sin(this.time * 18) * 1.6;
        const handYOff = c.lemonActivity === 'mukbang' ? -46 + Math.sin(this.time * 8) * 14 : -40 + typeTap + panicJitter * 0.4;
        this.nudgeNode(r.torsoTop, chairX - 1 + panicJitter * 0.6, localFloorY - 56 + Math.abs(panicJitter) * 0.4, kChair);
        this.nudgeNode(r.head, chairX + 2 + panicJitter, localFloorY - 77 + Math.abs(panicJitter) * 0.6, kChair);
        this.nudgeNode(r.hand, chairX + (c.lemonActivity === 'mukbang' ? 14 : 28), localFloorY + handYOff, kChair);
      } else if (c.trainSeatIdx != null) {
        const sway = Math.abs(this.trainVx) > 20 ? Math.sin(this.time * 7 + c.id) * 1.1 : 0;
        this.nudgeNode(r.torsoTop, chairX - 1 + sway, localFloorY - 56 + Math.abs(sway) * 0.4, kChair);
        this.nudgeNode(r.head, chairX + 1 + sway * 1.2, localFloorY - 77, kChair);
        this.nudgeNode(r.hand, chairX + 12, localFloorY - 31, kChair);
      } else {
        this.nudgeNode(r.hand, chairX + 10, localFloorY - 31, kChair);
      }
    } else if (isUpright && c.onGround) {
      if (c.footStabbed) {
        // Sit down on the ground and auto-pin in place holding injured foot!
        if (c.footSitX === undefined) {
          c.footSitX = r.hip.x;
        }
        const sitX = c.footSitX;
        const sitHipY = localFloorY - 11;
        const kSit = Math.min(1, dt * 20);

        c.vx = 0;
        r.hip.x = sitX;
        r.hip.oldX = sitX;
        this.nudgeNode(r.hip, sitX, sitHipY, kSit);
        this.nudgeNode(r.torsoTop, sitX - c.facing * 2, r.hip.y - 31, kSit);
        this.nudgeNode(r.head, r.torsoTop.x + c.facing * 3, r.torsoTop.y - 19, kSit);
        this.nudgeNode(r.footL, sitX + c.facing * 20, localFloorY - 5, kSit);
        this.nudgeNode(r.footR, sitX + c.facing * 17, localFloorY - 9, kSit);
        this.nudgeNode(r.hand, r.footR.x - c.facing * 2, r.footR.y - 4, kSit);
      } else {
        const isDancing = (c.danceTimer ?? 0) > 0;
        const danceStyle = c.danceType ?? 1;
        const isGesture = (c.gestureTimer ?? 0) > 0;
        const isExhausted = (c.exhaustedTimer ?? 0) > 0;

        const targetVxStep = c.vx * dt;
        const danceBounce = isDancing
          ? danceStyle === 2
            ? Math.abs(Math.sin(this.time * 12 + c.id)) * 9
            : danceStyle === 4
              ? -4 + Math.abs(Math.sin(this.time * 10 + c.id)) * 4
              : Math.abs(Math.sin(this.time * 9 + c.id)) * 5
          : 0;
        const targetHipY = (nowInWater ? Math.min(localFloorY - 32, floorY + 52) : localFloorY - 36) - danceBounce;
        const kBody = Math.min(1, dt * 16);
        const kHead = Math.min(1, dt * 18);

        r.hip.x += targetVxStep * 0.88;
        r.hip.oldX += targetVxStep * 0.82;
        this.nudgeNode(r.hip, r.hip.x, targetHipY, kBody);

        const bob = Math.abs(Math.sin(c.walkCycle)) * 2.2;
        const fatigueDroop = isExhausted
          ? 5.5 + Math.sin(this.time * 9) * 1.4
          : c.hasFlu
            ? 2.5
            : c.stomachDamaged
              ? 3.5
              : c.lungsDamaged
                ? 2.0
                : 0;
        const trembleActive = (c.painTrembleTimer ?? 0) > 0;
        const trembleX = trembleActive ? Math.sin(this.time * 48 + c.id * 19) * 2.2 : 0;
        const trembleY = trembleActive ? Math.cos(this.time * 44 + c.id * 23) * 1.8 : 0;
        const swayX = isDancing ? Math.sin(this.time * 8 + c.id) * (danceStyle === 3 ? 6 : 4) : 0;
        this.nudgeNode(r.torsoTop, r.hip.x + targetVxStep * 0.88 + swayX + trembleX, r.hip.y - 36 - bob + fatigueDroop + trembleY, kBody);
        const headBob = isDancing ? Math.cos(this.time * 10 + c.id) * 3 : 0;
        this.nudgeNode(
          r.head,
          r.torsoTop.x + (isExhausted || c.hasFlu || c.stomachDamaged || c.lungsDamaged ? c.facing * 2.8 : swayX * 0.5) + trembleX * 1.2,
          r.torsoTop.y - (c.hasFlu ? 18.5 : 21) + headBob + trembleY * 1.2,
          kHead
        );

        const isWalking = Math.abs(c.vx) > 12;
        const stride = isWalking
          ? Math.sin(c.walkCycle) * 14
          : isDancing
            ? Math.sin(this.time * 10 + c.id) * (danceStyle === 4 ? 14 : 7)
            : 0;
        const liftL = isWalking
          ? Math.max(0, -Math.cos(c.walkCycle)) * 8
          : isDancing
            ? Math.max(0, Math.sin(this.time * 10 + c.id)) * 9
            : 0;
        const liftR = isWalking
          ? Math.max(0, Math.cos(c.walkCycle)) * 8
          : isDancing
            ? Math.max(0, -Math.sin(this.time * 10 + c.id)) * 9
            : 0;

        this.nudgeNode(r.footL, r.hip.x - stride * c.facing, r.hip.y + 34 - liftL, kBody);
        this.nudgeNode(r.footR, r.hip.x + stride * c.facing, r.hip.y + 34 - liftR, kBody);

        let handOffsetX = isWalking ? -Math.sin(c.walkCycle) * 12 * c.facing : 2 * c.facing;
        let handOffsetY = 27;
        if (nowInWater) {
          handOffsetX = (14 + Math.sin(this.time * 9 + c.id) * 6) * c.facing;
          handOffsetY = 8 + Math.cos(this.time * 9 + c.id) * 6;
        } else if (isDancing) {
          if (danceStyle === 1) {
            handOffsetX = (12 + Math.sin(this.time * 10) * 10) * c.facing;
            handOffsetY = -12 + Math.cos(this.time * 10) * 6;
          } else if (danceStyle === 2) {
            handOffsetX = (16 + Math.cos(this.time * 13) * 8) * c.facing;
            handOffsetY = 2 + Math.sin(this.time * 13) * 12;
          } else if (danceStyle === 3) {
            const snap = Math.floor(this.time * 6) % 2 === 0 ? 1 : -1;
            handOffsetX = (16 + snap * 5) * c.facing;
            handOffsetY = 10 - snap * 8;
          } else {
            handOffsetX = Math.sin(this.time * 11) * 18;
            handOffsetY = 18 + Math.cos(this.time * 11) * 7;
          }
        } else if (isGesture) {
          if (c.gestureType === 'wave') {
            handOffsetX = (14 + Math.sin(this.time * 14) * 8) * c.facing;
            handOffsetY = -10 + Math.cos(this.time * 14) * 3;
          } else if (c.gestureType === 'salute') {
            handOffsetX = 9 * c.facing;
            handOffsetY = -14;
          } else {
            handOffsetX = (13 + Math.sin(this.time * 16) * 5) * c.facing;
            handOffsetY = -15 + Math.abs(Math.sin(this.time * 16)) * 6;
          }
        } else if (isExhausted) {
          // Leaning forward catching breath
          handOffsetX = 12 * c.facing;
          handOffsetY = 28 + Math.sin(this.time * 9) * 2;
        } else if (c.holdingFlower) {
          const giveProg = c.flowerGiveProgress ?? 0;
          handOffsetX = (15 + giveProg * 16) * c.facing;
          handOffsetY = 12 - Math.sin(giveProg * Math.PI) * 8;
        } else if (c.kind === 'doctor' && c.doctorStage === 'treating') {
          handOffsetX = (21 + Math.sin(this.time * 11) * 3.5) * c.facing;
          handOffsetY = 9 + Math.cos(this.time * 11) * 2.5;
        } else if (c.kind === 'doctor' && c.doctorStage === 'approaching') {
          handOffsetX = 16 * c.facing;
          handOffsetY = 14;
        } else if (c.livestreaming || c.browsingPhone) {
          handOffsetX = 16 * c.facing;
          handOffsetY = 9;
        } else if (c.helperStage === 'carrying') {
          handOffsetX = (c.helperCarryStyle === 'arms' ? 18 : -7) * c.facing;
          handOffsetY = c.helperCarryStyle === 'arms' ? 17 : 25;
        } else if (
          c.kind === 'paramedic' &&
          (c.medicStage === 'treating' || c.medicStage === 'carrying')
        ) {
          handOffsetX = 19 * c.facing;
          handOffsetY = 14;
        } else if (
          c.kind === 'police' &&
          c.heimlichTargetId != null &&
          (c.heimlichTimer ?? 0) > 0
        ) {
          // Heimlich abdominal thrust pose: officer reaches arms around victim's torso & pumps upward!
          handOffsetX = (22 + Math.sin(this.time * 18) * 3) * c.facing;
          handOffsetY = 18 - Math.abs(Math.sin(this.time * 18)) * 8;
        } else if (c.cprTargetId != null && (c.cprTimer ?? 0) > 0) {
          // Chest compression CPR pumping motion!
          handOffsetX = 18 * c.facing;
          handOffsetY = 24 + Math.abs(Math.sin(this.time * 16)) * 10;
        } else if (c.hasConjunctivitis || (c.eyeBurnTimer ?? 0) > 0) {
          // Scratch eyes for 5 seconds out of every 12-second cycle (or always if eyeBurnTimer > 0)
          const activeScratch = (this.time + c.id * 1.7) % 12 < 5 || (c.eyeBurnTimer ?? 0) > 0;
          if (activeScratch) {
            const scratchOffset = Math.sin(this.time * 20 + c.id * 13) * 12;
            handOffsetX = (6 + Math.sin(this.time * 16 + c.id) * 2) * c.facing;
            handOffsetY = -22 + scratchOffset;
          } else {
            handOffsetX = 12 * c.facing;
            handOffsetY = 14;
          }
        } else if ((c.burningTimer ?? 0) > 0) {
          // Frantically pat chest/head trying to extinguish fire!
          handOffsetX = (6 + Math.sin(this.time * 28 + c.id) * 11) * c.facing;
          handOffsetY = 8 + Math.cos(this.time * 24 + c.id) * 10;
        } else if (c.holdingWound && (c.stabWoundPart === 'head' || (c.bonkedTimer ?? 0) > 0)) {
          // Hold forehead/head with pixel hand (as in Roblox video!) & tremble with pain
          const trembleHand = trembleActive ? Math.sin(this.time * 38 + c.id * 17) * 2.0 : 0;
          handOffsetX = (3 + trembleHand * 0.4) * c.facing;
          handOffsetY = -23 + (trembleActive ? Math.cos(this.time * 36 + c.id * 13) * 1.6 : 0);
        } else if (c.holdingWound && (c.stabWoundPart === 'foot' || c.footStabbed)) {
          // Hold foot/leg
          handOffsetX = 6 * c.facing;
          handOffsetY = 38 + (trembleActive ? Math.sin(this.time * 36 + c.id * 13) * 1.5 : 0);
        } else if (c.holdingWound && (c.stabWoundPart === 'lung' || c.lungsDamaged)) {
          // Hold chest/lung wound to slightly slow bleeding
          handOffsetX = 4 * c.facing;
          handOffsetY = 7 + (trembleActive ? Math.sin(this.time * 36 + c.id * 13) * 1.5 : Math.sin(this.time * 6 + c.id) * 1.5);
        } else if (c.holdingWound && (c.stabWoundPart === 'stomach' || c.stomachDamaged)) {
          // Hold stomach wound to slightly slow bleeding
          handOffsetX = 4 * c.facing;
          handOffsetY = 23 + (trembleActive ? Math.sin(this.time * 36 + c.id * 13) * 1.5 : Math.sin(this.time * 6 + c.id) * 1.5);
        } else if ((c.handsUpTimer ?? 0) > 0) {
          // Raise hands up in surrender when threatened by a gun!
          handOffsetX = 12 * c.facing;
          handOffsetY = -28 + Math.sin(this.time * 14 + c.id) * 1.4;
        } else if (c.gunAimTargetId != null && (c.gunAimTimer ?? 0) > 0) {
          // Draw and aim firearm straight toward target before shooting
          handOffsetX = 22 * c.facing;
          handOffsetY = 9;
        } else if (
          c.weapon ||
          (c.kind === 'police' &&
            (c.taserBeamTimer > 0 || (c.policeTargetId !== null && !c.taserFired) || c.policeEscortSuspectId != null))
        ) {
          handOffsetX = 20 * c.facing;
          handOffsetY = 12;
        } else if (c.hasFlu) {
          handOffsetX = 14 * c.facing;
          handOffsetY = 10 + Math.sin(this.time * 4 + c.id) * 2;
        }
        this.nudgeNode(r.hand, r.torsoTop.x + handOffsetX, r.torsoTop.y + handOffsetY, kHead);
      }
    } else if (isCrawlingAgony && c.onGround) {
      // Prone Agony Crawling Posture: low on the ground, dragging forward weakly
      const kCrawl = Math.min(1, dt * 13);
      const targetVxStep = c.vx * dt;
      const crawlBob = Math.abs(Math.sin(c.walkCycle)) * 3;
      const hipY = localFloorY - 12;

      r.hip.x += targetVxStep * 0.9;
      r.hip.oldX += targetVxStep * 0.85;
      this.nudgeNode(r.hip, r.hip.x, hipY, kCrawl);
      this.nudgeNode(r.torsoTop, r.hip.x + c.facing * 26, hipY - 9 - crawlBob * 0.4, kCrawl);
      this.nudgeNode(r.head, r.torsoTop.x + c.facing * 17, hipY - 13 - crawlBob * 0.5, kCrawl);
      const reach = Math.sin(c.walkCycle) * 10;
      this.nudgeNode(r.hand, r.torsoTop.x + c.facing * (18 + reach), hipY + 3, kCrawl);
      this.nudgeNode(r.footL, r.hip.x - c.facing * (24 - reach * 0.5), hipY + 4, kCrawl);
      this.nudgeNode(r.footR, r.hip.x - c.facing * (28 + reach * 0.5), hipY + 5, kCrawl);
    } else if (c.handcuffed && c.alive && c.tasedTimer <= 0 && c.anesthesiaTimer <= 0 && c.onGround) {
      const kCuff = Math.min(1, dt * 14);
      r.hip.x += c.vx * dt * 0.88;
      r.hip.oldX += c.vx * dt * 0.82;
      this.nudgeNode(r.hip, r.hip.x, localFloorY - 36, kCuff);
      this.nudgeNode(r.torsoTop, r.hip.x, r.hip.y - 35, kCuff);
      this.nudgeNode(r.head, r.torsoTop.x, r.torsoTop.y - 21, kCuff);
      const stride = Math.abs(c.vx) > 10 ? Math.sin(c.walkCycle) * 10 : 0;
      this.nudgeNode(r.footL, r.hip.x - stride, r.hip.y + 34, kCuff);
      this.nudgeNode(r.footR, r.hip.x + stride, r.hip.y + 34, kCuff);
      this.nudgeNode(r.hand, r.torsoTop.x + 12 * c.facing, r.torsoTop.y + 20, kCuff);
    }

    // 3. Constraint Solver Iterations & Floor/Wall/Pool/Prison Collisions
    const pinnedNode = c.grabbedPart !== null ? this.getRagdollNode(c, c.grabbedPart) : null;
    const wWeight = (a: RagdollNode, b: RagdollNode) => (a === pinnedNode ? 0 : b === pinnedNode ? 1 : 0.5);
    const charCenterXBefore = c.x;
    const charCenterYBefore = c.y;

    let maxFloorImpactSpeed = 0;
    const nodeImpact = [0, 0, 0, 0, 0, 0];
    const nodeRadii = [16, 10, 10, 8, 5, 5];

    for (let iter = 0; iter < 5; iter++) {
      solveDistance(r.head, r.torsoTop, 22, 0.95, wWeight(r.head, r.torsoTop));
      solveDistance(r.torsoTop, r.hip, 36, 0.98, wWeight(r.torsoTop, r.hip));
      solveMinDistance(r.head, r.hip, 42, 0.55);
      solveDistance(r.torsoTop, r.hand, 29, 0.85, wWeight(r.torsoTop, r.hand));
      solveDistance(r.hip, r.footL, 34, 0.92, wWeight(r.hip, r.footL));
      solveDistance(r.hip, r.footR, 34, 0.92, wWeight(r.hip, r.footR));

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const rad = nodeRadii[i];
        const nFloorY = this.getFloorYAt(n.x, n.y);
        if (n.y + rad > nFloorY) {
          if (iter === 0) {
            const impactSpd = (n.y - n.oldY) / Math.max(0.004, dt);
            if (impactSpd > nodeImpact[i]) nodeImpact[i] = impactSpd;
            if (impactSpd > maxFloorImpactSpeed) maxFloorImpactSpeed = impactSpd;
          }
          const vx = n.x - n.oldX;
          n.y = nFloorY - rad;
          n.oldX = n.x - vx * (c.grabbedPart !== null ? 0.55 : 0.72);
          n.oldY = n.y;
        }
        // Pool basin side walls when submerged
        if (this.mapId === 'pool' && c.grabbedPart === null && n.y > floorY + 14) {
          if (n.x - rad < this.poolLeftX + 4 && n.x > this.poolLeftX - 24) {
            n.x = this.poolLeftX + 4 + rad;
            if (n.oldX < n.x) n.oldX = n.x;
          } else if (n.x + rad > this.poolRightX - 4 && n.x < this.poolRightX + 24) {
            n.x = this.poolRightX - 4 - rad;
            if (n.oldX > n.x) n.oldX = n.x;
          }
        }

        // Solid Prison Building Exterior Walls & Locked Cell Door Bars
        if (this.mapId === 'prison' && c.grabbedPart === null) {
          const roofY = floorY - this.prisonHeight;
          const cellTopY = floorY - this.prisonCellDeckYOffset;
          if (n.y >= roofY && n.y <= floorY + 8) {
            // Left concrete outer wall
            if (charCenterXBefore >= this.prisonMinX && n.x - rad < this.prisonMinX + 10) {
              n.x = this.prisonMinX + 10 + rad;
              if (n.oldX < n.x) n.oldX = n.x;
            } else if (charCenterXBefore < this.prisonMinX && n.x + rad > this.prisonMinX - 8) {
              n.x = this.prisonMinX - 8 - rad;
              if (n.oldX > n.x) n.oldX = n.x;
            }
            // Right upper concrete wall (open doorway below floorY - 125 leads to yard!)
            if (n.y < floorY - 125) {
              if (charCenterXBefore <= this.prisonIndoorMaxX && n.x + rad > this.prisonIndoorMaxX - 10) {
                n.x = this.prisonIndoorMaxX - 10 - rad;
                if (n.oldX > n.x) n.oldX = n.x;
              } else if (charCenterXBefore > this.prisonIndoorMaxX && n.x - rad < this.prisonIndoorMaxX + 10) {
                n.x = this.prisonIndoorMaxX + 10 + rad;
                if (n.oldX < n.x) n.oldX = n.x;
              }
            }
            // Locked cell bars inside the cellblock wing
            if (n.y > cellTopY + 4) {
              for (const cell of this.prisonCells) {
                if (cell.open) continue;
                if (charCenterXBefore >= cell.minX && charCenterXBefore <= cell.maxX) {
                  if (n.x - rad < cell.minX + 8) {
                    n.x = cell.minX + 8 + rad;
                    if (n.oldX < n.x) n.oldX = n.x;
                  } else if (n.x + rad > cell.maxX - 8) {
                    n.x = cell.maxX - 8 - rad;
                    if (n.oldX > n.x) n.oldX = n.x;
                  }
                } else if (charCenterXBefore < cell.minX && n.x + rad > cell.minX - 6 && n.x < cell.maxX) {
                  n.x = cell.minX - 6 - rad;
                  if (n.oldX > n.x) n.oldX = n.x;
                } else if (charCenterXBefore > cell.maxX && n.x - rad < cell.maxX + 6 && n.x > cell.minX) {
                  n.x = cell.maxX + 6 + rad;
                  if (n.oldX < n.x) n.oldX = n.x;
                }
              }
            }
          }
        }

        // Solid Tower Building Exterior Walls & Shaft Walls (characters cannot clip through exterior!)
        if (this.mapId === 'tower' && c.grabbedPart === null) {
          const roofY = floorY - this.towerHeight;
          // Exterior side walls above ground entrance doors (y < floorY - 120)
          if (n.y >= roofY && n.y <= floorY - 120) {
            if (charCenterXBefore >= this.towerMinX && n.x - rad < this.towerMinX + 8) {
              n.x = this.towerMinX + 8 + rad;
              if (n.oldX < n.x) n.oldX = n.x;
            } else if (charCenterXBefore < this.towerMinX && n.x + rad > this.towerMinX - 8) {
              n.x = this.towerMinX - 8 - rad;
              if (n.oldX > n.x) n.oldX = n.x;
            }
            if (charCenterXBefore <= this.towerMaxX && n.x + rad > this.towerMaxX - 8) {
              n.x = this.towerMaxX - 8 - rad;
              if (n.oldX > n.x) n.oldX = n.x;
            } else if (charCenterXBefore > this.towerMaxX && n.x - rad < this.towerMaxX + 8) {
              n.x = this.towerMaxX + 8 + rad;
              if (n.oldX < n.x) n.oldX = n.x;
            }
          }
          // Inner elevator shaft wall at elevatorMaxX between floors (keep open doorways near each floor!)
          if (n.y >= roofY + 12 && n.y <= floorY - 10) {
            let nearFloorDoor = false;
            for (const fl of [1, 2, 3, 4] as const) {
              const flY = this.getTowerFloorY(fl);
              if (n.y >= flY - 135 && n.y <= flY + 8) {
                nearFloorDoor = true;
                break;
              }
            }
            if (!nearFloorDoor) {
              if (charCenterXBefore <= this.elevatorMaxX && n.x + rad > this.elevatorMaxX - 6) {
                n.x = this.elevatorMaxX - 6 - rad;
                if (n.oldX > n.x) n.oldX = n.x;
              } else if (charCenterXBefore > this.elevatorMaxX && n.x - rad < this.elevatorMaxX + 6) {
                n.x = this.elevatorMaxX + 6 + rad;
                if (n.oldX < n.x) n.oldX = n.x;
              }
            }
          }
        }

        // Solid Hospital Exterior Walls, Interior Room Walls, Floor/Roof Slabs & Closed Automatic Doors
        if (this.mapId === 'hospital' && c.grabbedPart === null) {
          const roofY = floorY - this.hospitalHeight;
          const f1Y = this.getHospitalFloorY(1);
          const f2Y = this.getHospitalFloorY(2);
          const f3Y = this.getHospitalFloorY(3);
          if (n.y >= roofY && n.y <= f1Y + 8) {
            // Exterior side walls above ground-floor ER exits (open doorway below f1Y - 125)
            if (n.y < f1Y - 125) {
              if (charCenterXBefore >= this.hospitalMinX && n.x - rad < this.hospitalMinX + 8) {
                n.x = this.hospitalMinX + 8 + rad;
                if (n.oldX < n.x) n.oldX = n.x;
              } else if (charCenterXBefore < this.hospitalMinX && n.x + rad > this.hospitalMinX - 8) {
                n.x = this.hospitalMinX - 8 - rad;
                if (n.oldX > n.x) n.oldX = n.x;
              }
              if (charCenterXBefore <= this.hospitalMaxX && n.x + rad > this.hospitalMaxX - 8) {
                n.x = this.hospitalMaxX - 8 - rad;
                if (n.oldX > n.x) n.oldX = n.x;
              } else if (charCenterXBefore > this.hospitalMaxX && n.x - rad < this.hospitalMaxX + 8) {
                n.x = this.hospitalMaxX + 8 + rad;
                if (n.oldX < n.x) n.oldX = n.x;
              }
            }
            // Floor 2 & Floor 3 interior room walls (x=365 & x=785) + closed Floor 3 automatic doors
            for (const wx of [365, 785]) {
              const onF2Upper = n.y >= f2Y - this.hospitalFloorGap + 8 && n.y <= f2Y - 108;
              const onF3Upper = n.y >= f3Y - this.hospitalFloorGap + 8 && n.y <= f3Y - 108;
              const f3Door = this.hospitalDoors.find((d) => Math.abs(d.x - wx) < 8);
              const blockedByDoor = Boolean(
                f3Door && !f3Door.isOpen && f3Door.openProgress < 0.35 && n.y > f3Y - 108 && n.y <= f3Y + 4
              );
              if (onF2Upper || onF3Upper || blockedByDoor) {
                if (charCenterXBefore <= wx && n.x + rad > wx - 5) {
                  n.x = wx - 5 - rad;
                  if (n.oldX > n.x) n.oldX = n.x;
                } else if (charCenterXBefore > wx && n.x - rad < wx + 5) {
                  n.x = wx + 5 + rad;
                  if (n.oldX < n.x) n.oldX = n.x;
                }
              }
            }
            // Horizontal floor/roof slabs prevent upward clipping outside the elevator shaft
            if (
              n.x >= this.hospitalMinX + 4 &&
              n.x <= this.hospitalMaxX - 4 &&
              (n.x < this.elevatorMinX || n.x > this.elevatorMaxX)
            ) {
              for (const slabY of [f2Y, f3Y, roofY]) {
                if (charCenterYBefore > slabY + 14 && n.y - rad < slabY + 12 && n.y > slabY - 26) {
                  n.y = slabY + 12 + rad;
                  if (n.oldY < n.y) n.oldY = n.y;
                }
              }
            }
          }
        }

        // Destructible House Walls & Roof Slab (blocks entry above doorway / walls unless collapsed; heavy hits crack & collapse!)
        if (this.hasHouseZone() && !this.houseRoofCollapsed && c.grabbedPart === null) {
          const roofY = floorY - this.houseHeight;
          const speedMag = Math.hypot(n.x - n.oldX, n.y - n.oldY) / Math.max(0.004, dt);
          if (n.y >= roofY && n.y <= floorY + 8) {
            if (!this.houseLeftWallBroken && n.y < floorY - 108) {
              if (charCenterXBefore >= this.houseMinX && n.x - rad < this.houseMinX + 8) {
                n.x = this.houseMinX + 8 + rad;
                if (n.oldX < n.x) n.oldX = n.x;
                if (iter === 0 && speedMag > 420) {
                  this.houseStructuralHp = Math.max(0, this.houseStructuralHp - 18);
                  if (this.houseStructuralHp <= 0) this.collapseHouse(n.x);
                }
              } else if (charCenterXBefore < this.houseMinX && n.x + rad > this.houseMinX - 8) {
                n.x = this.houseMinX - 8 - rad;
                if (n.oldX > n.x) n.oldX = n.x;
                if (iter === 0 && speedMag > 420) {
                  this.houseStructuralHp = Math.max(0, this.houseStructuralHp - 18);
                  if (this.houseStructuralHp <= 0) this.collapseHouse(n.x);
                }
              }
            }
            if (!this.houseRightWallBroken) {
              if (charCenterXBefore <= this.houseMaxX && n.x + rad > this.houseMaxX - 8) {
                n.x = this.houseMaxX - 8 - rad;
                if (n.oldX > n.x) n.oldX = n.x;
                if (iter === 0 && speedMag > 420) {
                  this.houseStructuralHp = Math.max(0, this.houseStructuralHp - 18);
                  if (this.houseStructuralHp <= 0) this.collapseHouse(n.x);
                }
              } else if (charCenterXBefore > this.houseMaxX && n.x - rad < this.houseMaxX + 8) {
                n.x = this.houseMaxX + 8 + rad;
                if (n.oldX < n.x) n.oldX = n.x;
                if (iter === 0 && speedMag > 420) {
                  this.houseStructuralHp = Math.max(0, this.houseStructuralHp - 18);
                  if (this.houseStructuralHp <= 0) this.collapseHouse(n.x);
                }
              }
            }
            if (
              n.x >= this.houseMinX - 4 &&
              n.x <= this.houseMaxX + 4 &&
              charCenterYBefore > roofY + 14 &&
              n.y - rad < roofY + 14 &&
              n.y > roofY - 26
            ) {
              n.y = roofY + 14 + rad;
              if (n.oldY < n.y) n.oldY = n.y;
            }
          }
        }

        // Train Carriage Interior Walls, Ceiling & Closed Door Containment
        if (this.mapId === 'train_station' && c.grabbedPart === null) {
          const trainFloorY = floorY - this.trainFloorOffset;
          const trainRoofY = floorY - this.trainCeilingOffset;
          const leftWall = this.trainX + 12;
          const cabWall = this.trainX + 695;
          const rightNose = this.trainX + this.trainWidth - 8;
          if (n.y >= trainRoofY && n.y <= trainFloorY + 10) {
            if (charCenterXBefore >= leftWall && n.x - rad < leftWall) {
              n.x = leftWall + rad;
              if (n.oldX < n.x) n.oldX = n.x;
            } else if (charCenterXBefore < leftWall && n.x + rad > leftWall - 6) {
              n.x = leftWall - 6 - rad;
              if (n.oldX > n.x) n.oldX = n.x;
            }
            if (charCenterXBefore <= cabWall && n.x + rad > cabWall) {
              n.x = cabWall - rad;
              if (n.oldX > n.x) n.oldX = n.x;
            } else if (charCenterXBefore > cabWall && charCenterXBefore <= rightNose && n.x - rad < cabWall + 6) {
              n.x = cabWall + 6 + rad;
              if (n.oldX < n.x) n.oldX = n.x;
            }
            if (!this.trainDoorsOpen && charCenterXBefore >= leftWall && charCenterXBefore <= cabWall) {
              if (n.x - rad < leftWall + 18) {
                n.x = leftWall + 18 + rad;
                if (n.oldX < n.x) n.oldX = n.x;
              } else if (n.x + rad > cabWall - 12) {
                n.x = cabWall - 12 - rad;
                if (n.oldX > n.x) n.oldX = n.x;
              }
            }
            if (
              n.x >= leftWall &&
              n.x <= rightNose &&
              charCenterYBefore > trainRoofY + 14 &&
              n.y - rad < trainRoofY + 14 &&
              n.y > trainRoofY - 22
            ) {
              n.y = trainRoofY + 14 + rad;
              if (n.oldY < n.y) n.oldY = n.y;
            }
          }
        }

        if (keepInsideStore) {
          const doorMinX = this.storeMinX + 24;
          const doorMaxX = this.storeMaxX - 14;
          if (n.x < doorMinX) {
            if (iter === 0) nodeImpact[i] = Math.max(nodeImpact[i], Math.abs(n.x - n.oldX) / Math.max(0.004, dt));
            n.x = doorMinX;
            if (n.oldX < doorMinX) n.oldX = doorMinX;
          } else if (n.x > doorMaxX) {
            if (iter === 0) nodeImpact[i] = Math.max(nodeImpact[i], Math.abs(n.x - n.oldX) / Math.max(0.004, dt));
            n.x = doorMaxX;
            if (n.oldX > doorMaxX) n.oldX = doorMaxX;
          }
        } else if (keepInsideHospital) {
          const doorMinX = this.hospitalMinX + 24;
          const doorMaxX = this.hospitalMaxX - 24;
          if (n.x < doorMinX) {
            if (iter === 0) nodeImpact[i] = Math.max(nodeImpact[i], Math.abs(n.x - n.oldX) / Math.max(0.004, dt));
            n.x = doorMinX;
            if (n.oldX < doorMinX) n.oldX = doorMinX;
          } else if (n.x > doorMaxX) {
            if (iter === 0) nodeImpact[i] = Math.max(nodeImpact[i], Math.abs(n.x - n.oldX) / Math.max(0.004, dt));
            n.x = doorMaxX;
            if (n.oldX > doorMaxX) n.oldX = doorMaxX;
          }
        } else if (n.x < this.worldMinX + 16) {
          if (iter === 0) nodeImpact[i] = Math.max(nodeImpact[i], Math.abs(n.x - n.oldX) / Math.max(0.004, dt));
          n.x = this.worldMinX + 16;
        } else if (n.x > this.worldMaxX - 16) {
          if (iter === 0) nodeImpact[i] = Math.max(nodeImpact[i], Math.abs(n.x - n.oldX) / Math.max(0.004, dt));
          n.x = this.worldMaxX - 16;
        }
      }
    }

    // Keep seated foot-stabbed characters anchored firmly at footSitX so bumps don't slide them away
    if (c.footStabbed && c.footSitX !== undefined && isUpright && c.onGround && c.grabbedPart === null && c.carriedByCharId == null) {
      r.hip.x = c.footSitX;
      r.hip.oldX = c.footSitX;
    }

    // Sync representative x/y and check high-impact shatter or fall damage!
    const bodyImpact = Math.max(
      maxFloorImpactSpeed,
      (r.head.y - r.head.oldY) / Math.max(0.004, dt)
    );
    c.x = (r.torsoTop.x + r.hip.x) * 0.5;
    c.y = (r.torsoTop.y + r.hip.y) * 0.5;
    c.vy = (r.hip.y - r.hip.oldY) / Math.max(0.004, dt);
    if (c.grabbedPart !== null || !isUpright || !c.onGround) {
      c.vx = (r.hip.x - r.hip.oldX) / Math.max(0.004, dt);
    }

    // Long, thin pixelated falling scream when plummeting from high altitude!
    if (
      c.grabbedPart === null &&
      !nowInWater &&
      !c.onGround &&
      c.alive &&
      c.vy > 360 &&
      localFloorY - r.hip.y > 125 &&
      (c.fallScreamCooldown ?? 0) <= 0
    ) {
      c.fallScreamCooldown = 2.4;
      soundEngine.playScream();
      if (!c.speech && c.anesthesiaTimer <= 0) {
        this.say(c, this.tr('AAAAAAAAA!! Düşüyorum!!', 'AAAAAAAAH!! Falling!!'), 'panic', 1.8);
      }
    }

    // Falling Scream on heavy landing
    if (c.grabbedPart === null && !nowInWater && maxFloorImpactSpeed > 420 && (c.spawnImmunityTimer ?? 0) <= 0) {
      if ((c.fallScreamCooldown ?? 0) <= 0) {
        c.fallScreamCooldown = 2.0;
        soundEngine.playScream();
      }
      if (!c.speech && Math.random() < 0.75 && c.alive) {
        this.say(c, this.tr('AAAAA! Düşüyorum!!', 'AAAAH! Falling!!'), 'panic', 1.6);
      }
    }

    // Stairs map tumbling ragdoll, slope rolling physics & step bruising with occasional skin tear
    if (this.mapId === 'stairs' && c.alive && (c.spawnImmunityTimer ?? 0) <= 0) {
      const onStairsSlope = c.x >= 310 && c.x <= 1280;
      if (maxFloorImpactSpeed > 240 || (onStairsSlope && c.collapsed && Math.abs(c.vx) > 25)) {
        if (maxFloorImpactSpeed > 240) {
          c.collapsed = true;
          c.slipTimer = Math.max(c.slipTimer ?? 0, 1.8);
          if (onStairsSlope) {
            this.applyNodeImpulse(r.torsoTop, 5.2, 0.5);
            this.applyNodeImpulse(r.hip, 5.6, 0.8);
            const stepParts: ('head' | 'torso' | 'arm' | 'legL' | 'legR')[] = ['head', 'torso', 'arm', 'legL', 'legR'];
            const hitPart = stepParts[Math.floor(Math.random() * stepParts.length)];
            const hasTear = maxFloorImpactSpeed > 320 || Math.random() < 0.45;
            this.addRealisticBruise(c, hitPart, hasTear, 30);
            if (hasTear && !this.activeMods.has('god_mode')) {
              c.hp = Math.max(1, c.hp - 3);
            }
          }
        }
        if (onStairsSlope && c.collapsed) {
          this.applyNodeImpulse(r.hip, 28 * dt, 0);
          this.applyNodeImpulse(r.torsoTop, 24 * dt, 0);
        }
      }
    }

    // Per-part destruction on very fast impact (>1080) — character only loses the struck part!
    if (!nowInWater && !this.activeMods.has('god_mode') && (c.spawnImmunityTimer ?? 0) <= 0) {
      const partThreshold = 1080;
      const pal = getFruitPalette(this.getVisualFruit(c));
      const bloodPal = FRUIT_BLOOD_COLORS[this.getVisualFruit(c)];
      const spawnPartDebris = (px: number, py: number) => {
        this.spawnFruitBlood(c, px, py, 10, 210, 0.25);
        for (let k = 0; k < 3; k++) {
          this.chunks.push({
            id: this.nextId++,
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * 260,
            vy: -140 - Math.random() * 140,
            w: 10 + Math.random() * 6,
            h: 10 + Math.random() * 6,
            angle: Math.random() * Math.PI * 2,
            angVel: (Math.random() - 0.5) * 14,
            skinColor: k % 2 === 0 ? pal.shade : pal.base,
            innerColor: bloodPal.primary,
            seedColor: pal.speckleLight,
            life: 12,
            maxLife: 12,
          });
        }
      };

      if (nodeImpact[4] > partThreshold && !c.legLDestroyed) {
        c.legLDestroyed = true;
        c.footStabbed = true;
        soundEngine.playShatter();
        spawnPartDebris(r.footL.x, r.footL.y);
        this.applyHeavyDamage(
          c,
          24,
          14,
          this.tr('Sol Bacak Parçalanması', 'Left Leg Destruction'),
          this.tr('Sol Bacak', 'Left Leg'),
          this.tr('Aşırı hızlı çarpma nedeniyle sol bacak patladı', 'Left leg shattered on high-speed impact'),
          true
        );
      }
      if (nodeImpact[5] > partThreshold && !c.legRDestroyed) {
        c.legRDestroyed = true;
        c.footStabbed = true;
        soundEngine.playShatter();
        spawnPartDebris(r.footR.x, r.footR.y);
        this.applyHeavyDamage(
          c,
          24,
          14,
          this.tr('Sağ Bacak Parçalanması', 'Right Leg Destruction'),
          this.tr('Sağ Bacak', 'Right Leg'),
          this.tr('Aşırı hızlı çarpma nedeniyle sağ bacak patladı', 'Right leg shattered on high-speed impact'),
          true
        );
      }
      if (nodeImpact[3] > partThreshold && !c.armDestroyed) {
        c.armDestroyed = true;
        c.weapon = null;
        soundEngine.playShatter();
        spawnPartDebris(r.hand.x, r.hand.y);
        this.applyHeavyDamage(
          c,
          20,
          12,
          this.tr('Kol Parçalanması', 'Arm Destruction'),
          this.tr('Kol', 'Arm'),
          this.tr('Aşırı hızlı çarpma nedeniyle kol patladı', 'Arm shattered on high-speed impact'),
          true
        );
      }
      if (nodeImpact[0] > partThreshold && !c.headDestroyed && !(c.isSwat || c.hasHelmet)) {
        c.headDestroyed = true;
        soundEngine.playShatter();
        spawnPartDebris(r.head.x, r.head.y);
        this.applyHeavyDamage(
          c,
          c.maxHp + 40,
          30,
          this.tr('Kafa Parçalanması', 'Head Destruction'),
          this.tr('Kafa', 'Head'),
          this.tr('Aşırı hızlı kafa çarpması', 'High-speed head shatter')
        );
      }
    }

    // Extreme whole-body high fall (>1650) -> full SHATTER!
    if (
      c.grabbedPart === null &&
      !nowInWater &&
      maxFloorImpactSpeed > 1650 &&
      !this.activeMods.has('god_mode') &&
      (c.spawnImmunityTimer ?? 0) <= 0
    ) {
      this.shatterCharacter(c);
      return;
    }

    // Hard fall (540..1650) -> fruit juice splash + blood loss + fall damage (without instant shatter)!
    if (
      c.grabbedPart === null &&
      !nowInWater &&
      maxFloorImpactSpeed > 540 &&
      bodyImpact > 400 &&
      (c.spawnImmunityTimer ?? 0) <= 0
    ) {
      const dmg = Math.min(72, Math.round((maxFloorImpactSpeed - 500) * 0.075));
      soundEngine.playThud(1.3);
      this.spawnFruitBlood(c, c.x, localFloorY - 10, 14, Math.min(260, maxFloorImpactSpeed * 0.25), 0.35);
      this.triggerNearbyQuietRetreat(c.x, c.y, [c.id]);

      if (c.alive && !this.activeMods.has('god_mode')) {
        this.applyHeavyDamage(
          c,
          dmg,
          14,
          this.tr('Yüksekten Düşme Travması', 'High Fall Impact Trauma'),
          this.tr('Kemikler / Gövde', 'Bones / Torso'),
          this.tr('Sert düşüşe bağlı kırık ve hasar', 'Fracture and blunt impact from fall')
        );
        if (c.alive && !c.inAgony && c.anesthesiaTimer <= 0) {
          c.emotion = 'shocked';
          c.shockedTimer = 2.0;
          this.say(c, this.tr('AHH! Çok sert düştüm!', 'OUCH! Hard landing!'), 'panic', 2.0);
        }
      }
    }
  }

  private isDoorBlockingHospitalPath(ax: number, ay: number, bx: number, by: number): boolean {
    if (this.mapId !== 'hospital') return false;
    if (this.getHospitalFloorNum(ay) !== 3 || this.getHospitalFloorNum(by) !== 3) return false;
    for (const door of this.hospitalDoors) {
      if (door.isOpen || door.openProgress >= 0.45) continue;
      if ((ax < door.x && bx > door.x) || (ax > door.x && bx < door.x)) {
        return true;
      }
    }
    return false;
  }

  private navigateHospitalTo(c: Character, targetX: number, targetY: number, speed: number, dt: number): boolean {
    if (this.mapId !== 'hospital') return false;
    const myFloor = this.getHospitalFloorNum(c.y);
    const targetFloor = this.getHospitalFloorNum(targetY);
    if (myFloor === targetFloor) return false;

    const myFloorY = this.getHospitalFloorY(myFloor);
    const shaftMidX = (this.elevatorMinX + this.elevatorMaxX) * 0.5;
    const cabAtMyFloor = Math.abs(this.elevatorY - myFloorY) <= 18;
    const inShaft = c.x >= this.elevatorMinX + 8 && c.x <= this.elevatorMaxX - 8;

    if (!inShaft) {
      if (cabAtMyFloor) {
        const dx = shaftMidX - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        c.vx += (c.facing * speed - c.vx) * Math.min(1, dt * 10);
        c.walkCycle += dt * 13;
      } else {
        const waitX = c.x < shaftMidX ? this.elevatorMinX - 24 : this.elevatorMaxX + 24;
        const dx = waitX - c.x;
        if (Math.abs(dx) > 14) {
          c.facing = dx >= 0 ? 1 : -1;
          c.vx += (c.facing * Math.min(speed, 195) - c.vx) * Math.min(1, dt * 10);
          c.walkCycle += dt * 12;
        } else {
          c.vx *= 0.65;
          c.facing = shaftMidX >= c.x ? 1 : -1;
        }
      }
    } else {
      const dx = shaftMidX - c.x;
      if (Math.abs(dx) > 10) {
        c.facing = dx >= 0 ? 1 : -1;
        c.vx += (c.facing * 95 - c.vx) * Math.min(1, dt * 8);
      } else {
        c.vx *= 0.55;
        c.facing = targetFloor > myFloor ? 1 : -1;
      }
    }
    return true;
  }

  private getParamedicUrgencySpeed(patient: Character): number {
    // 1. Stabbed OR Fainted from Cardiac Arrest -> Fastest
    const isStabbed =
      patient.stabWoundPart !== 'none' ||
      patient.footStabbed ||
      patient.lungsDamaged ||
      patient.stomachDamaged ||
      patient.damagedParts.some((d) => /bıçak|knife|stab|akciğer|mide|lung|stomach/i.test(d.part + ' ' + d.desc));
    const isCardiacFainted =
      patient.cardiacArrest ||
      (patient.alive && patient.hp / Math.max(1, patient.maxHp) <= 0.16) ||
      /kalp|cardiac/i.test(patient.causeOfDeath);
    if (patient.alive && (isStabbed || isCardiacFainted)) {
      return 295;
    }
    // 2. Deceased -> Fast
    if (!patient.alive) {
      return 225;
    }
    // 3. Poisoned -> Moderately fast
    const isPoisoned =
      patient.toxicBurgerStage !== 'none' ||
      (patient.poisonPillTimer ?? 0) > 0 ||
      patient.toxicColaTimer > 0 ||
      patient.colaSick ||
      patient.suspiciousStage !== 'none' ||
      /zehir|poison|toksik|toxic/i.test(patient.causeOfDeath);
    if (isPoisoned) {
      return 165;
    }
    // 4. Flu -> Normal speed
    if (patient.hasFlu) {
      return 108;
    }
    // 5. Other mild patients -> Gentle slow carry while watching videos
    return 82;
  }

  private stepCharacterAI(c: Character, dt: number) {
    if (c.inToilet) {
      c.vx = 0;
      return;
    }
    if (c.anesthesiaTimer > 0 || !c.alive) {
      c.vx *= 0.7;
      return;
    }

    // 00. FruitBeast (MrBeast!) Trending Event Camera Crew AI
    if (c.isFruitBeast && c.fruitBeastStage && c.fruitBeastStage !== 'done') {
      c.browsingPhone = false;
      c.livestreaming = false;
      const targetX = c.searchTargetX ?? c.x;
      if (c.fruitBeastStage === 'arriving') {
        const dx = targetX - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 24) {
          c.vx += (c.facing * 230 * this.getSpeedMult() - c.vx) * Math.min(1, dt * 10);
          c.walkCycle += dt * 14 * this.getSpeedMult();
        } else {
          c.vx = 0;
          c.fruitBeastStage = 'setting_camera';
          c.fruitBeastTimer = 1.8;
          // Face toward the active livestreamer or event center
          const streamer = this.characters.find((o) => !o.removed && o.alive && o.livestreaming);
          if (streamer) c.facing = streamer.x >= c.x ? 1 : -1;
          this.say(
            c,
            this.tr('📹 Tripod & kamerayı hazırlıyorum! Herkes kadraja!', '📹 Setting up the tripod & camera! Everyone get in frame!'),
            'happy',
            2.6
          );
        }
        return;
      }
      if (c.fruitBeastStage === 'setting_camera') {
        c.vx *= 0.6;
        c.fruitBeastTimer = Math.max(0, (c.fruitBeastTimer ?? 0) - dt);
        if ((c.fruitBeastTimer ?? 0) <= 0) {
          c.cameraRigX = c.x + c.facing * 26;
          c.cameraRigY = this.getFloorYAt(c.x, c.y);
          c.fruitBeastStage = 'filming';
          c.fruitBeastTimer = 11.5;
          this.spawnBurst(c.cameraRigX, c.cameraRigY - 26, '#fef08a', 12, 120);
          this.say(
            c,
            this.tr('🎬 VİDEO BAŞLADI!! 100.000 KİŞİLİK ÇILGIN MEYDAN OLAYI!!', '🎬 RECORDING STARTED!! INSANE 100,000-VIEWER PLAZA VIDEO!!'),
            'live',
            3.4
          );
        }
        return;
      }
      if (c.fruitBeastStage === 'filming') {
        c.vx *= 0.6;
        c.cameraRigX = c.x + c.facing * 26;
        c.cameraRigY = this.getFloorYAt(c.x, c.y);
        c.fruitBeastTimer = Math.max(0, (c.fruitBeastTimer ?? 0) - dt);
        if (Math.random() < dt * 2.5) {
          this.particles.push({
            x: c.cameraRigX + c.facing * 8,
            y: c.cameraRigY - 30,
            vx: c.facing * 25,
            vy: -10,
            size: 5,
            color: '#fef08a',
            life: 0.25,
            maxLife: 0.25,
            gravity: 0,
          });
        }
        if (!c.speech && Math.random() < dt * 0.45) {
          const lines =
            this.lang === 'en'
              ? ["DON'T FORGET TO SUBSCRIBE!! $100,000 CHALLENGE!!", 'THIS IS GOING VIRAL!! KEEP ROLLING!!']
              : ['ABONE OLMAYI UNUTMAYIN!! $100.000 MEYDAN ÖDÜLÜ!!', 'BU VİDEO REKOR KIRACAK!! KAYDA DEVAM!!'];
          this.say(c, lines[Math.floor(Math.random() * lines.length)], 'live', 2.8);
        }
        if ((c.fruitBeastTimer ?? 0) <= 0) {
          c.cameraRigX = null;
          c.cameraRigY = null;
          c.fruitBeastStage = 'done';
          c.isFruitBeast = false;
          this.say(
            c,
            this.tr('HARİKA ÇEKİM OLDU! BİR SONRAKİ VİDEODA GÖRÜŞÜRÜZ!!', 'AWESOME SHOOT! SEE YOU IN THE NEXT VIDEO!!'),
            'happy',
            3.0
          );
        }
        return;
      }
    }

    // Check if character is currently within bush cover
    const nearBush = this.bushes.find((b) => Math.abs(c.x - b.x) < b.w * 0.55 && Math.abs(c.y - b.y) < 60);
    c.isHiding = Boolean(nearBush && ((c.wantedLevel ?? 0) >= 1 || c.isVillain));
    c.hidingBushId = nearBush ? nearBush.id : null;

    // 0. Dance & Gesture Timers + Manual Control Panel Direct Override
    if ((c.danceTimer ?? 0) > 0) {
      c.danceTimer = Math.max(0, (c.danceTimer ?? 0) - dt);
      c.danceNoteTick = (c.danceNoteTick ?? 0) - dt;
      if (c.danceNoteTick <= 0) {
        c.danceNoteTick = 0.44;
        soundEngine.playDanceChime(Math.floor(this.time * 4) + (c.danceType ?? 1));
      }
      if (c.danceTimer <= 0 && c.alive && c.emotion === 'happy') {
        c.facing = Math.random() > 0.5 ? 1 : -1;
      }
    }
    if ((c.gestureTimer ?? 0) > 0) {
      c.gestureTimer = Math.max(0, (c.gestureTimer ?? 0) - dt);
      if (c.gestureTimer <= 0) c.gestureType = 'none';
    }

    if (
      this.controlPanelCharId === c.id &&
      !c.collapsed &&
      !c.inAgony &&
      c.tasedTimer <= 0 &&
      !c.arrested
    ) {
      const moveDir = c.manualMoveDir ?? 0;
      if (moveDir !== 0) {
        c.facing = moveDir;
        c.browsingPhone = false;
        const canSprint = Boolean(c.manualRunning) && !c.footStabbed && (c.exhaustedTimer ?? 0) <= 0 && c.stamina > 0;
        const moveSpd = c.footStabbed
          ? 28
          : canSprint
            ? 275 * this.getSpeedMult()
            : (c.exhaustedTimer ?? 0) > 0
              ? 68 * this.getSpeedMult()
              : 125 * this.getSpeedMult();
        c.vx += (moveDir * moveSpd - c.vx) * Math.min(1, dt * 11);
        c.walkCycle += dt * (canSprint ? 18 : 10.5);
      } else if ((c.danceTimer ?? 0) > 0) {
        c.vx += (Math.sin(this.time * 10 + c.id) * 38 - c.vx) * Math.min(1, dt * 10);
      } else {
        c.vx *= Math.pow(0.015, dt);
      }
      return;
    }

    // 1. Arrested suspect escorted physically by police officer toward police car
    if (c.arrested) {
      const escortOfficer =
        c.escortedByPoliceId != null
          ? this.characters.find(
              (o) => !o.removed && o.alive && o.id === c.escortedByPoliceId && o.policeEscortSuspectId === c.id
            )
          : null;
      if (escortOfficer) {
        // Officer holds suspect and guides them side-by-side to the cruiser
        c.walkCycle += Math.abs(c.vx) > 8 ? dt * 11 : 0;
        return;
      }
      if (c.escortTargetCarId !== null) {
        const car = this.vehicles.find((v) => v.id === c.escortTargetCarId);
        if (car && car.state === 'waiting') {
          const dx = car.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          if (Math.abs(dx) > 48) {
            c.vx += (c.facing * 135 - c.vx) * Math.min(1, dt * 8);
            c.walkCycle += dt * 11;
          } else {
            c.removed = true;
            this.spawnBurst(car.x, car.y - 24, '#60a5fa', 10, 90);
            this.logEvent(this.tr(`${c.name} polis arabasına bindirildi.`, `${c.name} was placed into the police cruiser.`), 'police');
          }
          return;
        }
      }
      c.vx *= 0.8;
      return;
    }

    // 1a-helper. Livestreamer-turned-helper carrying injured victim on back/arms to safety & calling ambulance
    if (c.helperStage && c.helperStage !== 'none') {
      const target =
        c.helpingTargetId != null
          ? this.characters.find((t) => t.id === c.helpingTargetId && t.alive && !t.removed)
          : null;
      if (!target || target.onStretcher) {
        c.helperStage = 'none';
        c.helpingTargetId = null;
        c.browsingPhone = false;
      } else if (c.helperStage === 'approaching') {
        if (target.carriedByCharId != null && target.carriedByCharId !== c.id) {
          c.helperStage = 'none';
          c.helpingTargetId = null;
        } else {
          const dx = target.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          c.browsingPhone = false;
          c.livestreaming = false;
          if (Math.abs(dx) > 34) {
            c.vx += (c.facing * 165 * this.getSpeedMult() - c.vx) * Math.min(1, dt * 10);
            c.walkCycle += dt * 12;
          } else {
            c.helperStage = 'carrying';
            target.carriedByCharId = c.id;
            target.carryStyle = c.helperCarryStyle ?? 'piggyback';
            target.footSitX = undefined;
            target.backingAwayTimer = 0;
            soundEngine.playThud(0.42);
            this.say(
              c,
              target.carryStyle === 'arms'
                ? this.tr('Seni kucağıma aldım, güvenli yere gidiyoruz!', 'Got you in my arms, taking you to safety!')
                : this.tr('Atla sırtıma, seni güvenli yere taşıyorum!', 'Hop on my back, carrying you somewhere safe!'),
              'happy',
              3.0
            );
          }
          return;
        }
      } else if (c.helperStage === 'carrying') {
        if (target.carriedByCharId !== c.id || target.grabbedPart !== null) {
          target.carriedByCharId = null;
          c.helperStage = 'none';
          c.helpingTargetId = null;
        } else {
          const safeX = c.helperSafeX ?? c.x;
          const dx = safeX - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          if (Math.abs(dx) > 22) {
            c.vx += (c.facing * 135 * this.getSpeedMult() - c.vx) * Math.min(1, dt * 9);
            c.walkCycle += dt * 11;
          } else {
            // Arrived at safe place -> gently set victim sitting pinned & call ambulance!
            const sitX = c.x + c.facing * 26;
            const sitFloor = this.getFloorYAt(sitX, c.y);
            target.carriedByCharId = null;
            target.footSitX = sitX;
            const tr = target.ragdoll;
            const place = (n: RagdollNode, nx: number, ny: number) => {
              n.x = nx;
              n.y = ny;
              n.oldX = nx;
              n.oldY = ny;
            };
            place(tr.hip, sitX, sitFloor - 11);
            place(tr.torsoTop, sitX - target.facing * 2, sitFloor - 42);
            place(tr.head, sitX + target.facing, sitFloor - 61);
            place(tr.footL, sitX + target.facing * 20, sitFloor - 5);
            place(tr.footR, sitX + target.facing * 17, sitFloor - 9);
            place(tr.hand, sitX + target.facing * 15, sitFloor - 13);
            target.x = sitX;
            target.y = sitFloor - 26;
            target.vx = 0;
            target.vy = 0;

            c.vx = 0;
            c.helperStage = 'calling_ambulance';
            c.helperTimer = 3.2;
            c.browsingPhone = true;
            c.livestreaming = false;
            c.facing = sitX >= c.x ? 1 : -1;
            if (this.mapId === 'prison') {
              this.say(
                c,
                this.tr('Güvenli yerdeyiz! Gardiyan, yaralı var yardım edin!', 'We are safe here! Guard, injured inmate needs help!'),
                'alert',
                3.2
              );
            } else {
              soundEngine.playPhoneRing();
              this.dispatchAmbulance(target, true);
              this.say(
                c,
                this.tr(
                  'Güvenli yerdeyiz! Alo 112? Hemen ambulans gönderin, ayağı yaralı!',
                  'We are safe here! 911? Send an ambulance right away, injured foot!'
                ),
                'happy',
                3.4
              );
            }
          }
          return;
        }
      } else if (c.helperStage === 'calling_ambulance') {
        c.vx *= 0.8;
        c.browsingPhone = true;
        c.facing = target.x >= c.x ? 1 : -1;
        c.helperTimer = Math.max(0, (c.helperTimer ?? 0) - dt);
        if ((c.helperTimer ?? 0) <= 0) {
          c.helperStage = 'none';
          c.helpingTargetId = null;
          c.browsingPhone = false;
        }
        return;
      }
    }

    // Seated foot-stabbed characters stay pinned sitting on ground waiting for rescue
    if (c.footStabbed) {
      c.vx = 0;
      c.browsingPhone = false;
      c.backingAwayTimer = 0;
      return;
    }

    // Blurry Vision (Conjunctivitis / Burning Eyes): blind to targets, cannot say "..." & flee, walks randomly!
    if (c.hasConjunctivitis || (c.eyeBurnTimer ?? 0) > 0) {
      c.policeTargetId = null;
      c.hostileToId = null;
      c.rescueTargetId = null;
      c.cprTargetId = null;
      c.heimlichTargetId = null;
      c.doctorTargetId = null;
      c.medicTargetId = null;
      c.livestreamTargetId = null;
      c.livestreaming = false;
      c.browsingPhone = false;
      c.backingAwayTimer = 0;
      c.neutralLeaveTimer = 0;
      c.helpingTargetId = null;
      c.helperStage = 'none';
      if (c.isSwat) c.weapon = null;

      if ((c.eyeBurnTimer ?? 0) > 0) {
        c.vx *= Math.pow(0.02, dt);
        return;
      }

      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 1.2 + Math.random() * 2.2;
        const r = Math.random();
        c.aiMoveDir = r < 0.38 ? -1 : r < 0.76 ? 1 : 0;
        if (c.aiMoveDir !== 0) c.facing = c.aiMoveDir;
      }
      if (this.mapId === 'store' && this.isIndoors(c.x, c.y)) {
        if (c.x < this.storeMinX + 60 && c.aiMoveDir === -1) c.aiMoveDir = 1;
        else if (c.x > this.storeMaxX - 36 && c.aiMoveDir === 1) c.aiMoveDir = -1;
      } else if (this.mapId === 'hospital' && this.isIndoors(c.x, c.y)) {
        if (c.x < this.hospitalMinX + 52 && c.aiMoveDir === -1) c.aiMoveDir = 1;
        else if (c.x > this.hospitalMaxX - 52 && c.aiMoveDir === 1) c.aiMoveDir = -1;
      } else if (this.mapId === 'pool') {
        if (c.x < this.poolLeftX && c.x > this.poolLeftX - 42 && c.aiMoveDir === 1) c.aiMoveDir = -1;
        else if (c.x > this.poolRightX && c.x < this.poolRightX + 42 && c.aiMoveDir === -1) c.aiMoveDir = 1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir;
        const sp = 68 * this.getSpeedMult() * (c.hasFlu ? 0.65 : 1);
        c.vx += (c.aiMoveDir * sp - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * 7.2 * this.getSpeedMult();
      } else {
        c.vx *= Math.pow(0.02, dt);
      }
      c.aiChatTimer -= dt;
      if (c.aiChatTimer <= 0 && !c.speech && c.anesthesiaTimer <= 0 && !c.inToilet) {
        c.aiChatTimer = 5.5 + Math.random() * 4.5;
        const blurryLines =
          this.lang === 'en'
            ? ['Everything is so blurry... where am I going?', "Can't see a thing with these red eyes..."]
            : ['Her yer bulanık... önümü göremiyorum...', 'Gözlerim kıpkırmızı, hiçbir hedefi seçemiyorum...'];
        this.say(c, blurryLines[Math.floor(Math.random() * blurryLines.length)], 'alert', 2.4);
      }
      return;
    }

    // 1b. Paramedic Fruit AI: approach -> treat/stabilize OR recover deceased -> carry on stretcher cleanly to ambulance!
    // Speed scales with patient severity: stabbed/cardiac arrest = fastest, deceased = fast, poisoned = moderately fast, flu/mild = normal/slow!
    if (c.kind === 'paramedic') {
      const car =
        c.assignedCarId !== null
          ? this.vehicles.find((v) => v.id === c.assignedCarId && v.state === 'waiting')
          : null;
      const patient =
        c.medicTargetId !== null
          ? this.characters.find((p) => p.id === c.medicTargetId && !p.removed)
          : null;

      if (c.medicStage === 'approaching') {
        if (!patient || patient.onStretcher) {
          c.medicStage = car ? 'returning' : 'none';
          c.medicTargetId = null;
        } else {
          const approachSpeed = Math.max(115, this.getParamedicUrgencySpeed(patient));
          if (this.navigateHospitalTo(c, patient.x, patient.y, approachSpeed, dt)) {
            return;
          }
          const dx = patient.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          if (Math.abs(dx) > 58) {
            c.vx += (c.facing * approachSpeed - c.vx) * Math.min(1, dt * 10);
            c.walkCycle += dt * (approachSpeed * 0.068);
          } else {
            c.vx *= 0.5;
            const partnerTreating = this.characters.some(
              (o) =>
                o.id !== c.id &&
                !o.removed &&
                o.kind === 'paramedic' &&
                o.medicTargetId === patient.id &&
                (o.medicStage === 'treating' || o.medicStage === 'carrying')
            );
            c.medicStage = 'treating';
            c.medicTreatTimer = patient.alive ? 2.2 : 1.4;
            if (!partnerTreating) {
              this.say(
                c,
                patient.alive
                  ? this.tr('Hemen müdahale ediyoruz! Nabız kontrol!', 'Responding right away! Checking vitals!')
                  : this.tr('Vefat etmiş... sedyeyle hastaneye kaldırıyoruz.', 'Deceased... securing onto stretcher for hospital transport.'),
                patient.alive ? 'normal' : 'alert',
                2.6
              );
            }
          }
          return;
        }
      }

      if (c.medicStage === 'treating') {
        if (!patient) {
          c.medicStage = car ? 'returning' : 'none';
          c.medicTargetId = null;
          return;
        }
        if (patient.onStretcher && patient.stretcherCarrierId !== c.id) {
          c.medicStage = car ? 'returning' : 'none';
          c.medicTargetId = null;
          return;
        }
        c.vx *= 0.7;
        c.facing = patient.x >= c.x ? 1 : -1;
        c.medicTreatTimer -= dt;
        if (patient.alive && Math.random() < 0.16) {
          this.particles.push({
            x: patient.x + (Math.random() - 0.5) * 28,
            y: patient.y - 10 + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 24,
            vy: -45,
            size: 4,
            color: Math.random() > 0.4 ? '#4ade80' : '#38bdf8',
            life: 0.6,
            maxLife: 0.6,
            gravity: -15,
          });
        }
        if (c.medicTreatTimer <= 0) {
          // Evaluate carry urgency BEFORE healing resets patient condition flags!
          const carrySpeed = this.getParamedicUrgencySpeed(patient);
          c.medicCarrySpeed = carrySpeed;

          if (patient.alive) {
            patient.toxicBurgerStage = 'none';
            patient.toxicBurgerTimer = 0;
            patient.toxicColaTimer = 0;
            patient.colaSick = false;
            patient.colaCount = 0;
            patient.waterCount = 0;
            patient.suspiciousStage = 'none';
            patient.suspiciousTimer = 0;
            patient.energyDrinkActive = false;
            patient.bleedingTimer = 0;
            patient.hasFlu = false;
            patient.fluTimer = 0;
            patient.fluOnsetTimer = 0;
            patient.hasConjunctivitis = false;
            patient.eyeBurnTimer = 0;
            patient.inAgony = false;
            patient.agonyTimer = 0;
            patient.acidActive = false;
            patient.acidDissolve = 0;
            patient.chokingFoodTimer = 0;
            patient.poisonPillTimer = 0;
            patient.dehydration = 0;
            patient.blood = Math.max(85, patient.blood);
            patient.bloodCounter = 0;
            patient.bloodLevel = 0;
            patient.temperature = 36.8;
            patient.heartRate = 80;
            patient.airway = 100;
            patient.stomachDamaged = false;
            patient.lungsDamaged = false;
            patient.lungSuffocateTimer = 0;
            patient.noPurpleHypoxia = false;
            patient.footStabbed = false;
            patient.footSitX = undefined;
            patient.carriedByCharId = null;
            patient.stabWoundPart = 'none';
            patient.holdingWound = false;
            patient.painTrembleTimer = 0;
            patient.painCryCooldown = 0;
            patient.hp = Math.max(85, patient.hp);
            patient.collapsed = false;
            patient.emotion = 'happy';
            patient.onStretcher = true;
            patient.stretcherCarrierId = c.id;
            patient.escortTargetCarId = c.assignedCarId;
            patient.livestreaming = false;
            patient.isTrendingStream = false;
            patient.livestreamTargetId = null;
            patient.stretcherVideoWatching = true;
            patient.browsingPhone = true;

            soundEngine.playHealWater();
            this.spawnBurst(patient.x, patient.y, '#4ade80', 18, 170);
            this.say(c, this.tr('Kurtarıldı! Sedyeyle hastaneye götürüyoruz!', 'Stabilized! Transporting to hospital!'), 'happy', 3.0);
            if (patient.anesthesiaTimer <= 0) {
              this.say(
                patient,
                carrySpeed <= 115
                  ? this.tr('Sedyede yavaşça giderken video izliyorum 📱▶', 'Watching videos while riding smoothly on the stretcher 📱▶')
                  : this.tr('Kurtuldum! Sedyede video açtım bile 📱▶', 'Saved! Already watching a video on the stretcher 📱▶'),
                'happy',
                3.0
              );
            }
            this.logEvent(
              this.tr(`${c.name}, ${patient.name} adlı meyveyi kurtardı ve hastaneye taşıyor!`, `${c.name} rescued ${patient.name} and is transporting them!`),
              'medical'
            );
            c.medicStage = 'carrying';
          } else {
            // Deceased patient also transported quickly via stretcher to hospital!
            patient.onStretcher = true;
            patient.stretcherCarrierId = c.id;
            patient.escortTargetCarId = c.assignedCarId;
            patient.livestreaming = false;
            patient.isTrendingStream = false;
            patient.livestreamTargetId = null;
            patient.stretcherVideoWatching = false;
            this.say(
              c,
              this.tr('Vefat etmiş, hızlıca hastaneye naklediyoruz!', 'Deceased — transporting quickly to the hospital!'),
              'alert',
              2.8
            );
            this.logEvent(
              this.tr(`Paramedikler ${patient.name} adlı meyveyi sedyeyle hızlıca hastaneye taşıyor.`, `Paramedics are rapidly carrying ${patient.name} on a stretcher to the hospital.`),
              'medical'
            );
            c.medicStage = 'carrying';
          }
        }
        return;
      }

      if (c.medicStage === 'carrying') {
        if (!car || !patient) {
          if (patient) {
            patient.onStretcher = false;
            patient.stretcherCarrierId = null;
            patient.stretcherVideoWatching = false;
          }
          c.medicStage = car ? 'returning' : 'none';
          return;
        }
        const carrySpeed = c.medicCarrySpeed ?? 120;
        if (patient.alive && patient.stretcherVideoWatching && !patient.speech && Math.random() < dt * 0.45) {
          const videoLines =
            this.lang === 'en'
              ? ['Watching a video on the stretcher 📱▶', 'Nice chill stretcher ride while watching videos!']
              : ['Sedyede video izlemek bayağı keyifli 📱▶', 'Ambulansa kadar şu videoyu bitireyim...'];
          this.say(patient, videoLines[Math.floor(Math.random() * videoLines.length)], 'happy', 2.4);
        }
        if (this.navigateHospitalTo(c, car.x, car.y, carrySpeed, dt)) {
          c.onGround = true;
          return;
        }
        const dx = car.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 64) {
          // Ensure smooth unobstructed carrying stride toward ambulance scaled by patient urgency
          c.onGround = true;
          c.vx = c.facing * carrySpeed;
          c.walkCycle += dt * Math.max(5.5, carrySpeed * 0.072);
        } else {
          patient.removed = true;
          patient.onStretcher = false;
          patient.stretcherCarrierId = null;
          patient.stretcherVideoWatching = false;
          c.removed = true;
          this.spawnBurst(car.x, car.y - 24, patient.alive ? '#4ade80' : '#f87171', 12, 100);
          this.logEvent(
            this.tr(`${patient.name} ambulansa alındı ve hastaneye götürülüyor!`, `${patient.name} loaded into ambulance for hospital transport!`),
            'medical'
          );
        }
        return;
      }

      if (car && c.medicStage === 'returning') {
        if (this.navigateHospitalTo(c, car.x, car.y, 200, dt)) {
          c.onGround = true;
          return;
        }
        const dx = car.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 54) {
          c.onGround = true;
          c.vx += (c.facing * 205 - c.vx) * Math.min(1, dt * 10);
          c.walkCycle += dt * 14;
        } else {
          c.removed = true;
        }
        return;
      }

      if (c.assignedCarId !== null && !car) {
        c.removed = true;
        return;
      }

      // Manually spawned Paramedic (no ambulance): patrol & treat nearby injured fruits on site!
      const walkIn = this.characters.find(
        (p) =>
          p.id !== c.id &&
          p.alive &&
          !p.removed &&
          !p.onStretcher &&
          (p.wantedLevel ?? 0) < 3 &&
          !this.isEvilAttacker(p) &&
          Math.abs(p.y - c.y) < 120 &&
          ((p.chokingFoodTimer ?? 0) > 0 || (p.poisonPillTimer ?? 0) > 0 || p.inAgony || p.bleedingTimer > 0 || p.hasFlu || p.hp < p.maxHp - 10)
      );
      if (walkIn) {
        const dx = walkIn.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 52) {
          c.vx += (c.facing * 165 - c.vx) * Math.min(1, dt * 9);
          c.walkCycle += dt * 12;
        } else {
          c.vx *= 0.6;
          walkIn.hp = walkIn.maxHp;
          walkIn.blood = 100;
          walkIn.airway = 100;
          walkIn.chokingFoodTimer = 0;
          walkIn.poisonPillTimer = 0;
          walkIn.dehydration = 0;
          walkIn.bleedingTimer = 0;
          walkIn.inAgony = false;
          walkIn.hasFlu = false;
          walkIn.fluOnsetTimer = 0;
          walkIn.hasConjunctivitis = false;
          walkIn.eyeBurnTimer = 0;
          walkIn.collapsed = false;
          walkIn.stomachDamaged = false;
          walkIn.lungsDamaged = false;
          walkIn.lungSuffocateTimer = 0;
          walkIn.noPurpleHypoxia = false;
          walkIn.footStabbed = false;
          walkIn.footSitX = undefined;
          walkIn.carriedByCharId = null;
          walkIn.stabWoundPart = 'none';
          walkIn.holdingWound = false;
          walkIn.painTrembleTimer = 0;
          walkIn.painCryCooldown = 0;
          walkIn.bloodCounter = 0;
          soundEngine.playHealWater();
          this.spawnBurst(walkIn.x, walkIn.y - 10, '#4ade80', 14, 120);
          this.say(c, this.tr('İlk yardım müdahalesi tamamlandı!', 'First aid complete!'), 'happy', 2.6);
        }
        return;
      }
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 2.0 + Math.random() * 2.5;
        c.aiMoveDir = Math.random() < 0.45 ? 0 : Math.random() > 0.5 ? 1 : -1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 78 - c.vx) * Math.min(1, dt * 6);
        c.walkCycle += dt * 8;
      } else {
        c.vx *= 0.85;
      }
      return;
    }

    // 1b-2. Hospital Doctor AI: staged examination with held bandage/syringe, patient conversation & hospital rounds
    if (c.kind === 'doctor') {
      if (c.doctorStage === 'treating' && c.doctorTargetId != null) {
        const patient = this.characters.find((p) => p.id === c.doctorTargetId && p.alive && !p.removed);
        if (!patient) {
          c.doctorStage = 'idle';
          c.doctorTargetId = null;
          c.doctorTool = null;
          return;
        }
        c.vx *= 0.65;
        c.facing = patient.x >= c.x ? 1 : -1;
        c.doctorTreatTimer = Math.max(0, (c.doctorTreatTimer ?? 0) - dt);
        if (Math.random() < 0.22) {
          this.particles.push({
            x: patient.x + (Math.random() - 0.5) * 26,
            y: patient.y - 12 + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 22,
            vy: -42,
            size: 3.5,
            color: c.doctorTool === 'syringe' ? '#38bdf8' : '#4ade80',
            life: 0.55,
            maxLife: 0.55,
            gravity: -12,
          });
        }
        if ((c.doctorTreatTimer ?? 0) <= 0) {
          patient.hp = patient.maxHp;
          patient.blood = 100;
          patient.airway = 100;
          patient.chokingFoodTimer = 0;
          patient.poisonPillTimer = 0;
          patient.dehydration = 0;
          patient.bleedingTimer = 0;
          patient.inAgony = false;
          patient.agonyTimer = 0;
          patient.acidActive = false;
          patient.acidDissolve = 0;
          patient.hasFlu = false;
          patient.fluOnsetTimer = 0;
          patient.hasConjunctivitis = false;
          patient.eyeBurnTimer = 0;
          patient.stomachDamaged = false;
          patient.lungsDamaged = false;
          patient.lungSuffocateTimer = 0;
          patient.noPurpleHypoxia = false;
          patient.footStabbed = false;
          patient.footSitX = undefined;
          patient.carriedByCharId = null;
          patient.stabWoundPart = 'none';
          patient.holdingWound = false;
          patient.painTrembleTimer = 0;
          patient.painCryCooldown = 0;
          patient.bloodCounter = 0;
          patient.toxicBurgerStage = 'none';
          patient.toxicBurgerTimer = 0;
          patient.toxicColaTimer = 0;
          patient.damagedParts = [];
          patient.collapsed = false;
          if (patient.anesthesiaTimer <= 0) {
            patient.emotion = 'happy';
            this.say(
              patient,
              c.doctorTool === 'syringe'
                ? this.tr('Doktor bey iğne çok iyi geldi, turp gibiyim!', 'Doctor that injection worked wonders, I feel great!')
                : this.tr('Pansuman harika oldu doktor, sağ olun!', 'Thank you for the bandage doctor, feels much better!'),
              'happy',
              3.0
            );
          }
          soundEngine.playHealWater();
          this.spawnBurst(patient.x, patient.y - 10, '#4ade80', 16, 130);
          this.say(
            c,
            this.tr('Tedavi tamamlandı! Geçmiş olsun, bolca dinlenin.', 'Treatment complete! Get well soon and rest up.'),
            'happy',
            3.0
          );
          this.logEvent(
            this.tr(
              `${c.name}, ${patient.name} adlı hastaya ${c.doctorTool === 'syringe' ? 'şırınga' : 'pansuman'} ile müdahale edip iyileştirdi!`,
              `${c.name} treated ${patient.name} with a ${c.doctorTool === 'syringe' ? 'syringe' : 'bandage'}!`
            ),
            'medical'
          );
          c.doctorStage = 'idle';
          c.doctorTargetId = null;
          c.doctorTool = null;
          c.doctorTreatCooldown = 4.2;
        }
        return;
      }

      if (c.doctorStage === 'approaching' && c.doctorTargetId != null) {
        const patient = this.characters.find((p) => p.id === c.doctorTargetId && p.alive && !p.removed);
        if (!patient || Math.abs(patient.y - c.y) > 135) {
          c.doctorStage = 'idle';
          c.doctorTargetId = null;
          c.doctorTool = null;
        } else {
          const dx = patient.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          if (Math.abs(dx) > 52) {
            c.vx += (c.facing * 150 - c.vx) * Math.min(1, dt * 8);
            c.walkCycle += dt * 11;
            return;
          }
          // Arrived at bedside -> begin staged medical treatment with tool & patient conversation!
          c.vx *= 0.5;
          c.doctorStage = 'treating';
          c.doctorTreatTimer = 1.9;
          this.say(
            c,
            c.doctorTool === 'syringe'
              ? this.tr('Hemen şırıngayı hazırladım, şimdi iğne yapıyorum!', 'Got the syringe ready, administering treatment now!')
              : this.tr('Yaranızı temizleyip pansuman sarıyorum, kıpırdamayın!', 'Cleaning and bandaging your wound now, hold steady!'),
            'normal',
            2.6
          );
          if (patient.anesthesiaTimer <= 0 && !patient.speech) {
            setTimeout(() => {
              if (patient.alive && !patient.removed && patient.anesthesiaTimer <= 0) {
                this.say(
                  patient,
                  this.tr('Tamam doktor bey, size güveniyorum...', 'Okay doctor, I am in your hands...'),
                  'alert',
                  2.2
                );
              }
            }, 520);
          }
          return;
        }
      }

      if ((c.doctorTreatCooldown ?? 0) <= 0) {
        const patient = this.characters.find(
          (p) =>
            p.id !== c.id &&
            p.alive &&
            !p.removed &&
            (p.wantedLevel ?? 0) < 3 &&
            Math.abs(p.y - c.y) < 120 &&
            ((p.chokingFoodTimer ?? 0) > 0 ||
              (p.poisonPillTimer ?? 0) > 0 ||
              p.inAgony ||
              p.bleedingTimer > 0 ||
              p.acidActive ||
              p.hasFlu ||
              p.hasConjunctivitis ||
              (p.eyeBurnTimer ?? 0) > 0 ||
              p.toxicBurgerStage !== 'none' ||
              p.hp < p.maxHp - 8 ||
              p.damagedParts.length > 0)
        );
        if (patient) {
          const needsSyringe =
            (patient.chokingFoodTimer ?? 0) > 0 ||
            (patient.poisonPillTimer ?? 0) > 0 ||
            patient.acidActive ||
            patient.hasFlu ||
            patient.hasConjunctivitis ||
            (patient.eyeBurnTimer ?? 0) > 0 ||
            patient.toxicBurgerStage !== 'none' ||
            patient.toxicColaTimer > 0 ||
            patient.inAgony;
          c.doctorStage = 'approaching';
          c.doctorTargetId = patient.id;
          c.doctorTool = needsSyringe ? 'syringe' : 'bandage';
          return;
        }
      }

      // Calm doctor rounds patrol + friendly medical checkup chats with nearby patients/visitors!
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 2.0 + Math.random() * 2.5;
        c.aiMoveDir = Math.random() < 0.45 ? 0 : Math.random() > 0.5 ? 1 : -1;
      }
      if (this.mapId === 'hospital') {
        if (c.x < this.hospitalMinX + 75) c.aiMoveDir = 1;
        if (c.x > this.hospitalMaxX - 75) c.aiMoveDir = -1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 72 - c.vx) * Math.min(1, dt * 6);
        c.walkCycle += dt * 7;
      } else {
        c.vx *= 0.85;
      }
      c.aiChatTimer -= dt;
      if (c.aiChatTimer <= 0 && !c.speech) {
        c.aiChatTimer = 6.5 + Math.random() * 5.0;
        const nearbyPatient = this.characters.find(
          (o) =>
            o.id !== c.id &&
            o.alive &&
            !o.removed &&
            o.anesthesiaTimer <= 0 &&
            o.kind !== 'doctor' &&
            o.kind !== 'police' &&
            Math.abs(o.y - c.y) < 110 &&
            Math.abs(o.x - c.x) < 180
        );
        if (nearbyPatient) {
          c.facing = nearbyPatient.x >= c.x ? 1 : -1;
          const chatPool = DOCTOR_ROUND_CHAT_LINES[this.lang];
          const exchange = chatPool[Math.floor(Math.random() * chatPool.length)];
          this.say(c, exchange.doc, 'normal', 3.0);
          if (!nearbyPatient.speech && nearbyPatient.anesthesiaTimer <= 0) {
            nearbyPatient.facing = c.x >= nearbyPatient.x ? 1 : -1;
            setTimeout(() => {
              if (nearbyPatient.alive && !nearbyPatient.removed && nearbyPatient.anesthesiaTimer <= 0) {
                this.say(nearbyPatient, exchange.reply, 'happy', 2.8);
              }
            }, 850);
          }
        } else {
          const lines =
            this.lang === 'en'
              ? ['Doing hospital rounds, vitals looking steady.', 'Any patients needing a bandage or checkup?']
              : ['Hastane vizitesindeyim, değerler normal.', 'Pansuman veya muayene isteyen hastamız var mı?'];
          this.say(c, lines[Math.floor(Math.random() * lines.length)], 'normal', 2.8);
        }
      }
      return;
    }

    // 1c. Agony Crawling AI: wounded fruits crawl slowly toward nearby helper or pool edge
    if (c.inAgony) {
      c.browsingPhone = false;
      c.livestreaming = false;
      if (c.inWater && this.mapId === 'pool') {
        const midPool = (this.poolLeftX + this.poolRightX) * 0.5;
        const exitX = c.x < midPool ? this.poolLeftX + 12 : this.poolRightX - 12;
        const dx = exitX - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        c.vx += (c.facing * 52 - c.vx) * Math.min(1, dt * 6);
        c.walkCycle += dt * 5;
        return;
      }
      let helper: Character | null = null;
      let bestDist = Infinity;
      for (const o of this.characters) {
        if (o.id === c.id || !o.alive || o.removed || o.inAgony || o.collapsed || o.anesthesiaTimer > 0) continue;
        const d = Math.abs(o.x - c.x);
        if (d < bestDist) {
          bestDist = d;
          helper = o;
        }
      }
      if (helper && bestDist > 42) {
        c.facing = helper.x >= c.x ? 1 : -1;
        c.vx += (c.facing * 36 - c.vx) * Math.min(1, dt * 6);
        c.walkCycle += dt * 4.5;
      } else {
        c.vx *= 0.8;
      }
      return;
    }

    // 2. Fruit Police & SWAT AI
    if (c.kind === 'police') {
      if (c.isSwat) {
        c.browsingPhone = false;
        if (c.policeTargetId === null) {
          const threat = this.characters.find(
            (s) =>
              s.alive &&
              !s.removed &&
              !s.isHiding &&
              !s.wantedMasked &&
              !s.isSwat &&
              s.kind !== 'police' &&
              s.kind !== 'guard' &&
              s.kind !== 'cadet' &&
              s.kind !== 'warden' &&
              s.kind !== 'paramedic' &&
              s.kind !== 'doctor' &&
              Math.abs(s.x - c.x) <= 520 &&
              ((s.wantedLevel ?? 0) >= 1 || s.hostileToId !== null || s.rampageTimer === -1)
          );
          if (threat) c.policeTargetId = threat.id;
        }
        if (c.policeTargetId !== null) {
          const suspect = this.characters.find((s) => s.id === c.policeTargetId && !s.removed);
          if (!suspect || !suspect.alive || suspect.isHiding || suspect.wantedMasked || Math.abs(suspect.x - c.x) > 650) {
            c.policeTargetId = null;
            c.weapon = null;
            c.emotion = 'neutral';
          } else {
            // Target spotted! Equip rifle ONLY while target is visible/engaged
            if (!c.weapon) c.weapon = 'rifle_ak';
            c.emotion = 'angry';
            if (this.navigateHospitalTo(c, suspect.x, suspect.y, 235, dt)) {
              return;
            }
            const dx = suspect.x - c.x;
            c.facing = dx >= 0 ? 1 : -1;
            const doorBlocked = this.isDoorBlockingHospitalPath(c.x, c.y, suspect.x, suspect.y);
            if (Math.abs(dx) > 210 || doorBlocked) {
              c.vx += (c.facing * 245 - c.vx) * Math.min(1, dt * 10);
              c.walkCycle += dt * 16;
            } else {
              c.vx *= 0.82;
            }
            if (Math.abs(dx) <= 320 && !doorBlocked && c.weaponCooldown <= 0) {
              this.fireWeapon(c, suspect.x, suspect.y - 8, suspect.id);
            }
            c.aiChatTimer -= dt;
            if (c.aiChatTimer <= 0 && !c.speech && c.anesthesiaTimer <= 0) {
              c.aiChatTimer = 3.2 + Math.random() * 2.5;
              const combatPool = SWAT_COMBAT_LINES[this.lang];
              this.say(c, combatPool[Math.floor(Math.random() * combatPool.length)], 'police', 2.6);
            }
            return;
          }
        }
        // Unarmed SWAT patrol when no target is spotted: holster weapon & speak calmly
        if (c.weapon !== null) c.weapon = null;
        c.emotion = 'neutral';
        c.aiWalkTimer -= dt;
        if (c.aiWalkTimer <= 0) {
          c.aiWalkTimer = 1.8 + Math.random() * 2.2;
          c.aiMoveDir = Math.random() < 0.35 ? 0 : Math.random() > 0.5 ? 1 : -1;
          if (c.aiMoveDir !== 0) c.facing = c.aiMoveDir as 1 | -1;
        }
        if (c.aiMoveDir !== 0) {
          c.facing = c.aiMoveDir as 1 | -1;
          c.vx += (c.aiMoveDir * 120 - c.vx) * Math.min(1, dt * 8);
          c.walkCycle += dt * 11;
        } else {
          c.vx *= 0.82;
        }
        c.aiChatTimer -= dt;
        if (c.aiChatTimer <= 0 && !c.speech && c.anesthesiaTimer <= 0) {
          c.aiChatTimer = 4.5 + Math.random() * 4.5;
          const swatPool = SWAT_PATROL_LINES[this.lang];
          this.say(c, swatPool[Math.floor(Math.random() * swatPool.length)], 'police', 2.8);
        }

        // SWAT questioning civilians about suspects (never asking the same person twice)
        if (!c.speech && Math.random() < dt * 0.7) {
          const civilian = this.characters.find(
            (o) =>
              o.id !== c.id &&
              o.alive &&
              !o.removed &&
              !o.isSwat &&
              o.kind !== 'police' &&
              o.kind !== 'doctor' &&
              o.kind !== 'paramedic' &&
              Math.hypot(o.x - c.x, o.y - c.y) < 180
          );
          if (civilian) {
            if (!c.askedCharIds) c.askedCharIds = [];
            if (!c.askedCharIds.includes(civilian.id)) {
              c.askedCharIds.push(civilian.id);
              c.facing = civilian.x >= c.x ? 1 : -1;
              const qLine = this.lang === 'en' ? 'Did you see Coco?' : 'Kokoyu gördün mü?';
              this.say(c, qLine, 'police', 2.8);
              setTimeout(() => {
                if (civilian.alive && !civilian.removed && !civilian.speech) {
                  const deadSuspect = this.characters.find((s) => !s.alive && Math.hypot(s.x - civilian.x) < 300);
                  const hidingSuspect = this.characters.find((s) => s.alive && s.isHiding && Math.hypot(s.x - civilian.x) < 400);
                  if (deadSuspect) {
                    this.say(civilian, this.tr('Öldü!', 'Dead!'), 'happy', 2.4);
                  } else if (hidingSuspect && hidingSuspect.hidingBushId != null) {
                    const bush = this.bushes.find((b) => b.id === hidingSuspect.hidingBushId);
                    if (bush) {
                      this.say(civilian, this.tr('Şu çalılıkta saklanıyor!', 'Hiding in that bush!'), 'happy', 2.8);
                      hidingSuspect.isHiding = false;
                      c.policeTargetId = hidingSuspect.id;
                    }
                  } else {
                    this.say(civilian, this.tr('Görmedim!', 'Did not see!'), 'happy', 2.4);
                  }
                }
              }, 750);
            }
          }
        }

        return;
      }

      // 2a. Active Physical Escort: officer holds suspect & walks them all the way to the cruiser
      if (c.policeEscortSuspectId != null) {
        const suspect = this.characters.find((s) => s.id === c.policeEscortSuspectId && !s.removed);
        const car =
          c.assignedCarId !== null
            ? this.vehicles.find((v) => v.id === c.assignedCarId && v.state === 'waiting')
            : null;
        if (!suspect || !car) {
          c.policeEscortSuspectId = null;
        } else {
          const distToSuspect = suspect.x - c.x;
          if (Math.abs(suspect.y - c.y) > 95 || Math.abs(distToSuspect) > 52) {
            if (this.navigateHospitalTo(c, suspect.x, suspect.y, 185, dt)) {
              return;
            }
            c.facing = distToSuspect >= 0 ? 1 : -1;
            c.vx += (c.facing * 185 - c.vx) * Math.min(1, dt * 10);
            c.walkCycle += dt * 13;
            return;
          }
          if (this.navigateHospitalTo(c, car.x, car.y, 140, dt)) {
            const escortDir = c.facing;
            suspect.facing = escortDir;
            suspect.vx = c.vx;
            const desiredSuspectX = c.x + escortDir * 22;
            const pullDx = desiredSuspectX - suspect.x;
            for (const n of [
              suspect.ragdoll.head,
              suspect.ragdoll.torsoTop,
              suspect.ragdoll.hip,
              suspect.ragdoll.hand,
              suspect.ragdoll.footL,
              suspect.ragdoll.footR,
            ]) {
              n.x += pullDx * Math.min(1, dt * 9);
              n.oldX += pullDx * Math.min(1, dt * 8);
            }
            return;
          }
          const dxCar = car.x - c.x;
          const dirToCar: 1 | -1 = dxCar >= 0 ? 1 : -1;
          c.facing = dirToCar;
          if (Math.abs(dxCar) > 64) {
            const escortSpeed = 135;
            c.vx = dirToCar * escortSpeed;
            c.walkCycle += dt * 11;
            // Lead suspect smoothly right beside/ahead of officer's outstretched grip!
            suspect.facing = dirToCar;
            suspect.vx = dirToCar * escortSpeed;
            const desiredSuspectX = c.x + dirToCar * 28;
            const pullDx = desiredSuspectX - suspect.x;
            for (const n of [
              suspect.ragdoll.head,
              suspect.ragdoll.torsoTop,
              suspect.ragdoll.hip,
              suspect.ragdoll.hand,
              suspect.ragdoll.footL,
              suspect.ragdoll.footR,
            ]) {
              n.x += pullDx * Math.min(1, dt * 9);
              n.oldX += pullDx * Math.min(1, dt * 8);
            }
            c.aiChatTimer -= dt;
            if (c.aiChatTimer <= 0 && !c.speech) {
              c.aiChatTimer = 3.2;
              this.say(
                c,
                this.tr('Yürü arabaya! Ben buranın polisiyim, kaçamazsın!', 'Keep moving to the cruiser! I am the law here!'),
                'police',
                2.5
              );
            }
          } else {
            // Both officer and suspect reach the cruiser and disappear inside together!
            suspect.removed = true;
            c.removed = true;
            c.policeEscortSuspectId = null;
            this.spawnBurst(car.x, car.y - 24, '#60a5fa', 14, 110);
            this.logEvent(
              this.tr(`${c.name}, ${suspect.name} adlı suçluyu polis arabasına bindirdi!`, `${c.name} escorted ${suspect.name} into the police cruiser!`),
              'police'
            );
          }
          return;
        }
      }

      if (c.policeTargetId === null) {
        const suspect = this.characters.find(
          (s) =>
            s.alive &&
            !s.arrested &&
            !s.removed &&
            !s.wantedMasked &&
            ((s.wantedLevel ?? 0) >= 1 || s.hostileToId !== null || s.rampageTimer === -1) &&
            s.kind !== 'police' &&
            s.kind !== 'paramedic' &&
            s.kind !== 'doctor'
        );
        if (suspect) c.policeTargetId = suspect.id;
      }

      if (c.policeTargetId !== null) {
        const suspect = this.characters.find((s) => s.id === c.policeTargetId && !s.removed);
        if (!suspect || !suspect.alive || suspect.wantedMasked) {
          c.policeTargetId = null;
          c.emotion = 'angry';
        } else if (suspect.arrested) {
          // Partner officer walks behind escort until reaching cruiser
          c.policeTargetId = null;
        } else {
          if (this.navigateHospitalTo(c, suspect.x, suspect.y, 230, dt)) {
            c.emotion = 'angry';
            return;
          }
          const dx = suspect.x - c.x;
          const doorBlocked = this.isDoorBlockingHospitalPath(c.x, c.y, suspect.x, suspect.y);
          c.facing = dx >= 0 ? 1 : -1;
          c.emotion = 'angry';
          const wanted = suspect.wantedLevel ?? 0;

          // 2+ Stars: police stop relying only on taser and open lethal/leg live gunfire (unless forced to tase unmasked fleeing suspect)
          if (wanted >= 2 && (suspect.forceTaserTimer ?? 0) <= 0) {
            c.aimingTaser = false;
            if (Math.abs(dx) > 210 || doorBlocked) {
              c.vx += (c.facing * 235 - c.vx) * Math.min(1, dt * 10);
              c.walkCycle += dt * 15;
            } else {
              c.vx *= 0.8;
            }
            if (Math.abs(dx) <= 320 && !doorBlocked && c.weaponCooldown <= 0) {
              if (!c.weapon) c.weapon = 'pistol_9mm';
              // 2 stars aims for legs; 3+ stars shoots center mass (target-only bullet collision!)
              const aimY = wanted === 2 ? suspect.ragdoll.footL.y - 10 : suspect.y - 10;
              this.fireWeapon(c, suspect.x, aimY, suspect.id);
            }
            c.aiChatTimer -= dt;
            if (c.aiChatTimer <= 0 && !c.speech) {
              c.aiChatTimer = 3.2;
              this.say(
                c,
                wanted >= 4
                  ? this.tr('4. YILDIZ! TÜM GÜÇLE ATEŞ!!', '4 STARS! ALL UNITS OPEN FIRE!!')
                  : wanted === 2
                    ? this.tr('DURMADIN! BACAĞINA ATEŞ EDİYORUM!!', 'YOU RESISTED! AIMING FOR THE LEGS!!')
                    : this.tr('3. YILDIZ! ATEŞ SERBEST!', '3 STARS! WEAPONS FREE!'),
                'police',
                2.5
              );
            }
            return;
          }

          c.aimingTaser = true;

          // 1 Star suspect: demand surrender once, stay 1 star unless suspect shoots police!
          if (wanted === 1 && !suspect.surrendered && (suspect.surrenderTimer ?? 0) !== -99 && (suspect.forceTaserTimer ?? 0) <= 0) {
            if (Math.abs(dx) > 195 || doorBlocked) {
              c.vx += (c.facing * 230 - c.vx) * Math.min(1, dt * 10);
              c.walkCycle += dt * 15;
              return;
            }
            c.vx *= 0.72;
            if ((suspect.surrenderTimer ?? 0) <= 0) {
              suspect.surrenderTimer = 0.65;
              this.say(c, this.tr('POLİS! SİLAHINI AT VE YERE YAT!', 'POLICE! DROP IT AND GET ON THE GROUND!'), 'police', 2.4);
              return;
            }
            suspect.surrenderTimer = (suspect.surrenderTimer ?? 0) - dt;
            if ((suspect.surrenderTimer ?? 0) <= 0) {
              const hasRanged =
                suspect.weapon === 'pistol_9mm' ||
                suspect.weapon === 'revolver' ||
                suspect.weapon === 'rifle_ak' ||
                suspect.weapon === 'shotgun' ||
                suspect.weapon === 'rpg' ||
                suspect.weapon === 'molotov';
              if (!hasRanged && Math.random() < 0.35) {
                suspect.surrendered = true;
                suspect.weapon = null;
                suspect.hostileToId = null;
                suspect.collapsed = true;
                suspect.emotion = 'shocked';
                this.say(suspect, this.tr('Tamam tamam! Yere yatıyorum, ateş etmeyin!', 'Okay okay! Getting down, do not shoot!'), 'panic', 2.5);
                return;
              } else {
                // Refused surrender: stay 1 star (escalates to 2 ONLY if suspect shoots police!) and deploy taser!
                suspect.surrenderTimer = -99;
                suspect.hostileToId = c.id;
                this.say(suspect, this.tr('TESLİM OLMAM!!', 'NEVER SURRENDERING!!'), 'panic', 2.4);
              }
            } else {
              return;
            }
          }

          const sameFloor = Math.abs(suspect.y - c.y) < 110;
          const shooterHasActiveDart = this.taserDarts.some((d) => d.shooterId === c.id && d.life > 0);
          if (c.taserFired && !shooterHasActiveDart && suspect.tasedTimer <= 0 && c.taserBeamTimer <= 0) {
            c.taserFired = false;
          }
          if (
            !c.taserFired &&
            !suspect.surrendered &&
            (wanted <= 1 || (suspect.forceTaserTimer ?? 0) > 0) &&
            sameFloor &&
            !doorBlocked &&
            Math.abs(dx) <= 270
          ) {
            c.taserFired = true;
            c.taserBeamTimer = 3.2;
            c.taserTargetId = null;
            const startX = c.ragdoll.hand.x + c.facing * 14;
            const startY = c.ragdoll.hand.y - 4;
            const tx = suspect.ragdoll.torsoTop.x;
            const ty = (suspect.ragdoll.torsoTop.y + suspect.ragdoll.hip.y) * 0.5;
            const distT = Math.hypot(tx - startX, ty - startY) || 1;
            const taserSpd = 640;
            this.taserDarts.push({
              id: this.nextId++,
              shooterId: c.id,
              targetId: suspect.id,
              x: startX,
              y: startY,
              prevX: startX,
              prevY: startY,
              vx: ((tx - startX) / distT) * taserSpd,
              vy: ((ty - startY) / distT) * taserSpd,
              attached: false,
              shockTimer: 0,
              life: 1.4,
            });
            this.say(c, this.tr('ÇABUK YERE YAT! Tazer atışı!', 'GET ON THE GROUND NOW! Taser deployed!'), 'police', 2.4);
          }

          const activeDart = this.taserDarts.some((d) => d.targetId === suspect.id && d.life > 0.35);
          const shockActive = suspect.tasedTimer > 0.35 || activeDart;

          if (Math.abs(dx) > 54 || doorBlocked) {
            c.vx += (c.facing * 235 - c.vx) * Math.min(1, dt * 10);
            c.walkCycle += dt * 15;
          } else if (shockActive) {
            // Wait nearby while 3-second taser shock & writhing finishes!
            c.vx *= 0.65;
          } else {
            suspect.arrested = true;
            suspect.handcuffed = true;
            suspect.tasedTimer = 0;
            suspect.collapsed = false;
            suspect.inAgony = false;
            suspect.weapon = null;
            suspect.hostileToId = null;
            suspect.emotion = 'shocked';
            suspect.escortTargetCarId = c.assignedCarId;
            suspect.escortedByPoliceId = c.id;
            c.policeEscortSuspectId = suspect.id;
            this.say(c, this.tr('ELLER HAVAYA! Kelepçelendin, yürü arabaya!', 'HANDS UP! You are under arrest, walk to the car!'), 'police', 3.2);
            this.say(suspect, this.tr('Olamaz! Kelepçelendim!', 'Oh no! Handcuffed!'), 'panic', 3.0);
            this.logEvent(
              this.tr(`${c.name}, ${suspect.name} adlı suçluyu tutup polis arabasına götürüyor!`, `${c.name} arrested ${suspect.name} and is escorting them to the car!`),
              'police'
            );
            c.policeTargetId = null;
          }
          return;
        }
      }

      if (c.assignedCarId !== null) {
        const car = this.vehicles.find((v) => v.id === c.assignedCarId && v.state === 'waiting');
        if (car) {
          if (this.navigateHospitalTo(c, car.x, car.y, 180, dt)) {
            return;
          }
          const activeEscort = this.characters.find(
            (s) => !s.removed && s.escortTargetCarId === car.id && s.escortedByPoliceId != null
          );
          if (activeEscort && Math.abs(car.x - c.x) <= 68) {
            // Wait outside briefly until escorting officer & prisoner reach car, or stay slightly behind
            c.vx *= 0.7;
            c.facing = activeEscort.x >= c.x ? 1 : -1;
            return;
          }
          const dx = car.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          if (Math.abs(dx) > 54) {
            c.vx += (c.facing * 180 - c.vx) * Math.min(1, dt * 10);
            c.walkCycle += dt * 13;
          } else if (!this.characters.some((s) => !s.removed && s.escortTargetCarId === car.id)) {
            c.removed = true;
          } else {
            c.vx *= 0.8;
          }
          return;
        }
      }

      // 2b. Police Heimlich Maneuver Rescue: rush behind choking victims and try to dislodge food!
      if (c.heimlichTargetId != null) {
        const victim = this.characters.find((v) => v.id === c.heimlichTargetId && !v.removed);
        if (!victim || !victim.alive || (victim.chokingFoodTimer ?? 0) <= 0 || Math.abs(victim.y - c.y) > 130) {
          c.heimlichTargetId = null;
          c.heimlichTimer = 0;
        } else {
          const behindX = victim.x - victim.facing * 26;
          const dx = behindX - c.x;
          if (Math.abs(dx) > 16) {
            c.facing = dx >= 0 ? 1 : -1;
            c.vx += (c.facing * 235 - c.vx) * Math.min(1, dt * 10);
            c.walkCycle += dt * 15;
            return;
          }
          c.vx *= 0.5;
          c.facing = victim.facing;
          const prevH = c.heimlichTimer ?? 0;
          const nextH = prevH + dt;
          c.heimlichTimer = nextH;

          if (prevH === 0) {
            this.say(
              c,
              this.tr('HEMLİK MANEVRASI YAPIYORUM! DAYAN!', 'HEIMLICH MANEUVER! HANG IN THERE!'),
              'police',
              2.5
            );
            this.logEvent(
              this.tr(
                `${c.name}, boğazına yemek takılan ${victim.name} için Hemlik manevrasına başladı!`,
                `${c.name} started the Heimlich maneuver on choking ${victim.name}!`
              ),
              'police'
            );
          }

          if (Math.floor(nextH * 2.8) !== Math.floor(prevH * 2.8)) {
            soundEngine.playThud(0.55);
            this.applyNodeImpulse(victim.ragdoll.torsoTop, victim.facing * 2.5, -4.5);
            this.spawnBurst(
              victim.ragdoll.head.x + victim.facing * 12,
              victim.ragdoll.head.y + 4,
              '#e2e8f0',
              4,
              95
            );
          }

          if (nextH >= 1.25) {
            // ~68% rescue success ("bazen kurtulsun meyve")
            if (Math.random() < 0.68) {
              victim.chokingFoodTimer = 0;
              victim.airway = 100;
              victim.emotion = 'happy';
              soundEngine.playHealWater();
              this.spawnBurst(
                victim.ragdoll.head.x + victim.facing * 16,
                victim.ragdoll.head.y + 2,
                '#f59e0b',
                12,
                180
              );
              if (victim.anesthesiaTimer <= 0) {
                this.say(
                  victim,
                  this.tr('ÖHÖ! Yemek çıktı, nefes alıyorum! Sağ ol polis!', 'ACK! It popped out, I can breathe! Thanks officer!'),
                  'happy',
                  3.2
                );
              }
              this.say(
                c,
                this.tr('Nefes yolu açıldı! Ben buradayım, sorun yok!', 'Airway cleared! You are safe now!'),
                'police',
                2.8
              );
              this.logEvent(
                this.tr(
                  `${c.name}, Hemlik manevrası ile ${victim.name} adlı meyveyi kurtardı!`,
                  `${c.name} saved ${victim.name} with the Heimlich maneuver!`
                ),
                'good'
              );
              c.heimlichCooldown = 2.0;
            } else {
              this.say(
                c,
                this.tr('Olmuyor! Çok derine kaçmış, ambulans lazım!', 'Not working! It is stuck too deep, need medics!'),
                'police',
                2.8
              );
              this.logEvent(
                this.tr(
                  `${c.name} Hemlik denedi ama yemek çıkmadı!`,
                  `${c.name} tried the Heimlich maneuver, but the food stayed lodged!`
                ),
                'danger'
              );
              c.heimlichCooldown = 3.2;
            }
            c.heimlichTargetId = null;
            c.heimlichTimer = 0;
          }
          return;
        }
      }

      if ((c.heimlichCooldown ?? 0) <= 0) {
        const chokingVictim = this.characters.find(
          (v) =>
            v.id !== c.id &&
            v.alive &&
            !v.removed &&
            (v.chokingFoodTimer ?? 0) > 0 &&
            Math.abs(v.y - c.y) < 120 &&
            !this.characters.some((other) => other.id !== c.id && other.heimlichTargetId === v.id)
        );
        if (chokingVictim) {
          c.heimlichTargetId = chokingVictim.id;
          c.heimlichTimer = 0;
          return;
        }
      }

      // Manually spawned Police Officer patrol (STRICT tough cop lines only — NEVER casual fruit jokes!)
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 2.0 + Math.random() * 2.5;
        c.aiMoveDir = Math.random() < 0.4 ? 0 : Math.random() > 0.5 ? 1 : -1;
        if (c.aiMoveDir !== 0) c.facing = c.aiMoveDir as 1 | -1;
      }
      if (this.mapId === 'hospital') {
        if (c.x < this.hospitalMinX + 60) c.aiMoveDir = 1;
        if (c.x > this.hospitalMaxX - 60) c.aiMoveDir = -1;
      } else if (this.mapId === 'pool') {
        if (c.x < this.poolLeftX && c.x > this.poolLeftX - 42 && c.aiMoveDir === 1) c.aiMoveDir = -1;
        else if (c.x > this.poolRightX && c.x < this.poolRightX + 42 && c.aiMoveDir === -1) c.aiMoveDir = 1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 105 - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * 10;
      } else {
        c.vx *= 0.82;
      }
      c.aiChatTimer -= dt;
      if (c.aiChatTimer <= 0 && !c.speech && c.anesthesiaTimer <= 0) {
        c.aiChatTimer = 5.5 + Math.random() * 5.0;
        const pool = POLICE_PATROL_LINES[this.lang];
        this.say(c, pool[Math.floor(Math.random() * pool.length)], 'police', 3.0);
      }

      c.aimingTaser = true;

      // Some officers pull off disguises/masks when close to a disguised suspect!
      const maskedSuspect = this.characters.find(
        (s) =>
          s.alive &&
          !s.removed &&
          !s.arrested &&
          s.wantedMasked === true &&
          Math.abs(s.y - c.y) < 95 &&
          Math.abs(s.x - c.x) < 115
      );
      if (maskedSuspect && (c.id % 3 !== 2) && Math.random() < dt * 1.6) {
        maskedSuspect.wantedMasked = false;
        maskedSuspect.disguiseType = 'none';
        maskedSuspect.hideBehindCharId = null;
        maskedSuspect.unmaskedCooldown = 8.0;
        maskedSuspect.fleeingUnmaskedTimer = 5.5;
        maskedSuspect.forceTaserTimer = 5.0;
        c.policeTargetId = maskedSuspect.id;
        c.taserFired = false;
        c.taserBeamTimer = 0;
        c.facing = maskedSuspect.x >= c.x ? 1 : -1;
        this.spawnBurst(maskedSuspect.ragdoll.head.x, maskedSuspect.ragdoll.head.y, '#94a3b8', 10, 110);
        this.say(
          c,
          this.tr('HEY! Maskeyi çektim — YÜZÜNÜ GÖRDÜM!! DUR!!', 'HEY! Pulled your mask off — I SEE YOUR FACE!!'),
          'police',
          2.8
        );
        if (maskedSuspect.anesthesiaTimer <= 0) {
          this.say(
            maskedSuspect,
            this.tr('EYVAH! Yüzümü gördü, KAÇMALIYIM!!', 'OH NO! They saw my face, RUN!!'),
            'panic',
            2.6
          );
        }
        this.logEvent(
          this.tr(
            `🕵️ ${c.name}, ${maskedSuspect.name} adlı şüphelinin kılık değişimini çözdü!`,
            `🕵️ ${c.name} unmasked ${maskedSuspect.name}!`
          ),
          'police'
        );
        return;
      }

      if (!c.speech && Math.random() < dt * 0.65) {
        const civilian = this.characters.find(
          (o) =>
            o.id !== c.id &&
            o.alive &&
            !o.removed &&
            !o.isSwat &&
            o.kind !== 'police' &&
            Math.hypot(o.x - c.x, o.y - c.y) < 170
        );
        if (civilian) {
          c.facing = civilian.x >= c.x ? 1 : -1;
          const qLine = this.lang === 'en' ? 'Is the attacker a family member of yours?' : 'Saldırgan senin aile üyen mi?';
          this.say(c, qLine, 'police', 2.8);
          setTimeout(() => {
            if (civilian.alive && !civilian.removed && !civilian.speech) {
              this.say(civilian, this.tr('Hayır!', 'No!'), 'happy', 2.2);
              const hidingSuspect = this.characters.find((s) => s.alive && s.isHiding);
              if (hidingSuspect && hidingSuspect.hidingBushId != null && Math.random() < 0.45) {
                const bush = this.bushes.find((b) => b.id === hidingSuspect.hidingBushId);
                if (bush) {
                  setTimeout(() => {
                    this.say(civilian, this.tr('Şu çalıda saklanıyor!', 'Hiding in that bush!'), 'happy', 2.8);
                    hidingSuspect.isHiding = false;
                    c.policeTargetId = hidingSuspect.id;
                  }, 500);
                }
              }
            }
          }, 750);
        } else if (Math.random() < dt * 0.35) {
          const searchLine = this.lang === 'en' ? 'Where are you huh?' : 'Neredesin ha?';
          this.say(c, searchLine, 'police', 2.4);
        }
      }

      return;
    }

    // 2-guard. Prison Guard, Cadet & Warden AI: keep order, assist guards, perform first aid!
    if (c.kind === 'guard' || c.kind === 'cadet' || c.kind === 'warden') {
      // Assist injured or choking fruits in prison (since ambulances cannot enter!)
      const injured = this.characters.find(
        (p) =>
          p.id !== c.id &&
          p.alive &&
          !p.removed &&
          Math.abs(p.y - c.y) < 120 &&
          ((p.chokingFoodTimer ?? 0) > 0 || (p.poisonPillTimer ?? 0) > 0 || p.inAgony || p.bleedingTimer > 0)
      );
      if (injured && c.policeTargetId === null) {
        const dx = injured.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 54) {
          c.vx += (c.facing * 185 - c.vx) * Math.min(1, dt * 9);
          c.walkCycle += dt * 13;
        } else {
          c.vx *= 0.65;
          injured.chokingFoodTimer = 0;
          injured.poisonPillTimer = 0;
          injured.dehydration = 0;
          injured.airway = 100;
          injured.inAgony = false;
          injured.bleedingTimer = 0;
          injured.collapsed = false;
          injured.hp = Math.max(70, injured.hp + 35);
          injured.blood = Math.max(80, injured.blood + 25);
          soundEngine.playHealWater();
          this.spawnBurst(injured.x, injured.y - 10, '#4ade80', 14, 120);
          this.say(
            c,
            c.kind === 'cadet'
              ? this.tr('Kadet ilk yardımıyla kurtardım!', 'Stabilized with cadet first aid!')
              : this.tr('Buraya ambulans giremez! Gardiyan ilk yardımıyla kurtardım!', 'No ambulances allowed here! Stabilized with prison first aid!'),
            'police',
            2.8
          );
        }
        return;
      }

      // Catch violent/armed or lights-out escaping inmates
      if (c.policeTargetId === null) {
        const rogue = this.characters.find(
          (s) =>
            s.id !== c.id &&
            s.alive &&
            !s.removed &&
            s.kind !== 'guard' &&
            s.kind !== 'cadet' &&
            s.kind !== 'warden' &&
            Math.abs(s.y - c.y) < 130 &&
            (s.weapon === 'knife' ||
              s.hostileToId !== null ||
              (this.mapId === 'prison' && s.isPrisoner && this.prisonEvent === 'lights_out' && s.x > this.prisonMinX + 675))
        );
        if (rogue) c.policeTargetId = rogue.id;
      }

      if (c.policeTargetId !== null) {
        const target = this.characters.find((s) => s.id === c.policeTargetId && !s.removed);
        if (!target || !target.alive || (target.tasedTimer > 0 && target.weapon === null && target.hostileToId === null)) {
          c.policeTargetId = null;
          c.taserFired = false;
        } else {
          const dx = target.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          c.emotion = 'angry';
          if (!c.taserFired && Math.abs(dx) <= 220) {
            c.taserFired = true;
            c.taserBeamTimer = 3.2;
            c.taserTargetId = null;
            const startX = c.ragdoll.hand.x + c.facing * 14;
            const startY = c.ragdoll.hand.y - 4;
            const tx = target.ragdoll.torsoTop.x;
            const ty = (target.ragdoll.torsoTop.y + target.ragdoll.hip.y) * 0.5;
            const distT = Math.hypot(tx - startX, ty - startY) || 1;
            const taserSpd = 640;
            this.taserDarts.push({
              id: this.nextId++,
              shooterId: c.id,
              targetId: target.id,
              x: startX,
              y: startY,
              prevX: startX,
              prevY: startY,
              vx: ((tx - startX) / distT) * taserSpd,
              vy: ((ty - startY) / distT) * taserSpd,
              attached: false,
              shockTimer: 0,
              life: 1.4,
            });
            target.hostileToId = null;
            target.weapon = null;
            this.say(
              c,
              c.kind === 'cadet'
                ? this.tr('DUR! KADET DESTEĞİ! HÜCREYE DÖN!', 'STOP! CADET BACKUP! BACK TO YOUR CELL!')
                : this.tr('DUR! GARDİYAN MÜDAHALESİ! HÜCREYE DÖN!', 'HALT! GUARD INTERVENTION! BACK TO YOUR CELL!'),
              'police',
              2.6
            );
          }
          const activeDart = this.taserDarts.some((d) => d.targetId === target.id && d.life > 0.35);
          const shockActive = target.tasedTimer > 0.35 || activeDart;
          if (Math.abs(dx) > 52) {
            c.vx += (c.facing * 205 - c.vx) * Math.min(1, dt * 9);
            c.walkCycle += dt * 14;
          } else if (shockActive) {
            c.vx *= 0.65;
          } else {
            c.vx *= 0.7;
            target.hostileToId = null;
            target.weapon = null;
            if (target.assignedCellId != null && this.mapId === 'prison') {
              const cell = this.prisonCells.find((cl) => cl.id === target.assignedCellId);
              if (cell) {
                const cx = (cell.minX + cell.maxX) * 0.5;
                const shift = cx - target.x;
                for (const n of [target.ragdoll.head, target.ragdoll.torsoTop, target.ragdoll.hip, target.ragdoll.hand, target.ragdoll.footL, target.ragdoll.footR]) {
                  n.x += shift;
                  n.oldX = n.x;
                }
                cell.open = false;
              }
            }
            c.policeTargetId = null;
            c.taserFired = false;
          }
          return;
        }
      }

      // Cadets actively follow nearby Prison Guard / Warden to assist
      if (c.kind === 'cadet') {
        const mentor = this.characters.find(
          (g) => g.id !== c.id && g.alive && !g.removed && (g.kind === 'guard' || g.kind === 'warden') && Math.abs(g.y - c.y) < 120
        );
        if (mentor && Math.abs(mentor.x - c.x) > 78) {
          c.facing = mentor.x >= c.x ? 1 : -1;
          c.vx += (c.facing * 105 - c.vx) * Math.min(1, dt * 7);
          c.walkCycle += dt * 10;
          return;
        }
      }

      // Calm prison patrol & warden announcements
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 2.2 + Math.random() * 2.4;
        c.aiMoveDir = Math.random() < 0.35 ? 0 : Math.random() > 0.5 ? 1 : -1;
      }
      if (this.mapId === 'prison') {
        const onUpperDeck = c.y < this.floorY() - this.prisonCellDeckYOffset + 25;
        if (onUpperDeck) {
          if (c.x < this.prisonMinX + 45) c.aiMoveDir = 1;
          if (c.x > this.prisonMinX + 640) c.aiMoveDir = -1;
        } else {
          if (c.x < this.prisonMinX + 700) c.aiMoveDir = 1;
          if (c.x > 1480) c.aiMoveDir = -1;
        }
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 84 - c.vx) * Math.min(1, dt * 7);
        c.walkCycle += dt * 9;
      } else {
        c.vx *= 0.84;
      }
      c.aiChatTimer -= dt;
      if (c.aiChatTimer <= 0 && !c.speech && c.anesthesiaTimer <= 0) {
        c.aiChatTimer = 7.5 + Math.random() * 6.0;
        const lines =
          c.kind === 'warden'
            ? this.lang === 'en'
              ? ['I run this prison! Follow the schedule!', 'Every 30s a new routine starts — guards stay sharp!']
              : ['Bu hapishane benden sorulur! Kurallara uyun!', 'Her 30 saniyede yeni etkinlik başlar, gözünüz açık olsun!']
            : c.kind === 'cadet'
              ? this.lang === 'en'
                ? ['Cadet assisting guards!', 'Staying alert and backing up the officers!']
                : ['Kadet olarak gardiyanlara yardım ediyorum!', 'Gözüm açık, ekibe destek oluyorum!']
              : this.lang === 'en'
                ? ['Green-apron guard on duty. Stay in your zone!', 'No trouble on my watch, inmates!']
                : ['Yeşil önlüklü gardiyan görevde! Bölgenizde kalın!', 'Taşkınlık çıkaranı hücreye kapatırım!'];
        this.say(c, lines[Math.floor(Math.random() * lines.length)], 'police', 2.8);
      }
      return;
    }

    // 2-janitor. Janitor Fruit ("Temizlikçi Meyve") AI: sometimes rests & ignores dirty toilets, sometimes cleans them!
    if (c.kind === 'janitor') {
      if (this.toilet.enabled && this.toilet.usesSinceClean >= 5 && this.toilet.occupantId === null) {
        if (c.janitorState === 'idle' || !c.janitorState) {
          // ~42% chance to ignore the dirty toilet and take a break; ~58% chance to go clean it!
          if (Math.random() < 0.42) {
            c.janitorState = 'resting';
            c.janitorTimer = 7.0 + Math.random() * 5.0;
            this.say(
              c,
              this.tr('Şimdi mola vaktim, tuvaleti birazdan temizlerim...', 'On my break right now, I will clean it later...'),
              'normal',
              3.0
            );
          } else {
            c.janitorState = 'cleaning';
            c.janitorTimer = 2.4;
            this.say(
              c,
              this.tr('Tuvalet kirlenmiş! Hemen paspasla temizliyorum!', 'Restroom is dirty! Heading over to mop it!'),
              'happy',
              2.6
            );
          }
        }
      }

      if (c.janitorState === 'resting') {
        c.vx *= 0.82;
        if ((c.janitorTimer ?? 0) <= 0) {
          c.janitorState = 'idle';
        }
        return;
      }

      if (c.janitorState === 'cleaning' && this.toilet.enabled) {
        if (this.toilet.usesSinceClean < 5 || this.toilet.occupantId !== null) {
          c.janitorState = 'idle';
          return;
        }
        const dx = this.toilet.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 34) {
          c.vx += (c.facing * 125 - c.vx) * Math.min(1, dt * 8);
          c.walkCycle += dt * 11;
          c.janitorTimer = 2.2;
        } else {
          c.vx *= 0.65;
          c.walkCycle += dt * 14;
          if (Math.random() < dt * 7) {
            this.particles.push({
              x: this.toilet.x + (Math.random() - 0.5) * 32,
              y: this.toilet.y - 24 - Math.random() * 24,
              vx: (Math.random() - 0.5) * 40,
              vy: -25 - Math.random() * 20,
              size: 4,
              color: Math.random() < 0.5 ? '#38bdf8' : '#4ade80',
              life: 0.45,
              maxLife: 0.45,
              gravity: 40,
            });
          }
          if ((c.janitorTimer ?? 0) <= 0) {
            this.toilet.usesSinceClean = 0;
            this.toilet.dirty = false;
            c.janitorState = 'idle';
            soundEngine.playHealWater();
            this.spawnBurst(this.toilet.x, this.toilet.y - 45, '#38bdf8', 16, 130);
            this.say(
              c,
              this.tr('Tuvalet pırıl pırıl oldu! Mikropları temizledim!', 'Restroom is sparkling clean! All sanitized!'),
              'happy',
              3.0
            );
            this.logEvent(
              this.tr(`🧹 ${c.name} kirli tuvaleti temizledi (0/5)!`, `🧹 ${c.name} cleaned the dirty restroom (0/5)!`),
              'good'
            );
          }
        }
        return;
      }

      // Casual janitor patrol near restroom
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 2.0 + Math.random() * 2.5;
        c.aiMoveDir = Math.random() < 0.4 ? 0 : Math.random() > 0.5 ? 1 : -1;
      }
      if (this.toilet.enabled) {
        if (c.x < this.toilet.x - 190) c.aiMoveDir = 1;
        if (c.x > this.toilet.x + 70) c.aiMoveDir = -1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 78 - c.vx) * Math.min(1, dt * 7);
        c.walkCycle += dt * 8;
      } else {
        c.vx *= 0.84;
      }
      return;
    }

    // 2-builder. Illegal Builder ("Kaçak İnşaatçı") AI: when police chase them and a wanted target is nearby, deploy auto turrets & spike traps to protect the target!
    if (c.kind === 'builder') {
      const nearbyCop = this.characters.find(
        (o) =>
          o.alive &&
          !o.removed &&
          (o.kind === 'police' || o.isSwat) &&
          Math.hypot(o.x - c.x, o.y - c.y) < 520
      );
      if (nearbyCop && (c.wantedLevel ?? 0) < 1) {
        c.wantedLevel = 1;
      }
      const wantedTarget = this.characters.find(
        (o) =>
          o.id !== c.id &&
          o.alive &&
          !o.removed &&
          !o.arrested &&
          o.kind !== 'builder' &&
          (o.wantedLevel ?? 0) >= 1 &&
          Math.hypot(o.x - c.x, o.y - c.y) < 560
      );

      if (nearbyCop && wantedTarget) {
        const protectX = wantedTarget.x + Math.sign(nearbyCop.x - wantedTarget.x || c.facing) * 64;
        const dxProtect = protectX - c.x;
        c.facing = nearbyCop.x >= c.x ? 1 : -1;
        c.emotion = 'angry';
        if (Math.abs(dxProtect) > 42) {
          c.vx += (Math.sign(dxProtect) * 165 - c.vx) * Math.min(1, dt * 9);
          c.walkCycle += dt * 13;
        } else {
          c.vx *= 0.72;
        }

        if ((c.builderDeployCooldown ?? 0) <= 0) {
          const activeTurrets = this.items.filter(
            (it) => !it.consumed && it.category === 'prop' && it.kind === 'turret' && it.turretOwnerId === c.id
          ).length;
          const activeTraps = this.items.filter(
            (it) => !it.consumed && it.category === 'prop' && it.kind === 'spike_trap' && it.trapOwnerId === c.id
          ).length;

          if (activeTurrets < 2 || activeTraps < 3) {
            c.builderDeployCooldown = 3.0;
            const dirToCop = nearbyCop.x >= wantedTarget.x ? 1 : -1;
            const fy = this.getFloorYAt(c.x, c.y);
            if (activeTurrets === 0 || (activeTurrets < 2 && activeTraps >= 2)) {
              const tx = Math.max(this.worldMinX + 60, Math.min(this.worldMaxX - 60, wantedTarget.x + dirToCop * (82 + activeTurrets * 44)));
              const turret = this.spawnItem('prop', 'turret', tx, fy - 24);
              turret.pinned = true;
              turret.vx = 0;
              turret.vy = 0;
              turret.turretOwnerId = c.id;
              this.spawnBurst(tx, fy - 20, '#f59e0b', 10, 110);
            } else {
              const sx = Math.max(this.worldMinX + 60, Math.min(this.worldMaxX - 60, wantedTarget.x + dirToCop * (110 + activeTraps * 46)));
              const trap = this.spawnItem('prop', 'spike_trap', sx, fy - 10);
              trap.vx = 0;
              trap.vy = 0;
              trap.trapOwnerId = c.id;
              this.spawnBurst(sx, fy - 8, '#cbd5e1', 8, 95);
            }
            soundEngine.playThud(0.8);
            this.say(
              c,
              this.tr('Polis peşimizde! Hedefi korumak için taret ve diken tuzağı kuruyorum!', 'Cops on us! Deploying turrets & spike traps to protect the target!'),
              'alert',
              2.8
            );
            this.logEvent(
              this.tr(
                `👷 ${c.name}, ${wantedTarget.name} hedefini korumak için taret / diken tuzağı kurdu!`,
                `👷 ${c.name} deployed turrets & spike traps to protect ${wantedTarget.name}!`
              ),
              'police'
            );
          }
        }
        return;
      }

      // Casual builder patrol
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 2.0 + Math.random() * 2.5;
        c.aiMoveDir = Math.random() < 0.35 ? 0 : Math.random() > 0.5 ? 1 : -1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 90 - c.vx) * Math.min(1, dt * 7);
        c.walkCycle += dt * 9;
      } else {
        c.vx *= 0.84;
      }
      return;
    }

    const keepInsideStore = this.mapId === 'store' && !c.arrested;
    const keepInsideHospital = this.mapId === 'hospital' && !c.arrested;

    // 2b. Pool Escape AI: swim toward nearest pool ladder & climb out onto the deck!
    if (c.inWater && this.mapId === 'pool' && c.hostileToId === null) {
      const midPool = (this.poolLeftX + this.poolRightX) * 0.5;
      const ladderX = c.x < midPool ? this.poolLeftX - 8 : this.poolRightX + 8;
      const dx = ladderX - c.x;
      c.facing = dx >= 0 ? 1 : -1;
      c.vx += (c.facing * 170 - c.vx) * Math.min(1, dt * 8);
      c.walkCycle += dt * 14;
      if (Math.abs(c.x - this.poolLeftX) < 34 || Math.abs(c.x - this.poolRightX) < 34) {
        for (const n of [c.ragdoll.head, c.ragdoll.torsoTop, c.ragdoll.hip, c.ragdoll.hand, c.ragdoll.footL, c.ragdoll.footR]) {
          n.y -= 90 * dt;
          n.oldY = n.y;
        }
      }
      return;
    }

    // 2c. Panicked Burning Character Flailing & Pacing Back and Forth
    if ((c.burningTimer ?? 0) > 0) {
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 0.25 + Math.random() * 0.25;
        c.aiMoveDir = Math.random() > 0.5 ? 1 : -1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 240 - c.vx) * Math.min(1, dt * 12);
        c.walkCycle += dt * 18;
      }
      return;
    }

    // 2d. Fire Extinguisher Carrier AI: automatically finds nearby FIRE tag, turns to it & sprays!
    if (c.weapon === 'fire_extinguisher') {
      let nearestFire: FirePatch | null = null;
      let bestDist = 380;
      for (const f of this.fires) {
        if (f.tag !== 'FIRE' || f.life <= 0) continue;
        const d = Math.hypot(f.x - c.x, f.y - c.y);
        if (d < bestDist) {
          bestDist = d;
          nearestFire = f;
        }
      }
      if (nearestFire) {
        const dx = nearestFire.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 135) {
          c.vx += (c.facing * 205 - c.vx) * Math.min(1, dt * 10);
          c.walkCycle += dt * 14;
        } else {
          c.vx *= 0.72;
        }
        this.sprayExtinguisher(c.ragdoll.hand.x + c.facing * 18, c.ragdoll.hand.y - 4, nearestFire, dt);
        return;
      }
    }

    // 3. Near-Death Skinwalker Disguise, Crowd Infiltration & Unmasked Panic Fleeing AI
    if ((c.wantedLevel ?? 0) >= 1 && !c.wantedMasked && !c.arrested && !c.surrendered && c.hp > 34 && c.hp <= 46 && (c.unmaskedCooldown ?? 0) <= 0) {
      this.triggerNearDeathDisguise(c);
    }

    if ((c.fleeingUnmaskedTimer ?? 0) > 0) {
      const cop = this.characters.find(
        (o) => o.alive && !o.removed && (o.kind === 'police' || o.isSwat) && Math.abs(o.y - c.y) < 150
      );
      const fleeDir: 1 | -1 = cop ? (cop.x >= c.x ? -1 : 1) : c.facing;
      c.facing = fleeDir;
      c.hostileToId = null;
      c.browsingPhone = false;
      c.emotion = 'shocked';
      c.vx += (fleeDir * 245 - c.vx) * Math.min(1, dt * 11);
      c.walkCycle += dt * 17;
      return;
    }

    if (c.wantedMasked) {
      c.hostileToId = null;
      c.browsingPhone = false;
      if (c.disguiseType === 'crowd_jacket') {
        const crowd = this.characters.filter(
          (o) =>
            o.id !== c.id &&
            o.alive &&
            !o.removed &&
            o.kind !== 'police' &&
            !o.isSwat &&
            !o.inAgony &&
            !o.collapsed &&
            Math.hypot(o.x - c.x, o.y - c.y) < 520
        );
        if (crowd.length > 0) {
          const avgX = crowd.reduce((sum, o) => sum + o.x, 0) / crowd.length;
          const dxCrowd = avgX - c.x;
          if (Math.abs(dxCrowd) > 65) {
            c.facing = dxCrowd >= 0 ? 1 : -1;
            c.vx += (c.facing * 185 - c.vx) * Math.min(1, dt * 9);
            c.walkCycle += dt * 13;
            return;
          }
        }
      } else if (c.disguiseType === 'hide_behind') {
        const bystander =
          c.hideBehindCharId != null
            ? this.characters.find((o) => o.id === c.hideBehindCharId && o.alive && !o.removed)
            : null;
        if (bystander) {
          const hideX = bystander.x - bystander.facing * 26;
          const dxHide = hideX - c.x;
          c.facing = bystander.facing;
          if (Math.abs(dxHide) > 12) {
            c.vx += (Math.sign(dxHide) * 160 - c.vx) * Math.min(1, dt * 9);
            c.walkCycle += dt * 12;
          } else {
            c.vx *= 0.7;
          }
          return;
        } else {
          // Fallback to fruit mask if bystander vanished
          const ownFruit = this.getVisualFruit(c);
          const maskOptions = (['strawberry', 'coconut', 'lemon', 'orange'] as const).filter((f) => f !== ownFruit);
          c.disguiseType = 'fruit_mask';
          c.disguiseFruitKind = maskOptions[0];
          c.hideBehindCharId = null;
        }
      }
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 1.6 + Math.random() * 2.2;
        c.aiMoveDir = Math.random() < 0.3 ? 0 : Math.random() > 0.5 ? 1 : -1;
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir as 1 | -1;
        c.vx += (c.aiMoveDir * 72 - c.vx) * Math.min(1, dt * 7);
        c.walkCycle += dt * 8;
      } else {
        c.vx *= 0.84;
      }
      return;
    }

    // 3b. Fast Wanted Suspect AI (1+ Star opens fire on police from long range & moves fast!)
    if ((c.wantedLevel ?? 0) >= 1 && !c.surrendered && !c.arrested && c.weapon && c.weapon !== 'fire_extinguisher') {
      let nearestCop: Character | null = null;
      let bestCopDist = 470;
      for (const o of this.characters) {
        if (o.id === c.id || !o.alive || o.removed || o.kind !== 'police') continue;
        const d = Math.hypot(o.x - c.x, o.y - c.y);
        if (d < bestCopDist) {
          bestCopDist = d;
          nearestCop = o;
        }
      }
      if (nearestCop) {
        c.hostileToId = nearestCop.id;
      }
    }

    // Ranged Gun Stand-off AI: first draws gun on nearest fruit, nearby fruits watch in shock & target puts hands up!
    const hasRangedGun =
      c.weapon != null && ['pistol_9mm', 'revolver', 'rifle_ak', 'shotgun', 'rpg'].includes(c.weapon);
    const isLawOrMedic = ['police', 'guard', 'cadet', 'warden', 'paramedic', 'doctor', 'cashier'].includes(c.kind) || c.isSwat;
    if (hasRangedGun && !isLawOrMedic && !c.arrested && !c.surrendered) {
      if (c.gunAimTargetId != null) {
        const aimTarget = this.characters.find((t) => t.id === c.gunAimTargetId && t.alive && !t.removed);
        if (!aimTarget) {
          c.gunAimTargetId = null;
          c.gunAimTimer = 0;
        } else {
          c.gunAimTimer = (c.gunAimTimer ?? 0) - dt;
          c.facing = aimTarget.x >= c.x ? 1 : -1;
          c.vx *= 0.68;
          c.emotion = 'angry';
          c.browsingPhone = false;
          aimTarget.handsUpTimer = 0.42;
          aimTarget.browsingPhone = false;
          aimTarget.emotion = 'shocked';
          aimTarget.shockedTimer = 0.55;
          aimTarget.facing = c.x >= aimTarget.x ? 1 : -1;
          aimTarget.vx *= 0.65;
          for (const bystander of this.characters) {
            if (
              bystander.id === c.id ||
              bystander.id === aimTarget.id ||
              !bystander.alive ||
              bystander.removed ||
              bystander.inAgony ||
              bystander.collapsed ||
              bystander.anesthesiaTimer > 0
            ) {
              continue;
            }
            if (Math.hypot(bystander.x - c.x, bystander.y - c.y) < 420) {
              bystander.facing = c.x >= bystander.x ? 1 : -1;
              bystander.emotion = 'shocked';
              bystander.shockedTimer = 0.55;
              bystander.browsingPhone = false;
              bystander.vx *= 0.65;
            }
          }
          if ((c.gunAimTimer ?? 0) <= 0) {
            c.gunAimTargetId = null;
            c.hostileToId = aimTarget.id;
          }
          return;
        }
      } else if (
        c.hostileToId === null &&
        (c.gunAimCooldown ?? 0) <= 0 &&
        (c.weapon !== 'shotgun' || c.rampageTimer === -1)
      ) {
        let nearestTarget: Character | null = null;
        let bestDist = 360;
        for (const o of this.characters) {
          if (o.id === c.id || !o.alive || o.removed || o.inAgony || o.collapsed) continue;
          const d = Math.hypot(o.x - c.x, o.y - c.y);
          if (d < bestDist) {
            bestDist = d;
            nearestTarget = o;
          }
        }
        if (nearestTarget) {
          c.gunAimTargetId = nearestTarget.id;
          c.gunAimTimer = 2.6;
          c.gunAimCooldown = 9.0;
          c.facing = nearestTarget.x >= c.x ? 1 : -1;
          nearestTarget.handsUpTimer = 0.45;
          nearestTarget.emotion = 'shocked';
          nearestTarget.shockedTimer = 0.6;
          this.say(c, this.tr('KIPIRDAMA!! ELLER HAVAYA!!', 'FREEZE!! HANDS IN THE AIR!!'), 'panic', 2.4);
          if (nearestTarget.anesthesiaTimer <= 0) {
            this.say(nearestTarget, this.tr('ELLERİM HAVADA, SIKMA LÜTFEN!!', 'MY HANDS ARE UP, PLEASE DO NOT SHOOT!!'), 'panic', 2.4);
          }
          for (const bystander of this.characters) {
            if (
              bystander.id !== c.id &&
              bystander.id !== nearestTarget.id &&
              bystander.alive &&
              !bystander.removed &&
              !bystander.speech &&
              Math.hypot(bystander.x - c.x, bystander.y - c.y) < 380
            ) {
              bystander.facing = c.x >= bystander.x ? 1 : -1;
              bystander.emotion = 'shocked';
              bystander.shockedTimer = 2.2;
              this.say(bystander, this.tr('EYVAH! SİLAH ÇEKTİ!!', 'OH NO! HE DREW A GUN!!'), 'panic', 2.2);
              break;
            }
          }
          return;
        }
      }
    }

    // Hostile / Fight Self-Defense & Shotgun Rampage AI
    if (c.weapon === 'shotgun' && c.rampageTimer === -1 && c.hostileToId === null) {
      let nearestTarget: Character | null = null;
      let bestDist = Infinity;
      for (const o of this.characters) {
        if (o.id === c.id || !o.alive || o.removed) continue;
        const d = Math.hypot(o.x - c.x, o.y - c.y);
        if (d < bestDist) {
          bestDist = d;
          nearestTarget = o;
        }
      }
      if (nearestTarget) {
        c.hostileToId = nearestTarget.id;
      }
    }

    if (c.hostileToId !== null) {
      const target = this.characters.find((t) => t.id === c.hostileToId && t.alive && !t.removed);
      if (!target) {
        c.hostileToId = null;
        c.emotion = 'happy';
      } else {
        c.browsingPhone = false;
        const dx = target.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        c.emotion = 'angry';
        const isFastWanted = (c.wantedLevel ?? 0) >= 1 || target.kind === 'police';
        const desiredDist = c.weapon === 'knife' ? 54 : c.weapon === 'rpg' ? 370 : c.weapon ? (isFastWanted ? 430 : 210) : 54;
        const moveSpeed = c.footStabbed ? 26 : isFastWanted ? 285 : 200;
        const blockedByStoreDoor =
          keepInsideStore &&
          this.isIndoors(c.x, c.y) &&
          ((c.facing < 0 && c.x <= this.storeMinX + 44) || (c.facing > 0 && c.x >= this.storeMaxX - 44));
        const blockedByHospDoor =
          keepInsideHospital &&
          this.isIndoors(c.x, c.y) &&
          ((c.facing < 0 && c.x <= this.hospitalMinX + 44) || (c.facing > 0 && c.x >= this.hospitalMaxX - 44));
        if (Math.abs(dx) > desiredDist && !blockedByStoreDoor && !blockedByHospDoor) {
          c.vx += (c.facing * moveSpeed - c.vx) * Math.min(1, dt * 12);
          c.walkCycle += dt * (c.footStabbed ? 14 : isFastWanted ? 19 : 14);
        } else {
          c.vx *= 0.85;
          if (Math.abs(dx) <= desiredDist) {
            if (c.weapon && c.weaponCooldown <= 0) {
              this.fireWeapon(c, target.x, target.y - 6);
            } else if (!c.weapon && Math.random() < 0.03) {
              this.applyNodeImpulse(target.ragdoll.torsoTop, c.facing * 8, -2);
              this.say(c, 'Al sana!', 'panic', 1.5);
              this.triggerNearbyQuietRetreat(target.x, target.y, [c.id, target.id]);
            }
          }
        }
        return;
      }
    }

    // 3a. Play Soccer & Laugh at Dead Evil Villains (Shotgunners, Knifers, Wanted Criminals)!
    if ((c.swatKickCooldown ?? 0) <= 0 && c.kind !== 'cashier' && !c.footStabbed && !c.lungsDamaged && !c.stomachDamaged) {
      const deadVillain = this.characters.find(
        (o) =>
          !o.alive &&
          !o.removed &&
          this.isEvilAttacker(o) &&
          Math.hypot(o.x - c.x, o.y - c.y) < 360
      );
      if (deadVillain) {
        const dx = deadVillain.x - c.x;
        c.facing = dx >= 0 ? 1 : -1;
        c.emotion = 'happy';
        if (Math.abs(dx) > 46) {
          c.vx += (c.facing * 195 - c.vx) * Math.min(1, dt * 10);
          c.walkCycle += dt * 15;
        } else {
          c.swatKickCooldown = 1.15 + Math.random() * 1.15;
          // Bounce inward if near world boundary so NPCs keep passing & juggling the corpse like a soccer ball!
          let kickDir = c.facing;
          if (deadVillain.x < this.worldMinX + 180) kickDir = 1;
          else if (deadVillain.x > this.worldMaxX - 180) kickDir = -1;
          const power = 21 + Math.random() * 9;
          const lift = -12 - Math.random() * 6;
          this.applyNodeImpulse(deadVillain.ragdoll.torsoTop, kickDir * power, lift);
          this.applyNodeImpulse(deadVillain.ragdoll.hip, kickDir * (power * 0.9), lift * 0.9);
          this.applyNodeImpulse(deadVillain.ragdoll.head, kickDir * (power * 0.78), lift * 0.95);
          soundEngine.playThud(1.1);
          this.spawnBurst(deadVillain.x, deadVillain.y - 6, '#facc15', 7, 130);
          const soccerPool = SOCCER_CORPSE_LINES_MAP[this.lang];
          this.say(c, soccerPool[Math.floor(Math.random() * soccerPool.length)], 'happy', 2.4);
        }
        return;
      }
    }

    // 3a-bis. Bystander CPR AI: when someone enters Cardiac Arrest (<=10% HP), bystanders sometimes perform CPR and sometimes ignore them!
    if (c.kind !== 'cashier' && c.backingAwayTimer <= 0 && !c.cardiacArrest && c.rescueTargetId === null) {
      if (c.cprTargetId == null) {
        const arrestVictim = this.characters.find(
          (o) =>
            o.id !== c.id &&
            o.alive &&
            o.cardiacArrest &&
            o.heartRate > 0 &&
            (o.wantedLevel ?? 0) < 3 &&
            !this.isEvilAttacker(o) &&
            !o.onStretcher &&
            !o.removed &&
            !this.isInPoolWater(o.x, o.y) &&
            Math.hypot(o.x - c.x, o.y - c.y) < 360 &&
            !(o.cprDecidedBy ?? []).includes(c.id) &&
            !this.characters.some((other) => other.id !== c.id && other.cprTargetId === o.id)
        );
        if (arrestVictim) {
          if (!arrestVictim.cprDecidedBy) arrestVictim.cprDecidedBy = [];
          arrestVictim.cprDecidedBy.push(c.id);
          const helpChance = 0.55;
          if (Math.random() < helpChance) {
            c.cprTargetId = arrestVictim.id;
            c.cprTimer = 2.4;
            c.browsingPhone = false;
            this.say(
              c,
              this.tr('KALBİ DURMUŞ! HEMEN CPR YAPIYORUM!!', 'CARDIAC ARREST! PERFORMING CPR!!'),
              'alert',
              2.6
            );
          }
        }
      }

      if (c.cprTargetId != null) {
        const patient = this.characters.find((p) => p.id === c.cprTargetId && !p.removed);
        if (!patient || !patient.alive || !patient.cardiacArrest || patient.heartRate <= 0 || patient.onStretcher) {
          c.cprTargetId = null;
        } else {
          const dx = patient.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          c.emotion = 'shocked';
          if (Math.abs(dx) > 46) {
            c.vx += (c.facing * 175 - c.vx) * Math.min(1, dt * 8);
            c.walkCycle += dt * 13;
          } else {
            c.vx *= 0.65;
            c.cprTimer = (c.cprTimer ?? 0) - dt;
            if (Math.random() < 0.25) {
              this.applyNodeImpulse(patient.ragdoll.torsoTop, 0, 2.2);
              this.particles.push({
                x: patient.ragdoll.torsoTop.x + (Math.random() - 0.5) * 14,
                y: patient.ragdoll.torsoTop.y - 4,
                vx: (Math.random() - 0.5) * 24,
                vy: -42,
                size: 3,
                color: '#38bdf8',
                life: 0.45,
                maxLife: 0.45,
                gravity: -15,
              });
            }
            if ((c.cprTimer ?? 0) <= 0) {
              patient.cardiacArrest = false;
              patient.hp = Math.max(patient.hp, Math.round(patient.maxHp * 0.28));
              patient.heartRate = 86;
              patient.inAgony = false;
              patient.collapsed = false;
              patient.cprDecidedBy = [];
              patient.emotion = 'shocked';
              soundEngine.playHealWater();
              this.spawnBurst(patient.x, patient.y - 8, '#4ade80', 16, 130);
              this.say(c, this.tr('CPR BAŞARILI! KALBİ YENİDEN ATIYOR!!', 'CPR SUCCEEDED! HEARTBEAT RESTORED!!'), 'happy', 2.9);
              this.say(patient, this.tr('Ölümden döndüm... sağ ol!!', 'Back from the dead... thank you!!'), 'happy', 2.9);
              this.logEvent(
                this.tr(`💓 ${c.name}, ${patient.name} adlı meyveyi CPR ile hayata döndürdü!`, `💓 ${c.name} revived ${patient.name} via CPR!`),
                'good'
              );
              c.cprTargetId = null;
            }
          }
          return;
        }
      }
    }

    // 3b. Bystander Rescue AI: healthy civilians notice crawling Agony victims and rescue them!
    if (c.kind !== 'cashier' && c.backingAwayTimer <= 0) {
      if (c.rescueTargetId === null) {
        const agonyVictim = this.characters.find(
          (o) =>
            o.id !== c.id &&
            o.alive &&
            o.inAgony &&
            (o.wantedLevel ?? 0) < 3 &&
            !this.isEvilAttacker(o) &&
            !o.onStretcher &&
            !o.removed &&
            !this.isInPoolWater(o.x, o.y) &&
            Math.hypot(o.x - c.x, o.y - c.y) < 340 &&
            !this.characters.some((other) => other.id !== c.id && other.rescueTargetId === o.id)
        );
        if (agonyVictim) {
          c.rescueTargetId = agonyVictim.id;
          c.rescueTreatTimer = 2.2;
          c.browsingPhone = false;
          this.say(
            c,
            this.tr('Dayan! Hemen yardıma geliyorum!', 'Hang on! I am coming to help you!'),
            'alert',
            2.4
          );
        }
      }

      if (c.rescueTargetId !== null) {
        const patient = this.characters.find((p) => p.id === c.rescueTargetId && !p.removed);
        if (!patient || !patient.alive || !patient.inAgony || patient.onStretcher) {
          c.rescueTargetId = null;
        } else {
          const dx = patient.x - c.x;
          c.facing = dx >= 0 ? 1 : -1;
          c.emotion = 'shocked';
          if (Math.abs(dx) > 46) {
            c.vx += (c.facing * 165 - c.vx) * Math.min(1, dt * 8);
            c.walkCycle += dt * 12;
          } else {
            c.vx *= 0.65;
            c.rescueTreatTimer -= dt;
            if (Math.random() < 0.16) {
              this.particles.push({
                x: patient.x + (Math.random() - 0.5) * 20,
                y: patient.y - 8,
                vx: (Math.random() - 0.5) * 22,
                vy: -40,
                size: 3,
                color: '#4ade80',
                life: 0.5,
                maxLife: 0.5,
                gravity: -10,
              });
            }
            if (c.rescueTreatTimer <= 0) {
              patient.inAgony = false;
              patient.agonyTimer = 0;
              patient.collapsed = false;
              patient.bleedingTimer = 0;
              patient.cardiacArrest = false;
              patient.bloodCounter = Math.max(0, (patient.bloodCounter ?? 0) - 10);
              patient.hp = Math.max(52, patient.hp + 26);
              patient.blood = Math.max(60, patient.blood + 20);
              patient.emotion = 'happy';
              soundEngine.playHealWater();
              this.spawnBurst(patient.x, patient.y - 6, '#4ade80', 14, 130);
              this.say(c, this.tr('Kaldırdım seni, artık daha iyisin!', 'Got you up, you are safe now!'), 'happy', 2.8);
              this.say(patient, this.tr('Beni kurtardığın için sağ ol!', 'Thank you for saving me!'), 'happy', 2.8);
              this.logEvent(
                this.tr(`${c.name}, ağır yaralı ${patient.name} adlı meyveyi kurtardı!`, `${c.name} rescued badly injured ${patient.name}!`),
                'good'
              );
              c.rescueTargetId = null;
            }
          }
          return;
        }
      }
    }

    // 3c. Fruit Knife & Baton Autonomous Melee Provocation
    if (
      (c.weapon === 'knife' || c.weapon === 'baton') &&
      c.hostileToId === null &&
      c.kind !== 'cashier'
    ) {
      c.knifeAggroTimer -= dt;
      if (c.knifeAggroTimer <= 0) {
        c.knifeAggroTimer = 5.5 + Math.random() * 5.0;
        const victim = this.characters.find(
          (o) =>
            o.id !== c.id &&
            o.alive &&
            !o.removed &&
            o.kind !== 'police' &&
            o.kind !== 'paramedic' &&
            Math.hypot(o.x - c.x, o.y - c.y) < 185
        );
        if (victim && Math.random() < (c.weapon === 'baton' ? 0.65 : 0.5)) {
          if (c.weapon === 'baton') {
            c.hostileToId = victim.id;
            this.say(c, this.tr('Buraya gel, sopa geliyor!!', 'Come here, DONK incoming!!'), 'alert', 1.8);
          } else {
            this.startFight(c, victim);
          }
          return;
        }
      }
    }

    // 4a. Bed-lying patients stay calmly resting on their bed
    if (c.bedPose && c.bedPose !== 'none') {
      c.vx = 0;
      return;
    }

    // 4b. Patient Room Visitor Chair & Flower AI: sit automatically in room chair; when receiving/holding flowers, stand up -> deliver -> walk back and sit!
    if (this.mapId === 'hospital' && (c.holdingFlower || c.sittingChairX != null)) {
      // Auto-pick up loose dropped flowers nearby in the patient room
      if (!c.holdingFlower && c.sittingChairX != null && this.getHospitalFloorNum(c.y) === 3) {
        const looseFlower = this.items.find(
          (it) =>
            !it.consumed &&
            it.category === 'gear' &&
            it.kind === 'flower' &&
            it.id !== this.draggedItemId &&
            Math.abs(it.x - c.x) < 120 &&
            Math.abs(it.y - c.y) < 80
        );
        if (looseFlower) {
          looseFlower.consumed = true;
          c.holdingFlower = true;
          c.flowerGiveProgress = 0;
          c.isSitting = false;
          c.cryTimer = Math.max(c.cryTimer ?? 0, 10);
          c.sadChatTimer = 1.2;
          soundEngine.playEat();
          this.spawnBurst(c.x, c.y - 10, '#fb7185', 8, 100);
        }
      }

      if (c.holdingFlower) {
        c.isSitting = false;
        const target =
          (c.flowerTargetId != null ? this.characters.find((p) => p.id === c.flowerTargetId && !p.removed) : null) ??
          this.characters.find(
            (p) =>
              p.id !== c.id &&
              !p.removed &&
              p.alive &&
              !p.holdingFlower &&
              Math.abs(p.y - c.y) < 95 &&
              (p.bedPose === 'patient_bed' || p.bedId === 'room1' || p.bedId === 'room2')
          );
        if (target) {
          c.browsingPhone = false;
          const dx = target.x - 56 - c.x;
          c.facing = target.x >= c.x ? 1 : -1;
          if ((c.flowerGiveProgress ?? 0) <= 0 && Math.abs(dx) > 20) {
            c.vx += (Math.sign(dx) * 90 - c.vx) * Math.min(1, dt * 8);
            c.walkCycle += dt * 9;
            return;
          }
          c.vx *= 0.7;
          const prevProg = c.flowerGiveProgress ?? 0;
          const nextProg = Math.min(1, prevProg + dt / 1.45);
          c.flowerGiveProgress = nextProg;

          if (prevProg === 0) {
            this.say(
              c,
              this.tr('Sana taze çiçekler getirdim dostum... uzatıyorum...', 'I brought fresh flowers for you, friend... reaching out...'),
              'panic',
              2.6
            );
          }

          if (Math.random() < 0.24) {
            const blendX = c.ragdoll.hand.x + (target.x - c.ragdoll.hand.x) * nextProg * 0.55;
            const blendY = c.ragdoll.hand.y - 6 - Math.sin(nextProg * Math.PI) * 10;
            this.particles.push({
              x: blendX + (Math.random() - 0.5) * 10,
              y: blendY + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 18,
              vy: -14 - Math.random() * 14,
              size: 3,
              color: Math.random() > 0.5 ? '#fb7185' : '#fde047',
              life: 0.75,
              maxLife: 0.75,
              gravity: 18,
            });
          }

          if (nextProg >= 1) {
            c.holdingFlower = false;
            c.flowerGiveProgress = 0;
            target.receivedFlower = true;
            c.cryTimer = Math.max(c.cryTimer ?? 0, 14);
            c.sadChatTimer = 3.6;
            soundEngine.playCry();
            this.spawnBurst(target.x, target.y - 12, '#fb7185', 14, 110);
            this.say(
              c,
              this.tr('Lütfen hemen iyileş... *hıçkırık* Böyle görmeye dayanamıyorum!', 'Please get well soon... *sob* It breaks my heart seeing you like this!'),
              'panic',
              3.8
            );
            this.logEvent(
              this.tr(`${c.name}, ${target.name} adlı hastaya çiçek verip ağladı.`, `${c.name} gave flowers to ${target.name} and cried.`),
              'medical'
            );
            if (target.alive && target.anesthesiaTimer <= 0) {
              setTimeout(() => {
                if (target.alive && !target.removed && target.anesthesiaTimer <= 0) {
                  this.say(
                    target,
                    this.tr('Çiçekler çok güzel... *ağlar* Çok ağrım var ama yanımdasın...', 'The flowers are lovely... *cries* It hurts so much, glad you are here...'),
                    'alert',
                    3.8
                  );
                }
              }, 850);
            }
          }
          return;
        }
      } else if (
        c.sittingChairX != null &&
        this.getHospitalFloorNum(c.y) === 3 &&
        c.hostileToId == null &&
        !c.footStabbed &&
        (c.burningTimer ?? 0) <= 0 &&
        c.backingAwayTimer <= 0
      ) {
        c.browsingPhone = false;
        const dxChair = c.sittingChairX - c.x;
        if (Math.abs(dxChair) > 12) {
          c.isSitting = false;
          c.facing = dxChair >= 0 ? 1 : -1;
          c.vx += (c.facing * 86 - c.vx) * Math.min(1, dt * 8);
          c.walkCycle += dt * 8.5;
        } else {
          c.vx *= 0.4;
          c.isSitting = true;
          c.facing = 1;
          if ((c.cryTimer ?? 0) > 0) {
            c.sadChatTimer = (c.sadChatTimer ?? 2) - dt;
            if (c.sadChatTimer <= 0) {
              c.sadChatTimer = 5.5 + Math.random() * 2.5;
              soundEngine.playCry();
              if (!c.speech && c.anesthesiaTimer <= 0) {
                const sadLines =
                  this.lang === 'en'
                    ? ['*Crying* Please get well soon... we miss you...', '*Sobbing* Do not leave us, stay strong...']
                    : ['*Ağlıyor* Lütfen çabuk iyileş... sensiz olmuyor...', '*Hıçkırarak* Bizi bırakma dostum, çok üzülüyorum...'];
                this.say(c, sadLines[Math.floor(Math.random() * sadLines.length)], 'panic', 3.4);
              }
            }
          }
        }
        return;
      }
    }

    // 4c. Active Livestreamers gather around victim / corpse ("cesedin etrafında çeksin")
    if (c.livestreaming && c.livestreamTargetId != null) {
      const target = this.characters.find((t) => t.id === c.livestreamTargetId && !t.removed);
      if (target && Math.abs(target.y - c.y) < 120) {
        c.browsingPhone = false;
        c.facing = target.x >= c.x ? 1 : -1;
        const side = c.id % 2 === 0 ? 1 : -1;
        const ringOffset = side * (64 + (c.id % 3) * 26);
        const desiredX = target.x + ringOffset;
        const dx = desiredX - c.x;
        if (Math.abs(dx) > 16) {
          c.vx += (Math.sign(dx) * 95 - c.vx) * Math.min(1, dt * 8);
          c.walkCycle += dt * 9.5;
        } else {
          c.vx *= Math.pow(0.02, dt);
        }
        return;
      } else {
        c.livestreamTargetId = null;
      }
    }

    // 3d. Bystanders occasionally react to custom/dressed/armed ("yapılı") characters with "..." and calmly walk away
    if (
      !['police', 'guard', 'cadet', 'warden', 'doctor', 'paramedic', 'cashier'].includes(c.kind) &&
      !c.isSwat &&
      !c.isVillain &&
      !c.weapon &&
      !c.hasJacket &&
      !c.hasTShirt &&
      !c.hasPants &&
      !c.hasPompomHat &&
      !c.hasConjunctivitis &&
      (c.eyeBurnTimer ?? 0) <= 0 &&
      c.backingAwayTimer <= 0 &&
      (c.neutralLeaveTimer ?? 0) <= 0 &&
      (c.yapiliReactCooldown ?? 0) <= 0
    ) {
      const yapili = this.characters.find(
        (o) =>
          o.id !== c.id &&
          o.alive &&
          !o.removed &&
          Math.hypot(o.x - c.x, o.y - c.y) < 175 &&
          (o.hasJacket ||
            o.hasTShirt ||
            o.hasPants ||
            o.hasPompomHat ||
            o.hasHelmet ||
            o.hasMilitaryVest ||
            o.isSwat ||
            o.weapon !== null)
      );
      if (yapili) {
        c.yapiliReactCooldown = 9 + Math.random() * 7;
        if (Math.random() < 0.35) {
          c.neutralLeaveTimer = 0.15;
          c.neutralLeaveFromX = yapili.x;
        }
      }
    }

    // 4. Quiet Retreat Behavior
    if (c.backingAwayTimer > 0) {
      c.backingAwayTimer -= dt;
      c.browsingPhone = false;
      c.facing = c.backingAwayFromX >= c.x ? 1 : -1;
      const dist = Math.abs(c.backingAwayFromX - c.x);
      const retreatDir = c.backingAwayFromX >= c.x ? -1 : 1;
      const blockedByStoreDoor =
        keepInsideStore &&
        this.isIndoors(c.x, c.y) &&
        ((retreatDir < 0 && c.x <= this.storeMinX + 44) || (retreatDir > 0 && c.x >= this.storeMaxX - 44));
      const blockedByHospDoor =
        keepInsideHospital &&
        this.isIndoors(c.x, c.y) &&
        ((retreatDir < 0 && c.x <= this.hospitalMinX + 44) || (retreatDir > 0 && c.x >= this.hospitalMaxX - 44));
      if (c.footStabbed) {
        // Hunched over gripping stabbed foot: desperately tries to run away, but can only hobble slowly!
        c.browsingPhone = false;
        const fleeDir = c.backingAwayFromX >= c.x ? -1 : 1;
        c.facing = fleeDir;
        c.vx += (fleeDir * 25 - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * 15;
        if (!c.speech && Math.random() < dt * 0.6) {
          this.say(
            c,
            Math.random() < 0.5
              ? this.tr('Ayağım!! Koşmaya çalışıyorum ama koşamıyorum!!', "My foot!! Trying to run but I can't!!")
              : this.tr('Çok acıyor! Ayağımı tutup kaçamıyorum!', "It hurts! Holding my foot and can't escape!"),
            'panic',
            2.4
          );
        }
        return;
      }
      if (dist < 280 && !blockedByStoreDoor && !blockedByHospDoor) {
        c.vx += (retreatDir * 85 - c.vx) * Math.min(1, dt * 8);
        c.walkCycle -= dt * 9;
      } else {
        c.vx *= Math.pow(0.02, dt);
      }
      return;
    }

    // 5. Casual phone browsing toggle (bed/stretcher/police targets keep their dedicated state)
    if (
      !c.weapon &&
      !c.livestreaming &&
      !c.onStretcher &&
      c.shockedTimer <= 0 &&
      c.toxicBurgerStage === 'none' &&
      (c.poisonPillTimer ?? 0) <= 0 &&
      (c.chokingFoodTimer ?? 0) <= 0
    ) {
      c.phoneTimer -= dt;
      if (c.phoneTimer <= 0) {
        c.browsingPhone = !c.browsingPhone;
        c.phoneTimer = c.browsingPhone ? 5 + Math.random() * 7 : 4 + Math.random() * 7;
      }
    } else if (c.weapon) {
      c.browsingPhone = false;
    }

    // 6. Casual wandering & Cashier / Streamer Lemon (gaming, cooking, mukbang) / Train Seat / Map boundary behavior
    if (c.trainSeatIdx != null && c.isSitting) {
      c.aiMoveDir = 0;
      c.facing = 1;
      c.vx *= Math.pow(0.02, dt);
    } else if (c.isStreamerLemon && this.hasHouseZone() && !this.houseRoofCollapsed && c.lemonActivity === 'cooking') {
      const stoveX = this.houseMinX + 115;
      const dx = stoveX - c.x;
      c.browsingPhone = false;
      if (Math.abs(dx) > 22) {
        c.facing = dx >= 0 ? 1 : -1;
        c.vx += (c.facing * 95 - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * 9;
      } else {
        c.facing = -1;
        c.vx *= Math.pow(0.02, dt);
      }
    } else if (c.isStreamerLemon && this.hasHouseZone() && !this.houseRoofCollapsed && c.lemonActivity === 'mukbang' && !c.isSitting) {
      const chairX = this.houseMinX + 300;
      const dx = chairX - c.x;
      c.browsingPhone = false;
      if (Math.abs(dx) > 22) {
        c.facing = dx >= 0 ? 1 : -1;
        c.vx += (c.facing * 105 - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * 10;
      } else {
        c.isSitting = true;
        c.sittingChairX = chairX;
        c.facing = 1;
        c.vx = 0;
      }
    } else if (c.isStreamerLemon && this.hasHouseZone() && !this.houseRoofCollapsed && c.isSitting) {
      c.aiMoveDir = 0;
      c.browsingPhone = false;
      c.facing = 1;
      c.vx *= Math.pow(0.02, dt);
    } else if (c.kind === 'cashier' && this.mapId === 'store') {
      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 2.0 + Math.random() * 2.5;
        if (c.x < 985) {
          c.aiMoveDir = 1;
        } else if (c.x > 1130) {
          c.aiMoveDir = -1;
        } else {
          c.aiMoveDir = Math.random() < 0.35 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        }
      }
      if (c.aiMoveDir !== 0) {
        c.facing = c.aiMoveDir;
        const fluFactor = c.hasFlu ? 0.48 : 1;
        c.vx += (c.aiMoveDir * 68 * this.getSpeedMult() * fluFactor - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * 7 * fluFactor;
      } else {
        c.facing = -1;
        c.vx *= Math.pow(0.02, dt);
      }
    } else {
      // Healthy nearby fruits occasionally visit the restroom organically (respect 20s entry lockout)
      if (
        this.toilet.enabled &&
        this.toilet.occupantId === null &&
        (this.toilet.entryCooldownTimer ?? 0) <= 0 &&
        (c.toiletCooldown ?? 0) <= 0 &&
        !this.isUnableToUseToilet(c) &&
        Math.abs(c.y - this.toilet.y) < 75 &&
        c.kind !== 'cashier' &&
        !(this.mapId === 'prison' && c.isPrisoner && this.prisonEvent === 'lights_out') &&
        Math.abs(c.x - this.toilet.x) < 280 &&
        Math.random() < dt * 0.055
      ) {
        c.aiMoveDir = this.toilet.x >= c.x ? 1 : -1;
        c.aiWalkTimer = 2.4;
      }

      c.aiWalkTimer -= dt;
      if (c.aiWalkTimer <= 0) {
        c.aiWalkTimer = 1.4 + Math.random() * 2.6;
        const r = Math.random();
        c.aiMoveDir = r < 0.35 ? -1 : r < 0.7 ? 1 : 0;
        if (c.aiMoveDir !== 0) c.facing = c.aiMoveDir;
      }

      if (this.mapId === 'store') {
        if (this.isIndoors(c.x, c.y)) {
          if (c.x < this.storeMinX + 60 && c.aiMoveDir === -1) {
            c.aiMoveDir = 1;
            c.facing = 1;
          } else if (c.x > this.storeMaxX - 36 && c.aiMoveDir === 1) {
            c.aiMoveDir = -1;
            c.facing = -1;
          }
        } else {
          c.aiMoveDir = 0;
        }
      } else if (this.mapId === 'hospital') {
        if (this.isIndoors(c.x, c.y)) {
          const localFy = this.getFloorYAt(c.x, c.y);
          const inShaft = c.x >= this.elevatorMinX && c.x <= this.elevatorMaxX;
          if (inShaft) {
            // Riders wait calmly inside the elevator cab while riding!
            c.aiMoveDir = 0;
          } else {
            if (c.x < this.hospitalMinX + 52 && c.aiMoveDir === -1) {
              c.aiMoveDir = 1;
              c.facing = 1;
            } else if (c.x > this.hospitalMaxX - 52 && c.aiMoveDir === 1) {
              c.aiMoveDir = -1;
              c.facing = -1;
            }
            // Keep upper-floor AI away from unaligned elevator shaft opening
            if (localFy < this.floorY() - 20 && Math.abs(this.elevatorY - localFy) > 16) {
              if (c.x > this.elevatorMaxX && c.x < this.elevatorMaxX + 42 && c.aiMoveDir === -1) {
                c.aiMoveDir = 1;
                c.facing = 1;
              } else if (c.x < this.elevatorMinX && c.x > this.elevatorMinX - 42 && c.aiMoveDir === 1) {
                c.aiMoveDir = -1;
                c.facing = -1;
              }
            }
          }
        } else {
          c.aiMoveDir = 0;
        }
      } else if (this.mapId === 'pool') {
        // Poolside characters avoid walking straight into piranha water unprovoked
        if (c.x < this.poolLeftX && c.x > this.poolLeftX - 42 && c.aiMoveDir === 1) {
          c.aiMoveDir = -1;
          c.facing = -1;
        } else if (c.x > this.poolRightX && c.x < this.poolRightX + 42 && c.aiMoveDir === -1) {
          c.aiMoveDir = 1;
          c.facing = 1;
        }
      } else if (this.mapId === 'prison' && c.isPrisoner) {
        // Prisoner follows 30-second rotating schedule & eats food automatically at Breakfast!
        const myCell = this.prisonCells.find((cl) => cl.id === c.assignedCellId);
        if (this.prisonEvent === 'breakfast') {
          const nearbyFood = this.items.find(
            (it) => !it.consumed && (it.category === 'food' || it.category === 'drink') && Math.abs(it.y - c.y) < 120
          );
          if (nearbyFood) {
            const dist = Math.hypot(nearbyFood.x - c.x, nearbyFood.y - c.y);
            if (dist < 48) {
              nearbyFood.consumed = true;
              this.feedCharacter(c, nearbyFood.category as 'food' | 'drink', nearbyFood.kind as FoodKind & DrinkKind);
            } else if (!myCell || myCell.open || c.x > myCell.maxX) {
              c.aiMoveDir = nearbyFood.x >= c.x ? 1 : -1;
              c.facing = c.aiMoveDir as 1 | -1;
            }
          } else if (c.x < 520) {
            c.aiMoveDir = 1;
          } else if (c.x > 840) {
            c.aiMoveDir = -1;
          }
        } else if (this.prisonEvent === 'yard') {
          if (!myCell || myCell.open || c.x > myCell.maxX) {
            if (c.x < 1230) c.aiMoveDir = 1;
            else if (c.x > 1540) c.aiMoveDir = -1;
          }
        } else if (this.prisonEvent === 'inspection') {
          if (!myCell || myCell.open || c.x > myCell.maxX) {
            if (c.x < 520) c.aiMoveDir = 1;
            else if (c.x > 910) c.aiMoveDir = -1;
          }
        } else if (this.prisonEvent === 'lights_out' && myCell) {
          const targetX = (myCell.minX + myCell.maxX) * 0.5;
          if (myCell.open && Math.abs(c.x - targetX) > 22) {
            c.aiMoveDir = targetX >= c.x ? 1 : -1;
          } else if (c.x >= myCell.minX && c.x <= myCell.maxX) {
            c.aiMoveDir = 0;
          }
        }
      }

      if (c.footStabbed) {
        // Injured foot: keeps trying to run while hunched holding foot, but moves very slowly!
        const dir = c.aiMoveDir !== 0 ? c.aiMoveDir : c.facing;
        c.facing = dir as 1 | -1;
        c.vx += (dir * 25 - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * 14;
        if (!c.speech && Math.random() < dt * 0.45) {
          const hasStreamer = this.hasNearbyLivestreamer(c, 420);
          this.say(
            c,
            hasStreamer
              ? this.tr('Hey sen şu telefonu bırak!', 'Hey you, put down that phone!')
              : this.tr('Yardım edin yardım!', 'Help me, help!!'),
            'panic',
            2.5
          );
        }
      } else if (c.shockedTimer > 0) {
        c.vx *= 0.85;
      } else if (c.aiMoveDir !== 0) {
        const baseSp = c.browsingPhone ? 42 : c.energyDrinkActive ? 290 : 95;
        const fogFactor = this.weather === 'fog' ? 0.65 : 1;
        const fluFactor = c.hasFlu ? 0.48 : 1;
        const sp = baseSp * this.getSpeedMult() * fogFactor * fluFactor;
        c.vx += (c.aiMoveDir * sp - c.vx) * Math.min(1, dt * 8);
        c.walkCycle += dt * (c.browsingPhone ? 5 : 9) * this.getSpeedMult() * fogFactor * fluFactor;
      } else {
        c.vx *= Math.pow(0.02, dt);
      }
    }

    // 7. Autonomous Speech Bubble Conversations (strictly skipped while anesthetized, unconscious, in agony, in toilet, exhausted, or dead)
    c.aiChatTimer -= dt;
    if (
      c.aiChatTimer <= 0 &&
      c.alive &&
      !c.speech &&
      !c.browsingPhone &&
      !c.collapsed &&
      !c.inAgony &&
      !c.inToilet &&
      !c.headDestroyed &&
      (c.exhaustedTimer ?? 0) <= 0 &&
      (c.neutralFaceTimer ?? 0) <= 0 &&
      c.anesthesiaTimer <= 0 &&
      c.toxicBurgerStage === 'none' &&
      c.toxicColaTimer === 0 &&
      c.suspiciousStage === 'none' &&
      (c.poisonPillTimer ?? 0) <= 0 &&
      (c.chokingFoodTimer ?? 0) <= 0 &&
      !c.colaSick
    ) {
      c.aiChatTimer = 5 + Math.random() * 7;
      const partner = this.characters.find(
        (o) =>
          o.id !== c.id &&
          o.alive &&
          !o.collapsed &&
          !o.inAgony &&
          !o.inToilet &&
          !o.headDestroyed &&
          (o.exhaustedTimer ?? 0) <= 0 &&
          o.anesthesiaTimer <= 0 &&
          (o.poisonPillTimer ?? 0) <= 0 &&
          (o.chokingFoodTimer ?? 0) <= 0 &&
          !o.removed &&
          o.kind !== 'police' &&
          o.kind !== 'doctor' &&
          Math.hypot(o.x - c.x, o.y - c.y) < 250
      );
      if (partner) {
        c.facing = partner.x > c.x ? 1 : -1;
        const isCitrusPair =
          (c.kind === 'orange' && partner.kind === 'lemon') ||
          (c.kind === 'lemon' && partner.kind === 'orange');
        const casualPool = CASUAL_LINES_MAP[this.lang];
        const line = isCitrusPair
          ? this.tr('İkimiz de ekşiyiz!', 'We are both citrus and tangy!')
          : casualPool[Math.floor(Math.random() * casualPool.length)];
        this.say(c, line, 'happy', 3.0);
        if (this.photoCooldown <= 0) {
          this.photoCooldown = 6.0;
          this.capturePhoto(c, line, (c.x + partner.x) / 2, Math.min(c.y, partner.y) - 25);
        }
        if (!partner.speech && !partner.browsingPhone && Math.random() < 0.75) {
          partner.facing = c.x > partner.x ? 1 : -1;
          setTimeout(() => {
            if (
              partner.alive &&
              !partner.collapsed &&
              !partner.inAgony &&
              !partner.inToilet &&
              !partner.headDestroyed &&
              (partner.exhaustedTimer ?? 0) <= 0 &&
              partner.anesthesiaTimer <= 0 &&
              (partner.poisonPillTimer ?? 0) <= 0 &&
              (partner.chokingFoodTimer ?? 0) <= 0 &&
              !partner.removed &&
              partner.backingAwayTimer <= 0
            ) {
              if (partner.kind === 'police') {
                const polPool = partner.isSwat
                  ? partner.weapon
                    ? SWAT_REPLY_LINES[this.lang]
                    : SWAT_CALM_REPLY_LINES[this.lang]
                  : POLICE_REPLY_LINES[this.lang];
                this.say(partner, polPool[Math.floor(Math.random() * polPool.length)], 'police', 2.8);
              } else {
                const replyPool = REPLY_LINES_MAP[this.lang];
                this.say(partner, replyPool[Math.floor(Math.random() * replyPool.length)], 'happy', 2.8);
              }
            }
          }, 700);
        }
      }
    }
  }

  private stepVehicles(dt: number) {
    for (const v of this.vehicles) {
      v.sirenPhase += dt * 6;
      if (v.state !== 'waiting' && v.kind !== 'swat_heli') {
        soundEngine.playSirenBlip(v.kind as 'ambulance' | 'police_car', Math.floor(v.sirenPhase) % 2 === 0);
      }

      if (v.state === 'arriving') {
        v.x += v.vx * dt;
        const reached = v.vx > 0 ? v.x >= v.targetX : v.x <= v.targetX;
        if (reached) {
          v.x = v.targetX;
          v.state = 'waiting';
          if (v.kind === 'swat_heli') {
            const pPool: ('strawberry' | 'coconut' | 'lemon')[] = ['strawberry', 'coconut', 'lemon'];
            const dropTarget = this.characters.find(
              (t) =>
                t.id === v.patientId &&
                t.alive &&
                !t.removed &&
                !t.isHiding &&
                Math.abs(t.x - v.x) <= 520
            );
            const targetVisible = Boolean(dropTarget);
            const sw1 = this.spawnCharacter('police', v.x - 24, this.floorY() - 90, {
              policeFruit: pPool[Math.floor(Math.random() * pPool.length)],
              weapon: targetVisible ? 'rifle_ak' : null,
              isSwat: true,
            });
            const sw2 = this.spawnCharacter('police', v.x + 24, this.floorY() - 90, {
              policeFruit: pPool[Math.floor(Math.random() * pPool.length)],
              weapon: targetVisible ? 'rifle_ak' : null,
              isSwat: true,
            });
            sw1.policeTargetId = targetVisible ? v.patientId : null;
            sw2.policeTargetId = targetVisible ? v.patientId : null;
            sw1.assignedCarId = v.id;
            sw2.assignedCarId = v.id;
            const swatPool = targetVisible ? SWAT_COMBAT_LINES[this.lang] : SWAT_PATROL_LINES[this.lang];
            this.say(sw1, swatPool[Math.floor(Math.random() * swatPool.length)], 'police', 2.8);
          } else if (v.kind === 'police_car') {
            const pPool: ('strawberry' | 'coconut' | 'lemon')[] = ['strawberry', 'coconut', 'lemon'];
            const pf1 = pPool[Math.floor(Math.random() * pPool.length)];
            const pRem = pPool.filter((f) => f !== pf1);
            const pf2 = pRem[Math.floor(Math.random() * pRem.length)];
            const p1 = this.spawnCharacter('police', v.x - 28, this.floorY() - 60, {
              policeFruit: pf1,
              weapon: null,
            });
            const p2 = this.spawnCharacter('police', v.x + 28, this.floorY() - 60, {
              policeFruit: pf2,
              weapon: null,
            });
            p1.aimingTaser = true;
            p2.aimingTaser = true;
            p1.policeTargetId = v.patientId;
            p2.policeTargetId = v.patientId;
            p1.assignedCarId = v.id;
            p2.assignedCarId = v.id;
            this.say(p1, this.tr('Ben buranın polisiyim! ÇABUK YERE YAT!', 'Police! GET ON THE GROUND NOW!'), 'police', 3.0);
          } else if (v.kind === 'ambulance') {
            const pool: ('strawberry' | 'coconut' | 'lemon')[] = ['strawberry', 'coconut', 'lemon'];
            const f1 = pool[Math.floor(Math.random() * pool.length)];
            const remaining = pool.filter((f) => f !== f1);
            const f2 = remaining[Math.floor(Math.random() * remaining.length)];

            const m1 = this.spawnCharacter('paramedic', v.x - 24, this.floorY() - 60, {
              paramedicFruit: f1,
            });
            const m2 = this.spawnCharacter('paramedic', v.x + 24, this.floorY() - 60, {
              paramedicFruit: f2,
            });
            m1.medicTargetId = v.patientId;
            m2.medicTargetId = v.patientId;
            m1.medicStage = 'approaching';
            m2.medicStage = 'approaching';
            m1.assignedCarId = v.id;
            m2.assignedCarId = v.id;
            this.say(m1, 'Ambulans geldi! Hemen müdahale ediyoruz!', 'normal', 2.8);
          }
        }
      } else if (v.state === 'waiting') {
        v.waitTimer -= dt;
        if (v.kind === 'swat_heli') {
          const suspect = this.characters.find((c) => !c.removed && c.alive && c.id === v.patientId);
          if (suspect) {
            v.x += (suspect.x - v.x) * Math.min(1, dt * 3.0);
            v.heliFireTimer = (v.heliFireTimer ?? 0.2) - dt;
            if (v.heliFireTimer <= 0) {
              v.heliFireTimer = 0.22;
              const muzzleX = v.x + 12;
              const muzzleY = v.y + 4;
              const dx = suspect.x - muzzleX + (Math.random() - 0.5) * 18;
              const dy = suspect.y - muzzleY;
              const ang = Math.atan2(dy, dx);
              soundEngine.playGunshot('rifle_ak');
              this.spawnBurst(muzzleX, muzzleY, '#fde047', 4, 90);
              this.bullets.push({
                id: this.nextId++,
                ownerId: -999,
                x: muzzleX,
                y: muzzleY,
                prevX: muzzleX,
                prevY: muzzleY,
                vx: Math.cos(ang) * 920,
                vy: Math.sin(ang) * 920,
                damage: 28,
                knockback: 180,
                bounces: 0,
                life: 1.5,
                color: '#fef08a',
                weapon: 'rifle_ak',
                targetId: suspect.id,
              });
            }
          }
          if (!suspect || v.waitTimer <= 0) {
            v.state = 'leaving';
            v.leaveTimer = 0;
            v.vx = v.x < this.width / 2 ? -460 : 460;
            this.logEvent(
              this.tr('🚁 SWAT helikopteri hedef etkisiz hale getirilince bölgeden ayrıldı.', '🚁 SWAT chopper departed after target neutralization.'),
              'police'
            );
          }
        } else if (v.kind === 'ambulance') {
          const medicsStillOut = this.characters.some((c) => !c.removed && c.assignedCarId === v.id);
          if (!medicsStillOut || v.waitTimer <= 0) {
            for (const c of this.characters) {
              if (!c.removed && c.assignedCarId === v.id) {
                c.removed = true;
              }
              if (!c.removed && c.onStretcher && c.escortTargetCarId === v.id) {
                c.removed = true;
                c.onStretcher = false;
              }
            }
            v.state = 'leaving';
            v.leaveTimer = 0;
            v.vx = v.x < this.width / 2 ? -390 : 390;
            this.logEvent('Ambulans olay yerinden ayrıldı.', 'medical');
          }
        } else if (v.kind === 'police_car') {
          const officersStillOut = this.characters.some((c) => !c.removed && c.assignedCarId === v.id);
          const prisonerStillOut = this.characters.some((c) => !c.removed && c.escortTargetCarId === v.id);
          if ((!officersStillOut && !prisonerStillOut) || v.waitTimer <= 0) {
            for (const c of this.characters) {
              if (!c.removed && (c.assignedCarId === v.id || c.escortTargetCarId === v.id)) {
                c.removed = true;
              }
            }
            v.state = 'leaving';
            v.leaveTimer = 0;
            v.vx = v.x < this.width / 2 ? -380 : 380;
            this.logEvent(`Polis arabası tutukluyu alıp olay yerinden ayrıldı!`, 'police');
          }
        }
      } else if (v.state === 'leaving') {
        v.x += v.vx * dt;
        v.leaveTimer += dt;
      }
    }

    this.vehicles = this.vehicles.filter(
      (v) =>
        !(
          v.state === 'leaving' &&
          (v.leaveTimer >= 4.2 || v.x < this.worldMinX - 180 || v.x > this.worldMaxX + 180)
        )
    );
  }

  private stepWeather(dt: number, floorY: number) {
    this.fogPhase += dt;
    if (this.tornadoShatterSoundCooldown > 0) {
      this.tornadoShatterSoundCooldown = Math.max(0, this.tornadoShatterSoundCooldown - dt);
    }

    if (this.autoWeather) {
      if (this.weather === 'clear') {
        this.weatherAutoTimer -= dt;
        if (this.weatherAutoTimer <= 0) {
          const pool: WeatherType[] = ['rain', 'snow', 'acid_rain', 'fog', 'wind'];
          const picked = pool[Math.floor(Math.random() * pool.length)];
          this.setWeather(picked, false);
        }
      } else {
        this.weatherDurationTimer -= dt;
        if (this.weatherDurationTimer <= 0) {
          if (Math.random() < 0.22) {
            const pool: WeatherType[] = ['rain', 'snow', 'acid_rain', 'fog', 'wind'].filter(
              (w) => w !== this.weather
            ) as WeatherType[];
            this.setWeather(pool[Math.floor(Math.random() * pool.length)], false);
          } else {
            this.setWeather('clear', false);
          }
        }
      }
    }

    if (this.weather === 'snow') {
      this.snowCover = Math.min(1, this.snowCover + dt * 0.085);
    } else if (this.weather === 'acid_rain') {
      this.snowCover = Math.max(0, this.snowCover - dt * 0.24);
    } else {
      this.snowCover = Math.max(0, this.snowCover - dt * 0.06);
    }

    // Smooth Tornado fade-up / fade-down + physics
    if (this.weather === 'tornado') {
      this.tornadoIntensity = Math.min(1, this.tornadoIntensity + dt * 0.36);
      this.stepTornado(dt, floorY);
    } else if (this.tornadoIntensity > 0) {
      this.tornadoIntensity = Math.max(0, this.tornadoIntensity - dt * 0.65);
    }

    // Gentle wind drift on loose unpinned world items
    if (this.weather === 'wind') {
      for (const it of this.items) {
        if (it.consumed || it.pinned) continue;
        if (this.isIndoors(it.x, it.y)) continue;
        const massScale = it.category === 'prop' ? 0.55 : 1.0;
        it.vx += this.windDir * 44 * massScale * dt;
      }
    }

    // Autumn falling leaves particle effect
    if (this.season === 'autumn' && Math.random() < 0.35) {
      const leafColors = ['#f59e0b', '#d97706', '#ea580c', '#eab308'];
      const lx = this.camX + (Math.random() - 0.5) * 1300;
      const ly = this.camY - 450 - Math.random() * 200;
      this.particles.push({
        x: lx,
        y: ly,
        vx: 25 + (Math.random() - 0.5) * 45,
        vy: 40 + Math.random() * 40,
        size: 4 + Math.random() * 3,
        color: leafColors[Math.floor(Math.random() * leafColors.length)],
        life: 5.5,
        maxLife: 5.5,
        gravity: 35,
      });
    }

    for (let i = 0; i < this.weatherDrops.length; i++) {
      const d = this.weatherDrops[i];
      if (this.weather === 'snow') {
        d.x += (d.vx + Math.sin(this.time * 2.1 + i) * 18) * dt;
      } else {
        d.x += d.vx * dt;
      }
      d.y += d.vy * dt;

      if (this.weather === 'wind' || this.weather === 'tornado') {
        if (d.x < this.worldMinX - 240 || d.x > this.worldMaxX + 240 || d.y > floorY + 20) {
          this.weatherDrops[i] = this.createWeatherDrop(this.weather, -220 + Math.random() * (floorY + 200));
        }
        continue;
      }

      const storeRoofY = floorY - this.storeHeight;
      const hospRoofY = floorY - this.hospitalHeight;
      const hitsStoreRoof =
        this.mapId === 'store' &&
        d.x >= this.storeMinX &&
        d.x <= this.storeMaxX &&
        d.y >= storeRoofY;
      const hitsHospRoof =
        this.mapId === 'hospital' &&
        d.x >= this.hospitalMinX &&
        d.x <= this.hospitalMaxX &&
        d.y >= hospRoofY;

      const localFy = this.getFloorYAt(d.x, d.y);
      if (d.y >= localFy || hitsStoreRoof || hitsHospRoof) {
        const splashY = hitsStoreRoof ? storeRoofY : hitsHospRoof ? hospRoofY : localFy;
        if (this.weather === 'acid_rain' && Math.random() < 0.14) {
          this.particles.push({
            x: d.x,
            y: splashY - 3,
            vx: (Math.random() - 0.5) * 60,
            vy: -45 - Math.random() * 45,
            size: 3,
            color: d.lava ? '#fb923c' : '#84cc16',
            life: 0.32,
            maxLife: 0.32,
            gravity: 420,
          });
        } else if (this.weather === 'rain' && Math.random() < 0.08) {
          this.particles.push({
            x: d.x,
            y: splashY - 2,
            vx: (Math.random() - 0.5) * 40,
            vy: -30 - Math.random() * 25,
            size: 2,
            color: '#93c5fd',
            life: 0.22,
            maxLife: 0.22,
            gravity: 380,
          });
        }
        const respawn = this.createWeatherDrop(this.weather, -360 - Math.random() * 160);
        this.weatherDrops[i] = respawn;
      }
    }
  }

  private triggerTornadoFearChat(immediate = false) {
    const speakers = this.characters.filter(
      (c) => !c.removed && c.alive && c.anesthesiaTimer <= 0 && !c.inToilet
    );
    if (speakers.length === 0) return;

    const fearLines =
      this.lang === 'en'
        ? [
            ['LOOK AT THAT TORNADO! WE HAVE TO RUN!!', 'IT IS PULLING EVERYTHING IN! HOLD ON!!'],
            ['AAAH! EVERY SINGLE PROP IS GETTING SHREDDED!', 'DO NOT LET IT SUCK US INSIDE!!'],
            ['THIS TORNADO IS HUGE! PROTECT YOUR ARMS!', 'HELP!! IT IS COMING RIGHT TOWARD US!!'],
          ]
        : [
            ['ŞU HORTUMA BAK!! HEMEN KAÇMAMIZ LAZIM!!', 'HER ŞEYİ İÇİNE ÇEKİYOR! ÇABUK TUTUN!!'],
            ['AAAH! TÜM EŞYALAR PARÇALANIYOR!!', 'BİZİ DE YUTACAK, ÇOK KORKUNÇ!!'],
            ['HORTUM GİDEREK BÜYÜYOR! SAKLANIN!!', 'İMDAT!! KOLLARIMIZI KOPARACAK!!'],
          ];

    const shuffled = [...speakers].sort(() => Math.random() - 0.5);
    const pairCount = immediate ? Math.min(2, Math.floor(shuffled.length / 2) || 1) : 1;
    for (let i = 0; i < pairCount; i++) {
      const a = shuffled[i * 2];
      if (!a) break;
      const b = shuffled[i * 2 + 1] ?? speakers.find((o) => o.id !== a.id);
      const pair = fearLines[Math.floor(Math.random() * fearLines.length)];
      if (b) a.facing = b.x >= a.x ? 1 : -1;
      a.emotion = 'shocked';
      a.shockedTimer = 4.0;
      this.say(a, pair[0], 'panic', 2.8);
      if (b) {
        b.facing = a.x >= b.x ? 1 : -1;
        b.emotion = 'shocked';
        b.shockedTimer = 4.0;
        setTimeout(() => {
          if (this.weather === 'tornado' && b.alive && !b.removed && b.anesthesiaTimer <= 0) {
            b.emotion = 'shocked';
            this.say(b, pair[1], 'panic', 2.8);
          }
        }, 420);
      }
    }
  }

  private stepTornado(dt: number, floorY: number) {
    // Move tornado across the map
    const minTX = this.worldMinX + 140;
    const maxTX = this.worldMaxX - 140;
    this.tornadoX += this.tornadoDir * 155 * dt;
    if (this.tornadoX < minTX) {
      this.tornadoX = minTX;
      this.tornadoDir = 1;
    } else if (this.tornadoX > maxTX) {
      this.tornadoX = maxTX;
      this.tornadoDir = -1;
    }

    for (const deb of this.tornadoDebris) {
      deb.angle += deb.speed * dt;
    }

    // Keep everyone visibly shocked and talking to each other in fear!
    for (const c of this.characters) {
      if (c.removed || !c.alive || c.anesthesiaTimer > 0) continue;
      c.emotion = 'shocked';
      c.shockedTimer = Math.max(c.shockedTimer, 1.4);
      c.browsingPhone = false;
    }
    this.tornadoFearTimer -= dt;
    if (this.tornadoFearTimer <= 0) {
      this.tornadoFearTimer = 2.0 + Math.random() * 1.2;
      this.triggerTornadoFearChat(false);
    }

    if (this.tornadoIntensity < 0.22) return;

    const power = this.tornadoIntensity;

    // 1. Pull ALL items rapidly inward, shred them inside the funnel, and fling pieces outward!
    for (const it of this.items) {
      if (it.consumed) continue;
      const dx = this.tornadoX - it.x;
      const absDx = Math.abs(dx);
      if (absDx > 1600) continue;

      if (it.pinned && absDx < 520 && power > 0.42) {
        it.pinned = false;
      }
      if (it.pinned) continue;

      const pullStrength = Math.max(0.28, 1 - absDx / 1600);
      const dirToCenter = dx >= 0 ? 1 : -1;
      it.vx += dirToCenter * (680 + 980 * pullStrength) * power * dt;
      if (absDx < 280) {
        it.vy -= (480 + 520 * (1 - absDx / 280)) * power * dt;
        it.angVel += (dirToCenter * 18) * dt;
      }

      // Inside funnel core -> SHATTER item & fling debris rapidly outward!
      if (absDx < 74 && power >= 0.36) {
        it.consumed = true;
        if (this.tornadoShatterSoundCooldown <= 0) {
          soundEngine.playShatter();
          this.tornadoShatterSoundCooldown = 0.14;
        }
        const chunkPalette =
          it.kind === 'brick_wall'
            ? ['#b91c1c', '#7f1d1d']
            : it.kind === 'wood_wall' || it.kind === 'crate' || it.kind === 'table' || it.kind === 'chair'
              ? ['#b45309', '#78350f']
              : it.kind === 'television' || it.kind === 'game_console'
                ? ['#334155', '#38bdf8']
                : ['#94a3b8', '#475569'];
        const pieceCount = it.category === 'prop' ? 6 : 4;
        for (let k = 0; k < pieceCount; k++) {
          const flingDir = k % 2 === 0 ? 1 : -1;
          const speed = 560 + Math.random() * 440;
          this.chunks.push({
            id: this.nextId++,
            x: this.tornadoX + (Math.random() - 0.5) * 30,
            y: Math.min(floorY - 24, it.y) - Math.random() * 90,
            vx: flingDir * speed,
            vy: -200 - Math.random() * 340,
            w: 7 + Math.floor(Math.random() * 9),
            h: 6 + Math.floor(Math.random() * 8),
            angle: Math.random() * Math.PI * 2,
            angVel: (Math.random() - 0.5) * 24,
            skinColor: chunkPalette[0],
            innerColor: chunkPalette[1],
            seedColor: '#e2e8f0',
            life: 12,
            maxLife: 12,
          });
        }
        this.spawnBurst(this.tornadoX, Math.min(floorY - 25, it.y), chunkPalette[0], 10, 260);
      }
    }

    // 2. Pull characters into the tornado, rip off their arms, and fling them & limb pieces rapidly outward!
    for (const c of this.characters) {
      if (c.removed || c.grabbedPart !== null || c.inToilet) continue;
      const dx = this.tornadoX - c.x;
      const absDx = Math.abs(dx);
      if (absDx > 1100) continue;

      const pullFactor = Math.max(0.2, 1 - absDx / 1100);
      const dirToCenter = dx >= 0 ? 1 : -1;
      const r = c.ragdoll;
      const nodes: RagdollNode[] = [r.head, r.torsoTop, r.hip, r.hand, r.footL, r.footR];
      const pullForce = (5.2 + 9.5 * pullFactor) * power * dt;
      for (const n of nodes) {
        n.x += dirToCenter * pullForce * 22;
        if (absDx < 220) {
          n.y -= (1 - absDx / 220) * 180 * power * dt;
        }
      }
      c.vx += dirToCenter * 520 * pullFactor * power * dt;

      // Inside tornado core: tear off arm & rapidly fling pieces + character outward!
      if (absDx < 82 && power >= 0.45) {
        const flingDir = Math.random() > 0.5 ? 1 : -1;
        if (!c.armDestroyed) {
          c.armDestroyed = true;
          c.weapon = null;
          c.holdingFlower = false;
          c.browsingPhone = false;
          c.livestreaming = false;
          c.bleedingTimer = Math.max(c.bleedingTimer, 12);

          const visualFruit = this.getVisualFruit(c);
          const pal = getFruitPalette(visualFruit);
          const bloodPal = FRUIT_BLOOD_COLORS[visualFruit];
          for (let k = 0; k < 5; k++) {
            const outDir = k % 2 === 0 ? flingDir : -flingDir;
            this.chunks.push({
              id: this.nextId++,
              x: this.tornadoX + (Math.random() - 0.5) * 24,
              y: r.torsoTop.y - Math.random() * 40,
              vx: outDir * (620 + Math.random() * 420),
              vy: -240 - Math.random() * 340,
              w: 8 + Math.floor(Math.random() * 7),
              h: 7 + Math.floor(Math.random() * 7),
              angle: Math.random() * Math.PI * 2,
              angVel: (Math.random() - 0.5) * 26,
              skinColor: k % 2 === 0 ? pal.base : '#dc2626',
              innerColor: bloodPal.primary,
              seedColor: pal.speckleLight,
              life: 14,
              maxLife: 14,
            });
          }
          this.spawnBurst(r.torsoTop.x, r.torsoTop.y, '#dc2626', 18, 280);
          if (this.tornadoShatterSoundCooldown <= 0) {
            soundEngine.playShatter();
            this.tornadoShatterSoundCooldown = 0.14;
          }
          this.applyHeavyDamage(
            c,
            34,
            28,
            this.tr('Hortum (Kol Koptu)', 'Tornado (Arm Torn Off)'),
            this.tr('Kol (Hortumla Koptu)', 'Arm (Shredded by Tornado)'),
            this.tr('Hortum tarafından kolu koparıldı', 'Arm torn off inside the tornado')
          );
          if (c.alive && c.anesthesiaTimer <= 0) {
            this.say(
              c,
              this.tr('AAAAAHH! KOLUM KOPTU!! HORTUM BENİ PARÇALADI!!', 'AAAAAHH! MY ARM GOT TORN OFF!!'),
              'panic',
              3.4
            );
          }
          this.logEvent(
            this.tr(
              `🌪️ Hortum, ${c.name} adlı karakterin kolunu parçalayıp fırlattı!`,
              `🌪️ Tornado tore off ${c.name}'s arm and flung the pieces outward!`
            ),
            'danger'
          );
        }

        // Rapidly eject character out of the tornado funnel!
        if (Math.random() < dt * 3.0) {
          c.vx = flingDir * (640 + Math.random() * 360);
          for (const n of nodes) {
            n.oldX = n.x - flingDir * 14;
            n.oldY = n.y + 7.5;
          }
        }
      }
    }

    // 3. Also swirl & eject existing chunks that pass near the funnel
    for (const ch of this.chunks) {
      const dx = this.tornadoX - ch.x;
      const absDx = Math.abs(dx);
      if (absDx < 220) {
        if (absDx < 65) {
          const outDir = ch.x >= this.tornadoX ? 1 : -1;
          ch.vx = outDir * (640 + Math.random() * 420);
          ch.vy = -220 - Math.random() * 300;
        } else {
          ch.vx += (dx >= 0 ? 1 : -1) * 750 * power * dt;
          ch.vy -= 480 * power * dt;
        }
      }
    }
  }

  private applyWeatherToCharacter(c: Character, dt: number) {
    if (!c.alive || c.removed) return;

    // Warm indoor Store / Hospital protection!
    if (this.isIndoors(c.x, c.y)) {
      if (c.toxicBurgerStage === 'none' && c.temperature < 36.6) {
        c.temperature = Math.min(36.6, c.temperature + dt * 0.72);
      }
      if (
        c.weatherReactCooldown <= 0 &&
        !c.speech &&
        !c.collapsed &&
        !c.inAgony &&
        c.anesthesiaTimer <= 0 &&
        !c.hasFlu &&
        this.weather !== 'clear' &&
        Math.random() < 0.004
      ) {
        c.weatherReactCooldown = 12 + Math.random() * 8;
        this.say(
          c,
          this.mapId === 'hospital'
            ? this.tr('Hastane sıcacık ve steril!', 'Hospital is warm and sheltered!')
            : this.tr('Mağaza sıcacık! Dışarıdaki havadan korunuyoruz.', 'Store is super warm! Sheltered from outside weather.'),
          'happy',
          2.6
        );
      }
      return;
    }

    if (this.weather === 'clear') {
      if (c.toxicBurgerStage === 'none' && c.temperature < 36.6) {
        c.temperature = Math.min(36.6, c.temperature + dt * 0.55);
      }
      return;
    }

    if (this.weather === 'rain') {
      const targetTemp = c.hasJacket ? 35.8 : c.hasPompomHat ? 34.8 : 33.4;
      const coolRate = c.hasJacket ? 0.14 : c.hasPompomHat ? 0.24 : 0.42;
      if (c.temperature > targetTemp && c.toxicBurgerStage === 'none') {
        c.temperature = Math.max(targetTemp, c.temperature - dt * coolRate);
      }
      if (!c.hasJacket && c.temperature < 34.8 && c.shockedTimer <= 0 && c.toxicBurgerStage === 'none') {
        c.emotion = c.hasFlu ? 'sick' : 'neutral';
      }
      if (!c.hasFlu && c.kind !== 'police' && c.kind !== 'paramedic' && c.kind !== 'doctor' && c.kind !== 'guard' && c.kind !== 'warden' && c.kind !== 'janitor') {
        const fluRate = c.hasJacket
          ? 0.0005
          : c.temperature < 34.4
            ? this.mapId === 'store'
              ? 0.011
              : 0.004
            : 0;
        if (fluRate > 0 && Math.random() < dt * fluRate) {
          this.infectWithFlu(c, false);
        }
      }
      if (
        c.weatherReactCooldown <= 0 &&
        !c.speech &&
        !c.collapsed &&
        !c.inAgony &&
        c.anesthesiaTimer <= 0 &&
        !c.hasFlu &&
        Math.random() < 0.015
      ) {
        c.weatherReactCooldown = 8 + Math.random() * 6;
        const line = c.hasJacket
          ? this.tr('Yağmurluk ceketim sayesinde ıslanmıyorum!', 'My jacket keeps me dry in this rain!')
          : c.hasPompomHat
            ? this.tr('Ponponlu berem başımı biraz sıcak tutuyor!', 'My pompom beanie keeps my head a bit warm!')
            : this.mapId === 'store'
              ? this.tr('Dışarı atıldım! Yağmurda sırılsıklam oldum, üşüyorum!', 'Tossed outside! Getting soaked and chilled in the rain!')
              : WEATHER_LINES[this.lang].rain[Math.floor(Math.random() * WEATHER_LINES[this.lang].rain.length)];
        this.say(c, line, c.hasJacket ? 'happy' : 'alert', 2.8);
      }
      return;
    }

    if (this.weather === 'snow') {
      if (c.hasJacket) {
        if (c.temperature < 36.2 && c.toxicBurgerStage === 'none') {
          c.temperature = Math.min(36.2, c.temperature + dt * 0.45);
        }
        if (!c.hasFlu && c.kind !== 'police' && c.kind !== 'paramedic' && c.kind !== 'doctor' && c.kind !== 'guard' && c.kind !== 'warden' && c.kind !== 'janitor' && Math.random() < dt * 0.0008) {
          this.infectWithFlu(c, false);
        }
        if (
          c.weatherReactCooldown <= 0 &&
          !c.speech &&
          !c.collapsed &&
          !c.inAgony &&
          c.anesthesiaTimer <= 0 &&
          !c.hasFlu &&
          Math.random() < 0.007
        ) {
          c.weatherReactCooldown = 10 + Math.random() * 7;
          const pool = WEATHER_LINES[this.lang].snow_jacket;
          this.say(c, pool[Math.floor(Math.random() * pool.length)], 'happy', 2.8);
        }
      } else {
        const minSnowTemp = c.hasPompomHat ? 30.8 : 28.5;
        const snowCoolRate = c.hasPompomHat ? 0.24 : 0.45;
        if (c.toxicBurgerStage === 'none') {
          c.temperature = Math.max(minSnowTemp, c.temperature - dt * snowCoolRate);
        }
        if (c.temperature < 33.4 && c.toxicBurgerStage === 'none') {
          c.emotion = 'sick';
        }
        if (!c.hasFlu && c.kind !== 'police' && c.kind !== 'paramedic' && c.kind !== 'doctor' && c.kind !== 'guard' && c.kind !== 'warden' && c.kind !== 'janitor' && c.temperature < 32.8) {
          const fluRate = this.mapId === 'store' ? 0.015 : 0.006;
          if (Math.random() < dt * fluRate) {
            this.infectWithFlu(c, false);
          }
        }
        if (
          c.weatherReactCooldown <= 0 &&
          !c.speech &&
          !c.collapsed &&
          !c.inAgony &&
          c.anesthesiaTimer <= 0 &&
          !c.hasFlu &&
          c.temperature < 34.5 &&
          Math.random() < 0.015
        ) {
          c.weatherReactCooldown = 7 + Math.random() * 5;
          const pool = WEATHER_LINES[this.lang].snow_cold;
          this.say(c, pool[Math.floor(Math.random() * pool.length)], 'panic', 2.8);
        }
        if (c.temperature <= 31.6 && !c.collapsed && c.kind !== 'police' && c.kind !== 'paramedic') {
          c.collapsed = true;
          c.emotion = 'sick';
          this.say(c, this.tr('Çok üşüdüm... donuyorum!', 'So cold... freezing!'), 'panic', 3.0);
          this.logEvent(
            this.tr(`${c.name} soğuktan donmak üzere! Ambulans yola çıktı.`, `${c.name} is suffering hypothermia! Ambulance dispatched.`),
            'medical'
          );
          this.dispatchAmbulance(c);
        }
        if (c.temperature <= 29.2 && !this.activeMods.has('god_mode')) {
          c.alive = false;
          c.inAgony = false;
          c.collapsed = true;
          c.emotion = 'dead';
          c.causeOfDeath = this.tr('Hipotermi (Donma)', 'Hypothermia (Frozen)');
          soundEngine.playFlatline();
          this.say(c, this.tr('Dondum...', 'Frozen...'), 'panic', 2.5);
          this.logEvent(
            this.tr(`${c.name} sıcak ceketi olmadığı için karda donarak öldü!`, `${c.name} froze to death without a warm jacket!`),
            'danger'
          );
          this.alertNearbyShocked(c, false);
        }
      }
      return;
    }

    if (this.weather === 'acid_rain') {
      if (!this.activeMods.has('god_mode')) {
        const dmgPerSec = c.hasJacket ? 2.1 : 3.4;
        c.hp = Math.max(0, c.hp - dt * dmgPerSec);
      }
      if (Math.random() < 0.09) {
        if (Math.random() < 0.2) {
          soundEngine.playAcidCossBurn();
        }
        this.particles.push({
          x: c.ragdoll.head.x + (Math.random() - 0.5) * 26,
          y: c.ragdoll.head.y - 12,
          vx: (Math.random() - 0.5) * 35,
          vy: -30 - Math.random() * 25,
          size: 3,
          color: Math.random() < 0.4 ? '#fb923c' : '#84cc16',
          life: 0.38,
          maxLife: 0.38,
          gravity: 160,
        });
      }
      if (c.toxicBurgerStage === 'none') {
        c.emotion = c.hp < 55 ? 'sick' : 'shocked';
      }
      if (
        c.weatherReactCooldown <= 0 &&
        !c.speech &&
        !c.collapsed &&
        !c.inAgony &&
        c.anesthesiaTimer <= 0 &&
        Math.random() < 0.016
      ) {
        c.weatherReactCooldown = 6 + Math.random() * 5;
        const pool = WEATHER_LINES[this.lang].acid_rain;
        this.say(c, pool[Math.floor(Math.random() * pool.length)], 'panic', 2.6);
      }
      if (c.hp <= 20 && !c.inAgony && !c.collapsed && c.anesthesiaTimer <= 0 && c.kind !== 'police' && c.kind !== 'paramedic') {
        this.enterAgony(c);
      }
      if (c.hp <= 0 && !this.activeMods.has('god_mode')) {
        c.alive = false;
        c.inAgony = false;
        c.collapsed = true;
        c.emotion = 'dead';
        c.causeOfDeath = this.tr('Asit / Lav Yağmuru', 'Acid / Lava Rain');
        soundEngine.playFlatline();
        this.logEvent(
          this.tr(`${c.name} asit / lav yağmurunda eriyerek öldü!`, `${c.name} perished in the acid / lava rain!`),
          'danger'
        );
        this.alertNearbyShocked(c, false);
      }
      return;
    }

    if (this.weather === 'fog') {
      if (c.temperature > 35.6 && c.toxicBurgerStage === 'none') {
        c.temperature = Math.max(35.6, c.temperature - dt * 0.15);
      }
      if (
        c.weatherReactCooldown <= 0 &&
        !c.speech &&
        !c.collapsed &&
        !c.inAgony &&
        c.anesthesiaTimer <= 0 &&
        Math.random() < 0.01
      ) {
        c.weatherReactCooldown = 8 + Math.random() * 6;
        const pool = WEATHER_LINES[this.lang].fog;
        this.say(c, pool[Math.floor(Math.random() * pool.length)], 'alert', 2.8);
      }
      return;
    }

    if (this.weather === 'wind') {
      // Gently pull characters slowly in the wind direction
      if (c.grabbedPart === null && !c.inToilet) {
        c.vx += this.windDir * 58 * dt;
        const pushStep = this.windDir * 16 * dt;
        for (const n of [c.ragdoll.head, c.ragdoll.torsoTop, c.ragdoll.hip, c.ragdoll.hand, c.ragdoll.footL, c.ragdoll.footR]) {
          n.x += pushStep;
          n.oldX += pushStep * 0.85;
        }
      }
      if (
        c.weatherReactCooldown <= 0 &&
        !c.speech &&
        !c.collapsed &&
        !c.inAgony &&
        c.anesthesiaTimer <= 0 &&
        Math.random() < 0.009
      ) {
        c.weatherReactCooldown = 9 + Math.random() * 6;
        c.emotion = 'shocked';
        c.shockedTimer = 1.6;
        const pool = WEATHER_LINES[this.lang].wind;
        this.say(c, pool[Math.floor(Math.random() * pool.length)], 'alert', 2.6);
      }
      return;
    }
  }

  private getActiveConjunctivitisCount(): number {
    return this.characters.filter((o) => !o.removed && o.alive && o.hasConjunctivitis).length;
  }

  public infectWithConjunctivitis(
    c: Character,
    sourceType: 'spawn' | 'blink' | 'eye_irritant' = 'blink'
  ) {
    if (!c.alive || c.removed || c.hasConjunctivitis || this.getActiveConjunctivitisCount() >= 2) return;
    c.hasConjunctivitis = true;
    c.eyeBurnTimer = 0;
    c.policeTargetId = null;
    c.hostileToId = null;
    c.rescueTargetId = null;
    c.cprTargetId = null;
    c.livestreamTargetId = null;
    c.livestreaming = false;
    c.browsingPhone = false;
    c.backingAwayTimer = 0;
    c.neutralLeaveTimer = 0;
    c.shockedTimer = 0;
    if (c.isSwat) c.weapon = null;

    c.infectionHistory.push({
      sourceName:
        sourceType === 'eye_irritant'
          ? this.tr('Göz Yakıcı İğne', 'Eye Irritant Syringe')
          : this.tr('Kendiliğinden Kokonjivit (Bulaşıcı Değil)', 'Spontaneous Conjunctivitis (Non-Contagious)'),
      timeAgo: sourceType === 'spawn' ? this.tr('Başlangıçtan beri', 'Since spawn') : this.tr('Az önce', 'Just now'),
      desc:
        sourceType === 'eye_irritant'
          ? this.tr(
              'Göz yakıcı iğne sonrası kokonjivit gelişti — bulanık görme, bulaşıcı değil',
              'Developed conjunctivitis after eye irritant syringe — blurry vision, non-contagious'
            )
          : this.tr(
              'Göz kırpma / kendiliğinden kokonjivit ortaya çıktı — bulanık görme, bulaşıcı değildir',
              'Spontaneous conjunctivitis occurred — blurry vision, non-contagious'
            ),
    });

    if (sourceType !== 'spawn' && c.anesthesiaTimer <= 0) {
      soundEngine.playSniffle();
      this.say(
        c,
        this.tr('Gözlerim kıpkırmızı oldu, her şeyi bulanık görüyorum!', 'My eyes turned red, everything is blurry!'),
        'alert',
        2.8
      );
    }
    if (sourceType !== 'spawn') {
      this.logEvent(
        this.tr(
          `👁️ ${c.name} kokonjivit oldu (bulaşıcı değil, bulanık görüyor)!`,
          `👁️ ${c.name} developed conjunctivitis (non-contagious, blurry vision)!`
        ),
        'medical'
      );
    }
  }

  public infectWithFlu(
    c: Character,
    viaSputum = false,
    sourceId?: number,
    sourceType: 'weather' | 'sputum' | 'toilet' | 'syringe' = viaSputum ? 'sputum' : 'weather'
  ) {
    if (!c.alive || c.removed || c.hasFlu) return;
    c.hasFlu = true;
    c.fluTimer = 0;
    c.fluOnsetTimer = 0;
    c.fluCoughTimer = 1.2 + Math.random() * 2.0;
    c.fluVomitTimer = 4.5 + Math.random() * 4.0;
    c.fluSymptomTimer = 2.4 + Math.random() * 2.8;
    c.browsingPhone = false;
    c.emotion = 'sick';
    soundEngine.playSniffle();

    const carrier = sourceId !== undefined ? this.characters.find((o) => o.id === sourceId) : undefined;
    c.infectionHistory.push({
      sourceName:
        sourceType === 'syringe'
          ? this.tr('Grip İğnesi', 'Flu Syringe')
          : sourceType === 'toilet'
            ? this.tr('Kirli Tuvalet (5+ Kullanım)', 'Dirty Restroom (5+ Uses)')
            : viaSputum
              ? carrier?.name ?? this.tr('Enfekte Meyve Tükürüğü', 'Infected Fruit Sputum')
              : this.tr('Soğuk Hava / Yağmur', 'Cold Weather / Rain'),
      timeAgo: this.tr('Olay sırasında', 'During incident'),
      desc:
        sourceType === 'syringe'
          ? this.tr('Grip iğnesi ile 2 saniyede grip oldu', 'Infected with flu 2 seconds after flu syringe injection')
          : sourceType === 'toilet'
            ? this.tr('Temizlenmeyen kirli tuvaletten grip kaptı', 'Contracted flu from an uncleaned dirty restroom')
            : viaSputum
              ? this.tr('Grip virüsü enfekte tükürük yoluyla bulaştı', 'Flu virus transmitted via infected cough sputum')
              : this.tr('Soğuk hava nedeniyle grip kaptı', 'Contracted seasonal flu from cold exposure'),
    });

    if (sourceType === 'syringe') {
      this.say(
        c,
        this.tr('Hapşu!! Grip iğnesi yüzünden 2 saniyede grip oldum!', 'Achoo!! Caught the flu in 2 seconds from that syringe!'),
        'panic',
        3.0
      );
      this.logEvent(
        this.tr(`🦠 ${c.name} grip iğnesi sonrası grip oldu!`, `🦠 ${c.name} caught the flu from the flu syringe!`),
        'danger'
      );
    } else if (sourceType === 'toilet') {
      this.say(
        c,
        this.tr('IYY! Tuvalet temizlenmemiş, burada GRİP OLDUM!', 'EW! Dirty uncleaned toilet, I caught the FLU!'),
        'panic',
        3.2
      );
      this.logEvent(
        this.tr(`🦠 ${c.name} temizlenmeyen kirli tuvalete girip GRİP OLDU!`, `🦠 ${c.name} caught the FLU from the dirty restroom!`),
        'danger'
      );
    } else if (viaSputum) {
      this.say(
        c,
        this.tr('İğrenç! Tükürüğe değdim, bana da grip bulaştı!', 'Ew! I touched cough sputum, now I have the flu too!'),
        'panic',
        3.0
      );
      this.logEvent(
        this.tr(`${c.name} grip tükürüğüne değdi ve hastalandı!`, `${c.name} touched flu sputum and got infected!`),
        'danger'
      );
    } else {
      this.say(
        c,
        this.tr('Hapşu!! Grip oldum, burnum tıkandı!', 'Achoo!! Caught the flu, my nose is stuffed!'),
        'alert',
        3.0
      );
      this.logEvent(
        this.tr(`${c.name} soğuk havada grip oldu!`, `${c.name} caught the flu in the cold weather!`),
        'medical'
      );
    }
  }

  private applyFluEffects(c: Character, dt: number) {
    c.fluTimer += dt;
    if (c.toxicBurgerStage === 'none' && c.bleedingTimer <= 0 && !c.inAgony) {
      c.emotion = 'sick';
    }

    // 1. Coughing & spraying contagious sputum droplets
    c.fluCoughTimer -= dt;
    if (c.fluCoughTimer <= 0) {
      c.fluCoughTimer = 3.2 + Math.random() * 2.8;
      soundEngine.playCough();
      this.applyNodeImpulse(c.ragdoll.head, c.facing * 2.8, 1.5);
      this.applyNodeImpulse(c.ragdoll.torsoTop, c.facing * 1.5, 0.5);

      for (let i = 0; i < 4; i++) {
        this.particles.push({
          x: c.ragdoll.head.x + c.facing * 15,
          y: c.ragdoll.head.y + 6,
          vx: c.facing * (70 + Math.random() * 95),
          vy: -35 + Math.random() * 55,
          size: 5,
          color: i % 2 === 0 ? '#d9f99d' : '#bef264',
          life: 8.5,
          maxLife: 8.5,
          gravity: 640,
          sticky: true,
          puddle: true,
          contagiousFlu: true,
          fluOwnerId: c.id,
        });
      }

      if (!c.speech) {
        const coughLines =
          this.lang === 'en'
            ? ['*Cough cough!* My throat hurts!', '*HACK!* Good thing I have my tissue!']
            : ['*Öhö öhö!* Boğazım çok kötü!', '*ÖHÖ!* Mendilim olmasa halim harap!'];
        this.say(c, coughLines[Math.floor(Math.random() * coughLines.length)], 'alert', 2.4);
      }
    }

    // 2. Nausea & vomiting from flu
    c.fluVomitTimer -= dt;
    if (c.fluVomitTimer <= 0) {
      c.fluVomitTimer = 8.5 + Math.random() * 5.0;
      soundEngine.playVomit();
      for (let k = 0; k < 5; k++) {
        this.particles.push({
          x: c.ragdoll.head.x + c.facing * 16,
          y: c.ragdoll.head.y + 8,
          vx: c.facing * (65 + Math.random() * 85),
          vy: -30 + Math.random() * 55,
          size: 5,
          color: Math.random() > 0.35 ? '#84cc16' : '#eab308',
          life: 5.0,
          maxLife: 5.0,
          gravity: 700,
          sticky: true,
        });
      }
      this.say(
        c,
        this.tr('Öğğğ! Midem bulanıyor, çok halsizim!', 'Ughh! Vomiting, I feel so weak!'),
        'panic',
        2.6
      );
    }

    // 3. Stuffy nose & heavy fatigue comments
    c.fluSymptomTimer -= dt;
    if (c.fluSymptomTimer <= 0) {
      c.fluSymptomTimer = 5.5 + Math.random() * 4.5;
      soundEngine.playSniffle();
      if (!c.speech) {
        const lines =
          this.lang === 'en'
            ? [
                '*Sniffle!* My nose is totally blocked!',
                'So exhausted... no strength left at all...',
                'Nose stuffed up, can barely breathe!',
              ]
            : [
                '*Burnunu çeker* Burnum tamamen tıkandı!',
                'Çok yorgunum, ayakta duracak halim kalmadı...',
                'Burnum tıkalı, nefes alamıyorum... *hapşu!*',
              ];
        this.say(c, lines[Math.floor(Math.random() * lines.length)], 'alert', 2.6);
      }
    }

    // 4. Severe fatigue collapse from flu -> lowers consciousness to 10% & dispatches ambulance!
    if (
      c.fluTimer > 14 &&
      !c.collapsed &&
      c.kind !== 'police' &&
      c.kind !== 'paramedic'
    ) {
      c.collapsed = true;
      c.emotion = 'sick';
      this.say(
        c,
        this.tr('Çok yorgun düştüm... ambulans lütfen...', 'Collapsed from exhaustion... ambulance please...'),
        'panic',
        3.0
      );
      this.logEvent(
        this.tr(`${c.name} ağır gripten yorgun düşüp bayıldı! Ambulans çağrıldı.`, `${c.name} collapsed from severe flu fatigue! Ambulance dispatched.`),
        'medical'
      );
      this.dispatchAmbulance(c);
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    ctx.imageSmoothingEnabled = false;
    const w = this.width;
    const h = this.height;
    const floorY = this.floorY();

    const hour = ((this.timeOfDay % 24) + 24) % 24;
    // Compute daylight curve (0 = deep night, 1 = bright noon)
    const dayAmount =
      hour >= 7 && hour <= 16.5
        ? 1
        : hour >= 5 && hour < 7
          ? (hour - 5) / 2
          : hour > 16.5 && hour <= 20
            ? 1 - (hour - 16.5) / 3.5
            : 0;
    const dawnGlow = hour >= 5 && hour <= 7.8 ? Math.sin(((hour - 5) / 2.8) * Math.PI) : 0;
    const duskGlow = hour >= 16.8 && hour <= 20.2 ? Math.sin(((hour - 16.8) / 3.4) * Math.PI) : 0;

    let skyColors: [string, string, string];
    if (this.weather === 'tornado') {
      skyColors = dayAmount > 0.4 ? ['#1e1b4b', '#334155', '#475569'] : ['#090d16', '#1e1b4b', '#1e293b'];
    } else if (this.weather === 'acid_rain') {
      skyColors = dayAmount > 0.4 ? ['#1a2e12', '#365314', '#1a1109'] : ['#0b1309', '#1b200d', '#110b06'];
    } else if (this.weather === 'snow') {
      skyColors = dayAmount > 0.4 ? ['#475569', '#94a3b8', '#cbd5e1'] : ['#0b1322', '#182436', '#0e1726'];
    } else if (this.weather === 'rain') {
      skyColors = dayAmount > 0.4 ? ['#1e293b', '#475569', '#334155'] : ['#080f1c', '#111c2d', '#09101c'];
    } else if (this.weather === 'fog') {
      skyColors = dayAmount > 0.4 ? ['#475569', '#64748b', '#94a3b8'] : ['#111827', '#1f2937', '#172030'];
    } else if (this.weather === 'wind') {
      skyColors = dayAmount > 0.4 ? ['#0f766e', '#38bdf8', '#cbd5e1'] : ['#082f49', '#0f172a', '#1e293b'];
    } else if (duskGlow > 0.35) {
      skyColors = ['#1e1b4b', '#be123c', '#f97316'];
    } else if (dawnGlow > 0.35) {
      skyColors = ['#1e293b', '#0284c7', '#fb923c'];
    } else if (dayAmount > 0.5) {
      skyColors = ['#1d4ed8', '#38bdf8', '#bae6fd'];
    } else {
      skyColors = ['#040712', '#0f172a', '#172554'];
    }

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, skyColors[0]);
    skyGrad.addColorStop(0.65, skyColors[1]);
    skyGrad.addColorStop(1, skyColors[2]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Night Stars & Moon: Guaranteed visible every night!
    const nightAlpha = Math.max(0, 1 - dayAmount * 1.15);
    const isNight = !this.isDaytime() || hour >= 17.5 || hour < 5.5 || nightAlpha > 0.08;

    // Procedural Moon Movement: Exact 30-second night cycle trajectory from screen left to right
    const nightProgress = (this.nightCycleTimer % 30.0) / 30.0;
    const mR = 26;
    // Moves slowly and smoothly from the left of the screen to the right
    const mx = Math.round(w * 0.04 + nightProgress * (w * 0.92));
    // Parabolic celestial arc climbing to mid-sky at 15s and descending on the right at 30s
    const my = Math.round(h * 0.38 - Math.sin(nightProgress * Math.PI) * (h * 0.24));

    if (isNight) {
      for (let i = 0; i < 48; i++) {
        const sx = (i * 197 + 43) % w;
        const sy = (i * 89 + 29) % (h * 0.58);
        const twinkle = 0.4 + 0.6 * Math.sin(this.time * 2.8 + i * 1.3);
        const sAlpha = Math.max(0.45, nightAlpha) * twinkle;
        ctx.fillStyle = `rgba(248, 250, 252, ${sAlpha.toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
      }
      this.renderMoonDisc(ctx, mx, my, mR);
    }

    // Daytime Pixel Sun (Güneş tamamen sarı, dönen ışınlar ve akşam ışıkları)
    const isDay = this.isDaytime() && dayAmount > 0.05 && this.weather !== 'acid_rain';
    if (isDay) {
      const sunT = Math.max(0, Math.min(1, (hour - 5.0) / 15.0));
      const sunX = Math.round(w * (0.10 + sunT * 0.80));
      const sunY = Math.round(h * (0.42 - Math.sin(sunT * Math.PI) * 0.30));
      const eveningGlow = hour >= 16.2 && hour <= 20.2 ? Math.sin(((hour - 16.2) / 4.0) * Math.PI) : 0;
      const sR = 23; // Sun circular disc radius

      ctx.save();

      // 1. Akşam olurken güneşin sağından ve solundan parlak sarı/altın ışıklar çıksın (Sunset / Evening Beams)
      if (eveningGlow > 0.04) {
        const beamLen = Math.round(180 + eveningGlow * 220);
        for (let b = 14; b < beamLen; b += 8) {
          const tProgress = b / beamLen;
          const beamHalfH = Math.max(1, Math.round(7 * (1 - tProgress * 0.85)));
          // Outer yellow flare band
          ctx.fillStyle = `rgba(250, 204, 21, ${(0.48 * eveningGlow * (1 - tProgress * 0.8)).toFixed(2)})`;
          ctx.fillRect(sunX - b - 8, sunY - beamHalfH, 8, beamHalfH * 2);
          ctx.fillRect(sunX + b, sunY - beamHalfH, 8, beamHalfH * 2);

          // Intense core golden-yellow beam
          const coreHalfH = Math.max(1, Math.round(3 * (1 - tProgress * 0.75)));
          ctx.fillStyle = `rgba(253, 224, 71, ${(0.78 * eveningGlow * (1 - tProgress * 0.65)).toFixed(2)})`;
          ctx.fillRect(sunX - b - 8, sunY - coreHalfH, 8, coreHalfH * 2);
          ctx.fillRect(sunX + b, sunY - coreHalfH, 8, coreHalfH * 2);

          // Center bright yellow laser flare
          if (tProgress < 0.65) {
            ctx.fillStyle = `rgba(254, 240, 138, ${(0.92 * eveningGlow * (1 - tProgress / 0.65)).toFixed(2)})`;
            ctx.fillRect(sunX - b - 8, sunY - 1, 8, 2);
            ctx.fillRect(sunX + b, sunY - 1, 8, 2);
          }
        }
      }

      // 2. Soft outer shimmering corona aura (Tamamen sarı)
      for (let dy = -sR - 8; dy <= sR + 8; dy += 2) {
        const auraSpan = Math.round(Math.sqrt(Math.max(0, (sR + 8) * (sR + 8) - dy * dy)));
        ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
        ctx.fillRect(sunX - auraSpan, sunY + dy, auraSpan * 2, 2);
      }

      // 3. Güneş yuvarlak olsun (Tamamen sarı pixel sun)
      for (let dy = -sR; dy <= sR; dy++) {
        const dx = Math.round(Math.sqrt(Math.max(0, sR * sR - dy * dy)));
        if (dx <= 0) continue;
        const distRatio = Math.abs(dy) / sR;
        // Tamamen sarı tonları (#fef08a, #fde047, #facc15, #eab308)
        const col = distRatio < 0.38 ? '#fef08a' : distRatio < 0.72 ? '#fde047' : '#facc15';
        ctx.fillStyle = col;
        ctx.fillRect(sunX - dx, sunY + dy, dx * 2, 1);
      }

      // 4. Parlak bir şekilde etrafında dönsün (Tamamen sarı dönen çizgiler / ışınlar)
      const rayCount = 16;
      const spin = this.time * 0.95;
      for (let r = 0; r < rayCount; r++) {
        const ang = spin + (r * Math.PI * 2) / rayCount;
        const pulse = Math.sin(this.time * 4.2 + r * 1.4);
        const rayLen = Math.round(8 + pulse * 6);
        const rStart = sR + 2;
        const rEnd = rStart + rayLen;

        for (let dr = rStart; dr <= rEnd; dr += 3) {
          const rx = Math.round(sunX + Math.cos(ang) * dr);
          const ry = Math.round(sunY + Math.sin(ang) * dr);
          ctx.fillStyle = r % 2 === 0 ? '#fde047' : '#facc15';
          ctx.fillRect(rx - 1, ry - 1, 3, 3);
        }
      }

      // 5. Orbiting sparkling solar flares/particles orbiting around the sun (Tamamen sarı)
      for (let p = 0; p < 8; p++) {
        const pAng = -spin * 1.35 + (p * Math.PI * 2) / 8;
        const pDist = sR + 6 + (p % 3) * 4;
        const px = Math.round(sunX + Math.cos(pAng) * pDist);
        const py = Math.round(sunY + Math.sin(pAng) * pDist);
        ctx.fillStyle = p % 2 === 0 ? '#fde047' : '#facc15';
        ctx.fillRect(px, py, 2, 2);
      }

      ctx.restore();
    }

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.camX, -this.camY);

    const spanStart = this.worldMinX - 600;
    const spanEnd = this.worldMaxX + 600;
    const halfViewW = (w / Math.max(0.15, this.zoom)) * 0.65;
    const visStart = Math.max(spanStart, Math.floor((this.camX - halfViewW) / 96) * 96 - 192);
    const visEnd = Math.min(spanEnd, Math.ceil((this.camX + halfViewW) / 96) * 96 + 192);

    // Procedural multi-tier pixel clouds
    const cloudSpan = Math.max(1200, visEnd - visStart + 600);
    const cloudBaseAlpha = dayAmount > 0.45 ? 0.65 : 0.22;
    for (let i = 0; i < 9; i++) {
      const speed = 10 + (i % 4) * 4;
      const cx = Math.round(((i * 240 + this.time * speed - visStart + 240) % cloudSpan) + visStart - 240);
      const cy = 42 + (i % 4) * 36;
      // Procedural tiered puff widths and heights based on cloud index
      const wBase = 72 + ((i * 19) % 36);
      const p1W = Math.round(wBase * 0.42);
      const p2W = Math.round(wBase * 0.58);
      const p3W = Math.round(wBase * 0.38);
      const p1H = 16 + (i % 3) * 3;
      const p2H = 22 + ((i + 1) % 3) * 4;
      const p3H = 14 + (i % 2) * 4;

      // Bottom shadow tier (gives procedural 3D volume to clouds)
      ctx.fillStyle = dayAmount > 0.45 ? `rgba(148, 163, 184, ${(cloudBaseAlpha * 0.45).toFixed(2)})` : `rgba(30, 41, 59, ${(cloudBaseAlpha * 0.5).toFixed(2)})`;
      ctx.fillRect(cx - 4, cy + 12, wBase + 8, 8);

      // Mid-tone cloud body
      ctx.fillStyle = dayAmount > 0.45 ? `rgba(241, 245, 249, ${(cloudBaseAlpha * 0.85).toFixed(2)})` : `rgba(148, 163, 184, ${(cloudBaseAlpha * 0.6).toFixed(2)})`;
      // Left puff
      ctx.fillRect(cx, cy - p1H + 16, p1W, p1H);
      // Center tall puff
      ctx.fillRect(cx + Math.round(p1W * 0.6), cy - p2H + 16, p2W, p2H);
      // Right puff
      ctx.fillRect(cx + Math.round(p1W * 0.6) + Math.round(p2W * 0.6), cy - p3H + 16, p3W, p3H);
      // Cloud horizontal connector deck
      ctx.fillRect(cx - 2, cy + 2, wBase + 4, 12);

      // Bright pillowy top highlight caps
      ctx.fillStyle = dayAmount > 0.45 ? `rgba(255, 255, 255, ${(cloudBaseAlpha * 0.95).toFixed(2)})` : `rgba(226, 232, 240, ${(cloudBaseAlpha * 0.8).toFixed(2)})`;
      ctx.fillRect(cx + 4, cy - p1H + 16, p1W - 8, 4);
      ctx.fillRect(cx + Math.round(p1W * 0.6) + 4, cy - p2H + 16, p2W - 8, 5);
      ctx.fillRect(cx + Math.round(p1W * 0.6) + Math.round(p2W * 0.6) + 3, cy - p3H + 16, p3W - 6, 4);
    }

    // Distant Pixel Buildings (viewport-culled for 60fps in Infinite Plaza)
    ctx.fillStyle = '#162032';
    for (let bx = visStart; bx < visEnd; bx += 96) {
      const hash = Math.abs(bx * 37);
      const bh = 70 + (hash % 110);
      ctx.fillRect(bx + 4, floorY - bh, 84, bh);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
      for (let wy = floorY - bh + 14; wy < floorY - 22; wy += 22) {
        ctx.fillRect(bx + 16, wy, 10, 10);
        ctx.fillRect(bx + 38, wy, 10, 10);
        ctx.fillRect(bx + 60, wy, 10, 10);
      }
      ctx.fillStyle = '#162032';
    }

    // Fruit Plaza Scenery (both standalone 'plaza' and connected stop on 'train_station')
    if (this.mapId === 'plaza') {
      this.drawPlazaScenery(ctx, floorY, 0);
    } else if (this.mapId === 'train_station') {
      this.drawTrainStationWorld(ctx, floorY, visStart, visEnd);
      this.drawPlazaScenery(ctx, floorY, 12000);
      this.drawTrainInterior(ctx, floorY);
    }

    // Store Map Building, Warm Interior, Stocked Aisles & Checkout Desk!
    if (this.mapId === 'store') {
      const sx = this.storeMinX;
      const sw = this.storeMaxX - this.storeMinX;
      const roofY = floorY - this.storeHeight;

      // Warm cream-slate interior store back wall
      ctx.fillStyle = '#292320';
      ctx.fillRect(sx, roofY, sw, this.storeHeight);

      // Subtle cozy interior wall tiles
      ctx.fillStyle = '#332b27';
      for (let ty = roofY + 24; ty < floorY - 24; ty += 36) {
        ctx.fillRect(sx + 8, ty, sw - 16, 2);
      }

      // Warm overhead heater & fluorescent ceiling glow
      const warmGlow = ctx.createLinearGradient(0, roofY, 0, floorY);
      warmGlow.addColorStop(0, 'rgba(251, 191, 36, 0.16)');
      warmGlow.addColorStop(0.55, 'rgba(251, 146, 60, 0.08)');
      warmGlow.addColorStop(1, 'rgba(251, 146, 60, 0.02)');
      ctx.fillStyle = warmGlow;
      ctx.fillRect(sx, roofY, sw, this.storeHeight);

      // Hanging ceiling light bars
      for (const lampX of [360, 560, 760, 960, 1120]) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(lampX - 2, roofY + 12, 4, 14);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(lampX - 38, roofY + 26, 76, 8);
        ctx.fillStyle = 'rgba(254, 243, 199, 0.14)';
        ctx.fillRect(lampX - 54, roofY + 34, 108, 22);
      }

      // Wall radiator heater near center wall showing warm indoor heating
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(896, floorY - 54, 54, 42);
      ctx.fillStyle = '#ea580c';
      for (let rx = 902; rx < 944; rx += 8) {
        ctx.fillRect(rx, floorY - 48, 4, 30);
      }
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fdba74';
      ctx.fillText('25°C', 923, floorY - 60);

      // Left & Right Storefront Windows & Open Sliding Glass Doors
      ctx.fillStyle = 'rgba(125, 211, 252, 0.10)';
      ctx.fillRect(sx + 6, roofY + 46, 56, 258);
      ctx.fillRect(this.storeMaxX - 62, roofY + 46, 56, 258);
      // Door frames (open exit on both sides!)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx, roofY, 10, 118);
      ctx.fillRect(this.storeMaxX - 10, roofY, 10, 118);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sx + 10, roofY + 94, 48, 6);
      ctx.fillRect(this.storeMaxX - 58, roofY + 94, 48, 6);
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(this.lang === 'en' ? 'EXIT' : 'ÇIKIŞ', sx + 34, roofY + 86);
      ctx.fillText(this.lang === 'en' ? 'EXIT' : 'ÇIKIŞ', this.storeMaxX - 34, roofY + 86);

      // 4 Grocery Store Aisles (Reonlar) holding chips!
      const aisleXs = [345, 505, 665, 825];
      for (let i = 0; i < aisleXs.length; i++) {
        const ax = aisleXs[i];
        // Backboard & metal uprights
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(ax - 44, floorY - 216, 88, 216);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(ax - 44, floorY - 216, 6, 216);
        ctx.fillRect(ax + 38, floorY - 216, 6, 216);
        // Header aisle sign
        ctx.fillStyle = i % 2 === 0 ? '#e11d48' : '#0284c7';
        ctx.fillRect(ax - 40, floorY - 228, 80, 16);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.lang === 'en' ? `CHIPS ${i + 1}` : `CİPS ${i + 1}`, ax, floorY - 217);
        // 3 Shelf planks
        for (const sy of [floorY - 172, floorY - 112, floorY - 52]) {
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(ax - 42, sy, 84, 7);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(ax - 32, sy + 2, 16, 4);
          ctx.fillRect(ax + 16, sy + 2, 16, 4);
        }
      }

      // Store Checkout Counter & Cash Register (Kasa)
      ctx.fillStyle = '#047857';
      ctx.fillRect(995, floorY - 62, 142, 62);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(991, floorY - 68, 150, 10); // counter top
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(1002, floorY - 72, 66, 6); // conveyor belt
      // Pixel Cash Register & Monitor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(1082, floorY - 90, 42, 22);
      ctx.fillStyle = '#334155';
      ctx.fillRect(1092, floorY - 112, 26, 22);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(1096, floorY - 108, 18, 12); // glowing register screen
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.lang === 'en' ? 'CHECKOUT' : 'KASA', 1066, floorY - 34);

      // Rooftop Slab & Glowing Store Signboard
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx - 18, roofY - 16, sw + 36, 18);
      ctx.fillStyle = '#059669';
      ctx.fillRect(sx - 18, roofY - 22, sw + 36, 8);
      // Storefront Sign
      const signX = sx + sw * 0.5;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(signX - 150, roofY - 64, 300, 40);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.strokeRect(signX - 150, roofY - 64, 300, 40);
      ctx.font = 'bold 20px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(this.lang === 'en' ? 'FRUIT MART · 24H' : 'MEYVE MARKET · 24H', signX, roofY - 37);
    }

    // 4-Story Super Tall Skyscraper Tower Map: 5000km High-rise Structure & Elevator
    if (this.mapId === 'tower') {
      const tx = this.towerMinX;
      const tw = this.towerMaxX - this.towerMinX;
      const f1Y = this.getTowerFloorY(1);
      const roofY = floorY - this.towerHeight;

      ctx.fillStyle = '#090d16';
      ctx.fillRect(tx, roofY, tw, this.towerHeight);

      for (let fy = f1Y; fy >= roofY; fy -= this.towerFloorGap) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(tx, fy - 180, tw, 180);
        ctx.fillStyle = '#334155';
        ctx.fillRect(tx, fy - 186, tw, 6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(tx, fy - 189, tw, 3);
        for (let wx = tx + 35; wx < tx + tw - 35; wx += 95) {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.14)';
          ctx.fillRect(wx, fy - 165, 65, 145);
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(wx, fy - 165, 65, 145);
        }
      }

      const shaftX = this.elevatorMinX;
      const shaftW = this.elevatorMaxX - this.elevatorMinX;

      // Solid Upper Floor Slabs (Floors 2, 3, 4) leaving Elevator Shaft open!
      for (const fl of [2, 3, 4] as const) {
        const upperY = this.getTowerFloorY(fl);
        ctx.fillStyle = '#475569';
        ctx.fillRect(tx, upperY, shaftX - tx, 14);
        ctx.fillRect(this.elevatorMaxX, upperY, this.towerMaxX - this.elevatorMaxX, 14);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(tx, upperY, shaftX - tx, 4);
        ctx.fillRect(this.elevatorMaxX, upperY, this.towerMaxX - this.elevatorMaxX, 4);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tx + 18, upperY - 24, 96, 18);
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#bae6fd';
        ctx.fillText(this.lang === 'en' ? `FLOOR ${fl}` : `KAT ${fl}`, tx + 66, upperY - 11);
      }

      ctx.fillStyle = '#020617';
      ctx.fillRect(shaftX, roofY + 10, shaftW, this.towerHeight - 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(shaftX + 10, roofY + 10, shaftW - 20, this.towerHeight - 10);

      ctx.fillStyle = '#64748b';
      ctx.fillRect(shaftX + 12, roofY + 12, 6, this.towerHeight - 12);
      ctx.fillRect(this.elevatorMaxX - 18, roofY + 12, 6, this.towerHeight - 12);
      const cabTopY = this.elevatorY - 128;
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(shaftX + shaftW * 0.5 - 2, roofY + 10, 4, Math.max(0, cabTopY - (roofY + 10)));

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(shaftX + 4, cabTopY, shaftW - 8, 128);
      ctx.strokeStyle = this.elevatorHasFruit ? '#4ade80' : '#facc15';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(shaftX + 4, cabTopY, shaftW - 8, 128);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
      ctx.fillRect(shaftX + 12, cabTopY + 18, shaftW - 24, 96);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(shaftX + 24, cabTopY + 6, shaftW - 48, 5);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(shaftX + 2, this.elevatorY - 4, shaftW - 4, 8);
      ctx.fillStyle = '#020617';
      ctx.fillRect(shaftX + 8, cabTopY - 22, shaftW - 16, 18);
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.elevatorHasFruit ? '#4ade80' : '#facc15';
      const waitTxt = this.elevatorWaitTimer > 0 ? ` · ${this.elevatorWaitTimer.toFixed(1)}s` : '';
      ctx.fillText(`KULE KAT ${this.elevatorFloor}${waitTxt}`, shaftX + shaftW * 0.5, cabTopY - 9);

      ctx.fillStyle = '#334155';
      ctx.fillRect(tx + tw * 0.5 - 20, roofY - 80, 40, 80);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(tx + tw * 0.5 - 6, roofY - 180, 12, 100);
      ctx.fillStyle = Math.floor(this.time * 3.5) % 2 === 0 ? '#ef4444' : '#f87171';
      ctx.beginPath();
      ctx.arc(tx + tw * 0.5, roofY - 186, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.lang === 'en' ? 'SKYSCRAPER TOWER · 5000KM' : 'GÖKDELEN KULE · 5000KM', tx + tw * 0.5, roofY - 40);
    }

    // Redesigned Multi-Step Descending Staircase Arena Map (20 steps from high top balcony down to ground!)
    if (this.mapId === 'stairs') {
      const balX = 60;
      const balW = 280;
      const topY = floorY - 460;

      // Top Balcony Structure + Under-stair Support Wall
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(balX, topY, balW, floorY - topY);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(balX, topY, balW, 24);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(balX, topY, balW, 5);
      // Support arch pillars underneath balcony
      ctx.fillStyle = '#334155';
      ctx.fillRect(balX + 18, topY + 24, 24, floorY - (topY + 24));
      ctx.fillRect(balX + balW - 42, topY + 24, 24, floorY - (topY + 24));

      // Top Balcony Guardrail on left & back edge
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(balX + 4, topY - 44, balW - 36, 4);
      for (let gx = balX + 8; gx <= balX + balW - 40; gx += 48) {
        ctx.fillRect(gx, topY - 44, 4, 44);
      }

      // 20 Descending Concrete/Marble Steps with Amber/Cyan Safety Strips!
      for (let i = 0; i < 20; i++) {
        const sx = 340 + i * 46;
        const sy = topY + (i + 1) * 23;
        const sh = floorY - sy;
        ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#273549';
        ctx.fillRect(sx, sy, 46, Math.max(4, sh));
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, sy, 46, Math.max(4, sh));
        // Anti-slip step tread lip
        ctx.fillStyle = i % 5 === 0 ? '#facc15' : '#38bdf8';
        ctx.fillRect(sx, sy, 46, 4);
      }

      // Diagonal Steel Handrail & Vertical Balusters along the staircase
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(340, topY - 38);
      ctx.lineTo(1260, floorY - 38);
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      for (let i = 0; i <= 20; i += 2) {
        const rx = 340 + i * 46;
        const ry = topY + i * 23;
        ctx.fillRect(rx - 1.5, ry - 38, 3, 38);
      }

      // Caution Slippery Stairs Sign
      ctx.fillStyle = '#facc15';
      ctx.fillRect(145, topY - 76, 175, 24);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.lang === 'en' ? '⚠️ SLIPPERY STAIRS!' : '⚠️ KAYGAN MERDİVEN!', 232, topY - 60);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 16px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.lang === 'en' ? 'STAIRS ARENA · 20 DESCENDING STEPS' : '20 BASAMAKLI MERDİVEN HARİTASI', 760, floorY - 515);
    }

    // Streamer Lemon's House Map / Connected House Zone (relative to hx = this.houseMinX!)
    if (this.hasHouseZone()) {
      const hx = this.houseMinX;
      const hw = this.houseMaxX - this.houseMinX;
      const roofY = floorY - this.houseHeight;
      const lemon = this.characters.find((c) => !c.removed && c.isStreamerLemon);
      const lemonDead = Boolean(lemon && !lemon.alive);

      // Cozy Bedroom Wallpaper Back Wall
      ctx.fillStyle = '#1e1b2e';
      ctx.fillRect(hx, roofY, hw, this.houseHeight);
      ctx.fillStyle = '#27233a';
      for (let wx = hx + 20; wx < this.houseMaxX - 16; wx += 48) {
        ctx.fillRect(wx, roofY + 14, 18, this.houseHeight - 24);
      }

      // Purple/Cyan RGB Streamer Wall LED Strip + Gaming Poster
      ctx.fillStyle = this.housePanicTimer > 0 || lemonDead ? '#ef4444' : '#a855f7';
      ctx.fillRect(hx + 24, roofY + 26, hw - 48, 4);
      ctx.fillStyle = '#334155';
      ctx.fillRect(hx + 115, roofY + 56, 78, 92);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(hx + 122, roofY + 63, 64, 78);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LEMON', hx + 154, roofY + 98);
      ctx.fillText('LIVE', hx + 154, roofY + 114);

      // Kitchenette Counter & Stove (left side inside house, x = hx + 82..165)
      const stoveX = hx + 115;
      ctx.fillStyle = '#334155';
      ctx.fillRect(stoveX - 36, floorY - 46, 72, 46);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(stoveX - 38, floorY - 50, 76, 6);
      // Oven glass & burner knobs
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(stoveX - 24, floorY - 34, 48, 24);
      ctx.fillStyle = lemon?.lemonActivity === 'cooking' ? '#f97316' : '#1e293b';
      ctx.fillRect(stoveX - 18, floorY - 30, 36, 16);
      // Cooking Pot on Stove
      ctx.fillStyle = '#64748b';
      ctx.fillRect(stoveX - 14, floorY - 66, 28, 16);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(stoveX - 16, floorY - 69, 32, 4);
      if (lemon?.lemonActivity === 'cooking') {
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(stoveX - 10, floorY - 52, 20, 3);
      }

      // Bedroom Window on Left/Center showing outdoor sky
      ctx.fillStyle = '#0ea5e9';
      ctx.globalAlpha = this.isDaytime() ? 0.35 : 0.14;
      ctx.fillRect(hx + 345, roofY + 52, 108, 86);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.strokeRect(hx + 345, roofY + 52, 108, 86);
      ctx.beginPath();
      ctx.moveTo(hx + 399, roofY + 52);
      ctx.lineTo(hx + 399, roofY + 138);
      ctx.moveTo(hx + 345, roofY + 95);
      ctx.lineTo(hx + 453, roofY + 95);
      ctx.stroke();

      // Cozy Rug Under Gaming Setup
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(hx + 225, floorY - 5, 290, 6);

      // Left Front Doorway Frame + Side Walls (solid unless broken)
      ctx.fillStyle = '#475569';
      ctx.fillRect(hx, floorY - 110, 8, 110);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(hx + 8, floorY - 108, 22, 108);
      if (!this.houseLeftWallBroken) {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(hx - 4, roofY, 14, this.houseHeight - 108);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(hx - 2, roofY + 6, 10, this.houseHeight - 120);
      } else {
        ctx.fillStyle = '#475569';
        ctx.fillRect(hx - 4, floorY - 135, 14, 28);
      }

      if (!this.houseRightWallBroken) {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(this.houseMaxX - 10, roofY, 14, this.houseHeight);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(this.houseMaxX - 8, roofY + 6, 10, this.houseHeight - 12);
      } else {
        ctx.fillStyle = '#475569';
        ctx.fillRect(this.houseMaxX - 10, floorY - 58, 14, 58);
      }

      // Cracks overlay on interior wall when damaged
      if (this.houseStructuralHp < 95 && !this.houseRoofCollapsed) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(hx + 180, roofY + 8);
        ctx.lineTo(hx + 205, roofY + 46);
        ctx.lineTo(hx + 190, roofY + 86);
        ctx.moveTo(this.houseMaxX - 160, roofY + 10);
        ctx.lineTo(this.houseMaxX - 182, roofY + 58);
        ctx.stroke();
      }

      // Gaming Chair (at chairX = hx + 300)
      const chairX = hx + 300;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(chairX - 16, floorY - 82, 12, 58);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(chairX - 14, floorY - 78, 5, 48);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(chairX - 16, floorY - 26, 36, 10);
      ctx.fillRect(chairX - 2, floorY - 16, 6, 16);
      ctx.fillRect(chairX - 16, floorY - 4, 34, 4);

      // Gaming Desk & PC Tower (desk at hx + 335 .. hx + 520)
      ctx.fillStyle = '#334155';
      ctx.fillRect(hx + 335, floorY - 46, 185, 10);
      ctx.fillRect(hx + 340, floorY - 36, 10, 36);
      ctx.fillRect(hx + 504, floorY - 36, 10, 36);
      ctx.fillStyle = this.housePanicTimer > 0 || lemonDead ? '#ef4444' : '#38bdf8';
      ctx.fillRect(hx + 336, floorY - 38, 183, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(hx + 344, floorY - 50, 36, 4);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(hx + 346, floorY - 49, 32, 2);
      // PC Tower
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(hx + 456, floorY - 94, 34, 48);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hx + 458, floorY - 90, 30, 40);
      ctx.fillStyle = this.housePanicTimer > 0 || lemonDead ? '#ef4444' : '#22d3ee';
      ctx.fillRect(hx + 464, floorY - 82, 12, 12);
      ctx.fillRect(hx + 464, floorY - 64, 12, 10);

      // Stand Pole holding Dual Monitors
      ctx.fillStyle = '#475569';
      ctx.fillRect(hx + 398, floorY - 182, 6, 136);

      // BOTTOM MONITOR: Main Gaming / Mukbang Screen (freezes on exact frame when Lemon dies!)
      const gmX = hx + 358;
      const gmY = floorY - 106;
      const gmW = 86;
      const gmH = 52;
      const gt = this.houseGameAnimTime;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gmX - 3, gmY - 3, gmW + 6, gmH + 6);
      ctx.strokeStyle = lemonDead ? '#ef4444' : '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(gmX - 3, gmY - 3, gmW + 6, gmH + 6);

      if (lemon?.lemonActivity === 'mukbang' && !lemonDead) {
        // Mukbang Livestream Frame
        ctx.fillStyle = '#451a03';
        ctx.fillRect(gmX, gmY, gmW, gmH);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(gmX, gmY + gmH - 14, gmW, 14);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(gmX + 28, gmY + 26, 30, 12);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(gmX + 32, gmY + 22, 22, 6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gmX + 4, gmY + 4, 16, 14);
        ctx.font = 'bold 7px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.fillText('MUKBANG', gmX + 52, gmY + 13);
      } else {
        const gameMode = this.houseGameType % 5;
        if (gameMode === 1 || gameMode === 4) {
          // Shooter FPS / Tactical Gun Game
          ctx.fillStyle = gameMode === 1 ? '#1e293b' : '#14532d';
          ctx.fillRect(gmX, gmY, gmW, gmH);
          ctx.fillStyle = '#334155';
          ctx.fillRect(gmX, gmY + 28, gmW, 24);
          const enemyX = gmX + 18 + Math.abs(Math.sin(gt * 1.9)) * 46;
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(enemyX, gmY + 14, 10, 16);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(gmX + 60, gmY + 34, 24, 12); // gun barrel
          if (Math.sin(gt * 14) > 0.65) {
            ctx.fillStyle = '#fde047';
            ctx.fillRect(gmX + 54, gmY + 32, 8, 8); // muzzle flash
          }
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 1;
          ctx.strokeRect(enemyX - 2, gmY + 12, 14, 20);
        } else if (gameMode === 2) {
          // Turbo Pixel Racing
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(gmX, gmY, gmW, gmH);
          ctx.fillStyle = '#475569';
          ctx.fillRect(gmX + 14, gmY, gmW - 28, gmH);
          ctx.fillStyle = '#facc15';
          const roadOff = (gt * 48) % 16;
          for (let ry = gmY - 12 + roadOff; ry < gmY + gmH; ry += 16) {
            ctx.fillRect(gmX + 41, ry, 4, 8);
          }
          ctx.fillStyle = '#e11d48';
          ctx.fillRect(gmX + 34 + Math.sin(gt * 3) * 14, gmY + 34, 14, 14);
        } else if (gameMode === 3) {
          // Space Shooter
          ctx.fillStyle = '#020617';
          ctx.fillRect(gmX, gmY, gmW, gmH);
          const shipX = gmX + 16 + Math.abs(Math.sin(gt * 2.2)) * 50;
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(shipX, gmY + 40, 12, 8);
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(gmX + 20, gmY + 10, 10, 8);
          ctx.fillRect(gmX + 54, gmY + 12, 10, 8);
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(shipX + 5, gmY + 24 - ((gt * 50) % 16), 3, 8);
        } else {
          // Platformer
          ctx.fillStyle = '#0c4a6e';
          ctx.fillRect(gmX, gmY, gmW, gmH);
          const gamePx = (gt * 42) % (gmW - 14);
          ctx.fillStyle = '#15803d';
          ctx.fillRect(gmX, gmY + gmH - 10, gmW, 10);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(gmX + 14, gmY + gmH - 22 - Math.abs(Math.sin(gt * 5)) * 10, 10, 12);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(gmX + gmW - 10 - gamePx * 0.75, gmY + gmH - 20, 9, 10);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(gmX + 42, gmY + 12, 6, 6);
        }
        // Webcam facecam corner
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(gmX + 2, gmY + 2, 18, 14);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gmX + 6, gmY + 5, 10, 9);
      }

      if (lemonDead) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.fillRect(gmX + 14, gmY + 2, 58, 11);
        ctx.font = 'bold 7px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(this.tr('EKRAN DONDU', 'FROZEN'), gmX + 43, gmY + 10);
      }

      // UPPER MONITOR: Viewer Live Chat Monitor stacked ABOVE the gaming monitor!
      const cmX = hx + 336;
      const cmY = floorY - 216;
      const cmW = 148;
      const cmH = 98;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(cmX - 3, cmY - 3, cmW + 6, cmH + 6);
      ctx.strokeStyle = this.housePanicTimer > 0 || lemonDead ? '#ef4444' : '#a855f7';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cmX - 3, cmY - 3, cmW + 6, cmH + 6);
      ctx.fillStyle = this.housePanicTimer > 0 || lemonDead ? '#7f1d1d' : '#1e1b4b';
      ctx.fillRect(cmX, cmY, cmW, 18);
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      const vCount = lemon ? Math.max(0, lemon.liveViewers) : 0;
      ctx.fillText(
        lemonDead
          ? `${this.tr('🔴 SOHBET', '🔴 CHAT')} · 👁${vCount}`
          : this.housePanicTimer > 0
            ? `${this.tr('🔴 PANİK!', '🔴 PANIC!')} · 👁${vCount}`
            : `${this.tr('🔴 SOHBET', '🔴 CHAT')} · 👁${vCount}`,
        cmX + 5,
        cmY + 12
      );

      // Scrolling Live Viewer Comments inside Upper Monitor!
      const visibleMsgs = this.houseChatMessages.slice(-4);
      for (let i = 0; i < visibleMsgs.length; i++) {
        const msg = visibleMsgs[i];
        const rowY = cmY + 32 + i * 16;
        ctx.fillStyle = msg.panic ? 'rgba(239, 68, 68, 0.24)' : 'rgba(30, 41, 59, 0.55)';
        ctx.fillRect(cmX + 3, rowY - 10, cmW - 6, 14);
        ctx.font = 'bold 8px "JetBrains Mono", monospace';
        ctx.fillStyle = msg.panic ? '#fca5a5' : '#fde047';
        const lineText = `${msg.user.slice(0, 7)}: ${msg.text}`;
        ctx.fillText(lineText.slice(0, 24), cmX + 6, rowY);
      }
      ctx.textAlign = 'center';

      // Collapsible House Roof Slab & Pitched Shingles
      ctx.save();
      const roofCenterX = hx + hw * 0.5;
      const curRoofY = roofY + this.houseRoofYOffset;
      ctx.translate(roofCenterX, curRoofY);
      ctx.rotate(this.houseRoofAngle);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-hw * 0.5 - 20, -14, hw + 40, 16);
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.5 - 28, -14);
      ctx.lineTo(0, -68);
      ctx.lineTo(hw * 0.5 + 28, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-115, -44, 230, 24);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.strokeRect(-115, -44, 230, 24);
      ctx.font = 'bold 11px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(this.lang === 'en' ? "STREAMER LEMON'S HOUSE" : 'YAYINCI LİMON’UN EVİ', 0, -28);
      ctx.restore();
    }

    // Large Prison Building Map with Interior Cells, Cafeteria, Guard Office, Mezzanine & Yard!
    if (this.mapId === 'prison') {
      const px = this.prisonMinX;
      const pw = this.prisonIndoorMaxX - this.prisonMinX;
      const roofY = floorY - this.prisonHeight;
      const deckY = floorY - this.prisonCellDeckYOffset;

      // Outdoor Perimeter Watchtower & Chain-link Fence in the Prison Yard (right side)
      ctx.fillStyle = '#334155';
      for (let fx = 1190; fx <= 1650; fx += 75) {
        ctx.fillRect(fx, floorY - 175, 4, 175);
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      for (let fy = floorY - 165; fy < floorY; fy += 24) {
        ctx.beginPath();
        ctx.moveTo(1190, fy);
        ctx.lineTo(1650, fy);
        ctx.stroke();
      }
      // Yard Basketball Hoop & Barbell Area
      ctx.fillStyle = '#475569';
      ctx.fillRect(1560, floorY - 155, 8, 155);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(1532, floorY - 172, 34, 28);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(1518, floorY - 152, 16, 4);

      // Massive Reinforced Concrete Prison Building Exterior & Interior Wall
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px, roofY, pw, this.prisonHeight);
      // Concrete masonry courses inside building
      ctx.fillStyle = '#273549';
      for (let by = roofY + 18; by < floorY - 10; by += 28) {
        ctx.fillRect(px + 12, by, pw - 24, 2);
      }

      // Left Concrete Exterior Wall + Right Upper Wall (above yard exit door)
      ctx.fillStyle = '#475569';
      ctx.fillRect(px, roofY, 14, this.prisonHeight);
      ctx.fillRect(this.prisonIndoorMaxX - 12, roofY, 14, this.prisonHeight - 125);
      // Open Steel Yard Gate Frame
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(this.prisonIndoorMaxX - 14, floorY - 132, 18, 10);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(this.prisonIndoorMaxX - 54, floorY - 154, 48, 16);
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#052e16';
      ctx.fillText(this.lang === 'en' ? 'YARD →' : 'AVLU →', this.prisonIndoorMaxX - 30, floorY - 143);

      // Upper Guard Catwalk / Cellblock Mezzanine Deck above the 5 Cells
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 14, deckY, 665, 14);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 14, deckY, 665, 4);
      // Mezzanine steel railing
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 18, deckY - 34, 655, 3);
      for (let rx = px + 24; rx < px + 670; rx += 46) {
        ctx.fillRect(rx, deckY - 34, 3, 34);
      }

      // 5 Interior Cells inside left wing of the Prison Building!
      for (const cell of this.prisonCells) {
        // Dark cell interior backdrop
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cell.minX + 3, deckY + 14, cell.maxX - cell.minX - 6, floorY - (deckY + 14));
        // Concrete pillar dividers
        ctx.fillStyle = '#64748b';
        ctx.fillRect(cell.minX - 3, deckY + 14, 6, floorY - (deckY + 14));
        ctx.fillRect(cell.maxX - 3, deckY + 14, 6, floorY - (deckY + 14));
        // Barred small window inside cell
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(cell.minX + 44, floorY - 154, 42, 26);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(cell.minX + 56, floorY - 154, 3, 26);
        ctx.fillRect(cell.minX + 70, floorY - 154, 3, 26);
        // Prison bunk bed
        ctx.fillStyle = '#475569';
        ctx.fillRect(cell.minX + 14, floorY - 32, 62, 6);
        ctx.fillRect(cell.minX + 14, floorY - 32, 5, 32);
        ctx.fillRect(cell.minX + 71, floorY - 32, 5, 32);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(cell.minX + 16, floorY - 37, 46, 5);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(cell.minX + 62, floorY - 38, 12, 6);
      }

      // Cafeteria Dining Area (x = 460 .. 870)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(590, floorY - 175, 165, 22);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText(this.lang === 'en' ? 'CAFETERIA' : 'YEMEKHANE', 672, floorY - 160);
      for (const tx of [540, 675, 800]) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tx - 44, floorY - 44, 88, 8);
        ctx.fillStyle = '#475569';
        ctx.fillRect(tx - 32, floorY - 36, 6, 36);
        ctx.fillRect(tx + 26, floorY - 36, 6, 36);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(tx - 48, floorY - 22, 20, 6);
        ctx.fillRect(tx + 28, floorY - 22, 20, 6);
      }

      // Warden & Guard Security Desk (x = 945 .. 1110)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(965, floorY - 175, 140, 22);
      ctx.fillStyle = '#4ade80';
      ctx.fillText(this.lang === 'en' ? 'WARDEN DESK' : 'BEKÇİ OFİSİ', 1035, floorY - 160);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(960, floorY - 124, 110, 44);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(968, floorY - 116, 42, 26);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(1018, floorY - 116, 42, 26);
      ctx.fillStyle = '#334155';
      ctx.fillRect(950, floorY - 56, 130, 56);

      // Required Zone Highlight Strip on Floor according to active 30s Schedule
      ctx.fillStyle =
        this.prisonEvent === 'lights_out'
          ? 'rgba(99, 102, 241, 0.25)'
          : this.prisonEvent === 'breakfast'
            ? 'rgba(250, 204, 21, 0.28)'
            : this.prisonEvent === 'yard'
              ? 'rgba(34, 197, 94, 0.28)'
              : 'rgba(56, 189, 248, 0.28)';
      if (this.prisonEvent === 'lights_out') {
        ctx.fillRect(px + 20, floorY - 8, 650, 8);
      } else if (this.prisonEvent === 'breakfast') {
        ctx.fillRect(480, floorY - 8, 380, 8);
      } else if (this.prisonEvent === 'yard') {
        ctx.fillRect(1200, floorY - 8, 420, 8);
      } else {
        ctx.fillRect(480, floorY - 8, 450, 8);
      }

      // Roof Parapet, Barbed Wire & Prison Signboard
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 14, roofY - 18, pw + 28, 20);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px - 14, roofY - 22, pw + 28, 5);
      // Coiled barbed wire along prison roof
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let bx = px - 10; bx <= this.prisonIndoorMaxX + 6; bx += 16) {
        ctx.arc(bx, roofY - 28, 7, 0, Math.PI * 2);
      }
      ctx.stroke();

      const signX = px + pw * 0.5;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(signX - 190, roofY - 72, 380, 42);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.strokeRect(signX - 190, roofY - 72, 380, 42);
      ctx.font = 'bold 19px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(this.lang === 'en' ? 'FRUIT MAXIMUM PRISON' : 'MEYVE HAPİSHANESİ · MERKEZ BİNA', signX, roofY - 44);
    }

    // 3-Story Hospital Map: Auto Elevator, Check-in, Waiting Room, X-Ray Room, Operating Room & 2 Patient Rooms
    if (this.mapId === 'hospital') {
      const hx = this.hospitalMinX;
      const hw = this.hospitalMaxX - this.hospitalMinX;
      const f1Y = this.getHospitalFloorY(1);
      const f2Y = this.getHospitalFloorY(2);
      const f3Y = this.getHospitalFloorY(3);
      const roofY = floorY - this.hospitalHeight;

      // Outdoor emergency streetlamps
      for (const lx of [-20, 1340]) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(lx - 4, floorY - 180, 8, 180);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(lx - 10, floorY - 186, 20, 8);
      }

      // 3-Story Hospital Back Wall
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(hx, roofY, hw, this.hospitalHeight);

      // Clinical lower wall bands & ceiling lights on all 3 floors
      for (const fy of [f1Y, f2Y, f3Y]) {
        ctx.fillStyle = '#253347';
        ctx.fillRect(hx, fy - 76, hw, 76);
        ctx.fillStyle = '#0d9488';
        ctx.fillRect(hx, fy - 79, hw, 4);
        for (const lampX of [155, 510, 995]) {
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(lampX - 32, fy - this.hospitalFloorGap + 14, 64, 5);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.1)';
          ctx.fillRect(lampX - 46, fy - this.hospitalFloorGap + 19, 92, 22);
        }
      }

      // Upper Concrete/Clinical Floor Slabs (Floor 2 & Floor 3), leaving Elevator Shaft open!
      const shaftX = this.elevatorMinX;
      const shaftW = this.elevatorMaxX - this.elevatorMinX;
      for (const upperY of [f2Y, f3Y]) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(hx, upperY, shaftX - hx, 12);
        ctx.fillRect(this.elevatorMaxX, upperY, this.hospitalMaxX - this.elevatorMaxX, 12);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(hx, upperY, shaftX - hx, 4);
        ctx.fillRect(this.elevatorMaxX, upperY, this.hospitalMaxX - this.elevatorMaxX, 4);
      }

      // Solid Hospital Exterior Side Walls (above Floor 1 ER exits) & Floor 2/3 Room Walls
      ctx.fillStyle = '#334155';
      ctx.fillRect(hx, roofY, 10, f1Y - 125 - roofY);
      ctx.fillRect(this.hospitalMaxX - 10, roofY, 10, f1Y - 125 - roofY);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(hx, roofY, 3, f1Y - 125 - roofY);
      ctx.fillRect(this.hospitalMaxX - 3, roofY, 3, f1Y - 125 - roofY);

      // Room divider walls & doorway headers on Floors 2 & 3 (x=365 & x=785)
      for (const fy of [f2Y, f3Y]) {
        for (const wx of [365, 785]) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(wx - 5, fy - this.hospitalFloorGap + 12, 10, this.hospitalFloorGap - 120);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(wx - 7, fy - 112, 14, 6);
        }
      }

      // === AUTOMATIC 3-FLOOR ELEVATOR SHAFT & MOVING CAB ===
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(shaftX, roofY + 10, shaftW, this.hospitalHeight - 10);
      // Steel guide rails
      ctx.fillStyle = '#334155';
      ctx.fillRect(shaftX + 12, roofY + 12, 4, this.hospitalHeight - 12);
      ctx.fillRect(this.elevatorMaxX - 16, roofY + 12, 4, this.hospitalHeight - 12);
      // Elevator steel cable down to cab roof
      const cabTopY = this.elevatorY - 128;
      ctx.fillStyle = '#64748b';
      ctx.fillRect(shaftX + shaftW * 0.5 - 2, roofY + 10, 4, Math.max(0, cabTopY - (roofY + 10)));

      // Elevator Cab Body & Floor Platform
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(shaftX + 4, cabTopY, shaftW - 8, 128);
      ctx.strokeStyle = this.elevatorHasFruit ? '#4ade80' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(shaftX + 4, cabTopY, shaftW - 8, 128);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
      ctx.fillRect(shaftX + 12, cabTopY + 18, shaftW - 24, 96);
      // Cab interior lamp
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(shaftX + 26, cabTopY + 6, shaftW - 52, 5);
      // Cab floor plate
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(shaftX + 2, this.elevatorY - 4, shaftW - 4, 8);
      // Cab status header (Floor + 5s stop timer when a fruit is inside!)
      ctx.fillStyle = '#020617';
      ctx.fillRect(shaftX + 10, cabTopY - 22, shaftW - 20, 18);
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.elevatorHasFruit ? '#4ade80' : '#38bdf8';
      const waitTxt = this.elevatorWaitTimer > 0 ? ` · ${this.elevatorWaitTimer.toFixed(1)}s` : '';
      ctx.fillText(`KAT ${this.elevatorFloor}${waitTxt}`, shaftX + shaftW * 0.5, cabTopY - 9);

      // === FLOOR 1: CHECK-IN, WAITING ROOM & ER CORRIDOR ===
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(95, f1Y - 165, 130, 20);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.lang === 'en' ? '1F · CHECK-IN' : '1. KAT · KAYIT', 160, f1Y - 151);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(102, f1Y - 54, 114, 54);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(98, f1Y - 60, 122, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(142, f1Y - 84, 30, 24);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(146, f1Y - 80, 22, 14);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(420, f1Y - 165, 150, 20);
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(this.lang === 'en' ? '1F · WAITING ROOM' : '1. KAT · BEKLEME SALONU', 495, f1Y - 151);
      for (const chX of [410, 460, 510]) {
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(chX - 13, f1Y - 44, 26, 22);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(chX - 15, f1Y - 24, 30, 7);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(chX - 9, f1Y - 17, 4, 17);
        ctx.fillRect(chX + 5, f1Y - 17, 4, 17);
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(585, f1Y - 52, 22, 52);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(587, f1Y - 74, 18, 22);

      // === FLOOR 2: X-RAY ROOM (365..780) & OPERATING ROOM (790..1230) ===
      // X-Ray Room Dark Imaging Backdrop
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(365, f2Y - 176, 412, 176);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(450, f2Y - 168, 175, 20);
      ctx.fillStyle = '#22d3ee';
      ctx.fillText(this.lang === 'en' ? '2F · X-RAY ROOM' : '2. KAT · RÖNTGEN ODASI', 537, f2Y - 154);

      // Prominent Motorized X-Ray Gantry Column & Animated C-Arm Machine
      const idleBob = Math.sin(this.time * 2.4) * 2.2;
      const headSlide =
        this.xrayScanTimer > 0
          ? Math.sin(this.time * 9.5) * 34
          : Math.sin(this.time * 1.4) * 14;
      const headDrop = this.xrayScanTimer > 0 ? 8 : 0;

      // Heavy left floor gantry tower & base plate
      ctx.fillStyle = '#334155';
      ctx.fillRect(450, f2Y - 10, 32, 10);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(456, f2Y - 152, 18, 142);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(460, f2Y - 146, 6, 130);
      // Blinking ready / power LEDs on gantry tower
      ctx.fillStyle = this.xrayScanTimer > 0 ? '#22d3ee' : Math.floor(this.time * 2.5) % 2 === 0 ? '#22c55e' : '#15803d';
      ctx.fillRect(461, f2Y - 122, 6, 6);
      ctx.fillStyle = this.xrayScanTimer > 0 ? '#ef4444' : '#fbbf24';
      ctx.fillRect(461, f2Y - 110, 6, 6);

      // Motorized horizontal rail boom spanning over the bed
      ctx.fillStyle = '#475569';
      ctx.fillRect(454, Math.round(f2Y - 148 + idleBob), 132, 12);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(474, Math.round(f2Y - 144 + idleBob), 108, 4);

      // Sliding X-Ray Emitter Head & Radiation Cone
      const emitterX = Math.round(540 + headSlide);
      const emitterY = Math.round(f2Y - 136 + idleBob + headDrop);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(emitterX - 18, emitterY, 36, 22);
      ctx.fillStyle = '#475569';
      ctx.fillRect(emitterX - 12, emitterY + 4, 24, 6);
      // Radiation hazard yellow stripe badge on machine head
      ctx.fillStyle = '#facc15';
      ctx.fillRect(emitterX - 8, emitterY + 13, 16, 4);
      // Nozzle lens
      ctx.fillStyle = this.xrayScanTimer > 0 ? '#67e8f9' : '#0891b2';
      ctx.fillRect(emitterX - 10, emitterY + 22, 20, 7);

      // Auto-Lie X-Ray Bed (center x=540)
      ctx.fillStyle = '#475569';
      ctx.fillRect(496, f2Y - 28, 8, 28);
      ctx.fillRect(576, f2Y - 28, 8, 28);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(486, f2Y - 38, 108, 12);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(492, f2Y - 42, 22, 6); // headrest pillow

      // Guide beam (idle) vs Intense Animated Volumetric Scan Cone (active!)
      if (this.xrayScanTimer > 0) {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.28)';
        ctx.beginPath();
        ctx.moveTo(emitterX - 10, emitterY + 29);
        ctx.lineTo(emitterX + 10, emitterY + 29);
        ctx.lineTo(596, f2Y - 38);
        ctx.lineTo(484, f2Y - 38);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#a5f3fc';
        ctx.fillRect(emitterX - 2, emitterY + 29, 4, f2Y - 38 - (emitterY + 29));
      } else {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.08)';
        ctx.beginPath();
        ctx.moveTo(emitterX - 8, emitterY + 29);
        ctx.lineTo(emitterX + 8, emitterY + 29);
        ctx.lineTo(emitterX + 26, f2Y - 38);
        ctx.lineTo(emitterX - 26, f2Y - 38);
        ctx.closePath();
        ctx.fill();
      }

      // Live X-Ray Lightbox Monitor (shows scanned fruit skeleton & RED BROKEN BONES if fractured!)
      ctx.fillStyle = '#334155';
      ctx.fillRect(644, f2Y - 172, 118, 74);
      ctx.fillStyle = '#042f2e';
      ctx.fillRect(649, f2Y - 167, 108, 64);

      const xr = this.lastXrayResult;
      const skullColor = xr?.headFracture ? '#f87171' : '#a5f3fc';
      const torsoColor = xr?.torsoFracture ? '#fb923c' : '#a5f3fc';
      const limbColor = xr?.limbFracture ? '#f87171' : '#a5f3fc';
      // Pixel Skeleton inside X-Ray monitor
      ctx.fillStyle = skullColor;
      ctx.fillRect(693, f2Y - 162, 20, 16);
      ctx.fillStyle = '#042f2e';
      ctx.fillRect(697, f2Y - 157, 4, 4);
      ctx.fillRect(705, f2Y - 157, 4, 4);
      ctx.fillStyle = torsoColor;
      ctx.fillRect(701, f2Y - 146, 4, 24);
      for (const ry of [f2Y - 143, f2Y - 136, f2Y - 129]) {
        ctx.fillRect(690, ry, 26, 3);
      }
      ctx.fillStyle = limbColor;
      ctx.fillRect(695, f2Y - 122, 4, 14);
      ctx.fillRect(707, f2Y - 122, 4, 14);

      if (xr && xr.hasAnyDamage) {
        // Jagged crack marks & bright red KIRIK KEMİK label
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (xr.headFracture) {
          ctx.moveTo(695, f2Y - 161);
          ctx.lineTo(703, f2Y - 152);
          ctx.lineTo(710, f2Y - 158);
        }
        if (xr.torsoFracture) {
          ctx.moveTo(691, f2Y - 139);
          ctx.lineTo(702, f2Y - 130);
          ctx.lineTo(714, f2Y - 135);
        }
        if (xr.limbFracture) {
          ctx.moveTo(692, f2Y - 117);
          ctx.lineTo(701, f2Y - 112);
        }
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.fillText(this.lang === 'en' ? 'BROKEN BONE!' : 'KIRIK KEMİK!', 703, f2Y - 108);
      } else if (xr) {
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.fillText(this.lang === 'en' ? 'BONES INTACT' : 'KEMİKLER SAĞLAM', 703, f2Y - 108);
      }

      // Clickable On-Canvas X-Ray Console Button
      ctx.fillStyle = this.xrayScanTimer > 0 ? '#0891b2' : '#0284c7';
      ctx.fillRect(646, f2Y - 94, 114, 24);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.strokeRect(646, f2Y - 94, 114, 24);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillText(
        this.xrayScanTimer > 0
          ? this.lang === 'en'
            ? 'SCANNING...'
            : 'TARANIYOR...'
          : this.lang === 'en'
            ? '[ RUN X-RAY ]'
            : '[ RÖNTGEN ÇEK ]',
        703,
        f2Y - 78
      );

      // Operating Room / Ameliyat Odası (790..1230 on Floor 2)
      ctx.fillStyle = '#0f2933';
      ctx.fillRect(792, f2Y - 176, 428, 176);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(910, f2Y - 168, 195, 20);
      ctx.fillStyle = '#34d399';
      ctx.fillText(this.lang === 'en' ? '2F · OPERATING ROOM' : '2. KAT · AMELİYAT ODASI', 1007, f2Y - 154);

      // Surgical Overhead Dual Lamp
      ctx.fillStyle = '#64748b';
      ctx.fillRect(980, f2Y - 176, 10, 44);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(945, f2Y - 134, 80, 12);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(951, f2Y - 124, 28, 6);
      ctx.fillRect(991, f2Y - 124, 28, 6);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
      ctx.fillRect(932, f2Y - 118, 106, 82);

      // Auto-Lie Operating Table (center x=985)
      ctx.fillStyle = '#475569';
      ctx.fillRect(972, f2Y - 28, 26, 28);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(928, f2Y - 38, 114, 12);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(934, f2Y - 42, 102, 6);

      // Anesthesia Gas Cart & ECG Vital Monitor in OR
      ctx.fillStyle = '#334155';
      ctx.fillRect(1082, f2Y - 82, 42, 82);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(1088, f2Y - 70, 12, 34); // anesthesia canister
      ctx.fillStyle = '#020617';
      ctx.fillRect(1086, f2Y - 114, 48, 30);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1090, f2Y - 99);
      ctx.lineTo(1100, f2Y - 99);
      ctx.lineTo(1105, f2Y - 108);
      ctx.lineTo(1110, f2Y - 90);
      ctx.lineTo(1115, f2Y - 99);
      ctx.lineTo(1130, f2Y - 99);
      ctx.stroke();

      // === FLOOR 3: NURSE STATION + TWO PATIENT ROOMS WITH FLOWER VASES ===
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(95, f3Y - 165, 130, 20);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillText(this.lang === 'en' ? '3F · NURSE DESK' : '3. KAT · HEMŞİRE', 160, f3Y - 151);

      // Patient Room 1 (365..780, Bed at x=555)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(475, f3Y - 168, 165, 20);
      ctx.fillStyle = '#f9a8d4';
      ctx.fillText(this.lang === 'en' ? '3F · PATIENT ROOM 1' : '3. KAT · HASTA ODASI 1', 557, f3Y - 154);

      // Patient Room 2 (790..1230, Bed at x=995)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(915, f3Y - 168, 165, 20);
      ctx.fillStyle = '#f9a8d4';
      ctx.fillText(this.lang === 'en' ? '3F · PATIENT ROOM 2' : '3. KAT · HASTA ODASI 2', 997, f3Y - 154);

      for (const [roomIdx, bedX, chairX] of [
        [1, 555, 445],
        [2, 995, 885],
      ] as const) {
        // Visitor Chair in Patient Room (visitors automatically sit here & stand up when giving flowers)
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(chairX - 13, f3Y - 46, 6, 26);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(chairX - 13, f3Y - 24, 26, 7);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(chairX - 11, f3Y - 17, 4, 17);
        ctx.fillRect(chairX + 8, f3Y - 17, 4, 17);

        // Patient Bed
        ctx.fillStyle = '#64748b';
        ctx.fillRect(bedX - 48, f3Y - 44, 8, 44);
        ctx.fillRect(bedX + 40, f3Y - 34, 8, 34);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(bedX - 44, f3Y - 36, 88, 14);
        ctx.fillStyle = '#14b8a6';
        ctx.fillRect(bedX - 18, f3Y - 36, 62, 12);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(bedX - 40, f3Y - 42, 18, 6);

        // Bedside Nightstand + Stand + Live Heart Rate Monitor (tracks ONLY the patient on this bed!)
        ctx.fillStyle = '#334155';
        ctx.fillRect(bedX + 54, f3Y - 36, 30, 36);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(bedX + 67, f3Y - 68, 4, 32);

        const mx = bedX + 46;
        const my = f3Y - 114;
        const mw = 64;
        const mh = 46;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(mx, my, mw, mh);
        ctx.fillStyle = '#020617';
        ctx.fillRect(mx + 3, my + 3, mw - 6, mh - 6);

        const patient = this.getHospitalRoomBedPatient(roomIdx);
        const mon = this.hospitalMonitorEcg[roomIdx];
        const bpm = patient && patient.alive ? Math.max(0, Math.round(patient.heartRate)) : 0;
        const isArrhythmia = Boolean(patient && patient.alive && (patient.taserArrhythmiaTimer ?? 0) > 0);
        const waveColor = !patient
          ? '#475569'
          : !patient.alive || bpm <= 0
            ? '#ef4444'
            : isArrhythmia
              ? '#f87171'
              : patient.cardiacArrest || bpm < 45
                ? '#ef4444'
                : bpm > 125
                  ? '#f59e0b'
                  : '#22c55e';

        // Subtle ECG grid
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.12)';
        ctx.lineWidth = 1;
        for (let gx = mx + 10; gx < mx + mw - 4; gx += 10) {
          ctx.beginPath();
          ctx.moveTo(gx, my + 4);
          ctx.lineTo(gx, my + mh - 4);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(mx + 4, my + 24);
        ctx.lineTo(mx + mw - 4, my + 24);
        ctx.stroke();

        // Live scrolling ECG waveform
        ctx.strokeStyle = waveColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const plotW = mw - 8;
        const baseY = my + 26;
        for (let i = 0; i < mon.samples.length; i++) {
          const sx = mx + 4 + (i / (mon.samples.length - 1)) * plotW;
          const sy = baseY + mon.samples[i] * 11;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();

        // BPM readout & status tag
        ctx.font = 'bold 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = waveColor;
        if (!patient) {
          ctx.fillText('-- BPM', mx + 6, my + 12);
          ctx.fillStyle = '#64748b';
          ctx.fillText(this.lang === 'en' ? 'EMPTY' : 'BOŞ', mx + 6, my + mh - 6);
        } else {
          ctx.fillText(`♥ ${bpm}`, mx + 6, my + 12);
          if (isArrhythmia) {
            ctx.fillStyle = Math.floor(this.time * 8) % 2 === 0 ? '#ef4444' : '#fca5a5';
            ctx.fillText(this.lang === 'en' ? 'ARRHYTH' : 'ARİTMİ', mx + 6, my + mh - 6);
          } else if (!patient.alive || bpm <= 0) {
            ctx.fillText('FLATLINE', mx + 6, my + mh - 6);
          } else {
            ctx.fillText('BPM', mx + 6, my + mh - 6);
          }
        }
        ctx.textAlign = 'center';
      }

      // Open ER Automatic Doors on Ground Floor (left & right)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(hx, f1Y - 126, 10, 126);
      ctx.fillRect(this.hospitalMaxX - 10, f1Y - 126, 10, 126);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(hx + 10, f1Y - 134, 52, 8);
      ctx.fillRect(this.hospitalMaxX - 62, f1Y - 134, 52, 8);
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fecaca';
      ctx.fillText(this.lang === 'en' ? 'ER EXIT' : 'ACİL', hx + 36, f1Y - 140);
      ctx.fillText(this.lang === 'en' ? 'ER EXIT' : 'ACİL', this.hospitalMaxX - 36, f1Y - 140);

      // Rooftop Slab & Red-Cross Hospital Signboard
      ctx.fillStyle = '#334155';
      ctx.fillRect(hx - 18, roofY - 16, hw + 36, 18);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(hx - 18, roofY - 22, hw + 36, 8);
      const signX = hx + hw * 0.5;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(signX - 195, roofY - 66, 390, 42);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(signX - 195, roofY - 66, 390, 42);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(signX - 176, roofY - 56, 8, 22);
      ctx.fillRect(signX - 183, roofY - 49, 22, 8);
      ctx.font = 'bold 19px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(this.lang === 'en' ? 'FRUIT GENERAL HOSPITAL · 3F' : 'MEYVE HASTANESİ · 3 KAT', signX + 12, roofY - 38);
    }

    // Pool Map Scenery (Diving board, Ladders, Lifebuoy & Umbrella)
    if (this.mapId === 'pool') {
      // Diving Springboard on left pool edge
      ctx.fillStyle = '#475569';
      ctx.fillRect(this.poolLeftX - 48, floorY - 16, 44, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(this.poolLeftX - 42, floorY - 22, 82, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(this.poolLeftX + 16, floorY - 22, 24, 8);

      // Striped Beach Umbrella & Lounge Chair on right deck
      const ux = this.poolRightX + 115;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ux - 3, floorY - 122, 6, 122);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(ux - 54, floorY - 144, 108, 24);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(ux - 30, floorY - 144, 22, 24);
      ctx.fillRect(ux + 12, floorY - 144, 22, 24);
      // Lounge chair
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(ux - 38, floorY - 22, 72, 10);
      ctx.fillRect(ux + 18, floorY - 44, 18, 24);
      ctx.fillStyle = '#475569';
      ctx.fillRect(ux - 32, floorY - 12, 6, 12);
      ctx.fillRect(ux + 24, floorY - 12, 6, 12);

      // Lifebuoy Ring Post on right pool edge
      const lx = this.poolRightX + 32;
      ctx.fillStyle = '#64748b';
      ctx.fillRect(lx - 3, floorY - 62, 6, 62);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(lx - 13, floorY - 58, 26, 26);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(lx - 13, floorY - 50, 26, 10);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(lx - 6, floorY - 51, 12, 12);
    }

    // Ground & Sidewalk Tiles (or Split Decks + Lowered Pool Basin on Pool Map)
    if (this.mapId === 'pool') {
      const basinBottomY = floorY + this.poolDepth;
      // Left Deck
      ctx.fillStyle = '#475569';
      ctx.fillRect(spanStart, floorY, this.poolLeftX - spanStart, 14);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(spanStart, floorY + 14, this.poolLeftX - spanStart, 420);
      // Right Deck
      ctx.fillStyle = '#475569';
      ctx.fillRect(this.poolRightX, floorY, spanEnd - this.poolRightX, 14);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(this.poolRightX, floorY + 14, spanEnd - this.poolRightX, 420);

      // Pool Tiled Basin Back Wall & Bottom
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(this.poolLeftX, floorY, this.poolRightX - this.poolLeftX, this.poolDepth);
      ctx.fillStyle = '#075985';
      for (let gx = this.poolLeftX + 12; gx < this.poolRightX - 12; gx += 32) {
        for (let gy = floorY + 12; gy < basinBottomY - 6; gy += 32) {
          ctx.fillRect(gx, gy, 24, 24);
        }
      }
      // Pool Concrete Side Walls & Tiled Floor
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(this.poolLeftX - 12, floorY, 12, this.poolDepth + 18);
      ctx.fillRect(this.poolRightX, floorY, 12, this.poolDepth + 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(this.poolLeftX - 6, floorY, 6, 10);
      ctx.fillRect(this.poolRightX, floorY, 6, 10);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(this.poolLeftX, basinBottomY, this.poolRightX - this.poolLeftX, 18);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(this.poolLeftX - 12, basinBottomY + 18, this.poolRightX - this.poolLeftX + 24, 280);

      // Pool Ladders on left & right inner walls
      for (const ladderX of [this.poolLeftX + 4, this.poolRightX - 14]) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(ladderX, floorY - 12, 3, this.poolDepth - 10);
        ctx.fillRect(ladderX + 8, floorY - 12, 3, this.poolDepth - 10);
        for (let ry = floorY + 14; ry < basinBottomY - 14; ry += 22) {
          ctx.fillRect(ladderX, ry, 11, 3);
        }
      }
    } else {
      ctx.fillStyle = '#475569';
      ctx.fillRect(visStart, floorY, visEnd - visStart, 14);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(visStart, floorY + 14, visEnd - visStart, 420);
      ctx.fillStyle = '#64748b';
      for (let tx = Math.floor(visStart / 48) * 48; tx < visEnd; tx += 48) {
        ctx.fillRect(tx, floorY, 2, 14);
      }
      if (this.mapId === 'store') {
        // Warm checkered market tile floor inside store
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(this.storeMinX, floorY, this.storeMaxX - this.storeMinX, 14);
        ctx.fillStyle = '#a8a29e';
        for (let tx = this.storeMinX; tx < this.storeMaxX; tx += 36) {
          ctx.fillRect(tx, floorY, 18, 14);
        }
      } else if (this.mapId === 'hospital') {
        // Clean clinical light floor inside hospital
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(this.hospitalMinX, floorY, this.hospitalMaxX - this.hospitalMinX, 14);
        ctx.fillStyle = '#94a3b8';
        for (let tx = this.hospitalMinX; tx < this.hospitalMaxX; tx += 42) {
          ctx.fillRect(tx, floorY, 20, 14);
        }
      } else if (this.hasHouseZone()) {
        // Warm wooden laminate floor inside Streamer Lemon's House
        ctx.fillStyle = '#78350f';
        ctx.fillRect(this.houseMinX, floorY, this.houseMaxX - this.houseMinX, 14);
        ctx.fillStyle = '#92400e';
        for (let tx = this.houseMinX; tx < this.houseMaxX; tx += 36) {
          ctx.fillRect(tx, floorY, 18, 14);
        }
      }
      if (this.mapId === 'train_station') {
        // Continuous railway gravel bed, sleepers & steel rails across entire route (-520..26200)
        ctx.fillStyle = '#78350f';
        for (let sx = Math.floor(visStart / 32) * 32; sx < visEnd; sx += 32) {
          ctx.fillRect(sx, floorY - 3, 14, 5);
        }
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(visStart, floorY - 5, visEnd - visStart, 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(visStart, floorY - 5, visEnd - visStart, 1.5);
        // Concrete Station / Stop Platforms
        for (const [pStart, pEnd] of [
          [110, 1140],
          [11980, 13260],
          [23720, 24610],
        ] as const) {
          if (pEnd >= visStart && pStart <= visEnd) {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(pStart, floorY - 2, pEnd - pStart, 14);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(pStart, floorY - 2, pEnd - pStart, 3);
          }
        }
      }
    }

    // World Boundary Posts
    ctx.fillStyle = '#334155';
    ctx.fillRect(this.worldMinX, floorY - 64, 12, 64);
    ctx.fillRect(this.worldMaxX - 12, floorY - 64, 12, 64);

    // Outdoor Orange Streetlamp Poles on all maps (bulbs light up automatically at night!)
    this.drawStreetlightPoles(ctx, visStart, visEnd, floorY, !this.isDaytime() || nightAlpha > 0.14);

    // Snow Ground Blanket (outdoors only + roof top on Store/Hospital/House; decks only on Pool!)
    if (this.snowCover > 0.02) {
      ctx.fillStyle = `rgba(241, 245, 249, ${(this.snowCover * 0.88).toFixed(2)})`;
      if (this.mapId === 'store') {
        ctx.fillRect(spanStart, floorY - 4, this.storeMinX - spanStart, 7);
        ctx.fillRect(this.storeMaxX, floorY - 4, spanEnd - this.storeMaxX, 7);
        ctx.fillRect(this.storeMinX - 18, floorY - this.storeHeight - 25, this.storeMaxX - this.storeMinX + 36, 6);
      } else if (this.mapId === 'hospital') {
        ctx.fillRect(spanStart, floorY - 4, this.hospitalMinX - spanStart, 7);
        ctx.fillRect(this.hospitalMaxX, floorY - 4, spanEnd - this.hospitalMaxX, 7);
        ctx.fillRect(this.hospitalMinX - 18, floorY - this.hospitalHeight - 25, this.hospitalMaxX - this.hospitalMinX + 36, 6);
      } else if (this.hasHouseZone()) {
        ctx.fillRect(spanStart, floorY - 4, this.houseMinX - spanStart, 7);
        ctx.fillRect(this.houseMaxX, floorY - 4, spanEnd - this.houseMaxX, 7);
      } else if (this.mapId === 'pool') {
        ctx.fillRect(spanStart, floorY - 4, this.poolLeftX - spanStart, 7);
        ctx.fillRect(this.poolRightX, floorY - 4, spanEnd - this.poolRightX, 7);
      } else {
        ctx.fillRect(spanStart, floorY - 4, spanEnd - spanStart, 7);
      }
    }

    // Render Tombstones on background layer at death locations (click to see last words!)
    for (const tom of this.tombstones) {
      ctx.save();
      const animT = tom.spawnAnimTimer ? Math.max(0, 1 - tom.spawnAnimTimer / 0.75) : 1;
      const easeOut = 1 - Math.pow(1 - animT, 3);
      const slideY = Math.round((1 - easeOut) * 30);
      ctx.globalAlpha = Math.max(0.1, easeOut);
      const tx = Math.round(tom.x);
      const ty = Math.round(tom.y) + slideY;
      ctx.fillStyle = '#64748b';
      ctx.fillRect(tx - 12, ty - 28, 24, 28);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx - 12, ty - 28, 24, 4);
      ctx.fillRect(tx - 12, ty - 28, 4, 28);
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx + 8, ty - 28, 4, 28);

      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(tx, ty - 28, 12, Math.PI, 0, false);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx - 2, ty - 24, 4, 14);
      ctx.fillRect(tx - 6, ty - 19, 12, 4);
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RIP', tx, ty - 6);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      const nameWidth = Math.max(52, tom.name.length * 6 + 14);
      ctx.fillRect(tx - nameWidth / 2, ty - 48, nameWidth, 16);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx - nameWidth / 2, ty - 48, nameWidth, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 9px "Space Grotesk", sans-serif';
      ctx.fillText(tom.name, tx, ty - 36);

      if ((tom.bubbleTimer ?? 0) > 0 && tom.bubbleText) {
        drawSpeechBubble(ctx, tx, ty - 56, tom.bubbleText, 'panic');
      }
      ctx.restore();
    }

    // 2. Vehicles & Player Driveable Vehicles
    for (const v of this.vehicles) {
      drawVehicle(ctx, v, this.time);
    }
    for (const pv of this.playerVehicles) {
      drawPlayerVehicle(ctx, pv, this.time);
    }

    // 3. Sticky Particles (vomit / fruit juice / infectious flu sputum puddles on ground)
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0.2, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      const pFloor = this.getFloorYAt(p.x, p.y);
      if (p.puddle && p.y >= pFloor - p.size) {
        ctx.fillRect(Math.round(p.x - p.size), Math.round(pFloor - 3), p.size * 2 + 2, 4);
        if (p.contagiousFlu) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(p.x - 2), Math.round(pFloor - 4), 4, 2);
        }
      } else {
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;

    // 4. Shattered Fruit Chunks
    for (const ch of this.chunks) {
      drawFruitChunk(ctx, ch);
    }

    // 5. World Items & Connected Ropes
    for (const r of this.ropes) {
      const p1 = this.resolveRopeEndpointPos(r.a);
      const p2 = this.resolveRopeEndpointPos(r.b);
      if (p1 && p2) {
        drawRopeLink(ctx, p1.x, p1.y, p2.x, p2.y, r.restLength, r.color);
      }
    }
    for (const it of this.items) {
      drawWorldItem(ctx, it, this.time, this.selectedItemIds.has(it.id));
    }

    // 5b. Swimming Piranhas (Pool Map)
    if (this.mapId === 'pool') {
      for (const pir of this.piranhas) {
        drawPiranha(ctx, pir, this.time);
      }
    }

    // 6. World Bushes (Çalılıklar)
    for (const b of this.bushes) {
      drawBush(ctx, b, this.time);
    }

    // 6. Shell Casings
    for (const sc of this.casings) {
      ctx.save();
      ctx.translate(Math.round(sc.x), Math.round(sc.y));
      ctx.rotate(sc.angle);
      ctx.fillStyle = sc.color;
      ctx.fillRect(-3, -1, 6, 3);
      ctx.restore();
    }

    // 6b. Public Toilet Booth (Plaza, Store, Hospital, Prison — max 1 fruit inside!)
    drawToiletBooth(ctx, this.toilet, this.time, this.lang);

    // 7. Ragdoll Pixel Fruit Characters (piggyback behind carrier -> normal -> cradled in arms in front)
    for (const c of this.characters) {
      if (c.carriedByCharId != null && c.carryStyle !== 'arms') {
        drawPixelCharacter(ctx, c, this.time, floorY);
      }
    }
    for (const c of this.characters) {
      if (c.carriedByCharId == null) {
        drawPixelCharacter(ctx, c, this.time, floorY);
      }
    }
    for (const c of this.characters) {
      if (c.carriedByCharId != null && c.carryStyle === 'arms') {
        drawPixelCharacter(ctx, c, this.time, floorY);
      }
    }

    // 7a. Ground Fire Patches (invisible FIRE tag metadata is never drawn)
    for (const f of this.fires) {
      if (f.charId == null) {
        drawFirePatch(ctx, f, this.time);
      }
    }

    // 7a-bis. Foreground Cutaway Passenger Train Exterior Trim, Bogies, Doors & Headlight
    if (this.mapId === 'train_station') {
      this.drawTrainForeground(ctx, floorY);
    }

    // 7b. Translucent Animated Pool Water Overlay (drawn after submerged characters/piranhas!)
    if (this.mapId === 'pool') {
      const waterTopY = floorY + 10;
      const waterH = this.poolDepth - 10;
      ctx.fillStyle = 'rgba(14, 165, 233, 0.36)';
      ctx.fillRect(this.poolLeftX, waterTopY, this.poolRightX - this.poolLeftX, waterH);
      // Shimmering animated wave crests along surface
      ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
      for (let wx = this.poolLeftX; wx < this.poolRightX; wx += 14) {
        const waveY = waterTopY + Math.sin(this.time * 4.5 + wx * 0.05) * 2.2;
        ctx.fillRect(wx, Math.round(waveY), 10, 3);
      }
    }

    // 7c. Foreground Prison Cell Iron Bars, Door Latches & Lights-Out Dimming
    if (this.mapId === 'prison') {
      const deckY = floorY - this.prisonCellDeckYOffset;
      const barTop = deckY + 14;
      const barH = floorY - barTop;
      for (const cell of this.prisonCells) {
        const cellW = cell.maxX - cell.minX;
        const barSpan = (cellW - 14) * (1 - cell.openProgress * 0.85);
        ctx.fillStyle = '#94a3b8';
        for (let bx = cell.minX + 10; bx < cell.minX + 10 + barSpan; bx += 16) {
          ctx.fillRect(Math.round(bx), barTop, 4, barH);
        }
        // Horizontal lock crossbar
        ctx.fillStyle = '#475569';
        ctx.fillRect(cell.minX + 6, floorY - 96, Math.max(18, barSpan + 4), 5);
        // Clickable Door Status Badge
        ctx.fillStyle = cell.open ? 'rgba(22, 163, 74, 0.9)' : 'rgba(185, 28, 28, 0.9)';
        ctx.fillRect(cell.minX + 20, barTop + 6, cellW - 40, 18);
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(
          `${cell.open ? '🔓' : '🔒'} ${cell.label}`,
          cell.minX + cellW * 0.5,
          barTop + 18
        );
      }
      if (this.prisonEvent === 'lights_out') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
        ctx.fillRect(this.prisonMinX, floorY - this.prisonHeight, this.prisonIndoorMaxX - this.prisonMinX, this.prisonHeight);
      }
    }

    // 7c-bis. Foreground Hospital Floor 3 Motion-Sensor Patient Room Automatic Doors
    if (this.mapId === 'hospital') {
      for (const door of this.hospitalDoors) {
        const doorH = 108;
        const doorTop = door.y - doorH;
        const closedW = 10;
        const slideUp = Math.round(door.openProgress * (doorH - 12));
        const panelH = Math.max(8, doorH - slideUp);

        // Side track rails
        ctx.fillStyle = '#475569';
        ctx.fillRect(door.x - 6, doorTop, 2, doorH);
        ctx.fillRect(door.x + 4, doorTop, 2, doorH);

        // Sliding steel & frosted glass automatic door panel
        ctx.fillStyle = door.isOpen ? 'rgba(125, 211, 252, 0.35)' : 'rgba(56, 189, 248, 0.58)';
        ctx.fillRect(door.x - closedW / 2, doorTop, closedW, panelH);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(door.x - closedW / 2, doorTop, closedW, panelH);

        // Overhead Motion Sensor Unit & LED Indicator
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(door.x - 14, doorTop - 12, 28, 12);
        ctx.fillStyle = door.isOpen ? '#22c55e' : '#ef4444';
        ctx.fillRect(door.x - 3, doorTop - 8, 6, 5);
        if (door.isOpen && door.openTimer > 0) {
          ctx.font = 'bold 8px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#4ade80';
          ctx.fillText(`${door.openTimer.toFixed(1)}s`, door.x, doorTop - 16);
        }
      }
    }

    // 7d. Hand/Weapon Activity Aim Guide & Pickup Tether
    const actPrompt = this.getActivityPrompt();
    if (actPrompt) {
      if (actPrompt.mode === 'equip_weapon' && actPrompt.charId != null && actPrompt.itemId != null) {
        const ch = this.characters.find((c) => c.id === actPrompt.charId);
        const it = this.items.find((i) => i.id === actPrompt.itemId);
        if (ch && it) {
          ctx.save();
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(ch.ragdoll.hand.x, ch.ragdoll.hand.y);
          ctx.lineTo(it.x, it.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(it.x, it.y, 22 + Math.sin(this.time * 8) * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (actPrompt.mode === 'fire_weapon') {
        let sx = 0;
        let sy = 0;
        let ang = 0;
        let active = false;
        if (actPrompt.charId != null) {
          const ch = this.characters.find((c) => c.id === actPrompt.charId);
          if (ch && ch.weapon) {
            sx = ch.ragdoll.hand.x;
            sy = ch.ragdoll.hand.y;
            const dx = ch.ragdoll.hand.x - ch.ragdoll.torsoTop.x;
            const dy = ch.ragdoll.hand.y - ch.ragdoll.torsoTop.y;
            ang = Math.hypot(dx, dy) > 4 ? Math.atan2(dy, dx) : ch.facing > 0 ? 0 : Math.PI;
            active = true;
          }
        } else if (actPrompt.itemId != null) {
          const it = this.items.find((i) => i.id === actPrompt.itemId);
          if (it) {
            sx = it.x;
            sy = it.y;
            ang = it.angle;
            active = true;
          }
        }
        if (active) {
          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(ang) * 140, sy + Math.sin(ang) * 140);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 7e. Drag-to-Body-Part Visual Target Ring when holding clothing gear
    if (this.draggedItemId !== null) {
      const dragGear = this.items.find((i) => i.id === this.draggedItemId && !i.consumed && i.category === 'gear');
      if (dragGear) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        for (const ch of this.characters) {
          if (ch.removed || !ch.alive) continue;
          if (Math.hypot(ch.x - dragGear.x, ch.y - dragGear.y) > 260) continue;
          let tx = ch.ragdoll.torsoTop.x;
          let ty = ch.ragdoll.torsoTop.y;
          if (dragGear.kind === 'pompom_hat') {
            tx = ch.ragdoll.head.x;
            ty = ch.ragdoll.head.y;
          } else if (dragGear.kind === 'pants') {
            tx = ch.ragdoll.hip.x;
            ty = ch.ragdoll.hip.y + 12;
          } else if (dragGear.kind === 'tshirt' || dragGear.kind === 'warm_jacket') {
            tx = (ch.ragdoll.torsoTop.x + ch.ragdoll.hip.x) * 0.5;
            ty = (ch.ragdoll.torsoTop.y + ch.ragdoll.hip.y) * 0.5;
          }
          ctx.beginPath();
          ctx.arc(tx, ty, 22 + Math.sin(this.time * 8) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 8. Realistic Taser Darts (wires + waiting probe pin -> impact electric sparks) & legacy beams
    for (const d of this.taserDarts) {
      const shooter = this.characters.find((c) => c.id === d.shooterId && !c.removed);
      if (shooter) {
        drawTaserBeam(
          ctx,
          shooter.ragdoll.hand.x + shooter.facing * 12,
          shooter.ragdoll.hand.y - 4,
          d.x,
          d.y,
          this.time,
          d.attached
        );
      }
    }
    for (const c of this.characters) {
      if (c.taserBeamTimer > 0 && c.taserTargetId !== null) {
        const target = this.characters.find((t) => t.id === c.taserTargetId && !t.removed);
        if (target) {
          drawTaserBeam(
            ctx,
            c.ragdoll.hand.x + c.facing * 12,
            c.ragdoll.hand.y - 4,
            target.ragdoll.torsoTop.x,
            (target.ragdoll.torsoTop.y + target.ragdoll.hip.y) * 0.5,
            this.time,
            true
          );
        }
      }
    }

    // 9. Bullets, RPG Rockets & Realistic Pixel Explosions
    for (const b of this.bullets) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.prevX, b.prevY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 2), 4, 4);
    }

    for (const r of this.rpgRockets) {
      drawRpgRocket(ctx, r, this.time);
    }

    for (const exp of this.explosions) {
      drawPixelExplosion(ctx, exp);
    }

    // 9b. Active Rope Draft & Box Selection Marquee
    if (this.ropeDraft) {
      const startPos = this.resolveRopeEndpointPos(this.ropeDraft.start);
      if (startPos) {
        drawRopeLink(
          ctx,
          startPos.x,
          startPos.y,
          this.ropeDraft.curX,
          this.ropeDraft.curY,
          Math.hypot(this.ropeDraft.curX - startPos.x, this.ropeDraft.curY - startPos.y),
          '#fbbf24',
          true
        );
      }
    }
    if (this.selectionRect) {
      drawSelectionMarquee(ctx, this.selectionRect);
    }

    // 9c. Fading Swirling Pixel Tornado Funnel
    if (this.tornadoIntensity > 0.01) {
      this.drawTornado(ctx, floorY);
    }

    // 10. Foreground Weather Precipitation & Drifting World Fog Banks (drops stay outside Store roof!)
    if (this.weather === 'rain') {
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.58)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const d of this.weatherDrops) {
        if (this.isIndoors(d.x, d.y)) continue;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 3, d.y + d.len);
      }
      ctx.stroke();
    } else if (this.weather === 'snow') {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
      for (const d of this.weatherDrops) {
        if (this.isIndoors(d.x, d.y)) continue;
        ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size);
      }
    } else if (this.weather === 'acid_rain') {
      ctx.lineWidth = 2.4;
      for (const d of this.weatherDrops) {
        if (this.isIndoors(d.x, d.y)) continue;
        ctx.strokeStyle = d.lava ? 'rgba(251, 146, 60, 0.85)' : 'rgba(132, 204, 22, 0.82)';
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 3, d.y + d.len);
        ctx.stroke();
      }
    } else if (this.weather === 'wind') {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const d of this.weatherDrops) {
        if (this.isIndoors(d.x, d.y)) continue;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - this.windDir * d.len, d.y - 2);
      }
      ctx.stroke();
    } else if (this.weather === 'tornado') {
      ctx.strokeStyle = `rgba(203, 213, 225, ${(0.35 * this.tornadoIntensity).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const d of this.weatherDrops) {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - Math.sign(d.vx) * d.len, d.y + 3);
      }
      ctx.stroke();
    } else if (this.weather === 'fog') {
      const fogSpan = Math.max(1600, visEnd - visStart + 600);
      for (let i = 0; i < 8; i++) {
        const fx = ((i * 290 + this.fogPhase * (22 + (i % 3) * 8) - visStart + 200) % fogSpan) + visStart - 200;
        const fy = floorY - 340 + (i % 4) * 84;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(203, 213, 225, 0.24)' : 'rgba(148, 163, 184, 0.22)';
        ctx.fillRect(Math.round(fx - 180), Math.round(fy), 380, 66);
        ctx.fillRect(Math.round(fx - 130), Math.round(fy - 22), 270, 26);
      }
    }

    ctx.restore();

    // 11. Screen-space Visibility Restriction Overlay for Night Tint, Streetlamp Orange Beams, Dense Fog, Tornado & Acid Glow
    if (nightAlpha > 0.05) {
      ctx.fillStyle = `rgba(2, 6, 23, ${(nightAlpha * 0.34).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (!this.isDaytime() || nightAlpha > 0.14) {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(this.zoom, this.zoom);
      ctx.translate(-this.camX, -this.camY);
      this.drawStreetlightGlows(ctx, visStart, visEnd, floorY, nightAlpha);
      ctx.restore();
    }
    if (this.tornadoIntensity > 0.02) {
      ctx.fillStyle = `rgba(30, 27, 75, ${(this.tornadoIntensity * 0.18).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (this.weather === 'fog') {
      const fogOverlay = ctx.createRadialGradient(w * 0.5, h * 0.54, h * 0.14, w * 0.5, h * 0.5, w * 0.62);
      fogOverlay.addColorStop(0, 'rgba(203, 213, 225, 0.14)');
      fogOverlay.addColorStop(0.55, 'rgba(148, 163, 184, 0.52)');
      fogOverlay.addColorStop(1, 'rgba(100, 116, 139, 0.84)');
      ctx.fillStyle = fogOverlay;
      ctx.fillRect(0, 0, w, h);
    } else if (this.weather === 'acid_rain') {
      ctx.fillStyle = 'rgba(101, 163, 13, 0.08)';
      ctx.fillRect(0, 0, w, h);
    }

    if (isNight) {
      // Celestial moonlight bloom cutting cleanly through screen-space night tint & fog
      const moonBloom = ctx.createRadialGradient(mx, my, mR * 0.4, mx, my, mR * 3.5);
      moonBloom.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
      moonBloom.addColorStop(0.35, 'rgba(255, 255, 255, 0.18)');
      moonBloom.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = moonBloom;
      ctx.fillRect(mx - mR * 4, my - mR * 4, mR * 8, mR * 8);

      if (this.weather === 'fog') {
        // In fog, punch through the heavy fog overlay so the white cratered moon stays bright and visible
        ctx.save();
        ctx.globalAlpha = 0.85;
        this.renderMoonDisc(ctx, mx, my, mR);
        ctx.restore();
      }
    }

    // 3-Star & 4-Star SWAT Red/Blue Flashing Screen Tint Alert
    const maxWanted = this.characters.reduce((acc, c) => (c.alive && !c.removed ? Math.max(acc, c.wantedLevel ?? 0) : acc), 0);
    if (maxWanted >= 3) {
      if (maxWanted >= 4) {
        const sirenFlip = Math.floor(this.time * 10) % 2 === 0;
        const alpha4 = 0.18 + Math.abs(Math.sin(this.time * 16)) * 0.13;
        ctx.fillStyle = sirenFlip
          ? `rgba(225, 29, 72, ${alpha4.toFixed(2)})`
          : `rgba(37, 99, 235, ${(alpha4 * 0.85).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      } else {
        const redAlpha = 0.16 + Math.sin(this.time * 14) * 0.11;
        ctx.fillStyle = `rgba(225, 29, 72, ${Math.max(0.06, redAlpha).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  private renderMoonDisc(ctx: CanvasRenderingContext2D, mx: number, my: number, mR: number) {
    ctx.save();

    // 1. Procedural multi-tier luminous lunar corona (soft white glow)
    for (let dy = -mR - 14; dy <= mR + 14; dy += 2) {
      const span = Math.round(Math.sqrt(Math.max(0, (mR + 14) * (mR + 14) - dy * dy)));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(mx - span, my + dy, span * 2, 2);
    }
    for (let dy = -mR - 7; dy <= mR + 7; dy += 2) {
      const span = Math.round(Math.sqrt(Math.max(0, (mR + 7) * (mR + 7) - dy * dy)));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
      ctx.fillRect(mx - span, my + dy, span * 2, 2);
    }
    for (let dy = -mR - 3; dy <= mR + 3; dy += 1) {
      const span = Math.round(Math.sqrt(Math.max(0, (mR + 3) * (mR + 3) - dy * dy)));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.fillRect(mx - span, my + dy, span * 2, 1);
    }

    // 2. Pure Bright White Circular Pixel Moon Disc with Procedural Lunar Maria
    for (let dy = -mR; dy <= mR; dy++) {
      const dx = Math.round(Math.sqrt(Math.max(0, mR * mR - dy * dy)));
      if (dx <= 0) continue;
      // Pure bright white surface base
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx - dx, my + dy, dx * 2, 1);

      // Procedural soft-slate lunar plains / maria (Mare Tranquillitatis & Oceanus Procellarum)
      const ny = dy / mR;
      for (let px = -dx; px < dx; px += 2) {
        const nx = px / mR;
        // Procedural organic lunar maria noise pattern
        const maria = Math.sin(nx * 3.4 + ny * 2.1) + Math.cos(nx * 4.6 - ny * 3.2);
        if (maria > 0.90) {
          ctx.fillStyle = '#f1f5f9';
          ctx.fillRect(mx + px, my + dy, 2, 1);
        } else if (maria > 1.28) {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(mx + px, my + dy, 2, 1);
        }
      }

      // Subtle 3D spherical silver rim on far bottom-right edge (Slate-100)
      if (dy > 3) {
        const edgeSpan = Math.min(3, Math.round(dx * 0.20));
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(mx + dx - edgeSpan, my + dy, edgeSpan, 1);
      }
    }

    // 3. Procedural Lunar Ejecta Rays (Impact ray splatters radiating from southeast crater at ox: 8, oy: 8)
    const rayAngles = [0.2, 0.8, 1.4, 2.1, 2.8, 3.6, 4.4, 5.2];
    for (const ang of rayAngles) {
      const rayLen = 14 + ((Math.abs(Math.sin(ang * 7)) * 12) | 0);
      for (let r = 5; r <= rayLen; r += 2) {
        const rx = Math.round(8 + Math.cos(ang) * r);
        const ry = Math.round(8 + Math.sin(ang) * r);
        if (rx * rx + ry * ry < (mR - 1) * (mR - 1)) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(mx + rx, my + ry, 1, 1);
        }
      }
    }

    // 4. Detailed Procedural Craters: Basins, Terraced Shadows, Deep Pit Cores & Bright Raised Rims
    const proceduralCraters = [
      // Major northwest impact basin (Mare Imbrium)
      { ox: -8, oy: -8, r: 6.0, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // Prominent southeast ray crater (Tycho)
      { ox: 8, oy: 8, r: 5.2, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // Southwest basin (Copernicus)
      { ox: -8, oy: 8, r: 4.5, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // Northeast crater (Aristoteles)
      { ox: 9, oy: -9, r: 4.0, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // West equatorial crater (Grimaldi)
      { ox: -14, oy: 1, r: 3.5, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // Central crater (Herschel)
      { ox: 1, oy: -1, r: 3.6, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // North polar crater (Plato)
      { ox: -2, oy: -15, r: 2.8, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // East limb crater (Langrenus)
      { ox: 15, oy: 0, r: 3.2, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // South polar crater (Clavius)
      { ox: 1, oy: 15, r: 3.0, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // Central-west crater (Kepler)
      { ox: -3, oy: 7, r: 2.6, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // Northwest secondary crater
      { ox: -13, oy: -8, r: 2.4, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
      // Southeast secondary crater
      { ox: 14, oy: 9, r: 2.5, depth: '#cbd5e1', shadow: '#94a3b8', core: '#64748b' },
    ];

    for (const cr of proceduralCraters) {
      const cx = mx + cr.ox;
      const cy = my + cr.oy;
      const crR = Math.round(cr.r);
      for (let cdy = -crR; cdy <= crR; cdy++) {
        const cdx = Math.round(Math.sqrt(Math.max(0, crR * crR - cdy * cdy)));
        if (cdx <= 0) continue;
        ctx.fillStyle = cr.depth;
        ctx.fillRect(cx - cdx, cy + cdy, cdx * 2, 1);
        // Inner shadow on lower & right quadrant of crater depression
        if (cdy > 0 || (cdy === 0 && crR >= 4)) {
          ctx.fillStyle = cr.shadow;
          ctx.fillRect(cx, cy + cdy, cdx, 1);
        }
        // Deep central pit / core
        if (cdy >= Math.floor(crR * 0.4) && cdy <= Math.floor(crR * 0.8)) {
          ctx.fillStyle = cr.core;
          ctx.fillRect(cx + 1, cy + cdy, Math.max(1, Math.round(cdx * 0.5)), 1);
        }
      }
      // Crisp pure-white raised rim highlight on top & left
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - crR, cy - crR, Math.max(2, crR * 2), 1);
      ctx.fillRect(cx - crR, cy - crR, 1, Math.max(2, crR * 2));
    }

    // 5. Razor-sharp Pixel Perimeter Ring
    for (let dy = -mR; dy <= mR; dy++) {
      const dx = Math.round(Math.sqrt(Math.max(0, mR * mR - dy * dy)));
      if (dx <= 0) continue;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx - dx, my + dy, 1, 1);
      ctx.fillStyle = dy > 4 ? '#e2e8f0' : '#ffffff';
      ctx.fillRect(mx + dx - 1, my + dy, 1, 1);
    }

    ctx.restore();
  }

  private drawTornado(ctx: CanvasRenderingContext2D, floorY: number) {
    const alpha = Math.max(0, Math.min(1, this.tornadoIntensity));
    const tx = Math.round(this.tornadoX);
    const totalHeight = 680;
    const layers = 26;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Ground dust swirl at funnel base
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    for (let i = 0; i < 6; i++) {
      const ox = Math.sin(this.time * 9 + i * 1.1) * 44;
      ctx.fillRect(Math.round(tx + ox - 28), Math.round(floorY - 14 - (i % 2) * 8), 56, 14);
    }

    // Layered swirling pixel vortex funnel
    for (let i = 0; i < layers; i++) {
      const t = i / (layers - 1); // 0 = bottom, 1 = top cloud
      const bandH = Math.ceil(totalHeight / layers) + 2;
      const bandY = Math.round(floorY - t * totalHeight - bandH);
      const halfW = Math.round(18 + Math.pow(t, 1.45) * 145);
      const swayX = Math.round(Math.sin(this.time * 6.2 - t * 6.5) * (14 + t * 24));
      const spinShift = Math.round(Math.cos(this.time * 14 + i * 0.9) * (6 + t * 18));

      ctx.fillStyle = i % 2 === 0 ? 'rgba(71, 85, 105, 0.72)' : 'rgba(100, 116, 139, 0.66)';
      ctx.fillRect(tx + swayX - halfW, bandY, halfW * 2, bandH);

      // Inner swirling core stripe
      ctx.fillStyle = i % 3 === 0 ? 'rgba(203, 213, 225, 0.45)' : 'rgba(30, 41, 59, 0.58)';
      ctx.fillRect(tx + swayX + spinShift - Math.round(halfW * 0.48), bandY + 3, Math.round(halfW * 0.96), bandH - 6);
    }

    // Orbiting pixel debris inside the funnel
    for (const deb of this.tornadoDebris) {
      const t = deb.heightPct;
      const swayX = Math.sin(this.time * 6.2 - t * 6.5) * (14 + t * 24);
      const r = (18 + t * 115) * (deb.radius / 113);
      const dx = Math.round(tx + swayX + Math.cos(deb.angle) * r);
      const dy = Math.round(floorY - t * totalHeight);
      ctx.fillStyle = deb.color;
      ctx.fillRect(dx, dy, deb.size, deb.size);
    }

    ctx.restore();

    // Process pending instant photo screenshot snapshot
    if (this.pendingPhotoCapture && ctx.canvas) {
      try {
        const item = this.pendingPhotoCapture;
        this.pendingPhotoCapture = null;
        const cw = ctx.canvas.width;
        const ch = ctx.canvas.height;
        const screenX = (item.worldX - this.camX) * this.zoom + cw / 2;
        const screenY = (item.worldY - this.camY) * this.zoom + ch / 2;

        const cropW = Math.min(cw, Math.max(180, 240 * this.zoom));
        const cropH = Math.min(ch, cropW * (100 / 160));
        const srcX = Math.max(0, Math.min(cw - cropW, screenX - cropW / 2));
        const srcY = Math.max(0, Math.min(ch - cropH, screenY - cropH / 2));

        const off = document.createElement('canvas');
        off.width = 160;
        off.height = 100;
        const offCtx = off.getContext('2d');
        if (offCtx) {
          offCtx.drawImage(ctx.canvas, srcX, srcY, cropW, cropH, 0, 0, 160, 100);
          item.photo.imageData = off.toDataURL('image/jpeg', 0.82);
        }
      } catch {
        // Ignored
      }
    }
  }

  private drawPlazaScenery(ctx: CanvasRenderingContext2D, floorY: number, ox: number) {
    // Decorative plaza lampposts & trees
    for (const rawTx of [-120, 385, 880, 1340]) {
      const tx = rawTx + ox;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 6, floorY - 78, 12, 78);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(tx - 32, floorY - 122, 64, 48);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(tx - 24, floorY - 134, 48, 22);
    }

    // Plaza Welcome Archway (center backdrop)
    ctx.fillStyle = '#334155';
    ctx.fillRect(500 + ox, floorY - 224, 12, 224);
    ctx.fillRect(768 + ox, floorY - 224, 12, 224);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(490 + ox, floorY - 252, 300, 34);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(490 + ox, floorY - 252, 300, 34);
    ctx.font = 'bold 15px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(this.lang === 'en' ? 'FRUIT PLAZA · MEYDAN' : 'MEYVE MEYDANI · PLAZA', 640 + ox, floorY - 230);

    // Stand 1: Coconut Stand (left)
    const cx = 170 + ox;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 52, floorY - 118, 6, 118);
    ctx.fillRect(cx + 46, floorY - 118, 6, 118);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(cx - 56, floorY - 46, 112, 46);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(cx - 62, floorY - 134, 124, 22);
    ctx.fillStyle = '#b45309';
    for (let sx = cx - 58; sx < cx + 56; sx += 14) {
      ctx.fillRect(sx, floorY - 116, 10, 6);
    }
    for (const oxx of [-28, -10, 8, 26]) {
      ctx.fillStyle = '#713f12';
      ctx.fillRect(cx + oxx - 5, floorY - 58, 11, 12);
      ctx.fillStyle = '#a16207';
      ctx.fillRect(cx + oxx - 3, floorY - 56, 4, 4);
    }
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(this.lang === 'en' ? 'COCONUT BAR' : 'H.CEVİZİ STANDI', cx, floorY - 120);

    // Stand 2: Lemon Stand (center)
    const lx = 640 + ox;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(lx - 54, floorY - 114, 6, 114);
    ctx.fillRect(lx + 48, floorY - 114, 6, 114);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(lx - 58, floorY - 48, 116, 48);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx - 62, floorY - 52, 124, 6);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#eab308' : '#f8fafc';
      ctx.fillRect(lx - 64 + i * 16, floorY - 130, 16, 20);
    }
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(lx - 26, floorY - 68, 14, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(lx - 24, floorY - 62, 10, 9);
    ctx.fillRect(lx + 10, floorY - 60, 10, 8);
    ctx.fillRect(lx + 24, floorY - 60, 10, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(lx - 42, floorY - 34, 84, 14);
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fde047';
    ctx.fillText(this.lang === 'en' ? 'LEMONADE' : 'LİMON STANDI', lx, floorY - 24);

    // Stand 3: Strawberry Stand (right)
    const sx2 = 1095 + ox;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(sx2 - 52, floorY - 114, 6, 114);
    ctx.fillRect(sx2 + 46, floorY - 114, 6, 114);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(sx2 - 56, floorY - 46, 112, 46);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#e11d48' : '#ffe4e6';
      ctx.fillRect(sx2 - 64 + i * 16, floorY - 130, 16, 20);
    }
    for (const oxx of [-28, -4, 20]) {
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(sx2 + oxx - 7, floorY - 56, 14, 10);
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(sx2 + oxx - 3, floorY - 58, 6, 3);
    }
    ctx.fillStyle = '#881337';
    ctx.fillRect(sx2 - 44, floorY - 34, 88, 14);
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#ffe4e6';
    ctx.fillText(this.lang === 'en' ? 'STRAWBERRY' : 'ÇİLEK STANDI', sx2, floorY - 24);
  }

  private drawTrainStationWorld(ctx: CanvasRenderingContext2D, floorY: number, visStart: number, visEnd: number) {
    // 1. Main Train Station Platform & Canopy (x = 120 .. 1120)
    if (1140 >= visStart && 100 <= visEnd) {
      // Overhead Station Canopy
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(210, floorY - 258, 10, 258);
      ctx.fillRect(1020, floorY - 258, 10, 258);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(160, floorY - 278, 920, 22);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(160, floorY - 260, 920, 4);

      // Station Signboard
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(460, floorY - 322, 340, 36);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(460, floorY - 322, 340, 36);
      ctx.font = 'bold 16px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#facc15';
      ctx.fillText(this.lang === 'en' ? 'FRUIT CENTRAL STATION' : 'MEYVE TREN İSTASYONU', 630, floorY - 299);

      // Analog Station Clock & Departure Board
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(310, floorY - 220, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(310, floorY - 220);
      ctx.lineTo(310, floorY - 234);
      ctx.moveTo(310, floorY - 220);
      ctx.lineTo(322, floorY - 218);
      ctx.stroke();

      // Ticket Kiosk (left of platform)
      ctx.fillStyle = '#334155';
      ctx.fillRect(128, floorY - 126, 76, 126);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(140, floorY - 96, 52, 42);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(136, floorY - 118, 60, 14);
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(this.lang === 'en' ? 'TICKETS' : 'BİLET', 166, floorY - 108);

      // Station Waiting Bench (far right of platform)
      ctx.fillStyle = '#78350f';
      ctx.fillRect(940, floorY - 32, 74, 8);
      ctx.fillRect(940, floorY - 56, 74, 14);
      ctx.fillStyle = '#475569';
      ctx.fillRect(946, floorY - 24, 6, 24);
      ctx.fillRect(1002, floorY - 24, 6, 24);
    }

    // 2. Scenic Railway Pines & Distance Signs along route
    const firstTree = Math.max(1500, Math.floor(visStart / 900) * 900);
    for (let tx = firstTree; tx <= visEnd && tx < 23500; tx += 900) {
      if (tx >= 11850 && tx <= 13450) continue; // skip inside connected Plaza
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 5, floorY - 70, 10, 70);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(tx - 26, floorY - 118, 52, 52);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(tx - 18, floorY - 134, 36, 22);
    }

    // 3. Connected Limon'un Evi Stop Signboard (x = 23820..24600)
    if (24620 >= visStart && 23700 <= visEnd) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(24150, floorY - 178, 8, 178);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(24020, floorY - 216, 268, 42);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(24020, floorY - 216, 268, 42);
      ctx.font = 'bold 13px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(this.lang === 'en' ? "LEMON'S HOUSE STOP →" : 'LİMON’UN EVİ DURAĞI →', 24154, floorY - 190);
    }
  }

  private drawTrainInterior(ctx: CanvasRenderingContext2D, floorY: number) {
    const tx = Math.round(this.trainX);
    const tw = this.trainWidth;
    const tFloorY = floorY - this.trainFloorOffset;
    const tRoofY = floorY - this.trainCeilingOffset;
    const th = tFloorY - tRoofY;

    // Exterior Rear Shell Wall (dark brushed steel interior)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx + 8, tRoofY, tw - 16, th);

    // Warm Interior Ceiling Strip & Overhead Handrails
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(tx + 28, tRoofY + 12, 654, 5);
    ctx.fillStyle = 'rgba(254, 243, 199, 0.08)';
    ctx.fillRect(tx + 24, tRoofY + 17, 662, th - 20);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(tx + 40, tRoofY + 26, 630, 3);

    // 5 Wide Panoramic Background Windows! (Clear tinted sky glass so background scenery passes through!)
    const winPositions = [110, 224, 338, 452, 540];
    for (const wxRel of winPositions) {
      const wx = tx + wxRel;
      const wy = tRoofY + 34;
      const ww = 76;
      const wh = 62;
      // Cut sky-tinted window glass showing sky/scenery behind!
      ctx.fillStyle = this.isDaytime() ? 'rgba(186, 230, 253, 0.24)' : 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, wy, ww, wh);
      // Glint diagonal highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(wx + 8, wy + 8, 12, 24);
    }

    // Cab Divider Wall & Rear Wall
    ctx.fillStyle = '#334155';
    ctx.fillRect(tx + 8, tRoofY, 10, th);
    ctx.fillRect(tx + 690, tRoofY, 10, th);

    // Carriage Interior Floor Deck
    ctx.fillStyle = '#475569';
    ctx.fillRect(tx + 8, tFloorY - 4, tw - 16, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(tx + 12, tFloorY + 6, tw - 24, 10);

    // 10 Cushioned Passenger Seats inside the carriage!
    for (let i = 0; i < this.trainSeats.length; i++) {
      const sx = Math.round(tx + this.trainSeats[i].offsetX);
      // Seat backrest
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(sx - 14, tFloorY - 58, 9, 38);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sx - 12, tFloorY - 56, 3, 28);
      // Seat cushion
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(sx - 14, tFloorY - 22, 26, 8);
      // Seat pedestal leg
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx - 6, tFloorY - 14, 6, 10);
    }

    // Driver Cab Console inside front right (tx + 700..770)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(tx + 710, tFloorY - 44, 50, 40);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(tx + 720, tFloorY - 38, 16, 10);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(tx + 742, tFloorY - 38, 10, 10);
  }

  private drawTrainForeground(ctx: CanvasRenderingContext2D, floorY: number) {
    const tx = Math.round(this.trainX);
    const tw = this.trainWidth;
    const tFloorY = floorY - this.trainFloorOffset;
    const tRoofY = floorY - this.trainCeilingOffset;
    const th = tFloorY - tRoofY;

    // Undercarriage Bogies & 6 Spinning Steel Wheels!
    const wheelAngle = (this.trainX * 0.06) % (Math.PI * 2);
    for (const wxOff of [70, 130, 360, 420, 640, 710]) {
      const wx = tx + wxOff;
      const wy = floorY - 14;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, wy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Rotating wheel spoke
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(wheelAngle) * 8, wy - Math.sin(wheelAngle) * 8);
      ctx.lineTo(wx + Math.cos(wheelAngle) * 8, wy + Math.sin(wheelAngle) * 8);
      ctx.stroke();
    }

    // Sloped Streamlined Nose Front (right side) & Windshield
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(tx + 695, tRoofY);
    ctx.lineTo(tx + tw - 28, tRoofY + 26);
    ctx.lineTo(tx + tw, tFloorY + 6);
    ctx.lineTo(tx + 695, tFloorY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.fillRect(tx + 716, tRoofY + 28, 38, 52);

    // Bright Glowing Yellow Headlight on Front Nose
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tx + tw - 8, tFloorY - 26, 10, 14);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
    ctx.beginPath();
    ctx.moveTo(tx + tw + 2, tFloorY - 22);
    ctx.lineTo(tx + tw + 135, tFloorY - 56);
    ctx.lineTo(tx + tw + 135, tFloorY + 12);
    ctx.closePath();
    ctx.fill();

    // Animated Sliding Passenger Doors (2 doors at +35 and +635)
    for (const dxOff of [35, 635]) {
      const dx = tx + dxOff;
      const doorH = 108;
      const doorY = tFloorY - doorH - 4;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(dx, doorY, 48, doorH);
      if (!this.trainDoorsOpen) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
        ctx.fillRect(dx + 2, doorY + 2, 21, doorH - 4);
        ctx.fillRect(dx + 25, doorY + 2, 21, doorH - 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(dx + 22, doorY + 2, 4, doorH - 4);
      } else {
        // Open retracted leaves
        ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
        ctx.fillRect(dx - 8, doorY + 2, 10, doorH - 4);
        ctx.fillRect(dx + 46, doorY + 2, 10, doorH - 4);
      }
    }

    // Outer Painted Trim Band & Roof Crown
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tx + 8, tRoofY - 10, 692, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(tx + 8, tFloorY - 12, 692, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(tx + 210, tRoofY - 28, 280, 18);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tx + 210, tRoofY - 28, 280, 18);
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    const destName =
      this.trainDestination === 'plaza'
        ? this.tr('MEYVE MEYDANI', 'FRUIT PLAZA')
        : this.trainDestination === 'house'
          ? this.tr('LİMON’UN EVİ', "LEMON'S HOUSE")
          : this.tr('TREN İSTASYONU', 'TRAIN STATION');
    ctx.fillText(
      this.trainTraveling ? `🚆 → ${destName}` : `🚆 ${destName}`,
      tx + 350,
      tRoofY - 15
    );
  }

  private stepRopes() {
    if (this.ropes.length === 0) return;
    // Prune ropes connected to deleted characters/items
    this.ropes = this.ropes.filter(
      (r) => this.resolveRopeEndpointPos(r.a) !== null && this.resolveRopeEndpointPos(r.b) !== null
    );
    const floorY = this.floorY();

    for (let iter = 0; iter < 4; iter++) {
      for (const r of this.ropes) {
        const p1 = this.resolveRopeEndpointPos(r.a);
        const p2 = this.resolveRopeEndpointPos(r.b);
        if (!p1 || !p2) continue;

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        if (dist <= r.restLength) continue; // rope only pulls taut!

        const diff = (dist - r.restLength) / dist;
        const aFixed =
          r.a.kind === 'world' ||
          (r.a.kind === 'item' && this.items.find((i) => i.id === r.a.id)?.pinned) ||
          (r.a.kind === 'char' && this.characters.find((c) => c.id === r.a.id)?.pinned);
        const bFixed =
          r.b.kind === 'world' ||
          (r.b.kind === 'item' && this.items.find((i) => i.id === r.b.id)?.pinned) ||
          (r.b.kind === 'char' && this.characters.find((c) => c.id === r.b.id)?.pinned);

        if (aFixed && bFixed) continue;
        const wA = aFixed ? 0 : bFixed ? 1 : 0.5;
        const wB = bFixed ? 0 : aFixed ? 1 : 0.5;
        const moveAx = dx * diff * wA * 0.72;
        const moveAy = dy * diff * wA * 0.72;
        const moveBx = -dx * diff * wB * 0.72;
        const moveBy = -dy * diff * wB * 0.72;

        if (wA > 0) {
          if (r.a.kind === 'item') {
            const it = this.items.find((i) => i.id === r.a.id);
            if (it && it.id !== this.draggedItemId) {
              it.x += moveAx;
              it.y = Math.min(floorY - it.height / 2, it.y + moveAy);
              it.vx += moveAx * 4;
              it.vy += moveAy * 4;
            }
          } else if (r.a.kind === 'char') {
            const ch = this.characters.find((c) => c.id === r.a.id);
            if (ch && ch.grabbedPart === null) {
              const node = this.getRagdollNode(ch, r.a.part ?? 'torso');
              node.x += moveAx;
              node.y += moveAy;
            }
          }
        }
        if (wB > 0) {
          if (r.b.kind === 'item') {
            const it = this.items.find((i) => i.id === r.b.id);
            if (it && it.id !== this.draggedItemId) {
              it.x += moveBx;
              it.y = Math.min(floorY - it.height / 2, it.y + moveBy);
              it.vx += moveBx * 4;
              it.vy += moveBy * 4;
            }
          } else if (r.b.kind === 'char') {
            const ch = this.characters.find((c) => c.id === r.b.id);
            if (ch && ch.grabbedPart === null) {
              const node = this.getRagdollNode(ch, r.b.part ?? 'torso');
              node.x += moveBx;
              node.y += moveBy;
            }
          }
        }
      }
    }
  }

  public getHudSnapshot(): HudSnapshot {
    let contextTarget: ContextTarget | null = null;
    if (this.contextTargetRef) {
      if (this.contextTargetRef.kind === 'character') {
        const c = this.characters.find((ch) => ch.id === this.contextTargetRef!.id && !ch.removed);
        if (c) {
          const sp = this.worldToScreen(c.ragdoll.head.x, c.ragdoll.head.y - 36);
          contextTarget = {
            kind: 'character',
            id: c.id,
            name: c.name,
            pinned: Boolean(c.pinned),
            screenX: sp.x,
            screenY: sp.y,
          };
        } else {
          this.contextTargetRef = null;
        }
      } else if (this.contextTargetRef.kind === 'train') {
        if (this.mapId === 'train_station') {
          const sp = this.worldToScreen(this.trainX + this.trainWidth * 0.5, this.floorY() - this.trainCeilingOffset - 22);
          contextTarget = {
            kind: 'train',
            id: 1,
            name: this.tr('Meyve Treni', 'Fruit Train'),
            pinned: false,
            screenX: sp.x,
            screenY: sp.y,
          };
        } else {
          this.contextTargetRef = null;
        }
      } else if (this.contextTargetRef.kind === 'vehicle') {
        const pv = this.playerVehicles.find((v) => v.id === this.contextTargetRef!.id);
        if (pv) {
          const sp = this.worldToScreen(pv.x, pv.y - pv.height - 16);
          contextTarget = {
            kind: 'vehicle',
            id: pv.id,
            name: pv.name,
            pinned: Boolean(pv.pinned),
            screenX: sp.x,
            screenY: sp.y,
          };
        } else {
          this.contextTargetRef = null;
        }
      } else {
        const it = this.items.find((i) => i.id === this.contextTargetRef!.id && !i.consumed);
        if (it) {
          const sp = this.worldToScreen(it.x, it.y - it.height * 0.5 - 16);
          contextTarget = {
            kind: 'item',
            id: it.id,
            name: it.kind.replace(/_/g, ' '),
            pinned: Boolean(it.pinned),
            screenX: sp.x,
            screenY: sp.y,
          };
        } else {
          this.contextTargetRef = null;
        }
      }
    }

    const docChar =
      this.doctorViewCharId !== null
        ? (this.characters.find((c) => c.id === this.doctorViewCharId && !c.removed) ?? null)
        : null;
    if (this.doctorViewCharId !== null && !docChar) {
      this.doctorViewCharId = null;
    }

    const ctrlChar =
      this.controlPanelCharId !== null
        ? (this.characters.find((c) => c.id === this.controlPanelCharId && !c.removed) ?? null)
        : null;
    if (this.controlPanelCharId !== null && !ctrlChar) {
      this.controlPanelCharId = null;
    }

    const ctrlVeh =
      this.controlPanelVehicleId !== null
        ? (this.playerVehicles.find((v) => v.id === this.controlPanelVehicleId) ?? null)
        : null;
    if (this.controlPanelVehicleId !== null && !ctrlVeh) {
      this.controlPanelVehicleId = null;
    }

    return {
      mapId: this.mapId,
      characterCount: this.characters.length,
      aliveCount: this.characters.filter((c) => c.alive).length,
      ambulanceCount: this.vehicles.filter((v) => v.kind === 'ambulance').length,
      policeCount: this.characters.filter((c) => c.kind === 'police').length,
      hasTrendingStream: this.characters.some((o) => !o.removed && o.alive && o.livestreaming && o.isTrendingStream),
      weather: this.weather,
      autoWeather: this.autoWeather,
      eventFeed: [...this.eventFeed],
      inspectedCharacter: this.inspectedCharacter,
      doctorViewCharacter: docChar ? { ...docChar } : null,
      controlPanelCharacter: ctrlChar ? { ...ctrlChar } : null,
      controlPanelVehicle: ctrlVeh ? { ...ctrlVeh } : null,
      contextTarget,
      xrayScanning: this.xrayScanTimer > 0,
      elevatorFloor: this.elevatorFloor,
      selectedCount: this.selectedItemIds.size,
      ropeCount: this.ropes.length,
      prisonSchedule: this.mapId === 'prison' ? this.getPrisonScheduleSnapshot() : undefined,
      guardCount: this.characters.filter((c) => c.alive && (c.kind === 'guard' || c.kind === 'warden' || c.kind === 'cadet')).length,
      activityPrompt: this.getActivityPrompt(),
      timeOfDay: this.timeOfDay,
      autoDayNight: this.autoDayNight,
      dayPhaseLabel: this.getDayPhaseLabel(),
      season: this.season,
      toiletEnabled: this.toilet.enabled,
      toiletDirty: this.toilet.dirty,
      toiletUses: this.toilet.usesSinceClean,
      toiletOccupied: this.toilet.occupantId !== null,
      photos: this.photos.map((p) => ({ ...p })),
      cameraFollow: this.cameraFollowTarget ? { ...this.cameraFollowTarget } : null,
      trainState:
        this.mapId === 'train_station'
          ? {
              currentStop: this.trainCurrentStop,
              destination: this.trainDestination,
              traveling: this.trainTraveling,
              progress:
                this.trainTraveling && this.trainTravelDuration > 0
                  ? Math.min(1, Math.max(0, this.trainTravelElapsed / this.trainTravelDuration))
                  : 0,
              timeLeft: this.trainTraveling ? Math.max(0, this.trainTravelDuration - this.trainTravelElapsed) : 0,
              boardingOpen: this.trainDoorsOpen,
            }
          : undefined,
    };
  }
}
