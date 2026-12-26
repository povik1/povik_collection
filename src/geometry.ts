// Fit an unmodified photograph to the visible note. Source corners are ordered
// clockwise from the top-left corner of the upright banknote, in source pixels.
export function ratio(c?: number[]) {
  if (!c) return 2
  const edge = (i: number, j: number) => Math.hypot(c[i] - c[j], c[i + 1] - c[j + 1])
  return (edge(0, 2) + edge(4, 6)) / (edge(2, 4) + edge(6, 0))
}

export function project(c: number[], width: number, height: number) {
  // Solve the eight linear equations for the two-dimensional homography,
  // with the bottom-right coefficient fixed to one.
  const matrix: number[][] = []
  for (let i = 0; i < 4; ++i) {
    const [x, y] = [c[2 * i], c[2 * i + 1]]
    const u = i === 1 || i === 2 ? width : 0
    const v = i >= 2 ? height : 0
    matrix.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v])
  }
  for (let i = 0; i < 8; ++i) {
    let best = i
    for (let j = i + 1; j < 8; j++) if (Math.abs(matrix[j][i]) > Math.abs(matrix[best][i])) best = j
    ;[matrix[i], matrix[best]] = [matrix[best], matrix[i]]
    const pivot = matrix[i][i]
    if (Math.abs(pivot) < 1e-10) throw new Error('Проверьте углы фотографии')
    matrix[i] = matrix[i].map((n) => n / pivot)
    for (let j = 0; j < 8; ++j) {
      if (j === i) continue
      const scale = matrix[j][i]
      matrix[j] = matrix[j].map((n, k) => n - scale * matrix[i][k])
    }
  }
  const [a, b, c0, d, e, f, g, h] = matrix.map((r) => r[8])
  return [a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, c0, f, 0, 1]
}
