// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { useSettings } from '../hooks/useSettings';
import { LocalLlmSetup } from './LocalLlmSetup';

it('restores the selected server only while its URL matches', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const container = document.createElement('div');
  const root = createRoot(container);
  const render = (key: number, endpoint: string) =>
    act(async () =>
      root.render(
        <LocalLlmSetup
          key={key}
          effort={undefined}
          onEffortChange={vi.fn()}
          endpoint={endpoint}
          model=""
          apiKey=""
          onEndpointChange={vi.fn()}
          onEndpointCommit={vi.fn()}
          onModelChange={vi.fn()}
        />,
      ),
    );
  const active = () =>
    container.querySelector('[aria-pressed="true"]')?.textContent;
  const shared = 'http://127.0.0.1:8080/v1';
  try {
    await render(1, shared);
    expect(active()).toBe('Custom');
    for (const label of ['llama.cpp', 'Strata']) {
      const button = [...container.querySelectorAll('button')].find(
        (b) => b.textContent === label,
      );
      await act(async () => button!.click());
      expect(active()).toBe(label);
    }
    await render(2, shared);
    expect(active()).toBe('Strata');
    await render(2, 'http://localhost:8000/v1');
    expect(active()).toBe('Custom');
    await render(2, shared);
    expect(active()).toBe('Custom');
  } finally {
    await act(async () => root.unmount());
    localStorage.clear();
    vi.unstubAllGlobals();
  }
});

function LocalSettings() {
  const { settings, updateLLMEndpoint, updateOpenAICompatibleReasoningEffort } =
    useSettings();
  return (
    <LocalLlmSetup
      endpoint={settings.llm.endpoint ?? ''}
      onEndpointChange={updateLLMEndpoint}
      onEndpointCommit={updateLLMEndpoint}
      effort={settings.llm.openAICompatibleReasoningEffort}
      onEffortChange={updateOpenAICompatibleReasoningEffort}
      model=""
      apiKey=""
      onModelChange={vi.fn()}
    />
  );
}

it('persists effort across URL edits and resets it on preset changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const container = document.createElement('div');
  const root = createRoot(container);
  const select = () =>
    container.querySelector<HTMLSelectElement>('#llm-reasoning-effort')!;
  const click = (name: string) =>
    act(() => {
      [...container.querySelectorAll('button')]
        .find((b) => b.textContent === name)!
        .click();
    });
  try {
    act(() => root.render(<LocalSettings key="initial" />));
    expect(select().value).toBe('');
    click('Muse Inference');
    expect(select().value).toBe('low');
    const input = container.querySelector<HTMLInputElement>('#llm-endpoint')!;
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, 'http://localhost:9000/v1');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => root.render(<LocalSettings key="reload" />));
    expect(
      container.querySelector<HTMLInputElement>('#llm-endpoint')!.value,
    ).toBe('http://localhost:9000/v1');
    expect(select().value).toBe('low');
    act(() => {
      select().value = '';
      select().dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(select().value).toBe('');
    click('Muse Inference');
    click('Strata');
    expect(select().value).toBe('');
    click('Muse Inference');
    click('Custom');
    expect(select().value).toBe('');
  } finally {
    act(() => root.unmount());
    localStorage.clear();
    vi.unstubAllGlobals();
  }
});
