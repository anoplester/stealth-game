// House 2, Fern House: hide in plain sight. The dust sheet, a vault with a Counter, and curtains.
// Every place is in pixels on a 1120 x 820 plan. houses.js hands in the parts and builds the house.
(function (NM) {
  NM.fernHouse = ({
    room, wallDown, wallAcross, patch, stop, tool, walker, sitter, counter, crate, wardrobe, screen, plant, curtain,
    clock, vase, globe, teapot, lamp, gramophone, chair, chest, rug, shelf, bench, boxes, desk, bars, flowers, fountain,
  }) => {
    const palmCourt = {
      id: 'palm-court', name: 'The Palm Court', challenge: 'Be the lamp',
      hint: ['No time to get', 'out? Stand in the', 'gap: Space.'],
      start: { x: 80, y: 90 }, exit: { from: 620, to: 746 },
      rooms: [
        room('Potting shed', 28, 28, 352, 272), room('Hall', 28, 320, 352, 472),
        room('Palm court', 400, 28, 692, 532), room('South gallery', 400, 580, 692, 212),
      ],
      walls: [
        wallAcross(310, 28, 380, [60, 180]),
        wallDown(390, 28, 792, [90, 210], [380, 500], [620, 740]),
        wallAcross(570, 400, 1092, [430, 550]),
      ],
      bright: [patch(880, 28, 130, 200, 60)],
      shade: [patch(28, 28, 352, 272), patch(400, 580, 300, 212), patch(620, 350, 160, 110)],
      covers: [
        screen(700, 330), wardrobe(310, 352), plant(345, 560), crate(210, 600), crate(760, 690), plant(900, 742),
      ],
      objects: [
        lamp(1030, 470, 'wanted'), vase(860, 620, 'wanted'), lamp(300, 100, 'spare'), vase(260, 240, 'spare'),
        chair(440, 90), globe(70, 560), clock(600, 750),
      ],
      decor: [
        rug(720, 420, 560, 180), rug(200, 480, 180, 220), rug(700, 690, 480, 110),
        flowers(560, 60, 130, 50), flowers(870, 60, 130, 50), fountain(1010, 130, 110, 110), flowers(1060, 300, 50, 150),
        shelf(200, 44, 160, 30), boxes(64, 240, 70, 70), bench(150, 770, 130, 34),
      ],
      tools: [tool('sheet')],
      porters: [
        sitter('Fern', { range: 560, stops: [stop(700, 76, 2.3, 3), stop(700, 76, 0.85, 3)] }),
        walker('Moss', { stops: [
          stop(1000, 690, -2.6, 2.5), stop(480, 690, 2.9, 1.5), stop(130, 680, -1.2, 2), stop(230, 440, -2.2, 1.5),
          stop(130, 680, 0.3, 1),
        ] }),
      ],
    };

    const countingHouse = {
      id: 'counting-house', name: 'The Counting House', challenge: 'Hide in the vault',
      hint: ['Follow Quill into', 'the vault. Hide', 'under the sheet.'],
      start: { x: 60, y: 744 }, exit: { from: 630, to: 756 },
      rooms: [
        room('Long gallery', 28, 28, 272, 764), room('Office', 320, 28, 280, 372),
        room('Vault', 620, 28, 472, 372), room('Ledger hall', 320, 420, 772, 372),
      ],
      walls: [
        wallDown(310, 28, 792, [110, 230], [560, 680]),
        wallAcross(410, 320, 1092, [360, 480]),
        wallDown(610, 28, 400, [150, 266, 'vault']),
      ],
      bright: [patch(28, 230, 150, 110, 50), patch(760, 120, 170, 190, 40), patch(900, 560, 192, 80, -50)],
      shade: [patch(28, 560, 272, 232), patch(320, 420, 250, 150), patch(620, 28, 110, 110)],
      covers: [
        wardrobe(530, 62), crate(600, 590), crate(120, 560), plant(170, 716), plant(260, 340), plant(500, 620), screen(850, 620),
      ],
      objects: [
        chest(980, 130, 'wanted'), lamp(610, 720, 'wanted'), teapot(740, 486, 'wanted'),
        vase(1000, 320), clock(760, 346), chair(84, 130), globe(440, 740),
      ],
      decor: [
        rug(860, 214, 300, 220), rug(164, 300, 110, 420), rug(720, 600, 400, 150), desk(366, 320, 66, 84),
        shelf(400, 44, 110, 30), bars(860, 42, 200, 26), boxes(364, 748, 70, 70),
        flowers(570, 434, 130, 30), flowers(1066, 560, 44, 100),
      ],
      tools: [tool('sheet'), tool('forgery', 3)],
      porters: [
        counter('Quill', { stops: [
          stop(530, 208, 0, 0.2), stop(625, 208, -1.1, 0.6), stop(625, 208, 1.1, 0.6), stop(850, 214, 0.1, 1.2),
          stop(850, 214, 2.2, 0.7), stop(850, 214, 3.9, 0.7), stop(420, 208, 3.14, 1), stop(420, 570, 0.3, 3.5),
        ] }),
        walker('Dobbs', { stops: [
          stop(164, 90, 1.5, 3), stop(170, 500, 0, 2.5), stop(164, 330, 1.4, 2),
        ] }),
        sitter('Hetty', { range: 390, stops: [stop(1040, 462, 3, 4.5), stop(1040, 462, 2.2, 4.5)] }),
      ],
    };

    const ballroom = {
      id: 'ballroom', name: 'The Ballroom', challenge: 'Curtain to curtain',
      hint: ['Stand still in a', 'curtain and they', 'walk right past.'],
      start: { x: 96, y: 752 }, exit: { from: 610, to: 736 },
      rooms: [
        room('Cloakroom', 28, 28, 232, 764), room('Ballroom', 280, 28, 812, 440),
        room('Supper room', 280, 488, 400, 304), room('Garden hall', 700, 488, 392, 304),
      ],
      walls: [
        wallDown(270, 28, 792, [90, 210], [590, 710]),
        wallAcross(478, 280, 1092, [330, 450], [930, 1060]),
        wallDown(690, 488, 792, [590, 710]),
      ],
      bright: [patch(480, 28, 110, 220, 60), patch(780, 28, 70, 200, 40)],
      shade: [patch(28, 400, 232, 392), patch(700, 660, 240, 132)],
      covers: [
        curtain(430, 66), curtain(690, 66), curtain(930, 66), curtain(820, 436), curtain(570, 436), curtain(350, 758),
        curtain(96, 752), crate(150, 330), plant(740, 540), crate(860, 700),
      ],
      objects: [
        gramophone(1040, 110, 'wanted'), globe(690, 250, 'wanted'), teapot(500, 640, 'wanted'),
        gramophone(80, 80, 'spare'), globe(180, 80, 'spare'), teapot(76, 520, 'spare'), vase(320, 540), chair(1050, 540),
      ],
      decor: [
        rug(690, 250, 560, 230), rug(144, 600, 130, 260), rug(490, 640, 240, 170), rug(900, 640, 220, 130),
        fountain(850, 240, 90, 90), flowers(560, 56, 90, 44), flowers(1066, 280, 44, 130),
        bench(600, 770, 110, 36), boxes(64, 260, 70, 70),
      ],
      porters: [
        walker('Rowan', { stops: [
          stop(1000, 330, -0.6, 2.5), stop(1000, 330, 2.8, 1), stop(370, 330, -2.4, 2.5), stop(370, 330, -0.3, 1),
        ] }),
        walker('Ash', { stops: [
          stop(390, 620, 0.2, 3), stop(390, 200, 0.1, 1.5), stop(990, 200, 0.6, 1.5), stop(990, 640, 2.8, 3),
        ] }),
        walker('Ivy', { stops: [stop(170, 170, 1.2, 4), stop(150, 600, -1.2, 3)] }),
      ],
    };

    return {
      name: 'Fern House',
      colours: { floor: '#d8f0cb', line: '#b4dba2', wall: '#1f5a3c', wallTop: '#2f7a52', rug: '#f4f8e8', rugLine: '#b9d3a0' },
      floor: 'tiles',
      jobs: [palmCourt, countingHouse, ballroom],
    };
  };
})(globalThis.NM ??= {});
