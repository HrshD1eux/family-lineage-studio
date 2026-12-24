export type BirthOrder =
  | ''
  | 'none'
  | 'elder'
  | 'eldest'
  | 'middle'
  | 'younger'
  | 'youngest'
  | '2nd'
  | '3rd'
  | '4th'
  | 'custom';

export type ChildGender = 'son' | 'daughter';

export interface PersonInfo {
  name: string;
  /** Editable Kruti Dev 010/011 encoded Hindi string (empty = auto-generated from name) */
  nameKruti: string;
  /** Branch child role: 'son' (default) or 'daughter' */
  gender?: ChildGender;
  dob: string;
  /** Expired / Death date (used when living is false) */
  dod?: string;
  birthTime: string;
  circa: string;
  birthOrder: BirthOrder;
  /** Custom birth-order badge label in English (when birthOrder === 'custom') */
  birthOrderCustom?: string;
  /** Custom birth-order badge label in Kruti Dev / Unicode Hindi (when birthOrder === 'custom') */
  birthOrderCustomKruti?: string;
  origin: string;
  /** Editable Kruti Dev 010/011 encoded village string (empty = auto-generated from origin) */
  originKruti: string;
  living: boolean;
  isUnknown: boolean;
  notes: string;
}

export interface TreeNode {
  id: string;
  primary: PersonInfo;
  spouse?: PersonInfo;
  children: TreeNode[];
}

export type LineageKey = 'paternal' | 'maternal';

export type LanguageMode = 'en' | 'hi';

export type HindiStyle = 'casual' | 'shudh';

export type ThemeKey = 'editorial' | 'slate' | 'forest' | 'royal';

export type PrintSize = 'A3-landscape' | 'A2-landscape' | 'A4-landscape';

export interface FamilyProject {
  version: 1;
  surname: string;
  surnameKruti: string;
  enFont?: string;
  hiFont?: string;
  hindiStyle?: HindiStyle;
  updatedAt: string;
  paternal: TreeNode;
  maternal: TreeNode;
}
