import "../../src/text.ts";

declare global {
  var PitText: {
    escapeHTML: (value: unknown) => string;
    safeSrc: (src: unknown) => string;
  };
}

export function picture(src: string): string {
  const safe = globalThis.PitText.safeSrc(src);
  return safe ? `/${safe}` : "";
}
