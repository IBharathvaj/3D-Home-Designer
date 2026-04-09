import { useDesignStore } from '../../store';
import styles from './StatusBar.module.css';

export default function StatusBar() {
  const { currentDesign, selectedRoomId, isSaving } = useDesignStore();
  const rooms = currentDesign?.rooms || [];
  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const totalArea = rooms.reduce((s, r) => s + (r.width || 0) * (r.length || 0), 0);
  const totalObjects = rooms.reduce((s, r) => s + (r.objects?.length || 0), 0);

  return (
    <footer className={styles.bar}>
      <div className={styles.item}>
        <div className={styles.dot + (isSaving ? ' ' + styles.dotSaving : ' ' + styles.dotReady)}/>
        <span>{isSaving ? 'Saving…' : 'Saved'}</span>
      </div>
      <div className={styles.sep}/>
      {selectedRoom ? (
        <>
          <div className={styles.item}><span className={styles.key}>Room</span><span className={styles.val}>{selectedRoom.name}</span></div>
          <div className={styles.item}><span className={styles.key}>W</span><span className={styles.val}>{selectedRoom.width}m</span></div>
          <div className={styles.item}><span className={styles.key}>L</span><span className={styles.val}>{selectedRoom.length}m</span></div>
          <div className={styles.item}><span className={styles.key}>H</span><span className={styles.val}>{selectedRoom.height}m</span></div>
          <div className={styles.item}><span className={styles.key}>Area</span><span className={styles.val}>{(selectedRoom.width * selectedRoom.length).toFixed(1)} m²</span></div>
        </>
      ) : (
        <div className={styles.item}><span>No room selected</span></div>
      )}
      <div className={styles.sep}/>
      <div className={styles.item}><span className={styles.key}>Rooms</span><span className={styles.val}>{rooms.length}</span></div>
      <div className={styles.item}><span className={styles.key}>Total Area</span><span className={styles.val}>{totalArea.toFixed(0)} m²</span></div>
      <div className={styles.item}><span className={styles.key}>Style</span><span className={styles.val}>{currentDesign?.style}</span></div>
    </footer>
  );
}
