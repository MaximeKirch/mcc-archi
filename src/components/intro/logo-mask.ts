// Logo half-circle + house, cropped to the two shapes (no green disc).
const D_HALF = "M433 287A306.5 306.5 0 0 0 433 872Z";
const D_HOUSE =
  "M725 287L928 471Q940 482 940 498L940 836Q940 872 904 872L839 872Q803 872 803 836L803 580A78 78 0 0 0 647 580A68 68 0 0 1 511 580L511 498Q511 482 523 471Z";

const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='200 270 760 620'><path d='${D_HALF}'/><path d='${D_HOUSE}'/></svg>`;

export const LOGO_MASK_URL = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
