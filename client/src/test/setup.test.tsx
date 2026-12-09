import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

function Toggle() {
  const [on, setOn] = useState(false);
  return (
    <button type="button" onClick={() => setOn(!on)}>
      {on ? 'on' : 'off'}
    </button>
  );
}

// Proves the Vitest setup: user-event drives the DOM and jest-dom matchers are registered.
it('supports user-event and jest-dom matchers', async () => {
  render(<Toggle />);
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toHaveTextContent('on');
});

it('stubs the browser APIs Radix needs', () => {
  expect(window.matchMedia('(min-width: 1px)').matches).toBe(false);
  expect(typeof ResizeObserver).toBe('function');
  expect(Element.prototype.scrollIntoView).toBeTypeOf('function');
});
