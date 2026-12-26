import { describe, expect, it } from 'vitest';
import { createInitialProject, makePerson } from './sampleData';
import {
  addChildNode,
  addParentAbove,
  addSiblingNode,
  countStats,
  deleteNode,
  detectLegacyLineageIssues,
  fixOlderLineageProject,
  insertParentForChildren,
  moveSibling,
  parseIndentedText,
  serializeToIndentedText,
  syncRootVillage,
} from './treeUtils';

describe('treeUtils', () => {
  it('adds children inheriting root village and syncs root village updates', () => {
    const project = createInitialProject();
    project.paternal.primary.origin = 'Hisar';
    project.paternal.primary.originKruti = 'fglkj';

    const { root: withChild, newId } = addChildNode(project.paternal, project.paternal.id, 'Mohan', 'son');
    expect(withChild.children).toHaveLength(1);
    expect(withChild.children[0].id).toBe(newId);
    expect(withChild.children[0].primary.origin).toBe('Hisar');
    expect(withChild.children[0].primary.originKruti).toBe('fglkj');

    const updatedRoot = {
      ...withChild,
      primary: { ...withChild.primary, origin: 'Bhiwani', originKruti: 'fHkokuh' },
    };
    const synced = syncRootVillage(updatedRoot, 'Hisar', 'Bhiwani', 'fglkj', 'fHkokuh');
    expect(synced.children[0].primary.origin).toBe('Bhiwani');
    expect(synced.children[0].primary.originKruti).toBe('fHkokuh');
  });

  it('inserts an ancestor above root and above inner nodes with addParentAbove', () => {
    const project = createInitialProject();
    const { root: withChild, newId: childId } = addChildNode(project.paternal, project.paternal.id, 'Sohan', 'son');

    const { root: newRoot, newId: topAncId } = addParentAbove(withChild, withChild.id);
    expect(newRoot.id).toBe(topAncId);
    expect(newRoot.children).toHaveLength(1);
    expect(newRoot.children[0].id).toBe(withChild.id);

    const { root: innerInserted, newId: midAncId } = addParentAbove(newRoot, childId);
    expect(innerInserted.children[0].children[0].id).toBe(midAncId);
    expect(innerInserted.children[0].children[0].children[0].id).toBe(childId);
  });

  it('deletes sub-branches, refuses deleting root cleanly (returns null), and reorders siblings', () => {
    const project = createInitialProject();
    const r1 = addChildNode(project.paternal, project.paternal.id, 'Elder', 'son');
    const r2 = addChildNode(r1.root, project.paternal.id, 'Younger', 'daughter');

    expect(deleteNode(r2.root, r2.root.id)).toBeNull();

    const moved = moveSibling(r2.root, r2.newId, -1);
    expect(moved.children.map((c) => c.primary.name)).toEqual(['Younger', 'Elder']);

    const pruned = deleteNode(moved, r1.newId);
    expect(pruned?.children).toHaveLength(1);
    expect(pruned?.children[0].primary.name).toBe('Younger');

    const stats = countStats(moved);
    expect(stats).toEqual({ nodes: 3, people: 4, unknown: 2, generations: 2 });
  });

  it('does NOT flag valid manual nameKruti overrides as legacy issues', () => {
    const project = createInitialProject();
    project.paternal.primary = makePerson('Ram', { nameKruti: 'jkeCustom', living: true });
    expect(detectLegacyLineageIssues(project)).toEqual([]);
  });

  it('upgrades legacy single-tree objects and preserves custom Hindi when rebuildHindi is false', () => {
    const legacySingle = {
      id: 'old-root',
      surname: 'Sharma',
      hiFont: 'kruti040',
      primary: {
        name: 'Dada Ji',
        nameKruti: 'customKruti',
        origin: 'Hisar',
      },
      children: [
        {
          id: 'old-child',
          primary: { name: 'Beta', birthOrder: 'elder' },
          children: [],
        },
      ],
    };

    const issues = detectLegacyLineageIssues(legacySingle);
    expect(issues.length).toBeGreaterThan(0);

    const fixedPreserve = fixOlderLineageProject(legacySingle, {
      rebuildHindi: false,
      resetSiblingOrderToAuto: false,
      inheritRootVillage: true,
    });
    expect(fixedPreserve.project.hiFont).toBe('raj07');
    expect(fixedPreserve.project.paternal.primary.nameKruti).toBe('customKruti');
    expect(fixedPreserve.project.paternal.children[0].primary.origin).toBe('Hisar');
    expect(fixedPreserve.project.paternal.children[0].primary.birthOrder).toBe('elder');

    const fixedRebuild = fixOlderLineageProject(legacySingle, {
      rebuildHindi: true,
      resetSiblingOrderToAuto: true,
    });
    expect(fixedRebuild.project.paternal.primary.nameKruti).toBe('');
    expect(fixedRebuild.project.paternal.children[0].primary.birthOrder).toBe('');
  });

  it('preserves matched node metadata and classifies exact DOB vs circa on outline import', () => {
    const project = createInitialProject();
    project.paternal.primary = makePerson('Root Ancestor', {
      origin: 'Hisar',
      originKruti: 'fglkj',
      nameKruti: 'customRoot',
      living: false,
      dod: '1920',
      notes: 'Family founder',
    });
    const r1 = addChildNode(project.paternal, project.paternal.id, 'Meera', 'daughter');
    const treeWithRichChild = {
      ...r1.root,
      children: [
        {
          ...r1.root.children[0],
          primary: {
            ...r1.root.children[0].primary,
            dob: '15-08-1947',
            birthTime: '06:15 AM',
            notes: 'Keep me',
          },
        },
      ],
    };

    const outline = serializeToIndentedText(treeWithRichChild);
    const reparsed = parseIndentedText(outline, 'Hisar', treeWithRichChild);

    expect(reparsed.id).toBe(treeWithRichChild.id);
    expect(reparsed.primary.nameKruti).toBe('customRoot');
    expect(reparsed.primary.dod).toBe('1920');
    expect(reparsed.primary.notes).toBe('Family founder');

    const child = reparsed.children[0].primary;
    expect(child.gender).toBe('daughter');
    expect(child.dob).toBe('15-08-1947');
    expect(child.circa).toBe('');
    expect(child.birthTime).toBe('06:15 AM');
    expect(child.notes).toBe('Keep me');
  });

  it('inserts an intermediate parent above selected children without losing siblings', () => {
    const project = createInitialProject();
    const r1 = addChildNode(project.paternal, project.paternal.id, 'Uncle', 'son');
    const r2 = addChildNode(r1.root, project.paternal.id, 'Grandson 1', 'son');
    const r3 = addChildNode(r2.root, project.paternal.id, 'Grandson 2', 'son');

    const { root: wrapped, newId: fatherId } = insertParentForChildren(
      r3.root,
      project.paternal.id,
      [r2.newId, r3.newId],
      { name: 'Forgotten Father', gender: 'son', living: true, includeSpouse: true }
    );

    expect(wrapped.children).toHaveLength(2);
    expect(wrapped.children[0].primary.name).toBe('Uncle');
    expect(wrapped.children[1].id).toBe(fatherId);
    expect(wrapped.children[1].primary.name).toBe('Forgotten Father');
    expect(wrapped.children[1].primary.living).toBe(true);
    expect(wrapped.children[1].spouse).toBeDefined();
    expect(wrapped.children[1].children.map((c) => c.primary.name)).toEqual([
      'Grandson 1',
      'Grandson 2',
    ]);
  });

  it('adds brothers and sisters directly beside a node and supports adding siblings to root', () => {
    const project = createInitialProject();
    const r1 = addChildNode(project.paternal, project.paternal.id, 'First Son', 'son');
    const r2 = addChildNode(r1.root, project.paternal.id, 'Third Son', 'son');

    // Add sister right beside First Son
    const withSis = addSiblingNode(r2.root, r1.newId, 'daughter', 'Middle Sister');
    expect(withSis.root.children.map((c) => c.primary.name)).toEqual([
      'First Son',
      'Middle Sister',
      'Third Son',
    ]);
    expect(withSis.root.children[1].primary.gender).toBe('daughter');

    // Add brother directly to root -> wraps root under an ancestor and places brother beside it
    const withRootBro = addSiblingNode(withSis.root, withSis.root.id, 'son', 'Root Brother');
    expect(withRootBro.root.id).not.toBe(withSis.root.id);
    expect(withRootBro.root.children).toHaveLength(2);
    expect(withRootBro.root.children[0].id).toBe(withSis.root.id);
    expect(withRootBro.root.children[1].id).toBe(withRootBro.newId);
    expect(withRootBro.root.children[1].primary.gender).toBe('son');
  });
});
