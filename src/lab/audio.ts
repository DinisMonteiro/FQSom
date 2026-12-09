import { useCallback, useEffect, useRef, useState } from 'react';

export type Shape = 'sine' | 'triangle' | 'square' | 'sawtooth';
export type Settings = { frequency: number; volume: number; shape: Shape };
export const initialSettings: Settings = { frequency: 440, volume: 22, shape: 'sine' };
export const shapes: { type: Shape; label: string }[] = [
  { type: 'sine', label: 'Sinusoidal' },
  { type: 'triangle', label: 'Triangular' },
  { type: 'square', label: 'Quadrada' },
  { type: 'sawtooth', label: 'Dente de serra' },
];
export function coefficient(shape: Shape, n: number) {
  if (n === 1) return 1;
  if (shape === 'sawtooth') return (n % 2 === 0 ? -1 : 1) / n;
  if (shape === 'sine' || n % 2 === 0) return 0;
  return shape === 'triangle' ? Math.sin((n * Math.PI) / 2) / (n * n) : 1 / n;
}
type Voice = { oscillator: OscillatorNode; gain: GainNode; waveKey: string };
export function useTone() {
  const context = useRef<AudioContext | null>(null),
    voice = useRef<Voice | null>(null);
  const settings = useRef<Settings>(initialSettings),
    silence = useRef(false),
    generation = useRef(0);
  const [playing, setPlaying] = useState(false),
    [muted, setMuted] = useState(false),
    [error, setError] = useState('');
  const update = useCallback((params: Settings) => {
    settings.current = params;
    const active = voice.current,
      ctx = context.current;
    if (!active || !ctx) return;
    const frequency = Math.min(2000, Math.max(100, params.frequency));
    const highest = Math.floor(2000 / frequency),
      waveKey = params.shape === 'sine' ? 'sine' : params.shape + highest;
    if (active.waveKey !== waveKey) {
      if (params.shape === 'sine') active.oscillator.type = 'sine';
      else {
        const imag = Float32Array.from({ length: highest + 1 }, (_, n) =>
          n ? coefficient(params.shape, n) : 0,
        );
        active.oscillator.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(imag.length), imag));
      }
      active.waveKey = waveKey;
    }
    active.oscillator.frequency.setTargetAtTime(frequency, ctx.currentTime, 0.018);
    active.gain.gain.setTargetAtTime(
      silence.current ? 0 : (0.026 * Math.min(100, Math.max(0, params.volume))) / 100,
      ctx.currentTime,
      0.016,
    );
  }, []);
  const stop = useCallback(() => {
    generation.current++;
    const active = voice.current,
      ctx = context.current;
    voice.current = null;
    setPlaying(false);
    if (!active || !ctx) return;
    active.gain.gain.cancelScheduledValues(ctx.currentTime);
    active.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.006);
    active.oscillator.stop(ctx.currentTime + 0.05);
  }, []);
  async function start(params: Settings) {
    if (voice.current) return;
    const token = ++generation.current;
    settings.current = params;
    setPlaying(true);
    try {
      const ctx = (context.current ??= new AudioContext());
      await ctx.resume();
      if (token !== generation.current) return;
      const oscillator = ctx.createOscillator(),
        gain = ctx.createGain();
      oscillator.frequency.value = settings.current.frequency;
      gain.gain.value = 0;
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      voice.current = { oscillator, gain, waveKey: '' };
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start();
      update(settings.current);
      setError('');
    } catch {
      if (generation.current === token) {
        stop();
        setError('Não foi possível iniciar o áudio neste navegador.');
      }
    }
  }
  useEffect(() => {
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      stop();
      void context.current?.close();
      context.current = null;
    };
  }, [stop]);
  function toggleMute() {
    silence.current = !silence.current;
    setMuted(silence.current);
    update(settings.current);
  }
  return { playing, muted, error, start, stop, update, toggleMute };
}
export type Tone = ReturnType<typeof useTone>;
