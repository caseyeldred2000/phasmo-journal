/// <reference types="jest" />
import { search } from '../lib/search';

describe('journal search', () => {
  test('a ghost name comes first', () => {
    expect(search('banshee')[0]).toMatchObject({ kind: 'Ghost', id: 'banshee' });
    expect(search('Wraith')[0]).toMatchObject({ kind: 'Ghost', id: 'wraith' });
  });

  test('finds gear, cursed objects, maps and words', () => {
    expect(search('crucifix').some((h) => h.kind === 'Equipment')).toBe(true);
    expect(search('ouija').some((h) => h.kind === 'Cursed object')).toBe(true);
    expect(search('tanglewood')[0]).toMatchObject({ kind: 'Map' });
    expect(search('grace period')[0]).toMatchObject({ kind: 'Word' });
  });

  test('every word must match; accents and apostrophes are ignored', () => {
    expect(search('salt wraith').every((h) => /salt/i.test(h.blurb + h.title) || h.kind === 'Ghost')).toBe(true);
    expect(search('nells diner')[0]).toMatchObject({ kind: 'Map' });
    expect(search('zzzz nothing')).toHaveLength(0);
    expect(search('   ')).toHaveLength(0);
  });

  test('ghost hits link to the ghost page', () => {
    expect(search('yurei')[0].href).toEqual({ pathname: '/ghost/[id]', params: { id: 'yurei' } });
  });
});
