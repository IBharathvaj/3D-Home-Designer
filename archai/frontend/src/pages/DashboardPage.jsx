import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore, useDesignStore } from '../store';
import NewDesignModal from '../components/dashboard/NewDesignModal';
import DesignCard from '../components/dashboard/DesignCard';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { designs, fetchDesigns, isLoading, deleteDesign, duplicateDesign } = useDesignStore();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchDesigns(); }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteDesign(id);
      toast.success('Design deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleDuplicate = async (id) => {
    try {
      const d = await duplicateDesign(id);
      toast.success('Design duplicated');
      navigate(`/editor/${d._id}`);
    } catch { toast.error('Failed to duplicate'); }
  };

  const filtered = designs.filter(d => filter === 'all' || d.status === filter);

  return (
    <div className={styles.page}>
      {/* Top nav */}
      <header className={styles.topbar}>
        <div className={styles.logo}>ARCH<span>AI</span></div>
        <nav className={styles.nav}>
          <span className={styles.navItem + ' ' + styles.active}>My Designs</span>
          <span className={styles.navItem}>Templates</span>
          <span className={styles.navItem}>Community</span>
        </nav>
        <div className={styles.userArea}>
          <div className={styles.userAvatar}>{user?.name?.charAt(0).toUpperCase()}</div>
          <span className={styles.userName}>{user?.name}</span>
          <button className={styles.logoutBtn} onClick={() => { logout(); navigate('/login'); }}>Sign out</button>
        </div>
      </header>

      <div className={styles.body}>
        {/* Hero + New Design */}
        <div className={styles.heroRow}>
          <div>
            <h1 className={styles.heroTitle}>Your Designs</h1>
            <p className={styles.heroSub}>
              {designs.length === 0 ? 'Create your first AI-powered 3D home design' : `${designs.length} design${designs.length !== 1 ? 's' : ''} in your workspace`}
            </p>
          </div>
          <button className={styles.newBtn} onClick={() => setShowModal(true)}>
            <span className={styles.plusIcon}>+</span>
            New Design
          </button>
        </div>

        {/* Filters */}
        {designs.length > 0 && (
          <div className={styles.filters}>
            {['all', 'draft', 'in_progress', 'completed'].map(f => (
              <button
                key={f}
                className={styles.filterBtn + (filter === f ? ' ' + styles.filterActive : '')}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All' : f === 'in_progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className={styles.loadingGrid}>
            {[1,2,3,4].map(i => <div key={i} className={styles.skeletonCard} />)}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            className={styles.emptyState}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className={styles.emptyIcon}>🏛</div>
            <h3>No designs yet</h3>
            <p>Click <strong>+ New Design</strong> to start building your dream home in 3D.</p>
            <button className={styles.newBtn} onClick={() => setShowModal(true)}>
              <span className={styles.plusIcon}>+</span>
              New Design
            </button>
          </motion.div>
        ) : (
          <motion.div
            className={styles.grid}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <AnimatePresence>
              {filtered.map((design, i) => (
                <DesignCard
                  key={design._id}
                  design={design}
                  index={i}
                  onOpen={() => navigate(`/editor/${design._id}`)}
                  onDelete={() => handleDelete(design._id, design.name)}
                  onDuplicate={() => handleDuplicate(design._id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* New Design Modal */}
      <AnimatePresence>
        {showModal && (
          <NewDesignModal
            onClose={() => setShowModal(false)}
            onCreated={(d) => navigate(`/editor/${d._id}`)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
