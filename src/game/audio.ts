import { DrinkKind, FoodKind, FruitKind, MapId, WeaponKind, WeatherType } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private menuMusicGain: GainNode | null = null;
  private gameplayMusicGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  public muted = false;
  public musicMuted = false;
  public sfxMuted = false;
  public sfxVolume = 0.8;
  public musicVolume = 0.7; // Main Menu Music Volume
  public dayNightMusicVolume = 0.65; // In-Game Morning & Night Music Volume
  public ambienceVolume = 0.75; // In-Game Background Ambient Sound Volume

  private lastVoiceAt = 0;
  private lastSirenAt = 0;
  private lastScreamAt = 0;
  private lastBurnScreamAt = 0;
  private lastExtinguisherAt = 0;

  // Main menu eerie ambient track state
  private menuMusicActive = false;
  private menuNodes: AudioNode[] = [];
  private menuStoppers: (() => void)[] = [];
  private menuChimeTimer: number | null = null;
  private menuStepIdx = 0;

  // Gameplay Day/Night Music & Bird Ambience
  private gameplayMusicActive = false;
  private dayTimeMode: 'day' | 'night' = 'day';
  private gameplayMusicTimer: number | null = null;
  private birdChirpTimer: number | null = null;
  private gameplayStepIdx = 0;

  // Multi-layer open-air, weather & location ambient state
  private mapAmbienceActive = false;
  private ambienceNodes: AudioNode[] = [];
  private ambienceStoppers: (() => void)[] = [];
  private ambienceLowFilter: BiquadFilterNode | null = null;
  private ambienceAirVolume: GainNode | null = null;
  private rainAmbienceGain: GainNode | null = null;
  private acidAmbienceGain: GainNode | null = null;
  private tornadoAmbienceGain: GainNode | null = null;
  private windAmbienceGain: GainNode | null = null;
  private crowdMurmurGain: GainNode | null = null;
  private currentWeather: WeatherType = 'clear';
  private currentMap: MapId = 'plaza';

  // Ambient periodic events state (phone rings, crowd chatter, store beeps, footsteps, door chimes, etc.)
  private ambientEventsTimer: number | null = null;
  private nextPhoneRingTimer = 14 + Math.random() * 12;
  private nextCrowdChatterTimer = 7 + Math.random() * 6;
  private nextAcidCossTimer = 3.5 + Math.random() * 3.5;
  private nextRainDropTimer = 0.9 + Math.random() * 1.5;
  private nextWindGustTimer = 4.5 + Math.random() * 4.8;
  private nextTornadoVortexTimer = 4.0 + Math.random() * 4.0;
  private nextRegisterBeepTimer = 3.2 + Math.random() * 4.0;
  private nextMarketFootstepTimer = 5.0 + Math.random() * 5.0;
  private nextStoreDoorTimer = 11.0 + Math.random() * 8.0;
  private nextPrisonCrowdTimer = 4.0 + Math.random() * 5.0;
  private nextPrisonClangTimer = 8.0 + Math.random() * 8.0;

  private ensureContext(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.sfxGain) {
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);
    }
    if (!this.menuMusicGain) {
      this.menuMusicGain = this.ctx.createGain();
      this.menuMusicGain.connect(this.ctx.destination);
    }
    if (!this.gameplayMusicGain) {
      this.gameplayMusicGain = this.ctx.createGain();
      this.gameplayMusicGain.connect(this.ctx.destination);
    }
    if (!this.ambienceGain) {
      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.connect(this.ctx.destination);
    }
    this.syncGains();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getSfxDest(): AudioNode | null {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || this.sfxMuted || this.sfxVolume <= 0.001) return null;
    return this.sfxGain;
  }

  private syncGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.sfxGain) {
      const targetSfx = this.muted || this.sfxMuted ? 0 : this.sfxVolume;
      this.sfxGain.gain.setTargetAtTime(targetSfx, now, 0.03);
    }
    if (this.menuMusicGain) {
      const targetMenu = this.muted || this.musicMuted || !this.menuMusicActive ? 0 : this.musicVolume;
      this.menuMusicGain.gain.setTargetAtTime(targetMenu, now, 0.14);
    }
    if (this.gameplayMusicGain) {
      const targetGame = this.muted || this.musicMuted || !this.gameplayMusicActive ? 0 : this.dayNightMusicVolume;
      this.gameplayMusicGain.gain.setTargetAtTime(targetGame, now, 0.14);
    }
    if (this.ambienceGain) {
      const targetAmb = this.muted || this.sfxMuted || !this.mapAmbienceActive ? 0 : this.ambienceVolume;
      this.ambienceGain.gain.setTargetAtTime(targetAmb, now, 0.28);
    }
  }

  public unlock(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx.state === 'running';
  }

  public setMuted(m: boolean) {
    this.muted = m;
    this.syncGains();
  }

  public setMusicMuted(m: boolean) {
    this.musicMuted = m;
    this.syncGains();
  }

  public setSfxMuted(m: boolean) {
    this.sfxMuted = m;
    this.syncGains();
  }

  public setSfxVolume(v: number) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.syncGains();
  }

  public setMusicVolume(v: number) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.syncGains();
  }

  public setDayNightMusicVolume(v: number) {
    this.dayNightMusicVolume = Math.max(0, Math.min(1, v));
    this.syncGains();
  }

  public setAmbienceVolume(v: number) {
    this.ambienceVolume = Math.max(0, Math.min(1, v));
    this.syncGains();
  }

  public startMenuMusic() {
    const ctx = this.ensureContext();
    if (!ctx || !this.menuMusicGain) return;
    if (this.menuMusicActive) {
      this.syncGains();
      return;
    }
    this.menuMusicActive = true;
    this.syncGains();

    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.001, now);
    bus.gain.linearRampToValueAtTime(1.0, now + 1.8);
    bus.connect(this.menuMusicGain);

    // 1. Deep hollow echo / reverb network
    const delay = ctx.createDelay(2.0);
    delay.delayTime.setValueAtTime(0.54, now);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.52, now);
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = 'lowpass';
    delayTone.frequency.setValueAtTime(920, now);

    delay.connect(delayTone);
    delayTone.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayTone.connect(bus);

    // 2. Sub-bass abyss drone (A1 55Hz + detuned 55.55Hz + eerie minor-second / tritone undertone)
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(185, now);
    droneFilter.Q.setValueAtTime(2.4, now);
    droneFilter.connect(bus);

    // Slow breathing LFO on drone cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, now);
    lfoGain.gain.setValueAtTime(75, now);
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);
    lfo.start(now);

    const droneSpecs: { freq: number; type: OscillatorType; vol: number }[] = [
      { freq: 55.0, type: 'sine', vol: 0.24 },
      { freq: 55.6, type: 'triangle', vol: 0.11 },
      { freq: 82.41, type: 'sine', vol: 0.08 }, // E2
      { freq: 116.54, type: 'sine', vol: 0.045 }, // Bb2 (eerie dark tension)
    ];

    for (const spec of droneSpecs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = spec.type;
      osc.frequency.setValueAtTime(spec.freq, now);
      g.gain.setValueAtTime(spec.vol, now);
      osc.connect(g);
      g.connect(droneFilter);
      osc.start(now);
      this.menuNodes.push(osc, g);
      this.menuStoppers.push(() => {
        try {
          osc.stop();
        } catch {
          // ignore
        }
      });
    }

    // 3. Empty cold wind noise bed
    const noiseLen = ctx.sampleRate * 3;
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      ch[i] = lastOut * 2.4;
    }
    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuf;
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(280, now);
    windFilter.Q.setValueAtTime(1.8, now);
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.08, now);

    const windLfo = ctx.createOscillator();
    const windLfoGain = ctx.createGain();
    windLfo.frequency.setValueAtTime(0.06, now);
    windLfoGain.gain.setValueAtTime(95, now);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windLfo.start(now);

    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(bus);
    wind.start(now);

    this.menuNodes.push(bus, delay, delayFeedback, delayTone, droneFilter, lfo, lfoGain, wind, windFilter, windGain, windLfo, windLfoGain);
    this.menuStoppers.push(() => {
      try {
        lfo.stop();
        wind.stop();
        windLfo.stop();
      } catch {
        // ignore
      }
    });

    // 4. Sparse, spine-tingling hollow music-box chimes echoing in the dark
    // Eerie A Phrygian / harmonic minor motif: A4, Bb4, E5, F5, D5, C#5, A4, G#4
    const motif = [440.0, 466.16, 659.25, 698.46, 587.33, 554.37, 440.0, 415.3];
    const playChime = () => {
      if (!this.menuMusicActive || !this.ctx || !this.menuMusicGain) return;
      const t = this.ctx.currentTime;
      const baseFreq = motif[this.menuStepIdx % motif.length];
      this.menuStepIdx++;

      // Occasional octave drop for deep hollow feel
      const freq = this.menuStepIdx % 5 === 0 ? baseFreq * 0.5 : baseFreq;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, t);
      // Slight creepy detune on overtone
      osc2.frequency.setValueAtTime(freq * 1.004, t);

      g.gain.setValueAtTime(0.0008, t);
      g.gain.linearRampToValueAtTime(0.075, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 2.8);

      osc1.connect(g);
      osc2.connect(g);
      g.connect(bus);
      g.connect(delay);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 2.9);
      osc2.stop(t + 2.9);

      const nextDelayMs = 1550 + Math.random() * 1400;
      this.menuChimeTimer = window.setTimeout(playChime, nextDelayMs);
    };

    this.menuChimeTimer = window.setTimeout(playChime, 450);
  }

  public stopMenuMusic() {
    if (!this.menuMusicActive) return;
    this.menuMusicActive = false;
    if (this.menuChimeTimer !== null) {
      window.clearTimeout(this.menuChimeTimer);
      this.menuChimeTimer = null;
    }
    this.syncGains();
    const stoppers = this.menuStoppers;
    const nodes = this.menuNodes;
    this.menuStoppers = [];
    this.menuNodes = [];
    window.setTimeout(() => {
      for (const stop of stoppers) stop();
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    }, 620);
  }

  public startMapAmbience() {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambienceGain) return;
    if (this.mapAmbienceActive) {
      this.syncGains();
      return;
    }
    this.mapAmbienceActive = true;
    this.syncGains();
    this.startGameplayMusic();

    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.001, now);
    bus.gain.linearRampToValueAtTime(1.0, now + 1.4);
    bus.connect(this.ambienceGain);

    // Shared seamless 4-second pink-noise buffer for natural air, rain, acid, wind and crowd textures
    const len = ctx.sampleRate * 4;
    const pinkBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const pData = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      pData[i] = (b0 + b1 + b2) * 0.45;
    }

    // 1. Soft open-air plaza wind / air breeze layer ("ve bir hava sesi olsun")
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = pinkBuf;
    airSrc.loop = true;

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = 'lowpass';
    lowFilter.frequency.setValueAtTime(520, now);

    const bandFilter = ctx.createBiquadFilter();
    bandFilter.type = 'bandpass';
    bandFilter.frequency.setValueAtTime(340, now);
    bandFilter.Q.setValueAtTime(0.75, now);

    const gustLfo = ctx.createOscillator();
    const gustFreqGain = ctx.createGain();
    gustLfo.type = 'sine';
    gustLfo.frequency.setValueAtTime(0.11, now);
    gustFreqGain.gain.setValueAtTime(140, now);
    gustLfo.connect(gustFreqGain);
    gustFreqGain.connect(bandFilter.frequency);

    const airVolume = ctx.createGain();
    airVolume.gain.setValueAtTime(0.085, now);
    const gustAmpGain = ctx.createGain();
    gustAmpGain.gain.setValueAtTime(0.03, now);
    gustLfo.connect(gustAmpGain);
    gustAmpGain.connect(airVolume.gain);

    airSrc.connect(lowFilter);
    lowFilter.connect(bandFilter);
    bandFilter.connect(airVolume);
    airVolume.connect(bus);

    airSrc.start(now);
    gustLfo.start(now);
    this.ambienceLowFilter = lowFilter;
    this.ambienceAirVolume = airVolume;

    // 2. Relaxing continuous rain sound layer ("Yağmur yağarken çok rahatlatıcı bir yağmur sesi çalsın")
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = pinkBuf;
    rainSrc.loop = true;

    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.setValueAtTime(1080, now);

    const rainPeak = ctx.createBiquadFilter();
    rainPeak.type = 'peaking';
    rainPeak.frequency.setValueAtTime(2150, now);
    rainPeak.Q.setValueAtTime(1.8, now);
    rainPeak.gain.setValueAtTime(4.0, now);

    const rainVolume = ctx.createGain();
    rainVolume.gain.setValueAtTime(this.currentWeather === 'rain' ? 0.17 : 0.0001, now);

    rainSrc.connect(rainLp);
    rainLp.connect(rainPeak);
    rainPeak.connect(rainVolume);
    rainVolume.connect(bus);
    rainSrc.start(now);
    this.rainAmbienceGain = rainVolume;

    // 3. Acid rain continuous corrosive sizzle layer ("asit yagʻmurunda asit sesi olsun")
    const acidSrc = ctx.createBufferSource();
    acidSrc.buffer = pinkBuf;
    acidSrc.loop = true;

    const acidHp = ctx.createBiquadFilter();
    acidHp.type = 'highpass';
    acidHp.frequency.setValueAtTime(2800, now);

    const acidBp = ctx.createBiquadFilter();
    acidBp.type = 'bandpass';
    acidBp.frequency.setValueAtTime(4600, now);
    acidBp.Q.setValueAtTime(3.2, now);

    const acidVolume = ctx.createGain();
    acidVolume.gain.setValueAtTime(this.currentWeather === 'acid_rain' ? 0.15 : 0.0001, now);

    acidSrc.connect(acidHp);
    acidHp.connect(acidBp);
    acidBp.connect(acidVolume);
    acidVolume.connect(bus);
    acidSrc.start(now);
    this.acidAmbienceGain = acidVolume;

    // 4. Tornado deep vortex rumble and howling cyclonic winds ("Hortumdada hortum sesi olsun")
    const torSub = ctx.createOscillator();
    torSub.type = 'triangle';
    torSub.frequency.setValueAtTime(42, now);
    const torSubGain = ctx.createGain();
    torSubGain.gain.setValueAtTime(0.12, now);

    const torNoise = ctx.createBufferSource();
    torNoise.buffer = pinkBuf;
    torNoise.loop = true;

    const torFilter = ctx.createBiquadFilter();
    torFilter.type = 'bandpass';
    torFilter.frequency.setValueAtTime(480, now);
    torFilter.Q.setValueAtTime(3.2, now);

    const torLfo = ctx.createOscillator();
    const torLfoGain = ctx.createGain();
    torLfo.type = 'triangle';
    torLfo.frequency.setValueAtTime(0.35, now);
    torLfoGain.gain.setValueAtTime(360, now);
    torLfo.connect(torLfoGain);
    torLfoGain.connect(torFilter.frequency);

    const torVolume = ctx.createGain();
    torVolume.gain.setValueAtTime(this.currentWeather === 'tornado' ? 0.22 : 0.0001, now);

    torSub.connect(torSubGain);
    torSubGain.connect(torVolume);
    torNoise.connect(torFilter);
    torFilter.connect(torVolume);
    torVolume.connect(bus);

    torSub.start(now);
    torNoise.start(now);
    torLfo.start(now);
    this.tornadoAmbienceGain = torVolume;

    // 5. Blowing howling gusty wind sound layer ("rüzgardada rüzgâr sesi gelsin")
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = pinkBuf;
    windSrc.loop = true;

    const windBp1 = ctx.createBiquadFilter();
    windBp1.type = 'bandpass';
    windBp1.frequency.setValueAtTime(380, now);
    windBp1.Q.setValueAtTime(1.8, now);

    const windBp2 = ctx.createBiquadFilter();
    windBp2.type = 'bandpass';
    windBp2.frequency.setValueAtTime(720, now);
    windBp2.Q.setValueAtTime(2.4, now);

    const windLfo = ctx.createOscillator();
    const windLfoGain = ctx.createGain();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.14, now);
    windLfoGain.gain.setValueAtTime(160, now);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windBp1.frequency);
    windLfoGain.connect(windBp2.frequency);

    const windVolume = ctx.createGain();
    windVolume.gain.setValueAtTime(this.currentWeather === 'wind' ? 0.19 : 0.0001, now);

    windSrc.connect(windBp1);
    windSrc.connect(windBp2);
    windBp1.connect(windVolume);
    windBp2.connect(windVolume);
    windVolume.connect(bus);

    windSrc.start(now);
    windLfo.start(now);
    this.windAmbienceGain = windVolume;

    // 6. Background crowd murmur layer ("kalabalıkta konuşma sesleri", "Hapishanedede kalabalık bir ses")
    const crowdSrc = ctx.createBufferSource();
    crowdSrc.buffer = pinkBuf;
    crowdSrc.loop = true;

    const crowdF1 = ctx.createBiquadFilter();
    crowdF1.type = 'bandpass';
    crowdF1.frequency.setValueAtTime(460, now);
    crowdF1.Q.setValueAtTime(3.6, now);

    const crowdF2 = ctx.createBiquadFilter();
    crowdF2.type = 'bandpass';
    crowdF2.frequency.setValueAtTime(920, now);
    crowdF2.Q.setValueAtTime(3.2, now);

    const crowdLfo = ctx.createOscillator();
    const crowdLfoGain = ctx.createGain();
    crowdLfo.type = 'sine';
    crowdLfo.frequency.setValueAtTime(2.2, now);
    crowdLfoGain.gain.setValueAtTime(0.015, now);
    crowdLfo.connect(crowdLfoGain);

    const crowdVolume = ctx.createGain();
    let initialCrowd = 0.0001;
    if (this.currentMap === 'prison') initialCrowd = 0.085;
    else if (this.currentMap === 'store') initialCrowd = 0.05;
    else if (this.currentMap === 'plaza' && this.currentWeather === 'clear') initialCrowd = 0.055;
    crowdVolume.gain.setValueAtTime(initialCrowd, now);
    crowdLfoGain.connect(crowdVolume.gain);

    crowdSrc.connect(crowdF1);
    crowdSrc.connect(crowdF2);
    crowdF1.connect(crowdVolume);
    crowdF2.connect(crowdVolume);
    crowdVolume.connect(bus);

    crowdSrc.start(now);
    crowdLfo.start(now);
    this.crowdMurmurGain = crowdVolume;

    this.ambienceNodes.push(
      bus,
      airSrc, lowFilter, bandFilter, gustLfo, gustFreqGain, airVolume, gustAmpGain,
      rainSrc, rainLp, rainPeak, rainVolume,
      acidSrc, acidHp, acidBp, acidVolume,
      torSub, torSubGain, torNoise, torFilter, torLfo, torLfoGain, torVolume,
      windSrc, windBp1, windBp2, windLfo, windLfoGain, windVolume,
      crowdSrc, crowdF1, crowdF2, crowdLfo, crowdLfoGain, crowdVolume
    );

    this.ambienceStoppers.push(() => {
      try {
        airSrc.stop();
        gustLfo.stop();
        rainSrc.stop();
        acidSrc.stop();
        torSub.stop();
        torNoise.stop();
        torLfo.stop();
        windSrc.stop();
        windLfo.stop();
        crowdSrc.stop();
        crowdLfo.stop();
      } catch {
        // ignore
      }
    });

    this.updateAmbientGains();
    this.startAmbientEventLoop();
  }

  public setMap(mapId: MapId) {
    if (this.currentMap === mapId) return;
    this.currentMap = mapId;
    this.updateAmbientGains();
  }

  public setWeatherAmbience(weather: WeatherType) {
    this.currentWeather = weather;
    this.updateAmbientGains();
  }

  public updateAmbientGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const w = this.currentWeather;
    const m = this.currentMap;

    // 1. Base open-air breeze
    if (this.ambienceLowFilter && this.ambienceAirVolume) {
      if (w === 'rain') {
        this.ambienceLowFilter.frequency.setTargetAtTime(950, now, 0.5);
        this.ambienceAirVolume.gain.setTargetAtTime(0.04, now, 0.5);
      } else if (w === 'acid_rain') {
        this.ambienceLowFilter.frequency.setTargetAtTime(1450, now, 0.5);
        this.ambienceAirVolume.gain.setTargetAtTime(0.03, now, 0.5);
      } else if (w === 'snow') {
        this.ambienceLowFilter.frequency.setTargetAtTime(320, now, 0.5);
        this.ambienceAirVolume.gain.setTargetAtTime(0.035, now, 0.5);
      } else if (w === 'fog') {
        this.ambienceLowFilter.frequency.setTargetAtTime(310, now, 0.5);
        this.ambienceAirVolume.gain.setTargetAtTime(0.05, now, 0.5);
      } else if (w === 'wind') {
        this.ambienceLowFilter.frequency.setTargetAtTime(680, now, 0.5);
        this.ambienceAirVolume.gain.setTargetAtTime(0.06, now, 0.5);
      } else if (w === 'tornado') {
        this.ambienceLowFilter.frequency.setTargetAtTime(240, now, 0.6);
        this.ambienceAirVolume.gain.setTargetAtTime(0.04, now, 0.6);
      } else {
        // Clear / Normal: gentle airy breeze
        this.ambienceLowFilter.frequency.setTargetAtTime(520, now, 0.5);
        this.ambienceAirVolume.gain.setTargetAtTime(0.085, now, 0.5);
      }
    }

    // 2. Relaxing continuous rain sound
    if (this.rainAmbienceGain) {
      const targetRain = w === 'rain' ? 0.17 : 0.0001;
      this.rainAmbienceGain.gain.setTargetAtTime(targetRain, now, 0.5);
    }

    // 3. Acid rain continuous sizzle sound
    if (this.acidAmbienceGain) {
      const targetAcid = w === 'acid_rain' ? 0.15 : 0.0001;
      this.acidAmbienceGain.gain.setTargetAtTime(targetAcid, now, 0.5);
    }

    // 4. Tornado vortex howling & sub-bass rumble sound
    if (this.tornadoAmbienceGain) {
      const targetTornado = w === 'tornado' ? 0.22 : 0.0001;
      this.tornadoAmbienceGain.gain.setTargetAtTime(targetTornado, now, 0.6);
    }

    // 5. Blowing howling wind sound
    if (this.windAmbienceGain) {
      const targetWind = w === 'wind' ? 0.19 : 0.0001;
      this.windAmbienceGain.gain.setTargetAtTime(targetWind, now, 0.5);
    }

    // 6. Background crowd murmur sound
    if (this.crowdMurmurGain) {
      let targetCrowd = 0.0001;
      if (m === 'prison') {
        targetCrowd = 0.085;
      } else if (m === 'store') {
        targetCrowd = 0.055;
      } else if (m === 'plaza' && w === 'clear') {
        targetCrowd = 0.06;
      }
      this.crowdMurmurGain.gain.setTargetAtTime(targetCrowd, now, 0.5);
    }
  }

  public stopMapAmbience() {
    this.stopGameplayMusic();
    this.stopAmbientEventLoop();
    if (!this.mapAmbienceActive) return;
    this.mapAmbienceActive = false;
    this.ambienceLowFilter = null;
    this.ambienceAirVolume = null;
    this.rainAmbienceGain = null;
    this.acidAmbienceGain = null;
    this.tornadoAmbienceGain = null;
    this.windAmbienceGain = null;
    this.crowdMurmurGain = null;
    this.syncGains();
    const stoppers = this.ambienceStoppers;
    const nodes = this.ambienceNodes;
    this.ambienceStoppers = [];
    this.ambienceNodes = [];
    window.setTimeout(() => {
      for (const stop of stoppers) stop();
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    }, 650);
  }

  private startAmbientEventLoop() {
    this.stopAmbientEventLoop();
    let lastTime = Date.now();

    const loop = () => {
      if (!this.mapAmbienceActive) return;
      const now = Date.now();
      const dt = Math.min(1.0, (now - lastTime) / 1000);
      lastTime = now;

      // 1. Normal clear weather: phone rings & crowd murmurs
      if (this.currentWeather === 'clear') {
        this.nextPhoneRingTimer -= dt;
        if (this.nextPhoneRingTimer <= 0) {
          this.playPhoneRing();
          this.nextPhoneRingTimer = 15 + Math.random() * 15;
        }

        if (this.currentMap === 'plaza') {
          this.nextCrowdChatterTimer -= dt;
          if (this.nextCrowdChatterTimer <= 0) {
            this.playCrowdMurmur();
            this.nextCrowdChatterTimer = 7 + Math.random() * 7;
          }
        }
      }

      // 2. Relaxing rain: soft organic droplet taps over continuous rainfall
      if (this.currentWeather === 'rain') {
        this.nextRainDropTimer -= dt;
        if (this.nextRainDropTimer <= 0) {
          this.playRelaxingRainDroplet();
          this.nextRainDropTimer = 0.8 + Math.random() * 1.4;
        }
      }

      // 3. Tornado vortex howling events
      if (this.currentWeather === 'tornado') {
        this.nextTornadoVortexTimer -= dt;
        if (this.nextTornadoVortexTimer <= 0) {
          this.playTornadoHowl();
          this.nextTornadoVortexTimer = 4.2 + Math.random() * 4.2;
        }
      }

      // 4. Acid rain: "COSSS!" searing burn sound events ("arada sırada coss gibi bir yanma sesi")
      if (this.currentWeather === 'acid_rain') {
        this.nextAcidCossTimer -= dt;
        if (this.nextAcidCossTimer <= 0) {
          this.playAcidCossBurn();
          this.nextAcidCossTimer = 3.2 + Math.random() * 3.5;
        }
      }

      // 5. Wind: howling gust whooshes ("rüzgardada rüzgâr sesi")
      if (this.currentWeather === 'wind') {
        this.nextWindGustTimer -= dt;
        if (this.nextWindGustTimer <= 0) {
          this.playWindGust();
          this.nextWindGustTimer = 4.5 + Math.random() * 4.8;
        }
      }

      // 6. Supermarket / Store: kasa biplemeleri, ayak adımları, kapı açılma sesi
      if (this.currentMap === 'store') {
        this.nextRegisterBeepTimer -= dt;
        if (this.nextRegisterBeepTimer <= 0) {
          this.playCashRegisterBeep();
          this.nextRegisterBeepTimer = 3.2 + Math.random() * 4.2;
        }

        this.nextMarketFootstepTimer -= dt;
        if (this.nextMarketFootstepTimer <= 0) {
          this.playStoreFootsteps();
          this.nextMarketFootstepTimer = 5.0 + Math.random() * 5.5;
        }

        this.nextStoreDoorTimer -= dt;
        if (this.nextStoreDoorTimer <= 0) {
          this.playStoreDoorChime();
          this.nextStoreDoorTimer = 11.5 + Math.random() * 8.5;
        }
      }

      // 7. Prison: kalabalık sesler & metal clangs ("Hapishanedede kalabalık bir ses")
      if (this.currentMap === 'prison') {
        this.nextPrisonCrowdTimer -= dt;
        if (this.nextPrisonCrowdTimer <= 0) {
          this.playPrisonCrowdMurmur();
          this.nextPrisonCrowdTimer = 4.0 + Math.random() * 5.0;
        }

        this.nextPrisonClangTimer -= dt;
        if (this.nextPrisonClangTimer <= 0) {
          this.playPrisonClang();
          this.nextPrisonClangTimer = 8.5 + Math.random() * 8.5;
        }
      }

      this.ambientEventsTimer = window.setTimeout(loop, 450);
    };

    this.ambientEventsTimer = window.setTimeout(loop, 800);
  }

  private stopAmbientEventLoop() {
    if (this.ambientEventsTimer !== null) {
      window.clearTimeout(this.ambientEventsTimer);
      this.ambientEventsTimer = null;
    }
  }

  // --- Procedural Ambient Event Synthesizers ---

  // Telephone ringing sound ("telefon çalma sesleri")
  public playPhoneRing() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const ringDur = 0.36;
    const pause = 0.16;
    const pulses = [0, ringDur + pause];

    for (const pStart of pulses) {
      const start = now + pStart;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(440, start);
      osc2.frequency.setValueAtTime(480, start);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1300, start);
      filter.Q.setValueAtTime(1.2, start);

      g.gain.setValueAtTime(0.0005, start);
      g.gain.linearRampToValueAtTime(0.045, start + 0.015);
      g.gain.setValueAtTime(0.045, start + ringDur - 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, start + ringDur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      g.connect(this.ambienceGain);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + ringDur + 0.02);
      osc2.stop(start + ringDur + 0.02);
    }
  }

  // Crowd conversation murmur / chatter ("kalabıkta konuşma sesleri")
  public playCrowdMurmur() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 2.4 + Math.random() * 1.4;

    const noiseLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const masterG = ctx.createGain();
    masterG.gain.setValueAtTime(0.0005, now);
    masterG.gain.linearRampToValueAtTime(0.045, now + 0.4);
    masterG.gain.setValueAtTime(0.045, now + dur - 0.5);
    masterG.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    const tremolo = ctx.createOscillator();
    const tremoloGain = ctx.createGain();
    tremolo.type = 'sine';
    tremolo.frequency.setValueAtTime(2.8 + Math.random() * 1.8, now);
    tremoloGain.gain.setValueAtTime(0.02, now);
    tremolo.connect(tremoloGain);
    tremoloGain.connect(masterG.gain);

    const formants = [
      { f: 380 + Math.random() * 80, q: 3.5 },
      { f: 820 + Math.random() * 140, q: 4.0 },
      { f: 1650 + Math.random() * 250, q: 3.0 },
    ];

    for (const f of formants) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f.f, now);
      bp.Q.setValueAtTime(f.q, now);
      src.connect(bp);
      bp.connect(masterG);
    }

    masterG.connect(this.ambienceGain);
    src.start(now);
    tremolo.start(now);
    src.stop(now + dur + 0.05);
    tremolo.stop(now + dur + 0.05);
  }

  // Soft organic raindrop taps ("çok rahatlatıcı yağmur sesi")
  public playRelaxingRainDroplet() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const drops = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < drops; i++) {
      const start = now + i * (0.06 + Math.random() * 0.08);
      const dur = 0.035 + Math.random() * 0.025;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const f0 = 1200 + Math.random() * 550;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.55, start + dur);

      g.gain.setValueAtTime(0.0005, start);
      g.gain.linearRampToValueAtTime(0.022, start + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0005, start + dur);

      osc.connect(g);
      g.connect(this.ambienceGain);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    }
  }

  // Acid searing / burning sizzle ("coss gibi bir yanma sesi")
  public playAcidCossBurn() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.45 + Math.random() * 0.25;

    // 1. Corrosive Sizzle Noise Burst ("COSSS-S-S-S!")
    const noiseLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850 + Math.random() * 450, now);
    bp.Q.setValueAtTime(2.8, now);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1200, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    // 2. Downward searing sizzle tone
    const osc = ctx.createOscillator();
    const oscG = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(740 + Math.random() * 180, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + dur * 0.65);
    oscG.gain.setValueAtTime(0.035, now);
    oscG.gain.exponentialRampToValueAtTime(0.0005, now + dur * 0.5);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(g);
    osc.connect(bp);

    g.connect(this.ambienceGain);
    src.start(now);
    osc.start(now);
    src.stop(now + dur + 0.02);
    osc.stop(now + dur + 0.02);
  }

  // Tornado howling vortex gust ("hortum sesi")
  public playTornadoHowl() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 2.2 + Math.random() * 1.2;

    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(48, now);
    sub.frequency.linearRampToValueAtTime(68, now + dur * 0.5);
    sub.frequency.linearRampToValueAtTime(42, now + dur);

    subG.gain.setValueAtTime(0.001, now);
    subG.gain.linearRampToValueAtTime(0.12, now + dur * 0.4);
    subG.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const noiseLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(780, now + dur * 0.45);
    filter.frequency.exponentialRampToValueAtTime(240, now + dur);
    filter.Q.setValueAtTime(3.2, now);

    const noiseG = ctx.createGain();
    noiseG.gain.setValueAtTime(0.001, now);
    noiseG.gain.linearRampToValueAtTime(0.14, now + dur * 0.4);
    noiseG.gain.exponentialRampToValueAtTime(0.001, now + dur);

    sub.connect(subG);
    subG.connect(this.ambienceGain);
    src.connect(filter);
    filter.connect(noiseG);
    noiseG.connect(this.ambienceGain);

    sub.start(now);
    src.start(now);
    sub.stop(now + dur + 0.02);
    src.stop(now + dur + 0.02);
  }

  // Whistling wind gust ("rüzgâr sesi")
  public playWindGust() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 1.8 + Math.random() * 1.0;

    const noiseLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(820, now + dur * 0.4);
    bp.frequency.exponentialRampToValueAtTime(360, now + dur);
    bp.Q.setValueAtTime(2.2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.ambienceGain);

    src.start(now);
    src.stop(now + dur + 0.02);
  }

  // Supermarket barcode scanner beep ("kasa biplemeleri")
  public playCashRegisterBeep() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const doubleBeep = Math.random() < 0.35;
    const beeps = doubleBeep ? [0, 0.085] : [0];

    for (const bOffset of beeps) {
      const start = now + bOffset;
      const dur = 0.052;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const freq = bOffset > 0 ? 2180 : 1975.5; // B6 / C#7
      osc.frequency.setValueAtTime(freq, start);

      g.gain.setValueAtTime(0.0005, start);
      g.gain.linearRampToValueAtTime(0.055, start + 0.004);
      g.gain.setValueAtTime(0.055, start + dur - 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, start + dur);

      osc.connect(g);
      g.connect(this.ambienceGain);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    }
  }

  // Light shoe footsteps on supermarket tile ("ayak adımları")
  public playStoreFootsteps() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const steps = 3 + Math.floor(Math.random() * 2);

    for (let i = 0; i < steps; i++) {
      const start = now + i * (0.24 + Math.random() * 0.05);
      const dur = 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160 + (i % 2 === 0 ? 0 : 25), start);
      osc.frequency.exponentialRampToValueAtTime(65, start + dur);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, start);

      g.gain.setValueAtTime(0.0005, start);
      g.gain.linearRampToValueAtTime(0.04, start + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, start + dur);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.ambienceGain);

      osc.start(start);
      osc.stop(start + dur + 0.01);
    }
  }

  // Supermarket automatic door entry chime & whoosh ("kapı açılma sesi")
  public playStoreDoorChime() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Two-tone door entrance chime (G5 783.99Hz -> E5 659.25Hz: "Ding-Dong!")
    const tones = [
      { freq: 783.99, start: now, dur: 0.48 },
      { freq: 659.25, start: now + 0.22, dur: 0.72 },
    ];
    for (const t of tones) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(t.freq, t.start);

      g.gain.setValueAtTime(0.0005, t.start);
      g.gain.linearRampToValueAtTime(0.065, t.start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, t.start + t.dur);

      osc.connect(g);
      g.connect(this.ambienceGain);
      osc.start(t.start);
      osc.stop(t.start + t.dur + 0.02);
    }

    // 2. Gentle pneumatic automatic sliding glass door whoosh
    const whooshDur = 1.1;
    const noiseLen = Math.floor(ctx.sampleRate * whooshDur);
    const buf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(650, now);
    bp.Q.setValueAtTime(1.4, now);

    const whooshG = ctx.createGain();
    whooshG.gain.setValueAtTime(0.0005, now);
    whooshG.gain.linearRampToValueAtTime(0.035, now + 0.25);
    whooshG.gain.exponentialRampToValueAtTime(0.0005, now + whooshDur);

    src.connect(bp);
    bp.connect(whooshG);
    whooshG.connect(this.ambienceGain);

    src.start(now);
    src.stop(now + whooshDur + 0.02);
  }

  // Prison cellblock echoing crowd murmur ("Hapishanedede kalabalık bir ses")
  public playPrisonCrowdMurmur() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 2.8 + Math.random() * 1.6;

    const noiseLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(320 + Math.random() * 120, now);
    f1.Q.setValueAtTime(3.8, now);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(740 + Math.random() * 160, now);
    f2.Q.setValueAtTime(3.2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.5);
    g.gain.setValueAtTime(0.065, now + dur - 0.6);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.24, now);
    const delayG = ctx.createGain();
    delayG.gain.setValueAtTime(0.42, now);

    src.connect(f1);
    src.connect(f2);
    f1.connect(g);
    f2.connect(g);

    g.connect(delay);
    delay.connect(delayG);
    delayG.connect(delay);
    delayG.connect(this.ambienceGain);
    g.connect(this.ambienceGain);

    src.start(now);
    src.stop(now + dur + 0.05);
  }

  // Distant prison metal cell bar clang or door latch click
  public playPrisonClang() {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(145, now);
    osc2.frequency.setValueAtTime(295, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(540, now);
    filter.Q.setValueAtTime(4.5, now);

    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.75);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    g.connect(this.ambienceGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.8);
    osc2.stop(now + 0.8);
  }

  public setDayTimeMode(mode: 'day' | 'night') {
    if (this.dayTimeMode === mode) return;
    this.dayTimeMode = mode;
    this.gameplayStepIdx = 0;
  }

  public startGameplayMusic() {
    const ctx = this.ensureContext();
    if (!ctx || !this.gameplayMusicGain) return;
    if (this.gameplayMusicActive) {
      this.syncGains();
      return;
    }
    this.gameplayMusicActive = true;
    this.gameplayStepIdx = 0;
    this.syncGains();

    const playPianoNote = (freq: number, dur: number, vol: number) => {
      if (!this.ctx || !this.gameplayMusicGain || this.muted || this.musicMuted || this.dayNightMusicVolume <= 0.001) return;
      const t = this.ctx.currentTime;
      const fundamental = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      fundamental.type = 'triangle';
      overtone.type = 'sine';
      fundamental.frequency.setValueAtTime(freq, t);
      overtone.frequency.setValueAtTime(freq * 2, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(4800, freq * 6.5), t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 2.1), t + dur);

      const gOver = this.ctx.createGain();
      gOver.gain.setValueAtTime(0.24, t);

      gain.gain.setValueAtTime(0.0005, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol * 0.32), t + dur * 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + dur);

      fundamental.connect(filter);
      overtone.connect(gOver);
      gOver.connect(filter);
      filter.connect(gain);
      gain.connect(this.gameplayMusicGain);

      fundamental.start(t);
      overtone.start(t);
      fundamental.stop(t + dur + 0.04);
      overtone.stop(t + dur + 0.04);
    };

    const playFluteNote = (freq: number, dur: number, vol: number) => {
      if (!this.ctx || !this.gameplayMusicGain || this.muted || this.musicMuted || this.dayNightMusicVolume <= 0.001) return;
      const t = this.ctx.currentTime;
      const oscMain = this.ctx.createOscillator();
      const oscHarm = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      oscMain.type = 'sine';
      oscHarm.type = 'triangle';
      oscMain.frequency.setValueAtTime(freq, t);
      oscHarm.frequency.setValueAtTime(freq * 2, t);

      // Expressive flute vibrato
      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.4, t);
      vibGain.gain.setValueAtTime(freq * 0.012, t);
      vib.connect(vibGain);
      vibGain.connect(oscMain.frequency);
      vibGain.connect(oscHarm.frequency);

      // Gentle airy breath puff at flute onset
      const breathLen = Math.max(1, Math.floor(this.ctx.sampleRate * Math.min(0.18, dur * 0.45)));
      const breathBuf = this.ctx.createBuffer(1, breathLen, this.ctx.sampleRate);
      const bCh = breathBuf.getChannelData(0);
      for (let i = 0; i < breathLen; i++) {
        bCh[i] = (Math.random() * 2 - 1) * Math.sin((i / breathLen) * Math.PI);
      }
      const breath = this.ctx.createBufferSource();
      breath.buffer = breathBuf;
      const breathFilter = this.ctx.createBiquadFilter();
      breathFilter.type = 'bandpass';
      breathFilter.frequency.setValueAtTime(Math.min(3400, freq * 2.2), t);
      breathFilter.Q.setValueAtTime(2.6, t);
      const breathGain = this.ctx.createGain();
      breathGain.gain.setValueAtTime(vol * 0.16, t);

      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(0.16, t);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3200, t);

      gain.gain.setValueAtTime(0.0005, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.075);
      gain.gain.setValueAtTime(vol * 0.88, t + dur * 0.68);
      gain.gain.exponentialRampToValueAtTime(0.0006, t + dur);

      oscMain.connect(lp);
      oscHarm.connect(hGain);
      hGain.connect(lp);
      breath.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(lp);
      lp.connect(gain);
      gain.connect(this.gameplayMusicGain);

      oscMain.start(t);
      oscHarm.start(t);
      vib.start(t);
      breath.start(t);
      oscMain.stop(t + dur + 0.05);
      oscHarm.stop(t + dur + 0.05);
      vib.stop(t + dur + 0.05);
    };

    // Cheerful C-Major daytime piano melody (upbeat, bright)
    const dayLead = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0,
    ];
    const dayBass = [
      261.63, 392.0, 329.63, 392.0, 349.23, 440.0, 329.63, 293.66,
      261.63, 293.66, 329.63, 392.0, 349.23, 293.66, 261.63, 196.0,
    ];

    // Stronger Evening/Night Flute + Piano nocturne (A minor expressive theme)
    const nightFlute = [
      440.0, 523.25, 659.25, 698.46, 659.25, 587.33, 523.25, 493.88,
      440.0, 493.88, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0,
    ];
    const nightPiano = [
      220.0, 329.63, 440.0, 349.23, 293.66, 440.0, 329.63, 246.94,
      220.0, 329.63, 392.0, 440.0, 293.66, 349.23, 246.94, 220.0,
    ];

    // Relaxing warm electric piano / chill acoustic progression for Train Station
    const stationLead = [
      392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0,
      349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 329.63,
    ];
    const stationPad = [
      196.0, 293.66, 246.94, 329.63,
      174.61, 261.63, 220.0, 293.66,
    ];

    const playWarmPadNote = (freq: number, dur: number, vol: number) => {
      if (!this.ctx || !this.gameplayMusicGain || this.muted || this.musicMuted || this.dayNightMusicVolume <= 0.001) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq * 1.5, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(980, t);
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.18, t);
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.25);
      g.gain.setValueAtTime(vol * 0.8, t + dur * 0.55);
      g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
      osc.connect(lp);
      osc2.connect(g2);
      g2.connect(lp);
      lp.connect(g);
      g.connect(this.gameplayMusicGain);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + dur + 0.08);
      osc2.stop(t + dur + 0.08);
    };

    const stepLoop = () => {
      if (!this.gameplayMusicActive) return;
      const idx = this.gameplayStepIdx++;
      if (this.currentMap === 'train_station') {
        const sFreq = stationLead[idx % stationLead.length];
        playPianoNote(sFreq, 1.15, 0.072);
        if (idx % 2 === 0) {
          const padFreq = stationPad[Math.floor(idx / 2) % stationPad.length];
          playWarmPadNote(padFreq, 1.85, 0.068);
        }
        if (idx % 4 === 0) {
          playFluteNote(sFreq * 0.5, 1.4, 0.045);
        }
        this.gameplayMusicTimer = window.setTimeout(stepLoop, 660);
      } else if (this.dayTimeMode === 'day') {
        const mFreq = dayLead[idx % dayLead.length];
        const bFreq = dayBass[idx % dayBass.length];
        playPianoNote(mFreq, 0.44, 0.085);
        if (idx % 2 === 0) {
          playPianoNote(bFreq, 0.68, 0.065);
        }
        this.gameplayMusicTimer = window.setTimeout(stepLoop, 330);
      } else {
        // Stronger Evening/Night flute + piano duet!
        const pFreq = nightPiano[idx % nightPiano.length];
        playPianoNote(pFreq, 0.72, 0.115);
        if (idx % 2 === 0) {
          playPianoNote(pFreq * 0.5, 0.95, 0.09);
        }
        const fFreq = nightFlute[idx % nightFlute.length];
        playFluteNote(fFreq, 0.78, 0.145);
        this.gameplayMusicTimer = window.setTimeout(stepLoop, 430);
      }
    };

    const birdLoop = () => {
      if (!this.gameplayMusicActive) return;
      if (
        this.dayTimeMode === 'day' &&
        this.currentWeather !== 'acid_rain' &&
        this.currentWeather !== 'tornado' &&
        this.currentWeather !== 'wind'
      ) {
        if (this.currentWeather === 'snow') {
          // "kar yağarken sessiz ama biraz ses duyulabilen kuş ciklemeleri olsun"
          this.playBirdChirp(true);
        } else if (this.currentWeather !== 'rain') {
          this.playBirdChirp(false);
        }
      }
      const nextMs =
        this.currentWeather === 'snow'
          ? 3800 + Math.random() * 4200
          : 1900 + Math.random() * 2400;
      this.birdChirpTimer = window.setTimeout(birdLoop, nextMs);
    };

    this.gameplayMusicTimer = window.setTimeout(stepLoop, 280);
    this.birdChirpTimer = window.setTimeout(birdLoop, 700);
  }

  public stopGameplayMusic() {
    if (!this.gameplayMusicActive) return;
    this.gameplayMusicActive = false;
    if (this.gameplayMusicTimer !== null) {
      window.clearTimeout(this.gameplayMusicTimer);
      this.gameplayMusicTimer = null;
    }
    if (this.birdChirpTimer !== null) {
      window.clearTimeout(this.birdChirpTimer);
      this.birdChirpTimer = null;
    }
    this.syncGains();
  }

  public playBirdChirp(softWinter = false) {
    if (!this.ctx || !this.ambienceGain || this.muted || this.sfxMuted || this.ambienceVolume <= 0.001) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chirps = softWinter ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3);
    const baseHz = softWinter ? 1950 + Math.random() * 650 : 2250 + Math.random() * 1150;
    const maxGain = softWinter ? 0.022 : 0.07;
    for (let i = 0; i < chirps; i++) {
      const start = now + i * (softWinter ? 0.14 + Math.random() * 0.08 : 0.095 + Math.random() * 0.045);
      const dur = softWinter ? 0.055 + Math.random() * 0.025 : 0.068 + Math.random() * 0.032;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const f0 = baseHz + (i % 2 === 0 ? 0 : 220);
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(f0 * (softWinter ? 1.18 : 1.28 + Math.random() * 0.14), start + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.94, start + dur);

      gain.gain.setValueAtTime(0.0005, start);
      gain.gain.linearRampToValueAtTime(maxGain, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + dur);

      osc.connect(gain);
      gain.connect(this.ambienceGain);
      osc.start(start);
      osc.stop(start + dur + 0.015);
    }
  }

  public playVoice(kind: FruitKind, tone: 'normal' | 'alert' | 'panic' | 'live' | 'police' | 'happy' = 'normal') {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;

    const now = ctx.currentTime;
    if (now - this.lastVoiceAt < 0.14) return;
    this.lastVoiceAt = now;

    const basePitch =
      kind === 'strawberry'
        ? 520
        : kind === 'lemon'
          ? 640
          : kind === 'orange'
            ? 465
            : kind === 'coconut'
              ? 270
              : 340;

    const syllables = tone === 'panic' || tone === 'police' ? 3 : 2;
    for (let i = 0; i < syllables; i++) {
      const start = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'coconut' ? 'triangle' : tone === 'panic' ? 'sawtooth' : 'square';

      const pitchMult =
        tone === 'panic'
          ? 1.25 + i * 0.14
          : tone === 'happy'
            ? 1.08 + (i % 2) * 0.15
            : tone === 'police'
              ? 0.92 - i * 0.06
              : 0.95 + Math.random() * 0.22;

      osc.frequency.setValueAtTime(basePitch * pitchMult, start);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(120, basePitch * pitchMult * (tone === 'panic' ? 1.2 : 0.88)),
        start + 0.05
      );

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.055);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.06);
    }
  }

  public playGunshot(weapon: WeaponKind) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const duration = weapon === 'shotgun' ? 0.24 : weapon === 'revolver' ? 0.2 : 0.13;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(weapon === 'shotgun' ? 1400 : 2400, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + duration);

    const gain = ctx.createGain();
    const vol = weapon === 'shotgun' ? 0.26 : weapon === 'revolver' ? 0.22 : 0.15;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(weapon === 'revolver' ? 170 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(oscGain);
    oscGain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playKnifeStab() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playEat(kind: FoodKind = 'burger') {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (kind === 'chips') {
      // Crisp, high-frequency chip bag crackle + crunch snaps
      for (let i = 0; i < 3; i++) {
        const start = now + i * 0.065;
        const dur = 0.055;
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let k = 0; k < len; k++) {
          data[k] = (Math.random() * 2 - 1) * Math.exp(-k / (len * 0.25));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(1750 + i * 280, start);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.14, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        noise.connect(hp);
        hp.connect(gain);
        gain.connect(dest);
        noise.start(start);
      }
      return;
    }

    if (kind === 'apple') {
      // Juicy crisp fruit bite snap + crunch
      for (let i = 0; i < 2; i++) {
        const start = now + i * 0.1;
        const dur = 0.065;
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let k = 0; k < len; k++) {
          data[k] = (Math.random() * 2 - 1) * Math.exp(-k / (len * 0.3));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1250 + i * 180, start);
        bp.Q.setValueAtTime(1.4, start);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.13, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        noise.connect(bp);
        bp.connect(gain);
        gain.connect(dest);
        noise.start(start);

        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520 + i * 70, start);
        osc.frequency.exponentialRampToValueAtTime(240, start + 0.045);
        og.gain.setValueAtTime(0.06, start);
        og.gain.exponentialRampToValueAtTime(0.001, start + 0.05);
        osc.connect(og);
        og.connect(dest);
        osc.start(start);
        osc.stop(start + 0.055);
      }
      return;
    }

    if (kind === 'sandwich') {
      // Soft-toasted bread crunch + light chew
      for (let i = 0; i < 2; i++) {
        const start = now + i * 0.095;
        const dur = 0.05;
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let k = 0; k < len; k++) {
          data[k] = (Math.random() * 2 - 1) * Math.exp(-k / (len * 0.35));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(860 + i * 110, start);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.09, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        noise.connect(bp);
        bp.connect(gain);
        gain.connect(dest);
        noise.start(start);

        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(290 + i * 45, start);
        osc.frequency.exponentialRampToValueAtTime(160, start + 0.055);
        og.gain.setValueAtTime(0.065, start);
        og.gain.exponentialRampToValueAtTime(0.001, start + 0.06);
        osc.connect(og);
        og.connect(dest);
        osc.start(start);
        osc.stop(start + 0.065);
      }
      return;
    }

    // Burger & Toxic Burger / Poison Pill: soft hearty chomp (+ queasy toxic undertone)
    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'toxic_burger' || kind === 'poison_pill' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(kind === 'toxic_burger' || kind === 'poison_pill' ? 185 - i * 25 : 210 + i * 45, start);
      osc.frequency.exponentialRampToValueAtTime(92, start + 0.065);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.08);
    }
    if (kind === 'toxic_burger' || kind === 'poison_pill') {
      const sickOsc = ctx.createOscillator();
      const sickGain = ctx.createGain();
      sickOsc.type = 'sine';
      sickOsc.frequency.setValueAtTime(340, now + 0.18);
      sickOsc.frequency.linearRampToValueAtTime(220, now + 0.36);
      sickGain.gain.setValueAtTime(0.055, now + 0.18);
      sickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      sickOsc.connect(sickGain);
      sickGain.connect(dest);
      sickOsc.start(now + 0.18);
      sickOsc.stop(now + 0.39);
    }
  }

  public playDrink(kind: DrinkKind = 'water') {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (kind === 'cola' || kind === 'toxic_cola' || kind === 'energy_drink') {
      // Carbonated soda fizz hiss
      const fizzDur = 0.22;
      const len = Math.floor(ctx.sampleRate * fizzDur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let k = 0; k < len; k++) {
        data[k] = (Math.random() * 2 - 1) * Math.exp(-k / (len * 0.55));
      }
      const fizz = ctx.createBufferSource();
      fizz.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2400, now);
      const fg = ctx.createGain();
      fg.gain.setValueAtTime(0.06, now);
      fg.gain.exponentialRampToValueAtTime(0.001, now + fizzDur);
      fizz.connect(hp);
      hp.connect(fg);
      fg.connect(dest);
      fizz.start(now);
    }

    for (let i = 0; i < 3; i++) {
      const start = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'toxic_cola' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime((kind === 'cola' ? 320 : 280) + i * 95, start);
      osc.frequency.exponentialRampToValueAtTime((kind === 'cola' ? 540 : 480) + i * 90, start + 0.06);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.07);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.075);
    }

    if (kind === 'suspicious_drink') {
      // Eerie metallic pill clink + bitter minor-second warning tone
      const pill = ctx.createOscillator();
      const pg = ctx.createGain();
      pill.type = 'triangle';
      pill.frequency.setValueAtTime(1180, now + 0.22);
      pill.frequency.exponentialRampToValueAtTime(620, now + 0.36);
      pg.gain.setValueAtTime(0.06, now + 0.22);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      pill.connect(pg);
      pg.connect(dest);
      pill.start(now + 0.22);
      pill.stop(now + 0.39);
    }
  }

  public playVomit() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.18);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playHeartbeat(rateBpm: number) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const freq = Math.min(130, 55 + (rateBpm - 80) * 0.2);
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.09);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playFlatline() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.66);
  }

  public playHealWater() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      const start = now + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n, start);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  public playSyringe() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSirenBlip(kind: 'ambulance' | 'police_car', high: boolean) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (now - this.lastSirenAt < 0.34) return;
    this.lastSirenAt = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'ambulance' ? 'triangle' : 'square';
    const f = kind === 'ambulance' ? (high ? 740 : 560) : high ? 960 : 660;
    osc.frequency.setValueAtTime(f, now);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playTaser() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const start = now + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 115 : 185, start);
      gain.gain.setValueAtTime(0.085, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.04);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.042);
    }
  }

  public playShatter() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = 0.24;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    oscGain.gain.setValueAtTime(0.22, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(oscGain);
    oscGain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playExplosion() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(95, now + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(lp);
    lp.connect(gain);
    gain.connect(dest);
    noise.start(now);

    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(125, now);
    boom.frequency.exponentialRampToValueAtTime(26, now + 0.42);
    boomGain.gain.setValueAtTime(0.34, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    boom.connect(boomGain);
    boomGain.connect(dest);
    boom.start(now);
    boom.stop(now + 0.45);
  }

  public playRocketLaunch() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.45;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.48));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(1450, now + 0.16);
    bp.frequency.exponentialRampToValueAtTime(320, now + dur);
    bp.Q.setValueAtTime(1.2, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    noise.start(now);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.25);
    og.gain.setValueAtTime(0.22, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(og);
    og.connect(dest);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playThud(strength = 0.5) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.08);
    gain.gain.setValueAtTime(Math.min(0.12, 0.04 * strength), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playCough() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Double chesty pixel cough burst
    for (let c = 0; c < 2; c++) {
      const start = now + c * 0.14;
      const dur = 0.1;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.42));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(620 - c * 90, start);
      filter.Q.setValueAtTime(1.8, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start(start);
    }
  }

  public playSniffle() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.12;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.Q.setValueAtTime(3.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);
  }

  public playCry() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Realistic human-like sobbing vocalization ("uhh-huhh") via formant-filtered glottal pulses + breath sigh
    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.24;
      const dur = 0.21;

      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      osc.type = 'sawtooth';
      const baseF0 = i === 0 ? 285 : 255;
      osc.frequency.setValueAtTime(baseF0, start);
      osc.frequency.linearRampToValueAtTime(baseF0 * 1.12, start + 0.045);
      osc.frequency.exponentialRampToValueAtTime(baseF0 * 0.68, start + dur);

      vib.type = 'sine';
      vib.frequency.setValueAtTime(6.2, start);
      vibGain.gain.setValueAtTime(11, start);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      // Dual vocal tract formants (F1 ~480Hz, F2 ~1150Hz) for sad "uh" vowel timbre
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(480, start);
      f1.frequency.linearRampToValueAtTime(360, start + dur);
      f1.Q.setValueAtTime(4.2, start);

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(1150, start);
      f2.frequency.linearRampToValueAtTime(920, start + dur);
      f2.Q.setValueAtTime(4.8, start);

      const vGain = ctx.createGain();
      vGain.gain.setValueAtTime(0.001, start);
      vGain.gain.linearRampToValueAtTime(0.095, start + 0.035);
      vGain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(f1);
      osc.connect(f2);
      f1.connect(vGain);
      f2.connect(vGain);
      vGain.connect(dest);

      // Soft airy breathy sniffle layer
      const bLen = Math.floor(ctx.sampleRate * 0.14);
      const bBuf = ctx.createBuffer(1, bLen, ctx.sampleRate);
      const bCh = bBuf.getChannelData(0);
      for (let k = 0; k < bLen; k++) {
        bCh[k] = (Math.random() * 2 - 1) * Math.sin((k / bLen) * Math.PI);
      }
      const bSrc = ctx.createBufferSource();
      bSrc.buffer = bBuf;
      const bFilter = ctx.createBiquadFilter();
      bFilter.type = 'bandpass';
      bFilter.frequency.setValueAtTime(1500, start);
      bFilter.Q.setValueAtTime(1.8, start);
      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.035, start);
      bGain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      bSrc.connect(bFilter);
      bFilter.connect(bGain);
      bGain.connect(dest);

      osc.start(start);
      vib.start(start);
      bSrc.start(start);
      osc.stop(start + dur + 0.02);
      vib.stop(start + dur + 0.02);
    }
  }

  public playScream() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (now - this.lastScreamAt < 0.45) return;
    this.lastScreamAt = now;

    // Realistic human falling scream ("AAAAHHHH!!") with dual formants, natural vibrato & Doppler fall drop
    const dur = 1.25;
    const osc = ctx.createOscillator();
    const oscSub = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();

    osc.type = 'sawtooth';
    oscSub.type = 'triangle';
    const startPitch = 560 + Math.random() * 90;
    osc.frequency.setValueAtTime(startPitch, now);
    osc.frequency.linearRampToValueAtTime(startPitch * 1.14, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(220, now + dur);

    oscSub.frequency.setValueAtTime(startPitch * 0.5, now);
    oscSub.frequency.exponentialRampToValueAtTime(110, now + dur);

    vib.type = 'sine';
    vib.frequency.setValueAtTime(7.5, now);
    vibGain.gain.setValueAtTime(16, now);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    // Open "AH" vocal tract formants (F1 ~780Hz, F2 ~1380Hz, chest resonance ~320Hz)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(820, now);
    f1.frequency.exponentialRampToValueAtTime(520, now + dur);
    f1.Q.setValueAtTime(3.2, now);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1450, now);
    f2.frequency.exponentialRampToValueAtTime(980, now + dur);
    f2.Q.setValueAtTime(3.6, now);

    const chest = ctx.createBiquadFilter();
    chest.type = 'lowpass';
    chest.frequency.setValueAtTime(1650, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.145, now + 0.06);
    masterGain.gain.setValueAtTime(0.125, now + dur * 0.58);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    // Breath turbulence during vocal strain
    const nLen = Math.floor(ctx.sampleRate * dur);
    const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nCh = nBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      nCh[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const nSrc = ctx.createBufferSource();
    nSrc.buffer = nBuf;
    const nBp = ctx.createBiquadFilter();
    nBp.type = 'bandpass';
    nBp.frequency.setValueAtTime(1900, now);
    nBp.Q.setValueAtTime(1.5, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.045, now + 0.08);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(f1);
    osc.connect(f2);
    oscSub.connect(chest);
    f1.connect(masterGain);
    f2.connect(masterGain);
    chest.connect(masterGain);
    masterGain.connect(dest);

    nSrc.connect(nBp);
    nBp.connect(nGain);
    nGain.connect(dest);

    osc.start(now);
    oscSub.start(now);
    vib.start(now);
    nSrc.start(now);
    osc.stop(now + dur + 0.03);
    oscSub.stop(now + dur + 0.03);
    vib.stop(now + dur + 0.03);
    nSrc.stop(now + dur + 0.03);
  }

  public playBurnScream() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (now - this.lastBurnScreamAt < 0.36) return;
    this.lastBurnScreamAt = now;

    // Pixelated, muffled, thin, high-pitched agonized burning pain scream
    const steps = 18;
    const stepDur = 0.026;
    const totalDur = steps * stepDur;

    const osc = ctx.createOscillator();
    const hp = ctx.createBiquadFilter();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'square';
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(560, now); // cuts chest warmth -> thin voice
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1180, now); // muffled smoky timbre
    lp.Q.setValueAtTime(2.6, now);

    const basePitch = 780 + Math.random() * 240;
    for (let i = 0; i < steps; i++) {
      const t = now + i * stepDur;
      const frac = i / (steps - 1);
      const quaver = i % 2 === 0 ? 115 : -85;
      const warble = Math.sin(i * 1.4) * 65;
      const hz = Math.max(580, Math.round((basePitch * (1.06 - frac * 0.24) + quaver + warble) / 25) * 25);
      osc.frequency.setValueAtTime(hz, t);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.088, now + 0.028);
    gain.gain.setValueAtTime(0.075, now + totalDur * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.001, now + totalDur);

    osc.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + totalDur + 0.025);
  }

  public playMolotovShatter() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Glass clink shatters
    [1850, 2420, 3100].forEach((freq, idx) => {
      const t = now + idx * 0.024;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.07);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.09);
    });

    // Flame ignition whoosh
    const dur = 0.34;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(1100, now + 0.14);
    bp.frequency.exponentialRampToValueAtTime(280, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(g);
    g.connect(dest);
    noise.start(now);
  }

  public playExtinguisherSpray() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (now - this.lastExtinguisherAt < 0.18) return;
    this.lastExtinguisherAt = now;

    const dur = 0.22;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * 0.9;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.setValueAtTime(0.9, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.095, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(g);
    g.connect(dest);
    noise.start(now);
  }

  public playSplash() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.24;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.38));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(340, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    noise.start(now);
  }

  public playPiranhaBite() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playAnesthesia() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.35);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.37);
  }

  public playXrayScan() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [880, 1175, 1480];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, start + 0.09);
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }

  public playElevatorDing() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, now);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.33);
  }

  public playRopeTie() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.08);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playClickToggle(on = true) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 780 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 1120 : 320, now + 0.06);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playBucketPop() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playPrisonDoor(open: boolean) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(open ? 160 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(open ? 320 : 95, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playPrisonBuzzer() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  public playSpeechBeeps(
    kind: FruitKind,
    textLength: number,
    charId: number,
    tone: 'normal' | 'alert' | 'panic' | 'live' | 'police' | 'happy' = 'normal'
  ) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (now - this.lastVoiceAt < 0.12) return;
    this.lastVoiceAt = now;

    const charOffset = (charId * 41) % 190;
    const basePitch =
      (kind === 'strawberry'
        ? 520
        : kind === 'lemon'
          ? 650
          : kind === 'orange'
            ? 455
            : kind === 'coconut'
              ? 240
              : 340) + charOffset;

    const syllables = Math.max(2, Math.min(6, Math.floor(textLength / 5)));
    for (let i = 0; i < syllables; i++) {
      const start = now + i * 0.058;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'coconut' ? 'triangle' : tone === 'panic' || tone === 'police' ? 'sawtooth' : 'square';

      const pitchMult =
        tone === 'panic'
          ? 1.28 + (i % 2) * 0.16
          : tone === 'happy'
            ? 1.12 + (i % 3) * 0.14
            : tone === 'police'
              ? 0.91 - (i % 2) * 0.07
              : 0.96 + ((i * 17) % 23) * 0.01;

      osc.frequency.setValueAtTime(basePitch * pitchMult, start);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(110, basePitch * pitchMult * 0.86),
        start + 0.046
      );

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.05, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.048);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + 0.052);
    }
  }

  public playDanceChime(step = 0) {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
    const baseFreq = notes[Math.abs(step) % notes.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playPantBreath() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Realistic human-like out-of-breath exhale ("haaa-haaa") with open-throat breath + soft vocal chord sigh
    const dur = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const env = Math.sin(t * Math.PI) * (1 - 0.35 * t);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(640, now);
    f1.frequency.exponentialRampToValueAtTime(480, now + dur);
    f1.Q.setValueAtTime(2.6, now);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1420, now);
    f2.Q.setValueAtTime(2.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.055);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    // Subtle soft throat voice sigh beneath breath
    const throatOsc = ctx.createOscillator();
    throatOsc.type = 'triangle';
    throatOsc.frequency.setValueAtTime(165, now);
    throatOsc.frequency.exponentialRampToValueAtTime(118, now + dur);
    const throatGain = ctx.createGain();
    throatGain.gain.setValueAtTime(0.001, now);
    throatGain.gain.linearRampToValueAtTime(0.032, now + 0.05);
    throatGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(f1);
    src.connect(f2);
    f1.connect(gain);
    f2.connect(gain);
    gain.connect(dest);

    throatOsc.connect(throatGain);
    throatGain.connect(dest);

    src.start(now);
    src.stop(now + dur + 0.01);
    throatOsc.start(now);
    throatOsc.stop(now + dur + 0.01);
  }

  public playDonk() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Resonant hollow wooden/comic "DONK!" impact sound
    const osc = ctx.createOscillator();
    const body = ctx.createOscillator();
    const gain = ctx.createGain();
    const bodyGain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(132, now + 0.14);

    body.type = 'sine';
    body.frequency.setValueAtTime(215, now);
    body.frequency.exponentialRampToValueAtTime(86, now + 0.17);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    bodyGain.gain.setValueAtTime(0.19, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    body.connect(bodyGain);
    gain.connect(dest);
    bodyGain.connect(dest);
    osc.start(now);
    body.start(now);
    osc.stop(now + 0.18);
    body.stop(now + 0.19);
  }

  public playPanClang() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Sharp metallic cast-iron frying pan CLANG!
    const partials = [
      { freq: 620, dur: 0.42, vol: 0.20, type: 'triangle' as OscillatorType },
      { freq: 1185, dur: 0.34, vol: 0.13, type: 'sine' as OscillatorType },
      { freq: 1740, dur: 0.22, vol: 0.08, type: 'sine' as OscillatorType },
    ];
    for (const p of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq, now);
      osc.frequency.exponentialRampToValueAtTime(p.freq * 0.92, now + p.dur);
      g.gain.setValueAtTime(p.vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + p.dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + p.dur + 0.02);
    }
  }

  public playHorn() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const freqs = [392, 493.88];
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.02);
      g.gain.setValueAtTime(0.068, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  public playCarImpact() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playTrainChime() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const start = now + i * 0.14;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.11, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(g);
      g.connect(dest);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  public playTrainClack() {
    const dest = this.getSfxDest();
    if (!dest || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [0, 0.13].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.055);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.07);
    });
  }
}

export const soundEngine = new SoundEngine();
