import type { CornerPoint } from "./types";

/**
 * Pure TypeScript Client-Side 2D Projective Perspective Dewarp (Homography).
 * Rectifies any angled fabric photograph (given 4 normalized corners TL, TR, BR, BL)
 * into a clean flat square texture (default 1024x1024) directly in HTML5 Canvas —
 * ZERO Python/OpenCV server dependency!
 */

function solveLinear8(A: number[][], b: number[]): number[] {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) {
        maxRow = r;
      }
    }
    [M[col], M[maxRow]] = [M[maxRow], M[col]];
    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-10) continue;

    for (let j = col; j <= n; j++) M[col][j] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

/**
 * Computes homography H mapping destination square (u,v in [0..outSize]) -> source image (x,y in px).
 */
function computeInverseHomography(
  srcPts: [CornerPoint, CornerPoint, CornerPoint, CornerPoint],
  outSize: number
): number[] {
  const dstPts: CornerPoint[] = [
    [0, 0],
    [outSize, 0],
    [outSize, outSize],
    [0, outSize],
  ];

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const [dx, dy] = dstPts[i];
    const [sx, sy] = srcPts[i];
    A.push([dx, dy, 1, 0, 0, 0, -dx * sx, -dy * sx]);
    b.push(sx);
    A.push([0, 0, 0, dx, dy, 1, -dx * sy, -dy * sy]);
    b.push(sy);
  }

  const h = solveLinear8(A, b);
  return [...h, 1];
}

export async function dewarpFabricImageInBrowser(
  imageDataUrl: string,
  cornersNorm: [CornerPoint, CornerPoint, CornerPoint, CornerPoint],
  outSize = 768
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = (err) => reject(err);
    el.src = imageDataUrl;
  });

  // Draw source to offscreen canvas (capped at 1400px for fast mobile performance)
  const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  const sw = Math.max(1, Math.round(img.width * scale));
  const sh = Math.max(1, Math.round(img.height * scale));

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = sw;
  srcCanvas.height = sh;
  const srcCtx = srcCanvas.getContext("2d");
  if (!srcCtx) throw new Error("Canvas 2D context unavailable");
  srcCtx.drawImage(img, 0, 0, sw, sh);
  const srcData = srcCtx.getImageData(0, 0, sw, sh).data;

  const srcPts: [CornerPoint, CornerPoint, CornerPoint, CornerPoint] = [
    [cornersNorm[0][0] * sw, cornersNorm[0][1] * sh],
    [cornersNorm[1][0] * sw, cornersNorm[1][1] * sh],
    [cornersNorm[2][0] * sw, cornersNorm[2][1] * sh],
    [cornersNorm[3][0] * sw, cornersNorm[3][1] * sh],
  ];

  const H = computeInverseHomography(srcPts, outSize);

  const dstCanvas = document.createElement("canvas");
  dstCanvas.width = outSize;
  dstCanvas.height = outSize;
  const dstCtx = dstCanvas.getContext("2d");
  if (!dstCtx) throw new Error("Destination Canvas 2D context unavailable");
  const dstImg = dstCtx.createImageData(outSize, outSize);
  const dst = dstImg.data;

  // Bilinear projective sampling
  for (let y = 0; y < outSize; y++) {
    for (let x = 0; x < outSize; x++) {
      const denom = H[6] * x + H[7] * y + H[8];
      const sx = (H[0] * x + H[1] * y + H[2]) / denom;
      const sy = (H[3] * x + H[4] * y + H[5]) / denom;

      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const outIdx = (y * outSize + x) * 4;

      if (x0 >= 0 && x0 < sw - 1 && y0 >= 0 && y0 < sh - 1) {
        const fx = sx - x0;
        const fy = sy - y0;
        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;

        const i00 = (y0 * sw + x0) * 4;
        const i10 = i00 + 4;
        const i01 = i00 + sw * 4;
        const i11 = i01 + 4;

        dst[outIdx] =
          srcData[i00] * w00 +
          srcData[i10] * w10 +
          srcData[i01] * w01 +
          srcData[i11] * w11;
        dst[outIdx + 1] =
          srcData[i00 + 1] * w00 +
          srcData[i10 + 1] * w10 +
          srcData[i01 + 1] * w01 +
          srcData[i11 + 1] * w11;
        dst[outIdx + 2] =
          srcData[i00 + 2] * w00 +
          srcData[i10 + 2] * w10 +
          srcData[i01 + 2] * w01 +
          srcData[i11 + 2] * w11;
        dst[outIdx + 3] = 255;
      } else {
        const cx = Math.min(sw - 1, Math.max(0, Math.round(sx)));
        const cy = Math.min(sh - 1, Math.max(0, Math.round(sy)));
        const idx = (cy * sw + cx) * 4;
        dst[outIdx] = srcData[idx];
        dst[outIdx + 1] = srcData[idx + 1];
        dst[outIdx + 2] = srcData[idx + 2];
        dst[outIdx + 3] = 255;
      }
    }
  }

  dstCtx.putImageData(dstImg, 0, 0);
  return dstCanvas.toDataURL("image/jpeg", 0.9);
}
