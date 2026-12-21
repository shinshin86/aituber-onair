// @vitest-environment jsdom

import { act, useEffect } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettings } from './useSettings';

let root: Root;
let container: HTMLDivElement;
let latest: ReturnType<typeof useSettings>;
function Harness() {
  const settings = useSettings();
  useEffect(() => {
    latest = settings;
  }, [settings]);
  return null;
}
const mount = () => act(() => root.render(<Harness />));

describe('voice input settings persistence', () => {
  beforeEach(() => {
    (
      globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    container = document.createElement('div');
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it.each([undefined, { mode: 'continuous', service: 'gemini' }])(
    'loads old settings with empty local defaults',
    (voiceInput) => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) =>
        key.endsWith('-settings') ? JSON.stringify({ voiceInput }) : null,
      );
      mount();
      expect(latest.settings.voiceInput.local).toEqual({
        baseUrl: '',
        model: '',
        apiKey: '',
      });
      expect(latest.settings.voiceInput.mode).toBe(voiceInput?.mode ?? 'once');
      expect(latest.settings.voiceInput.service).toBe(
        voiceInput?.service ?? 'browser',
      );
    },
  );

  it('migrates saved Local Haas options', () => {
    const local = { haasMode: 'intended', haasDevice: 'wasm' };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) =>
      key.endsWith('-settings')
        ? JSON.stringify({ voiceInput: { service: 'local-haas', local } })
        : null,
    );
    mount();
    expect(latest.settings.voiceInput).toMatchObject({
      service: 'haas',
      local,
    });
  });

  it('persists chibi-asr precision', () => {
    mount();
    act(() => {
      latest.updateVoiceInputService('chibi-asr');
      latest.updateLocalVoiceInput({
        ...latest.settings.voiceInput.local,
        chibiPrecision: 'int4',
      });
    });
    act(() => root.unmount());
    root = createRoot(container);
    mount();
    expect(latest.settings.voiceInput).toMatchObject({
      service: 'chibi-asr',
      local: { chibiPrecision: 'int4' },
    });
  });

  it('persists and reloads local configuration independently of the cloud keys', () => {
    mount();
    const keys = { ...latest.settings.llm.apiKeys };
    const local = {
      baseUrl: 'http://localhost:8080/v1',
      model: 'local-model',
      apiKey: 'local-test-key',
    };
    act(() => {
      latest.updateVoiceInputService('local');
      latest.updateVoiceInputMode('continuous');
      latest.updateLocalVoiceInput(local);
    });
    act(() => root.unmount());
    root = createRoot(container);
    mount();
    expect(latest.settings.voiceInput).toEqual({
      service: 'local',
      mode: 'continuous',
      local,
    });
    expect(latest.settings.llm.apiKeys).toEqual(keys);
  });
});
