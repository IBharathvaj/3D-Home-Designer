import { motion } from 'framer-motion';
import { useState } from 'react';
import styles from './DesignCard.module.css';

const STYLE_COLORS = {
  modern: '#3A5F8A', minimal: '#6B6560', luxury: '#B8965A',
  wooden: '#8A6A4A', natural: '#4A7C59', industrial: '#5A5A6A', traditional: '#7A5A4A'
};

const STATUS_LABELS = { draft: 'Draft', in_progress: 'In Progress', completed: 'Completed' };

export default function DesignCard({ design, index, onOpen, onDelete, onDuplicate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const totalArea = design.rooms?.reduce((s, r) => s + r.width * r.length, 0) || design.totalArea || 0;

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      layout
    >
      {/* Thumbnail / Preview */}
      <div className={styles.thumbnail} onClick={onOpen}>
        <div className={styles.thumbBg} style={{ background: `linear-gradient(135deg, ${STYLE_COLORS[design.style] || '#3A5F8A'}22, ${STYLE_COLORS[design.style] || '#3A5F8A'}44)` }}>
          {/* Mini house illustration */}
          <svg viewBox="0 0 200 140" className={styles.thumbSvg}>
            <rect x="30" y="80" width="140" height="55" fill={`${STYLE_COLORS[design.style]}33`} rx="2"/>
            <path d="M20 80 L100 30 L180 80 Z" fill={`${STYLE_COLORS[design.style]}55`}/>
            <rect x="45" y="92" width="35" height="43" fill="white" opacity="0.6" rx="1"/>
            <rect x="90" y="100" width="25" height="35" fill="white" opacity="0.8" rx="1"/>
            <rect x="122" y="95" width="30" height="25" fill="white" opacity="0.5" rx="1"/>
          </svg>
          <div className={styles.styleTag} style={{ background: STYLE_COLORS[design.style] || '#3A5F8A' }}>
            {design.style}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className={styles.info}>
        <div className={styles.titleRow}>
          <h3 className={styles.name} onClick={onOpen}>{design.name}</h3>
          <div className={styles.menuWrap}>
            <button className={styles.menuBtn} onClick={() => setMenuOpen(!menuOpen)}>⋯</button>
            {menuOpen && (
              <div className={styles.menu} onMouseLeave={() => setMenuOpen(false)}>
                <button onClick={() => { onOpen(); setMenuOpen(false); }}>Open Editor</button>
                <button onClick={() => { onDuplicate(); setMenuOpen(false); }}>Duplicate</button>
                <button className={styles.menuDelete} onClick={() => { onDelete(); setMenuOpen(false); }}>Delete</button>
              </div>
            )}
          </div>
        </div>

        <div className={styles.meta}>
          <span className={styles.metaItem}>
            {design.rooms?.length || 0} rooms
          </span>
          <span className={styles.metaDot}>·</span>
          <span className={styles.metaItem}>{totalArea.toFixed(0)} m²</span>
          <span className={styles.metaDot}>·</span>
          <span className={styles.metaItem}>{design.floors || 1} floor{design.floors > 1 ? 's' : ''}</span>
        </div>

        <div className={styles.bottomRow}>
          <span className={styles.status + ' ' + styles['status_' + design.status]}>
            {STATUS_LABELS[design.status] || 'Draft'}
          </span>
          {design.estimatedCost > 0 && (
            <span className={styles.cost}>₹{(design.estimatedCost / 100000).toFixed(1)}L</span>
          )}
        </div>

        <div className={styles.date}>
          {new Date(design.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>

      <button className={styles.openBtn} onClick={onOpen}>Open in Editor →</button>
    </motion.div>
  );
}
