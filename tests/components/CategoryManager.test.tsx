import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import CategoryManager from '../../src/features/categories/components/CategoryManager';

describe('CategoryManager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders a list of categories', () => {
    render(
      <MemoryRouter>
        <CategoryManager />
      </MemoryRouter>,
    );

    const items = screen.getAllByRole('listitem');
    expect(items.length).toBe(5); // 5 default categories
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
    expect(screen.getByText('Housing')).toBeInTheDocument();
    expect(screen.getByText('Entertainment')).toBeInTheDocument();
    expect(screen.getByText('Other')).toBeInTheDocument();
  });

  it('has a text input and Add button', () => {
    render(
      <MemoryRouter>
        <CategoryManager />
      </MemoryRouter>,
    );

    const input = screen.getByLabelText(/new category/i);
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('type', 'text');

    const addButton = screen.getByRole('button', { name: /add/i });
    expect(addButton).toBeInTheDocument();
  });

  it('Add button adds a category to the list', () => {
    render(
      <MemoryRouter>
        <CategoryManager />
      </MemoryRouter>,
    );

    const input = screen.getByLabelText(/new category/i);
    const addButton = screen.getByRole('button', { name: /add/i });

    fireEvent.change(input, { target: { value: 'Health' } });
    fireEvent.click(addButton);

    expect(screen.getByText('Health')).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items.length).toBe(6);
  });

  it('has a Delete button on each category except "Other"', () => {
    render(
      <MemoryRouter>
        <CategoryManager />
      </MemoryRouter>,
    );

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    // 5 default categories minus Other = 4 delete buttons
    expect(deleteButtons.length).toBe(4);

    // Verify Other has no delete button
    const otherItem = screen.getByText('Other').closest('li')!;
    const otherDeleteButton = otherItem.querySelector('button');
    expect(otherDeleteButton).toBeNull();
  });
});
