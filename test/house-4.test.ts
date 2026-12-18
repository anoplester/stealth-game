// Marigold House: its three jobs, and proof that the main challenge of each is real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkHouse, quietJob, runUntil } from './check-house.ts';

checkHouse(3);

test('The Twins: nobody can walk behind them, because Tam looks back; a wedge keeps them out', () => {
  const { NM, game, porter } = quietJob('twins');
  const behind = () => {
    const [bib, tam] = [porter('bib'), porter('tam')];
    const away = Math.hypot(tam.x - bib.x, tam.y - bib.y) || 1;
    return { x: tam.x + ((tam.x - bib.x) / away) * 110, y: tam.y + ((tam.y - bib.y) / away) * 110 };
  };
  const followed = runUntil(NM, game, 15, () => {
    Object.assign(game.player, behind(), { hiddenIn: null });
    return porter('tam').seesPlayer;
  });
  assert.ok(followed, 'Tam never looked back');

  const other = quietJob('twins');
  Object.assign(other.game.player, { x: 300, y: 170, hiddenIn: null });
  other.NM.tools.useTool(other.game, null);
  assert.equal(other.game.wedged.length, 1);
  other.game.player.hiddenIn = { x: 0, y: 0 };
  assert.equal(runUntil(other.NM, other.game, 11, () => other.porter('bib').x < 360), false, 'came through a wedged door');
});

test('The Spring Clean: Mina never stops watching the globe, until Dab carries it out of her sight', () => {
  const { NM, game, object, porter } = quietJob('spring-clean');
  const watched = () => NM.sight.canSeePoint(porter('mina'), object('globe'), game.walls);
  const still = quietJob('spring-clean');
  still.game.porters = still.game.porters.filter((p: any) => p.id !== 'dab');
  const left = runUntil(still.NM, still.game, 40, () => !still.NM.sight.canSeePoint(still.porter('mina'), still.object('globe'), still.game.walls));
  assert.equal(left, false, 'Mina looked away');
  assert.ok(runUntil(NM, game, 40, () => object('globe').x === 1000), 'Dab did not move it');
  assert.equal(watched(), false);
  assert.equal(game.notices, 0, 'the porters minded what Dab did');
});

test('The Last Sale: there is no spare chest; the twins miss a gap but not a forged chest', () => {
  for (const forge of [false, true]) {
    const { NM, game, object } = quietJob('last-sale');
    assert.equal(game.objects.filter((o: any) => o.kind === 'chest').length, 1);
    Object.assign(game.player, { x: 1030, y: 165, hiddenIn: null });
    NM.player.useHands(game);
    assert.equal(object('chest').carried, true);
    if (forge) {
      game.toolIndex = 2;
      NM.tools.useTool(game, null);
    }
    game.player.hiddenIn = { x: 0, y: 0 };
    const noticed = runUntil(NM, game, 30, () => game.notices > 0);
    assert.equal(noticed, !forge);
  }
});
