import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '../../src/shared/components/SearchBar';

describe('SearchBar', () => {
  it('renders an input with label', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByLabelText(/search/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/search expenses/i),
    ).toBeInTheDocument();
  });

  it('calls onSearch when text is typed', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar onSearch={onSearch} />);

    const input = screen.getByPlaceholderText(/search expenses/i);
    await user.type(input, 'food');

    // onSearch is called for each character
    expect(onSearch).toHaveBeenCalledTimes(4);
    expect(onSearch).toHaveBeenLastCalledWith('food');
  });

  it('does not show clear button when input is empty', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(
      screen.queryByRole('button', { name: /clear/i }),
    ).not.toBeInTheDocument();
  });

  it('shows clear button when query is non-empty', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={vi.fn()} />);

    const input = screen.getByPlaceholderText(/search expenses/i);
    await user.type(input, 'test');

    expect(
      screen.getByRole('button', { name: /clear/i }),
    ).toBeInTheDocument();
  });

  it('clear button resets input and calls onSearch with empty string', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar onSearch={onSearch} />);

    const input = screen.getByPlaceholderText(/search expenses/i);
    await user.type(input, 'hello');

    onSearch.mockClear();

    const clearButton = screen.getByRole('button', { name: /clear/i });
    await user.click(clearButton);

    expect(input).toHaveValue('');
    expect(onSearch).toHaveBeenCalledWith('');
  });
});
