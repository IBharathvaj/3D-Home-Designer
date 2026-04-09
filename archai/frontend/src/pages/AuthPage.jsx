import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store';
import styles from './AuthPage.module.css';

export default function AuthPage({ mode }) {
  const navigate = useNavigate();
  const { login, register, isLoading, error, clearError, token } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  useEffect(() => { if (token) navigate('/'); }, [token]);
  useEffect(() => { if (error) { toast.error(error); clearError(); } }, [error]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    let ok;
    if (mode === 'login') {
      ok = await login(form.email, form.password);
    } else {
      if (!form.name.trim()) return toast.error('Please enter your name');
      ok = await register(form.name, form.email, form.password);
    }
    if (ok) { toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!'); navigate('/'); }
  };

  return (
    <div className={styles.page}>
      {/* Ambient */}
      <div className={styles.ambient1} />
      <div className={styles.ambient2} />

      <motion.div
        className={styles.card}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <div className={styles.logo}>ARCH<span>AI</span></div>
        <p className={styles.tagline}>AI-Powered 3D House Design</p>

        <h2 className={styles.heading}>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          {mode === 'register' && (
            <div className={styles.field}>
              <label>Full Name</label>
              <input
                type="text" placeholder="e.g. Arjun Sharma"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
          )}
          <div className={styles.field}>
            <label>Email</label>
            <input
              type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div className={styles.field}>
            <label>Password</label>
            <input
              type="password" placeholder="••••••••"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <button type="submit" className={styles.submitBtn} disabled={isLoading}>
            {isLoading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className={styles.switchText}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <Link to={mode === 'login' ? '/register' : '/login'}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
