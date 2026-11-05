/**
 * Gerador nativo de Matriz QR Code (ISO/IEC 18004 - Byte Mode UTF-8, Nível L).
 * Zero dependências externas, renderizável em SVG vetorial ou Canvas PNG de alta resolução.
 */

// Capacidade total de codewords (dados + ECC) e configuração de blocos para ECC Nível L (Versões 1 a 20)
// Formato: [totalDataCodewords, ecCodewordsPerBlock, numBlocksGroup1, dataCodewordsGroup1, numBlocksGroup2, dataCodewordsGroup2]
const VERSION_TABLE_L: readonly [
  number,
  number,
  number,
  number,
  number,
  number,
][] = [
  [0, 0, 0, 0, 0, 0], // dummy index 0
  [19, 7, 1, 19, 0, 0], // v1
  [34, 10, 1, 34, 0, 0], // v2
  [55, 15, 1, 55, 0, 0], // v3
  [80, 20, 1, 80, 0, 0], // v4
  [108, 26, 1, 108, 0, 0], // v5
  [136, 18, 2, 68, 0, 0], // v6
  [156, 20, 2, 78, 0, 0], // v7
  [194, 24, 2, 97, 0, 0], // v8
  [232, 30, 2, 116, 0, 0], // v9
  [274, 18, 2, 68, 2, 69], // v10
  [324, 20, 4, 81, 0, 0], // v11
  [370, 24, 2, 92, 2, 93], // v12
  [428, 26, 4, 107, 0, 0], // v13
  [461, 30, 3, 115, 1, 116], // v14
  [523, 22, 5, 87, 1, 88], // v15
  [589, 24, 5, 98, 1, 99], // v16
  [647, 28, 1, 107, 5, 108], // v17
  [721, 30, 5, 120, 1, 121], // v18
  [795, 28, 3, 113, 4, 114], // v19
  [861, 28, 3, 107, 5, 108], // v20
];

const ALIGNMENT_PATTERNS: readonly number[][] = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70],
  [6, 26, 50, 74],
  [6, 30, 54, 78],
  [6, 30, 56, 82],
  [6, 30, 58, 86],
  [6, 34, 62, 90],
];

