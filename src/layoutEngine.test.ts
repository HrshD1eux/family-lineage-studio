import { describe, expect, it } from 'vitest';
import {
  CARD_W,
  COUPLE_GAP,
  computeTreeLayout,
  getBirthOrderBadge,
  getJunctionCountBadge,
  resolveAutoBirthOrder,
} from './layoutEngine';
import { createInitialProject, makePerson } from './sampleData';
import { addChildNode } from './treeUtils';

describe('layoutEngine', () => {
  it('computes non-overlapping horizontal coordinates for wide trees', () => {
    const project = createInitialProject();
    let root = project.paternal;
    const c1 = addChildNode(root, root.id, 'Child 1', 'son');
    const c2 = addChildNode(c1.root, root.id, 'Child 2', 'daughter');
    const c3 = addChildNode(c2.root, root.id, 'Child 3', 'son');
    root = {
      ...c3.root,
      children: c3.root.children.map((ch) => ({
        ...ch,
        spouse: makePerson('Spouse'),
      })),
    };

    const layout = computeTreeLayout(root);
    expect(layout.nodes).toHaveLength(4);
    expect(layout.maxDepth).toBe(1);
    expect(layout.connectorGroups).toHaveLength(1);
    expect(layout.connectorGroups[0].sonCount).toBe(2);
    expect(layout.connectorGroups[0].daughterCount).toBe(1);

    const childNodes = layout.nodes.filter((n) => n.depth === 1).sort((a, b) => a.x - b.x);
    for (let i = 1; i < childNodes.length; i++) {
      const prevEnd = childNodes[i - 1].x + CARD_W * 2 + COUPLE_GAP;
      expect(childNodes[i].x).toBeGreaterThan(prevEnd);
    }
  });

  it('resolves auto sibling order and gender-aware Hindi/English badges', () => {
    expect(resolveAutoBirthOrder(0, 1)).toBe('');
    expect(resolveAutoBirthOrder(0, 2)).toBe('elder');
    expect(resolveAutoBirthOrder(1, 2)).toBe('younger');
    expect(resolveAutoBirthOrder(0, 3)).toBe('eldest');
    expect(resolveAutoBirthOrder(1, 3)).toBe('middle');
    expect(resolveAutoBirthOrder(2, 3)).toBe('youngest');
    expect(resolveAutoBirthOrder(1, 4)).toBe('2nd');
    expect(resolveAutoBirthOrder(2, 4)).toBe('3rd');

    expect(getBirthOrderBadge('eldest', 'en')?.label).toBe('Eldest');
    expect(getBirthOrderBadge('none', 'en')).toBeNull();

    const sonShudh = getBirthOrderBadge('eldest', 'hi', 'shudh', undefined, { gender: 'son' });
    const daughterShudh = getBirthOrderBadge('eldest', 'hi', 'shudh', undefined, { gender: 'daughter' });
    expect(sonShudh?.isKruti).toBe(true);
    expect(daughterShudh?.isKruti).toBe(true);
    expect(sonShudh?.label).not.toBe(daughterShudh?.label);

    const customEn = getBirthOrderBadge('custom', 'en', 'casual', undefined, {
      birthOrderCustom: 'Twin A',
    });
    expect(customEn?.label).toBe('Twin A');
  });

  it('builds junction count badges only for 2+ children', () => {
    expect(getJunctionCountBadge(1, 'en')).toBeNull();
    expect(getJunctionCountBadge(3, 'en', 'casual', 2, 1)?.label).toBe('2 Sons, 1 Daughter');
    expect(getJunctionCountBadge(2, 'hi', 'shudh', 2, 0)?.isKruti).toBe(true);
  });
});
