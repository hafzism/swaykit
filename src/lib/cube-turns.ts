export type CubeTurn = {
  axis: "x" | "y" | "z";
  slice: number;
  direction: number;
};
export function undoTurns(turns: CubeTurn[]) {
  return turns
    .slice()
    .reverse()
    .map((t) => ({ ...t, direction: -t.direction }));
}
export function scrambleTurns(count: number) {
  const axes = ["x", "y", "z"] as const;
  let index = Math.floor(Math.random() * 3);
  return Array.from({ length: count }, () => {
    index = (index + 1 + Math.floor(Math.random() * 2)) % 3;
    return {
      axis: axes[index],
      slice: Math.random() < 0.5 ? -1 : 1,
      direction: Math.random() < 0.5 ? -1 : 1,
    };
  });
}
