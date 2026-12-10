export function series(min: number, max: number, sample: (x: number) => number, count = 241) {
  return Array.from({ length: count }, (_, index) => sample(min + (max - min) * index / (count - 1)))
}

export function axisCeiling(peak: number) {
  if (peak <= 0) return 1
  const unit = 10 ** Math.floor(Math.log10(peak))
  return Math.ceil(peak / unit * 1.05) * unit
}
