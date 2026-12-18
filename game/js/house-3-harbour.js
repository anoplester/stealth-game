// House 3, Harbour House: mind the noise. Sleepers to creep past, birds to wind up, pianos not to bump.
// Every place is in pixels on a 1120 x 820 plan. houses.js hands in the parts and builds the house.
(function (NM) {
  NM.harbourHouse = ({
    room, wallDown, wallAcross, patch, stop, tool, walker, dozer, crate, wardrobe, screen, plant, piano, curtain,
    clock, vase, globe, teapot, lamp, gramophone, chair, chest, rug, shelf, table, bench, boxes, barrels, rope, boat, bunk,
  }) => {
    const nightShift = {
      id: 'night-shift', name: 'The Night Shift', challenge: 'Let them sleep',
      hint: ['Hold Shift to', 'creep inside the', 'dotted rings.'],
      start: { x: 70, y: 90 }, exit: { from: 610, to: 736 },
      rooms: [
        room('Boat hall', 28, 28, 1064, 220), room('Bunk room', 28, 268, 532, 524),
        room('Net store', 580, 268, 512, 232), room('Landing', 580, 520, 512, 272),
      ],
      walls: [
        wallAcross(258, 28, 1092, [60, 180], [800, 920]),
        wallDown(570, 268, 792, [330, 450], [620, 740]),
        wallAcross(510, 580, 1092, [880, 1010]),
      ],
      bright: [patch(430, 28, 120, 220, 50), patch(960, 268, 100, 150, -40)],
      shade: [patch(28, 268, 532, 524), patch(580, 660, 240, 132)],
      covers: [
        crate(400, 90), wardrobe(650, 300), plant(1050, 70), crate(800, 736), curtain(330, 300),
        plant(620, 560),
      ],
      objects: [
        clock(400, 470, 'wanted'), teapot(330, 620, 'wanted'), globe(1040, 320, 'wanted'),
        globe(160, 70, 'spare'), teapot(250, 70, 'spare'), lamp(900, 70), vase(1050, 560), chair(500, 740),
      ],
      decor: [
        boat(820, 90, 190, 74), rope(560, 64, 60, 60), barrels(680, 476, 120, 44), rug(290, 540, 330, 210),
        bunk(76, 420, 84, 130), bunk(76, 722, 84, 130), shelf(400, 777, 130, 28), bench(700, 770, 120, 36),
        boxes(540, 300, 34, 60),
      ],
      porters: [
        dozer('Nod', { stops: [stop(280, 420, 0.3, 60)] }),
        dozer('Bess', { stops: [stop(200, 650, -0.3, 60)] }),
        walker('Gale', { stops: [
          stop(980, 190, 2.9, 2), stop(640, 190, 3, 2), stop(640, 190, 0.1, 1), stop(860, 390, 2.7, 2), stop(860, 390, -0.4, 1.5),
        ] }),
        walker('Skip', { stops: [stop(970, 570, 2.8, 2.5), stop(680, 690, 2.9, 2), stop(680, 690, -0.2, 1)] }),
      ],
    };

    const signalRoom = {
      id: 'signal-room', name: 'The Signal Room', challenge: 'Send a bird',
      hint: ['Bosun never looks', 'away. Unless a', 'bird sings.'],
      start: { x: 80, y: 740 }, exit: { from: 640, to: 766 },
      rooms: [
        room('Rope store', 28, 28, 272, 764), room('Upper deck', 320, 28, 360, 332),
        room('Signal room', 700, 28, 392, 332), room('Chart hall', 320, 380, 772, 412),
      ],
      walls: [
        wallDown(310, 28, 792, [130, 250], [600, 720]),
        wallDown(690, 28, 360, [130, 250]),
        wallAcross(370, 320, 1092, [400, 520], [900, 1030]),
      ],
      bright: [patch(760, 28, 110, 170, 50), patch(690, 380, 90, 170, 50)],
      shade: [patch(28, 400, 272, 392), patch(320, 28, 150, 332), patch(720, 640, 220, 152)],
      covers: [
        wardrobe(400, 62), crate(590, 310), screen(660, 620), crate(440, 680), crate(225, 700), plant(850, 440), curtain(1010, 66), curtain(610, 418), curtain(226, 66), crate(150, 420),
      ],
      objects: [
        gramophone(1040, 300, 'wanted'), vase(780, 560, 'wanted'), teapot(380, 310, 'wanted'),
        gramophone(80, 90, 'spare'), vase(60, 330, 'spare'), teapot(240, 520, 'spare'), clock(360, 440), lamp(1050, 440),
      ],
      decor: [
        rug(880, 200, 240, 190), rug(700, 560, 420, 170), rug(160, 260, 150, 190), boat(560, 768, 190, 44),
        barrels(64, 570, 60, 180), table(1060, 180, 56, 100),
        bench(1060, 560, 40, 100),
      ],
      tools: [tool('bird', 3)],
      porters: [
        walker('Bosun', { stops: [stop(750, 80, 0.66, 60)] }),
        walker('Tug', { stops: [
          stop(1000, 660, 3, 2.5), stop(560, 700, 3, 2), stop(560, 700, -0.4, 1.5),
        ] }),
        walker('Merle', { stops: [stop(170, 150, 1.4, 3), stop(480, 220, 0.1, 4), stop(480, 220, 1.5, 3)] }),
      ],
    };

    const musicRoom = {
      id: 'music-room', name: 'The Music Room', challenge: 'Not one note',
      hint: ['Pianos are loud.', 'Felt shoes let', 'you run silent.'],
      start: { x: 96, y: 752 }, exit: { from: 70, to: 196 },
      rooms: [
        room('Foyer', 28, 28, 252, 764), room('Music room', 300, 28, 520, 532),
        room('Back stairs', 300, 580, 520, 212), room('Quay office', 840, 28, 252, 764),
      ],
      walls: [
        wallDown(290, 28, 792, [330, 450], [630, 750]),
        wallAcross(570, 300, 820, [500, 620]),
        wallDown(830, 28, 792, [330, 450], [630, 750]),
      ],
      bright: [patch(880, 250, 130, 150, 40), patch(60, 28, 110, 190, 40)],
      shade: [patch(28, 560, 252, 232), patch(300, 28, 520, 120), patch(300, 580, 240, 212)],
      covers: [
        piano(430, 270), piano(690, 270), piano(560, 450), wardrobe(960, 480), crate(110, 420), curtain(96, 752), curtain(400, 758),
        crate(940, 620), plant(700, 640),
      ],
      objects: [
        gramophone(560, 250, 'wanted'), chest(560, 100, 'wanted'), lamp(1040, 300, 'wanted'),
        lamp(230, 90, 'spare'), globe(70, 250), vase(770, 750), clock(900, 740),
      ],
      decor: [
        rug(560, 300, 420, 400), rug(160, 300, 140, 260), rug(960, 220, 150, 240), rope(70, 600, 50, 50),
        boat(590, 770, 180, 40), barrels(1060, 560, 50, 150), table(1030, 752, 100, 56),
      ],
      tools: [tool('shoes', 2)],
      porters: [
        dozer('Drum', { stops: [stop(440, 100, 0.4, 60)] }),
        dozer('Viola', { stops: [stop(680, 100, 2.7, 60)] }),
        walker('Reed', { stops: [
          stop(160, 390, 0, 3), stop(770, 390, 0.1, 1), stop(960, 390, -1.4, 3), stop(960, 390, 3, 1), stop(360, 390, 3, 1),
        ] }),
        walker('Fife', { stops: [stop(930, 690, 3, 2), stop(350, 690, 3, 2), stop(350, 690, 0, 1)] }),
      ],
    };

    return {
      name: 'Harbour House',
      colours: { floor: '#cfeaf8', line: '#a3cfe6', wall: '#173a63', wallTop: '#24558c', rug: '#f3f8fb', rugLine: '#a9c7de' },
      floor: 'slabs',
      jobs: [nightShift, signalRoom, musicRoom],
    };
  };
})(globalThis.NM ??= {});
