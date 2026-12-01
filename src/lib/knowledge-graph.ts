/**
 * The illustrative knowledge-graph demo (/open-source/knowledge-graph):
 * types for the shipped sample, a deterministic layered layout computed at
 * build time, and the three graph questions the page answers (neighbours,
 * impact, path). Pure and alias-free: the server render, the lazy client
 * script and the e2e suite all import it.
 */

export type NodeKind = 'module' | 'function' | 'class' | 'schema' | 'record' | 'adapter';
export type Relation = 'calls' | 'imports' | 'contains' | 'validates' | 'syncs' | 'references';

export interface GraphNode {
  id: string;
  label: string;
  kind: NodeKind;
  cluster: string;
  path: string;
  degree: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  relation: Relation;
  confidence: 'EXTRACTED' | 'ILLUSTRATIVE';
}

export interface DemoGraph {
  schema_version: string;
  illustrative_only: true;
  notice: { en: string; bg: string };
  generated_by: { tool: string; pinned_version: string; extraction_mode: string; license: string };
  accessible_summary: {
    en: string;
    bg: string;
    highlights: { label: string; label_bg: string; en: string; bg: string }[];
  };
  clusters: { id: string; label_en: string; label_bg: string; node_count: number }[];
  nodes: GraphNode[];
  edges: GraphEdge[];
}

/** Geometry in SVG units. */
export const NODE_W = 152;
export const NODE_H = 46;
const COL_GAP = 52;
const ROW_H = 70;
const PAD = 16;

/**
 * Longest-path layering (sources at rank 0), then the usual Sugiyama steps
 * kept small: long edges get one placeholder per skipped rank so they run
 * through gaps instead of through nodes, four barycentre sweeps order each
 * rank, and every rank is centred vertically. The same data always gives
 * the same drawing. Throws on a cycle or an unknown endpoint, which fails
 * the build rather than drawing a wrong picture.
 */
export function layout(nodes: readonly GraphNode[], edges: readonly GraphEdge[]) {
  const ids = new Set(nodes.map((n) => n.id));
  for (const e of edges) {
    if (!ids.has(e.source) || !ids.has(e.target))
      throw new Error(`knowledge graph: edge ${e.source} -> ${e.target} has an unknown endpoint`);
  }

  // Kahn's order gives longest-path ranks in one pass.
  const indegree = new Map(nodes.map((n) => [n.id, 0]));
  for (const e of edges) indegree.set(e.target, (indegree.get(e.target) ?? 0) + 1);
  const rank = new Map<string, number>();
  const queue = nodes.filter((n) => indegree.get(n.id) === 0).map((n) => n.id);
  for (const id of queue) rank.set(id, 0);
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i]!;
    for (const e of edges.filter((edge) => edge.source === id)) {
      rank.set(e.target, Math.max(rank.get(e.target) ?? 0, rank.get(id)! + 1));
      const left = indegree.get(e.target)! - 1;
      indegree.set(e.target, left);
      if (left === 0) queue.push(e.target);
    }
  }
  if (queue.length !== nodes.length) throw new Error('knowledge graph: the sample has a cycle');

  // Layers of real ids and placeholders ("~<edge>:<rank>").
  const ranks = Math.max(...rank.values()) + 1;
  const clusterOrder = [...new Set(nodes.map((n) => n.cluster))];
  const layers: string[][] = Array.from({ length: ranks }, () => []);
  for (const n of [...nodes].sort(
    (a, b) =>
      clusterOrder.indexOf(a.cluster) - clusterOrder.indexOf(b.cluster) || a.id.localeCompare(b.id),
  ))
    layers[rank.get(n.id)!]!.push(n.id);

  // Each edge as a chain of consecutive-rank links.
  const chains = edges.map((e, i) => {
    const chain = [e.source];
    for (let r = rank.get(e.source)! + 1; r < rank.get(e.target)!; r++) {
      const dummy = `~${i}:${r}`;
      layers[r]!.push(dummy);
      chain.push(dummy);
    }
    chain.push(e.target);
    return chain;
  });
  const up = new Map<string, string[]>();
  const down = new Map<string, string[]>();
  for (const chain of chains) {
    for (let i = 1; i < chain.length; i++) {
      const [a, b] = [chain[i - 1]!, chain[i]!];
      down.set(a, [...(down.get(a) ?? []), b]);
      up.set(b, [...(up.get(b) ?? []), a]);
    }
  }

  const order = (layer: string[], ref: string[], links: Map<string, string[]>) => {
    const at = new Map(ref.map((id, i) => [id, i]));
    const bary = (id: string, i: number) => {
      const ns = (links.get(id) ?? []).map((n) => at.get(n)!);
      return ns.length ? ns.reduce((s, v) => s + v, 0) / ns.length : i;
    };
    return layer
      .map((id, i) => ({ id, i, b: bary(id, i) }))
      .sort((a, b) => a.b - b.b || a.i - b.i)
      .map((x) => x.id);
  };
  for (let sweep = 0; sweep < 4; sweep++) {
    for (let r = 1; r < ranks; r++) layers[r] = order(layers[r]!, layers[r - 1]!, up);
    for (let r = ranks - 2; r >= 0; r--) layers[r] = order(layers[r]!, layers[r + 1]!, down);
  }

  const rows = Math.max(...layers.map((l) => l.length));
  const pos = new Map<string, { x: number; y: number }>();
  layers.forEach((layer, r) =>
    layer.forEach((id, i) =>
      pos.set(id, {
        x: PAD + r * (NODE_W + COL_GAP),
        y: PAD + ((rows - layer.length) / 2 + i) * ROW_H,
      }),
    ),
  );

  const placed = nodes.map((n) => ({ ...n, ...pos.get(n.id)!, rank: rank.get(n.id)! }));
  const routed = edges.map((e, i) => {
    // Out of the source's right side, straight through each placeholder's
    // column, into the target's left side; S-curves between columns.
    const points: [number, number][] = [];
    chains[i]!.forEach((id, k) => {
      const p = pos.get(id)!;
      const y = p.y + NODE_H / 2;
      if (k > 0) points.push([p.x, y]);
      if (k < chains[i]!.length - 1) points.push([p.x + NODE_W, y]);
    });
    let d = `M${points[0]![0]} ${points[0]![1]}`;
    for (let k = 1; k < points.length; k++) {
      const [x0, y0] = points[k - 1]!;
      const [x1, y1] = points[k]!;
      if (y0 === y1) d += ` L${x1} ${y1}`;
      else {
        const mx = (x0 + x1) / 2;
        d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
      }
    }
    const [hx, hy] = points[points.length - 1]!;
    return {
      ...e,
      key: edgeKey(e),
      d,
      head: `M${hx - 7} ${hy - 4} L${hx} ${hy} L${hx - 7} ${hy + 4}`,
    };
  });

  return {
    width: PAD * 2 + ranks * NODE_W + (ranks - 1) * COL_GAP,
    height: PAD * 2 + (rows - 1) * ROW_H + NODE_H,
    nodes: placed,
    edges: routed,
  };
}

