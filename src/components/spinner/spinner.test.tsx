import { render, screen } from '@testing-library/react';
import { Spinner } from './spinner';

describe('Spinner', () => {
  it('should render default message', () => {
    render(<Spinner />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Загрузка предложений...',
    );
  });

  it('should render custom message', () => {
    render(<Spinner message="Loading..." />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading...');
  });
});
