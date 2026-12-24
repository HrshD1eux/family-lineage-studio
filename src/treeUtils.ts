import { makePerson } from './sampleData';
import type { PersonInfo, TreeNode } from './types';

export function uid(prefix = 'n'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function findNode(root: TreeNode, id: string): TreeNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const hit = findNode(child, id);
    if (hit) return hit;
  }
  return null;
}

export function updateNode(
  root: TreeNode,
  id: string,
  updater: (node: TreeNode) => TreeNode
): TreeNode {
  if (root.id === id) return updater(root);
  let changed = false;
  const nextChildren = root.children.map((c) => {
    const updated = updateNode(c, id, updater);
    if (updated !== c) changed = true;
    return updated;
  });
  return changed ? { ...root, children: nextChildren } : root;
}

/**
 * Adds a child below parentId, automatically inheriting GGGG-Grandparent's
 * village (root.primary.origin) as default, optional to change later.
 */
export function addChildNode(
  root: TreeNode,
  parentId: string,
  name = '[New Member]'
): { root: TreeNode; newId: string } {
  const newId = uid('p');
  const rootVillage = root.primary.origin || '';
  const rootVillageKruti = root.primary.originKruti || '';
  const child: TreeNode = {
    id: newId,
    primary: makePerson(name, {
      isUnknown: name.startsWith('['),
      living: true,
      origin: rootVillage,
      originKruti: rootVillageKruti,
    }),
    children: [],
  };
  const nextRoot = updateNode(root, parentId, (node) => ({
    ...node,
    children: [...node.children, child],
  }));
  return { root: nextRoot, newId };
}

/**
 * Propagates root GGGG-Grandparent village changes to descendants whose village
 * is empty or still equals the previous root village.
 */
export function syncRootVillage(
  root: TreeNode,
  oldOrigin: string,
  newOrigin: string,
  oldOriginKruti: string,
  newOriginKruti: string
): TreeNode {
  function walk(node: TreeNode, isRootNode: boolean): TreeNode {
    const updPerson = (p: PersonInfo): PersonInfo => {
      if (isRootNode) return p;
      const matchesOld =
        p.origin.trim() === '' || p.origin.trim() === oldOrigin.trim();
      if (!matchesOld) return p;
      const matchesOldKruti =
        p.originKruti.trim() === '' || p.originKruti.trim() === oldOriginKruti.trim();
      return {
        ...p,
        origin: newOrigin,
        originKruti: matchesOldKruti ? newOriginKruti : p.originKruti,
      };
    };
    return {
      ...node,
      primary: updPerson(node.primary),
      ...(node.spouse ? { spouse: updPerson(node.spouse) } : {}),
      children: node.children.map((c) => walk(c, false)),
    };
  }
  return walk(root, true);
}

export function addParentAbove(
  root: TreeNode,
  targetId: string
): { root: TreeNode; newId: string } {
  const newId = uid('anc');
  const rootVillage = root.primary.origin || '';
  const rootVillageKruti = root.primary.originKruti || '';
  const makeAncestor = (child: TreeNode): TreeNode => ({
    id: newId,
    primary: makePerson('[Unknown Ancestor]', {
      living: false,
      origin: rootVillage,
      originKruti: rootVillageKruti,
    }),
    spouse: makePerson('[Unknown Spouse]', {
      living: false,
      origin: rootVillage,
      originKruti: rootVillageKruti,
    }),
    children: [child],
  });

  if (root.id === targetId) {
    return { root: makeAncestor(root), newId };
  }

  function insertAbove(node: TreeNode): TreeNode {
    const nextChildren = node.children.map((c) => {
      if (c.id === targetId) {
        return makeAncestor(c);
      }
      return insertAbove(c);
    });
    return { ...node, children: nextChildren };
  }

  return { root: insertAbove(root), newId };
}

export function deleteNode(root: TreeNode, targetId: string): TreeNode | null {
  if (root.id === targetId) return null;
  const nextChildren: TreeNode[] = [];
  for (const c of root.children) {
    if (c.id === targetId) continue;
    const pruned = deleteNode(c, targetId);
    if (pruned) nextChildren.push(pruned);
  }
  return { ...root, children: nextChildren };
}

export function moveSibling(
  root: TreeNode,
  targetId: string,
  direction: -1 | 1
): TreeNode {
  const idx = root.children.findIndex((c) => c.id === targetId);
  if (idx !== -1) {
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= root.children.length) return root;
    const arr = [...root.children];
    const [item] = arr.splice(idx, 1);
    arr.splice(newIdx, 0, item);
    return { ...root, children: arr };
  }
  let changed = false;
  const nextChildren = root.children.map((c) => {
    const upd = moveSibling(c, targetId, direction);
    if (upd !== c) changed = true;
    return upd;
  });
  return changed ? { ...root, children: nextChildren } : root;
}

