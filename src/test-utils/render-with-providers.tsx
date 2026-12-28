import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import type { ReactElement } from 'react';
import { createMockStore } from '@/mocks/store';
import type { RootState } from '@/app/store';

type RenderWithProvidersOptions = {
  store?: ReturnType<typeof createMockStore>;
  initialEntries?: string[];
};

// eslint-disable-next-line react-refresh/only-export-components
export const renderWithProviders = (
  ui: ReactElement,
  options: RenderWithProvidersOptions = {},
) => {
  const store = options.store ?? createMockStore();
  const initialEntries = options.initialEntries ?? ['/'];

  const utils = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </Provider>,
  );

  return { ...utils, store };
};

export type { RootState };
