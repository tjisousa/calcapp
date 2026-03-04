import { describe, it, expect } from 'vitest';
import { getNextOccurrence, generateRecurringInstances } from '../../../src/features/expenses/services/recurringService';
import type { Expense } from '../../../src/features/expenses/types/expense';

describe('getNextOccurrence', () => {
  it('adds 7 days for weekly', () => {
    expect(getNextOccurrence('2026-03-01', 'weekly')).toBe('2026-03-08');
  });

  it('adds 1 month for monthly', () => {
    expect(getNextOccurrence('2026-03-01', 'monthly')).toBe('2026-04-01');
  });

  it('adds 1 year for yearly', () => {
    expect(getNextOccurrence('2026-03-01', 'yearly')).toBe('2027-03-01');
  });
});

describe('generateRecurringInstances', () => {
  const template: Expense = {
    id: 'tpl-1',
    amount: 50,
    description: 'Gym',
    category: 'Entertainment',
    date: '2026-01-01',
    currency: 'EUR',
    createdAt: '2026-01-01T00:00:00.000Z',
    recurring: {
      frequency: 'monthly',
      startDate: '2026-01-01',
      isGenerated: false,
    },
  };

  it('generates missing instances up to today', () => {
    const result = generateRecurringInstances([template], '2026-03-15');
    // Should generate Feb 1 and Mar 1 (not Jan 1 which is the template date)
    expect(result).toHaveLength(2);
    expect(result[0]!.date).toBe('2026-02-01');
    expect(result[1]!.date).toBe('2026-03-01');
  });

  it('marks generated instances with isGenerated and templateId', () => {
    const result = generateRecurringInstances([template], '2026-02-15');
    expect(result[0]!.recurring!.isGenerated).toBe(true);
    expect(result[0]!.recurring!.templateId).toBe('tpl-1');
  });

  it('does not duplicate already-generated instances', () => {
    const existing: Expense = {
      ...template,
      id: 'gen-1',
      date: '2026-02-01',
      recurring: { ...template.recurring!, isGenerated: true, templateId: 'tpl-1' },
    };
    const result = generateRecurringInstances([template, existing], '2026-02-15');
    expect(result).toHaveLength(0);
  });

  it('respects endDate', () => {
    const bounded: Expense = {
      ...template,
      recurring: { ...template.recurring!, endDate: '2026-02-15' },
    };
    const result = generateRecurringInstances([bounded], '2026-06-01');
    // Only Feb 1 is within endDate
    expect(result).toHaveLength(1);
    expect(result[0]!.date).toBe('2026-02-01');
  });

  it('returns empty array when no templates exist', () => {
    const result = generateRecurringInstances([], '2026-03-15');
    expect(result).toHaveLength(0);
  });
});
