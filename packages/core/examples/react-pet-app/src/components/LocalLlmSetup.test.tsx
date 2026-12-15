// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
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
