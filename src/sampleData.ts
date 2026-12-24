import type { FamilyProject, PersonInfo, TreeNode } from './types';

export function makePerson(
  name: string,
  overrides: Partial<PersonInfo> = {}
): PersonInfo {
  const trimmed = name.trim();
  const isUnknown =
    overrides.isUnknown ??
    (trimmed === '' || /unknown/i.test(trimmed) || trimmed === '?');
  return {
    name: trimmed || '[Unknown]',
    nameKruti: '',
    gender: overrides.gender ?? 'son',
    dob: '',
    dod: '',
    birthTime: '',
    circa: '',
    birthOrder: '',
    origin: '',
    originKruti: '',
    living: false,
    notes: '',
    ...overrides,
    isUnknown,
  };
}

export function createInitialProject(): FamilyProject {
  const paternal: TreeNode = {
    id: 'pat-gggg',
    primary: makePerson('[Unknown GGGG-Grandfather]', {
      circa: '~1860s',
      living: false,
      isUnknown: true,
    }),
    spouse: makePerson('[Unknown GGGG-Grandmother]', {
      circa: '~1860s',
      living: false,
      isUnknown: true,
    }),
    children: [],
  };

  const maternal: TreeNode = {
    id: 'mat-gggg',
    primary: makePerson('[Unknown Maternal GGGG-Grandfather]', {
      circa: '~1860s',
      living: false,
      isUnknown: true,
    }),
    spouse: makePerson('[Unknown Maternal GGGG-Grandmother]', {
      circa: '~1860s',
      living: false,
      isUnknown: true,
    }),
    children: [],
  };

  return {
    version: 1,
    surname: 'XYZ',
    surnameKruti: '',
    enFont: 'georgia',
    hiFont: 'raj07',
    hindiStyle: 'casual',
    updatedAt: new Date().toISOString(),
    paternal,
    maternal,
  };
}
