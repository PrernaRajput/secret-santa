import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe('sound resource lifecycle', () => {
  it('disconnects finished sound nodes while reusing one audio context', async () => {
    let contexts = 0;
    let connections = 0;
    const parameter = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
    class AudioContext {
      currentTime = 0;
      state = 'running';
      destination = {};
      constructor() { contexts++; }
      createOscillator() {
        return {
          frequency: parameter, type: '', onended: null as (() => void) | null,
          connect() { connections++; }, disconnect() { connections--; },
          start() {}, stop() { this.onended?.(); },
        };
      }
      createGain() {
        return { gain: parameter, connect() { connections++; }, disconnect() { connections--; } };
      }
    }
    vi.stubGlobal('window', { AudioContext });
    vi.stubGlobal('document', { hidden: false });
    const { playPopSound } = await import('../sound');
    for (let i = 0; i < 100; i++) playPopSound();
    expect(contexts).toBe(1);
    expect(connections).toBe(0);
  });

  it('does not allocate synthesized audio for a hidden tab', async () => {
    const AudioContext = vi.fn();
    vi.stubGlobal('window', { AudioContext });
    vi.stubGlobal('document', { hidden: true });
    const { playPopSound } = await import('../sound');
    playPopSound();
    expect(AudioContext).not.toHaveBeenCalled();
  });
});
