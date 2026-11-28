import { DrinkKind, FoodKind, Lang, MapId, MedicalKind, ModId, PlayerVehicleKind, PropKind, WeaponKind, WeatherType } from './types';

export interface UiStrings {
  gameTitle: string;
  gameSubtitle: string;
  play: string;
  workshop: string;
  settings: string;
  back: string;
  menuBtn: string;
  // Map select
  mapSelectTitle: string;
  mapSelectDesc: string;
  startMap: string;
  maps: Record<MapId, { name: string; desc: string; details: string }>;
  // Main menu stage
  waveHint: string;
  menuAudioHint: string;
  activeModsCount: (n: number) => string;
  // Workshop
  workshopTitle: string;
  workshopDesc: string;
  modLoad: string;
  modLoaded: string;
  modResetAll: string;
  playWithMods: string;
  mods: Record<ModId, { name: string; desc: string }>;
  // Settings
  settingsTitle: string;
  settingsDesc: string;
  languageLabel: string;
  langTr: string;
  langEn: string;
  soundControlsLabel: string;
  musicVolumeLabel: string;
  dayNightMusicVolumeLabel: string;
  ambienceVolumeLabel: string;
  sfxVolumeLabel: string;
  muteAll: string;
  unmuteAll: string;
  soundOn: string;
  soundOff: string;
  // Portrait hint
  portraitHint: string;
  close: string;
  // TopHud
  hudFruits: string;
  hudAmbulance: string;
  hudPolice: string;
  hudGuards: string;
  zoomOut: string;
  zoomIn: string;
  resetCam: string;
  pause: string;
  resume: string;
  slowMo: string;
  muteTitle: string;
  unmuteTitle: string;
  muteMusicTitle: string;
  unmuteMusicTitle: string;
  muteSfxTitle: string;
  unmuteSfxTitle: string;
  resetWorld: string;
  resetShort: string;
  clearMap: string;
  callAmbulance: string;
  triggerXray: string;
  spawnBtn: string;
  // SpawnMenu
  toolTitle: string;
  toolDrag: string;
  toolFeed: string;
  toolPan: string;
  toolDelete: string;
  toolRope: string;
  toolSelect: string;
  tabFruits: string;
  tabFood: string;
  tabDrinks: string;
  tabWeapons: string;
  tabProps: string;
  tabVehicles: string;
  tabMedical: string;
  tabClothes: string;
  tabEvents: string;
  tabWeather: string;
  weatherTitle: string;
  weatherDesc: string;
  autoWeatherLabel: string;
  autoWeatherOn: string;
  autoWeatherOff: string;
  weatherTypes: Record<WeatherType, { label: string; desc: string }>;
  dayCycleTitle: string;
  dayCycleDesc: string;
  autoDayNightLabel: string;
  morningBtn: string;
  noonBtn: string;
  eveningBtn: string;
  nightBtn: string;
  toiletClean: string;
  toiletDirty: string;
  warmJacketLabel: string;
  warmJacketDesc: string;
  flowerLabel: string;
  flowerDesc: string;
  pompomHatLabel: string;
  pompomHatDesc: string;
  tshirtLabel: string;
  tshirtDesc: string;
  pantsLabel: string;
  pantsDesc: string;
  bananaPeelLabel: string;
  bananaPeelDesc: string;
  eventsDesc: string;
  eventToxicBurgerTitle: string;
  eventToxicBurgerDesc: string;
  eventFightTitle: string;
  eventFightDesc: string;
  eventExplosionTitle: string;
  eventExplosionDesc: string;
  squareLog: string;
  logTabEvents: string;
  logTabGallery: string;
  logTabHighlights: string;
  starPhoto: string;
  unstarPhoto: string;
  photoTakenBy: string;
  photoTakenAt: string;
  photoQuote: string;
  noPhotosYet: string;
  noHighlightsYet: string;
  photoDetailTitle: string;
  photoClose: string;
  crateLabel: string;
  crateDesc: string;
  quickSpawnBtn: string;
  props: Record<PropKind, { label: string; desc: string }>;
  saveSlotsTitle: string;
  saveSlotsHint: string;
  slotLabel: (n: number) => string;
  slotEmpty: string;
  slotSave: string;
  slotLoad: string;
  slotClear: string;
  slotItemsCount: (items: number, ropes: number) => string;
  selectedBanner: (n: number) => string;
  pinSelected: string;
  deleteSelected: string;
  clearSelection: string;
  foods: Record<FoodKind, { label: string; desc: string }>;
  drinks: Record<DrinkKind, { label: string; desc: string }>;
  weapons: Record<WeaponKind, { label: string; desc: string }>;
  vehicles: Record<PlayerVehicleKind, { label: string; desc: string }>;
  medical: Record<MedicalKind, { label: string; desc: string }>;
  autopsyTitle: string;
  causeOfDeathLabel: string;
  damagedPartsLabel: string;
  epidemiologyTitle: string;
  infectionHistoryLabel: string;
  noInfection: string;
  clickForAutopsy: string;
  charOptions: {
    strawberry: { label: string; desc: string };
    coconut: { label: string; desc: string };
    lemon: { label: string; desc: string };
    orange: { label: string; desc: string };
    batonOrange: { label: string; desc: string };
    knifer: { label: string; desc: string };
    gunner: { label: string; desc: string };
    streamer: { label: string; desc: string };
    police: { label: string; desc: string };
    doctor: { label: string; desc: string };
    cashier: { label: string; desc: string };
    guard: { label: string; desc: string };
    cadet: { label: string; desc: string };
    warden: { label: string; desc: string };
    prisoner: { label: string; desc: string };
    janitor: { label: string; desc: string };
    shotgun: { label: string; desc: string };
    rpgFruit: { label: string; desc: string };
    swat: { label: string; desc: string };
    builder: { label: string; desc: string };
  };
  contextDoctorView: string;
  contextControlPanel: string;
  contextFlip: string;
  contextFreeze: string;
  contextUnfreeze: string;
  contextDelete: string;
  controlPanelTitle: string;
  vehiclePanelTitle: string;
  controlWalkLeft: string;
  controlWalkRight: string;
  controlRun: string;
  controlStamina: string;
  controlOutOfBreath: string;
  controlRandomDance: string;
  controlGestureWave: string;
  controlGestureSalute: string;
  controlGestureCheer: string;
  controlKeyboardHint: string;
  controlJoystickHint: string;
  vehicleSpeed: string;
  vehicleBoost: string;
  vehicleHorn: string;
  vehicleLights: string;
  doctorViewTitle: string;
  doctorHeartRate: string;
  doctorFlatline: string;
  doctorCardiacArrest: string;
  doctorArrhythmia: string;
  doctorStatusArrhythmia: string;
  doctorBloodCounter: string;
  doctorAirway: string;
  doctorConsciousness: string;
  doctorHpLabel: string;
  doctorTempLabel: string;
  doctorStatusHeader: string;
  doctorStatusHealthy: string;
  doctorStatusFlu: string;
  doctorStatusConjunctivitis: string;
  doctorStatusCardiacArrest: string;
  doctorStatusBleeding: string;
  doctorStatusAnesthesia: string;
  doctorStatusPoisoned: string;
  doctorStatusBurning: string;
  doctorStatusSuffocating: string;
  doctorStatusHypothermia: string;
  doctorStatusDead: string;
  doctorStatusLungStabbed: string;
  doctorStatusStomachStabbed: string;
  doctorStatusFootStabbed: string;
  doctorStatusHeadStabbed: string;
  medicalDiseaseHeader: string;
  contextFollowCam: string;
  contextUnfollowCam: string;
  followingLabel: string;
  unfollowBtn: string;
  trainWhereBtn: string;
  trainDestPlaza: string;
  trainDestHouse: string;
  trainDestStation: string;
  trainFollowBtn: string;
  trainTraveling: string;
  trainArrived: string;
}

