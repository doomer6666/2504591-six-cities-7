import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { SortOptions } from './sort-options';
import { SORT_TYPES } from './sort-options.types';

describe('SortOptions', () => {
  it('should render sorting caption and current sort type', () => {
    render(<SortOptions sortType="Popular" onSortTypeChange={vi.fn()} />);

    expect(screen.getByText('Sort by')).toBeInTheDocument();
    expect(screen.getAllByText('Popular')).toHaveLength(2);
  });

  it('should render all sort options', () => {
    render(<SortOptions sortType="Popular" onSortTypeChange={vi.fn()} />);

    SORT_TYPES.forEach((option) => {
      expect(screen.getByRole('option', { name: option })).toBeInTheDocument();
    });
  });

  it('should mark current sort type as active', () => {
    const { container } = render(
      <SortOptions sortType="Top rated first" onSortTypeChange={vi.fn()} />,
    );

    const activeOption = container.querySelector('.places__option--active');

    expect(activeOption).toHaveTextContent('Top rated first');
    expect(activeOption).toHaveAttribute('aria-selected', 'true');
  });

  it('should render options listbox with sort label', () => {
    render(<SortOptions sortType="Popular" onSortTypeChange={vi.fn()} />);

    expect(
      screen.getByRole('listbox', { name: 'Sort offers' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(SORT_TYPES.length);
  });
});
