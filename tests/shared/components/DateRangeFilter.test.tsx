import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DateRangeFilter from '../../../src/shared/components/DateRangeFilter';

describe('DateRangeFilter', () => {
  it('renders start date and end date inputs', () => {
    render(<DateRangeFilter startDate="" endDate="" onFilter={vi.fn()} />);
    expect(screen.getByLabelText(/from/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/to/i)).toBeInTheDocument();
  });

  it('calls onFilter when start date changes', () => {
    const onFilter = vi.fn();
    render(<DateRangeFilter startDate="" endDate="" onFilter={onFilter} />);

    fireEvent.change(screen.getByLabelText(/from/i), { target: { value: '2026-03-01' } });
    expect(onFilter).toHaveBeenCalledWith({ startDate: '2026-03-01', endDate: '' });
  });

  it('calls onFilter when end date changes', () => {
    const onFilter = vi.fn();
    render(<DateRangeFilter startDate="2026-03-01" endDate="" onFilter={onFilter} />);

    fireEvent.change(screen.getByLabelText(/to/i), { target: { value: '2026-03-31' } });
    expect(onFilter).toHaveBeenCalledWith({ startDate: '2026-03-01', endDate: '2026-03-31' });
  });

  it('shows clear button when dates are set', () => {
    render(<DateRangeFilter startDate="2026-03-01" endDate="2026-03-31" onFilter={vi.fn()} />);
    expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
  });

  it('does not show clear button when dates are empty', () => {
    render(<DateRangeFilter startDate="" endDate="" onFilter={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument();
  });

  it('clears dates when clear button is clicked', () => {
    const onFilter = vi.fn();
    render(<DateRangeFilter startDate="2026-03-01" endDate="2026-03-31" onFilter={onFilter} />);

    fireEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(onFilter).toHaveBeenCalledWith({ startDate: '', endDate: '' });
  });
});
