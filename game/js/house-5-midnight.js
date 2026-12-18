// House 5, Midnight House: porters carry lanterns, and remember only what the light has touched.
// Every place is in pixels on a 1120 x 820 plan. houses.js hands in the parts and builds the house.
(globalThis.NM ??= {}).midnightHouse = ({
  room, wallDown, wallAcross, patch, stop, tool, walker, sitter, counter, dozer,
  crate, wardrobe, screen, plant, curtain,
  clock, vase, globe, teapot, lamp, gramophone, chair, chest, rug, shelf, table, bench, boxes, bed, telescope, bath,
}) => {
  const lightsOut = {
    id: 'lights-out', name: 'Lights Out', challenge: 'Beat the lantern',
    hint: ['Not lit yet?', 'Then nobody will', 'miss it. Hurry!'],
    start: { x: 110, y: 740 }, exit: { from: 610, to: 736 },
    rooms: [
      room('Nursery', 28, 28, 352, 352), room('Moon hall', 400, 28, 692, 352),
      room('Back stairs', 28, 400, 512, 392), room('Night porch', 560, 400, 532, 392),
    ],
    walls: [
      wallAcross(390, 28, 1092, [60, 180], [420, 530], [900, 1020]),
      wallDown(390, 28, 380, [210, 330]),
      wallDown(550, 400, 792, [540, 660]),
    ],
    bright: [patch(540, 28, 120, 200, 60), patch(880, 28, 110, 170, -40), patch(180, 28, 100, 150, 30)],
    shade: [patch(28, 560, 300, 232), patch(560, 680, 300, 112)],
    covers: [
      curtain(96, 752), wardrobe(260, 432), crate(700, 260), screen(740, 560), crate(460, 600), plant(1050, 430), plant(440, 64),
    ],
    objects: [
      gramophone(90, 90, 'wanted'), globe(620, 740, 'wanted'), vase(930, 110, 'wanted'), vase(64, 540, 'spare'),
      clock(580, 340), lamp(340, 90), chair(1040, 340), teapot(900, 744),
    ],
    decor: [
      rug(700, 190, 380, 190), rug(250, 620, 280, 190), rug(860, 640, 260, 170), bed(72, 250, 80, 124), shelf(740, 44, 150, 30),
      telescope(1040, 90, 70, 70), table(200, 766, 100, 48), boxes(510, 440, 50, 50), bench(1000, 776, 110, 30),
    ],
    porters: [
      walker('Wick', { stops: [
        stop(660, 120, 0, 9), stop(480, 270, 2.9, 1.5), stop(250, 270, -2.3, 3), stop(250, 270, -0.9, 1.5), stop(800, 310, -0.7, 3),
      ] }),
      walker('Taper', { stops: [
        stop(960, 470, -2.9, 8), stop(960, 470, 1.6, 7), stop(980, 680, -1.2, 5), stop(800, 640, 2.6, 3),
      ] }),
    ],
  };

  const moonGallery = {
    id: 'moon-gallery', name: 'The Moon Gallery', challenge: 'Shut the light out',
    hint: ['Wedge the door', 'before Flint lights', 'the chest: Space'],
    start: { x: 96, y: 740 }, exit: { from: 84, to: 210 },
    rooms: [
      room('Attic stairs', 28, 28, 252, 764), room('Moon gallery', 300, 28, 500, 402),
      room('Glass passage', 300, 450, 500, 342), room('Map room', 820, 28, 272, 764),
    ],
    walls: [
      wallDown(290, 28, 792, [120, 240], [620, 740]),
      wallAcross(440, 290, 810, [490, 610]),
      wallDown(810, 28, 792, [290, 410], [600, 720]),
    ],
    bright: [patch(380, 28, 100, 220, 40), patch(560, 28, 100, 220, 40), patch(880, 28, 90, 150, 30)],
    shade: [patch(28, 400, 252, 392), patch(300, 640, 220, 152), patch(940, 420, 152, 240)],
    covers: [
      curtain(96, 752), wardrobe(96, 62), screen(420, 330), crate(700, 330), crate(680, 600), plant(340, 70), curtain(730, 758),
      crate(900, 500), plant(1060, 590), curtain(890, 66), curtain(896, 758),
    ],
    objects: [
      chest(700, 110, 'wanted'), globe(370, 560, 'wanted'), lamp(1040, 740, 'wanted'), globe(80, 520, 'spare'), lamp(230, 330, 'spare'),
      vase(520, 90), clock(860, 250), teapot(560, 740),
    ],
    decor: [
      rug(560, 250, 250, 150), rug(150, 400, 130, 240), rug(540, 640, 320, 130), rug(960, 320, 150, 200), telescope(610, 70, 70, 70),
      shelf(400, 777, 140, 28), boxes(56, 620, 50, 60), bath(60, 240, 60, 110),
    ],
    tools: [tool('wedge', 3)],
    porters: [
      walker('Flint', { stops: [
        stop(550, 560, 0.5, 9), stop(550, 560, 2.5, 5), stop(540, 390, -0.9, 3), stop(390, 190, 0.2, 1.5), stop(160, 180, 1.5, 3),
        stop(160, 660, -0.4, 1.5),
      ] }),
      walker('Cinder', { stops: [
        stop(960, 190, 0.6, 4), stop(960, 190, 2.4, 2), stop(920, 640, 0.6, 4), stop(920, 640, -1.2, 2.5),
      ] }),
      sitter('Tallow', { range: 400, stops: [stop(1040, 470, -2.2, 5), stop(1040, 470, 2.3, 6)] }),
    ],
  };

  const midnightCount = {
    id: 'midnight-count', name: 'The Midnight Count', challenge: 'Let Snuff sleep',
    hint: ['A sleeper has no', 'light. Take the', 'chest softly.'],
    start: { x: 96, y: 740 }, exit: { from: 610, to: 736 },
    rooms: [
      room('Night nursery', 28, 28, 442, 232), room('Long attic', 490, 28, 602, 232), room('Library', 28, 280, 362, 512),
      room('Lantern hall', 410, 280, 682, 250), room('Back door', 410, 550, 682, 242),
    ],
    walls: [
      wallAcross(270, 28, 1092, [60, 180], [560, 680], [950, 1070]),
      wallDown(480, 28, 260, [120, 230]),
      wallDown(400, 280, 792, [350, 470], [600, 720]),
      wallAcross(540, 410, 1092, [450, 570], [880, 1000]),
    ],
    bright: [patch(560, 28, 110, 200, 40), patch(860, 28, 110, 200, 40), patch(60, 28, 80, 130, 20)],
    shade: [patch(28, 560, 362, 232), patch(230, 28, 240, 232), patch(410, 690, 260, 102), patch(700, 280, 160, 250)],
    covers: [
      curtain(96, 752), curtain(790, 66), wardrobe(320, 312), crate(220, 480), crate(660, 350), screen(860, 420), crate(640, 722),
      plant(1050, 320), curtain(490, 758), curtain(800, 758),
    ],
    objects: [
      chest(400, 80, 'wanted'), gramophone(1040, 80, 'wanted'), lamp(780, 320, 'wanted'), clock(700, 590, 'wanted'),
      lamp(70, 225, 'spare'), vase(530, 80), globe(340, 560), teapot(1040, 490), chair(70, 560),
    ],
    decor: [
      rug(800, 170, 400, 130), rug(200, 620, 220, 200), rug(720, 440, 420, 120), rug(820, 670, 340, 130), bed(190, 110, 88, 120),
      shelf(216, 296, 70, 28), telescope(695, 64, 56, 56), boxes(1060, 570, 50, 40), bench(230, 777, 110, 28),
    ],
    tools: [tool('forgery', 2), tool('bird', 1), tool('shoes', 1)],
    porters: [
      counter('Tally', { stops: [
        stop(560, 460, -0.3, 8), stop(960, 460, 2.6, 8), stop(1010, 180, 3, 1.5), stop(900, 180, -0.7, 2), stop(620, 180, -0.3, 1.5),
      ] }),
      walker('Ember', { stops: [
        stop(520, 640, 0.1, 8), stop(300, 420, 2.4, 3), stop(170, 560, 0.9, 3), stop(300, 660, -0.1, 2),
      ] }),
      dozer('Snuff', { stops: [stop(320, 170, -0.6, 60)] }),
      sitter('Vesper', { keepsExit: true, range: 420, stops: [stop(862, 604, 3, 5.5), stop(862, 604, 1.9, 4.5)] }),
    ],
  };

  return {
    name: 'Midnight House',
    night: true,
    colours: {
      floor: '#424da0', line: '#515db2', litFloor: '#ffedb8', litLine: '#f5d88a', wall: '#070a20', wallTop: '#6f79d8', board: '#252c74', rug: '#6a5fb8', rugLine: '#8f86dd',
      litRug: { rug: '#fff8e4', rugLine: '#e6c886' },
    },
    floor: 'diamonds',
    jobs: [lightsOut, moonGallery, midnightCount],
  };
};
