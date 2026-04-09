import { useState } from 'react';
import styles from './Sidebar.module.css';

const NAV = [
  { id: 'layers', icon: '⬡', label: 'Layers' },
  { id: 'rooms', icon: '⌂', label: 'Rooms' },
  { id: 'objects', icon: '◫', label: 'Objects' },
  { id: 'materials', icon: '◉', label: 'Mats' },
  { id: 'lighting', icon: '☀', label: 'Light' },
];

export default function Sidebar() {
  const [active, setActive] = useState('layers');
  return (
    <nav className={styles.sidebar}>
      {NAV.map(n => (
        <button
          key={n.id}
          className={styles.btn + (active === n.id ? ' ' + styles.active : '')}
          onClick={() => setActive(n.id)}
          title={n.label}
        >
          <span className={styles.icon}>{n.icon}</span>
          <span className={styles.label}>{n.label}</span>
        </button>
      ))}
      <div className={styles.spacer}/>
      <button className={styles.btn} title="Settings">⚙</button>
    </nav>
  );
}