export function getSiblingPosition(
  root: TreeNode,
  targetId: string
): { index: number; total: number } | null {
  const idx = root.children.findIndex((c) => c.id === targetId);
  if (idx !== -1) {
    return { index: idx, total: root.children.length };
  }
  for (const c of root.children) {
    const hit = getSiblingPosition(c, targetId);
    if (hit) return hit;
  }
  return null;
}

export function countStats(root: TreeNode): {
  nodes: number;
  people: number;
  unknown: number;
  generations: number;
} {
  let nodes = 0;
  let people = 0;
  let unknown = 0;
  let maxDepth = 0;

  function walk(node: TreeNode, depth: number) {
    nodes += 1;
    maxDepth = Math.max(maxDepth, depth);
    people += 1;
    if (node.primary.isUnknown) unknown += 1;
    if (node.spouse) {
      people += 1;
      if (node.spouse.isUnknown) unknown += 1;
    }
    for (const c of node.children) walk(c, depth + 1);
  }

  walk(root, 1);
  return { nodes, people, unknown, generations: maxDepth };
}

function parsePersonChunk(raw: string, fallbackVillage: string): PersonInfo {
  const s = raw.trim();
  const metaMatch = s.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  let name = s;
  let circa = '';
  let origin = '';
  if (metaMatch) {
    name = metaMatch[1].trim();
    const meta = metaMatch[2].trim();
    const parts = meta.split(',').map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      if (/^[~?\d\-–—s]+$/i.test(part) || /^c\.\s*\d+/i.test(part)) {
        circa = part;
      } else {
        origin = origin ? `${origin}, ${part}` : part;
      }
    }
  }
  return makePerson(name || '[Unknown]', {
    circa,
    origin: origin || fallbackVillage,
  });
}

export function parseIndentedText(input: string, fallbackVillage = ''): TreeNode {
  const lines = input
    .split(/\r?\n/)
    .map((ln) => ln.replace(/\t/g, '  '))
    .filter((ln) => ln.trim().length > 0 && !ln.trim().startsWith('#'));

  if (lines.length === 0) {
    return {
      id: uid('root'),
      primary: makePerson('[Unknown GGGG-Grandfather]', { origin: fallbackVillage }),
      children: [],
    };
  }

  interface StackItem {
    indent: number;
    node: TreeNode;
  }

  const stack: StackItem[] = [];
  const roots: TreeNode[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const indent = line.search(/\S/);
    const content = line.trim();
    const plusIdx = content.indexOf(' + ');
    let primary: PersonInfo;
    let spouse: PersonInfo | undefined;

    if (plusIdx !== -1) {
      primary = parsePersonChunk(content.slice(0, plusIdx), fallbackVillage);
      spouse = parsePersonChunk(content.slice(plusIdx + 3), primary.origin || fallbackVillage);
    } else {
      primary = parsePersonChunk(content, fallbackVillage);
    }

    if (idx === 0 && primary.origin) {
      fallbackVillage = primary.origin;
    }

    const node: TreeNode = {
      id: uid('n'),
      primary,
      ...(spouse ? { spouse } : {}),
      children: [],
    };

    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }

    if (stack.length === 0) {
      roots.push(node);
    } else {
      stack[stack.length - 1].node.children.push(node);
    }
    stack.push({ indent, node });
  }

  if (roots.length === 1) return roots[0];
  return {
    id: uid('root'),
    primary: makePerson('[Unknown GGGG-Grandfather]', { origin: fallbackVillage }),
    children: roots,
  };
}

function formatPersonChunk(p: PersonInfo): string {
  const meta: string[] = [];
  if (p.dob) meta.push(p.dob);
  else if (p.circa) meta.push(p.circa);
  if (p.origin) meta.push(p.origin);
  return meta.length > 0 ? `${p.name} (${meta.join(', ')})` : p.name;
}

export function serializeToIndentedText(root: TreeNode): string {
  const out: string[] = [];
  function walk(node: TreeNode, depth: number) {
    const pad = '  '.repeat(depth);
    const line = node.spouse
      ? `${formatPersonChunk(node.primary)} + ${formatPersonChunk(node.spouse)}`
      : formatPersonChunk(node.primary);
    out.push(`${pad}${line}`);
    for (const c of node.children) walk(c, depth + 1);
  }
  walk(root, 0);
  return out.join('\n');
}
