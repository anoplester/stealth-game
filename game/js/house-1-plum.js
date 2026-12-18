// House 1, Plum House: put back a match. Walkers, a sitter and a crate to push. No tools yet.
// Every place is in pixels on a 1120 x 820 plan.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const frontParlour = {
    id: 'front-parlour', name: 'The Front Parlour', challenge: 'Put back a match',
    hint: ['Take a spare.', 'Swap it when', 'nobody looks.'],
    start: { x: 70, y: 735 }, exit: { from: 640, to: 766 },
    rooms: [
      { name: 'Porch', x: 28, y: 28, w: 292, h: 764 },
      { name: 'Parlour', x: 340, y: 28, w: 752, h: 372 },
      { name: 'Dining room', x: 340, y: 420, w: 752, h: 372 },
    ],
    walls: [
      { along: 'y', at: 330, from: 28, to: 792, doors: [{ from: 130, to: 250 }, { from: 560, to: 690 }] },
      { along: 'x', at: 410, from: 340, to: 1092, doors: [{ from: 450, to: 580 }, { from: 900, to: 1030 }] },
    ],
    bright: [{ x: 780, y: 28, w: 120, h: 130, lean: 40 }],
    shade: [{ x: 28, y: 28, w: 292, h: 764 }, { x: 340, y: 660, w: 420, h: 132 }],
    covers: [
      { id: 'crate-a', kind: 'crate', x: 660, y: 250 }, { id: 'crate-b', kind: 'crate', x: 620, y: 600 },
      { id: 'plant-a', kind: 'plant', x: 390, y: 350 }, { id: 'plant-b', kind: 'plant', x: 840, y: 740 },
    ],
    objects: [
      { id: 'vase', kind: 'vase', x: 540, y: 290, wanted: true },
      { id: 'teapot', kind: 'teapot', x: 720, y: 660, wanted: true },
      { id: 'spare-vase', kind: 'vase', x: 110, y: 470, spare: true },
      { id: 'spare-teapot', kind: 'teapot', x: 230, y: 470, spare: true },
      { id: 'clock', kind: 'clock', x: 560, y: 80 }, { id: 'lamp', kind: 'lamp', x: 1040, y: 350 },
      { id: 'chair', kind: 'chair', x: 1040, y: 480 },
    ],
    decor: [
      { kind: 'rug', x: 640, y: 220, w: 420, h: 200 }, { kind: 'rug', x: 720, y: 600, w: 440, h: 190 },
      { kind: 'rug', x: 174, y: 600, w: 170, h: 250 },
      { kind: 'sofa', x: 74, y: 170, w: 66, h: 150 }, { kind: 'shelf', x: 220, y: 44, w: 150, h: 30 },
      { kind: 'shelf', x: 680, y: 44, w: 150, h: 30 }, { kind: 'table', x: 420, y: 746, w: 110, h: 64 },
      { kind: 'bench', x: 600, y: 770, w: 110, h: 36 },
    ],
    tools: [],
    porters: [
      {
        id: 'bea', name: 'Bea', kind: 'walker',
        stops: [
          { x: 980, y: 150, look: 0.3, wait: 6 }, { x: 980, y: 150, look: 2.8, wait: 2.5 },
          { x: 470, y: 150, look: 0.5, wait: 2.5 },
        ],
      },
      {
        id: 'gus', name: 'Gus', kind: 'walker',
        stops: [
          { x: 960, y: 560, look: 0.1, wait: 6 }, { x: 960, y: 560, look: 2.8, wait: 2 },
          { x: 480, y: 490, look: -1.3, wait: 6 }, { x: 480, y: 490, look: 0.4, wait: 2 },
        ],
      },
    ],
  };

  const clockRoom = {
    id: 'clock-room', name: 'The Clock Room', challenge: 'Swap the clock',
    hint: ['Mabel guards', 'her clock. Use', 'the spares.'],
    start: { x: 250, y: 700 }, exit: { from: 650, to: 776 },
    rooms: [
      { name: 'Music room', x: 28, y: 28, w: 292, h: 382 },
      { name: 'Store room', x: 28, y: 430, w: 292, h: 362 },
      { name: 'Clock room', x: 340, y: 28, w: 450, h: 764 },
      { name: 'Front hall', x: 810, y: 28, w: 282, h: 764 },
    ],
    walls: [
      { along: 'y', at: 330, from: 28, to: 792, doors: [{ from: 110, to: 230 }, { from: 590, to: 710 }] },
      { along: 'y', at: 800, from: 28, to: 792, doors: [{ from: 110, to: 230 }, { from: 596, to: 710 }] },
      { along: 'x', at: 420, from: 28, to: 320, doors: [{ from: 60, to: 180 }] },
    ],
    bright: [{ x: 470, y: 28, w: 120, h: 190, lean: 60 }, { x: 930, y: 190, w: 162, h: 120, lean: -60 }],
    shade: [{ x: 28, y: 430, w: 292, h: 362 }, { x: 640, y: 474, w: 150, h: 318 }],
    covers: [
      { id: 'wardrobe', kind: 'wardrobe', x: 240, y: 62 },
      { id: 'screen', kind: 'screen', x: 432, y: 486 },
      { id: 'crate-a', kind: 'crate', x: 686, y: 430 },
      { id: 'crate-b', kind: 'crate', x: 866, y: 470 },
      { id: 'plant', kind: 'plant', x: 1050, y: 440 },
    ],
    objects: [
      { id: 'clock', kind: 'clock', x: 560, y: 330, wanted: true },
      { id: 'globe', kind: 'globe', x: 80, y: 250, wanted: true },
      { id: 'vase', kind: 'vase', x: 1046, y: 330, wanted: true },
      { id: 'spare-clock', kind: 'clock', x: 250, y: 486, spare: true },
      { id: 'spare-globe', kind: 'globe', x: 244, y: 608, spare: true },
      { id: 'spare-vase', kind: 'vase', x: 180, y: 704, spare: true },
      { id: 'gramophone', kind: 'gramophone', x: 426, y: 376 },
      { id: 'lamp', kind: 'lamp', x: 660, y: 236 },
    ],
    decor: [
      { kind: 'rug', x: 560, y: 360, w: 310, h: 330 }, { kind: 'rug', x: 170, y: 250, w: 190, h: 200 },
      { kind: 'rug', x: 950, y: 250, w: 130, h: 330 },
      { kind: 'sofa', x: 72, y: 116, w: 66, h: 130 }, { kind: 'shelf', x: 640, y: 44, w: 160, h: 30 },
      { kind: 'boxes', x: 72, y: 560, w: 76, h: 76 }, { kind: 'shelf', x: 180, y: 777, w: 150, h: 28 },
      { kind: 'table', x: 730, y: 740, w: 96, h: 64 }, { kind: 'shelf', x: 1000, y: 44, w: 140, h: 30 },
      { kind: 'bench', x: 860, y: 758, w: 84, h: 40 },
    ],
    tools: [],
    porters: [
      {
        id: 'grubb', name: 'Grubb', kind: 'walker',
        stops: [
          { x: 180, y: 330, look: -0.9, wait: 1.4 }, { x: 180, y: 170, look: 2.4, wait: 1.4 },
          { x: 400, y: 170, look: 0.72, wait: 2.6 },
        ],
      },
      {
        id: 'mabel', name: 'Mabel', kind: 'sitter', keepsExit: true, range: 450,
        stops: [{ x: 470, y: 722, look: -1.34, wait: 6.5 }, { x: 470, y: 722, look: -0.16, wait: 5.5 }],
      },
      {
        id: 'tilda', name: 'Tilda', kind: 'walker',
        stops: [
          { x: 950, y: 110, look: 1.5, wait: 1.8 }, { x: 950, y: 400, look: -0.6, wait: 1.6 },
          { x: 950, y: 600, look: 0.9, wait: 1.6 },
        ],
      },
    ],
  };

  const longHall = {
    id: 'long-hall', name: 'The Long Hall', challenge: 'Push the crate',
    hint: ['Osk never looks', 'away. Walk behind', 'the pushed crate.'],
    start: { x: 64, y: 740 }, exit: { from: 90, to: 216 },
    rooms: [
      { name: 'Linen room', x: 28, y: 28, w: 512, h: 272 },
      { name: 'Sale room', x: 560, y: 28, w: 532, h: 272 },
      { name: 'Long hall', x: 28, y: 320, w: 1064, h: 190 },
      { name: 'Scullery', x: 28, y: 530, w: 512, h: 262 },
      { name: 'Pantry', x: 560, y: 530, w: 532, h: 262 },
    ],
    walls: [
      { along: 'x', at: 310, from: 28, to: 1092, doors: [{ from: 56, to: 176 }, { from: 975, to: 1085 }] },
      { along: 'x', at: 520, from: 28, to: 1092, doors: [{ from: 56, to: 176 }, { from: 975, to: 1085 }] },
      { along: 'y', at: 550, from: 28, to: 300, doors: [{ from: 100, to: 220 }] },
      { along: 'y', at: 550, from: 530, to: 792, doors: [{ from: 610, to: 730 }] },
    ],
    bright: [{ x: 400, y: 320, w: 90, h: 190, lean: 50 }, { x: 600, y: 320, w: 90, h: 190, lean: 50 }, { x: 700, y: 28, w: 130, h: 150, lean: 50 }],
    shade: [{ x: 28, y: 530, w: 512, h: 110 }, { x: 840, y: 28, w: 120, h: 272 }, { x: 560, y: 690, w: 300, h: 102 }],
    covers: [
      { id: 'hall-crate', kind: 'crate', x: 250, y: 425 },
      { id: 'wardrobe', kind: 'wardrobe', x: 470, y: 563 },
      { id: 'screen', kind: 'screen', x: 330, y: 226 },
      { id: 'crate-b', kind: 'crate', x: 690, y: 236 },
      { id: 'plant-a', kind: 'plant', x: 620, y: 74 },
      { id: 'plant-b', kind: 'plant', x: 900, y: 590 },
      { id: 'crate-c', kind: 'crate', x: 700, y: 640 },
      { id: 'scullery-screen', kind: 'screen', x: 180, y: 728 },
    ],
    objects: [
      { id: 'gramophone', kind: 'gramophone', x: 540, y: 356, wanted: true },
      { id: 'vase', kind: 'vase', x: 470, y: 250, wanted: true },
      { id: 'globe', kind: 'globe', x: 830, y: 742, wanted: true },
      { id: 'spare-vase', kind: 'vase', x: 330, y: 610, spare: true },
      { id: 'spare-globe', kind: 'globe', x: 80, y: 590, spare: true },
      { id: 'scullery-lamp', kind: 'lamp', x: 320, y: 730 },
      { id: 'linen-chair', kind: 'chair', x: 80, y: 80 },
      { id: 'sale-clock', kind: 'clock', x: 920, y: 80 },
      { id: 'pantry-teapot', kind: 'teapot', x: 1046, y: 740 },
    ],
    decor: [
      { kind: 'rug', x: 560, y: 415, w: 700, h: 110 }, { kind: 'rug', x: 230, y: 130, w: 280, h: 130 },
      { kind: 'rug', x: 780, y: 160, w: 300, h: 90 },
      { kind: 'shelf', x: 260, y: 44, w: 170, h: 30 }, { kind: 'boxes', x: 480, y: 70, w: 74, h: 74 },
      { kind: 'table', x: 440, y: 744, w: 110, h: 62 }, { kind: 'shelf', x: 660, y: 777, w: 150, h: 28 },
      { kind: 'boxes', x: 596, y: 566, w: 66, h: 66 }, { kind: 'bench', x: 780, y: 44, w: 110, h: 30 },
    ],
    tools: [],
    porters: [
      {
        id: 'osk', name: 'Osk', kind: 'sitter', range: 600,
        stops: [{ x: 915, y: 415, look: Math.PI, wait: 60 }],
      },
      {
        id: 'pim', name: 'Pim', kind: 'walker',
        stops: [
          { x: 800, y: 130, look: 0.3, wait: 4 }, { x: 800, y: 130, look: 2.4, wait: 2 },
          { x: 200, y: 150, look: 0.4, wait: 2 }, { x: 200, y: 150, look: 2.9, wait: 4 },
        ],
      },
      {
        id: 'ada', name: 'Ada', kind: 'walker',
        stops: [
          { x: 960, y: 660, look: 2.6, wait: 2 }, { x: 960, y: 660, look: 0.2, wait: 5 },
          { x: 270, y: 660, look: -0.7, wait: 1.5 }, { x: 600, y: 670, look: 0.1, wait: 1 },
        ],
      },
    ],
  };

  NM.housePlum = {
    name: 'Plum House',
    colours: { floor: '#f7e9cc', line: '#ead6ae', wall: '#55356b', wallTop: '#6d4887', rug: '#fbf5e6', rugLine: '#d9cdb2' },
    floor: 'planks',
    jobs: [frontParlour, clockRoom, longHall],
  };
})(globalThis.NM);
