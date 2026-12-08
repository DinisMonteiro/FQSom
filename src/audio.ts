import { useCallback, useEffect, useRef, useState } from 'react';

export function useTone() {
  const context = useRef<AudioContext | null>(null);
  const voice = useRef<{ oscillator: OscillatorNode; gain: GainNode } | null>(null);
  const generation = useRef(0);
  const [playing, setPlaying] = useState('');
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState('');
  const stop = useCallback(() => {
    generation.current++;
    const active = voice.current;
    if (active && context.current) {
      const now = context.current.currentTime;
      active.gain.gain.cancelScheduledValues(now);
      active.gain.gain.setTargetAtTime(0, now, 0.006);
      active.oscillator.stop(now + 0.04);
      voice.current = null;
    }
    setPlaying('');
  }, []);
  async function play(
    id: string,
    frequency = 440,
    amplitude = 0.5,
    type: 'sine' | 'triangle' | 'square' = 'sine',
  ) {
    stop();
    if (muted || frequency < 100 || frequency > 2000) return;
    const token = generation.current;
    try {
      const ctx = (context.current ??= new AudioContext());
      await ctx.resume();
      if (generation.current !== token || document.hidden) return;
      const oscillator = ctx.createOscillator(),
        gain = ctx.createGain();
      oscillator.frequency.value = frequency;
      if (type !== 'sine') {
        const highest = Math.floor(2000 / frequency);
        const real = new Float32Array(highest + 1),
          imag = new Float32Array(highest + 1);
        for (let n = 1; n <= highest; n += 2) {
          imag[n] = type === 'square' ? 1 / n : Math.sin((n * Math.PI) / 2) / (n * n);
        }
        oscillator.setPeriodicWave(ctx.createPeriodicWave(real, imag));
      }
      const now = ctx.currentTime;
      const peak = Math.min(0.026, Math.max(0, amplitude) * 0.026);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.075);
      gain.gain.setValueAtTime(peak, now + 1.25);
      gain.gain.linearRampToValueAtTime(0, now + 1.45);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      voice.current = { oscillator, gain };
      oscillator.onended = () => {
        gain.disconnect();
        oscillator.disconnect();
        if (voice.current?.oscillator === oscillator) {
          voice.current = null;
          setPlaying('');
        }
      };
      oscillator.start(now);
      oscillator.stop(now + 1.46);
      setPlaying(id);
      setError('');
    } catch {
      setError('O navegador não conseguiu iniciar o áudio. Podes continuar a explorar os gráficos.');
    }
  }
  useEffect(() => {
    const hidden = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', stop);
    window.addEventListener('hashchange', stop);
    return () => {
      stop();
      void context.current?.close();
      context.current = null;
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', stop);
      window.removeEventListener('hashchange', stop);
    };
  }, [stop]);
  return {
    playing,
    muted,
    error,
    play,
    stop,
    toggleMute: () => {
      stop();
      setMuted(!muted);
    },
  };
}
export type Tone = ReturnType<typeof useTone>;