export const edgeKey = (e: Pick<GraphEdge, 'source' | 'target'>) => `${e.source}>${e.target}`;

type Link = Pick<GraphEdge, 'source' | 'target'>;

/** Nodes one edge away, in either direction. */
export function neighbours(id: string, edges: readonly Link[]): string[] {
  const out = new Set<string>();
  for (const e of edges) {
    if (e.source === id) out.add(e.target);
    if (e.target === id) out.add(e.source);
  }
  return [...out];
}

/**
 * Impact: every node that depends on `id` directly or through others (the
 * reverse dependencies), nearest first.
 */
export function dependents(id: string, edges: readonly Link[]): string[] {
  const seen = new Set([id]);
  const queue = [id];
  for (let i = 0; i < queue.length; i++) {
    for (const e of edges) {
      if (e.target === queue[i] && !seen.has(e.source)) {
        seen.add(e.source);
        queue.push(e.source);
      }
    }
  }
  return queue.slice(1);
}

/**
 * The shortest connection between two nodes, ignoring direction (as a code
 * graph's "path" query does); each hop says whether it follows the edge.
 * Null when they are not connected; an empty path when from === to.
 */
export function shortestPath(
  from: string,
  to: string,
  edges: readonly Link[],
): { from: string; to: string; edge: Link; forward: boolean }[] | null {
  const prev = new Map<string, { node: string; edge: Link; forward: boolean }>();
  const seen = new Set([from]);
  const queue = [from];
  for (let i = 0; i < queue.length && !seen.has(to); i++) {
    const at = queue[i]!;
    for (const edge of edges) {
      const forward = edge.source === at;
      const next = forward ? edge.target : edge.target === at ? edge.source : undefined;
      if (next === undefined || seen.has(next)) continue;
      seen.add(next);
      prev.set(next, { node: at, edge, forward });
      queue.push(next);
    }
  }
  if (!seen.has(to)) return null;
  const hops = [];
  for (let at = to; at !== from;) {
    const step = prev.get(at)!;
    hops.unshift({ from: step.node, to: at, edge: step.edge, forward: step.forward });
    at = step.node;
  }
  return hops;
}
