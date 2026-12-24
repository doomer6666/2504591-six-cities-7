import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('should open options list on trigger click', async () => {
    const user = userEvent.setup();

    render(<SortOptions sortType="Popular" onSortTypeChange={vi.fn()} />);

    const trigger = screen.getByRole('button', { name: 'Popular' });

    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('should call onSortTypeChange and close list when option is clicked', async () => {
    const user = userEvent.setup();
    const onSortTypeChange = vi.fn();

    render(
      <SortOptions sortType="Popular" onSortTypeChange={onSortTypeChange} />,
    );

    await user.click(screen.getByRole('button', { name: 'Popular' }));
    await user.click(screen.getByRole('option', { name: 'Top rated first' }));

    expect(onSortTypeChange).toHaveBeenCalledTimes(1);
    expect(onSortTypeChange).toHaveBeenCalledWith('Top rated first');
    expect(screen.getByRole('button', { name: 'Popular' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('should toggle options list with Enter key on trigger', async () => {
    const user = userEvent.setup();

    render(<SortOptions sortType="Popular" onSortTypeChange={vi.fn()} />);

    const trigger = screen.getByRole('button', { name: 'Popular' });

    trigger.focus();
    await user.keyboard('{Enter}');

    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Enter}');

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should call onSortTypeChange when option is selected with keyboard', async () => {
    const user = userEvent.setup();
    const onSortTypeChange = vi.fn();

    render(
      <SortOptions sortType="Popular" onSortTypeChange={onSortTypeChange} />,
    );

    screen.getByRole('option', { name: 'Price: low to high' }).focus();
    await user.keyboard('{Enter}');

    expect(onSortTypeChange).toHaveBeenCalledWith('Price: low to high');
  });
});
