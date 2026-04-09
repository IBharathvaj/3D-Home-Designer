import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useDesignStore } from '../../store';
import styles from './NewDesignModal.module.css';

const STYLES = [
  { id: 'modern', label: 'Modern', emoji: '🏙' },
  { id: 'minimal', label: 'Minimal', emoji: '◻' },
  { id: 'luxury', label: 'Luxury', emoji: '✦' },
  { id: 'wooden', label: 'Wooden', emoji: '🪵' },
  { id: 'natural', label: 'Natural', emoji: '🌿' },
  { id: 'industrial', label: 'Industrial', emoji: '⚙' },
  { id: 'traditional', label: 'Traditional', emoji: '🏛' },
];

export default function NewDesignModal({ onClose, onCreated }) {
  const { createDesign } = useDesignStore();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    style: 'modern',
    landWidth: 20,
    landLength: 15,
    floors: 1
  });

  const handleCreate = async () => {
    if (!form.name.trim()) return toast.error('Please enter a design name');
    setIsLoading(true);
    try {
      const design = await createDesign(form);
      toast.success('Design created!');
      onCreated(design);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create design');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className={styles.modal}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <h2 className={styles.title}>New Design</h2>
            <p className={styles.sub}>Set up your project</p>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={styles.body}>
          {/* Step 1: Name + Dimensions */}
          <section className={styles.section}>
            <div className={styles.sectionTitle}>Project Details</div>
            <div className={styles.field}>
              <label>Design Name *</label>
              <input
                autoFocus
                type="text"
                placeholder="e.g. Villa Serenova, Dream Home 2025"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
              />
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label>Land Width (m)</label>
                <input type="number" min="5" max="100" value={form.landWidth}
                  onChange={e => setForm(f => ({ ...f, landWidth: +e.target.value }))} />
              </div>
              <div className={styles.field}>
                <label>Land Length (m)</label>
                <input type="number" min="5" max="100" value={form.landLength}
                  onChange={e => setForm(f => ({ ...f, landLength: +e.target.value }))} />
              </div>
              <div className={styles.field}>
                <label>Floors</label>
                <select value={form.floors} onChange={e => setForm(f => ({ ...f, floors: +e.target.value }))}>
                  {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* Style selector */}
          <section className={styles.section}>
            <div className={styles.sectionTitle}>Architecture Style</div>
            <div className={styles.styleGrid}>
              {STYLES.map(s => (
                <button
                  key={s.id}
                  className={styles.styleCard + (form.style === s.id ? ' ' + styles.styleActive : '')}
                  onClick={() => setForm(f => ({ ...f, style: s.id }))}
                >
                  <span className={styles.styleEmoji}>{s.emoji}</span>
                  <span className={styles.styleLabel}>{s.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button className={styles.createBtn} onClick={handleCreate} disabled={isLoading || !form.name.trim()}>
            {isLoading ? 'Creating…' : '✦ Create Design'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
