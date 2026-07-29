export const KOKESHI_GEOMETRY = Object.freeze({
  jointAt: .26,
  // 全長 ÷ 最大半径。すべての画面で同じ縦横比を保つ。
  aspectRatio: 7.5,
});

export function partRange(part) {
  return part === 'head'
    ? { start: 0, end: KOKESHI_GEOMETRY.jointAt }
    : { start: KOKESHI_GEOMETRY.jointAt, end: 1 };
}

export function partSliceRange(length, part) {
  const joint = Math.round((length - 1) * KOKESHI_GEOMETRY.jointAt);
  return part === 'head'
    ? { start: 0, end: joint }
    : { start: joint, end: length - 1 };
}

export function verticalKokeshiLayout(width, height, options = {}) {
  const {
    cx = width / 2,
    cy = height * .42,
    maxLength = 430,
    widthRatio = .155,
    heightRatio = .64,
  } = options;
  const length = Math.min(height * heightRatio, width * widthRatio * KOKESHI_GEOMETRY.aspectRatio, maxLength);
  return { cx, cy, length, maxRadius: length / KOKESHI_GEOMETRY.aspectRatio };
}

export function lathePartLayout(width, height, part) {
  const fraction = part === 'head' ? KOKESHI_GEOMETRY.jointAt : 1 - KOKESHI_GEOMETRY.jointAt;
  const maxWidth = part === 'head' ? Math.min(width * .58, 280) : Math.min(width * .84, 470);
  const maxRadius = part === 'head' ? Math.min(96, height * .145) : Math.min(72, height * .105);
  const naturalLength = maxRadius * KOKESHI_GEOMETRY.aspectRatio * fraction;
  const length = Math.min(maxWidth, naturalLength);
  const radius = Math.min(maxRadius, length / (KOKESHI_GEOMETRY.aspectRatio * fraction));
  return { cx: width / 2, cy: height * .44, length, maxRadius: radius, left: width / 2 - length / 2, width: length };
}
