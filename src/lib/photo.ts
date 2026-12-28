/**
 * Réduit une photo de l'appareil avant de l'envoyer au site : un capteur de
 * téléphone sort des images de 10 Mo, la lecture des titres n'a besoin que de
 * 2048 px sur le grand côté. Rend une data URL JPEG sous `maxLength`
 * caractères (la limite de la route), en réduisant encore s'il le faut.
 */
export async function shrinkPhoto(file: File, maxLength = 3_800_000): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    });
    for (const [side, quality] of [
      [2048, 0.85],
      [2048, 0.7],
      [1600, 0.7],
    ] as const) {
      const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length <= maxLength) return dataUrl;
    }
    throw new Error("too-large");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** La même réduction, rendue en fichier, pour un envoi en formulaire. */
export async function shrinkToFile(file: File): Promise<File> {
  const dataUrl = await shrinkPhoto(file);
  const bytes = Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(",") + 1)), (char) => char.charCodeAt(0));
  return new File([bytes], `${file.name.replace(/\.[^.]+$/, "") || "image"}.jpg`, { type: "image/jpeg" });
}
