import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import App from '../App';
import type { Person } from '../src/people';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

/** Answers like the server: the same seed and page always give the same people. */
const server = jest.fn(async (url: string) => {
  const query = new URL(url).searchParams;
  const page = query.get('page');
  const results: Person[] = Array.from({ length: 20 }, (_, index) => ({
    login: { uuid: `${query.get('seed')}-${page}-${index}` },
    name: { first: `Person${index}`, last: `Page${page}` },
    email: '',
    location: { state: 'Izmir', country: 'Turkey' },
    picture: { large: 'https://example.com/photo.jpg' },
  }));
  return { ok: true, status: 200, json: async () => ({ results }) };
});

const list = () => screen.getByTestId('people');
const requests = () => server.mock.calls.map(([url]) => new URL(url).searchParams);

beforeEach(() => {
  server.mockClear();
  globalThis.fetch = server as unknown as typeof fetch;
});

async function open() {
  await render(<App />);
  await screen.findByText('Person0 Page1');
}

it('loads the next page of the same people once', async () => {
  await open();
  await act(async () => {
    list().props.onEndReached();
    list().props.onEndReached();
  });
  await screen.findByText('40');
  expect(requests().map((query) => query.get('page'))).toEqual(['1', '2']);
  expect(new Set(requests().map((query) => query.get('seed'))).size).toBe(1);
});

it('replaces the people on a refresh', async () => {
  await open();
  await act(async () => list().props.refreshControl.props.onRefresh());
  await screen.findByText('20');
  expect(requests()[1].get('page')).toBe('1');
  expect(requests()[1].get('seed')).not.toBe(requests()[0].get('seed'));
});

it('searches in all loaded people and loads nothing meanwhile', async () => {
  await open();
  await act(async () => list().props.onEndReached());
  await screen.findByText('40');
  await fireEvent.changeText(screen.getByLabelText('Search'), 'person3 page1');
  await screen.findByText('1 of 40');
  expect(screen.queryByText('Person0 Page1')).toBeNull();
  expect(server).toHaveBeenCalledTimes(2);
  await fireEvent.changeText(screen.getByLabelText('Search'), 'nobody');
  await screen.findByText('Nobody matches “nobody”.');
});

it('offers to try again without a connection', async () => {
  server.mockRejectedValueOnce(new Error('Network request failed'));
  await render(<App />);
  await fireEvent.press(await screen.findByText('Try again'));
  await waitFor(() => expect(screen.getByText('Person0 Page1')).toBeTruthy());
});
