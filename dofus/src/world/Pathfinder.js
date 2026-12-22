export class Pathfinder {
  findPath(map, start, goal) {
    if (!map.isWalkable(goal.x, goal.y)) return [];
    const key = (p) => `${p.x},${p.y}`;
    const queue = [start];
    const previous = new Map([[key(start), null]]);
    const directions = [{x:1,y:0},{x:0,y:1},{x:-1,y:0},{x:0,y:-1}];
    while (queue.length) {
      const current = queue.shift();
      if (current.x === goal.x && current.y === goal.y) break;
      for (const d of directions) {
        const next = { x: current.x + d.x, y: current.y + d.y };
        const k = key(next);
        if (!map.isWalkable(next.x, next.y) || previous.has(k)) continue;
        previous.set(k, key(current));
        queue.push(next);
      }
    }
    if (!previous.has(key(goal))) return [];
    const path = [];
    let cursor = key(goal);
    while (cursor && cursor !== key(start)) {
      const [x,y] = cursor.split(",").map(Number);
      path.unshift({x,y});
      cursor = previous.get(cursor);
    }
    return path;
  }
}