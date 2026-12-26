/** A person of https://randomuser.me, with the fields that the app asks for. */
export type Person = {
  login: { uuid: string };
  name: { first: string; last: string };
  email: string;
  location: { state: string; country: string };
  picture: { large: string };
};

export const PAGE_SIZE = 20;

/**
 * Loads a page. The seed decides which people exist: with the same seed, page 2 follows page 1,
 * and a new seed gives new people.
 */
export async function fetchPeople(seed: string, page: number): Promise<Person[]> {
  const fields = 'login,name,email,location,picture';
  const response = await fetch(`https://randomuser.me/api/1.4/?seed=${seed}&page=${page}&results=${PAGE_SIZE}&inc=${fields}`);
  if (!response.ok) throw new Error(`The server answered with ${response.status}.`);
  const body: { results?: Person[]; error?: string } = await response.json();
  if (!body.results) throw new Error(body.error ?? 'The answer has no people.');
  return body.results;
}

export const fullName = (person: Person) => `${person.name.first} ${person.name.last}`;
export const place = (person: Person) => `${person.location.state}, ${person.location.country}`;

/** Every word has to be somewhere in the name or the place, so "ana spain" finds Ana from Spain. */
export function searchPeople(people: Person[], query: string): Person[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return people;
  return people.filter((person) => {
    const text = plain(`${fullName(person)} ${place(person)}`);
    return words.every((word) => text.includes(word));
  });
}

/** Without capitals and accents: "munoz" finds Muñoz. */
const plain = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i');
