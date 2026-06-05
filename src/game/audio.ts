export class AudioEngine {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  enabled: boolean = true;

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      this.enabled = false;
    }
  }

  playTone(freq: number, type: OscillatorType, duration: number, vol = 1) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      this.ctx.currentTime + duration
    );

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playJump() {
    this.playTone(400, "square", 0.2, 0.5);
    setTimeout(() => this.playTone(600, "square", 0.2, 0.5), 50);
  }

  playCoin() {
    this.playTone(1200, "square", 0.1, 0.3);
    setTimeout(() => this.playTone(1600, "square", 0.2, 0.3), 80);
  }

  playPowerup() {
    this.playTone(400, "sine", 0.1, 0.3);
    setTimeout(() => this.playTone(500, "sine", 0.1, 0.3), 100);
    setTimeout(() => this.playTone(600, "sine", 0.1, 0.3), 200);
    setTimeout(() => this.playTone(800, "sine", 0.3, 0.3), 300);
  }

  playHit() {
    this.playTone(200, "sawtooth", 0.2, 0.8);
    setTimeout(() => this.playTone(100, "sawtooth", 0.3, 0.8), 100);
  }
}

export const audio = new AudioEngine();
