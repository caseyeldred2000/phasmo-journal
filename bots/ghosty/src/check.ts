// Offline sanity check: run with `npm run check`. Exits non-zero if anything is off.
import assert from 'node:assert/strict';
import { dailyChallenge, evidenceEmbed, findGhost, ghostChoices, ghostEmbed, welcomeText } from './content';

assert.equal(findGhost('banshee')?.id, 'banshee');
assert.equal(findGhost('The Mimic')?.id, 'mimic');
assert.equal(findGhost('twins')?.id, 'twins');
assert.ok(ghostChoices('').length === 25 && ghostChoices('ban')[0].value === 'banshee');
const g = ghostEmbed(findGhost('onryo')!);
assert.ok(g.thumbnail?.url.endsWith('/img/ghosts/onryo.webp') && g.fields!.every((f) => f.value.length <= 1024));
assert.equal(evidenceEmbed(['orbs', 'uv', 'dots'], []).title, "It's a Banshee!");
assert.match(evidenceEmbed(['emf', 'orbs', 'writing', 'freezing'], []).title, /No ghost fits/);
assert.match(evidenceEmbed(['uv'], [], 'nightmare').title, /ghosts left/);
assert.equal(dailyChallenge(new Date('2026-12-13T15:00:00Z')), dailyChallenge(new Date('2026-12-13T20:00:00Z')));
assert.ok(welcomeText('<@1>', '2').includes('<#2>'));
console.log('ghosty: all checks passed');
