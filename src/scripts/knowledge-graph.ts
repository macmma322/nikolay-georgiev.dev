/**
 * Behaviour of the knowledge-graph demo (src/components/diagrams/KnowledgeGraph.astro),
 * loaded lazily. Everything it needs is already in the page: the edges on
 * the SVG, the node names on the buttons, the messages on the root. It only
 * toggles classes, `hidden`, aria-pressed and text; no markup is built from
 * strings.
 */
import { dependents, edgeKey, neighbours, shortestPath } from '@/lib/knowledge-graph';

export function init(root: HTMLElement) {
  const all = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
  const say = (key: string, values: Record<string, string | number>) =>
    (root.dataset[key] ?? '').replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));

  const edges = all<SVGGElement>('[data-kg-edge]').map((el) => ({
    el,
    source: el.dataset['source'] ?? '',
    target: el.dataset['target'] ?? '',
    relation: el.dataset['relation'] ?? '',
  }));
  const drawn = new Map(
    all<SVGGElement>('svg [data-kg-node]').map((g) => [g.dataset['kgNode']!, g]),
  );
  const buttons = new Map(
    all<HTMLButtonElement>('button[data-kg-node]').map((b) => [b.dataset['kgNode']!, b]),
  );
  const name = (id: string) => buttons.get(id)?.querySelector('.btn-label')?.textContent ?? id;

  const search = root.querySelector<HTMLInputElement>('[data-kg-q]');
  const ends = all<HTMLSelectElement>('[data-kg-end]');
  const status = root.querySelector<HTMLElement>('[data-kg-status]');
  const hint = root.querySelector<HTMLElement>('[data-kg-hint]');
  const pathOut = root.querySelector<HTMLElement>('[data-kg-path-out]');
  const pathList = root.querySelector<HTMLOListElement>('[data-kg-path-list]');

  const state = { selected: '', mode: 'neighbours', q: '', from: '', to: '' };

  function render(announce: boolean) {
    // Filter: matching nodes stay, the rest fade in the drawing and leave the list.
    const q = state.q.trim().toLowerCase();
    let matches = 0;
    for (const [id, button] of buttons) {
      const hit = !q || (button.dataset['kgFind'] ?? '').includes(q);
      if (hit) matches++;
      button.closest('li')!.hidden = !hit;
      drawn.get(id)?.classList.toggle('is-filtered', !hit);
    }

    // What is lit: a path between two nodes, or one node with its neighbours or dependents.
    const lit = new Set<string>();
    const litEdges = new Set<string>();
    const picked = new Set<string>();
    const messages: string[] = q ? [say('sayMatch', { n: matches, total: buttons.size })] : [];
    let hops: ReturnType<typeof shortestPath> = null;
    if (state.from && state.to) {
      if (state.from === state.to) messages.push(say('saySame', {}));
      else {
        hops = shortestPath(state.from, state.to, edges);
        if (hops) {
          picked.add(state.from).add(state.to);
          for (const h of hops) {
            lit.add(h.from).add(h.to);
            litEdges.add(edgeKey(h.edge));
          }
          messages.push(say('sayPath', { n: hops.length }));
        } else messages.push(say('sayNoPath', { from: name(state.from), to: name(state.to) }));
      }
    } else if (state.selected) {
      const id = state.selected;
      const related = state.mode === 'impact' ? dependents(id, edges) : neighbours(id, edges);
      picked.add(id);
      lit.add(id);
      related.forEach((n) => lit.add(n));
      for (const e of edges) {
        const on =
          state.mode === 'impact'
            ? lit.has(e.source) && lit.has(e.target)
            : e.source === id || e.target === id;
        if (on) litEdges.add(edgeKey(e));
      }
      messages.push(
        say(state.mode === 'impact' ? 'sayImpact' : 'sayNeighbours', {
          name: name(id),
          n: related.length,
        }),
      );
    }

    root.toggleAttribute('data-active', lit.size > 0);
    for (const [id, g] of drawn) {
      g.classList.toggle('is-lit', lit.has(id));
      g.classList.toggle('is-selected', picked.has(id));
    }
    for (const e of edges) e.el.classList.toggle('is-lit', litEdges.has(edgeKey(e)));
    for (const [id, button] of buttons) {
      button.setAttribute('aria-pressed', String(picked.has(id) && !hops));
      button.toggleAttribute('data-lit', lit.has(id) && !(picked.has(id) && !hops));
    }

    // Details: the selected node, or the path step by step.
    for (const detail of all<HTMLElement>('[data-kg-detail]'))
      detail.hidden = Boolean(hops) || detail.dataset['kgDetail'] !== state.selected;
    if (pathOut && pathList) {
      pathOut.hidden = !hops;
      pathList.replaceChildren(
        ...(hops ?? []).map((h) => {
          const li = document.createElement('li');
          const rel = edges.find((e) => edgeKey(e) === edgeKey(h.edge))?.relation ?? '';
          li.textContent = h.forward
            ? `${name(h.from)} → ${rel} → ${name(h.to)}`
            : `${name(h.from)} ← ${rel} ← ${name(h.to)}`;
          return li;
        }),
      );
    }
    if (hint) hint.hidden = Boolean(hops || state.selected);
    if (announce && status) status.textContent = messages.join(' ');
  }

  const select = (id: string) => {
    state.selected = state.selected === id ? '' : id;
    state.from = state.to = '';
    ends.forEach((s) => (s.value = ''));
    render(true);
    if (!state.selected && status) status.textContent = say('sayCleared', {});
  };
  const clear = () => {
    state.selected = state.from = state.to = '';
    ends.forEach((s) => (s.value = ''));
    render(false);
    if (status) status.textContent = say('sayCleared', {});
  };

  for (const [id, button] of buttons) {
    button.addEventListener('click', () => select(id));
    // The site's linked hover: a name lights its drawing and back.
    const g = drawn.get(id);
    const on = () => g?.classList.add('is-hover');
    const off = () => g?.classList.remove('is-hover');
    button.addEventListener('pointerenter', on);
    button.addEventListener('pointerleave', off);
    button.addEventListener('focus', on);
    button.addEventListener('blur', off);
  }
  for (const [id, g] of drawn) {
    g.addEventListener('click', () => select(id));
    g.addEventListener('pointerenter', () => buttons.get(id)?.classList.add('is-hover'));
    g.addEventListener('pointerleave', () => buttons.get(id)?.classList.remove('is-hover'));
  }
  search?.addEventListener('input', () => {
    state.q = search.value;
    render(true);
  });
  for (const radio of all<HTMLInputElement>('[data-kg-mode]')) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state.mode = radio.value;
      render(Boolean(state.selected));
    });
  }
  for (const end of ends) {
    end.addEventListener('change', () => {
      state[end.dataset['kgEnd'] === 'to' ? 'to' : 'from'] = end.value;
      state.selected = '';
      render(Boolean(state.from && state.to));
    });
  }
  root.querySelector('[data-kg-clear]')?.addEventListener('click', clear);
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (state.selected || state.from || state.to)) clear();
  });

  // Values typed before the script arrived, or restored by the browser, still apply.
  state.q = search?.value ?? '';
  state.mode =
    root.querySelector<HTMLInputElement>('[data-kg-mode]:checked')?.value ?? 'neighbours';
  for (const end of ends) state[end.dataset['kgEnd'] === 'to' ? 'to' : 'from'] = end.value;
  render(false);
  root.dataset['ready'] = '';
}
