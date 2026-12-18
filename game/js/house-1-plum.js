// House 1, Plum House: put back a match. Walkers, a sitter and a crate to push. No tools yet.
// Every place is in pixels on a 1120 x 820 plan. houses.js hands in the parts and builds the house.
(function (NM) {
  NM.plumHouse = ({
    room, wallDown, wallAcross, patch, stop, walker, sitter, crate, wardrobe, screen, plant,
    clock, vase, globe, teapot, lamp, gramophone, chair, rug, sofa, shelf, table, bench, boxes,
  }) => {
    const frontParlour = {
      id: 'front-parlour', name: 'The Front Parlour', challenge: 'Put back a match',
      hint: ['Take a spare.', 'Swap it when', 'nobody looks.'],
      start: { x: 70, y: 735 }, exit: { from: 640, to: 766 },
      rooms: [
        room('Porch', 28, 28, 292, 764), room('Parlour', 340, 28, 752, 372), room('Dining room', 340, 420, 752, 372),
      ],
      walls: [
        wallDown(330, 28, 792, [130, 250], [560, 690]),
        wallAcross(410, 340, 1092, [450, 580], [900, 1030]),
      ],
      bright: [patch(780, 28, 120, 130, 40)],
      shade: [patch(28, 28, 292, 764), patch(340, 660, 420, 132)],
      covers: [
        crate(660, 250), crate(620, 600), plant(390, 350), plant(840, 740),
      ],
      objects: [
        vase(540, 290, 'wanted'), teapot(720, 660, 'wanted'), vase(110, 470, 'spare'), teapot(230, 470, 'spare'),
        clock(560, 80), lamp(1040, 350), chair(1040, 480),
      ],
      decor: [
        rug(640, 220, 420, 200), rug(720, 600, 440, 190), rug(174, 600, 170, 250), sofa(74, 170, 66, 150),
        shelf(220, 44, 150, 30), shelf(680, 44, 150, 30), table(420, 746, 110, 64), bench(600, 770, 110, 36),
      ],
      porters: [
        walker('Bea', { stops: [
          stop(980, 150, 0.3, 6), stop(980, 150, 2.8, 2.5), stop(470, 150, 0.5, 2.5),
        ] }),
        walker('Gus', { stops: [
          stop(960, 560, 0.1, 6), stop(960, 560, 2.8, 2), stop(480, 490, -1.3, 6), stop(480, 490, 0.4, 2),
        ] }),
      ],
    };

    const clockRoom = {
      id: 'clock-room', name: 'The Clock Room', challenge: 'Swap the clock',
      hint: ['Mabel guards', 'her clock. Use', 'the spares.'],
      start: { x: 250, y: 700 }, exit: { from: 650, to: 776 },
      rooms: [
        room('Music room', 28, 28, 292, 382), room('Store room', 28, 430, 292, 362), room('Clock room', 340, 28, 450, 764),
        room('Front hall', 810, 28, 282, 764),
      ],
      walls: [
        wallDown(330, 28, 792, [110, 230], [590, 710]),
        wallDown(800, 28, 792, [110, 230], [596, 710]),
        wallAcross(420, 28, 320, [60, 180]),
      ],
      bright: [patch(470, 28, 120, 190, 60), patch(930, 190, 162, 120, -60)],
      shade: [patch(28, 430, 292, 362), patch(640, 474, 150, 318)],
      covers: [
        wardrobe(240, 62), screen(432, 486), crate(686, 430), crate(866, 470), plant(1050, 440),
      ],
      objects: [
        clock(560, 330, 'wanted'), globe(80, 250, 'wanted'), vase(1046, 330, 'wanted'), clock(250, 486, 'spare'),
        globe(244, 608, 'spare'), vase(180, 704, 'spare'), gramophone(426, 376), lamp(660, 236),
      ],
      decor: [
        rug(560, 360, 310, 330), rug(170, 250, 190, 200), rug(950, 250, 130, 330), sofa(72, 116, 66, 130),
        shelf(640, 44, 160, 30), boxes(72, 560, 76, 76), shelf(180, 777, 150, 28), table(730, 740, 96, 64),
        shelf(1000, 44, 140, 30), bench(860, 758, 84, 40),
      ],
      porters: [
        walker('Grubb', { stops: [
          stop(180, 330, -0.9, 1.4), stop(180, 170, 2.4, 1.4), stop(400, 170, 0.72, 2.6),
        ] }),
        sitter('Mabel', { keepsExit: true, range: 450, stops: [
          stop(470, 722, -1.34, 6.5), stop(470, 722, -0.16, 5.5),
        ] }),
        walker('Tilda', { stops: [
          stop(950, 110, 1.5, 1.8), stop(950, 400, -0.6, 1.6), stop(950, 600, 0.9, 1.6),
        ] }),
      ],
    };

    const longHall = {
      id: 'long-hall', name: 'The Long Hall', challenge: 'Push the crate',
      hint: ['Osk never looks', 'away. Walk behind', 'the pushed crate.'],
      start: { x: 64, y: 740 }, exit: { from: 90, to: 216 },
      rooms: [
        room('Linen room', 28, 28, 512, 272), room('Sale room', 560, 28, 532, 272), room('Long hall', 28, 320, 1064, 190),
        room('Scullery', 28, 530, 512, 262), room('Pantry', 560, 530, 532, 262),
      ],
      walls: [
        wallAcross(310, 28, 1092, [56, 176], [975, 1085]),
        wallAcross(520, 28, 1092, [56, 176], [975, 1085]),
        wallDown(550, 28, 300, [100, 220]),
        wallDown(550, 530, 792, [610, 730]),
      ],
      bright: [patch(400, 320, 90, 190, 50), patch(600, 320, 90, 190, 50), patch(700, 28, 130, 150, 50)],
      shade: [patch(28, 530, 512, 110), patch(840, 28, 120, 272), patch(560, 690, 300, 102)],
      covers: [
        crate(250, 425), wardrobe(470, 563), screen(330, 226), crate(690, 236), plant(620, 74), plant(900, 590),
        crate(700, 640), screen(180, 728),
      ],
      objects: [
        gramophone(540, 356, 'wanted'), vase(470, 250, 'wanted'), globe(830, 742, 'wanted'), vase(330, 610, 'spare'),
        globe(80, 590, 'spare'), lamp(320, 730), chair(80, 80), clock(920, 80), teapot(1046, 740),
      ],
      decor: [
        rug(560, 415, 700, 110), rug(230, 130, 280, 130), rug(780, 160, 300, 90), shelf(260, 44, 170, 30),
        boxes(480, 70, 74, 74), table(440, 744, 110, 62), shelf(660, 777, 150, 28), boxes(596, 566, 66, 66),
        bench(780, 44, 110, 30),
      ],
      porters: [
        sitter('Osk', { range: 600, stops: [
          stop(915, 415, Math.PI, 60),
        ] }),
        walker('Pim', { stops: [
          stop(800, 130, 0.3, 4), stop(800, 130, 2.4, 2), stop(200, 150, 0.4, 2), stop(200, 150, 2.9, 4),
        ] }),
        walker('Ada', { stops: [
          stop(960, 660, 2.6, 2), stop(960, 660, 0.2, 5), stop(270, 660, -0.7, 1.5), stop(600, 670, 0.1, 1),
        ] }),
      ],
    };

    return {
      name: 'Plum House',
      colours: { floor: '#f7e9cc', line: '#ead6ae', wall: '#55356b', wallTop: '#6d4887', rug: '#fbf5e6', rugLine: '#d9cdb2' },
      floor: 'planks',
      jobs: [frontParlour, clockRoom, longHall],
    };
  };
})(globalThis.NM ??= {});
