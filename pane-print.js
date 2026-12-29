// White-on-transparent wipe marks for the classroom window. Draw the Hangul
// as strokes as well, so the clue survives font substitution and mipmapping.
function drawPaneHint(c, ragSpot) {
  c.save();
  c.clearRect(0, 0, 256, 196);
  c.strokeStyle = c.fillStyle = '#fff';
  c.lineCap = c.lineJoin = 'round';
  function swipe(width, x, y, ...segments) {
    c.beginPath();
    c.moveTo(x, y);
    for (const p of segments) {
      if (p.length === 2) c.lineTo(...p);
      else c.quadraticCurveTo(...p);
    }
    // A soft wet edge, a thinner wiped centre and a highlight on heavy strokes.
    for (const [size, opacity] of [[width + 3, .12], [width, .74], [width * .55, .75]]) {
      c.lineWidth = size;
      c.globalAlpha = opacity;
      c.stroke();
    }
  }
  function run(x, y, length) {
    c.globalAlpha = .46;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 1.5, y + length * .6, x, y + length);
    c.stroke();
    c.beginPath();
    c.arc(x, y + length, length > 10 ? 1.7 : 1.1, 0, Math.PI * 2);
    c.fill();
  }

  // 흰 천
  swipe(5, 76, 10, [85, 9]);
  swipe(5, 64, 18, [80, 18, 97, 16]);
  swipe(5, 82, 24, [70, 23, 70, 31], [71, 39, 84, 36], [99, 30, 82, 24]);
  swipe(5, 61, 45, [83, 45, 99, 42]);
  swipe(6, 110, 9, [108, 26, 110, 46]);
  swipe(6, 74, 53, [75, 64], [92, 64, 113, 61]);
  swipe(5, 148, 10, [157, 9]);
  swipe(5.5, 136, 20, [150, 19, 169, 17]);
  swipe(6, 154, 20, [149, 34, 134, 43]);
  swipe(5.5, 150, 30, [159, 37, 168, 41]);
  swipe(5.5, 169, 29, [186, 27]);
  swipe(6, 187, 8, [186, 30, 188, 44]);
  swipe(6, 148, 50, [149, 62], [169, 62, 191, 60]);
  run(66, 46, 13);
  run(108, 62, 9);
  run(160, 62, 15);
  run(189, 60, 7);

  if (ragSpot === 'ragRack') {
    // Mop handle, wringer bar and splayed strands.
    swipe(6, 92, 82, [97, 107, 101, 137]);
    swipe(5, 80, 143, [101, 140, 123, 139]);
    for (let i = -3; i <= 3; ++i) {
      const x = 102 + i * 6;
      swipe(3.6, x, 143 - i, [x + i, 158, x + i * 4 + 1, 169 - i % 2 * 4],
        [x + i * 5, 176, x + i * 6 - 2, 174 - i]);
    }
    swipe(5, 154, 100, [151, 124, 154, 157]);
    swipe(5, 140, 141, [154, 159], [166, 139]);
    run(116, 174, 12);
    run(155, 158, 10);
  } else {
    // Stall door, exposed feet, hinges, latch and hand-numbered panel.
    swipe(4, 50, 181, [52, 84], [98, 85, 153, 81], [154, 181]);
    swipe(3.5, 61, 86, [60, 166], [100, 166, 145, 164], [144, 84]);
    swipe(4, 48, 104, [62, 103]);
    swipe(4, 48, 149, [61, 148]);
    swipe(5, 135, 134, [135, 137]);
    swipe(6, 89, 106, [74, 103, 74, 128], [74, 147, 86, 145],
      [98, 144, 96, 119], [95, 106, 87, 106]);
    if (ragSpot === 'ragStall2') {
      swipe(6, 105, 114, [111, 99, 124, 107], [135, 117, 106, 143],
        [117, 143, 128, 142]);
    } else {
      swipe(6, 107, 116, [118, 106], [118, 127, 119, 144]);
      swipe(4, 109, 145, [128, 144]);
    }
    run(80, 145, 11);
    run(140, 165, 19);
    run(52, 181, 7);
  }

  // A folded cloth, with two layers left visible at the hem.
  swipe(3.4, 177, 113, [194, 99], [222, 105], [205, 120], [177, 113],
    [173, 120, 178, 124], [205, 131], [222, 116], [222, 106]);
  swipe(2.6, 178, 119, [205, 126], [221, 111]);
  swipe(2.4, 201, 102, [187, 115]);
  run(205, 131, 18);
  run(177, 124, 7);
  c.restore();
}
