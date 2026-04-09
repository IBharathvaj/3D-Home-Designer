import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { useDesignStore } from '../../store';
import styles from './LeftPanel.module.css';

const ROOM_TYPES = [
  { id: 'living', label: 'Living Room', icon: '🛋' },
  { id: 'bedroom', label: 'Bedroom', icon: '🛏' },
  { id: 'kitchen', label: 'Kitchen', icon: '🍳' },
  { id: 'bathroom', label: 'Bathroom', icon: '🚿' },
  { id: 'study', label: 'Study', icon: '📚' },
  { id: 'dining', label: 'Dining', icon: '🍽' },
  { id: 'garage', label: 'Garage', icon: '🚗' },
  { id: 'other', label: 'Other', icon: '◻' },
];

const ROOM_ICONS = ROOM_TYPES.reduce((a, r) => ({ ...a, [r.id]: r.icon }), {});

export default function LeftPanel() {
  const { currentDesign, selectedRoomId, setSelectedRoom, addRoom, deleteRoom } = useDesignStore();
  const [tab, setTab] = useState('structure');
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [newRoomType, setNewRoomType] = useState('living');

  const handleAddRoom = () => {
    const typeInfo = ROOM_TYPES.find(r => r.id === newRoomType);
    addRoom({
      id: uuidv4(),
      name: typeInfo.label,
      type: newRoomType,
      width: 4, length: 4, height: 3,
      positionX: 0, positionY: 0, positionZ: 0,
      floorMaterial: 'wood', wallMaterial: 'plaster',
      wallColor: '#F0EDE8', objects: []
    });
    setShowAddRoom(false);
    toast.success(`${typeInfo.label} added`);
  };

  const handleDeleteRoom = (e, id, name) => {
    e.stopPropagation();
    if (!window.confirm(`Remove "${name}"?`)) return;
    deleteRoom(id);
    toast.success('Room removed');
  };

  const rooms = currentDesign?.rooms || [];
  const versions = currentDesign?.versions || [];

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.title}>Scene</div>
        <div className={styles.tabs}>
          {['structure', 'versions'].map(t => (
            <button
              key={t}
              className={styles.tab + (tab === t ? ' ' + styles.tabActive : '')}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.body}>
        {tab === 'structure' && (
          <>
            <div className={styles.sectionLabel}>
              Rooms
              <button className={styles.addBtn} onClick={() => setShowAddRoom(true)} title="Add room">+</button>
            </div>

            {showAddRoom && (
              <div className={styles.addRoomBox}>
                <div className={styles.addRoomTitle}>Add Room</div>
                <select
                  className={styles.addRoomSelect}
                  value={newRoomType}
                  onChange={e => setNewRoomType(e.target.value)}
                >
                  {ROOM_TYPES.map(r => (
                    <option key={r.id} value={r.id}>{r.icon} {r.label}</option>
                  ))}
                </select>
                <div className={styles.addRoomBtns}>
                  <button className={styles.addRoomConfirm} onClick={handleAddRoom}>Add</button>
                  <button className={styles.addRoomCancel} onClick={() => setShowAddRoom(false)}>Cancel</button>
                </div>
              </div>
            )}

            {rooms.length === 0 && (
              <p className={styles.empty}>No rooms yet. Click + to add.</p>
            )}

            {rooms.map(room => (
              <div
                key={room.id}
                className={styles.item + (selectedRoomId === room.id ? ' ' + styles.itemActive : '')}
                onClick={() => setSelectedRoom(room.id)}
              >
                <span className={styles.itemIcon}>{ROOM_ICONS[room.type] || '◻'}</span>
                <div className={styles.itemInfo}>
                  <span className={styles.itemName}>{room.name}</span>
                  <span className={styles.itemMeta}>{(room.width * room.length).toFixed(0)} m²</span>
                </div>
                <button
                  className={styles.deleteBtn}
                  onClick={(e) => handleDeleteRoom(e, room.id, room.name)}
                  title="Remove room"
                >✕</button>
              </div>
            ))}
          </>
        )}

        {tab === 'versions' && (
          <>
            <div className={styles.sectionLabel}>Saved Versions</div>
            {versions.length === 0 && (
              <p className={styles.empty}>No versions saved. Use "⌚ Version" in the toolbar.</p>
            )}
            {[...versions].reverse().map((v, i) => (
              <div key={i} className={styles.versionItem}>
                <div className={styles.versionDot}/>
                <div className={styles.versionInfo}>
                  <div className={styles.versionLabel}>{v.label}</div>
                  <div className={styles.versionDate}>{new Date(v.savedAt).toLocaleString('en-IN')}</div>
                </div>
                {v.snapshot?.estimatedCost && (
                  <span className={styles.versionCost}>₹{(v.snapshot.estimatedCost/100000).toFixed(1)}L</span>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
