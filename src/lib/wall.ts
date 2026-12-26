export type WallWord = { word: string; x: number; y: number; turn: number }

// Sets the rules as one solid block of lines, repeating them if they run out. `turn` (0 to 1) is when a rule leaves.
export function packWall(
  rules: string[],
  measure: (word: string) => number,
  { width, height, line, space }: { width: number; height: number; line: number; space: number },
): WallWord[] {
  const packed: WallWord[] = []
  if (!rules.length || width <= 0) return packed
  let x = 0
  let y = line
  for (let i = 0; y <= height; i++) {
    const turn = ((i * 7919) % 997) / 997
    for (const word of rules[i % rules.length].split(' ')) {
      const size = measure(word)
      if (x > 0 && x + size > width) {
        x = 0
        y += line
        if (y > height) break
      }
      packed.push({ word, x, y, turn })
      x += size + space
    }
    x += space
  }
  return packed
}