// Tabelas de corpo finito GF(256) para Reed-Solomon
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function getGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeReedSolomon(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = getGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);

  // Seleciona a menor versão que comporta os bytes em Byte Mode (0100)
  let version = 1;
  for (; version <= 20; version++) {
    const totalDataCodewords = VERSION_TABLE_L[version][0];
    const headerBits = 4 + (version < 10 ? 8 : 16);
    const maxBytes = Math.floor((totalDataCodewords * 8 - headerBits) / 8);
    if (bytes.length <= maxBytes) break;
  }
  if (version > 20) {
    throw new Error('Conteúdo excede a capacidade máxima do QR Code.');
  }

  const [
    totalDataCodewords,
    ecCodewordsPerBlock,
    numBlocksG1,
    dataCodewordsG1,
    numBlocksG2,
    dataCodewordsG2,
  ] = VERSION_TABLE_L[version];

  // Monta fluxo de bits
  const bitBuffer: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bitBuffer.push((val >>> i) & 1);
    }
  };

  // Mode indicator: Byte mode = 0100
  pushBits(0b0100, 4);
  // Character count indicator
  pushBits(bytes.length, version < 10 ? 8 : 16);
  // Payload
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i], 8);
  }

  // Terminator (até 4 bits zero)
  const capacityBits = totalDataCodewords * 8;
  const termLen = Math.min(4, capacityBits - bitBuffer.length);
  pushBits(0, termLen);

  // Alinha ao próximo byte
  while (bitBuffer.length % 8 !== 0) {
    bitBuffer.push(0);
  }

  // Converte para bytes e preenche com pad bytes (0xEC, 0x11)
  const dataCodewords = new Uint8Array(totalDataCodewords);
  const currentByteLen = bitBuffer.length / 8;
  for (let i = 0; i < currentByteLen; i++) {
    let b = 0;
    for (let bit = 0; bit < 8; bit++) {
      b = (b << 1) | bitBuffer[i * 8 + bit];
    }
    dataCodewords[i] = b;
  }
  for (let i = currentByteLen; i < totalDataCodewords; i++) {
    dataCodewords[i] = (i - currentByteLen) % 2 === 0 ? 0xec : 0x11;
  }

  // Divide em blocos e calcula ECC Reed-Solomon
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;

  for (let i = 0; i < numBlocksG1; i++) {
    const block = dataCodewords.slice(offset, offset + dataCodewordsG1);
    offset += dataCodewordsG1;
    dataBlocks.push(block);
    ecBlocks.push(computeReedSolomon(block, ecCodewordsPerBlock));
  }
  for (let i = 0; i < numBlocksG2; i++) {
    const block = dataCodewords.slice(offset, offset + dataCodewordsG2);
    offset += dataCodewordsG2;
    dataBlocks.push(block);
    ecBlocks.push(computeReedSolomon(block, ecCodewordsPerBlock));
  }

  // Intercala blocos de dados e blocos ECC
  const finalCodewords: number[] = [];
  const maxDataBlockLen = Math.max(dataCodewordsG1, dataCodewordsG2);
  for (let i = 0; i < maxDataBlockLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) finalCodewords.push(block[i]);
    }
  }
  for (let i = 0; i < ecCodewordsPerBlock; i++) {
    for (const block of ecBlocks) {
      finalCodewords.push(block[i]);
    }
  }

  const size = version * 4 + 17;
  const modules: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false),
  );
  const isFunction: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false),
  );

  const setFunctionModule = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = dark;
    isFunction[r][c] = true;
  };

  // Finder patterns + separadores
  const drawFinder = (row: number, col: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr;
        const c = col + dc;
        const inOuter =
          dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6);
        const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunctionModule(r, c, inOuter || inInner);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunctionModule(6, i, i % 2 === 0);
    setFunctionModule(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const alignCoords = ALIGNMENT_PATTERNS[version];
  for (let i = 0; i < alignCoords.length; i++) {
    for (let j = 0; j < alignCoords.length; j++) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === alignCoords.length - 1) ||
        (i === alignCoords.length - 1 && j === 0)
      ) {
        continue;
      }
      const cr = alignCoords[i];
      const cc = alignCoords[j];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark =
            Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setFunctionModule(cr + dr, cc + dc, dark);
        }
      }
    }
  }

  // Reserva áreas de Format Info e Dark Module
  for (let i = 0; i <= 8; i++) {
    if (!isFunction[8][i]) setFunctionModule(8, i, false);
    if (!isFunction[i][8]) setFunctionModule(i, 8, false);
    if (i < 8) {
      setFunctionModule(8, size - 1 - i, false);
      setFunctionModule(size - 1 - i, 8, false);
    }
  }
  setFunctionModule(size - 8, 8, true);

  // Version info (para versões >= 7)
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const verBits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((verBits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunctionModule(a, b, bit);
      setFunctionModule(b, a, bit);
    }
  }

  // Posiciona bits de dados em zigue-zague
  let bitIdx = 0;
  const totalBits = finalCodewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        if (!isFunction[r][c]) {
          let dark = false;
          if (bitIdx < totalBits) {
            const byteVal = finalCodewords[bitIdx >>> 3];
            dark = ((byteVal >>> (7 - (bitIdx & 7))) & 1) !== 0;
            bitIdx++;
          }
          modules[r][c] = dark;
        }
      }
    }
  }

  // Aplica máscara 0 ((r + c) % 2 === 0) e grava Format Info (ECC L = 01, Mask = 000)
  const mask = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunction[r][c] && (r + c) % 2 === 0) {
        modules[r][c] = !modules[r][c];
      }
    }
  }

  // Calcula Format Info (ECC Level L = 01, Mask 0 = 000 -> data = 0b01000)
  const formatData = (0b01 << 3) | mask;
  let fRem = formatData;
  for (let i = 0; i < 10; i++) {
    fRem = (fRem << 1) ^ ((fRem >>> 9) * 0x537);
  }
  const formatBits = ((formatData << 10) | fRem) ^ 0x5412;

  for (let i = 0; i <= 5; i++) setFunctionModule(8, i, ((formatBits >>> i) & 1) !== 0);
  setFunctionModule(8, 7, ((formatBits >>> 6) & 1) !== 0);
  setFunctionModule(8, 8, ((formatBits >>> 7) & 1) !== 0);
  setFunctionModule(7, 8, ((formatBits >>> 8) & 1) !== 0);
  for (let i = 9; i < 15; i++) {
    setFunctionModule(14 - i, 8, ((formatBits >>> i) & 1) !== 0);
  }
  for (let i = 0; i < 8; i++) {
    setFunctionModule(8, size - 1 - i, ((formatBits >>> i) & 1) !== 0);
  }
  for (let i = 8; i < 15; i++) {
    setFunctionModule(size - 15 + i, 8, ((formatBits >>> i) & 1) !== 0);
  }
  setFunctionModule(size - 8, 8, true);

  return modules;
}

/**
 * Converte uma matriz QR Code em um Data URL PNG via Canvas HTML5.
 */
export function qrMatrixToPngDataUrl(
  matrix: boolean[][],
  pixelSize = 600,
  marginModules = 4,
): string {
  const count = matrix.length;
  const totalModules = count + marginModules * 2;
  const canvas = document.createElement('canvas');
  canvas.width = pixelSize;
  canvas.height = pixelSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const scale = pixelSize / totalModules;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, pixelSize, pixelSize);

  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (matrix[r][c]) {
        const x = Math.floor((c + marginModules) * scale);
        const y = Math.floor((r + marginModules) * scale);
        const w = Math.ceil((c + marginModules + 1) * scale) - x;
        const h = Math.ceil((r + marginModules + 1) * scale) - y;
        ctx.fillRect(x, y, w, h);
      }
    }
  }

  return canvas.toDataURL('image/png');
}

