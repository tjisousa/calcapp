import { renderHook, act } from '@testing-library/react';
import { useSearch } from '../../../src/shared/hooks/useSearch';

interface Item {
  name: string;
  category: string;
}

const items: Item[] = [
  { name: 'Apple', category: 'Fruit' },
  { name: 'Banana', category: 'Fruit' },
  { name: 'Carrot', category: 'Vegetable' },
];

const searchFn = (item: Item, query: string) =>
  item.name.toLowerCase().includes(query.toLowerCase());

describe('useSearch', () => {
  it('returns all items when query is empty', () => {
    const { result } = renderHook(() => useSearch(items, searchFn));

    expect(result.current.query).toBe('');
    expect(result.current.filteredItems).toEqual(items);
  });

  it('filters items by query', () => {
    const { result } = renderHook(() => useSearch(items, searchFn));

    act(() => {
      result.current.setQuery('app');
    });

    expect(result.current.filteredItems).toEqual([{ name: 'Apple', category: 'Fruit' }]);
  });

  it('is case-insensitive (via searchFn)', () => {
    const { result } = renderHook(() => useSearch(items, searchFn));

    act(() => {
      result.current.setQuery('BANANA');
    });

    expect(result.current.filteredItems).toEqual([{ name: 'Banana', category: 'Fruit' }]);
  });

  it('returns empty array when no matches', () => {
    const { result } = renderHook(() => useSearch(items, searchFn));

    act(() => {
      result.current.setQuery('xyz');
    });

    expect(result.current.filteredItems).toEqual([]);
  });

  it('returns all items when query is cleared', () => {
    const { result } = renderHook(() => useSearch(items, searchFn));

    act(() => {
      result.current.setQuery('app');
    });

    expect(result.current.filteredItems).toHaveLength(1);

    act(() => {
      result.current.setQuery('');
    });

    expect(result.current.filteredItems).toEqual(items);
  });
});
