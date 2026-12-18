// House 4, Marigold House: memories move. A Pair who share one, a Polisher who spoils it, and the last sale.
// Every place is in pixels on a 1120 x 820 plan. houses.js hands in the parts and builds the house.
(function (NM) {
  NM.marigoldHouse = ({
    room, wallDown, wallAcross, patch, stop, tool, walker, sitter, dozer, pair, polisher,
    crate, wardrobe, screen, plant, piano, curtain,
    clock, vase, globe, teapot, lamp, gramophone, chair, chest, rug, sofa, shelf, table, bench, boxes, bars, harp, statue,
  }) => {
    const twins = {
      id: 'twins', name: 'The Twins', challenge: 'Never follow',
      hint: ['One looks ahead,', 'one looks back.', 'Shut a door: Space'],
      start: { x: 96, y: 752 }, exit: { from: 640, to: 766 },
      rooms: [
        room('Stair hall', 28, 28, 332, 764), room('Long gallery', 380, 28, 712, 272),
        room('Portrait room', 380, 320, 360, 472), room('Cabinet', 760, 320, 332, 472),
      ],
      walls: [
        wallDown(370, 28, 792, [110, 230], [560, 680]),
        wallAcross(310, 380, 1092, [480, 600], [900, 1030]),
        wallDown(750, 320, 792, [440, 560]),
      ],
      bright: [patch(620, 28, 120, 180, 50), patch(120, 28, 110, 160, 40)],
      shade: [patch(28, 420, 332, 372), patch(760, 560, 332, 232)],
      covers: [
        curtain(96, 752), curtain(430, 66), curtain(820, 66), wardrobe(660, 352), crate(470, 470), screen(900, 620),
        plant(1050, 360),
      ],
      objects: [
        lamp(1040, 90, 'wanted'), vase(680, 560, 'wanted'), chest(1040, 480, 'wanted'),
        lamp(70, 560, 'spare'), vase(150, 560, 'spare'), globe(70, 240), chair(430, 750),
      ],
      decor: [
        rug(720, 165, 480, 130), rug(194, 400, 170, 420), rug(560, 620, 240, 200), statue(560, 60, 56, 56), statue(700, 60, 56, 56),
        statue(60, 70, 56, 56), shelf(660, 777, 130, 28), harp(960, 60, 70, 60), table(830, 758, 110, 60),
      ],
      tools: [tool('wedge', 3)],
      porters: [
        pair('Bib', { stops: [
          stop(1000, 170, 3, 2), stop(480, 170, 3.1, 2), stop(190, 170, 1.6, 1.5), stop(190, 620, 0.1, 1.5), stop(480, 620, 0, 1.5),
          stop(540, 400, -1.5, 1),
        ] }),
        pair('Tam', { follows: 'bib' }),
        sitter('Otto', { range: 420, stops: [stop(800, 360, 0.4, 3), stop(800, 360, 1.7, 6.5)] }),
      ],
    };

    const springClean = {
      id: 'spring-clean', name: 'The Spring Clean', challenge: 'Let Dab move it',
      hint: ['Dab carries the', 'globe elsewhere.', 'Take it there.'],
      start: { x: 96, y: 752 }, exit: { from: 610, to: 736 },
      rooms: [
        room('Linen store', 28, 28, 300, 352), room('Treasury', 348, 28, 392, 352), room('Drying room', 760, 28, 332, 352),
        room('Washing hall', 28, 400, 712, 392), room('Porch', 760, 400, 332, 392),
      ],
      walls: [
        wallAcross(390, 28, 1092, [120, 240], [480, 610], [900, 1020]),
        wallDown(338, 28, 380, [70, 190]),
        wallDown(750, 28, 792, [150, 270], [600, 720]),
      ],
      bright: [patch(820, 28, 130, 190, 40), patch(300, 400, 120, 170, 60)],
      shade: [patch(28, 600, 320, 192), patch(28, 28, 300, 352), patch(900, 560, 192, 232)],
      covers: [
        curtain(96, 752), curtain(850, 358), curtain(1010, 66), crate(330, 560), screen(570, 690), wardrobe(90, 62), crate(880, 560), plant(700, 440),
      ],
      objects: [
        globe(540, 230, 'wanted'), teapot(260, 280, 'wanted'), vase(640, 560, 'wanted'),
        teapot(70, 540, 'spare'), vase(230, 750, 'spare'), clock(420, 70), chest(690, 330), lamp(1050, 460),
      ],
      decor: [
        rug(540, 210, 250, 220), rug(930, 200, 200, 190), rug(380, 620, 300, 170), bars(610, 42, 160, 26), harp(800, 80, 60, 70),
        statue(1056, 250, 56, 56), shelf(440, 777, 150, 28), boxes(70, 440, 70, 60), bench(820, 770, 100, 36),
      ],
      tools: [tool('sheet'), tool('bird', 1)],
      porters: [
        sitter('Mina', { stops: [stop(540, 76, 1.57, 60)] }),
        polisher('Dab', { stops: [
          stop(400, 470, -0.4, 3), stop(540, 310, -1.5, 1.5, { lifts: 'globe' }),
          stop(930, 220, 0, 1.5, { puts: { x: 1000, y: 220 } }), stop(930, 470, 1.8, 3), stop(440, 620, 3, 3),
        ] }),
        walker('Posy', { stops: [stop(180, 200, 0.6, 3), stop(180, 480, 0.6, 2.5), stop(180, 480, 2.4, 1)] }),
      ],
    };

    const lastSale = {
      id: 'last-sale', name: 'The Last Sale', challenge: 'All you know',
      hint: ['Sleeper, twins,', 'keeper. No spare', 'chest: forge it.'],
      start: { x: 96, y: 752 }, exit: { from: 640, to: 766 },
      rooms: [
        room('Coat room', 28, 28, 302, 412), room('Sale floor', 350, 28, 420, 412), room('Strong room', 790, 28, 302, 412),
        room('Store', 28, 460, 302, 332), room('Grand hall', 350, 460, 742, 332),
      ],
      walls: [
        wallDown(340, 28, 792, [130, 250], [590, 710]),
        wallAcross(450, 28, 1092, [110, 230], [520, 650], [940, 1060]),
        wallDown(780, 28, 440, [150, 270]),
      ],
      bright: [patch(420, 28, 110, 170, 50), patch(560, 460, 110, 160, 60), patch(940, 28, 90, 160, -30)],
      shade: [patch(28, 460, 302, 332), patch(350, 640, 260, 152), patch(28, 28, 302, 130)],
      covers: [
        curtain(96, 752), wardrobe(130, 62), curtain(640, 66), crate(690, 560), piano(560, 330), crate(930, 340), screen(450, 680), plant(300, 500),
        crate(860, 600),
      ],
      objects: [
        chest(1030, 110, 'wanted'), clock(900, 500, 'wanted'), globe(470, 420, 'wanted'),
        clock(70, 560, 'spare'), globe(70, 300, 'spare'), vase(850, 400), lamp(280, 340), teapot(620, 750), chair(830, 310),
      ],
      decor: [
        rug(560, 220, 360, 240), rug(940, 230, 180, 240), rug(720, 640, 560, 160), bars(930, 42, 220, 26),
        statue(390, 70, 56, 56), statue(720, 400, 56, 56), harp(1050, 500, 64, 60), shelf(220, 777, 150, 28), sofa(60, 190, 56, 110),
      ],
      tools: [tool('sheet'), tool('bird', 2), tool('forgery', 2)],
      porters: [
        pair('Pip', { stops: [
          stop(690, 210, 0, 0.5), stop(930, 210, 0.2, 2), stop(930, 210, -2.6, 1), stop(690, 210, 3, 0.5), stop(430, 210, 2.9, 1),
          stop(180, 230, 1.4, 2.5),
        ] }),
        pair('Jot', { follows: 'pip' }),
        sitter('Tarrow', { keepsExit: true, range: 430, stops: [stop(760, 736, -1.1, 4.5), stop(760, 736, -2.6, 4.5)] }),
        dozer('Drowse', { stops: [stop(420, 530, 0.4, 60)] }),
      ],
    };

    return {
      name: 'Marigold House',
      colours: { floor: '#ece4ff', line: '#d3c5f4', wall: '#8a4b00', wallTop: '#d38a12', rug: '#fff8dc', rugLine: '#e2c98a' },
      floor: 'checks',
      jobs: [twins, springClean, lastSale],
    };
  };
})(globalThis.NM ??= {});
