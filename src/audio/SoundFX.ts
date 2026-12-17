/**
 * 基於 Web Audio API 的程式化戰鬥音效合成器（零外部音檔依賴）
 * 重調為低沉厚重的物理撞擊、悶響、石鐵碰撞與空氣撕裂質感（去除單薄正弦波與高頻叮聲）
 */
export class SoundFX {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private shaperCurve: Float32Array<ArrayBuffer> | null = null;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 1.2);
      this.shaperCurve = this.createSoftClipCurve(2.6);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private getCtx(): AudioContext | null {
    if (!this.ctx) this.unlock();
    return this.ctx && this.ctx.state === 'running' ? this.ctx : null;
  }

  /** 生成偏低頻加權的粉紅／棕化雜訊，讓所有撞擊與破風聲天然厚實不刺耳 */
  private createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.22) * 1.65));
    }
    return buffer;
  }

  private createSoftClipCurve(drive: number): Float32Array<ArrayBuffer> {
    const n = 512;
    const curve = new Float32Array(new ArrayBuffer(n * 4));
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * drive);
    }
    return curve;
  }

  private makeShaper(ctx: AudioContext): WaveShaperNode {
    const ws = ctx.createWaveShaper();
    ws.curve = this.shaperCurve;
    ws.oversample = '2x';
    return ws;
  }

  /** 揮擊破風聲（低沉厚重的空氣撕裂感） */
  public playWhoosh(heavy: boolean, chargeRatio = 0): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const dur = heavy ? 0.24 : 0.14;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = heavy ? 1.05 : 1.5;
    bp.frequency.setValueAtTime(heavy ? 360 + chargeRatio * 140 : 620, now);
    bp.frequency.exponentialRampToValueAtTime(heavy ? 95 : 210, now + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(heavy ? 720 : 1200, now);

    const gain = ctx.createGain();
    const peak = (heavy ? 0.42 : 0.22) + chargeRatio * 0.16;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + dur * 0.24);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp).connect(lp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  /** 蓄力滿額鎖定：低沉鍛鐵共鳴＋厚實機械卡榫聲（取代單薄叮聲） */
  public playChargeReady(): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 低沉金屬蓄勢共鳴
    const shaper = this.makeShaper(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(580, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 0.018);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    shaper.connect(lp).connect(master).connect(ctx.destination);

    for (const freq of [138, 207]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.22);
      osc.connect(shaper);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    // 厚重握柄鎖定微震
    const click = ctx.createBufferSource();
    click.buffer = this.noiseBuffer;
    const cBp = ctx.createBiquadFilter();
    cBp.type = 'bandpass';
    cBp.frequency.setValueAtTime(420, now);
    cBp.Q.value = 1.6;
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.22, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    click.connect(cBp).connect(cGain).connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.06);
  }

  /**
   * 沉悶厚重的實體撞擊聲（鈍擊胸腔悶響 ＋ 低頻骨甲碎裂 ＋ 飽和瞬態）
   */
  public playMeatHit(heavy: boolean, chargeRatio = 0): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const shaper = this.makeShaper(ctx);

    // 1. 極短促低頻胸腔衝擊（68Hz→32Hz 僅 75ms，紮實鈍拳感而非長尾屁聲）
    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(heavy ? 76 + chargeRatio * 14 : 96, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + (heavy ? 0.085 : 0.06));

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(heavy ? 0.56 + chargeRatio * 0.16 : 0.36, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.11 : 0.075));

    sub.connect(shaper);
    shaper.connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.13);

    // 2. 沉悶鈍擊本體（低通厚雜訊 ＋ 240Hz 共振腔，營造重錘砸肉悶響）
    const bodyNoise = ctx.createBufferSource();
    bodyNoise.buffer = this.noiseBuffer;
    const bodyLp = ctx.createBiquadFilter();
    bodyLp.type = 'lowpass';
    bodyLp.frequency.setValueAtTime(heavy ? 480 + chargeRatio * 180 : 680, now);
    bodyLp.frequency.exponentialRampToValueAtTime(140, now + (heavy ? 0.16 : 0.1));
    bodyLp.Q.value = 1.4;

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(heavy ? 0.65 + chargeRatio * 0.18 : 0.42, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.18 : 0.11));

    bodyNoise.connect(bodyLp).connect(bodyGain).connect(ctx.destination);
    bodyNoise.start(now);
    bodyNoise.stop(now + 0.2);

    // 3. 極短暫的硬物撞擊脆裂瞬態（35ms，增加拳拳到肉的邊緣清晰度）
    const crack = ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const crackBp = ctx.createBiquadFilter();
    crackBp.type = 'bandpass';
    crackBp.frequency.setValueAtTime(heavy ? 920 : 1250, now);
    crackBp.Q.value = 1.1;

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(heavy ? 0.26 : 0.16, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

    crack.connect(crackBp).connect(crackGain).connect(ctx.destination);
    crack.start(now);
    crack.stop(now + 0.05);
  }

  /**
   * 撞牆／撞柱／打盾沉重鐵石鈍撞聲（取代原本單薄的高頻叮聲）
   */
  public playWallClank(): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 1. 沉重石鐵悶砸底層
    const impact = ctx.createBufferSource();
    impact.buffer = this.noiseBuffer;
    const iLp = ctx.createBiquadFilter();
    iLp.type = 'lowpass';
    iLp.frequency.setValueAtTime(620, now);
    iLp.frequency.exponentialRampToValueAtTime(160, now + 0.14);

    const iGain = ctx.createGain();
    iGain.gain.setValueAtTime(0.55, now);
    iGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    impact.connect(iLp).connect(iGain).connect(ctx.destination);
    impact.start(now);
    impact.stop(now + 0.18);

    // 2. 低沉粗鐵反震共鳴（290 / 455 / 670Hz 經低通阻尼，像厚重鐵塊互撞而非清脆鈴鐺）
    const shaper = this.makeShaper(ctx);
    const dampLp = ctx.createBiquadFilter();
    dampLp.type = 'lowpass';
    dampLp.frequency.setValueAtTime(1150, now);
    dampLp.frequency.exponentialRampToValueAtTime(380, now + 0.18);

    const clangGain = ctx.createGain();
    clangGain.gain.setValueAtTime(0.24, now);
    clangGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    shaper.connect(dampLp).connect(clangGain).connect(ctx.destination);

    for (const f of [285, 452, 668]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 0.18);
      osc.connect(shaper);
      osc.start(now);
      osc.stop(now + 0.21);
    }
  }

  /** 右鍵大範圍震地衝擊波：極重低頻地鳴 ＋ 碎石震散悶響 */
  public playAoESlam(): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const shaper = this.makeShaper(ctx);

    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(84, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.26);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.75, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    sub.connect(shaper).connect(sGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.36);

    const rubble = ctx.createBufferSource();
    rubble.buffer = this.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(105, now + 0.34);
    lp.Q.value = 1.2;

    const rGain = ctx.createGain();
    rubble.connect(lp).connect(rGain).connect(ctx.destination);
    rGain.gain.setValueAtTime(0.62, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    rubble.start(now);
    rubble.stop(now + 0.38);
  }

  /** 主動打斷反擊（COUNTER!）：重鐵衝撞 ＋ 厚實低中頻共鳴，有爆發力不尖銳 */
  public playCounter(): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    this.playMeatHit(true, 0.9);

    const shaper = this.makeShaper(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1450, now);
    lp.frequency.exponentialRampToValueAtTime(420, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    shaper.connect(lp).connect(gain).connect(ctx.destination);

    for (const f of [220, 330, 554]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.95, now + 0.28);
      osc.connect(shaper);
      osc.start(now);
      osc.stop(now + 0.31);
    }
  }

  /** 處決第一擊骨裂斷肢悶響（低頻折斷 ＋ 濕潤撕裂瞬態） */
  public playBoneCrunch(): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    this.playMeatHit(true, 0.75);

    // 連續兩段短促硬骨碎裂瞬態（間隔 28ms 模擬多根骨頭同時折斷）
    for (const delay of [0, 0.028]) {
      const snap = ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(delay === 0 ? 1180 : 860, now + delay);
      bp.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.42, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.055);

      snap.connect(bp).connect(gain).connect(ctx.destination);
      snap.start(now + delay);
      snap.stop(now + delay + 0.065);
    }
  }

  /** 處決終結爆頭／血漿噴濺重響（極重鈍擊 ＋ 濕潤噴濺尾韻） */
  public playGoreSplash(): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    this.playAoESlam();
    this.playMeatHit(true, 1.0);

    // 濕潤血漿爆濺濾波雜訊（帶通快速下掃）
    const splat = ctx.createBufferSource();
    splat.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1550, now);
    bp.frequency.exponentialRampToValueAtTime(320, now + 0.28);
    bp.Q.value = 0.85;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.46, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    splat.connect(bp).connect(gain).connect(ctx.destination);
    splat.start(now);
    splat.stop(now + 0.32);
  }

  /** 處決終結重響：雙層交錯悶砸與解體爆裂 */
  public playExecute(): void {
    this.playGoreSplash();
  }

  /** 彈指召喚魔彈 */
  public playSnap(): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    src.connect(bp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.065);
  }

  /** 發射浮游魔彈／撞錘鎖敵折射（加入低中頻推力，不單薄） */
  public playBoltFire(ricochet = false): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(ricochet ? 640 : 460, now);
    osc.frequency.exponentialRampToValueAtTime(ricochet ? 210 : 140, now + 0.12);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(ricochet ? 0.26 : 0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    const puff = ctx.createBufferSource();
    puff.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(ricochet ? 1100 : 750, now);
    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.18, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    puff.connect(bp).connect(pGain).connect(ctx.destination);
    puff.start(now);
    puff.stop(now + 0.08);
  }

  /** 連鎖雷電／飛錘導電爆發 */
  public playLightning(overload = false): void {
    const ctx = this.getCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const dur = overload ? 0.42 : 0.24;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(overload ? 980 : 1450, now);
    bp.frequency.exponentialRampToValueAtTime(220, now + dur);
    bp.Q.value = 0.9;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(overload ? 0.52 : 0.3, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(nGain).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    const buzz = ctx.createOscillator();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(overload ? 120 : 175, now);
    buzz.frequency.exponentialRampToValueAtTime(42, now + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(640, now);

    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(overload ? 0.28 : 0.16, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    buzz.connect(lp).connect(bGain).connect(ctx.destination);
    buzz.start(now);
    buzz.stop(now + dur + 0.02);
  }
}
