/**
 * Turn an uploaded signature image into a white-on-transparent alpha mask.
 *
 * The mask is tinted in CSS (warm gold ink on the dark edition, dark ink on
 * the ivory edition), so one upload reads clearly on both letterheads —
 * whether the original PNG is dark ink on transparency or a scan on paper.
 */

const MAX_EDGE = 900;
const INK_FLOOR = 0.07;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image could not be decoded"));
    image.src = src;
  });
}

export async function createSignatureMask(file: File): Promise<string> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
    throw new Error("Unsupported image type");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const naturalWidth = image.naturalWidth;
    const naturalHeight = image.naturalHeight;
    if (!naturalWidth || !naturalHeight) {
      throw new Error("Image has no size");
    }

    const scale = Math.min(1, MAX_EDGE / Math.max(naturalWidth, naturalHeight));
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas is unavailable");
    context.drawImage(image, 0, 0, width, height);

    const imageData = context.getImageData(0, 0, width, height);
    const pixels = imageData.data;
    const pixelCount = width * height;

    let transparent = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 24) transparent += 1;
    }
    const usesAlpha = transparent > pixelCount * 0.15;

    // For scans on paper, assume the brightest corner is the paper colour.
    const luminance = (index: number) =>
      0.299 * pixels[index] + 0.587 * pixels[index + 1] + 0.114 * pixels[index + 2];
    const corners = [
      0,
      (width - 1) * 4,
      (height - 1) * width * 4,
      (pixelCount - 1) * 4,
    ];
    const paper = Math.max(...corners.map(luminance));

    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4;
        let coverage: number;
        if (usesAlpha) {
          coverage = pixels[i + 3] / 255;
        } else {
          coverage = Math.max(
            0,
            (paper - luminance(i)) / Math.max(1, paper - 20),
          );
        }
        coverage = Math.min(1, Math.max(0, (coverage - INK_FLOOR) / (1 - INK_FLOOR - 0.05)));
        const alpha = Math.round(coverage * 255);
        pixels[i] = 255;
        pixels[i + 1] = 255;
        pixels[i + 2] = 255;
        pixels[i + 3] = alpha;
        if (alpha > 26) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      throw new Error("No signature ink found in the image");
    }

    context.putImageData(imageData, 0, 0);

    // Crop to the ink bounds (with a tiny breathing margin) so the signature
    // fills the printed slot instead of floating inside empty padding.
    const pad = 4;
    const left = Math.max(0, minX - pad);
    const top = Math.max(0, minY - pad);
    const cropWidth = Math.min(width, maxX + pad + 1) - left;
    const cropHeight = Math.min(height, maxY + pad + 1) - top;

    const output = document.createElement("canvas");
    output.width = cropWidth;
    output.height = cropHeight;
    const outputContext = output.getContext("2d");
    if (!outputContext) throw new Error("Canvas is unavailable");
    outputContext.drawImage(canvas, left, top, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
    return output.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
