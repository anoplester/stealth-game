// Houses: the parts a house file is written with, the houses in playing order, and one numbered job list.
(function (NM) {
  const things = (kinds, make) => Object.fromEntries(kinds.map((kind) => [kind, (...values) => ({ kind, ...make(...values) })]));

  const PARTS = {
    room: (name, x, y, w, h) => ({ name, x, y, w, h }),
    patch: (x, y, w, h, lean = 0) => ({ x, y, w, h, lean }),
    // Doors are [from, to]; a vault door, [from, to, 'vault'], opens for porters only.
    wallDown: (at, from, to, ...doors) => ({ along: 'y', at, from, to, doors: doors.map(doorway) }),
    wallAcross: (at, from, to, ...doors) => ({ along: 'x', at, from, to, doors: doors.map(doorway) }),
    stop: (x, y, look, wait, chore) => ({ x, y, look, wait, ...chore }),
    tool: (kind, left) => ({ kind, left }),
    ...things(Object.keys(NM.porters.KINDS), (name, rest) => ({ id: name.toLowerCase(), name, ...rest })),
    ...things(Object.keys(NM.cover.KINDS), (x, y) => ({ x, y })),
    ...things(['clock', 'vase', 'globe', 'teapot', 'lamp', 'gramophone', 'chair', 'chest'], (x, y, role) => ({ x, y, wanted: role === 'wanted', spare: role === 'spare' })),
    ...things([
      'rug', 'sofa', 'shelf', 'table', 'bench', 'boxes', 'desk', 'bars', 'flowers', 'fountain',
      'barrels', 'rope', 'boat', 'bunk', 'harp', 'statue', 'bed', 'telescope', 'bath',
    ], (x, y, w, h) => ({ x, y, w, h })),
  };

  function doorway([from, to, vault]) {
    return { from, to, vault: vault === 'vault' };
  }

  // Things of one kind are told apart by their order: 'vase', 'vase-2', and 'spare-vase' for a spare.
  function nameThings(list) {
    const used = {};
    for (const thing of list) {
      const name = thing.spare ? `spare-${thing.kind}` : thing.kind;
      used[name] = (used[name] || 0) + 1;
      thing.id = used[name] > 1 ? `${name}-${used[name]}` : name;
    }
  }

  NM.houses = [NM.plumHouse, NM.fernHouse, NM.harbourHouse, NM.marigoldHouse, NM.midnightHouse].map((build) => build(PARTS));

  // Each job gets its house's colours and floor, and knows its number and its place on the job board.
  NM.houses.forEach((house, index) => house.jobs.forEach((job, place) => {
    nameThings(job.covers);
    nameThings(job.objects);
    Object.assign(job, { tools: job.tools || [], colours: house.colours, floor: house.floor, night: Boolean(house.night), house: index, place });
  }));
  NM.jobList = NM.houses.flatMap((house) => house.jobs);
  NM.jobList.forEach((job, i) => { job.number = i + 1; });
})(globalThis.NM ??= {});
