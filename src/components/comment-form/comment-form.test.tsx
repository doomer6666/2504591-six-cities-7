import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { CommentForm } from './comment-form';

const fillValidReview = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('textbox'));
  await user.paste('x'.repeat(60));
};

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

  it('should keep submit button disabled without review text', async () => {
    const user = userEvent.setup();
    render(<CommentForm onSubmit={vi.fn()} />);

    await user.click(screen.getByTitle('perfect'));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should keep submit button disabled with short review text', async () => {
    const user = userEvent.setup();
    render(<CommentForm onSubmit={vi.fn()} />);

    await user.click(screen.getByTitle('perfect'));
    await user.click(screen.getByRole('textbox'));
    await user.paste('Too short review');

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should keep submit button disabled with review longer than 300 characters', async () => {
    const user = userEvent.setup();
    render(<CommentForm onSubmit={vi.fn()} />);

    await user.click(screen.getByTitle('perfect'));
    await user.click(screen.getByRole('textbox'));
    await user.paste('x'.repeat(301));

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should enable submit button with rating and long enough review', async () => {
    const user = userEvent.setup();
    render(<CommentForm onSubmit={vi.fn()} />);

    const submitButton = screen.getByRole('button', { name: 'Submit' });

    expect(submitButton).toBeDisabled();

    await user.click(screen.getByTitle('perfect'));

    expect(submitButton).toBeDisabled();

    await fillValidReview(user);

    expect(submitButton).toBeEnabled();
  });

  it('should call onSubmit with rating and review and reset form on success', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const reviewText = 'Beautiful apartment with a wonderful view of the city.';

    render(<CommentForm onSubmit={onSubmit} />);

    await user.click(screen.getByTitle('good'));
    await user.click(screen.getByRole('textbox'));
    await user.paste(reviewText);
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      // react-hook-form возвращает значение radio-инпута строкой,
      // несмотря на valueAsNumber, поэтому ожидается rating: '4'
      expect(onSubmit).toHaveBeenCalledWith({
        rating: '4',
        review: reviewText,
      });
    });
    await waitFor(() => {
      expect(screen.getByRole('textbox')).toHaveValue('');
    });
  });

  it('should show error message when onSubmit rejects with Error', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error('Сервер недоступен.'));

    render(<CommentForm onSubmit={onSubmit} />);

    await user.click(screen.getByTitle('perfect'));
    await fillValidReview(user);
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Сервер недоступен.',
    );
  });

  it('should show default error message for unknown rejection', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue('unexpected failure');

    render(<CommentForm onSubmit={onSubmit} />);

    await user.click(screen.getByTitle('perfect'));
    await fillValidReview(user);
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось отправить комментарий.',
    );
  });
});
