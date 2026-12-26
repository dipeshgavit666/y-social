export function formatReactionCount(count: number) {
  if (count < 1000) return String(count)
  const short = (n: number, unit: string) => {
    const value = n >= 10 ? Math.floor(n) : Math.floor(n * 10) / 10
    return `${value}${unit}`
  }
  if (count < 1_000_000) return short(count / 1000, 'k')
  return short(count / 1_000_000, 'M')
}
