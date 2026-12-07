// All the painting: the dusk sky, the night market, the lantern garden, the
// pendopo of Ibu Senja, Laras herself, the hotspot glints, the dialogue box
// (with topic menus), the inventory strip and the hint button. Everything is
// drawn with canvas shapes and gradients — no images, no network — so the
// screenshots are renders of this code alone.

import { FIELD, FONT, FONT_DISPLAY, PALETTE } from './config.js';
import {
  HOTSPOTS, ITEM_CHARCOAL, ITEM_EMBER, ITEM_FAN, ITEM_KEY, ITEM_LETTER,
  ITEM_OIL, ITEM_PUPPET, ITEM_SKEWER, ITEM_SONG, SCENE_GARDEN, SCENE_MARKET,
  SCENE_PENDOPO,
} from './story.js';
import { SCREEN_ENDING, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, hintRect, inventorySlotRect } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

function glow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = FIELD.width;
  const H = FIELD.height;

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function paintSky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 430);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(0.85, PALETTE.skyLow);
    g.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 440);
    return g;
  }

  function paintStars(stars, t) {
    for (const s of stars) {
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + s.tw));
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function paintMoon() {
    glow(ctx, 1100, 90, 90, '#ffe9a8', 0.5);
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath();
    ctx.arc(1100, 90, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d488';
    ctx.beginPath();
    ctx.arc(1090, 82, 7, 0, Math.PI * 2);
    ctx.arc(1112, 100, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function paintRooftops() {
    ctx.fillStyle = '#241a33';
    for (let i = 0; i < 8; i += 1) {
      const x = i * 170 - 20;
      ctx.beginPath();
      ctx.moveTo(x, 430);
      ctx.lineTo(x + 70, 360);
      ctx.lineTo(x + 140, 430);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(x + 62, 360, 16, 70);
    }
    ctx.strokeStyle = '#241a33';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(60, 430);
    ctx.quadraticCurveTo(70, 340, 46, 300);
    ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 5; i += 1) {
      const a = -0.4 - i * 0.45;
      ctx.beginPath();
      ctx.moveTo(46, 300);
      ctx.quadraticCurveTo(46 + Math.cos(a) * 45, 300 + Math.sin(a) * 40 - 14, 46 + Math.cos(a) * 80, 300 + Math.sin(a) * 55);
      ctx.stroke();
    }
  }

  function paintGround(t) {
    const g = ctx.createLinearGradient(0, 430, 0, H);
    g.addColorStop(0, '#4a3350');
    g.addColorStop(1, PALETTE.ground);
    ctx.fillStyle = g;
    ctx.fillRect(0, 430, W, H - 430);
    ctx.strokeStyle = PALETTE.groundLine;
    ctx.lineWidth = 2;
    for (let y = 470; y < H; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let x = 30; x < W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 430);
      ctx.lineTo(x - 24, H);
      ctx.stroke();
    }
  }

  function paintStringLights(t) {
    const colours = ['#ff5d5d', '#f2c94c', '#7ed07e', '#6ec6ff', '#ff9ecf'];
    for (let row = 0; row < 2; row += 1) {
      const y0 = 60 + row * 44;
      ctx.strokeStyle = '#1c1426';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y0 - 26);
      ctx.quadraticCurveTo(W / 2, y0 + 52, W, y0 - 26);
      ctx.stroke();
      for (let i = 0; i <= 24; i += 1) {
        const u = i / 24;
        const x = u * W;
        const y = (1 - u) * (1 - u) * (y0 - 26) + 2 * (1 - u) * u * (y0 + 52) + u * u * (y0 - 26);
        const colour = colours[(i + row * 2) % colours.length];
        const flicker = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.7);
        glow(ctx, x, y + 8, 16, colour, 0.55 * flicker);
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(x, y + 8, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function paintAwning(x, y, w, colours) {
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = colours[i % 2];
      const sx = x + (i * w) / 6;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + w / 6, y);
      ctx.lineTo(sx + w / 6 - 4, y + 26);
      ctx.quadraticCurveTo(sx + w / 12, y + 34, sx - 4, y + 26);
      ctx.closePath();
      ctx.fill();
    }
  }

  function paintKiosk(t) {
    // Cloth stall, far left: three cloths hang in order red, gold, green.
    ctx.fillStyle = '#5a3a28';
    ctx.fillRect(56, 400, 10, 150);
    ctx.fillRect(196, 400, 10, 150);
    paintAwning(46, 372, 170, ['#e2607a', '#fff3d6']);
    ctx.fillStyle = '#7a4a30';
    ctx.fillRect(50, 500, 160, 14);
    ctx.fillRect(50, 514, 160, 40);
    const cols = ['#ff5d5d', '#f2c94c', '#7ed07e'];
    cols.forEach((c, i) => {
      const x = 86 + i * 52;
      const sway = Math.sin(t * 1.1 + i) * 4;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x - 18 + sway, 404);
      ctx.lineTo(x + 18 + sway, 404);
      ctx.lineTo(x + 14 + sway, 470);
      ctx.quadraticCurveTo(x + sway, 478, x - 14 + sway, 470);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(x - 18 + sway, 430, 36, 3);
    });
    ctx.fillStyle = '#c96a2e';
    ctx.beginPath();
    ctx.arc(90, 492, 12, 0, Math.PI * 2);
    ctx.arc(150, 492, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  function paintSatayCart(state, t) {
    const fireLit = state.flags.mbokHelped;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(230, 470, 170, 60);
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(230, 470, 170, 12);
    ctx.fillStyle = '#3a2b3f';
    ctx.beginPath();
    ctx.arc(265, 540, 22, 0, Math.PI * 2);
    ctx.arc(365, 540, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9b8d6';
    ctx.beginPath();
    ctx.arc(265, 540, 8, 0, Math.PI * 2);
    ctx.arc(365, 540, 8, 0, Math.PI * 2);
    ctx.fill();
    // Grill with skewers; flames when the fire is lit.
    ctx.fillStyle = '#2b2033';
    ctx.fillRect(250, 440, 130, 30);
    if (fireLit) {
      for (let i = 0; i < 4; i += 1) {
        const fx = 268 + i * 30;
        const fl = 12 + 6 * Math.sin(t * 6 + i * 2);
        ctx.fillStyle = i % 2 ? '#ff9a3c' : '#f2c94c';
        ctx.beginPath();
        ctx.moveTo(fx - 8, 442);
        ctx.quadraticCurveTo(fx, 442 - fl - 8, fx + 8, 442);
        ctx.closePath();
        ctx.fill();
      }
      glow(ctx, 315, 440, 60, '#ff9a3c', 0.5);
    }
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(258 + i * 24, 448);
      ctx.lineTo(278 + i * 24, 448);
      ctx.stroke();
    }
    // Smoke wisps.
    ctx.strokeStyle = 'rgba(220,210,230,0.5)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      const x = 270 + i * 40;
      const wob = Math.sin(t * 1.4 + i * 2) * 8;
      ctx.beginPath();
      ctx.moveTo(x, 440);
      ctx.quadraticCurveTo(x + wob, 410, x - wob, 380);
      ctx.stroke();
    }
    // The cloth — slightly lifted at one corner, a glint beneath.
    ctx.fillStyle = '#e8dcc8';
    ctx.beginPath();
    ctx.moveTo(330, 470);
    ctx.lineTo(400, 470);
    ctx.lineTo(392, 500);
    ctx.lineTo(338, 500);
    ctx.closePath();
    ctx.fill();
    const glint = 0.5 + 0.5 * Math.sin(t * 3);
    glow(ctx, 388, 496, 12, '#f2c94c', 0.35 + 0.4 * glint);
    // Fan lying beside the cart, charcoal pile to its right.
    if (!state.flags.mbokHelped) {
      ctx.strokeStyle = '#d9c48a';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.moveTo(170, 556);
        ctx.lineTo(170 + (i - 2) * 12, 528);
        ctx.stroke();
      }
      ctx.fillStyle = '#2b2033';
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.arc(448 + (i % 3) * 22, 540 + Math.floor(i / 3) * 14, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function paintMbok(state, t) {
    // Mbok Sate: red kebaya, headscarf, stirring the grill.
    const bx = 465;
    const by = 560;
    ctx.fillStyle = '#7a4a30';
    ctx.fillRect(bx - 34, by - 8, 68, 16);
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(bx - 28, by - 8);
    ctx.lineTo(bx + 28, by - 8);
    ctx.lineTo(bx + 20, by - 66);
    ctx.lineTo(bx - 20, by - 66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(bx - 20, by - 66, 40, 5);
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(bx, by - 80, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2607a';
    ctx.beginPath();
    ctx.arc(bx, by - 84, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e2607a';
    ctx.beginPath();
    ctx.arc(bx, by - 92, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2033';
    ctx.beginPath();
    ctx.arc(bx - 5, by - 80, 2, 0, Math.PI * 2);
    ctx.arc(bx + 5, by - 80, 2, 0, Math.PI * 2);
    ctx.fill();
    // Arm stirring toward the grill, fan in hand when the fire is out.
    ctx.strokeStyle = '#e8b88a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(bx - 18, by - 58);
    ctx.lineTo(bx - 44, by - 66 + Math.sin(t * 2) * 3);
    ctx.stroke();
    if (!state.flags.mbokHelped) {
      ctx.strokeStyle = '#d9c48a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 46, by - 68);
      ctx.lineTo(bx - 58, by - 80);
      ctx.stroke();
    }
  }

  function paintBoard() {
    ctx.fillStyle = '#5a3a28';
    ctx.fillRect(668, 340, 14, 200);
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(620, 330, 110, 110);
    ctx.strokeStyle = '#5a3a28';
    ctx.lineWidth = 4;
    ctx.strokeRect(620, 330, 110, 110);
    ctx.fillStyle = '#3a2b3f';
    ctx.font = 'bold 11px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('PENTAS', 675, 356);
    ctx.fillText('PENUTUP', 675, 372);
    ctx.font = '11px ' + FONT;
    ctx.fillText('Wayang Arjuna', 675, 392);
    ctx.fillText('tengah malam', 675, 408);
  }

  function paintDalang(t, helped) {
    ctx.fillStyle = '#4a2c1e';
    ctx.fillRect(830, 330, 180, 16);
    ctx.fillRect(838, 346, 10, 190);
    ctx.fillRect(992, 346, 10, 190);
    paintAwning(822, 306, 196, ['#2fa8a0', '#fff3d6']);
    ctx.fillStyle = '#ffe9b0';
    ctx.fillRect(852, 352, 136, 120);
    ctx.fillStyle = '#3a2b3f';
    ctx.beginPath();
    ctx.moveTo(900, 360);
    ctx.lineTo(930, 400);
    ctx.lineTo(920, 460);
    ctx.lineTo(890, 460);
    ctx.lineTo(880, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(916, 372, 4, 90);
    for (let i = 0; i < 2; i += 1) {
      const x = 848 + i * 150;
      ctx.strokeStyle = '#1c1426';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 346);
      ctx.lineTo(x, 380);
      ctx.stroke();
      ctx.fillStyle = i === 0 ? '#e2607a' : '#2fa8a0';
      ctx.beginPath();
      ctx.ellipse(x, 410, 12, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const bx = 905;
    const by = 560;
    ctx.fillStyle = '#7a4a30';
    ctx.fillRect(bx - 34, by - 8, 68, 16);
    ctx.fillStyle = '#5d3a8c';
    ctx.beginPath();
    ctx.moveTo(bx - 30, by - 8);
    ctx.lineTo(bx + 30, by - 8);
    ctx.lineTo(bx + 22, by - 64);
    ctx.lineTo(bx - 22, by - 64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(bx - 14 + i * 14, by - 36, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d9a06b';
    ctx.beginPath();
    ctx.arc(bx, by - 78, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f0e6';
    ctx.beginPath();
    ctx.arc(bx, by - 84, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#3a2b3f';
    ctx.beginPath();
    ctx.arc(bx - 5, by - 78, 2, 0, Math.PI * 2);
    ctx.arc(bx + 5, by - 78, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a06b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(bx + 20, by - 56);
    ctx.lineTo(bx + 44, by - 66);
    ctx.stroke();
    if (helped) {
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.ellipse(bx + 48, by - 76, 8, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    glow(ctx, 920, 420, 120, '#ffb45e', 0.28);
  }

  function paintChest(open) {
    const x = 1060;
    const y = 500;
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 130, y);
    ctx.lineTo(x + 130, y + 70);
    ctx.lineTo(x, y + 70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(x, y, 130, 12);
    ctx.strokeStyle = '#4a2c1e';
    ctx.lineWidth = 3;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 32, y);
      ctx.lineTo(x + i * 32, y + 70);
      ctx.stroke();
    }
    if (open) {
      ctx.fillStyle = '#3a2b3f';
      ctx.fillRect(x + 8, y - 26, 114, 26);
      glow(ctx, x + 65, y - 10, 40, '#f2c94c', 0.7);
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.ellipse(x + 65, y - 12, 10, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(x + 65, y + 26, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2b3f';
      ctx.beginPath();
      ctx.arc(x + 65, y + 26, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paintExitArrow(x, y, dir, label) {
    ctx.fillStyle = 'rgba(20,12,32,0.75)';
    roundRect(ctx, x - 46, y - 18, 92, 36, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    roundRect(ctx, x - 46, y - 18, 92, 36, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText((dir < 0 ? '← ' : '') + label + (dir > 0 ? ' →' : ''), x, y + 5);
  }

  function paintMarketScene(state, t) {
    paintSky(t);
    paintStars(state.stars, t);
    paintMoon();
    paintRooftops();
    paintGround(t);
    paintKiosk(t);
    paintSatayCart(state, t);
    paintMbok(state, t);
    paintBoard();
    paintDalang(t, state.flags.dalangHelped);
    paintChest(state.flags.chestOpen);
    paintStringLights(t);
    paintExitArrow(1230, 380, 1, 'Taman');
    glow(ctx, 130, 560, 110, '#ffb45e', 0.25);
    glow(ctx, 920, 560, 130, '#ffb45e', 0.25);
    glow(ctx, 1125, 560, 90, '#f2c94c', 0.22);
  }

  function paintGardenScene(state, t) {
    paintSky(t);
    paintStars(state.stars, t);
    paintMoon();
    ctx.fillStyle = '#1d2b22';
    for (let i = 0; i < 6; i += 1) {
      const x = 90 + i * 210;
      ctx.beginPath();
      ctx.arc(x, 330, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 12, 380, 24, 70);
    }
    // Big banyan tree on the right.
    ctx.fillStyle = '#16241c';
    ctx.beginPath();
    ctx.arc(1145, 260, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1130, 330, 30, 110);
    paintGround(t);
    ctx.fillStyle = '#6b5a72';
    ctx.beginPath();
    ctx.moveTo(120, 640);
    ctx.lineTo(1180, 640);
    ctx.lineTo(1230, 700);
    ctx.lineTo(80, 700);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#54405a';
    ctx.lineWidth = 3;
    for (let x = 180; x < 1200; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, 650);
      ctx.lineTo(x - 14, 696);
      ctx.stroke();
    }
    const cols = [
      { id: 'red', x: 310, c: '#ff5d5d' },
      { id: 'gold', x: 640, c: '#f2c94c' },
      { id: 'green', x: 970, c: '#7ed07e' },
    ];
    for (const l of cols) {
      ctx.fillStyle = '#3a2b3f';
      ctx.fillRect(l.x - 5, 400, 10, 170);
      const lit = state.lanternsLit.includes(l.id);
      const oiled = state.lanternsOiled.includes(l.id);
      const flicker = lit ? 0.75 + 0.25 * Math.sin(t * 3 + l.x) : 0.3;
      glow(ctx, l.x, 372, 60, l.c, lit ? 0.65 * flicker : oiled ? 0.3 : 0.12);
      ctx.fillStyle = lit ? l.c : oiled ? '#a89a7a' : '#8a7a8a';
      ctx.beginPath();
      ctx.ellipse(l.x, 372, 26, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(l.x - 26, 364, 52, 5);
      ctx.fillRect(l.x - 26, 378, 52, 5);
      ctx.fillStyle = '#3a2b3f';
      ctx.fillRect(l.x - 10, 332, 20, 8);
      if (oiled && !lit) {
        ctx.fillStyle = '#f2c94c';
        ctx.font = 'bold 11px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('dimintaki', l.x, 330);
      }
    }
    // Stone tablet with READABLE carved text.
    ctx.fillStyle = '#8a8296';
    ctx.beginPath();
    ctx.moveTo(70, 560);
    ctx.lineTo(190, 560);
    ctx.lineTo(180, 470);
    ctx.lineTo(80, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2b3f';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Lentera menyala', 130, 496);
    ctx.fillText('mengikuti lagu —', 130, 512);
    ctx.fillText('merah memanggil', 130, 528);
    ctx.fillText('emas, emas hijau.', 130, 544);
    // The pendopo gate with its rusted chain.
    ctx.fillStyle = '#4a2c1e';
    ctx.fillRect(1130, 330, 120, 240);
    ctx.fillStyle = state.gateOpen ? '#ffe9b0' : '#2b2033';
    ctx.fillRect(1146, 350, 88, 220);
    if (state.gateOpen) {
      glow(ctx, 1190, 460, 110, '#ffedb0', 0.6);
      ctx.fillStyle = '#8a5a30';
      ctx.beginPath();
      ctx.moveTo(1190, 380);
      ctx.lineTo(1220, 430);
      ctx.lineTo(1190, 560);
      ctx.lineTo(1160, 430);
      ctx.closePath();
      ctx.fill();
      paintExitArrow(1190, 330, 1, 'Pendopo');
    } else {
      ctx.strokeStyle = state.flags.chainOiled ? '#c9a84c' : '#8a7a6a';
      ctx.lineWidth = 6;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(1190, 400 + i * 40, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(1190, 460, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    paintExitArrow(50, 380, -1, 'Pasar');
    paintStringLights(t);
    for (const f of state.fireflies) {
      const y = f.y + Math.sin(t * f.speed + f.phase) * 14;
      const a = 0.25 + 0.55 * Math.abs(Math.sin(t * f.speed + f.phase));
      glow(ctx, f.x, y, 8, '#d8ff9e', a);
    }
  }

  function paintIbuSenja(state, t, climax) {
    // Ibu Senja: purple kebaya, silver bun, seated before the kelir.
    const bx = 610;
    const by = 560;
    ctx.fillStyle = '#7a4a30';
    ctx.fillRect(bx - 40, by - 8, 80, 16);
    ctx.fillStyle = '#4a2c6e';
    ctx.beginPath();
    ctx.moveTo(bx - 34, by - 8);
    ctx.lineTo(bx + 34, by - 8);
    ctx.lineTo(bx + 24, by - 72);
    ctx.lineTo(bx - 24, by - 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9b8d6';
    ctx.fillRect(bx - 24, by - 72, 48, 5);
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(bx, by - 86, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8f0';
    ctx.beginPath();
    ctx.arc(bx, by - 90, 15, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - 4, by - 102, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2033';
    ctx.beginPath();
    ctx.arc(bx - 5, by - 86, 2, 0, Math.PI * 2);
    ctx.arc(bx + 5, by - 86, 2, 0, Math.PI * 2);
    ctx.fill();
    if (climax) {
      // She stands for the reading.
      ctx.fillStyle = '#4a2c6e';
      ctx.fillRect(bx - 26, by - 72, 52, 64);
    }
  }

  function paintPendopoScene(state, t, climax) {
    // Warm interior: wooden floor, kelir screen, window to the garden.
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#3a2440');
    g.addColorStop(1, '#241a33');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4a2c1e';
    ctx.fillRect(0, 430, W, 290);
    ctx.strokeStyle = '#2b1a12';
    ctx.lineWidth = 2;
    for (let y = 470; y < H; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // Window: the garden lanterns seen from inside.
    ctx.fillStyle = '#1b1440';
    ctx.fillRect(70, 210, 140, 170);
    ctx.strokeStyle = '#8a5a30';
    ctx.lineWidth = 6;
    ctx.strokeRect(70, 210, 140, 170);
    ctx.beginPath();
    ctx.moveTo(140, 210);
    ctx.lineTo(140, 380);
    ctx.moveTo(70, 295);
    ctx.lineTo(210, 295);
    ctx.stroke();
    const lit = state.lanternsLit.length;
    const wcols = ['#ff5d5d', '#f2c94c', '#7ed07e'];
    for (let i = 0; i < 3; i += 1) {
      if (i < lit) glow(ctx, 100 + i * 40, 340, 22, wcols[i], 0.8);
      ctx.fillStyle = i < lit ? wcols[i] : '#5a5266';
      ctx.beginPath();
      ctx.arc(100 + i * 40, 340, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Kelir: the wayang screen, glowing when the puppet is placed.
    const kelirGlow = climax || state.flags.puppetOnKelir;
    ctx.fillStyle = '#4a2c1e';
    ctx.fillRect(760, 220, 360, 280);
    ctx.fillStyle = kelirGlow ? '#ffe9b0' : '#f5f0e6';
    ctx.fillRect(776, 236, 328, 248);
    if (kelirGlow) glow(ctx, 940, 360, 200, '#ffedb0', climax ? 0.7 : 0.45);
    if (state.flags.puppetOnKelir || climax) {
      // Shadow of Arjuna — and Srikandi beside him in the climax.
      ctx.fillStyle = '#3a2b3f';
      ctx.beginPath();
      ctx.moveTo(920, 260);
      ctx.lineTo(950, 310);
      ctx.lineTo(940, 450);
      ctx.lineTo(910, 450);
      ctx.lineTo(900, 310);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(936, 280, 4, 160);
      if (climax) {
        ctx.beginPath();
        ctx.moveTo(1000, 280);
        ctx.lineTo(1024, 320);
        ctx.lineTo(1016, 450);
        ctx.lineTo(992, 450);
        ctx.lineTo(984, 320);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Small gamelan at the right.
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(1060, 520, 140, 16);
    ctx.fillStyle = '#f2c94c';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(1080 + i * 32, 512, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d3a8c';
    ctx.fillRect(1050, 536, 12, 40);
    ctx.fillRect(1198, 536, 12, 40);
    paintIbuSenja(state, t, climax);
    // In the climax, Dalang and Mbok arrive at the doorway.
    if (climax) {
      ctx.fillStyle = '#5d3a8c';
      ctx.beginPath();
      ctx.arc(90, 520, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(150, 520, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.font = '13px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillText('Pak Dalang & Mbok Sate di ambang pintu', 60, 560);
    }
    paintExitArrow(50, 380, -1, 'Taman');
    glow(ctx, 940, 360, 160, '#ffb45e', 0.2);
  }

  function paintLaras(player, t) {
    const x = player.x;
    const bob = player.walking ? Math.abs(Math.sin(player.bob)) * 4 : Math.sin(t * 1.6) * 1.5;
    const y = FIELD.groundY - bob;
    const dir = player.facing;
    ctx.save();
    // Laras is ~160 px tall: scale the classic drawing up around her feet.
    ctx.translate(x, FIELD.groundY);
    ctx.scale(1.45, 1.45);
    ctx.translate(-x, -FIELD.groundY);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, FIELD.groundY + 4, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const swing = player.walking ? Math.sin(player.bob) * 10 : 0;
    ctx.strokeStyle = '#3a2b3f';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 46);
    ctx.lineTo(x - 4 + swing * dir, y);
    ctx.moveTo(x + 6, y - 46);
    ctx.lineTo(x + 6 - swing * dir, y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 88);
    ctx.quadraticCurveTo(x - 22, y - 40, x - 30, y - 2);
    ctx.lineTo(x + 28, y - 2);
    ctx.quadraticCurveTo(x + 20, y - 40, x + 14, y - 88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 60);
    ctx.lineTo(x + 13, y - 60);
    ctx.stroke();
    // Yellow sash.
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(x - 16, y - 62, 30, 5);
    ctx.strokeStyle = '#d9a06b';
    ctx.lineWidth = 6;
    const armSwing = player.walking ? Math.sin(player.bob) * 6 : 0;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 80);
    ctx.lineTo(x - 20 + armSwing * dir, y - 52);
    ctx.moveTo(x + 12, y - 80);
    ctx.lineTo(x + 20 - armSwing * dir, y - 52);
    ctx.stroke();
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(x + 16, y - 58, 16, 20);
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(x + 19, y - 64, 10, 10);
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(x, y - 100, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2033';
    ctx.beginPath();
    ctx.arc(x, y - 104, 14, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - dir * 6, y - 116, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.rose;
    ctx.fillRect(x - dir * 12, y - 118, 10, 4);
    ctx.fillStyle = '#2b2033';
    ctx.beginPath();
    ctx.arc(x + dir * 5, y - 100, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2033';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x + dir * 5, y - 94, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function paintHotspots(state, t) {
    const list = HOTSPOTS[state.scene];
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.4);
    for (const h of list) {
      if (h.id === 'chain' && state.flags.chainOpen) continue;
      const cx = h.x + h.w / 2;
      const cy = h.y + 8;
      const active = state.hover === h;
      glow(ctx, cx, cy, active ? 46 : 34, PALETTE.gold, active ? 0.85 : 0.4 + 0.3 * pulse);
      ctx.strokeStyle = active ? '#fff3d6' : PALETTE.gold;
      ctx.lineWidth = active ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, active ? 15 : 11 + 2 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = active ? '#fff3d6' : PALETTE.gold;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      // Exit hotspots already carry their own arrow pill (paintExitArrow), so
      // drawing the hotspot label too would print two pills on one spot.
      // The dialogue box (x 180–1100, top y 496 with options, 512 without)
      // covers the lower scene: hide a label only when its pill would run
      // under the box, so upper-scene labels stay visible and nothing peeks
      // out half-hidden behind the dialogue.
      const label = active && state.hoverVerb ? state.hoverVerb.label : h.label;
      ctx.font = 'bold 15px ' + FONT;
      const tw = ctx.measureText(label).width;
      const dlgTop = state.dialogue ? (state.dialogue.options ? 496 : 512) : 0;
      const underDialogue = Boolean(state.dialogue)
        && (cy - 18) > dlgTop
        && (cx + tw / 2 + 10) > 180
        && (cx - tw / 2 - 10) < 1100;
      if ((state.showLabels || active) && h.kind !== 'exit' && !underDialogue) {
        const pillW = tw + 20;
        const pillX = Math.max(8, Math.min(W - pillW - 8, cx - pillW / 2));
        ctx.fillStyle = 'rgba(20,12,32,0.85)';
        roundRect(ctx, pillX, cy - 44, pillW, 26, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'center';
        ctx.fillText(label, pillX + pillW / 2, cy - 26);
      }
    }
  }

  function paintItemIcon(item, x, y, size) {
    const s = size / 48;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (item.id === ITEM_LETTER.id) {
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(2, 8, 44, 30);
      ctx.strokeStyle = '#b4552d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(2, 10);
      ctx.lineTo(24, 28);
      ctx.lineTo(46, 10);
      ctx.stroke();
      ctx.fillStyle = '#b4552d';
      ctx.beginPath();
      ctx.arc(24, 24, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.id === ITEM_KEY.id) {
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(15, 20, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(24, 26);
      ctx.lineTo(42, 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(36, 34);
      ctx.lineTo(40, 30);
      ctx.moveTo(40, 38);
      ctx.lineTo(44, 34);
      ctx.stroke();
    } else if (item.id === ITEM_PUPPET.id) {
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.ellipse(24, 22, 9, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2607a';
      ctx.beginPath();
      ctx.moveTo(24, 6);
      ctx.lineTo(30, 16);
      ctx.lineTo(18, 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a5a30';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(24, 38);
      ctx.lineTo(24, 46);
      ctx.stroke();
    } else if (item.id === ITEM_SONG.id) {
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(6, 6, 36, 38);
      ctx.strokeStyle = '#3a2b3f';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(10, 14 + i * 7);
        ctx.lineTo(38, 14 + i * 7);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff5d5d';
      ctx.beginPath();
      ctx.arc(14, 18, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(24, 25, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7ed07e';
      ctx.beginPath();
      ctx.arc(34, 32, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.id === ITEM_FAN.id) {
      ctx.strokeStyle = '#d9c48a';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.moveTo(24, 42);
        ctx.lineTo(8 + i * 8, 10);
        ctx.stroke();
      }
      ctx.strokeStyle = '#8a5a30';
      ctx.beginPath();
      ctx.moveTo(8, 10);
      ctx.lineTo(40, 10);
      ctx.stroke();
    } else if (item.id === ITEM_CHARCOAL.id) {
      ctx.fillStyle = '#2b2033';
      ctx.beginPath();
      ctx.arc(16, 28, 10, 0, Math.PI * 2);
      ctx.arc(32, 24, 11, 0, Math.PI * 2);
      ctx.arc(26, 36, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.id === ITEM_EMBER.id) {
      ctx.fillStyle = '#ff5d5d';
      ctx.beginPath();
      ctx.moveTo(24, 6);
      ctx.quadraticCurveTo(38, 22, 32, 34);
      ctx.quadraticCurveTo(24, 44, 16, 34);
      ctx.quadraticCurveTo(10, 22, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.moveTo(24, 18);
      ctx.quadraticCurveTo(32, 28, 28, 36);
      ctx.quadraticCurveTo(24, 42, 20, 36);
      ctx.quadraticCurveTo(16, 28, 24, 18);
      ctx.fill();
    } else if (item.id === ITEM_OIL.id) {
      ctx.fillStyle = '#2fa8a0';
      ctx.beginPath();
      ctx.moveTo(24, 6);
      ctx.lineTo(32, 16);
      ctx.lineTo(32, 40);
      ctx.lineTo(16, 40);
      ctx.lineTo(16, 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(20, 2, 8, 6);
    } else if (item.id === ITEM_SKEWER.id) {
      ctx.strokeStyle = '#c9b8d6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(10, 38);
      ctx.lineTo(38, 10);
      ctx.stroke();
      ctx.fillStyle = '#c96a2e';
      ctx.beginPath();
      ctx.arc(20, 28, 4, 0, Math.PI * 2);
      ctx.arc(28, 20, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paintInventory(state) {
    ctx.fillStyle = 'rgba(20,12,32,0.92)';
    ctx.fillRect(0, 644, W, 76);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 644, W, 2);
    ctx.font = 'bold 13px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 24, 668);
    ctx.font = '13px ' + FONT;
    ctx.fillText('click an item, then a hotspot, to use it', 24, 692);
    for (let i = 0; i < state.inventory.length; i += 1) {
      const r = inventorySlotRect(i);
      const selected = state.selected === i;
      ctx.fillStyle = selected ? '#4a2c1e' : '#2c2140';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : '#5a4a72';
      ctx.lineWidth = selected ? 3 : 2;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
      paintItemIcon(state.inventory[i], r.x + 8, r.y + 4, 48);
    }
    const shown = state.selected >= 0 ? state.inventory[state.selected] : state.inventory[0];
    if (shown) {
      ctx.font = 'bold 14px ' + FONT;
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'left';
      ctx.fillText(shown.name, 820, 668);
      ctx.font = '13px ' + FONT;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(shown.blurb, 820, 690);
    }
  }

  function paintDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    const hasOptions = Boolean(d.options);
    const boxY = hasOptions ? 496 : 512;
    const boxH = hasOptions ? 148 : 122;
    ctx.fillStyle = 'rgba(20,12,32,0.94)';
    roundRect(ctx, 180, boxY, 920, boxH, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 180, boxY, 920, boxH, 12);
    ctx.stroke();
    ctx.fillStyle = d.who === 'Laras' ? PALETTE.teal : d.who === 'Petunjuk' ? PALETTE.gold : '#5d3a8c';
    ctx.beginPath();
    ctx.arc(238, boxY + 52, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(238, boxY + 48, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.who === 'Laras' ? '#2b2033' : '#f5f0e6';
    ctx.beginPath();
    ctx.arc(238, boxY + 40, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2b2033';
    ctx.beginPath();
    ctx.arc(232, boxY + 48, 2, 0, Math.PI * 2);
    ctx.arc(244, boxY + 48, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'left';
    ctx.fillText(d.who, 292, boxY + 30);
    ctx.font = '17px ' + FONT;
    ctx.fillStyle = PALETTE.text;
    if (hasOptions) {
      const lines = wrapText(ctx, d.text, 780);
      ctx.fillText(lines[0] || '', 292, boxY + 52);
      d.options.forEach((opt, i) => {
        const rowY = 566 + i * 30;
        ctx.fillStyle = 'rgba(90,60,140,0.55)';
        roundRect(ctx, 292, rowY - 14, 786, 26, 8);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.font = '16px ' + FONT;
        ctx.fillText(`${i + 1}. ${opt.label}`, 304, rowY + 5);
      });
    } else {
      const lines = wrapText(ctx, d.text, 780);
      lines.forEach((line, i) => ctx.fillText(line, 292, boxY + 58 + i * 24));
      ctx.font = '13px ' + FONT;
      ctx.fillStyle = PALETTE.muted;
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', 1078, boxY + 108);
    }
  }

  function paintTopBar(state, best) {
    ctx.fillStyle = 'rgba(20,12,32,0.72)';
    roundRect(ctx, 16, 12, 560, 40, 10);
    ctx.fill();
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    const objective = state.screen === SCREEN_PLAY ? state.objectiveText || '' : '';
    ctx.fillText('✦ ' + objective, 30, 38);
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.font = '15px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'right';
    ctx.fillText(`⏱ ${mins}:${String(secs).padStart(2, '0')} · H: labels · M: mute`, 1232, 38);
    if (best !== null) {
      ctx.fillText(`best ${Math.floor(best / 60)}:${String(Math.floor(best % 60)).padStart(2, '0')}`, 1232, 100);
    }
    // Hint button (top right, below the clock).
    const hr = hintRect();
    ctx.fillStyle = 'rgba(90,60,140,0.85)';
    roundRect(ctx, hr.x, hr.y, hr.w, hr.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    roundRect(ctx, hr.x, hr.y, hr.w, hr.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('? Petunjuk', hr.x + hr.w / 2, hr.y + 26);
    if (state.toast && state.elapsed < state.toastUntil) {
      ctx.font = 'bold 16px ' + FONT;
      const tw = ctx.measureText(state.toast).width;
      ctx.fillStyle = 'rgba(20,12,32,0.85)';
      roundRect(ctx, W / 2 - tw / 2 - 14, 66, tw + 28, 32, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'center';
      ctx.fillText(state.toast, W / 2, 88);
    }
  }

  function paintTitle(state, best, hasSave) {
    ctx.fillStyle = 'rgba(16,10,28,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 22px ' + FONT;
    ctx.fillText('A POINT-AND-CLICK ADVENTURE', W / 2, 168);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 64px ' + FONT_DISPLAY;
    ctx.fillText('The Last Letter', W / 2, 240);
    ctx.font = 'bold 64px ' + FONT_DISPLAY;
    ctx.fillText('of Pasar Senja', W / 2, 306);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '19px ' + FONT;
    ctx.fillText('One courier. One sealed letter. A night market full of small mysteries.', W / 2, 350);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 20px ' + FONT;
    const blink = 0.6 + 0.4 * Math.sin(performance.now() / 400);
    ctx.globalAlpha = blink;
    ctx.fillText(hasSave ? 'Click or press Space to continue' : 'Click or press Space to begin', W / 2, 420);
    ctx.globalAlpha = 1;
    ctx.font = '15px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Click to walk · Double-click to run · Right-click to look · Click glowing hotspots', W / 2, 458);
    ctx.fillText('H shows hotspot names · Q hints · Esc pauses · M mutes', W / 2, 482);
    if (best !== null) {
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(`Fastest delivery: ${Math.floor(best / 60)}:${String(Math.floor(best % 60)).padStart(2, '0')}`, W / 2, 520);
    }
  }

  function paintPaused() {
    ctx.fillStyle = 'rgba(16,10,28,0.7)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 48px ' + FONT_DISPLAY;
    ctx.fillText('Paused', W / 2, 330);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '18px ' + FONT;
    ctx.fillText('Press Esc or P to keep playing', W / 2, 372);
  }

  function paintEnding(state, best) {
    // The ending is a painted pendopo full of people — not a black screen.
    paintPendopoScene(state, state.elapsed, true);
    ctx.fillStyle = 'rgba(16,10,28,0.45)';
    ctx.fillRect(0, 0, W, 150);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 22px ' + FONT;
    ctx.fillText('✦ THE LETTER IS DELIVERED ✦', W / 2, 60);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'italic 26px ' + FONT_DISPLAY;
    ctx.fillText('“Kalau wayang ini kembali, berarti pasar belum melupakan kita.”', W / 2, 104);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '19px ' + FONT;
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.fillText(`Delivered in ${mins}:${String(secs).padStart(2, '0')} · ${state.clicks} clicks`, W / 2, 138);
    if (best !== null) {
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(`Fastest delivery: ${Math.floor(best / 60)}:${String(Math.floor(best % 60)).padStart(2, '0')}`, W / 2, 168);
    }
    const blink = 0.6 + 0.4 * Math.sin(performance.now() / 400);
    ctx.globalAlpha = blink;
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 20px ' + FONT;
    ctx.fillText('Press Space to play again', W / 2, 690);
    ctx.globalAlpha = 1;
  }

  function draw(world, best, hasSave) {
    const state = world.state;
    const player = world.player;
    const t = state.elapsed;
    state.objectiveText = world.objective ? world.objective() : '';
    if (state.screen === SCREEN_ENDING) {
      paintEnding(state, best);
      return;
    }
    if (state.scene === SCENE_GARDEN) paintGardenScene(state, t);
    else if (state.scene === SCENE_PENDOPO) paintPendopoScene(state, t, false);
    else paintMarketScene(state, t);
    if (state.screen !== SCREEN_TITLE) {
      paintLaras(player, t);
      if (state.screen === SCREEN_PLAY) paintHotspots(state, t);
    }
    if (state.screen === SCREEN_TITLE) {
      paintTitle(state, best, hasSave);
      return;
    }
    paintDialogue(state);
    paintInventory(state);
    paintTopBar(state, best);
    if (state.screen === SCREEN_PAUSED) paintPaused();
  }

  return { draw, fit, paintItemIcon };
}
