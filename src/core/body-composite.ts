import type { BodyPoseLandmarks } from "@/ai/try-on";
import type { GarmentModelType } from "@/core/types";

/**
 * Client-side Canvas Body-Fitting Compositor for Tier 2 Full-Body Try-On.
 * Takes:
 *   1. Buyer's full-body photo
 *   2. Transparent-background PNG render of the exact 3D batik garment
 *   3. Gemini 2.5 Flash Vision body landmarks (neck_base, shoulder_left/right, hip_left/right, torso_tilt_deg)
 * Crops tight alpha bounds of the 3D garment and fits it seamlessly onto the shopper's torso
 * with realistic soft shadow, slight torso tilt alignment, and fit-style proportioning!
 */
export async function compositeGarmentOnBody(params: {
  buyerPhotoUrl: string;
  transparentGarmentPng: string;
  landmarks: BodyPoseLandmarks;
  modelType: GarmentModelType;
  fitStyle: "regular" | "slim" | "relaxed";
}): Promise<string> {
  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });

  const [buyerImg, garmentImg] = await Promise.all([
    loadImage(params.buyerPhotoUrl),
    loadImage(params.transparentGarmentPng),
  ]);

  // 1. Find tight alpha bounding box of the rendered 3D garment PNG
  const gCanvas = document.createElement("canvas");
  gCanvas.width = garmentImg.width;
  gCanvas.height = garmentImg.height;
  const gCtx = gCanvas.getContext("2d");
  if (!gCtx) return params.buyerPhotoUrl;
  gCtx.drawImage(garmentImg, 0, 0);
  const gPixels = gCtx.getImageData(0, 0, gCanvas.width, gCanvas.height).data;

  let minX = gCanvas.width,
    minY = gCanvas.height,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < gCanvas.height; y += 2) {
    for (let x = 0; x < gCanvas.width; x += 2) {
      const alpha = gPixels[(y * gCanvas.width + x) * 4 + 3];
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = gCanvas.width;
    maxY = gCanvas.height;
  }

  const cropW = maxX - minX;
  const cropH = maxY - minY;

  // 2. Output canvas sized to buyer photo (max 1080px height for crisp speed)
  const scale = Math.min(1, 1080 / Math.max(buyerImg.width, buyerImg.height));
  const outW = Math.round(buyerImg.width * scale);
  const outH = Math.round(buyerImg.height * scale);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = outW;
  outCanvas.height = outH;
  const ctx = outCanvas.getContext("2d");
  if (!ctx) return params.buyerPhotoUrl;

  ctx.drawImage(buyerImg, 0, 0, outW, outH);

  // 3. Compute exact placement from Gemini Vision landmarks
  const lm = params.landmarks;
  const slX = lm.shoulder_left[0] * outW;
  const slY = lm.shoulder_left[1] * outH;
  const srX = lm.shoulder_right[0] * outW;
  const srY = lm.shoulder_right[1] * outH;
  const hlY = lm.hip_left[1] * outH;
  const hrY = lm.hip_right[1] * outH;
  const neckX = lm.neck_base[0] * outW;
  const neckY = lm.neck_base[1] * outH;

  const shoulderWidth = Math.max(outW * 0.16, Math.hypot(srX - slX, srY - slY));
  const torsoHeight = Math.max(outH * 0.2, (hlY + hrY) * 0.5 - (slY + srY) * 0.5);

  // Calibrated to v6 sculpted 3D garment alpha bounds (covers real shoulders cleanly without oversizing)
  const widthFactorByModel: Record<GarmentModelType, number> = {
    kemeja_panjang: 1.56,
    kemeja_pendek: 1.5,
    outer_modern: 1.58,
    tunik_dress: 1.54,
  };
  const heightFactorByModel: Record<GarmentModelType, number> = {
    kemeja_panjang: 1.15,
    kemeja_pendek: 1.1,
    outer_modern: 1.18,
    tunik_dress: 1.46,
  };
  const fitMultiplier =
    params.fitStyle === "slim" ? 0.94 : params.fitStyle === "relaxed" ? 1.06 : 1.0;

  const rawDrawW = shoulderWidth * widthFactorByModel[params.modelType] * fitMultiplier;
  // Guard against noisy/uncalibrated landmarks blowing the shirt up past realistic human width
  const drawW = Math.min(outW * 0.56, rawDrawW);
  const aspectH = drawW * (cropH / cropW);
  const targetH = torsoHeight * heightFactorByModel[params.modelType];
  // Preserve sculpted v6 garment proportion (never squash collar/shoulders vertically)
  const drawH =
    params.modelType === "tunik_dress"
      ? Math.min(aspectH * 1.18, Math.max(aspectH * 0.94, targetH))
      : Math.min(aspectH * 1.1, Math.max(aspectH * 0.94, targetH));

  // Anchor front collar cleanly at collarbone base so the neckline NEVER climbs onto the chin/face
  const shoulderMidY = (slY + srY) * 0.5;
  const neckAnchorY = Math.max(neckY, shoulderMidY - torsoHeight * 0.14);
  const centerX = neckX * 0.5 + ((slX + srX) * 0.5) * 0.5;
  const topY = Math.max(0, neckAnchorY - drawH * 0.026);
  const angleRad = ((lm.torso_tilt_deg || 0) * Math.PI) / 180;

  // 4. Composite with subtle natural contact shadow for realistic body depth
  ctx.save();
  ctx.translate(centerX, topY + drawH * 0.5);
  ctx.rotate(angleRad);
  ctx.shadowColor = "rgba(24, 15, 10, 0.26)";
  ctx.shadowBlur = Math.round(outW * 0.018);
  ctx.shadowOffsetY = Math.round(outH * 0.006);
  ctx.drawImage(
    gCanvas,
    minX,
    minY,
    cropW,
    cropH,
    -drawW * 0.5,
    -drawH * 0.5,
    drawW,
    drawH
  );
  ctx.restore();

  return outCanvas.toDataURL("image/png");
}
