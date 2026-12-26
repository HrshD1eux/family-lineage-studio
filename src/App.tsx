import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  EyeOff,
  FileCode2,
  FilePlus2,
  FolderOpen,
  Languages,
  Lock,
  PencilLine,
  Printer,
  Save,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { ConfirmModal, type DialogState } from './components/ConfirmModal';
import { CryptoModal } from './components/CryptoModal';
import { FixLineageModal } from './components/FixLineageModal';
import { InsertParentModal } from './components/InsertParentModal';
import { InspectorPanel } from './components/InspectorPanel';
import { TextImportModal } from './components/TextImportModal';
import { TreeCanvas } from './components/TreeCanvas';
import { decryptProject, encryptProject } from './cryptoStorage';
import { toKrutiDev } from './hindiTranslit';
import {
  DEFAULT_EN_FONT,
  DEFAULT_HI_FONT,
  EN_FONTS,
  HI_FONTS,
  THEMES,
} from './layoutEngine';
import { createInitialProject, makePerson } from './sampleData';
import { downloadTextFile, generateStandaloneSvg, printVectorPdf } from './svgExport';
import {
  addChildNode,
  addParentAbove,
  addSiblingNode,
  countStats,
  deleteNode,
  detectLegacyLineageIssues,
  findNode,
  findParentNode,
  fixOlderLineageProject,
  getSiblingPosition,
  insertParentForChildren,
  moveSibling,
  syncRootVillage,
  uid,
  updateNode,
} from './treeUtils';
import type { FixLineageOptions, FixLineageSummary, InsertIntermediateParentOptions } from './treeUtils';
import type {
  ChildGender,
  FamilyProject,
  HindiStyle,
  LanguageMode,
  LineageKey,
  PersonInfo,
  PrintSize,
  ThemeKey,
  TreeNode,
} from './types';

const AUTOSAVE_KEY = 'fls_autosave_v1';
const AUTOSAVE_PREF_KEY = 'fls_autosave_enabled_v1';

function loadAutosavePref(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    return window.localStorage.getItem(AUTOSAVE_PREF_KEY) !== 'false';
  } catch {
    return true;
  }
}

interface AutosavePayload {
  project: FamilyProject;
  lineage: LineageKey;
  selectedId: string | null;
  themeKey: ThemeKey;
  lang: LanguageMode;
  hideSensitive: boolean;
  printSize: PrintSize;
}

function loadAutosave(): AutosavePayload | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AutosavePayload>;
    if (!parsed?.project) return null;
    const normalized = fixOlderLineageProject(parsed.project).project;
    const lineage: LineageKey = parsed.lineage === 'maternal' ? 'maternal' : 'paternal';
    const validSelected =
      parsed.selectedId && findNode(normalized[lineage], parsed.selectedId)
        ? parsed.selectedId
        : normalized[lineage].id;
    return {
      project: normalized,
      lineage,
      selectedId: validSelected,
      themeKey: parsed.themeKey && parsed.themeKey in THEMES ? parsed.themeKey : 'forest',
      lang: parsed.lang === 'hi' ? 'hi' : 'en',
      hideSensitive: Boolean(parsed.hideSensitive),
      printSize: parsed.printSize || 'A3-landscape',
    };
  } catch {
    return null;
  }
}

