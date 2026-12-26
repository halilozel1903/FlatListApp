import { fetchPeople, searchPeople, type Person } from '../src/people';

const person = (first: string, last: string, state: string, country: string): Person => ({
  login: { uuid: `${first}-${last}` },
  name: { first, last },
  email: `${first}@example.com`,
  location: { state, country },
  picture: { large: 'https://example.com/photo.jpg' },
});
const people = [person('Ana', 'Muñoz', 'Madrid', 'Spain'), person('Işıl', 'Kaya', 'Isparta', 'Turkey'), person('Ana', 'Silva', 'Bahia', 'Brazil')];
const names = (query: string) => searchPeople(people, query).map((found) => found.login.uuid);

describe('search', () => {
  it('shows everyone without a query', () => expect(names('  ')).toHaveLength(3));
  it('ignores capitals and accents', () => {
    expect(names('MUNOZ')).toEqual(['Ana-Muñoz']);
    expect(names('isil')).toEqual(['Işıl-Kaya']);
  });
  it('needs every word, in any order', () => {
    expect(names('ana')).toHaveLength(2);
    expect(names('brazil ana')).toEqual(['Ana-Silva']);
    expect(names('ana turkey')).toEqual([]);
  });
});

describe('fetchPeople', () => {
  const answer = (body: unknown, ok = true) => {
    globalThis.fetch = jest.fn(async () => ({ ok, status: ok ? 200 : 503, json: async () => body })) as unknown as typeof fetch;
  };

  it('asks for a page of a seed', async () => {
    answer({ results: people });
    await expect(fetchPeople('abc', 3)).resolves.toEqual(people);
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/seed=abc&page=3&results=20/));
  });
  it('reports errors', async () => {
    answer({}, false);
    await expect(fetchPeople('abc', 1)).rejects.toThrow('503');
    answer({ error: 'Too many requests' });
    await expect(fetchPeople('abc', 1)).rejects.toThrow('Too many requests');
  });
});
