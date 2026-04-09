import { useState } from 'react';
import toast from 'react-hot-toast';
import { useDesignStore } from '../../store';
import styles from './RightPanel.module.css';

const TABS = ['Properties', 'Cost', 'Simulate', 'AI Chat'];
const TAB_IDS = ['properties', 'cost', 'simulate', 'ai'];

const MATERIALS = ['plaster', 'concrete', 'brick', 'wood', 'glass', 'marble'];
const FLOOR_MATS = ['wood', 'tile', 'marble', 'concrete', 'carpet'];
const STYLE_THEMES = ['modern', 'minimal', 'luxury', 'wooden', 'natural', 'industrial', 'traditional'];
const WALL_PRESETS = ['#F0EDE8', '#E8E0D0', '#D4C8B8', '#C8D0D8', '#D8E8D0', '#E8D8D0', '#1A1714', '#4A4440'];

export default function RightPanel() {
  const { activeTab, setActiveTab, currentDesign, selectedRoomId, updateRoom, updateCurrentDesign } = useDesignStore();
  const [aiMessages, setAiMessages] = useState([
    { role: 'ai', text: "Hello! I-m your ARCHAI design assistant. Select a room or ask me anything about your design — materials, layout optimization, cost saving tips, or style suggestions." }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [simRunning, setSimRunning] = useState(false);

  const selectedRoom = currentDesign?.rooms?.find(r => r.id === selectedRoomId);
  const rooms = currentDesign?.rooms || [];
  const totalArea = rooms.reduce((s, r) => s + (r.width || 4) * (r.length || 4), 0);
  const estimatedCost = Math.round(totalArea * 3200);

  const updateRoomProp = (key, val) => {
    if (!selectedRoom) return;
    updateRoom(selectedRoom.id, { [key]: val });
  };

  const sendAiMessage = async () => {
    const text = aiInput.trim();
    if (!text) return;
    setAiMessages(m => [...m, { role: 'user', text }]);
    setAiInput('');
    setAiLoading(true);

    // Simulate AI response (replace with real API call later)
    await new Promise(r => setTimeout(r, 800 + Math.random() * 700));
    const suggestions = [
      `For a ${currentDesign?.style || 'modern'} style, I recommend using lighter wall tones with matte finishes. This will make your ${selectedRoom?.name || 'rooms'} feel more spacious.`,
      `Your current floor plan has ${rooms.length} rooms covering ${totalArea.toFixed(0)} m². Adding a skylight to the ${selectedRoom?.name || 'living room'} could improve natural light by ~28%.`,
      `The estimated construction cost is ₹${(estimatedCost / 100000).toFixed(1)}L. You can reduce this by ~12% by switching exterior walls to textured concrete finish.`,
      `Based on your land dimensions (${currentDesign?.landWidth}m × ${currentDesign?.landLength}m), I suggest adding a courtyard in the center for improved cross-ventilation.`,
      `For energy efficiency, consider orienting the master bedroom to the east for morning sun, and using double-glazed windows on the south-facing walls.`,
    ];
    const reply = suggestions[Math.floor(Math.random() * suggestions.length)];
    setAiMessages(m => [...m, { role: 'ai', text: reply }]);
    setAiLoading(false);
  };

  const runSimulation = async () => {
    setSimRunning(true);
    await new Promise(r => setTimeout(r, 2000));
    updateCurrentDesign({
      sunlightScore: Math.round(60 + Math.random() * 35),
      ventilationScore: Math.round(55 + Math.random() * 40),
      energyScore: Math.round(50 + Math.random() * 40),
    });
    setSimRunning(false);
    toast.success('Simulation complete!');
  };

  const costBreakdown = [
    { label: 'Foundation', pct: 0.17, color: '#8A6A4A' },
    { label: 'Structure', pct: 0.28, color: '#6A8A6A' },
    { label: 'Finishes', pct: 0.22, color: '#6A7A9A' },
    { label: 'Plumbing', pct: 0.12, color: '#9A8A6A' },
    { label: 'Electrical', pct: 0.11, color: '#8A6A7A' },
    { label: 'Furniture', pct: 0.10, color: '#6A8A8A' },
  ];

  return (
    <div className={styles.panel}>
      {/* Tabs */}
      <div className={styles.tabs}>
        {TABS.map((t, i) => (
          <button
            key={TAB_IDS[i]}
            className={styles.tab + (activeTab === TAB_IDS[i] ? ' ' + styles.tabActive : '')}
            onClick={() => setActiveTab(TAB_IDS[i])}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Properties Tab */}
      {activeTab === 'properties' && (
        <div className={styles.body}>
          {!selectedRoom ? (
            <div className={styles.noSelect}>
              <div className={styles.noSelectIcon}>⊡</div>
              <p>Select a room from the left panel or 3D viewport to edit its properties.</p>
            </div>
          ) : (
            <>
              <Section title="Room">
                <PropRow label="Name">
                  <input className={styles.input} value={selectedRoom.name}
                    onChange={e => updateRoomProp('name', e.target.value)} />
                </PropRow>
                <PropRow label="Type">
                  <select className={styles.select} value={selectedRoom.type}
                    onChange={e => updateRoomProp('type', e.target.value)}>
                    {['living','bedroom','kitchen','bathroom','study','dining','garage','other'].map(t => (
                      <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                  </select>
                </PropRow>
              </Section>

              <Section title="Dimensions">
                <PropRow label="Width">
                  <input className={styles.input} type="number" min="1" max="30" step="0.1"
                    value={selectedRoom.width} onChange={e => updateRoomProp('width', +e.target.value)} />
                  <span className={styles.unit}>m</span>
                </PropRow>
                <PropRow label="Length">
                  <input className={styles.input} type="number" min="1" max="30" step="0.1"
                    value={selectedRoom.length} onChange={e => updateRoomProp('length', +e.target.value)} />
                  <span className={styles.unit}>m</span>
                </PropRow>
                <PropRow label="Height">
                  <input className={styles.input} type="number" min="2" max="6" step="0.1"
                    value={selectedRoom.height} onChange={e => updateRoomProp('height', +e.target.value)} />
                  <span className={styles.unit}>m</span>
                </PropRow>
                <PropRow label="Position X">
                  <input className={styles.input} type="number" step="0.5"
                    value={selectedRoom.positionX} onChange={e => updateRoomProp('positionX', +e.target.value)} />
                  <span className={styles.unit}>m</span>
                </PropRow>
                <PropRow label="Position Z">
                  <input className={styles.input} type="number" step="0.5"
                    value={selectedRoom.positionZ} onChange={e => updateRoomProp('positionZ', +e.target.value)} />
                  <span className={styles.unit}>m</span>
                </PropRow>
                <div className={styles.areaChip}>
                  Area: <strong>{(selectedRoom.width * selectedRoom.length).toFixed(1)} m²</strong>
                </div>
              </Section>

              <Section title="Wall Material">
                <div className={styles.matGrid}>
                  {MATERIALS.map(m => (
                    <button key={m}
                      className={styles.matBtn + (selectedRoom.wallMaterial === m ? ' ' + styles.matActive : '')}
                      onClick={() => updateRoomProp('wallMaterial', m)}
                    >{m}</button>
                  ))}
                </div>
              </Section>

              <Section title="Wall Color">
                <div className={styles.colorRow}>
                  {WALL_PRESETS.map(c => (
                    <div key={c}
                      className={styles.colorDot + (selectedRoom.wallColor === c ? ' ' + styles.colorDotActive : '')}
                      style={{ background: c }}
                      onClick={() => updateRoomProp('wallColor', c)}
                    />
                  ))}
                  <input type="color" className={styles.colorPicker}
                    value={selectedRoom.wallColor || '#F0EDE8'}
                    onChange={e => updateRoomProp('wallColor', e.target.value)} />
                </div>
              </Section>

              <Section title="Floor Material">
                <div className={styles.matGrid}>
                  {FLOOR_MATS.map(m => (
                    <button key={m}
                      className={styles.matBtn + (selectedRoom.floorMaterial === m ? ' ' + styles.matActive : '')}
                      onClick={() => updateRoomProp('floorMaterial', m)}
                    >{m}</button>
                  ))}
                </div>
              </Section>
            </>
          )}

          <Section title="Design Style">
            <div className={styles.styleGrid}>
              {STYLE_THEMES.map(s => (
                <button key={s}
                  className={styles.styleChip + (currentDesign?.style === s ? ' ' + styles.styleChipActive : '')}
                  onClick={() => { updateCurrentDesign({ style: s }); toast.success(`Style: ${s}`); }}
                >{s}</button>
              ))}
            </div>
          </Section>

          <Section title="Exterior Color">
            <div className={styles.colorRow}>
              {WALL_PRESETS.map(c => (
                <div key={c}
                  className={styles.colorDot + (currentDesign?.exteriorColor === c ? ' ' + styles.colorDotActive : '')}
                  style={{ background: c }}
                  onClick={() => updateCurrentDesign({ exteriorColor: c })}
                />
              ))}
              <input type="color" className={styles.colorPicker}
                value={currentDesign?.exteriorColor || '#E8E2D8'}
                onChange={e => updateCurrentDesign({ exteriorColor: e.target.value })} />
            </div>
          </Section>
        </div>
      )}

      {/* Cost Tab */}
      {activeTab === 'cost' && (
        <div className={styles.body}>
          <div className={styles.costCard}>
            <div className={styles.costLabel}>Total Estimate</div>
            <div className={styles.costValue}>₹{(estimatedCost / 100000).toFixed(2)}L</div>
            <div className={styles.costSub}>{totalArea.toFixed(0)} m² · {currentDesign?.style} · {currentDesign?.floors} floor{currentDesign?.floors > 1 ? 's' : ''}</div>
          </div>

          <Section title="Breakdown">
            {costBreakdown.map(item => (
              <div key={item.label} className={styles.costRow}>
                <span className={styles.costRowLabel}>{item.label}</span>
                <div className={styles.costBarWrap}>
                  <div className={styles.costBar} style={{ width: `${item.pct * 100}%`, background: item.color }} />
                </div>
                <span className={styles.costRowVal}>₹{(estimatedCost * item.pct / 100000).toFixed(1)}L</span>
              </div>
            ))}
          </Section>

          <Section title="Per Room">
            {rooms.map(r => {
              const rArea = r.width * r.length;
              const rCost = rArea * 3200;
              return (
                <div key={r.id} className={styles.costRow}>
                  <span className={styles.costRowLabel}>{r.name}</span>
                  <span className={styles.costRowMeta}>{rArea.toFixed(0)}m²</span>
                  <span className={styles.costRowVal}>₹{(rCost / 100000).toFixed(1)}L</span>
                </div>
              );
            })}
          </Section>

          <div className={styles.timeline}>
            <div className={styles.timelineTitle}>Estimated Timeline</div>
            {[
              { label: 'Foundation', months: 2, color: 'var(--green)' },
              { label: 'Structure', months: 3, color: 'var(--gold)' },
              { label: 'Interiors', months: 4, color: 'var(--blue)' },
            ].map(t => (
              <div key={t.label} className={styles.timelineRow}>
                <span>{t.label}</span>
                <div className={styles.timelineBar}><div style={{ width: `${(t.months/9)*100}%`, background: t.color, height:'100%', borderRadius: '2px' }}/></div>
                <span>{t.months} mo</span>
              </div>
            ))}
            <div className={styles.timelineTotal}>Total: ~9 months</div>
          </div>
        </div>
      )}

      {/* Simulate Tab */}
      {activeTab === 'simulate' && (
        <div className={styles.body}>
          <Section title="Scores">
            <div className={styles.scoreGrid}>
              {[
                { label: 'Sunlight', val: currentDesign?.sunlightScore || 0, color: 'var(--gold)' },
                { label: 'Ventilation', val: currentDesign?.ventilationScore || 0, color: 'var(--blue)' },
                { label: 'Energy', val: currentDesign?.energyScore || 0, color: 'var(--green)' },
              ].map(s => (
                <div key={s.label} className={styles.scoreCard}>
                  <div className={styles.scoreVal} style={{ color: s.color }}>{s.val || '—'}</div>
                  <div className={styles.scoreLabel}>{s.label}</div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Settings">
            <PropRow label="Location">
              <select className={styles.select}>
                <option>Chennai, TN</option>
                <option>Mumbai, MH</option>
                <option>Bangalore, KA</option>
                <option>Delhi, DL</option>
                <option>Hyderabad, TS</option>
              </select>
            </PropRow>
            <PropRow label="Season">
              <select className={styles.select}>
                <option>Summer (May)</option>
                <option>Monsoon (Aug)</option>
                <option>Winter (Jan)</option>
              </select>
            </PropRow>
          </Section>

          <button
            className={styles.simBtn}
            onClick={runSimulation}
            disabled={simRunning}
          >
            {simRunning ? '⟳ Running Simulation…' : '▶ Run Full Simulation'}
          </button>

          {(currentDesign?.sunlightScore > 0) && (
            <Section title="Energy Performance">
              {[
                { label: 'Solar gain', val: currentDesign.sunlightScore, color: 'var(--gold)' },
                { label: 'Air circulation', val: currentDesign.ventilationScore, color: 'var(--blue)' },
                { label: 'Insulation', val: currentDesign.energyScore, color: 'var(--green)' },
              ].map(p => (
                <div key={p.label} className={styles.perfRow}>
                  <div className={styles.perfHeader}>
                    <span>{p.label}</span>
                    <span className={styles.perfPct}>{p.val}%</span>
                  </div>
                  <div className={styles.perfBarWrap}>
                    <div className={styles.perfBar} style={{ width: `${p.val}%`, background: p.color }}/>
                  </div>
                </div>
              ))}
            </Section>
          )}
        </div>
      )}

      {/* AI Chat Tab */}
      {activeTab === 'ai' && (
        <div className={styles.aiPanel}>
          <div className={styles.aiMessages}>
            {aiMessages.map((m, i) => (
              <div key={i} className={styles.aiMsg + ' ' + (m.role === 'ai' ? styles.aiMsgBot : styles.aiMsgUser)}>
                {m.role === 'ai' && <div className={styles.aiMsgHeader}>✦ ARCHAI</div>}
                {m.role === 'user' && <div className={styles.aiMsgHeader + ' ' + styles.userHeader}>You</div>}
                <p>{m.text}</p>
              </div>
            ))}
            {aiLoading && (
              <div className={styles.aiMsg + ' ' + styles.aiMsgBot}>
                <div className={styles.aiMsgHeader}>✦ ARCHAI</div>
                <div className={styles.aiTyping}>
                  <span/><span/><span/>
                </div>
              </div>
            )}
          </div>
          <div className={styles.aiInputRow}>
            <input
              className={styles.aiInput}
              placeholder="Ask about your design…"
              value={aiInput}
              onChange={e => setAiInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendAiMessage()}
              disabled={aiLoading}
            />
            <button className={styles.aiSendBtn} onClick={sendAiMessage} disabled={aiLoading || !aiInput.trim()}>
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children, action }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ fontSize:'10px', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--stone-400)', marginBottom:'10px', display:'flex', justifyContent:'space-between' }}>
        {title}
        {action && <span style={{ color: 'var(--gold)', cursor:'pointer', letterSpacing:0, textTransform:'none' }}>{action}</span>}
      </div>
      {children}
    </div>
  );
}

function PropRow({ label, children }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'8px' }}>
      <span style={{ fontSize:'11px', color:'var(--stone-600)', width:'70px', flexShrink:0 }}>{label}</span>
      {children}
    </div>
  );
}
