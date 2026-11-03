// Sound Manager - Web Audio API based sound system
class SoundManagerClass {
    private audioContext: AudioContext | null = null;
    private enabled: boolean = true;

    private getContext(): AudioContext {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return this.audioContext;
    }

    setEnabled(enabled: boolean): void {
        this.enabled = enabled;
    }

    isEnabled(): boolean {
        return this.enabled;
    }

    // Play a sound effect
    play(type: 'tap' | 'pour' | 'select' | 'deselect' | 'win' | 'error' | 'coin' | 'button' | 'complete' | 'pop'): void {
        if (!this.enabled) return;

        try {
            const ctx = this.getContext();
            if (ctx.state === 'suspended') {
                ctx.resume();
            }

            switch (type) {
                case 'tap':
                case 'button':
                    this.playTone(ctx, 800, 0.05, 'sine', 0.3);
                    break;
                case 'pop':
                    this.playTone(ctx, 600, 0.05, 'sine', 0.4);
                    this.playTone(ctx, 1200, 0.05, 'sine', 0.2, 0.05);
                    break;
                case 'select':
                    this.playTone(ctx, 600, 0.1, 'sine', 0.3);
                    this.playTone(ctx, 800, 0.1, 'sine', 0.2, 0.05);
                    break;
                case 'deselect':
                    this.playTone(ctx, 500, 0.08, 'sine', 0.2);
                    break;
                case 'pour':
                    this.playPourSound(ctx);
                    break;
                case 'win':
                    this.playWinSound(ctx);
                    break;
                case 'error':
                    this.playTone(ctx, 200, 0.15, 'square', 0.2);
                    break;
                case 'coin':
                    this.playCoinSound(ctx);
                    break;
                case 'complete':
                    this.playCompleteSound(ctx);
                    break;
            }
        } catch (_e) {
            // Silently fail on audio errors
        }
    }

    private playTone(
        ctx: AudioContext,
        frequency: number,
        duration: number,
        type: OscillatorType,
        volume: number,
        delay: number = 0
    ): void {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = type;
        osc.frequency.value = frequency;

        const startTime = ctx.currentTime + delay;
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    private playPourSound(ctx: AudioContext): void {
        const now = ctx.currentTime;
        const duration = 0.4;

        // === 1. WHITE NOISE → BANDPASS FILTER (water flow) ===
        const bufferSize = ctx.sampleRate * duration;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const noiseData = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            noiseData[i] = Math.random() * 2 - 1;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        // Bandpass filter — gives the "water" timbre
        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(600, now);
        bandpass.Q.value = 2.5;

        // LFO to modulate filter frequency — creates gurgling
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = 12; // Gurgle rate
        lfoGain.gain.value = 300; // Modulation depth
        lfo.connect(lfoGain);
        lfoGain.connect(bandpass.frequency);

        // Envelope for the water flow
        const flowGain = ctx.createGain();
        flowGain.gain.setValueAtTime(0, now);
        flowGain.gain.linearRampToValueAtTime(0.18, now + 0.04); // Quick attack (splash)
        flowGain.gain.setValueAtTime(0.15, now + 0.06);
        flowGain.gain.linearRampToValueAtTime(0.12, now + duration * 0.7);
        flowGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

        noiseSource.connect(bandpass);
        bandpass.connect(flowGain);
        flowGain.connect(ctx.destination);

        lfo.start(now);
        noiseSource.start(now);
        noiseSource.stop(now + duration);
        lfo.stop(now + duration);

        // === 2. BUBBLE POPS (random short tones) ===
        const bubbleCount = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < bubbleCount; i++) {
            const t = 0.03 + Math.random() * (duration - 0.08);
            const freq = 800 + Math.random() * 1200;
            const bOsc = ctx.createOscillator();
            const bGain = ctx.createGain();
            bOsc.type = 'sine';
            bOsc.frequency.setValueAtTime(freq, now + t);
            bOsc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + t + 0.04);
            bGain.gain.setValueAtTime(0.06, now + t);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.05);
            bOsc.connect(bGain);
            bGain.connect(ctx.destination);
            bOsc.start(now + t);
            bOsc.stop(now + t + 0.06);
        }

        // === 3. LOW RUMBLE (water body) ===
        const rumble = ctx.createOscillator();
        const rumbleGain = ctx.createGain();
        rumble.type = 'sine';
        rumble.frequency.value = 80;
        rumbleGain.gain.setValueAtTime(0, now);
        rumbleGain.gain.linearRampToValueAtTime(0.06, now + 0.05);
        rumbleGain.gain.linearRampToValueAtTime(0.04, now + duration * 0.6);
        rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        rumble.connect(rumbleGain);
        rumbleGain.connect(ctx.destination);
        rumble.start(now);
        rumble.stop(now + duration);
    }

    private playWinSound(ctx: AudioContext): void {
        // Victory fanfare - ascending notes
        const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            this.playTone(ctx, freq, 0.2, 'sine', 0.25, i * 0.12);
        });
    }

    private playCoinSound(ctx: AudioContext): void {
        // Coin collect sound - bright ding
        this.playTone(ctx, 1200, 0.1, 'sine', 0.3);
        this.playTone(ctx, 1800, 0.15, 'sine', 0.2, 0.05);
    }

    private playCompleteSound(ctx: AudioContext): void {
        // Tube complete - satisfying chord
        this.playTone(ctx, 523, 0.3, 'sine', 0.25); // C5
        this.playTone(ctx, 659, 0.3, 'sine', 0.2, 0.05); // E5
        this.playTone(ctx, 784, 0.3, 'sine', 0.2, 0.1); // G5
        this.playTone(ctx, 1047, 0.4, 'sine', 0.3, 0.15); // C6 - highest note holds longer
    }

    // Vibration feedback
    vibrate(pattern: number | number[] = 50): void {
        if (!this.enabled) return;
        try {
            if (navigator.vibrate) {
                navigator.vibrate(pattern);
            }
        } catch (_e) {
            // Vibration not supported
        }
    }
}

export const SoundManager = new SoundManagerClass();
