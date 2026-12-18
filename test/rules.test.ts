// The memory rule, tested on the real game files without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, STEP, STILL } from './load-game.ts';

// Keeps the player out of the way, so a test sees only what porters do about the room.
function hideAway(game: any) {
  game.player.hiddenIn = game.covers.find((c: any) => c.hideInside);
}

function newRoom() {
  const { NM } = loadGame();
  const game = NM.jobs.startJob(NM.jobList.find((j: any) => j.id === 'clock-room'));
  hideAway(game);
  return { NM, game, grubb: game.porters[0], clock: game.objects.find((o: any) => o.id === 'clock') };
}

function runUntil(NM: any, game: any, seconds: number, test: () => boolean): boolean {
  for (let t = 0; t < seconds; t += STEP) {
    NM.jobs.updateGame(game, STILL, STEP);
    if (test()) return true;
  }
  return false;
}

test('an untouched room is never noticed', () => {
  const { NM, game } = newRoom();
  assert.equal(runUntil(NM, game, 60, () => game.porters.some((p: any) => p.state !== 'Calm')), false);
});

test('a porter notices a missing object they remember, searches, gives up and accepts the new room', () => {
  const { NM, game, grubb, clock } = newRoom();
  clock.carried = true;
  game.porters = [grubb]; // otherwise Mabel may call him over before he notices by himself
  assert.ok(runUntil(NM, game, 30, () => grubb.noticed?.id === 'clock'), 'never noticed');
  assert.equal(grubb.state, 'Curious');
  assert.ok(runUntil(NM, game, 30, () => grubb.state === 'Searching'), 'never searched');
  assert.ok(runUntil(NM, game, 60, () => grubb.state === 'Calm'), 'never gave up');
  assert.ok(!grubb.memory.some((m: any) => m.id === 'clock'));
  assert.equal(runUntil(NM, game, 40, () => grubb.noticed), false, 'noticed the same gap twice');
});

test('the same kind of object in the gap fools a porter; a wrong one does not', () => {
  for (const [kind, fooled] of [['clock', true], ['chair', false]] as const) {
    const { NM, game, clock } = newRoom();
    clock.carried = true;
    game.objects.push({ id: 'stand-in', kind, x: clock.x, y: clock.y, carried: false });
    assert.equal(runUntil(NM, game, 30, () => game.porters.some((p: any) => p.noticed)), !fooled, kind);
  }
});

test('a poor match buys time compared with an empty gap', () => {
  const secondsUntilNoticed = (kind: string | null) => {
    const { NM, game, clock } = newRoom();
    clock.carried = true;
    if (kind) game.objects.push({ id: 'stand-in', kind, x: clock.x, y: clock.y, carried: false });
    return runUntil(NM, game, 60, () => game.porters.some((p: any) => p.noticed)) ? game.time : Infinity;
  };
  assert.ok(secondsUntilNoticed('gramophone') > secondsUntilNoticed(null) + 1);
});

test('a pushed crate is noticed', () => {
  const { NM, game } = newRoom();
  game.covers.find((c: any) => c.id === 'crate-a').y += 90;
  assert.ok(runUntil(NM, game, 30, () => game.porters.some((p: any) => p.noticed?.id === 'crate-a')));
});

test('cover stops a porter seeing the player', () => {
  const { NM, game, grubb } = newRoom();
  const crate = game.covers.find((c: any) => c.id === 'crate-a');
  Object.assign(grubb, { x: crate.x - 200, y: crate.y, facing: 0 });
  Object.assign(game.player, { x: crate.x + 70, y: crate.y, hiddenIn: null });
  assert.equal(NM.detection.canSeePlayer(grubb, game), false);
  game.covers = game.covers.filter((c: any) => c !== crate);
  assert.equal(NM.detection.canSeePlayer(grubb, game), true);
});

test('window light makes the player seen faster than plain floor, and shade slower', () => {
  const secondsToAlarm = (light: string) => {
    const { NM, game, grubb } = newRoom();
    Object.assign(game.player, { x: 180, y: 300, hiddenIn: null });
    Object.assign(grubb, { x: 180, y: 100, facing: 1.57, stops: [{ x: 180, y: 100, look: 1.57, wait: 99 }], stopIndex: 0 });
    const everywhere = [{ x: 0, y: 0, w: 1120, h: 820 }];
    game.job = { ...game.job, bright: light === 'bright' ? everywhere : [], shade: light === 'shade' ? everywhere : [] };
    assert.ok(runUntil(NM, game, 20, () => grubb.state === 'Alarm'), light);
    return game.time;
  };
  const [bright, plain, shade] = ['bright', 'plain', 'shade'].map(secondsToAlarm);
  assert.ok(bright < plain && plain < shade, `${bright} ${plain} ${shade}`);
});

test('a dust sheet in a gap fools a porter, and only works in a gap', () => {
  const { NM, game, clock, grubb } = newRoom();
  game.tools = [{ kind: 'sheet' }];
  game.player.hiddenIn = null;
  Object.assign(game.player, { x: 700, y: 620 });
  NM.tools.useTool(game, null);
  assert.equal(game.player.sheetedAt, null);
  clock.carried = true;
  Object.assign(game.player, { x: clock.x + 30, y: clock.y });
  NM.tools.useTool(game, null);
  assert.ok(game.player.sheetedAt);
  assert.equal(runUntil(NM, game, 40, () => game.porters.some((p: any) => p.noticed || p.suspicion > 0)), false);
  NM.jobs.updateGame(game, { x: 1, y: 0, creep: false }, STEP);
  assert.equal(game.player.sheetedAt, null, 'moving lifts the sheet');
  assert.ok(grubb);
});