export const UI_TEXT: Record<Lang, UiStrings> = {
  tr: {
    gameTitle: 'Meyve Meydanı',
    gameSubtitle: '2D Ragdoll Fizik & Meyve Kaos Sandbox',
    play: 'Oyna',
    workshop: 'Çalışma Alanı',
    settings: 'Ayarlar',
    back: 'Geri Dön',
    menuBtn: 'Ana Menü',
    mapSelectTitle: 'Harita Seç',
    mapSelectDesc: 'Oynamak istediğin sandbox bölgesini seç ve kaosu başlat.',
    startMap: 'Haritaya Gir',
    maps: {
      plaza: {
        name: 'Meyve Meydanı (Fruit Plaza)',
        desc: 'Hindistan cevizi, limon ve çilek tezgahlarıyla dolu açık hava meydanı · Tüm hava olayları karakterleri doğrudan etkiler.',
        details: 'Meyve Standları · Açık Alan · Tam Hava Etkisi',
      },
      store: {
        name: 'Meyve Marketi (Mağaza)',
        desc: 'Kasiyer çalışanı, sıcak iç mekan ve reyonlarda cipsler! Silah patlarsa cipsler uçar; hasta etmek için yağmurda meyveyi dışarı at.',
        details: 'Sıcak İç Mekan · Uçan Cipsler · Dışarıda Yağmur',
      },
      hospital: {
        name: 'Şehir Hastanesi (3 Katlı)',
        desc: 'Otomatik asansör (içinde meyve varsa katlarda 5 sn durur), Röntgen (kırık kemik tarama), Ameliyat Odası ve çiçek getiren ziyaretçili 2 Hasta Odası.',
        details: '3 Katlı · Asansör · Röntgen & Ameliyat · 2 Hasta Odası',
      },
      pool: {
        name: 'Piranalı Havuz (Pool)',
        desc: 'Geniş yüzme havuzu, atlama tahtası ve platformlar! Dikkat: Havuzdaki aç piranalar suya giren meyvelere saldırır.',
        details: 'Yüzme Havuzu · Aç Piranalar · Su Fiziği',
      },
      prison: {
        name: 'Meyve Hapishanesi (Prison)',
        desc: 'Dokununca açılan hücre kapıları, 10 mahkum, 5 yeşil önlüklü gardiyan ve 1 bekçi! Her 30 sn yeni etkinlik & hedef bölge · Ambulans/polis giremez.',
        details: '10 Mahkum · 5 Gardiyan · 1 Bekçi · 30s Etkinlik',
      },
      tower: {
        name: 'Gökdelen Kule (Tower)',
        desc: '5000 kilometre uzunluğunda devasa gökdelen kulesi! Asansör binanın en üst katına kadar 10 saniye durarak çıkar. Yüksekten düşenler çığlık atarak anında ölür!',
        details: 'Devasa Gökdelen · 10 Sn Asansör Duraklaması · Ölümcül Düşüş',
      },
      infinite_plaza: {
        name: 'Sonsuz Meydan (Boş Alan)',
        desc: 'Uçsuz bucaksız boş sandbox alanı! Karakterleri ve arabaları kendin yerleştir, joystick ile sür ve sınır olmadan dene.',
        details: 'Sonsuz Yatay Alan · Boş Başlangıç · Sürülebilir Araçlar',
      },
      stairs: {
        name: 'Kademeli Merdiven Haritası',
        desc: 'Devasa kademeli basamak merdivenleri! Yüksekten düşenler merdiven boyunca ragdoll olup hızla yuvarlanarak aşağı düşer.',
        details: 'Basamak Merdivenler · Yuvarlanma Fiziği · Yüksek Düşüş',
      },
      house: {
        name: 'Yayıncı Limon’un Evi (Ev)',
        desc: 'Duvarları yıkılabilen ve çatısı başına çöktürülebilen yayıncı evi! İçeride canlı yayın açan Limon, üstteki sohbet monitörü ve dışarıda sokak lambaları var.',
        details: 'Yayıncı Limon · Canlı Sohbet Monitörü · Çöken Çatı',
      },
      train_station: {
        name: 'Tren İstasyonu',
        desc: '10 koltuklu camlı yolcu treni, rahatlatıcı müzik ve bağlı demiryolu hattı! Üstteki menüden treni 30 saniyede Meyve Meydanı veya Limon’un Evi durağına gönder.',
        details: '10 Koltuklu Tren · Bağlı Haritalar · 30 Sn Yolculuk',
      },
    },
    waveHint: 'Meyveler seni selamlıyor · Üzerlerine tıkla!',
    menuAudioHint: 'Derin ortam müziğini başlatmak için ekrana dokun',
    activeModsCount: (n) => `${n} hazır mod aktif`,
    workshopTitle: 'Çalışma Alanı · Hazır Modlar',
    workshopDesc: 'Meyve Meydanı fiziğini ve kurallarını değiştiren hazır modları yükle veya kaldır.',
    modLoad: 'Modu Yükle',
    modLoaded: 'Yüklendi',
    modResetAll: 'Modları Temizle',
    playWithMods: 'Modlarla Oyna',
    mods: {
      low_gravity: {
        name: 'Ay Yerçekimi Modu',
        desc: 'Yerçekimini %62 azaltır; meyveleri havaya fırlattığında ağır çekimde süzülürler.',
      },
      giant_fruits: {
        name: 'Dev Meyveler Modu',
        desc: 'Meydan karakterleri dev boyuta büyür ve çarpışmaları daha sert olur.',
      },
      chaos_weapons: {
        name: 'Silahlı Kaos Modu',
        desc: 'Meydana yeni doğan karakterler rastgele tabanca, tüfek veya bıçakla gelir.',
      },
      god_mode: {
        name: 'Ölümsüz Meyveler',
        desc: 'Karakterler yüksekten düşse de parçalanmaz, kan kaybından veya zehirden ölmez.',
      },
      hyper_speed: {
        name: 'Hiper Hız Modu',
        desc: 'Meyveler çok hızlı yürür, polis ve paramedik ekipleri koşarak müdahale eder.',
      },
    },
    settingsTitle: 'Ayarlar',
    settingsDesc: 'Dil tercihini ve ses seviyelerini buradan düzenleyebilirsin.',
    languageLabel: 'Oyun Dili',
    langTr: 'Türkçe',
    langEn: 'English',
    soundControlsLabel: 'Ses & Müzik Kontrolleri',
    musicVolumeLabel: 'Ana Menü Müziği',
    dayNightMusicVolumeLabel: 'Oyun İçi Sabah/Gece Müziği',
    ambienceVolumeLabel: 'Oyun İçi Arka Plan Sesi',
    sfxVolumeLabel: 'Oyun Efektleri (SFX)',
    muteAll: 'Tüm Sesi Kapat',
    unmuteAll: 'Sesi Aç',
    soundOn: 'Açık',
    soundOff: 'Kapalı',
    portraitHint: '16:9 tam ekran deneyim için telefonunuzu yatay çevirin.',
    close: 'Kapat',
    hudFruits: 'Meyve',
    hudAmbulance: 'Ambulans',
    hudPolice: 'Polis',
    hudGuards: 'Gardiyan',
    zoomOut: 'Uzaklaştır',
    zoomIn: 'Yakınlaştır',
    resetCam: 'Kamerayı Sıfırla (100%)',
    pause: 'Duraklat',
    resume: 'Devam',
    slowMo: 'Ağır Çekim',
    muteTitle: 'Tüm Sesi Kapat',
    unmuteTitle: 'Tüm Sesi Aç',
    muteMusicTitle: 'Müziği Kapat',
    unmuteMusicTitle: 'Müziği Aç',
    muteSfxTitle: 'Efektleri ve Arka Planı Kapat',
    unmuteSfxTitle: 'Efektleri ve Arka Planı Aç',
    resetWorld: 'Meydanı Sıfırla',
    resetShort: 'Sıfırla',
    clearMap: 'Haritayı Temizle',
    callAmbulance: 'Ambulans Çağır',
    triggerXray: 'Röntgen Çek',
    spawnBtn: 'Spawn',
    toolTitle: 'Kontrol Aracı',
    toolDrag: 'Tut & Fırlat',
    toolFeed: 'Ekle / Yedir',
    toolPan: 'Kamera Kaydır',
    toolDelete: 'Kaldır / Kes',
    toolRope: 'İp Bağla',
    toolSelect: 'Tümünü Seç',
    tabFruits: 'Meyve',
    tabFood: 'Yemek',
    tabDrinks: 'İçecek',
    tabWeapons: 'Silah',
    tabProps: 'Eşya / Yapı',
    tabVehicles: 'Araçlar',
    tabClothes: 'Kıyafet',
    tabEvents: 'Olay',
    tabWeather: 'Hava',
    weatherTitle: 'Hava Durumu Kontrolü',
    weatherDesc: 'Hava durumu dünyada rastgele değişebilir ya da buradan istediğin havayı anında etkinleştirebilirsin.',
    autoWeatherLabel: 'Rastgele Hava Döngüsü',
    autoWeatherOn: 'Açık',
    autoWeatherOff: 'Kapalı',
    weatherTypes: {
      clear: { label: 'Açık Hava', desc: 'Sıcaklık 36.6°C dengelenir, meyveler keyifli olur' },
      rain: { label: 'Normal Yağmur', desc: 'Meyvelerin sıcaklığı yavaşça düşer, ıslanırlar' },
      snow: { label: 'Kar Yağışı', desc: 'Sert soğuk · Bazı meyvelere otomatik sıcak ceket verilir' },
      acid_rain: { label: 'Asit / Lav Yağmuru', desc: 'Karakterlere hafif hasar verir ve paniğe yol açar' },
      fog: { label: 'Yoğun Sis', desc: 'Görüş alanını kısıtlar ve meyveleri tedirgin eder' },
      wind: { label: 'Rüzgar', desc: 'Meyveler ve hafif eşyalar rüzgarın yönüne yavaşça çekilir' },
      tornado: { label: 'Hortum', desc: 'Yavaşça belirir, korku salar, eşyaları ve kolları parçalayıp fırlatır!' },
    },
    dayCycleTitle: 'Gece / Gündüz Döngüsü',
    dayCycleDesc: 'Sabah kuş ciklemeleri + neşeli piyano · Akşam/gece güçlü flüt + piyano çalar.',
    autoDayNightLabel: 'Otomatik Döngü',
    morningBtn: 'Sabah (08:00)',
    noonBtn: 'Öğle (13:00)',
    eveningBtn: 'Akşam (18:30)',
    nightBtn: 'Gece (23:00)',
    toiletClean: 'Tuvalet Temiz',
    toiletDirty: 'Tuvalet Kirli (5+!)',
    warmJacketLabel: 'Sıcak Kış Ceketi',
    warmJacketDesc: 'Meyveye giydir · Karda donmaktan kurtarır',
    flowerLabel: 'Çiçek Buketi',
    flowerDesc: 'Karaktere ver · Hastaya verip ağlayarak teselli eder',
    pompomHatLabel: 'Ponponlu Bere',
    pompomHatDesc: 'Karaktere giydir · Sevimli ponponlu kış şapkası',
    tshirtLabel: 'Renkli Tişört',
    tshirtDesc: 'Karaktere giydir · Yazlık rahat tişört',
    pantsLabel: 'Kot Pantolon',
    pantsDesc: 'Karaktere giydir · Şık kot pantolon',
    bananaPeelLabel: 'Muz Kabuğu',
    bananaPeelDesc: 'Yere bırakıldığında basanı kaydırıp ragdoll düşüren muz kabuğu!',
    eventsDesc: 'Meyve Meydanı’nda anında olay tetikleyin veya karakterlerin tepkilerini izleyin.',
    eventToxicBurgerTitle: 'Zehirli Burger Vakası Başlat',
    eventToxicBurgerDesc: 'Bir meyve zehirli burger yer, kusar, ateşi yükselir, canlı yayın açılır ve ambulans gelir.',
    eventFightTitle: 'Bıçaklı Kavga & Polis Müdahalesi',
    eventFightDesc: 'Bıçaklı meyve kendini savunup bıçaklar, kurban "Kanamam var!" der, meyve polisler gelir.',
    eventExplosionTitle: 'Patlama Şok Dalgası (Bomba)',
    eventExplosionDesc: 'Güçlü bir patlama tetikler — zemin ve duvarlarda kalıcı çatlaklar ve enkaz bırakır.',
    squareLog: 'Meydan Günlüğü',
    logTabEvents: 'Olaylar',
    logTabGallery: 'Fotoğraf Galerisi',
    logTabHighlights: 'Öne Çıkanlar',
    starPhoto: 'Öne Çıkar (Favori)',
    unstarPhoto: 'Öne Çıkanlardan Kaldır',
    photoTakenBy: 'Fotoğrafı Çeken',
    photoTakenAt: 'Çekildiği Zaman',
    photoQuote: 'Konuşulan Söz',
    noPhotosYet: 'Henüz fotoğraf çekilmedi. Karakterler telefonla konuşurken veya sohbet ederken anlık fotoğraflar burada birikecek!',
    noHighlightsYet: 'Henüz öne çıkan bir an yok. Beğendiğiniz fotoğrafların köşesindeki yıldıza (⭐) basarak favori anlarınızı buraya ekleyin!',
    photoDetailTitle: 'Meydan Hatırası',
    photoClose: 'Kapat',
    crateLabel: 'Tahta Kasa',
    crateDesc: 'Fiziksel engel · Mermilerle parçalanır',
    quickSpawnBtn: 'Bırak',
    props: {
      crate: { label: 'Tahta Kasa', desc: 'Fiziksel kutu · Üst üste dizilebilir' },
      game_console: { label: 'Oyun Konsolu', desc: 'Tıkla aç/kapat · RGB ışıklı konsol & gamepad' },
      television: { label: 'Televizyon', desc: 'Tıkla aç/kapat · Canlı piksel ekran' },
      table: { label: 'Masa', desc: 'Sağlam ahşap masa · Üzerine eşya konur' },
      chair: { label: 'Sandalye', desc: 'Oda & ev için ahşap sandalye' },
      brick_wall: { label: 'Tuğla Duvar', desc: 'Ev & kale yapımı için sağlam tuğla duvar' },
      wood_wall: { label: 'Odun Duvar', desc: 'Ahşap kulübe & oda duvarı bloku' },
      lamp: { label: 'Ayaklı Lamba', desc: 'Tıkla aç/kapat · Sıcak sarı oda aydınlatması' },
      concrete_block: { label: 'Beton Çatı Bloku', desc: 'Kat & tavan inşa etmek için uzun platform' },
      bomb: { label: 'Patlayıcı Bomba', desc: 'Dokun veya ateş et patlasın · Zemin & duvarlarda kalıcı çatlak ve enkaz bırakır!' },
      turret: { label: 'Otomatik Taret', desc: 'En yakın karakterlerin (polis dahil) başına dönüp kalp durduran headshot atar · Kaçak inşaatçıya ve hedefe vurmaz!' },
      spike_trap: { label: 'Diken Tuzağı', desc: 'Yerdeki keskin tuzak · Basan polislere ve diğerlerine ağır hasar verir, kaçak inşaatçı ve hedefi korur!' },
    },
    saveSlotsTitle: 'Yapı Kayıt Slotları (1-5)',
    saveSlotsHint: 'Seçili eşyaları (seçili yoksa tüm yapıyı) ipleriyle kaydedip yükle!',
    slotLabel: (n) => `Slot ${n}`,
    slotEmpty: 'Boş',
    slotSave: 'Kaydet',
    slotLoad: 'Yükle',
    slotClear: 'Sil',
    slotItemsCount: (items, ropes) => `${items} eşya · ${ropes} ip`,
    selectedBanner: (n) => `${n} eşya seçildi (Sürükle & Taşı)`,
    pinSelected: 'Sabitle / Çöz',
    deleteSelected: 'Seçiliyi Sil',
    clearSelection: 'Seçimi Kaldır',
    foods: {
      burger: { label: 'Normal Burger', desc: 'Mutlu eder ve +25 can yeniler' },
      apple: { label: 'Taze Elma', desc: 'Mutlu eder ve +25 can yeniler' },
      sandwich: { label: 'Sandviç', desc: 'Mutlu eder ve +25 can yeniler' },
      ramen: { label: 'Sıcak Ramen', desc: 'Buharlı noodle ve haşlanmış yumurta · Can yeniler ve keyif verir!' },
      toxic_burger: { label: 'Zehirli Burger', desc: 'Kusma, bayılma, ateş, canlı yayın & ambulans' },
      chips: { label: 'Cips Paketi', desc: 'Market reyonu atıştırmalığı · Silah sesinde uçar!' },
      kfc_bucket: { label: 'KFC Buketi / Kovası', desc: 'Basınca içinden kızarmış tavuk çıkar · %10 boğazda kalma riski!' },
      fried_chicken: { label: 'Kızarmış Tavuk', desc: 'Çıtır tavuk budu · %10 şansla boğazda kalıp boğar!' },
      poison_pill: { label: 'Zehir Hapı', desc: 'Boğazı yakar · Şiddetli öksürük ve aşırı kusma sonrası susuzluktan öldürür!' },
    },
    drinks: {
      cola: { label: 'Kola', desc: 'Serinletir · Ama 6 kez içerse mide bozulup kusar!' },
      water: { label: 'Su', desc: '6 kez içince tüm hastalık ve zehirleri iyileştirir' },
      suspicious_drink: {
        label: 'Şüpheli İçecek (Zehir Haplı)',
        desc: 'Tadı acı · 3 sn içinde öksürtür, 1 sn içinde morarıp boğulur',
      },
      toxic_cola: { label: 'Zehirli Kola', desc: 'Nefes borusunu 2 sn içinde kapatır' },
      energy_drink: { label: 'Enerji İçeceği', desc: 'Kalbi hızla çarptırıp durdurur' },
    },
    weapons: {
      pistol_9mm: { label: '9mm Tabanca', desc: 'Mermi hasarı: 24 · Sekme & kovan' },
      revolver: { label: 'Ağır Revolver', desc: 'Mermi hasarı: 48 · Sekme & kovan' },
      rifle_ak: { label: 'Taarruz Tüfeği', desc: 'Mermi hasarı: 19 · Sekme & kovan' },
      shotgun: { label: 'Pompalı Tüfek', desc: 'Mermi hasarı: 16 · Sekme & kovan' },
      rpg: { label: 'RPG Roketatar', desc: 'Sonsuza giden roket fırlatır · İnsanları parçalar & helikopteri patlatır!' },
      knife: { label: 'Meyve Bıçağı', desc: '-5 hasar · Kafa, akciğer, mide veya ayağı tutarak titrer' },
      baton: { label: 'Sert Sopa (Donk!)', desc: 'İnsanlara DONK diye vurur · Şok eder ve titretir' },
      pan: { label: 'Demir Tava', desc: 'Uzaktan fırlatılınca çarptığı yeri anında morartır · ÇANG!' },
      molotov: { label: 'Molotof Kokteyli', desc: 'Çarpınca patlayıp alev saçar · Karakterleri yakıp kömür gibi karartır!' },
      fire_extinguisher: { label: 'Yangın Söndürücü', desc: 'Yakındaki ateşe otomatik dönüp açılır · Yanan meyveleri söndürüp kurtarır!' },
    },
    vehicles: {
      sports_car: { label: 'Spor Araba', desc: 'Hızlı kırmızı spor araç · Joystick ile sür ve çarp!' },
      pickup_truck: { label: 'Kamyonet (Pikap)', desc: 'Güçlü mavi iş kamyoneti · Yüksek çarpma momentumu' },
      offroad_van: { label: 'Arazi Minibüsü', desc: 'Sağlam arazi taşıtı · Farlı ve kornalı sürüş' },
    },
    medical: {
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
        desc: '2 saniye içinde karakteri grip yapar (öksürük & ateş)',
      },
      eye_irritant_syringe: {
        label: 'Göz Yakıcı',
        desc: 'Karakterin gözlerini tutmasına yol açar, ardından bulaşıcı olmayan kokonjivit yapar',
      },
      eye_drops: {
        label: 'Göz Damlası',
        desc: 'Kokonjivitli karaktere uygulanırsa gözleri iyileştirir',
      },
      flu_syrup: {
        label: 'Grip Şurubu',
        desc: 'Grip olan karaktere uygulanırsa öksürüğü keser ve iyileştirir',
      },
      medkit: {
        label: 'İlk Yardım Çantası',
        desc: 'Ağır yaralı (Agony) veya kanamalı meyveleri hızla tedavi edip kaldırır',
      },
    },
    medicalDiseaseHeader: 'Hastalık İğneleri',
    tabMedical: 'Medikal',
    autopsyTitle: 'Otopsi Raporu',
    causeOfDeathLabel: 'Ölüm Nedeni',
    damagedPartsLabel: 'Hasarlı Vücut Bölgeleri',
    epidemiologyTitle: 'Epidemiyoloji Bölümü',
    infectionHistoryLabel: 'Bulaşma / Maruziyet Geçmişi',
    noInfection: 'Bulaşma veya enfeksiyon geçmişi bulunmuyor.',
    clickForAutopsy: 'Otopsi için ölü karaktere tıklayın',
    charOptions: {
      strawberry: { label: 'Çilek', desc: 'Kare pixel meyve · 1 gözlü' },
      coconut: { label: 'Hindistan Cevizi', desc: 'Dayanıklı kabuklu meyve' },
      lemon: { label: 'Limon', desc: 'Neşeli sarı pixel meyve' },
      orange: { label: 'Portakal', desc: 'C vitamini deposu turuncu narenciye · Limonla ekşi sohbetler eder!' },
      batonOrange: { label: 'Sopalı Portakal', desc: 'Elinde kalın sopa taşır · Yanındakilere DONK diye vurur!' },
      knifer: { label: 'Bıçaklı Hindistan Cevizi', desc: 'Kavga anında kendini savunur' },
      gunner: { label: 'Silahlı Limon', desc: '9mm tabanca taşır' },
      streamer: { label: 'Canlı Yayıncı Meyve', desc: 'Telefonla canlı yayın açar' },
      police: { label: 'Meyve Polis', desc: 'Tazer atar, kelepçeler ve araca götürür' },
      doctor: { label: 'Doktor Meyve', desc: 'Stetoskoplu hastane doktoru · Yaralıları ve kırıkları iyileştirir' },
      cashier: { label: 'Kasiyer Çalışan', desc: 'Yeşil önlüklü mağaza kasa görevlisi' },
      guard: { label: 'Gardiyan (Yeşil Önlüklü)', desc: 'Hapishane güvenliği · Mahkumlara müdahale eder ve yaralılara bakar' },
      cadet: { label: 'Kadet (Çaylak Görevli)', desc: 'Koyu mavi üniformalı, sarı-mavi yelekli kadet · Gardiyanlara yardım eder' },
      warden: { label: 'Hapishane Bekçisi (Sahip)', desc: 'Hapishanenin baş sorumlusu ve düzen yöneticisi' },
      prisoner: { label: 'Mahkum Meyve', desc: 'Turuncu tulumlu mahkum · Hücrelerde kalır, etkinlikte yemek yer' },
      janitor: { label: 'Temizlikçi Meyve (Janitor)', desc: 'Paspaslı temizlikçi · 5 kullanımdan sonra tuvaleti bazen temizler bazen dinlenir' },
      shotgun: { label: 'Pompalı Tüfekli Meyve', desc: 'Kask & askeri yelek (%50 fazla can) · 5 sn sonra isyan' },
      rpgFruit: { label: "RPG'li Meyve", desc: 'Omuzunda RPG taşır · Ateşleyince anında 2 yıldız olur!' },
      swat: { label: 'SWAT Balakavalı Polis', desc: 'Ağır zırhlı SWAT timi · Çok yüksek can ve direnç' },
      builder: { label: 'Kaçak İnşaatçı', desc: 'Polis peşine düşünce yakındaki hedefi korumak için otomatik taret ve diken tuzağı kurar!' },
    },
    contextDoctorView: 'Doktor Görünümü',
    contextControlPanel: 'Kontrol Paneli',
    contextFlip: 'Yön Çevir',
    contextFreeze: 'Dondur / Sabitle',
    contextUnfreeze: 'Sabitlemeyi Çöz',
    contextDelete: 'Sil',
    controlPanelTitle: 'Karakter Kontrol Paneli',
    vehiclePanelTitle: 'Araç Sürüş Paneli',
    controlWalkLeft: 'Sola Git',
    controlWalkRight: 'Sağa Git',
    controlRun: 'Koş',
    controlStamina: 'Stamina',
    controlOutOfBreath: 'Nefes Nefese!',
    controlRandomDance: 'Rastgele Dans Et',
    controlGestureWave: 'El Salla',
    controlGestureSalute: 'Selam Ver',
    controlGestureCheer: 'Sevin',
    controlKeyboardHint: 'Joystick sürükle veya ok tuşları / WASD ile kontrol et',
    controlJoystickHint: 'Sağ-sol sürükle: Yön · Yukarı sürükle: Koş / Turbo',
    vehicleSpeed: 'Hız',
    vehicleBoost: 'Turbo',
    vehicleHorn: 'Korna',
    vehicleLights: 'Farlar',
    doctorViewTitle: 'Doktor Görünümü · Canlı Monitör',
    doctorHeartRate: 'Kalp Atışı (BPM)',
    doctorFlatline: 'KALP DURDU · FLATLINE',
    doctorCardiacArrest: 'KALP DURMASI (CARDIAC ARREST)',
    doctorArrhythmia: 'KALP RİTMİ BOZUKLUĞU (ARİTMİ)',
    doctorBloodCounter: 'Kan Sayacı',
    doctorAirway: 'Hava (Solunum)',
    doctorConsciousness: 'Uyanıklık',
    doctorHpLabel: 'Sağlık (HP)',
    doctorTempLabel: 'Vücut Isısı',
    doctorStatusHeader: 'Şu Anki Durum',
    doctorStatusHealthy: 'SAĞLIKLI · NORMAL',
    doctorStatusFlu: 'GRİP',
    doctorStatusConjunctivitis: 'KOKONJİVİT (BULANIK GÖRME)',
    doctorStatusCardiacArrest: 'KALP DURMASI (CARDIAC ARREST)',
    doctorStatusArrhythmia: 'KALP ARİTMİSİ (TAZER ŞOKU)',
    doctorStatusBleeding: 'KANAMA',
    doctorStatusAnesthesia: 'NARKOZLU (BAYGIN)',
    doctorStatusPoisoned: 'ZEHİRLENME',
    doctorStatusBurning: 'YANIYOR',
    doctorStatusSuffocating: 'SOLUNUM YETMEZLİĞİ',
    doctorStatusHypothermia: 'HİPOTERMİ (DONMA)',
    doctorStatusDead: 'ÖLÜ (NABIZ YOK)',
    doctorStatusLungStabbed: 'AKCİĞER YARASI',
    doctorStatusStomachStabbed: 'MİDE YARASI',
    doctorStatusFootStabbed: 'AYAK YARASI',
    doctorStatusHeadStabbed: 'KAFA TRAVMASI / YARASI',
    contextFollowCam: 'Kamerayı Kilitle',
    contextUnfollowCam: 'Takibi Bırak',
    followingLabel: 'Takip:',
    unfollowBtn: 'Kilidi Aç',
    trainWhereBtn: 'Tren nereye gidecek?',
    trainDestPlaza: 'Meyve Meydanı',
    trainDestHouse: 'Limon’un Evi',
    trainDestStation: 'Tren İstasyonu',
    trainFollowBtn: 'Treni Takip Et',
    trainTraveling: 'Yolda',
    trainArrived: 'Durakta',
  },
  en: {
    gameTitle: 'Fruit Plaza',
    gameSubtitle: '2D Ragdoll Physics & Pixel Fruit Sandbox',
    play: 'Play',
    workshop: 'Workshop',
    settings: 'Settings',
    back: 'Back',
    menuBtn: 'Main Menu',
    mapSelectTitle: 'Select Map',
    mapSelectDesc: 'Choose which sandbox environment to enter.',
    startMap: 'Enter Map',
    maps: {
      plaza: {
        name: 'Fruit Plaza',
        desc: 'Open-air square packed with Coconut, Lemon & Strawberry stands · All weather conditions affect fruits directly.',
        details: 'Fruit Stands · Open Square · Full Weather',
      },
      store: {
        name: 'Fruit Mart (Store)',
        desc: 'Warm heated grocery store with a cashier and chip aisles! Gunfire blasts chips everywhere; toss a fruit outside into the rain to make them sick.',
        details: 'Warm Indoors · Flying Chips · Rainy Street Outside',
      },
      hospital: {
        name: 'City Hospital (3 Floors)',
        desc: '3-story hospital with auto elevator (stops 5s per floor with a fruit inside), X-Ray fracture scan, Operating Room & 2 Patient Rooms with crying flower visitors.',
        details: '3 Floors · Auto Elevator · X-Ray & OR · 2 Patient Rooms',
      },
      pool: {
        name: 'Piranha Pool',
        desc: 'Water-themed pool arena with diving board and deck edges! Watch out: hungry piranhas attack anyone who falls into the pool.',
        details: 'Swimming Pool · Hungry Piranhas · Water Physics',
      },
      prison: {
        name: 'Fruit Prison',
        desc: 'Touch-to-open cell doors, 10 prisoners, 5 green-aproned guards & 1 warden! New 30s schedule & target zone · No ambulances or police cars allowed.',
        details: '10 Prisoners · 5 Guards · 1 Warden · 30s Schedule',
      },
      tower: {
        name: 'Skyscraper Tower',
        desc: 'Massive skyscraper tower! The elevator pauses 10s per floor all the way to the top. High falls cause screaming and instant death!',
        details: 'Massive Skyscraper · 10s Elevator Pause · Fatal High Falls',
      },
      infinite_plaza: {
        name: 'Infinite Plaza (Open Sandbox)',
        desc: 'Endless empty horizontal sandbox! Spawn your own characters & vehicles and drive across with the joystick.',
        details: 'Endless Horizon · Empty Start · Drivable Vehicles',
      },
      stairs: {
        name: 'Stairs Arena',
        desc: 'Massive stepped staircase map! Fruits falling from high enter ragdoll and rapidly roll down along the steps.',
        details: 'Stepped Stairs · Rolling Physics · High Fall',
      },
      house: {
        name: "Streamer Lemon's House",
        desc: 'Destructible streamer house with walls and a collapsible roof! Watch Lemon game live with an upper viewer chat monitor that panics during explosions.',
        details: 'Streamer Lemon · Dual Chat Monitor · Collapsible Roof',
      },
      train_station: {
        name: 'Train Station',
        desc: 'Cozy station with relaxing music and a 10-seat cutaway train with panoramic windows! Send the train in 30s to connected Fruit Plaza or Lemon’s House.',
        details: '10-Seat Cutaway Train · Connected Stops · 30s Ride',
      },
    },
    waveHint: 'The fruits are waving at you · Click them!',
    menuAudioHint: 'Tap anywhere to start the eerie ambient soundtrack',
    activeModsCount: (n) => `${n} mod${n === 1 ? '' : 's'} active`,
    workshopTitle: 'Workshop · Ready Mods',
    workshopDesc: 'Load or toggle built-in physics and chaos mods before jumping into Fruit Plaza.',
    modLoad: 'Load Mod',
    modLoaded: 'Loaded',
    modResetAll: 'Clear Mods',
    playWithMods: 'Play with Mods',
    mods: {
      low_gravity: {
        name: 'Moon Gravity Mod',
        desc: 'Reduces gravity by 62% so thrown fruits float in eerie slow arcs.',
      },
      giant_fruits: {
        name: 'Giant Fruits Mod',
        desc: 'Spawns oversized pixel fruit characters with heavier ragdoll impacts.',
      },
      chaos_weapons: {
        name: 'Armed Chaos Mod',
        desc: 'Newly spawned fruits arrive carrying random pistols, rifles, or knives.',
      },
      god_mode: {
        name: 'Immortal Fruits',
        desc: 'Prevents shattering, blood-loss death, and poison fatalities for pure physics play.',
      },
      hyper_speed: {
        name: 'Hyper Speed Mod',
        desc: 'Doubles character walk speed and makes police & paramedics sprint.',
      },
    },
    settingsTitle: 'Settings',
    settingsDesc: 'Adjust your preferred game language and audio levels.',
    languageLabel: 'Language',
    langTr: 'Türkçe',
    langEn: 'English',
    soundControlsLabel: 'Audio & Music Controls',
    musicVolumeLabel: 'Main Menu Music',
    dayNightMusicVolumeLabel: 'In-Game Morning/Night Music',
    ambienceVolumeLabel: 'In-Game Background Ambient',
    sfxVolumeLabel: 'Sound Effects (SFX)',
    muteAll: 'Mute All Audio',
    unmuteAll: 'Unmute Audio',
    soundOn: 'On',
    soundOff: 'Off',
    portraitHint: 'Rotate your phone to landscape for the full 16:9 experience.',
    close: 'Close',
    hudFruits: 'Fruits',
    hudAmbulance: 'Ambulance',
    hudPolice: 'Police',
    hudGuards: 'Guards',
    zoomOut: 'Zoom Out',
    zoomIn: 'Zoom In',
    resetCam: 'Reset Camera (100%)',
    pause: 'Pause',
    resume: 'Resume',
    slowMo: 'Slow Mo',
    muteTitle: 'Mute All Audio',
    unmuteTitle: 'Unmute All Audio',
    muteMusicTitle: 'Mute Music',
    unmuteMusicTitle: 'Unmute Music',
    muteSfxTitle: 'Mute SFX & Ambient',
    unmuteSfxTitle: 'Unmute SFX & Ambient',
    resetWorld: 'Reset Plaza',
    resetShort: 'Reset',
    clearMap: 'Clear Map',
    callAmbulance: 'Call Ambulance',
    triggerXray: 'Run X-Ray',
    spawnBtn: 'Spawn',
    toolTitle: 'Tool Mode',
    toolDrag: 'Grab & Throw',
    toolFeed: 'Spawn / Feed',
    toolPan: 'Pan Camera',
    toolDelete: 'Delete / Cut',
    toolRope: 'Tie Rope',
    toolSelect: 'Box Select',
    tabFruits: 'Fruits',
    tabFood: 'Food',
    tabDrinks: 'Drinks',
    tabWeapons: 'Weapons',
    tabProps: 'Props / Build',
    tabVehicles: 'Vehicles',
    tabClothes: 'Clothes',
    tabEvents: 'Events',
    tabWeather: 'Weather',
    weatherTitle: 'Weather Control',
    weatherDesc: 'Weather shifts automatically in the world, or you can manually trigger any condition right here.',
    autoWeatherLabel: 'Random Auto Weather',
    autoWeatherOn: 'On',
    autoWeatherOff: 'Off',
    weatherTypes: {
      clear: { label: 'Clear Sky', desc: 'Temperatures warm back to 36.6°C and moods lift' },
      rain: { label: 'Rain', desc: 'Steadily cools down characters and dampens moods' },
      snow: { label: 'Snowfall', desc: 'Freezing chill · Some fruits automatically get warm jackets' },
      acid_rain: { label: 'Acid / Lava Rain', desc: 'Deals light periodic damage and panics the plaza' },
      fog: { label: 'Dense Fog', desc: 'Restricts visibility and makes fruits uneasy' },
      wind: { label: 'Wind', desc: 'Gently pulls fruits and light objects in the wind direction' },
      tornado: { label: 'Tornado', desc: 'Fades in, panics everyone, pulls & shreds props and arms!' },
    },
    dayCycleTitle: 'Day / Night Cycle',
    dayCycleDesc: 'Morning/Day plays bird chirps & cheerful piano · Evening/Night plays strong flute + piano.',
    autoDayNightLabel: 'Auto Cycle',
    morningBtn: 'Morning (08:00)',
    noonBtn: 'Noon (13:00)',
    eveningBtn: 'Evening (18:30)',
    nightBtn: 'Night (23:00)',
    toiletClean: 'Restroom Clean',
    toiletDirty: 'Restroom Dirty (5+!)',
    warmJacketLabel: 'Warm Winter Jacket',
    warmJacketDesc: 'Equip on a fruit · Protects from freezing in snow',
    flowerLabel: 'Flower Bouquet',
    flowerDesc: 'Give to a character · Comforts patients with tears',
    pompomHatLabel: 'Pompom Beanie',
    pompomHatDesc: 'Dress character · Cute knit hat with fluffy pompom',
    tshirtLabel: 'Casual T-Shirt',
    tshirtDesc: 'Dress character · Comfortable colorful tee',
    pantsLabel: 'Jeans / Pants',
    pantsDesc: 'Dress character · Stylish blue denim pants',
    bananaPeelLabel: 'Banana Peel',
    bananaPeelDesc: 'Slippery banana peel that causes anyone stepping on it to slip into ragdoll!',
    eventsDesc: 'Trigger instant emergencies in Fruit Plaza and watch everyone react.',
    eventToxicBurgerTitle: 'Toxic Burger Outbreak',
    eventToxicBurgerDesc: 'A fruit eats a toxic burger, vomits, gets a fever, livestreamers appear & ambulance arrives.',
    eventFightTitle: 'Knife Fight & Police Dispatch',
    eventFightDesc: 'An armed fruit stabs in self-defense, victim bleeds & Fruit Police respond with tasers.',
    eventExplosionTitle: 'Explosion Shockwave (Bomb)',
    eventExplosionDesc: 'Detonates a blast — carves permanent cracks and rubble into floors & walls.',
    squareLog: 'Plaza Log',
    logTabEvents: 'Events',
    logTabGallery: 'Photo Gallery',
    logTabHighlights: 'Highlights',
    starPhoto: 'Star / Highlight',
    unstarPhoto: 'Remove from Highlights',
    photoTakenBy: 'Photographer',
    photoTakenAt: 'Captured at',
    photoQuote: 'Moment Quote',
    noPhotosYet: 'No photos captured yet. Candid shots will appear here when fruits chat or talk on their phones!',
    noHighlightsYet: 'No highlights yet. Click the star (⭐) on any photo to save your best moments here!',
    photoDetailTitle: 'Plaza Memory',
    photoClose: 'Close',
    crateLabel: 'Wooden Crate',
    crateDesc: 'Physics prop · Shatters under gunfire',
    quickSpawnBtn: 'Spawn',
    props: {
      crate: { label: 'Wooden Crate', desc: 'Physics crate · Stackable block' },
      game_console: { label: 'Game Console', desc: 'Tap to toggle · Glowing LEDs & gamepad' },
      television: { label: 'Television', desc: 'Tap to toggle · Animated pixel TV screen' },
      table: { label: 'Table', desc: 'Sturdy wood table · Supports items on top' },
      chair: { label: 'Chair', desc: 'Wooden room chair prop' },
      brick_wall: { label: 'Brick Wall', desc: 'Solid red-brick structural wall block' },
      wood_wall: { label: 'Wood Wall', desc: 'Solid timber cabin wall block' },
      lamp: { label: 'Floor Lamp', desc: 'Tap to toggle · Warm ambient room light' },
      concrete_block: { label: 'Concrete Slab', desc: 'Long roof / floor platform block for building' },
      bomb: { label: 'Explosive Bomb', desc: 'Tap or shoot to detonate — leaves permanent cracks and rubble!' },
      turret: { label: 'Auto Headshot Turret', desc: 'Aims at nearest character heads (including police) causing cardiac arrest · Never shoots builders or targets!' },
      spike_trap: { label: 'Spike Trap', desc: 'Sharp floor trap · Shreds police & others while ignoring illegal builders and targets!' },
    },
    saveSlotsTitle: 'Build Save Slots (1-5)',
    saveSlotsHint: 'Save selected items (or full build) with ropes across 5 slots!',
    slotLabel: (n) => `Slot ${n}`,
    slotEmpty: 'Empty',
    slotSave: 'Save',
    slotLoad: 'Load',
    slotClear: 'Clear',
    slotItemsCount: (items, ropes) => `${items} items · ${ropes} ropes`,
    selectedBanner: (n) => `${n} items selected (Drag to Move All)`,
    pinSelected: 'Pin / Unpin',
    deleteSelected: 'Delete Selected',
    clearSelection: 'Clear Selection',
    foods: {
      burger: { label: 'Classic Burger', desc: 'Makes fruit happy and restores +25 HP' },
      apple: { label: 'Fresh Apple', desc: 'Makes fruit happy and restores +25 HP' },
      sandwich: { label: 'Sandwich', desc: 'Makes fruit happy and restores +25 HP' },
      ramen: { label: 'Hot Ramen', desc: 'Steaming noodle bowl with boiled egg · Restores health and boosts mood!' },
      toxic_burger: { label: 'Toxic Burger', desc: 'Vomiting, collapse, high fever & ambulance' },
      chips: { label: 'Chip Bag', desc: 'Store aisle snack · Blasts into air on gunfire!' },
      kfc_bucket: { label: 'KFC Bucket', desc: 'Tap to pop out fried chicken · 10% choking hazard!' },
      fried_chicken: { label: 'Fried Chicken', desc: 'Crispy drumstick · 10% chance to lodge in throat & suffocate!' },
      poison_pill: { label: 'Poison Pill', desc: 'Burns throat · Violent coughing & vomiting leading to fatal dehydration!' },
    },
    drinks: {
      cola: { label: 'Cola', desc: 'Refreshing · Drinking 6 colas upsets stomach & causes vomiting!' },
      water: { label: 'Water', desc: 'Drink 6 times to fully recover from any sickness' },
      suspicious_drink: {
        label: 'Suspicious Drink (Poison Pill)',
        desc: 'Tastes bitter · Coughs within 3s, suffocates & turns purple in 1s',
      },
      toxic_cola: { label: 'Toxic Cola', desc: 'Closes airway within 2 seconds' },
      energy_drink: { label: 'Energy Drink', desc: 'Spikes heart rate until cardiac arrest' },
    },
    weapons: {
      pistol_9mm: { label: '9mm Pistol', desc: 'Damage: 24 · Ricochet & shell casings' },
      revolver: { label: 'Heavy Revolver', desc: 'Damage: 48 · High knockback & casings' },
      rifle_ak: { label: 'Assault Rifle', desc: 'Damage: 19 · Rapid fire & casings' },
      shotgun: { label: 'Pump Shotgun', desc: 'Damage: 16 × 5 · Spread & knockback' },
      rpg: { label: 'RPG Launcher', desc: 'Fires an infinite-flight rocket · Blasts limbs & helicopters!' },
      knife: { label: 'Fruit Knife', desc: '-5 damage · Victim holds struck area & trembles in pain' },
      baton: { label: 'Heavy Baton (Donk!)', desc: 'Whacks characters with a DONK! · Makes victim hold head & tremble' },
      pan: { label: 'Cast Iron Pan', desc: 'Throw from afar to instantly bruise the struck spot · CLANG!' },
      molotov: { label: 'Molotov Cocktail', desc: 'Shatters on impact & ignites fruits — chars skin black!' },
      fire_extinguisher: { label: 'Fire Extinguisher', desc: 'Auto-aims & sprays at nearby fire to rescue burning fruits!' },
    },
    vehicles: {
      sports_car: { label: 'Sports Car', desc: 'Fast red coupe · Drive & ram with the joystick!' },
      pickup_truck: { label: 'Pickup Truck', desc: 'Heavy blue work truck · High impact momentum' },
      offroad_van: { label: 'Off-Road Van', desc: 'Sturdy all-terrain van with horn & headlights' },
    },
    medical: {
      acid_syringe: {
        label: 'Acid Syringe',
        desc: 'Gradually dissolves skin and tissue at injection point · Crowds react in horror',
      },
      heal_syringe: {
        label: 'Healing Syringe',
        desc: 'Reverses acid dissolution and restores skin and tissue',
      },
      poison_syringe: {
        label: 'Poison Syringe (Instant Death)',
        desc: 'Instantly kills · Bystanders take 5s to realize they are actually dead',
      },
      anesthesia_syringe: {
        label: 'Anesthesia Syringe',
        desc: 'Knocks character out for 10s · Strictly zero speech bubbles while unconscious',
      },
      flu_syringe: {
        label: 'Flu Syringe',
        desc: 'Infects the character with the flu within 2 seconds',
      },
      eye_irritant_syringe: {
        label: 'Eye Irritant Syringe',
        desc: 'Makes character hold their eyes in pain, then triggers non-contagious conjunctivitis',
      },
      eye_drops: {
        label: 'Eye Drops',
        desc: 'Cures conjunctivitis when applied to character',
      },
      flu_syrup: {
        label: 'Flu Syrup',
        desc: 'Cures flu and stops coughing when applied to character',
      },
      medkit: {
        label: 'First Aid Kit',
        desc: 'Quickly treats & rescues injured (Agony) or bleeding characters',
      },
    },
    medicalDiseaseHeader: 'Disease Syringes',
    tabMedical: 'Medical',
    autopsyTitle: 'Autopsy Report',
    causeOfDeathLabel: 'Cause of Death',
    damagedPartsLabel: 'Damaged Body Parts',
    epidemiologyTitle: 'Epidemiology Section',
    infectionHistoryLabel: 'Infection & Exposure History',
    noInfection: 'No infection or contagion history recorded.',
    clickForAutopsy: 'Click on a deceased character for autopsy',
    charOptions: {
      strawberry: { label: 'Strawberry', desc: 'Square pixel fruit · 1 eye' },
      coconut: { label: 'Coconut', desc: 'Tough-shelled pixel fruit' },
      lemon: { label: 'Lemon', desc: 'Cheerful yellow pixel fruit' },
      orange: { label: 'Orange', desc: 'Juicy citrus buddy · Chats about being sour whenever next to Lemon!' },
      batonOrange: { label: 'Baton Orange', desc: 'Carries a heavy baton · Whacks nearby fruits with a loud DONK!' },
      knifer: { label: 'Knife Coconut', desc: 'Defends itself in a brawl' },
      gunner: { label: 'Armed Lemon', desc: 'Carries a 9mm pistol' },
      streamer: { label: 'Livestreamer Fruit', desc: 'Goes live on their phone' },
      police: { label: 'Fruit Police', desc: 'Fires taser, cuffs suspect & drives off' },
      doctor: { label: 'Hospital Doctor', desc: 'Lab-coat doctor with stethoscope · Heals wounds & fractures' },
      cashier: { label: 'Store Cashier', desc: 'Green-apron grocery checkout clerk' },
      guard: { label: 'Prison Guard (Green Apron)', desc: 'Maintains prison order and intervenes in emergencies' },
      cadet: { label: 'Prison Cadet', desc: 'Dark-blue uniform & yellow-blue vest rookie cadet assisting guards' },
      warden: { label: 'Prison Warden (Boss)', desc: 'Head watchman overseeing prison schedule & security' },
      prisoner: { label: 'Prisoner Fruit', desc: 'Orange-jumpsuit inmate · Lives in cells & eats during meals' },
      janitor: { label: 'Janitor Fruit', desc: 'Mop custodian · Sometimes cleans dirty toilets after 5 uses, sometimes takes a break' },
      shotgun: { label: 'Shotgun Fruit', desc: 'Helmet & military vest (+50% HP) · Uprising in 5s' },
      rpgFruit: { label: 'RPG Fruit', desc: 'Carries an RPG launcher · Instant 2-star wanted when fired!' },
      swat: { label: 'SWAT Balaclava Officer', desc: 'Heavy armored SWAT · High HP & durability' },
      builder: { label: 'Illegal Builder', desc: 'When chased by police near a wanted target, deploys auto turrets & spike traps to protect them!' },
    },
    contextDoctorView: 'Doctor View',
    contextControlPanel: 'Control Panel',
    contextFlip: 'Flip Direction',
    contextFreeze: 'Freeze / Pin',
    contextUnfreeze: 'Unfreeze',
    contextDelete: 'Delete',
    controlPanelTitle: 'Character Control Panel',
    vehiclePanelTitle: 'Vehicle Driving Panel',
    controlWalkLeft: 'Walk Left',
    controlWalkRight: 'Walk Right',
    controlRun: 'Run',
    controlStamina: 'Stamina',
    controlOutOfBreath: 'Out of Breath!',
    controlRandomDance: 'Random Dance',
    controlGestureWave: 'Wave',
    controlGestureSalute: 'Salute',
    controlGestureCheer: 'Cheer',
    controlKeyboardHint: 'Drag joystick or use Arrow keys / WASD',
    controlJoystickHint: 'Left-Right: Steer/Move · Up: Sprint / Boost',
    vehicleSpeed: 'Speed',
    vehicleBoost: 'Turbo',
    vehicleHorn: 'Horn',
    vehicleLights: 'Lights',
    doctorViewTitle: 'Doctor View · Live Vitals',
    doctorHeartRate: 'Heart Rate (BPM)',
    doctorFlatline: 'FLATLINE · NO PULSE',
    doctorCardiacArrest: 'CARDIAC ARREST',
    doctorArrhythmia: 'CARDIAC ARRHYTHMIA',
    doctorBloodCounter: 'Blood Loss Counter',
    doctorAirway: 'Airway',
    doctorConsciousness: 'Consciousness',
    doctorHpLabel: 'Health (HP)',
    doctorTempLabel: 'Temperature',
    doctorStatusHeader: 'Current Condition',
    doctorStatusHealthy: 'HEALTHY · STABLE',
    doctorStatusFlu: 'FLU',
    doctorStatusConjunctivitis: 'CONJUNCTIVITIS (BLURRY VISION)',
    doctorStatusCardiacArrest: 'CARDIAC ARREST',
    doctorStatusArrhythmia: 'CARDIAC ARRHYTHMIA (TASER)',
    doctorStatusBleeding: 'BLEEDING',
    doctorStatusAnesthesia: 'ANESTHETIZED',
    doctorStatusPoisoned: 'POISONED',
    doctorStatusBurning: 'BURNING',
    doctorStatusSuffocating: 'AIRWAY COMPROMISED',
    doctorStatusHypothermia: 'HYPOTHERMIA',
    doctorStatusDead: 'DECEASED',
    doctorStatusLungStabbed: 'LUNG STAB',
    doctorStatusStomachStabbed: 'STOMACH STAB',
    doctorStatusFootStabbed: 'FOOT STAB',
    doctorStatusHeadStabbed: 'HEAD TRAUMA / WOUND',
    contextFollowCam: 'Follow Camera',
    contextUnfollowCam: 'Unfollow',
    followingLabel: 'Following:',
    unfollowBtn: 'Unlock Cam',
    trainWhereBtn: 'Where should the train go?',
    trainDestPlaza: 'Fruit Plaza',
    trainDestHouse: "Lemon's House",
    trainDestStation: 'Train Station',
    trainFollowBtn: 'Follow Train',
    trainTraveling: 'En Route',
    trainArrived: 'At Stop',
  },
};
