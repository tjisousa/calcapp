import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CurrencyProvider } from '../../../src/features/currency';
import CurrencySelector from '../../../src/features/currency/components/CurrencySelector';

function renderSelector() {
  return render(
    <CurrencyProvider>
      <CurrencySelector />
    </CurrencyProvider>
  );
}

describe('CurrencySelector', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({
        base: 'EUR',
        date: '2026-03-04',
        rates: { USD: 1.08, GBP: 0.86, CHF: 0.95 },
      }), { status: 200 }),
    );
  });

  it('renders a currency dropdown with EUR, USD, GBP, CHF', () => {
    renderSelector();
    const select = screen.getByRole('combobox', { name: /base currency/i });
    const options = Array.from(select.querySelectorAll('option'));
    const values = options.map((o) => o.textContent);

    expect(values).toEqual(['EUR', 'USD', 'GBP', 'CHF']);
  });

  it('defaults to EUR', () => {
    renderSelector();
    const select = screen.getByRole('combobox', { name: /base currency/i }) as HTMLSelectElement;
    expect(select.value).toBe('EUR');
  });

  it('changes base currency on selection', async () => {
    const user = userEvent.setup();
    renderSelector();
    const select = screen.getByRole('combobox', { name: /base currency/i });

    await user.selectOptions(select, 'USD');

    expect((select as HTMLSelectElement).value).toBe('USD');
  });

  it('shows rate status indicator', async () => {
    renderSelector();
    // Wait for rates to load
    expect(await screen.findByText(/rates updated/i)).toBeInTheDocument();
  });
});
