import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import PureSkillsPanel from './PureSkillsPanel';

it('previews a task locally and opens the selected skill text', () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    act(() => root.render(<PureSkillsPanel />));
    expect(host.querySelectorAll('button')).toHaveLength(15);
    const input = host.querySelector('input')!;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,'Fix mobile HUD');
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    const buttons = [...host.querySelectorAll('button')];
    expect(buttons.map(b => b.textContent)).toEqual(['router','roblox-studio-workflow','roblox-ui']);
    act(() => buttons[2].click());
    expect(host.querySelector('pre')?.textContent).toContain('name: roblox-ui');
  } finally {
    act(() => root.unmount());
  }
});
