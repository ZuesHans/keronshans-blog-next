export type Palette = "graphite" | "ember";

const storageKey = "blog-palette";

export const paletteScript = `try{if(localStorage.getItem(${JSON.stringify(storageKey)})==="ember")document.documentElement.dataset.palette="ember"}catch{}`;

export function getPalette(): Palette {
  return document.documentElement.dataset.palette === "ember" ? "ember" : "graphite";
}

export function setPalette(palette: Palette) {
  if (palette === "ember") document.documentElement.dataset.palette = palette;
  else delete document.documentElement.dataset.palette;

  try {
    localStorage.setItem(storageKey, palette);
  } catch {
    // The palette still applies for this page when storage is unavailable.
  }
}
