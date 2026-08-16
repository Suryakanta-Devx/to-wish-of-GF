import { useState, useEffect, useRef } from 'react';
import { CONFIG } from '../config';

export function MemoryGarden({ onAllOpened }) {
  const [openedIds, setOpenedIds] = useState(new Set());
  const [activeMemory, setActiveMemory] = useState(null);
  const [allOpened, setAllOpened] = useState(false);
  const [petalBursts, setPetalBursts] = useState({}); // id → true when petal burst active
  const tiltRefs = useRef({});

  const positions = [
    { left: '15%', top: '50%' },
    { left: '35%', top: '35%' },
    { left: '55%', top: '55%' },
    { left: '72%', top: '40%' },
    { left: '82%', top: '62%' },
  ];

  const openMemory = (memory) => {
    setActiveMemory(memory);
    setOpenedIds(prev => {
      const next = new Set(prev);
      next.add(memory.id);
      if (next.size >= CONFIG.memories.length) {
        setAllOpened(true);
      }
      return next;
    });
    // Trigger petal burst
    setPetalBursts(b => ({ ...b, [memory.id]: true }));
    setTimeout(() => setPetalBursts(b => ({ ...b, [memory.id]: false })), 1000);
  };

  const closeModal = () => setActiveMemory(null);

  useEffect(() => {
    if (allOpened) {
      setTimeout(() => onAllOpened?.(), 1500);
    }
  }, [allOpened]);

  // 3D tilt on hover
  const handleMouseMove = (e, id) => {
    const btn = tiltRefs.current[id];
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    btn.style.transform = `perspective(300px) rotateX(${-dy * 15}deg) rotateY(${dx * 15}deg) scale(1.12) translateY(-8px)`;
  };

  const handleMouseLeave = (id) => {
    const btn = tiltRefs.current[id];
    if (!btn) return;
    btn.style.transform = '';
  };

  return (
    <>
      <div className="memory-header">
        <h2 className="memory-title">✨ The Memory Garden</h2>
        <p className="memory-subtitle">Click each flower to unlock a memory</p>
      </div>

      <div className="memory-garden-area">
        {CONFIG.memories.map((memory, i) => (
          <div
            key={memory.id}
            style={{
              position: 'absolute',
              left: positions[i % positions.length].left,
              top: positions[i % positions.length].top,
            }}
          >
            <button
              ref={el => tiltRefs.current[memory.id] = el}
              className={`memory-flower-btn ${openedIds.has(memory.id) ? 'opened' : ''}`}
              style={{
                animationDelay: `${i * 0.5}s`,
                color: memory.color,
                transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease',
                position: 'relative',
              }}
              onClick={() => openMemory(memory)}
              onMouseMove={(e) => handleMouseMove(e, memory.id)}
              onMouseLeave={() => handleMouseLeave(memory.id)}
            >
              <span className="memory-flower-icon">{memory.flower}</span>
              <span className="memory-flower-label">
                {openedIds.has(memory.id) ? '✓ opened' : `Memory #0${memory.id}`}
              </span>

              {/* Petal burst on open */}
              {petalBursts[memory.id] && (
                <span className="petal-burst" aria-hidden="true">
                  {['🌸', '✨', '🌸', '💕', '✨', '🌸', '💕', '✨'].map((p, j) => (
                    <span
                      key={j}
                      className="petal-burst-piece"
                      style={{ '--pdir': `${(j / 8) * 360}deg`, '--pdist': `${50 + Math.random() * 30}px` }}
                    >{p}</span>
                  ))}
                </span>
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Memory modal */}
      {activeMemory && (
        <div className="memory-modal-overlay" onClick={closeModal}>
          <div className="memory-modal modal-blur-reveal" onClick={e => e.stopPropagation()}>
            <span className="modal-flower-icon">{activeMemory.flower}</span>
            <div className="modal-number">Memory #{String(activeMemory.id).padStart(2, '0')}</div>
            <h3 className="modal-title">{activeMemory.title}</h3>
            <p className="modal-message">{activeMemory.message}</p>
            <div className="modal-date">📅 {activeMemory.date}</div>
            <button className="modal-close modal-fold-close" onClick={closeModal}>
              Close ✕
            </button>
          </div>
        </div>
      )}

      {allOpened && !activeMemory && (
        <div
          className="all-opened-hint"
          onClick={() => onAllOpened?.()}
          style={{ cursor: 'none' }}
        >
          All memories unlocked ✨ Click to continue the journey →
        </div>
      )}
    </>
  );
}

export default MemoryGarden;
