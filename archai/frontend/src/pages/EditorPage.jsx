import { useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useDesignStore } from '../store';
import TopBar from '../components/editor/TopBar';
import Sidebar from '../components/editor/Sidebar';
import LeftPanel from '../components/editor/LeftPanel';
import Viewport3D from '../components/editor/Viewport3D';
import RightPanel from '../components/editor/RightPanel';
import StatusBar from '../components/editor/StatusBar';
import styles from './EditorPage.module.css';

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loadDesign, saveDesign, currentDesign, isLoading, isSaving } = useDesignStore();

  useEffect(() => {
    loadDesign(id).catch(() => {
      toast.error('Design not found');
      navigate('/');
    });
  }, [id]);

  // Auto-save every 60 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      if (currentDesign) {
        try { await saveDesign(); }
        catch {}
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [currentDesign]);

  // Ctrl+S to save
  const handleKeyDown = useCallback((e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      saveDesign()
        .then(() => toast.success('Saved'))
        .catch(() => toast.error('Save failed'));
    }
  }, [saveDesign]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (isLoading || !currentDesign) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingLogo}>ARCH<span>AI</span></div>
        <div className={styles.loadingBar}><div className={styles.loadingFill}/></div>
        <p>Loading design…</p>
      </div>
    );
  }

  return (
    <motion.div
      className={styles.editor}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <TopBar />
      <div className={styles.workspace}>
        <Sidebar />
        <LeftPanel />
        <Viewport3D />
        <RightPanel />
      </div>
      <StatusBar />
    </motion.div>
  );
}
