// Job list: the three buildings as plain data. Every place is in pixels on a 1120 x 820 plan.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const clockRoom = {
    id: 'clock-room', name: 'The Clock Room', challenge: 'Swap the clock',
    hint: ['Mabel guards', 'her clock. Use', 'the spares.'],
    colours: { floor: '#f7e9cc', line: '#ead6ae', wall: '#55356b', wallTop: '#6d4887', rug: '#fbf5e6', rugLine: '#d9cdb2' },
    floor: 'planks',
    start: { x: 76, y: 700 }, exit: { from: 650, to: 776 },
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
      { id: 'spare-clock', kind: 'clock', x: 250, y: 486 },
      { id: 'spare-globe', kind: 'globe', x: 244, y: 608 },
      { id: 'spare-vase', kind: 'vase', x: 180, y: 704 },
      { id: 'gramophone', kind: 'gramophone', x: 426, y: 376 },
      { id: 'lamp', kind: 'lamp', x: 660, y: 236 },
    ],
    decor: [
      { kind: 'rug', x: 560, y: 360, w: 310, h: 330 }, { kind: 'rug', x: 170, y: 250, w: 190, h: 200 },
      { kind: 'rug', x: 950, y: 250, w: 130, h: 330 },
      { kind: 'piano', x: 78, y: 112, w: 78, h: 120 }, { kind: 'shelf', x: 640, y: 44, w: 160, h: 30 },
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
        stops: [{ x: 470, y: 722, look: -1.34, wait: 6.5 }, { x: 470, y: 722, look: -0.16, wait: 3 }],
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

  const countingHouse = {
    id: 'counting-house', name: 'The Counting House', challenge: 'Hide in the vault',
    hint: ['Follow Quill into', 'the vault. Hide', 'under the sheet.'],
    colours: { floor: '#dfe8c9', line: '#c6d3a8', wall: '#43532f', wallTop: '#5c7040', rug: '#f6f4e6', rugLine: '#cfcdb4' },
    floor: 'tiles',
    start: { x: 76, y: 740 }, exit: { from: 630, to: 756 },
    rooms: [
      { name: 'Long gallery', x: 28, y: 28, w: 272, h: 764 },
      { name: 'Office', x: 320, y: 28, w: 280, h: 372 },
      { name: 'Vault', x: 620, y: 28, w: 472, h: 372 },
      { name: 'Ledger hall', x: 320, y: 420, w: 772, h: 372 },
    ],
    walls: [
      { along: 'y', at: 310, from: 28, to: 792, doors: [{ from: 110, to: 230 }, { from: 560, to: 680 }] },
      { along: 'x', at: 410, from: 320, to: 1092, doors: [{ from: 360, to: 480 }] },
      { along: 'y', at: 610, from: 28, to: 400, doors: [{ from: 150, to: 266, vault: true }] },
    ],
    bright: [{ x: 28, y: 230, w: 150, h: 110, lean: 50 }, { x: 760, y: 120, w: 170, h: 190, lean: 40 }, { x: 900, y: 560, w: 192, h: 80, lean: -50 }],
    shade: [{ x: 28, y: 560, w: 272, h: 232 }, { x: 320, y: 420, w: 250, h: 150 }, { x: 620, y: 28, w: 110, h: 110 }],
    covers: [
      { id: 'wardrobe', kind: 'wardrobe', x: 530, y: 62 },
      { id: 'crate-a', kind: 'crate', x: 600, y: 590 },
      { id: 'crate-b', kind: 'crate', x: 100, y: 490 },
      { id: 'plant-a', kind: 'plant', x: 260, y: 340 },
      { id: 'plant-b', kind: 'plant', x: 720, y: 742 },
      { id: 'screen', kind: 'screen', x: 850, y: 640 },
    ],
    objects: [
      { id: 'chest', kind: 'chest', x: 980, y: 130, wanted: true },
      { id: 'lamp', kind: 'lamp', x: 256, y: 440, wanted: true },
      { id: 'teapot', kind: 'teapot', x: 740, y: 486, wanted: true },
      { id: 'vault-vase', kind: 'vase', x: 1000, y: 320 },
      { id: 'vault-clock', kind: 'clock', x: 760, y: 346 },
      { id: 'gallery-chair', kind: 'chair', x: 84, y: 130 },
      { id: 'hall-globe', kind: 'globe', x: 480, y: 740 },
    ],
    decor: [
      { kind: 'rug', x: 860, y: 214, w: 300, h: 220 }, { kind: 'rug', x: 164, y: 300, w: 110, h: 420 },
      { kind: 'rug', x: 720, y: 600, w: 400, h: 150 },
      { kind: 'desk', x: 366, y: 320, w: 66, h: 84 }, { kind: 'shelf', x: 400, y: 44, w: 110, h: 30 },
      { kind: 'bars', x: 860, y: 42, w: 200, h: 26 }, { kind: 'bench', x: 48, y: 650, w: 36, h: 100 },
      { kind: 'boxes', x: 364, y: 748, w: 70, h: 70 }, { kind: 'shelf', x: 930, y: 777, w: 160, h: 28 },
    ],
    tools: [{ kind: 'sheet' }, { kind: 'forgery', left: 3 }],
    porters: [
      {
        id: 'quill', name: 'Quill', kind: 'counter',
        stops: [
          { x: 530, y: 208, look: 0, wait: 0.2 }, { x: 625, y: 208, look: -1.1, wait: 0.6 }, { x: 625, y: 208, look: 1.1, wait: 0.6 },
          { x: 850, y: 214, look: 0.1, wait: 1.2 }, { x: 850, y: 214, look: 2.2, wait: 0.7 }, { x: 850, y: 214, look: 3.9, wait: 0.7 },
          { x: 420, y: 208, look: 3.14, wait: 1 }, { x: 420, y: 500, look: 0.3, wait: 1.6 },
        ],
      },
      {
        id: 'dobbs', name: 'Dobbs', kind: 'walker',
        stops: [
          { x: 164, y: 110, look: 1.5, wait: 1.6 }, { x: 164, y: 400, look: 1.2, wait: 1.2 },
          { x: 190, y: 620, look: 0, wait: 1.8 }, { x: 480, y: 640, look: 0.2, wait: 1.8 },
        ],
      },
      {
        id: 'hetty', name: 'Hetty', kind: 'sitter', range: 400,
        stops: [{ x: 1040, y: 470, look: 3.0, wait: 4.5 }, { x: 1040, y: 470, look: 2.0, wait: 3.5 }],
      },
    ],
  };

  const longHall = {
    id: 'long-hall', name: 'The Long Hall', challenge: 'Push the crate',
    hint: ['Osk never looks', 'away. Walk behind', 'the pushed crate.'],
    colours: { floor: '#d7e2f3', line: '#bccce4', wall: '#2c4470', wallTop: '#42608f', rug: '#f4f5f8', rugLine: '#c9cedb' },
    floor: 'slabs',
    start: { x: 76, y: 740 }, exit: { from: 90, to: 216 },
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
    ],
    objects: [
      { id: 'gramophone', kind: 'gramophone', x: 540, y: 356, wanted: true },
      { id: 'vase', kind: 'vase', x: 470, y: 250, wanted: true },
      { id: 'globe', kind: 'globe', x: 830, y: 742, wanted: true },
      { id: 'scullery-lamp', kind: 'lamp', x: 250, y: 700 },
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
    tools: [{ kind: 'sheet' }, { kind: 'forgery', left: 2 }],
    porters: [
      {
        id: 'osk', name: 'Osk', kind: 'sitter', range: 600,
        stops: [{ x: 915, y: 415, look: Math.PI, wait: 60 }],
      },
      {
        id: 'pim', name: 'Pim', kind: 'walker',
        stops: [
          { x: 800, y: 130, look: 0.3, wait: 1.8 }, { x: 200, y: 150, look: 0.4, wait: 1.6 },
          { x: 116, y: 410, look: 0, wait: 2 }, { x: 200, y: 150, look: 2.6, wait: 1.2 },
        ],
      },
      {
        id: 'ada', name: 'Ada', kind: 'counter',
        stops: [
          { x: 960, y: 660, look: 2.6, wait: 1.8 }, { x: 600, y: 670, look: 0.1, wait: 1.2 },
          { x: 270, y: 660, look: -0.7, wait: 1.5 }, { x: 600, y: 670, look: 0.1, wait: 1 },
        ],
      },
    ],
  };

  NM.jobList = [clockRoom, countingHouse, longHall];
})(globalThis.NM);
