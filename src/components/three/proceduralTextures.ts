import * as THREE from 'three';

interface TexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const cache: Record<string, TexturePair> = {};

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function getTravertineTextures(repeatX = 12, repeatY = 8): TexturePair {
  const key = `travertine_${repeatX}_${repeatY}`;
  if (cache[key]) return cache[key];

  const size = 512;
  const [colorCanvas, cCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  // Warm limestone / travertine base
  cCtx.fillStyle = '#ddd6ca';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#b0b0b0';
  bCtx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = r % 2 === 0 ? 0 : cellW * 0.5;
      const x = (c * cellW + offsetX) % size;
      const y = r * cellH;
      const shade = 212 + ((r * 7 + c * 13) % 16) - 8;
      cCtx.fillStyle = `rgb(${shade}, ${shade - 7}, ${shade - 18})`;
      cCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      // Subtle natural stone grain streaks
      for (let s = 0; s < 14; s++) {
        const sy = y + 6 + ((s * 19 + c * 7) % (cellH - 12));
        cCtx.fillStyle = s % 2 === 0 ? 'rgba(160, 148, 130, 0.14)' : 'rgba(255, 250, 240, 0.16)';
        cCtx.fillRect(x + 4, sy, cellW - 8, 2);
      }

      // Grout lines
      bCtx.fillStyle = '#383838';
      bCtx.fillRect(x, y, cellW, 3);
      bCtx.fillRect(x, y, 3, cellH);

      cCtx.fillStyle = '#a89f91';
      cCtx.fillRect(x, y, cellW, 2);
      cCtx.fillRect(x, y, 2, cellH);
    }
  }

  const pair = {
    map: configureTexture(colorCanvas, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false),
  };
  cache[key] = pair;
  return pair;
}

export function getWoodSlatsTextures(repeatX = 2, repeatY = 2): TexturePair {
  const key = `wood_${repeatX}_${repeatY}`;
  if (cache[key]) return cache[key];

  const size = 256;
  const [colorCanvas, cCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  cCtx.fillStyle = '#5c3a21';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#404040';
  bCtx.fillRect(0, 0, size, size);

  const slats = 12;
  const slatW = size / slats;
  for (let i = 0; i < slats; i++) {
    const x = i * slatW;
    const tone = 118 + ((i * 19) % 24);
    cCtx.fillStyle = `rgb(${tone + 26}, ${Math.round(tone * 0.72)}, ${Math.round(tone * 0.42)})`;
    cCtx.fillRect(x + 2, 0, slatW - 4, size);

    bCtx.fillStyle = '#d4d4d4';
    bCtx.fillRect(x + 2, 0, slatW - 4, size);

    // Gap shadow
    cCtx.fillStyle = '#2a180b';
    cCtx.fillRect(x, 0, 2, size);
  }

  const pair = {
    map: configureTexture(colorCanvas, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false),
  };
  cache[key] = pair;
  return pair;
}

export function getAsphaltPaverTextures(repeatX = 18, repeatY = 18): TexturePair {
  const key = `asphalt_${repeatX}_${repeatY}`;
  if (cache[key]) return cache[key];

  const size = 256;
  const [colorCanvas, cCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);

  cCtx.fillStyle = '#475569';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    const v = 55 + (i % 35);
    cCtx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 18})`;
    cCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = i % 2 === 0 ? '#9e9e9e' : '#666666';
    bCtx.fillRect(x, y, 2, 2);
  }

  const pair = {
    map: configureTexture(colorCanvas, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false),
  };
  cache[key] = pair;
  return pair;
}