test('a forgery fools from afar, shows as paper close up, and runs out', () => {
  const { NM, game, clock, grubb } = newRoom();
  game.player.hiddenIn = null;
  game.tools = [{ kind: 'forgery', left: 1 }];
  clock.carried = true;
  Object.assign(game.player, { x: 640, y: 330 });
  NM.tools.useTool(game, { x: clock.x, y: clock.y });
  assert.equal(game.tools[0].left, 0);
  const entry = grubb.memory.find((m: any) => m.id === 'clock');
  assert.equal(NM.memory.howWrongIsIt(entry, game, { x: 400, y: 170 }), 'right');
  assert.equal(NM.memory.howWrongIsIt(entry, game, { x: 520, y: 330 }), 'poorMatch');
});

test('the job is won at the exit with every wanted object, but not while the exit is shut', () => {
  const { NM, game } = newRoom();
  const atExit = { x: 1092, y: 712, hiddenIn: null, unseenFor: 5 };
  Object.assign(game.player, atExit);
  NM.jobs.updateGame(game, STILL, STEP);
  assert.equal(game.won, false, 'won with nothing carried');
  for (const object of game.objects) object.carried = Boolean(object.wanted);
  NM.detection.raiseHouseAlarm(game, NM.detection.HOUSE_STEPS);
  NM.jobs.updateGame(game, STILL, STEP);
  assert.equal(game.won, false, 'won through a shut exit');
  game.shutFor = 0;
  NM.jobs.updateGame(game, STILL, STEP);
  assert.equal(game.won, true);
});

test('being caught sends the player to the last doorway with what they had there', () => {
  const { NM, game, grubb } = newRoom();
  game.player.hiddenIn = null;
  const doorway = NM.building.centreOf(game.doorways[4]);
  Object.assign(game.player, { ...doorway, unseenFor: 0.1 });
  NM.jobs.updateGame(game, STILL, STEP);
  Object.assign(game.player, { x: 180, y: 250 });
  for (let t = 0; t < 12 && !game.caughtBy; t += STEP) NM.jobs.updateGame(game, STILL, STEP);
  assert.equal(game.caughtBy, grubb.name);
  assert.ok(game.shutFor > 0, 'the exit did not shut');
  NM.jobs.returnToDoorway(game);
  assert.deepEqual([game.player.x, game.player.y], [doorway.x, doorway.y]);
  assert.equal(game.timesCaught, 1);
  assert.ok(game.porters.every((p: any) => p.state === 'Calm'));
});

// Puts one porter alone with the player in plain view, so a test can steer what the porter sees.
function faceToFace() {
  const { NM } = loadGame();
  const game = NM.jobs.startJob(NM.jobList[2]);
  const osk = game.porters[0];
  game.porters = [osk];
  Object.assign(game.player, { x: osk.x + Math.cos(osk.facing) * 250, y: osk.y + Math.sin(osk.facing) * 250 });
  const hide = () => { game.player.hiddenIn = game.covers.find((c: any) => c.hideInside); };
  return { NM, game, osk, hide };
}

test('a near miss: half seen, then out of sight, counts once and makes the house one step more nervous', () => {
  const { NM, game, osk, hide } = faceToFace();
  assert.ok(runUntil(NM, game, 5, () => osk.suspicion >= 0.5), 'never half seen');
  assert.equal(game.nearMisses, 0, 'still in view, so not a miss yet');
  hide();
  assert.ok(runUntil(NM, game, 5, () => game.nearMisses > 0), 'no near miss');
  assert.ok(game.nearMissShownFor > 0);
  assert.equal(game.houseAlarm, 1);
  runUntil(NM, game, 10, () => false);
  assert.deepEqual([game.nearMisses, game.alarms, game.nearMissShownFor], [1, 0, 0]);
});

test('a short glimpse is not a near miss, and neither is getting away after the alarm', () => {
  const glimpse = faceToFace();
  assert.ok(runUntil(glimpse.NM, glimpse.game, 5, () => glimpse.osk.suspicion >= 0.2));
  glimpse.hide();
  runUntil(glimpse.NM, glimpse.game, 10, () => false);
  assert.equal(glimpse.game.nearMisses, 0);

  const seen = faceToFace();
  assert.ok(runUntil(seen.NM, seen.game, 5, () => seen.game.alarms === 1));
  runUntil(seen.NM, seen.game, 1, () => false);
  seen.hide();
  runUntil(seen.NM, seen.game, 25, () => false);
  assert.equal(seen.game.nearMisses, 0);
});

test('in every job, the porter who saw the player is never calm while the alarm runs, and calms down after', () => {
  const { NM } = loadGame();
  for (const job of NM.jobList) {
    for (const { id } of job.porters.filter((p: any) => p.kind !== 'dozer')) {
      const game = NM.jobs.startJob(job);
      const witness = game.porters.find((p: any) => p.id === id);
      Object.assign(game.player, { x: witness.x + Math.cos(witness.facing) * 90, y: witness.y + Math.sin(witness.facing) * 90 });
      for (const other of game.porters) if (other !== witness) other.range = 0;
      assert.ok(runUntil(NM, game, 5, () => game.alarms === 1), `${id} never saw the player`);
      assert.equal(game.seenBy, witness.name);
      hideAway(game);
      game.player.hiddenIn ||= game.covers[0];
      const calmTooSoon = runUntil(NM, game, 30, () => game.shutFor > 0 && witness.state === 'Calm' || game.shutFor === 0);
      assert.ok(calmTooSoon && game.shutFor === 0 && witness.state !== 'Calm', `${id} was calm with ${game.shutFor} s left`);
      assert.equal(game.seenBy, null);
      assert.ok(runUntil(NM, game, 60, () => witness.state === 'Calm'), `${id} never calmed down`);
    }
  }
});
