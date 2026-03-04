import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { ThemeProvider } from '../../../src/features/theme';
import ThemeToggle from '../../../src/features/theme/components/ThemeToggle';

function renderToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>
  );
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to light theme', () => {
    renderToggle();
    const toggle = screen.getByRole('switch', { name: /toggle dark mode/i });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('toggles to dark theme on click', async () => {
    const user = userEvent.setup();
    renderToggle();
    const toggle = screen.getByRole('switch', { name: /toggle dark mode/i });

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('toggles back to light theme on second click', async () => {
    const user = userEvent.setup();
    renderToggle();
    const toggle = screen.getByRole('switch', { name: /toggle dark mode/i });

    await user.click(toggle);
    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('persists theme preference across renders', () => {
    localStorage.setItem('calcapp-theme', 'dark');
    renderToggle();
    const toggle = screen.getByRole('switch', { name: /toggle dark mode/i });
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('saves theme to localStorage on toggle', async () => {
    const user = userEvent.setup();
    renderToggle();
    const toggle = screen.getByRole('switch', { name: /toggle dark mode/i });

    await user.click(toggle);
    expect(localStorage.getItem('calcapp-theme')).toBe('dark');

    await user.click(toggle);
    expect(localStorage.getItem('calcapp-theme')).toBe('light');
  });
});
