import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { CommentForm } from './comment-form';

describe('CommentForm', () => {
  it('should render review label and textarea placeholder', () => {
    render(<CommentForm onSubmit={vi.fn()} />);

    expect(screen.getByLabelText('Your review')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(
        'Tell how was your stay, what you like and what can be improved',
      ),
    ).toBeInTheDocument();
  });

  it('should render five rating inputs', () => {
    render(<CommentForm onSubmit={vi.fn()} />);

    expect(screen.getAllByRole('radio')).toHaveLength(5);
  });

  it('should render disabled submit button initially', () => {
    render(<CommentForm onSubmit={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should render help text about review requirements', () => {
    render(<CommentForm onSubmit={vi.fn()} />);

    expect(
      screen.getByText(/To submit review please make sure to set/),
    ).toBeInTheDocument();
    expect(screen.getByText('50 characters')).toBeInTheDocument();
  });
});
