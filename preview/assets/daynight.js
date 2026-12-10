const DAY_IMAGE = new URL("./earth-blue-marble.jpg", import.meta.url).href;

let imagePromise;
async function basePixels() {
  if (!imagePromise) {
    imagePromise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 512;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve({ canvas, context, pixels: context.getImageData(0, 0, canvas.width, canvas.height), width: canvas.width, height: canvas.height });
      };
      image.onerror = () => reject(new Error("Earth texture unavailable"));
      image.src = DAY_IMAGE;
    });
  }
  return imagePromise;
}

function sunPosition(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86400000);
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const declination = 23.44 * Math.sin(2 * Math.PI * (284 + day) / 365.2422);
  const longitude = ((12 - hour) * 15 + 540) % 360 - 180;
  return { declination: declination * Math.PI / 180, longitude: longitude * Math.PI / 180 };
}

export async function daylightTexture(date = new Date()) {
  const { canvas, context, pixels, width, height } = await basePixels();
  const copy = new Uint8ClampedArray(pixels.data);
  const sun = sunPosition(date);
  for (let y = 0; y < height; y += 1) {
    const latitude = (90 - (y + .5) * 180 / height) * Math.PI / 180;
    const sinLat = Math.sin(latitude);
    const cosLat = Math.cos(latitude) * Math.cos(sun.declination);
    for (let x = 0; x < width; x += 1) {
      const longitude = ((x + .5) * 360 / width - 180) * Math.PI / 180;
      const cosineZenith = sinLat * Math.sin(sun.declination) + cosLat * Math.cos(longitude - sun.longitude);
      const daylight = Math.max(0, Math.min(1, (cosineZenith + .11) / .22));
      const scale = .31 + .69 * daylight;
      const offset = (y * width + x) * 4;
      copy[offset] = Math.round(copy[offset] * scale);
      copy[offset + 1] = Math.round(copy[offset + 1] * (scale * .9 + .1));
      copy[offset + 2] = Math.round(copy[offset + 2] * (scale * .83 + .17));
    }
  }
  const imageData = new ImageData(copy, width, height);
  context.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/jpeg", .84);
}

export async function applyDaylight(globe, date = new Date()) {
  if (!globe) return;
  try { globe.globeImageUrl(await daylightTexture(date)); } catch { /* Keep the static map if canvas rendering is unavailable. */ }
}