export function App() {
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(() => loadAutosavePref());
  const savedDraft = useMemo(() => (loadAutosavePref() ? loadAutosave() : null), []);
  const [project, setProject] = useState<FamilyProject>(() => savedDraft?.project ?? createInitialProject());
  const [lineage, setLineage] = useState<LineageKey>(() => savedDraft?.lineage ?? 'paternal');
  const [selectedId, setSelectedId] = useState<string | null>(() => savedDraft?.selectedId ?? 'pat-gggg');
  const [themeKey, setThemeKey] = useState<ThemeKey>(() => savedDraft?.themeKey ?? 'forest');
  const [lang, setLang] = useState<LanguageMode>(() => savedDraft?.lang ?? 'en');
  const [hideSensitive, setHideSensitive] = useState<boolean>(() => savedDraft?.hideSensitive ?? false);
  const [printSize, setPrintSize] = useState<PrintSize>(() => savedDraft?.printSize ?? 'A3-landscape');
  const [customFontOpen, setCustomFontOpen] = useState(false);
  const [customFontDraft, setCustomFontDraft] = useState('');

  const [showTextModal, setShowTextModal] = useState(false);
  const [cryptoMode, setCryptoMode] = useState<'encrypt' | 'decrypt' | null>(null);
  const [pendingCipherText, setPendingCipherText] = useState<string | null>(null);
  const [cryptoErr, setCryptoErr] = useState<string>('');
  const [toast, setToast] = useState<string>('');
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [fixIssues, setFixIssues] = useState<string[] | null>(null);
  const [pendingFixImport, setPendingFixImport] = useState<{
    rawParsed: unknown;
    label: string;
    issues: string[];
  } | null>(null);
  const [insertParentModalState, setInsertParentModalState] = useState<{
    parentId: string;
    focusChildId?: string;
  } | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );
  const [mobileTab, setMobileTab] = useState<'tree' | 'edit'>('tree');
  const [mobileToolsOpen, setMobileToolsOpen] = useState<boolean>(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const hasMeaningfulWork = useMemo(() => {
    return (
      project.surname !== 'XYZ' ||
      project.paternal.children.length > 0 ||
      project.maternal.children.length > 0 ||
      !project.paternal.primary.isUnknown ||
      Boolean(project.paternal.primary.origin.trim()) ||
      !project.maternal.primary.isUnknown
    );
  }, [project]);

  const backGuardArmedRef = useRef(false);
  const lastBackWarnAtRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  // Debounced local auto-save + synchronous flush on pagehide so accidental Back or Refresh never loses work
  useEffect(() => {
    if (!autoSaveEnabled) return;
    const saveDraft = () => {
      try {
        const payload: AutosavePayload = {
          project,
          lineage,
          selectedId,
          themeKey,
          lang,
          hideSensitive,
          printSize,
        };
        window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota / private mode errors
      }
    };
    const timer = window.setTimeout(saveDraft, 300);
    window.addEventListener('pagehide', saveDraft);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', saveDraft);
    };
  }, [autoSaveEnabled, project, lineage, selectedId, themeKey, lang, hideSensitive, printSize]);

  // Warn on accidental refresh/close and intercept accidental first Back navigation while editing
  useEffect(() => {
    if (!autoSaveEnabled || !hasMeaningfulWork) return;

    if (!backGuardArmedRef.current) {
      try {
        window.history.pushState({ flsGuard: true }, '');
        backGuardArmedRef.current = true;
      } catch {
        // Ignore sandboxed history errors
      }
    }

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    const onPopState = () => {
      const now = Date.now();
      if (now - lastBackWarnAtRef.current < 2500) {
        backGuardArmedRef.current = false;
        return;
      }
      lastBackWarnAtRef.current = now;
      try {
        window.history.pushState({ flsGuard: true }, '');
      } catch {
        // Ignore
      }
      setToast('Draft auto-saved locally. Press Back again to leave.');
      setTimeout(() => setToast((cur) => (cur.startsWith('Draft auto-saved') ? '' : cur)), 2600);
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('popstate', onPopState);
    };
  }, [autoSaveEnabled, hasMeaningfulWork]);

  const handleToggleAutoSave = () => {
    const next = !autoSaveEnabled;
    setAutoSaveEnabled(next);
    try {
      window.localStorage.setItem(AUTOSAVE_PREF_KEY, String(next));
      if (!next) {
        window.localStorage.removeItem(AUTOSAVE_KEY);
        backGuardArmedRef.current = false;
      }
    } catch {
      // Ignore storage errors
    }
    notify(
      next
        ? 'Auto-Save & Back/Refresh guard ON.'
        : 'Auto-Save & Back/Refresh guard OFF (local draft cleared).'
    );
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeRoot = project[lineage];
  const selectedNode = useMemo(
    () => (selectedId ? findNode(activeRoot, selectedId) : null),
    [activeRoot, selectedId]
  );
  const siblingPos = useMemo(
    () => (selectedId ? getSiblingPosition(activeRoot, selectedId) : null),
    [activeRoot, selectedId]
  );
  const stats = useMemo(() => countStats(activeRoot), [activeRoot]);

  const activeEnFont = project.enFont || DEFAULT_EN_FONT;
  const activeHiFont = project.hiFont || DEFAULT_HI_FONT;
  const activeHindiStyle: HindiStyle = project.hindiStyle ?? 'casual';
  const activeFontList = lang === 'hi' ? HI_FONTS : EN_FONTS;

  const handleHindiStyleChange = (style: HindiStyle) => {
    setProject((p) => ({
      ...p,
      hindiStyle: style,
      updatedAt: new Date().toISOString(),
    }));
  };
  const currentFontValue = lang === 'hi' ? activeHiFont : activeEnFont;
  const isCustomFont = !activeFontList.some((f) => f.key === currentFontValue);

  const handleFontSelect = (val: string) => {
    if (val === '__custom__') {
      setCustomFontDraft(isCustomFont ? currentFontValue : '');
      setCustomFontOpen(true);
      return;
    }
    setCustomFontOpen(false);
    setProject((p) => ({
      ...p,
      updatedAt: new Date().toISOString(),
      ...(lang === 'hi' ? { hiFont: val } : { enFont: val }),
    }));
  };

  const applyCustomFont = () => {
    const clean = customFontDraft.trim();
    if (!clean) {
      setCustomFontOpen(false);
      return;
    }
    setProject((p) => ({
      ...p,
      updatedAt: new Date().toISOString(),
      ...(lang === 'hi' ? { hiFont: clean } : { enFont: clean }),
    }));
    setCustomFontOpen(false);
    notify(`Applied font "${clean}".`);
  };

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const setActiveRoot = (nextRoot: TreeNode) => {
    setProject((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      [lineage]: nextRoot,
    }));
  };

  const handleLineageSwitch = (next: LineageKey) => {
    setLineage(next);
    setSelectedId(project[next].id);
  };

  const handleUpdatePerson = (which: 'primary' | 'spouse', patch: Partial<PersonInfo>) => {
    if (!selectedId) return;
    const isRootPrimary = selectedId === activeRoot.id && which === 'primary';
    const oldOrigin = activeRoot.primary.origin;
    const oldOriginKruti = activeRoot.primary.originKruti;

    let nextRoot = updateNode(activeRoot, selectedId, (node) => {
      if (which === 'primary') {
        return { ...node, primary: { ...node.primary, ...patch } };
      }
      if (!node.spouse) return node;
      return { ...node, spouse: { ...node.spouse, ...patch } };
    });

    // When GGGG-Grandparent's village changes, auto-propagate to children still using the old/empty village
    if (isRootPrimary && (patch.origin !== undefined || patch.originKruti !== undefined)) {
      nextRoot = syncRootVillage(
        nextRoot,
        oldOrigin,
        nextRoot.primary.origin,
        oldOriginKruti,
        nextRoot.primary.originKruti
      );
    }

    setActiveRoot(nextRoot);
  };

  const handleAddSpouse = (targetId: string) => {
    setActiveRoot(
      updateNode(activeRoot, targetId, (node) =>
        node.spouse
          ? node
          : {
              ...node,
              spouse: makePerson('[Unknown Spouse]', {
                living: node.primary.living,
                origin: activeRoot.primary.origin,
                originKruti: activeRoot.primary.originKruti,
              }),
            }
      )
    );
    setSelectedId(targetId);
  };

  const handleRemoveSpouse = () => {
    if (!selectedId) return;
    setActiveRoot(
      updateNode(activeRoot, selectedId, (node) => {
        const rest = { ...node };
        delete rest.spouse;
        return rest;
      })
    );
  };

  const handleAddChild = (parentId: string, gender: ChildGender = 'son') => {
    const { root: nextRoot, newId } = addChildNode(activeRoot, parentId, '[New Member]', gender);
    setActiveRoot(nextRoot);
    setSelectedId(newId);
  };

  const handleAddSibling = (targetId: string, gender: ChildGender) => {
    const { root: nextRoot, newId } = addSiblingNode(activeRoot, targetId, gender);
    setActiveRoot(nextRoot);
    setSelectedId(newId);
  };

  const handleAddParentAbove = (targetId: string) => {
    const parent = findParentNode(activeRoot, targetId);
    if (parent && parent.children.length > 1) {
      setInsertParentModalState({ parentId: parent.id, focusChildId: targetId });
      return;
    }
    const { root: nextRoot, newId } = addParentAbove(activeRoot, targetId);
    setActiveRoot(nextRoot);
    setSelectedId(newId);
  };

  const handleInsertParentForChildren = (parentId: string) => {
    const parent = findNode(activeRoot, parentId);
    if (!parent || parent.children.length === 0) return;
    setInsertParentModalState({ parentId });
  };

  const handleConfirmInsertParent = (
    childIds: string[],
    opts: InsertIntermediateParentOptions
  ) => {
    if (!insertParentModalState) return;
    const { root: nextRoot, newId } = insertParentForChildren(
      activeRoot,
      insertParentModalState.parentId,
      childIds,
      opts
    );
    setActiveRoot(nextRoot);
    setSelectedId(newId);
    setInsertParentModalState(null);
    notify(`Inserted parent above ${childIds.length} child${childIds.length === 1 ? '' : 'ren'}.`);
  };

  const handleMoveSibling = (dir: -1 | 1) => {
    if (!selectedId) return;
    setActiveRoot(moveSibling(activeRoot, selectedId, dir));
  };

  const performDeleteBranch = (nodeId: string) => {
    const pruned = deleteNode(activeRoot, nodeId);
    if (pruned) {
      setActiveRoot(pruned);
      setSelectedId(pruned.id);
    }
  };

  const handleDeleteBranch = () => {
    if (!selectedId || selectedId === activeRoot.id) return;
    const targetId = selectedId;
    const target = findNode(activeRoot, targetId);
    if (target && target.children.length > 0) {
      setDialog({
        kind: 'confirm',
        title: 'Delete Branch?',
        message: `Delete "${target.primary.name}" and its ${target.children.length} direct child branch(es)?`,
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: () => performDeleteBranch(targetId),
      });
      return;
    }
    performDeleteBranch(targetId);
  };

  const performResetBlank = () => {
    const fresh = createInitialProject();
    fresh.paternal.id = uid('pat');
    fresh.maternal.id = uid('mat');
    backGuardArmedRef.current = false;
    lastBackWarnAtRef.current = 0;
    try {
      window.localStorage.removeItem(AUTOSAVE_KEY);
    } catch {
      // Ignore storage errors
    }
    setProject(fresh);
    setLineage('paternal');
    setSelectedId(fresh.paternal.id);
    notify('Reset to clean GGGG-Grandparent starter.');
  };

  const handleNewBlank = () => {
    setDialog({
      kind: 'confirm',
      title: 'Reset Family Lineage?',
      message: 'Reset to a clean GGGG-Grandparent starter node? Any unsaved changes will be cleared.',
      confirmLabel: 'Reset',
      danger: true,
      onConfirm: performResetBlank,
    });
  };

  const handleSaveJson = () => {
    const slug = (project.surname || 'family')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    downloadTextFile(
      `${slug || 'family'}-lineage.json`,
      JSON.stringify(project, null, 2),
      'application/json;charset=utf-8'
    );
    notify('Saved plain .json (store inside your encrypted VeraCrypt drive).');
  };

  const applyFixOlderLineage = (opts: FixLineageOptions): FixLineageSummary => {
    const source = pendingFixImport ? pendingFixImport.rawParsed : project;
    const res = fixOlderLineageProject(source, opts);
    setProject(res.project);
    setSelectedId(res.project[lineage].id);
    setPendingFixImport(null);
    notify(
      res.entries.length > 0
        ? `Fixed lineage (${res.entries.length} card/setting update(s)).`
        : 'Lineage is already up to date.'
    );
    return res;
  };

  const skipPendingImport = () => {
    if (pendingFixImport) {
      const normalized = fixOlderLineageProject(pendingFixImport.rawParsed, {}).project;
      setProject(normalized);
      setSelectedId(normalized[lineage].id);
      notify(`Loaded ${pendingFixImport.label} without optional repairs.`);
      setPendingFixImport(null);
    }
    setFixIssues(null);
  };

  const loadOpenedProject = (rawParsed: unknown, label: string) => {
    const issues = detectLegacyLineageIssues(rawParsed);
    if (issues.length > 0) {
      setPendingFixImport({ rawParsed, label, issues });
      setFixIssues(issues);
      notify(`Opened ${label} — review & confirm upgrades.`);
      return;
    }

    const check = fixOlderLineageProject(rawParsed);
    const hasDual = Boolean(
      rawParsed &&
        typeof rawParsed === 'object' &&
        'paternal' in rawParsed &&
        'maternal' in rawParsed
    );
    const loadedProject =
      hasDual && check.nodesRepaired === 0 && !check.fontsUpdated && check.changes.length === 0
        ? (rawParsed as FamilyProject)
        : check.project;

    setPendingFixImport(null);
    setProject(loadedProject);
    setSelectedId(loadedProject[lineage].id);
    notify(`Loaded ${label}`);
  };

  const handleFilePick: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const raw = await file.text();
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.format === 'FTREE1') {
        setPendingCipherText(raw);
        setCryptoErr('');
        setCryptoMode('decrypt');
        return;
      }
      if (parsed?.paternal || parsed?.maternal || parsed?.primary) {
        loadOpenedProject(parsed, file.name);
        return;
      }
      setDialog({
        kind: 'alert',
        title: 'Unrecognized File',
        message: 'Unrecognized file format. Choose a .json or .ftree file exported by Family Lineage Studio.',
      });
    } catch {
      setDialog({
        kind: 'alert',
        title: 'Import Error',
        message: 'Could not parse file. Make sure it is valid JSON or an encrypted .ftree archive.',
      });
    }
  };

  const handleCryptoSubmit = async (password: string) => {
    if (cryptoMode === 'encrypt') {
      try {
        const encrypted = await encryptProject(project, password);
        const slug = (project.surname || 'family')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        downloadTextFile(`${slug || 'family'}-lineage.ftree`, encrypted, 'application/json;charset=utf-8');
        setCryptoMode(null);
        notify('Saved AES-256 encrypted .ftree archive.');
      } catch (err) {
        setCryptoErr(err instanceof Error ? err.message : 'Encryption failed.');
      }
    } else if (cryptoMode === 'decrypt' && pendingCipherText) {
      try {
        const decrypted = await decryptProject(pendingCipherText, password);
        setPendingCipherText(null);
        setCryptoMode(null);
        setCryptoErr('');
        loadOpenedProject(decrypted, '.ftree archive');
      } catch {
        setCryptoErr('Incorrect passphrase or corrupted .ftree file.');
      }
    }
  };

  const handleExportSvg = () => {
    const svg = generateStandaloneSvg({
      surname: project.surname,
      surnameKruti: project.surnameKruti,
      root: activeRoot,
      themeKey,
      lang,
      hindiStyle: activeHindiStyle,
      enFont: activeEnFont,
      hiFont: activeHiFont,
      hideSensitive,
    });
    const slug = (project.surname || 'family')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    downloadTextFile(
      `${slug || 'family'}-${lineage}-${lang === 'hi' ? 'krutidev' : 'en'}.svg`,
      svg,
      'image/svg+xml;charset=utf-8'
    );
    notify(
      lang === 'hi'
        ? 'Exported Kruti/RAJ Vector .svg (editable in PageMaker/Corel/Illustrator).'
        : 'Exported layered Vector .svg (open directly in Illustrator / Affinity).'
    );
  };

  const handlePrintPdf = () => {
    const ok = printVectorPdf({
      surname: project.surname,
      surnameKruti: project.surnameKruti,
      root: activeRoot,
      themeKey,
      lang,
      hindiStyle: activeHindiStyle,
      enFont: activeEnFont,
      hiFont: activeHiFont,
      hideSensitive,
      printSize,
    });
    if (!ok) {
      setDialog({
        kind: 'alert',
        title: 'Pop-up Blocked',
        message: 'Allow pop-ups for this site in your browser settings to open the Vector PDF print preview.',
      });
    }
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        background: '#eef2f6',
      }}
    >
      {/* Top Studio Header (Responsive Light Theme) */}
      <header
        style={{
          minHeight: 50,
          minWidth: 0,
          padding: isMobile ? '6px 10px' : '6px 12px',
          background: '#ffffff',
          borderBottom: '1px solid #cbd5e1',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 6,
            flex: isMobile ? '1 1 100%' : '0 1 auto',
            justifyContent: isMobile ? 'space-between' : 'flex-start',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
              <BrandLogo size={28} variant="badge" />
            </div>

            {/* Surname + Family Lineage */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <input
                value={project.surname}
                onChange={(e) => setProject((p) => ({ ...p, surname: e.target.value }))}
                title="Family Surname (appears before Family Lineage)"
                placeholder="Surname"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 6,
                  color: '#0f172a',
                  fontSize: 12.5,
                  fontWeight: 700,
                  padding: '4px 7px',
                  width: isMobile ? 64 : 74,
                  outline: 'none',
                }}
              />
              <span style={{ fontSize: isMobile ? 12 : 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
                Family Lineage
              </span>
            </div>

            {lang === 'hi' && (
              <input
                value={project.surnameKruti || toKrutiDev(project.surname, undefined, activeHindiStyle)}
                onChange={(e) => setProject((p) => ({ ...p, surnameKruti: e.target.value }))}
                title="Surname in Kruti Dev (editable — accepts Unicode Hindi or Kruti Dev)"
                placeholder="Kruti Dev Surname"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 6,
                  color: '#0f172a',
                  fontFamily: 'Consolas, monospace',
                  fontSize: 11.5,
                  padding: '4px 7px',
                  width: isMobile ? 80 : 92,
                  outline: 'none',
                }}
              />
            )}
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileToolsOpen((v) => !v)}
              style={{
                ...toolBtnStyle,
                background: mobileToolsOpen ? '#0f766e' : '#f8fafc',
                color: mobileToolsOpen ? '#ffffff' : '#0f172a',
                borderColor: mobileToolsOpen ? '#0f766e' : '#cbd5e1',
                fontWeight: 700,
              }}
            >
              <SlidersHorizontal size={13} /> {mobileToolsOpen ? 'Close' : 'Tools'}
            </button>
          )}
        </div>

        {/* Lineage, Language & Tools (collapsible drawer on mobile) */}
        {(!isMobile || mobileToolsOpen) && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: isMobile ? 'flex-start' : 'space-between',
              gap: 6,
              width: isMobile ? '100%' : 'auto',
              flex: isMobile ? '1 1 100%' : '1 1 auto',
              paddingTop: isMobile ? 6 : 0,
              borderTop: isMobile ? '1px solid #e2e8f0' : 'none',
              maxHeight: isMobile ? '46vh' : undefined,
              overflowY: isMobile ? 'auto' : undefined,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
              <div style={pillGroupStyle}>
            {(['paternal', 'maternal'] as LineageKey[]).map((key) => {
              const active = lineage === key;
              return (
                <button
                  key={key}
                  onClick={() => handleLineageSwitch(key)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: 'none',
                    background: active ? '#0f766e' : 'transparent',
                    color: active ? '#ffffff' : '#475569',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {key}
                </button>
              );
            })}
          </div>

          <div style={pillGroupStyle} title="English (12pt) or Hindi RAJ/Kruti Dev (15pt)">
            <button
              onClick={() => {
                setCustomFontOpen(false);
                setLang('en');
              }}
              style={{
                padding: '4px 8px',
                borderRadius: 6,
                border: 'none',
                background: lang === 'en' ? '#0f172a' : 'transparent',
                color: lang === 'en' ? '#ffffff' : '#475569',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                whiteSpace: 'nowrap',
              }}
            >
              <Languages size={12} /> EN 12pt
            </button>
            <button
              onClick={() => {
                setCustomFontOpen(false);
                setLang('hi');
              }}
              style={{
                padding: '4px 8px',
                borderRadius: 6,
                border: 'none',
                background: lang === 'hi' ? '#9a3412' : 'transparent',
                color: lang === 'hi' ? '#ffffff' : '#475569',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Hindi 15pt
            </button>
          </div>
        </div>

        {/* Tools & Exports */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5 }}>
          <select
            value={themeKey}
            onChange={(e) => setThemeKey(e.target.value as ThemeKey)}
            title="Poster Color Theme"
            style={{ ...selectStyle, maxWidth: 118 }}
          >
            {Object.values(THEMES).map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            value={isCustomFont ? '__custom__' : currentFontValue}
            onChange={(e) => handleFontSelect(e.target.value)}
            title={
              lang === 'hi'
                ? 'Hindi Font (RAJ 07, Kruti Dev, Bhartiya Hindi, or Custom installed font)'
                : 'English Font (Georgia, Playfair Display, Lora, Garamond, or Custom font)'
            }
            style={{ ...selectStyle, maxWidth: 132 }}
          >
            {activeFontList.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
            {isCustomFont && <option value="__custom__">Font: {currentFontValue}</option>}
            <option value="__custom__">+ Custom Font…</option>
          </select>

          {lang === 'hi' && (
            <select
              value={activeHindiStyle}
              onChange={(e) => handleHindiStyleChange(e.target.value as HindiStyle)}
              title="Hindi Wording: Casual (सबसे बड़ा / [नाम] से छोटा / सबसे छोटा) or Shudh (ज्येष्ठ / मध्यम / कनिष्ठ)"
              style={selectStyle}
            >
              <option value="casual">Casual Hindi</option>
              <option value="shudh">Shudh Hindi</option>
            </select>
          )}

          {customFontOpen && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <input
                value={customFontDraft}
                onChange={(e) => setCustomFontDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') applyCustomFont();
                  if (e.key === 'Escape') setCustomFontOpen(false);
                }}
                placeholder={lang === 'hi' ? 'e.g. RAJ 102' : 'e.g. Cinzel'}
                autoFocus
                style={{
                  background: '#ffffff',
                  border: '1px solid #0f766e',
                  borderRadius: 6,
                  color: '#0f172a',
                  fontSize: 11.5,
                  padding: '4px 7px',
                  width: 98,
                  outline: 'none',
                }}
              />
              <button
                onClick={applyCustomFont}
                style={{ ...toolBtnStyle, background: '#0f766e', color: '#fff', borderColor: '#0f766e', padding: '4px 7px' }}
              >
                OK
              </button>
            </div>
          )}

          <button
            onClick={() => setHideSensitive((v) => !v)}
            title="Print-Safe Mode: hide DOBs, birth times & villages"
            style={{
              ...toolBtnStyle,
              borderColor: hideSensitive ? '#d97706' : '#cbd5e1',
              color: hideSensitive ? '#92400e' : '#334155',
              background: hideSensitive ? '#fef3c7' : '#f8fafc',
            }}
          >
            <EyeOff size={13} /> {hideSensitive ? 'Hidden' : 'Print-Safe'}
          </button>

          <button
            onClick={handleToggleAutoSave}
            title={
              autoSaveEnabled
                ? 'Auto-Save & Back/Refresh Protection is ON (click to disable & clear local draft)'
                : 'Auto-Save & Back/Refresh Protection is OFF (click to enable)'
            }
            style={{
              ...toolBtnStyle,
              borderColor: autoSaveEnabled ? '#99f6e4' : '#cbd5e1',
              color: autoSaveEnabled ? '#0f766e' : '#64748b',
              background: autoSaveEnabled ? '#f0fdfa' : '#f8fafc',
            }}
          >
            <Save size={13} /> {autoSaveEnabled ? 'Auto-Save: On' : 'Auto-Save: Off'}
          </button>

          <button onClick={() => setShowTextModal(true)} title="Type or paste indented text list" style={toolBtnStyle}>
            <FileCode2 size={13} /> Outline
          </button>

          <button
            onClick={() => {
              setPendingFixImport(null);
              setFixIssues(detectLegacyLineageIssues(project));
            }}
            title="Fix & upgrade older lineage files (schema, Hindi text, fonts, sibling order & villages)"
            style={toolBtnStyle}
          >
            <Wrench size={13} /> Fix Lineage
          </button>

          <button onClick={handleNewBlank} title="Reset to GGGG-Grandparent" style={toolBtnStyle}>
            <FilePlus2 size={13} /> Reset
          </button>

          <div style={{ width: 1, height: 20, background: '#cbd5e1', margin: '0 2px' }} />

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.ftree"
            onChange={handleFilePick}
            style={{ display: 'none' }}
          />
          <button onClick={() => fileInputRef.current?.click()} title="Open .json or encrypted .ftree" style={toolBtnStyle}>
            <FolderOpen size={13} /> Open
          </button>
          <button onClick={handleSaveJson} title="Save plain .json (for VeraCrypt)" style={toolBtnStyle}>
            <Download size={13} /> .JSON
          </button>
          <button
            onClick={() => {
              setCryptoErr('');
              setCryptoMode('encrypt');
            }}
            title="Save AES-256 encrypted .ftree"
            style={toolBtnStyle}
          >
            <Lock size={13} /> .FTREE
          </button>

          <div style={{ width: 1, height: 20, background: '#cbd5e1', margin: '0 2px' }} />

          <button onClick={handleExportSvg} title="Download layered Vector SVG (Kruti Dev editable in Corel/Illustrator)" style={toolBtnStyle}>
            <Download size={13} /> SVG
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <select
              value={printSize}
              onChange={(e) => setPrintSize(e.target.value as PrintSize)}
              title="PDF Paper Size"
              style={{ ...selectStyle, padding: '5px 6px' }}
            >
              <option value="A3-landscape">A3</option>
              <option value="A2-landscape">A2</option>
              <option value="A4-landscape">A4</option>
            </select>
            <button
              onClick={handlePrintPdf}
              title="Print / Save as crisp Vector PDF"
              style={{
                ...toolBtnStyle,
                background: '#0f766e',
                color: '#ffffff',
                borderColor: '#0f766e',
                fontWeight: 700,
              }}
            >
              <Printer size={13} /> Vector PDF
            </button>
          </div>
        </div>
          </div>
        )}
      </header>

      {isMobile && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            background: '#ffffff',
            borderBottom: '1px solid #cbd5e1',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={() => setMobileTab('tree')}
            style={{
              padding: '8px 10px',
              border: 'none',
              borderBottom: mobileTab === 'tree' ? '2px solid #0f766e' : '2px solid transparent',
              background: mobileTab === 'tree' ? '#f0fdfa' : '#ffffff',
              color: mobileTab === 'tree' ? '#0f766e' : '#475569',
              fontSize: 12.5,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <BrandLogo size={15} variant="glyph" /> Tree Canvas
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            style={{
              padding: '8px 10px',
              border: 'none',
              borderBottom: mobileTab === 'edit' ? '2px solid #0f766e' : '2px solid transparent',
              background: mobileTab === 'edit' ? '#f0fdfa' : '#ffffff',
              color: mobileTab === 'edit' ? '#0f766e' : '#475569',
              fontSize: 12.5,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <PencilLine size={14} /> Edit Selected
          </button>
        </div>
      )}

      {/* Main Workspace */}
      <main style={{ flex: 1, display: 'flex', minWidth: 0, minHeight: 0, overflow: 'hidden', position: 'relative' }}>
        {(!isMobile || mobileTab === 'tree') && (
          <TreeCanvas
            surname={project.surname}
            surnameKruti={project.surnameKruti}
            lineage={lineage}
            root={activeRoot}
            themeKey={themeKey}
            lang={lang}
            hindiStyle={activeHindiStyle}
            enFont={activeEnFont}
            hiFont={activeHiFont}
            hideSensitive={hideSensitive}
            selectedId={selectedId}
            isMobile={isMobile}
            onOpenInspector={() => setMobileTab('edit')}
            onSelect={setSelectedId}
            onAddChild={handleAddChild}
            onAddSibling={handleAddSibling}
            onAddParent={handleAddParentAbove}
            onAddSpouse={handleAddSpouse}
          />
        )}

        {(!isMobile || mobileTab === 'edit') && (
          <InspectorPanel
            node={selectedNode}
            isRoot={selectedNode?.id === activeRoot.id}
            rootVillage={activeRoot.primary.origin}
            lang={lang}
            hindiStyle={activeHindiStyle}
            hiFont={activeHiFont}
            siblingPos={siblingPos}
            stats={stats}
            isMobile={isMobile}
            onCloseMobile={() => setMobileTab('tree')}
            onUpdatePerson={handleUpdatePerson}
            onAddSpouse={() => selectedNode && handleAddSpouse(selectedNode.id)}
            onRemoveSpouse={handleRemoveSpouse}
            onAddChild={(gender) => selectedNode && handleAddChild(selectedNode.id, gender)}
            onAddSibling={(gender) => selectedNode && handleAddSibling(selectedNode.id, gender)}
            onAddParentAbove={() => selectedNode && handleAddParentAbove(selectedNode.id)}
            onInsertParentForChildren={() =>
              selectedNode && handleInsertParentForChildren(selectedNode.id)
            }
            onMoveSibling={handleMoveSibling}
            onDeleteBranch={handleDeleteBranch}
          />
        )}

        {toast && (
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#ffffff',
              color: '#0f766e',
              border: '1px solid #14b8a6',
              padding: '7px 14px',
              borderRadius: 9,
              fontSize: 12,
              fontWeight: 700,
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.14)',
              maxWidth: '90vw',
              textAlign: 'center',
              zIndex: 40,
            }}
          >
            {toast}
          </div>
        )}
      </main>

      <footer
        style={{
          padding: isMobile ? '5px 10px' : '5px 14px',
          background: '#ffffff',
          borderTop: '1px solid #cbd5e1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11.5,
          fontWeight: 600,
          color: '#475569',
          letterSpacing: '0.02em',
          flexShrink: 0,
        }}
      >
        <span>
          Made By{' '}
          <a
            href="https://hrshd1eux.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: '#0f766e',
              fontWeight: 700,
              textDecoration: 'underline',
              textUnderlineOffset: '2px',
            }}
          >
            HrshD1eux Studio
          </a>
        </span>
      </footer>

      {showTextModal && (
        <TextImportModal
          lineage={lineage}
          root={activeRoot}
          onApply={(nextRoot) => {
            setActiveRoot(nextRoot);
            setSelectedId(nextRoot.id);
            notify('Updated tree from indented outline.');
          }}
          onClose={() => setShowTextModal(false)}
        />
      )}

      {cryptoMode && (
        <CryptoModal
          mode={cryptoMode}
          errorMsg={cryptoErr}
          onSubmit={handleCryptoSubmit}
          onClose={() => {
            setCryptoMode(null);
            setPendingCipherText(null);
            setCryptoErr('');
          }}
        />
      )}

      {fixIssues !== null && (
        <FixLineageModal
          detectedIssues={fixIssues}
          hasLegacyIssues={fixIssues.length > 0}
          onApply={applyFixOlderLineage}
          onSkip={skipPendingImport}
          onClose={() => {
            if (pendingFixImport) {
              notify(`Cancelled opening ${pendingFixImport.label}.`);
            }
            setFixIssues(null);
            setPendingFixImport(null);
          }}
        />
      )}

      {insertParentModalState && (() => {
        const parentNode = findNode(activeRoot, insertParentModalState.parentId);
        if (!parentNode || parentNode.children.length === 0) return null;
        return (
          <InsertParentModal
            parentName={parentNode.primary.name}
            candidates={parentNode.children}
            initialSelectedIds={parentNode.children.map((c) => c.id)}
            focusChildId={insertParentModalState.focusChildId}
            onConfirm={handleConfirmInsertParent}
            onClose={() => setInsertParentModalState(null)}
          />
        );
      })()}

      {dialog && <ConfirmModal dialog={dialog} onClose={() => setDialog(null)} />}
    </div>
  );
}

const pillGroupStyle: React.CSSProperties = {
  display: 'inline-flex',
  background: '#f1f5f9',
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  padding: 2,
  gap: 2,
};

const toolBtnStyle: React.CSSProperties = {
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  color: '#334155',
  borderRadius: 7,
  padding: '5px 8px',
  fontSize: 11.5,
  fontWeight: 600,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  whiteSpace: 'nowrap',
};

const selectStyle: React.CSSProperties = {
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  color: '#0f172a',
  borderRadius: 7,
  padding: '5px 7px',
  fontSize: 11.5,
  fontWeight: 600,
  cursor: 'pointer',
  outline: 'none',
};

export default App;
