import { createInitialProject, makePerson } from './sampleData';
import type { BirthOrder, ChildGender, FamilyProject, PersonInfo, TreeNode } from './types';

export function uid(prefix = 'n'): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `${prefix}-${globalThis.crypto.randomUUID().slice(0, 12)}`;
  }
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

export function findParentNode(root: TreeNode, targetId: string): TreeNode | null {
  for (const child of root.children) {
    if (child.id === targetId) return root;
    const hit = findParentNode(child, targetId);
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
  name = '[New Member]',
  gender: ChildGender = 'son'
): { root: TreeNode; newId: string } {
  const newId = uid('p');
  const rootVillage = root.primary.origin || '';
  const rootVillageKruti = root.primary.originKruti || '';
  const child: TreeNode = {
    id: newId,
    primary: makePerson(name, {
      gender,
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

export interface InsertIntermediateParentOptions {
  name?: string;
  gender?: ChildGender;
  living?: boolean;
  includeSpouse?: boolean;
}

/**
 * Inserts a new intermediate parent under `parentId`, moving the specified `childIds`
 * (preserving their left-to-right order) beneath that new node.
 * Useful when grandchildren were accidentally added directly to an ancestor.
 */
export function insertParentForChildren(
  root: TreeNode,
  parentId: string,
  childIds: string[],
  opts: InsertIntermediateParentOptions = {}
): { root: TreeNode; newId: string } {
  const selectedSet = new Set(childIds);
  if (selectedSet.size === 0) {
    return { root, newId: parentId };
  }

  const parent = findNode(root, parentId);
  if (!parent || !parent.children.some((c) => selectedSet.has(c.id))) {
    return { root, newId: parentId };
  }

  const newId = uid('p');
  const rootVillage = root.primary.origin || '';
  const rootVillageKruti = root.primary.originKruti || '';
  const cleanName = (opts.name || '').trim() || '[Unknown Ancestor]';
  const living = opts.living ?? false;
  const includeSpouse = opts.includeSpouse ?? true;

  const nextRoot = updateNode(root, parentId, (node) => {
    const movedChildren: TreeNode[] = [];
    const remainingChildren: TreeNode[] = [];
    let insertIdx = -1;

    node.children.forEach((child) => {
      if (selectedSet.has(child.id)) {
        if (insertIdx === -1) insertIdx = remainingChildren.length;
        movedChildren.push(child);
      } else {
        remainingChildren.push(child);
      }
    });

    if (movedChildren.length === 0) return node;

    const newParentNode: TreeNode = {
      id: newId,
      primary: makePerson(cleanName, {
        gender: opts.gender ?? 'son',
        isUnknown: cleanName.startsWith('[') || /unknown/i.test(cleanName),
        living,
        origin: rootVillage,
        originKruti: rootVillageKruti,
      }),
      ...(includeSpouse
        ? {
            spouse: makePerson('[Unknown Spouse]', {
              living,
              origin: rootVillage,
              originKruti: rootVillageKruti,
            }),
          }
        : {}),
      children: movedChildren,
    };

    const nextChildren = [...remainingChildren];
    nextChildren.splice(insertIdx, 0, newParentNode);
    return { ...node, children: nextChildren };
  });

  return { root: nextRoot, newId };
}

/**
 * Adds a brother ('son') or sister ('daughter') directly beside `targetId`.
 * If `targetId` is the root node, wraps root under a new ancestor and places
 * the sibling alongside it.
 */
export function addSiblingNode(
  root: TreeNode,
  targetId: string,
  gender: ChildGender = 'son',
  name = '[New Member]'
): { root: TreeNode; newId: string } {
  const newId = uid('p');
  const rootVillage = root.primary.origin || '';
  const rootVillageKruti = root.primary.originKruti || '';
  const sibling: TreeNode = {
    id: newId,
    primary: makePerson(name, {
      gender,
      isUnknown: name.startsWith('['),
      living: true,
      origin: rootVillage,
      originKruti: rootVillageKruti,
    }),
    children: [],
  };

  if (root.id === targetId) {
    const ancId = uid('anc');
    const ancestor: TreeNode = {
      id: ancId,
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
      children: [root, sibling],
    };
    return { root: ancestor, newId };
  }

  const parent = findParentNode(root, targetId);
  if (!parent) {
    return { root, newId: targetId };
  }

  const nextRoot = updateNode(root, parent.id, (pNode) => {
    const idx = pNode.children.findIndex((c) => c.id === targetId);
    const nextChildren = [...pNode.children];
    nextChildren.splice(idx === -1 ? nextChildren.length : idx + 1, 0, sibling);
    return { ...pNode, children: nextChildren };
  });

  return { root: nextRoot, newId };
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

function isExactDateToken(part: string): boolean {
  return /^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}$/.test(part) || /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(part);
}

function parsePersonChunk(raw: string, fallbackVillage: string): PersonInfo {
  const s = raw.trim();
  const metaMatch = s.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  let name = s;
  let dob = '';
  let circa = '';
  let origin = '';
  if (metaMatch) {
    name = metaMatch[1].trim();
    const meta = metaMatch[2].trim();
    const parts = meta.split(',').map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      if (isExactDateToken(part)) {
        dob = part;
      } else if (/^[~?\d\-–—s]+$/i.test(part) || /^c\.\s*\d+/i.test(part)) {
        circa = part;
      } else {
        origin = origin ? `${origin}, ${part}` : part;
      }
    }
  }
  return makePerson(name || '[Unknown]', {
    dob,
    circa,
    origin: origin || fallbackVillage,
  });
}

function mergePersonMetadata(parsed: PersonInfo, prev: PersonInfo): PersonInfo {
  const sameOrigin = parsed.origin.trim().toLowerCase() === prev.origin.trim().toLowerCase();
  return {
    ...prev,
    name: parsed.name,
    isUnknown: parsed.isUnknown,
    dob: parsed.dob || (parsed.circa ? '' : prev.dob),
    circa: parsed.circa || (parsed.dob ? '' : prev.circa),
    origin: parsed.origin,
    originKruti: sameOrigin ? prev.originKruti : '',
  };
}

function preserveMetadataFromTree(parsedRoot: TreeNode, prevRoot: TreeNode): TreeNode {
  const exactMatches = new Map<string, TreeNode[]>();
  const nameMatches = new Map<string, TreeNode[]>();
  const usedNodes = new Set<TreeNode>();

  const indexTree = (node: TreeNode, depth: number) => {
    const key = node.primary.name.trim().toLowerCase();
    const exactKey = `${depth}:${key}`;
    const exactBucket = exactMatches.get(exactKey) ?? [];
    exactBucket.push(node);
    exactMatches.set(exactKey, exactBucket);

    const nameBucket = nameMatches.get(key) ?? [];
    nameBucket.push(node);
    nameMatches.set(key, nameBucket);

    for (const c of node.children) indexTree(c, depth + 1);
  };
  indexTree(prevRoot, 0);

  const takeMatch = (name: string, depth: number): TreeNode | undefined => {
    const key = name.trim().toLowerCase();
    const exactBucket = exactMatches.get(`${depth}:${key}`);
    if (exactBucket) {
      while (exactBucket.length > 0) {
        const candidate = exactBucket.shift()!;
        if (!usedNodes.has(candidate)) {
          usedNodes.add(candidate);
          return candidate;
        }
      }
    }
    const nameBucket = nameMatches.get(key);
    if (nameBucket) {
      while (nameBucket.length > 0) {
        const candidate = nameBucket.shift()!;
        if (!usedNodes.has(candidate)) {
          usedNodes.add(candidate);
          return candidate;
        }
      }
    }
    return undefined;
  };

  const walk = (node: TreeNode, depth: number): TreeNode => {
    const matched = takeMatch(node.primary.name, depth);
    const nextPrimary = matched ? mergePersonMetadata(node.primary, matched.primary) : node.primary;
    let nextSpouse = node.spouse;
    if (node.spouse && matched?.spouse) {
      const parsedSpouseKey = node.spouse.name.trim().toLowerCase();
      const prevSpouseKey = matched.spouse.name.trim().toLowerCase();
      if (parsedSpouseKey === prevSpouseKey) {
        nextSpouse = mergePersonMetadata(node.spouse, matched.spouse);
      }
    }
    return {
      id: matched?.id ?? node.id,
      primary: nextPrimary,
      ...(nextSpouse ? { spouse: nextSpouse } : {}),
      children: node.children.map((c) => walk(c, depth + 1)),
    };
  };

  return walk(parsedRoot, 0);
}

export function parseIndentedText(
  input: string,
  fallbackVillage = '',
  preserveFrom?: TreeNode
): TreeNode {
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

  let parsedRoot: TreeNode;
  if (roots.length === 1) {
    parsedRoot = roots[0];
  } else {
    parsedRoot = {
      id: uid('root'),
      primary: makePerson('[Unknown GGGG-Grandfather]', { origin: fallbackVillage }),
      children: roots,
    };
  }
  return preserveFrom ? preserveMetadataFromTree(parsedRoot, preserveFrom) : parsedRoot;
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

export interface FixLineageOptions {
  rebuildHindi?: boolean;
  resetSiblingOrderToAuto?: boolean;
  inheritRootVillage?: boolean;
}

export interface FixChangeEntry {
  id: string;
  branch: 'Settings' | 'Paternal' | 'Maternal';
  gen?: number;
  role?: 'Lineage' | 'Spouse';
  name: string;
  actions: string[];
}

export interface FixLineageSummary {
  project: FamilyProject;
  nodesRepaired: number;
  fontsUpdated: boolean;
  hindiCleared: number;
  villagesFilled: number;
  ordersReset: number;
  changes: string[];
  entries: FixChangeEntry[];
}

const VALID_HI_FONT_KEYS = new Set([
  'raj07',
  'kruti011',
  'raj04',
  'raj11',
  'raj14',
  'kruti010',
  'kruti050',
  'kruti100',
]);

const VALID_BIRTH_ORDERS = new Set<BirthOrder>([
  '',
  'none',
  'elder',
  'eldest',
  'middle',
  'younger',
  'youngest',
  '2nd',
  '3rd',
  '4th',
  'custom',
]);

function normalizePerson(raw: unknown): { person: PersonInfo; repaired: boolean } {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<PersonInfo>;
  const name = typeof src.name === 'string' && src.name.trim() ? src.name : '[Unknown]';
  const isUnknown =
    typeof src.isUnknown === 'boolean'
      ? src.isUnknown || /^\[?unknown/i.test(name.trim()) || name.trim() === '?'
      : /^\[?unknown/i.test(name.trim()) || name.trim() === '?';

  const rawOrder = (src.birthOrder ?? '') as BirthOrder;
  const birthOrder: BirthOrder = VALID_BIRTH_ORDERS.has(rawOrder) ? rawOrder : '';

  const person: PersonInfo = {
    name,
    nameKruti: typeof src.nameKruti === 'string' ? src.nameKruti : '',
    gender: src.gender === 'daughter' ? 'daughter' : 'son',
    dob: typeof src.dob === 'string' ? src.dob : '',
    dod: typeof src.dod === 'string' ? src.dod : '',
    birthTime: typeof src.birthTime === 'string' ? src.birthTime : '',
    circa: typeof src.circa === 'string' ? src.circa : '',
    birthOrder,
    ...(src.birthOrderCustom ? { birthOrderCustom: String(src.birthOrderCustom) } : {}),
    ...(src.birthOrderCustomKruti ? { birthOrderCustomKruti: String(src.birthOrderCustomKruti) } : {}),
    origin: typeof src.origin === 'string' ? src.origin : '',
    originKruti: typeof src.originKruti === 'string' ? src.originKruti : '',
    living: typeof src.living === 'boolean' ? src.living : !isUnknown,
    isUnknown,
    notes: typeof src.notes === 'string' ? src.notes : '',
  };

  const repaired =
    src.dod === undefined ||
    src.nameKruti === undefined ||
    src.originKruti === undefined ||
    src.birthTime === undefined ||
    src.isUnknown !== isUnknown ||
    rawOrder !== birthOrder;

  return { person, repaired };
}

/**
 * Inspects a parsed JSON/FTREE object for legacy schema gaps, removed fonts,
 * or stale Hindi overrides so the UI can offer a quick upgrade when opened.
 */
export function detectLegacyLineageIssues(rawObj: unknown): string[] {
  const issues: string[] = [];
  if (!rawObj || typeof rawObj !== 'object') return issues;
  const p = rawObj as Partial<FamilyProject>;

  if (!p.hiFont || ['kruti040', 'bhartiya001', 'bhartiya025'].includes(p.hiFont)) {
    issues.push('Legacy or unembedded Hindi font preset detected (upgrade to embedded RAJ 07 / Kruti Dev).');
  }
  if (!p.hindiStyle) {
    issues.push('Missing Casual / Shudh Hindi style preference.');
  }
  if (!p.paternal || !p.maternal) {
    issues.push('Single-tree older project (missing Paternal or Maternal branch).');
  }

  let missingFields = 0;
  const inspectTree = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    const n = node as Partial<TreeNode>;
    for (const key of ['primary', 'spouse'] as const) {
      const person = n[key] as Partial<PersonInfo> | undefined;
      if (!person) continue;
      if (person.dod === undefined || person.originKruti === undefined || person.nameKruti === undefined) {
        missingFields += 1;
      }
    }
    if (Array.isArray(n.children)) {
      n.children.forEach(inspectTree);
    }
  };
  inspectTree(p.paternal);
  inspectTree(p.maternal);

  if (missingFields > 0) {
    issues.push(`${missingFields} member card(s) missing newer fields (DOD, birth order, or village metadata).`);
  }
  return issues;
}

/**
 * Repairs and upgrades an older .json / .ftree project (or single-tree object)
 * to the latest Family Lineage Studio structure safely without losing user data.
 */
export function fixOlderLineageProject(
  rawObj: unknown,
  opts: FixLineageOptions = {}
): FixLineageSummary {
  const starter = createInitialProject();
  const obj = (rawObj && typeof rawObj === 'object' ? rawObj : {}) as Record<string, unknown>;
  const changes: string[] = [];
  const entries: FixChangeEntry[] = [];

  const pushEntry = (entry: FixChangeEntry) => {
    entries.push(entry);
    const prefix = entry.gen ? `G${entry.gen}${entry.role === 'Spouse' ? ' · Spouse' : ''} · ` : '';
    changes.push(`${prefix}${entry.name}: ${entry.actions.join(', ')}`);
  };

  // Support both dual {paternal, maternal} projects and very old single-tree objects {id, primary, children}
  const hasDual = Boolean(obj.paternal || obj.maternal);
  const settingActions: string[] = [];
  if (!hasDual && obj.primary) {
    settingActions.push('Upgraded single-tree format to Paternal + Maternal');
  } else if (hasDual && !obj.maternal) {
    settingActions.push('Added missing Maternal lineage branch');
  }
  const rawPaternal = hasDual ? obj.paternal : obj.primary ? obj : starter.paternal;
  const rawMaternal = hasDual && obj.maternal ? obj.maternal : starter.maternal;

  const rawHiFont = typeof obj.hiFont === 'string' ? obj.hiFont.trim() : '';
  const fontsUpdated = !rawHiFont || (!VALID_HI_FONT_KEYS.has(rawHiFont) && /^(kruti040|bhartiya)/i.test(rawHiFont));
  const hiFont = fontsUpdated ? 'raj07' : rawHiFont;
  if (fontsUpdated) {
    settingActions.push(
      rawHiFont ? `Hindi font "${rawHiFont}" → "raj07"` : 'Default Hindi font → "raj07"'
    );
  }
  const enFont = typeof obj.enFont === 'string' && obj.enFont.trim() ? obj.enFont.trim() : 'georgia';
  if (!obj.enFont) {
    settingActions.push('English font → "georgia"');
  }
  const hindiStyle = obj.hindiStyle === 'shudh' ? 'shudh' : 'casual';
  if (!obj.hindiStyle) {
    settingActions.push('Hindi wording → "casual"');
  }

  let surnameKruti = typeof obj.surnameKruti === 'string' ? obj.surnameKruti : '';
  let nodesRepaired = 0;
  let hindiCleared = 0;
  let villagesFilled = 0;
  let ordersReset = 0;

  if (opts.rebuildHindi && surnameKruti) {
    surnameKruti = '';
    hindiCleared += 1;
    settingActions.push('Rebuilt surname Hindi');
  }

  if (settingActions.length > 0) {
    pushEntry({
      id: 'settings',
      branch: 'Settings',
      name: 'Project & Typography',
      actions: settingActions,
    });
  }

  const repairTree = (rawTree: unknown, fallbackIdPrefix: string, branchLabel: 'Paternal' | 'Maternal'): TreeNode => {
    const walk = (
      rawNode: unknown,
      depth: number,
      isRoot: boolean,
      rootVillage: string,
      rootVillageKruti: string
    ): TreeNode => {
      const gen = depth + 1;
      const n = (rawNode && typeof rawNode === 'object' ? rawNode : {}) as Partial<TreeNode>;
      const id = typeof n.id === 'string' && n.id.trim() ? n.id : uid(fallbackIdPrefix);
      const idWasMissing = id !== n.id;

      const pNorm = normalizePerson(n.primary);
      const primary = pNorm.person;
      const primaryActions: string[] = [];
      if (idWasMissing) {
        nodesRepaired += 1;
        primaryActions.push('Added missing ID');
      }
      if (pNorm.repaired) {
        nodesRepaired += 1;
        primaryActions.push('Added DOD / fields');
      }

      const effectiveRootVillage = isRoot ? primary.origin.trim() : rootVillage;
      const effectiveRootVillageKruti = isRoot ? primary.originKruti.trim() : rootVillageKruti;

      const cleanPerson = (p: PersonInfo, allowOrderReset: boolean, acts: string[]): PersonInfo => {
        const next = { ...p };
        let clearedName = false;
        let clearedVillage = false;
        if (opts.rebuildHindi) {
          if (next.nameKruti) {
            next.nameKruti = '';
            hindiCleared += 1;
            clearedName = true;
          }
          if (next.originKruti) {
            next.originKruti = '';
            hindiCleared += 1;
            clearedVillage = true;
          }
          if (next.birthOrderCustomKruti) {
            next.birthOrderCustomKruti = '';
            clearedName = true;
          }
          if (clearedName && clearedVillage) acts.push('Rebuilt Hindi name & village');
          else if (clearedName) acts.push('Rebuilt Hindi name');
          else if (clearedVillage) acts.push('Rebuilt Hindi village');
        }
        if (opts.inheritRootVillage && !isRoot && !next.origin.trim() && effectiveRootVillage) {
          next.origin = effectiveRootVillage;
          if (!opts.rebuildHindi && !next.originKruti && effectiveRootVillageKruti) {
            next.originKruti = effectiveRootVillageKruti;
          }
          villagesFilled += 1;
          acts.push(`Village → ${effectiveRootVillage}`);
        }
        if (allowOrderReset && opts.resetSiblingOrderToAuto && next.birthOrder !== '' && next.birthOrder !== 'custom') {
          const prevOrder = next.birthOrder;
          next.birthOrder = '';
          ordersReset += 1;
          acts.push(`Order "${prevOrder}" → Auto`);
        }
        return next;
      };

      const fixedPrimary = cleanPerson(primary, !isRoot, primaryActions);
      if (primaryActions.length > 0) {
        pushEntry({
          id: `${branchLabel}-${id}-p`,
          branch: branchLabel,
          gen,
          role: 'Lineage',
          name: fixedPrimary.name.trim(),
          actions: primaryActions,
        });
      }

      let fixedSpouse: PersonInfo | undefined;
      if (n.spouse) {
        const spouseActions: string[] = [];
        const sNorm = normalizePerson(n.spouse);
        if (sNorm.repaired) {
          nodesRepaired += 1;
          spouseActions.push('Added DOD / fields');
        }
        fixedSpouse = cleanPerson(sNorm.person, false, spouseActions);
        if (spouseActions.length > 0) {
          pushEntry({
            id: `${branchLabel}-${id}-s`,
            branch: branchLabel,
            gen,
            role: 'Spouse',
            name: fixedSpouse.name.trim(),
            actions: spouseActions,
          });
        }
      }

      const rawChildren = Array.isArray(n.children) ? n.children : [];
      const fixedChildren = rawChildren.map((c) =>
        walk(c, depth + 1, false, effectiveRootVillage, effectiveRootVillageKruti)
      );

      return {
        id,
        primary: fixedPrimary,
        ...(fixedSpouse ? { spouse: fixedSpouse } : {}),
        children: fixedChildren,
      };
    };

    return walk(rawTree, 0, true, '', '');
  };

  const paternal = repairTree(rawPaternal, 'pat', 'Paternal');
  const maternal = repairTree(rawMaternal, 'mat', 'Maternal');

  const project: FamilyProject = {
    version: 1,
    surname: typeof obj.surname === 'string' && obj.surname.trim() ? obj.surname : 'XYZ',
    surnameKruti,
    enFont,
    hiFont,
    hindiStyle,
    updatedAt: new Date().toISOString(),
    paternal,
    maternal,
  };

  return {
    project,
    nodesRepaired,
    fontsUpdated,
    hindiCleared,
    villagesFilled,
    ordersReset,
    changes,
    entries,
  };
}
