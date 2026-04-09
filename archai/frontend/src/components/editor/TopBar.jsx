import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useDesignStore } from '../../store';
import styles from './TopBar.module.css';

const TOOLS = [
  { id: 'select', icon: '⊹', tip: 'Select (V)' },
  { id: 'move', icon: '✛', tip: 'Move (G)' },
  { id: 'rotate', icon: '↻', tip: 'Rotate (R)' },
  { id: 'scale', icon: '⤢', tip: 'Scale (S)' },
  { id: 'wall', icon: '▦', tip: 'Draw Wall (W)' },
];

export default function TopBar() {
  const navigate = useNavigate();
  const { currentDesign, saveDesign, saveVersion, isSaving, updateCurrentDesign } = useDesignStore();
  const [activeTool, setActiveTool] = useState('select');
  const [editingName, setEditingName] = useState(false);
  const [nameVal, setNameVal] = useState('');

  const handleSave = async () => {
    try { await saveDesign(); toast.success('Design saved'); }
    catch { toast.error('Save failed'); }
  };

  const handleVersion = async () => {
    const label = window.prompt('Version label (optional):', `v${new Date().toLocaleTimeString()}`);
    if (label === null) return;
    try {
      await saveVersion(label || undefined);
      toast.success('Version saved');
    } catch { toast.error('Failed to save version'); }
  };

  const handleNameSave = () => {
    if (nameVal.trim()) updateCurrentDesign({ name: nameVal.trim() });
    setEditingName(false);
  };

  return (
    <header className={styles.topbar}>
      {/* Logo */}
      <div className={styles.logo} onClick={() => navigate('/')}>ARCH<span>AI</span></div>
      <div className={styles.divider}/>

      {/* Project name */}
      {editingName ? (
        <input
          autoFocus
          className={styles.nameInput}
          value={nameVal}
          onChange={e => setNameVal(e.target.value)}
          onBlur={handleNameSave}
          onKeyDown={e => { if (e.key === 'Enter') handleNameSave(); if (e.key === 'Escape') setEditingName(false); }}
        />
      ) : (
        <div className={styles.projectName} onDoubleClick={() => { setNameVal(currentDesign?.name || ''); setEditingName(true); }}>
          <strong>{currentDesign?.name}</strong>
          <span className={styles.editHint}>double-click to rename</span>
        </div>
      )}

      {/* Tool bar */}
      <div className={styles.tools}>
        {TOOLS.map(t => (
          <button
            key={t.id}
            className={styles.toolBtn + (activeTool === t.id ? ' ' + styles.toolActive : '')}
            title={t.tip}
            onClick={() => setActiveTool(t.id)}
          >
            {t.icon}
          </button>
        ))}
      </div>

      <div className={styles.divider}/>

      {/* Right actions */}
      <div className={styles.actions}>
        <button className={styles.ghostBtn} onClick={handleVersion} title="Save version snapshot">
          ⌚ Version
        </button>
        <button className={styles.ghostBtn} onClick={handleSave} disabled={isSaving}>
          {isSaving ? '…' : '↑'} {isSaving ? 'Saving' : 'Save'}
        </button>
        <button className={styles.primaryBtn} onClick={() => toast.success('Export feature coming soon!')}>
          Export
        </button>
        <div className={styles.aiBadge} onClick={() => useDesignStore.getState().setActiveTab('ai')}>
          <div className={styles.aiDot}/>
          AI Active
        </div>
      </div>
    </header>
  );
}
