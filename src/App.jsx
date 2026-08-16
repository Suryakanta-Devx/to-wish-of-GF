import { useState, useEffect, useRef, useCallback } from 'react';
import { CursorTrail } from './components/CursorTrail';
import { GlowingOrb } from './components/GlowingOrb';
import { FlowerCanvas } from './components/FlowerCanvas';
import { UniverseCanvas, CakeCanvas, FinalCanvas } from './components/SceneCanvases';
import { MemoryGarden } from './components/MemoryGarden';
import { AuroraBackground } from './components/AuroraBackground';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { CONFIG } from './config';

// ---- SCENE IDs ----
const SCENES = {
  MYSTERY: 'mystery',
  FLOWERS: 'flowers',
  MESSAGE: 'message',
  UNIVERSE: 'universe',
  CAKE: 'cake',
  MEMORY: 'memory',
  FINAL: 'final',
};

// ---- TYPEWRITER HOOK ----
function useTypewriter(text, speed = 50, startDelay = 0, enabled = true) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    setDisplayed('');
    setDone(false);
    let i = 0;
    const startTimer = setTimeout(() => {
      const timer = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(timer);
          setDone(true);
        }
      }, speed);
      return () => clearInterval(timer);
    }, startDelay);
    return () => clearTimeout(startTimer);
  }, [text, speed, startDelay, enabled]);

  return { displayed, done };
}

// ---- PER-LINE TYPEWRITER HOOK ----
function useLineTypewriter(lines, speed = 45, lineDelay = 600, enabled = true) {
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled) { setLineIndex(0); setCharIndex(0); setDone(false); return; }
    setLineIndex(0); setCharIndex(0); setDone(false);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || done) return;
    if (lineIndex >= lines.length) { setDone(true); return; }
    const line = lines[lineIndex];
    if (charIndex < line.length) {
      const t = setTimeout(() => setCharIndex(c => c + 1), speed);
      return () => clearTimeout(t);
    } else if (lineIndex < lines.length - 1) {
      const t = setTimeout(() => { setLineIndex(l => l + 1); setCharIndex(0); }, lineDelay);
      return () => clearTimeout(t);
    } else {
      setDone(true);
    }
  }, [enabled, lineIndex, charIndex, lines, speed, lineDelay, done]);

  const displayedLines = lines.map((line, i) => {
    if (i < lineIndex) return line;
    if (i === lineIndex) return line.slice(0, charIndex);
    return '';
  });

  return { displayedLines, lineIndex, done };
}

// ---- MORPHING WIPE TRANSITION ----
function WipeTransition({ active, originX, originY, onDone }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = window.innerWidth;
    const h = canvas.height = window.innerHeight;
    const maxR = Math.sqrt(w * w + h * h);
    let r = 0;
    let done = false;

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      r = Math.min(r + maxR * 0.06, maxR);
      ctx.save();
      ctx.fillStyle = '#020408';
      ctx.beginPath();
      ctx.arc(originX || w / 2, originY || h / 2, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (r >= maxR && !done) {
        done = true;
        onDone?.();
      }
      if (r < maxR) animRef.current = requestAnimationFrame(render);
    };
    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [active, originX, originY, onDone]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100vw', height: '100vh',
        zIndex: 500,
        pointerEvents: 'none',
      }}
    />
  );
}

// ---- CAKE COMPONENT ----
function BirthdayCake() {
  const candles = [
    { color: '#ff6b9d', left: '38%' },
    { color: '#c084fc', left: '50%' },
    { color: '#ffd700', left: '62%' },
  ];

  return (
    <div className="cake-stage" style={{ marginBottom: '2rem' }}>
      {/* Layer 2 (top) */}
      <div
        className="cake-layer2"
        style={{ height: '70px', bottom: '98px', zIndex: 3 }}
      >
        <div className="cake-cream" />
        {['20%', '50%', '80%'].map((l, i) => (
          <span
            key={i}
            className="strawberry"
            style={{ left: l, animationDelay: `${2.8 + i * 0.2}s`, top: '-20px' }}
          >🍓</span>
        ))}
        {candles.map((c, i) => (
          <div key={i} style={{ position: 'absolute', bottom: '100%', left: c.left, transform: 'translateX(-50%)', zIndex: 5 }}>
            <div
              className="candle-birthday"
              style={{
                background: `linear-gradient(to bottom, ${c.color}aa, ${c.color})`,
                animationDelay: `${3.2 + i * 0.15}s`,
                height: '35px', width: '8px',
              }}
            />
            <div style={{
              width: '10px', height: '24px',
              position: 'absolute', bottom: '35px', left: '-1px',
              opacity: 0,
              animation: `fadeIn 0.5s ease ${3.5 + i * 0.15}s forwards`,
            }}>
              <div style={{
                width: '10px', height: '22px',
                background: 'radial-gradient(ellipse at bottom, #fff 0%, #fbbf24 40%, #f97316 70%, transparent 100%)',
                borderRadius: '50% 50% 30% 30%',
                filter: 'blur(0.5px)',
                animation: 'flameFlicker 0.3s ease-in-out infinite alternate',
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Layer 1 (base) */}
      <div className="cake-base" style={{ height: '90px', bottom: '10px', zIndex: 2 }}>
        <div className="cake-cream" />
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute', bottom: '8px',
              left: `${10 + i * 11}%`,
              width: '8px', height: '8px',
              borderRadius: '50%',
              background: i % 2 === 0 ? '#ff6b9d' : '#c084fc',
              opacity: 0,
              animation: `fadeIn 0.3s ease ${2.8 + i * 0.05}s forwards`,
              boxShadow: `0 0 8px ${i % 2 === 0 ? '#ff6b9d' : '#c084fc'}`,
            }}
          />
        ))}
      </div>

      {/* Plate */}
      <div className="cake-plate" style={{ zIndex: 1 }} />
    </div>
  );
}

// ---- CANDLE (Universe scene) ----
function Candle({ blown, onBlow }) {
  return (
    <div className="candle-wrapper">
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {!blown && (
          <div className={`candle-flame ${blown ? 'blown' : ''}`}>
            <div />
          </div>
        )}
        {blown && (
          <div style={{
            width: '20px', height: '30px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: 0, animation: 'fadeIn 0.5s ease 0.5s forwards',
          }}>
            <span style={{ fontSize: '1.2rem' }}>💨</span>
          </div>
        )}
        <div className="candle-body">
          <div className="candle-wick" />
        </div>
      </div>
    </div>
  );
}

// ============================================
// MAIN APP — SCENE MANAGER
// ============================================
function App() {
  const [scene, setScene] = useState(SCENES.MYSTERY);
  const [prevScene, setPrevScene] = useState(null);
  const [transitioning, setTransitioning] = useState(false);
  const [wipeActive, setWipeActive] = useState(false);
  const [wipeOrigin, setWipeOrigin] = useState({ x: null, y: null });
  const [nextSceneQueue, setNextSceneQueue] = useState(null);

  // Scene-specific state
  const [orbCaught, setOrbCaught] = useState(false);
  const [flowerCount, setFlowerCount] = useState(0);
  const [heartFormed, setHeartFormed] = useState(false);
  const [heartTextVisible, setHeartTextVisible] = useState(false);
  const [candleBlown, setCandleBlown] = useState(false);
  const [wishExploded, setWishExploded] = useState(false);

  const goTo = useCallback((nextScene, e) => {
    if (transitioning) return;
    setTransitioning(true);
    // Get click origin for wipe
    const ox = e?.clientX ?? window.innerWidth / 2;
    const oy = e?.clientY ?? window.innerHeight / 2;
    setWipeOrigin({ x: ox, y: oy });
    setWipeActive(true);
    setNextSceneQueue(nextScene);
  }, [transitioning]);

  const handleWipeDone = useCallback(() => {
    if (nextSceneQueue) {
      setPrevScene(scene);
      setScene(nextSceneQueue);
      setNextSceneQueue(null);
      setTimeout(() => {
        setPrevScene(null);
        setWipeActive(false);
        setTransitioning(false);
      }, 300);
    }
  }, [nextSceneQueue, scene]);

  // Mystery typewriter lines
  const line1 = useTypewriter('Someone has left something for you…', 55, 1000, scene === SCENES.MYSTERY);
  const line2 = useTypewriter('But first… follow the light 🌙', 55, 3500, scene === SCENES.MYSTERY);

  // Message scene — per-line typewriter
  const msgLines = CONFIG.personalMessage.split('\n');
  const msgTyper = useLineTypewriter(msgLines, 40, 500, scene === SCENES.MESSAGE);

  // Flower scene
  const handleHeartFormed = useCallback(() => {
    setHeartFormed(true);
    setTimeout(() => setHeartTextVisible(true), 800);
  }, []);

  // Candle blow
  const handleWishMade = useCallback(() => {
    setWishExploded(true);
    setTimeout(() => goTo(SCENES.CAKE), 1500);
  }, [goTo]);

  const blowCandle = useCallback(() => {
    setCandleBlown(true);
    setTimeout(handleWishMade, 700);
  }, [handleWishMade]);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <CursorTrail />

      {/* Morphing wipe transition */}
      <WipeTransition
        active={wipeActive}
        originX={wipeOrigin.x}
        originY={wipeOrigin.y}
        onDone={handleWipeDone}
      />

      {/* ===== SCENE 1: MYSTERY ===== */}
      {(scene === SCENES.MYSTERY || prevScene === SCENES.MYSTERY) && (
        <>
          {/* Aurora borealis background */}
          {scene === SCENES.MYSTERY && <AuroraBackground />}

          {/* Orb at z=5, behind text overlay at z=20 */}
          <div style={{ position: 'fixed', inset: 0, zIndex: 5 }}>
            <GlowingOrb onCatch={() => {
              setOrbCaught(true);
              setTimeout(() => goTo(SCENES.FLOWERS), 600);
            }} />
          </div>

          <div
            className={`scene scene-mystery ${scene === SCENES.MYSTERY ? 'active' : ''} ${prevScene === SCENES.MYSTERY ? 'exiting' : ''}`}
            style={{ zIndex: 20, pointerEvents: 'none', background: 'transparent' }}
          >
            <div className="mystery-text-container">
              {line1.displayed && (
                <p className="mystery-title">
                  {line1.displayed}
                  {!line1.done && <span className="typewriter-cursor">|</span>}
                </p>
              )}
              {line1.done && line2.displayed && (
                <p className="mystery-subtitle">
                  {line2.displayed}
                  {!line2.done && <span className="typewriter-cursor">|</span>}
                </p>
              )}
              {line1.done && line2.done && (
                <p className="click-hint">✨ click the glowing light to begin</p>
              )}
            </div>
          </div>
        </>
      )}

      {/* ===== SCENE 2: FLOWER AWAKENING ===== */}
      {(scene === SCENES.FLOWERS || prevScene === SCENES.FLOWERS) && (
        <>
          <FlowerCanvas
            onHeartFormed={handleHeartFormed}
            flowerCount={flowerCount}
            setFlowerCount={setFlowerCount}
          />

          <div
            className={`scene scene-flowers ${scene === SCENES.FLOWERS ? 'active' : ''} ${prevScene === SCENES.FLOWERS ? 'exiting' : ''}`}
            style={{ zIndex: 20, pointerEvents: 'none' }}
          >
            {!heartFormed && flowerCount === 0 && (
              <p className="flower-instruction visible">
                Click on the glowing spots to grow flowers 🌱
              </p>
            )}
            {!heartFormed && flowerCount > 0 && flowerCount < 6 && (
              <p className="flower-instruction visible">
                {6 - flowerCount} more flower{6 - flowerCount !== 1 ? 's' : ''}… ✨
              </p>
            )}
            {heartTextVisible && (
              <p className="flower-story-text">
                Every flower carries a little piece of your story… 🌸
              </p>
            )}
          </div>

          {heartFormed && (
            <div
              style={{
                position: 'fixed', inset: 0, zIndex: 25,
                display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                paddingBottom: '8vh',
                pointerEvents: heartTextVisible ? 'all' : 'none',
              }}
            >
              {heartTextVisible && (
                <button
                  className="continue-btn pulse-ripple"
                  style={{ position: 'relative', zIndex: 30, cursor: 'none' }}
                  onClick={(e) => goTo(SCENES.MESSAGE, e)}
                >
                  Continue the journey →
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* ===== SCENE 3: BUTTERFLY MESSENGER ===== */}
      {(scene === SCENES.MESSAGE || prevScene === SCENES.MESSAGE) && (
        <div
          className={`scene scene-message ${scene === SCENES.MESSAGE ? 'active' : ''} ${prevScene === SCENES.MESSAGE ? 'exiting' : ''}`}
        >
          {/* Bokeh background */}
          <div className="bokeh-bg" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <div
                key={i}
                className="bokeh-orb"
                style={{
                  '--bx': `${Math.random() * 100}%`,
                  '--by': `${Math.random() * 100}%`,
                  '--bs': `${80 + Math.random() * 180}px`,
                  '--bh': `${Math.random() * 60 + 280}`,
                  '--bd': `${Math.random() * 6}s`,
                }}
              />
            ))}
          </div>

          <div className="message-card envelope-unfold">
            <div className="petal-decor">🦋 ✨ 🌸</div>

            {/* Animated butterflies */}
            <div className="card-butterflies" aria-hidden="true">
              {[0, 1, 2].map(i => (
                <span key={i} className={`card-butterfly card-butterfly-${i}`}>🦋</span>
              ))}
            </div>

            <blockquote className="message-quote">
              {scene === SCENES.MESSAGE ? (
                msgTyper.displayedLines.map((line, i) => (
                  <span key={i} style={{ display: 'block', minHeight: '1.9em' }}>
                    {line}
                    {i === msgTyper.lineIndex && !msgTyper.done && (
                      <span className="typewriter-cursor">|</span>
                    )}
                  </span>
                ))
              ) : (
                CONFIG.personalMessage.split('\n').map((line, i) => (
                  <span key={i}>{line}{i < CONFIG.personalMessage.split('\n').length - 1 && <br />}</span>
                ))
              )}
            </blockquote>

            <div className="petal-decor">🌺 💕 🌺</div>
            <div className="message-attribution">— with love 💌</div>
            <button
              className="continue-btn shimmer-border pulse-ripple"
              onClick={(e) => goTo(SCENES.UNIVERSE, e)}
            >
              Continue → Make a Wish ✨
            </button>
          </div>
        </div>
      )}

      {/* ===== SCENE 4: BIRTHDAY UNIVERSE ===== */}
      {(scene === SCENES.UNIVERSE || prevScene === SCENES.UNIVERSE) && (
        <>
          <UniverseCanvas active={scene === SCENES.UNIVERSE} onWishMade={handleWishMade} />
          <div
            className={`scene scene-universe ${scene === SCENES.UNIVERSE ? 'active' : ''} ${prevScene === SCENES.UNIVERSE ? 'exiting' : ''}`}
          >
            <div className="universe-content">
              <h2 className="wish-text">Make a Wish ✨</h2>
              <Candle blown={candleBlown} onBlow={blowCandle} />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <p className="mic-hint">
                  🎤 Blow into your microphone to extinguish the candle
                </p>
                {!candleBlown && (
                  <button className="blow-btn" onClick={blowCandle}>
                    🌬️ Blow the Candle
                  </button>
                )}
                {candleBlown && (
                  <p style={{
                    fontFamily: 'var(--font-script)',
                    fontSize: '1.5rem',
                    color: 'rgba(255, 215, 0, 0.9)',
                    textShadow: '0 0 20px rgba(255, 215, 0, 0.6)',
                    opacity: 0,
                    animation: 'fadeIn 1s ease 0.3s forwards',
                  }}>
                    ✨ Wish granted… ✨
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ===== SCENE 5: CAKE ===== */}
      {(scene === SCENES.CAKE || prevScene === SCENES.CAKE) && (
        <>
          <CakeCanvas active={scene === SCENES.CAKE} />
          {/* Physics confetti overlay */}
          <ConfettiCanvas active={scene === SCENES.CAKE} count={130} />
          <div
            className={`scene scene-cake ${scene === SCENES.CAKE ? 'active' : ''} ${prevScene === SCENES.CAKE ? 'exiting' : ''}`}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="cake-slide-in">
                <BirthdayCake />
              </div>
              <h1
                className="birthday-text"
                style={{
                  background: 'linear-gradient(135deg, #ffd700, #ff6b9d, #c084fc, #ffd700)',
                  backgroundSize: '300% 300%',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                🎉 Happy Birthday {CONFIG.name} 🎉
              </h1>
              <button
                className="continue-btn pulse-ripple"
                style={{
                  marginTop: '2rem',
                  opacity: 0,
                  animation: 'fadeInUp 1s ease 5.5s forwards',
                }}
                onClick={(e) => goTo(SCENES.MEMORY, e)}
              >
                Open the Memory Garden 💌
              </button>
            </div>
          </div>
        </>
      )}

      {/* ===== SCENE 6: MEMORY GARDEN ===== */}
      {(scene === SCENES.MEMORY || prevScene === SCENES.MEMORY) && (
        <div
          className={`scene scene-memory ${scene === SCENES.MEMORY ? 'active' : ''} ${prevScene === SCENES.MEMORY ? 'exiting' : ''}`}
        >
          <MemoryGarden onAllOpened={(e) => goTo(SCENES.FINAL, e)} />
        </div>
      )}

      {/* ===== SCENE 7: FINAL REVEAL ===== */}
      {(scene === SCENES.FINAL || prevScene === SCENES.FINAL) && (
        <>
          <FinalCanvas active={scene === SCENES.FINAL} name={CONFIG.name} />
          <div
            className={`scene scene-final ${scene === SCENES.FINAL ? 'active' : ''} ${prevScene === SCENES.FINAL ? 'exiting' : ''}`}
          >
            <div className="final-message-container">
              <div
                style={{
                  fontSize: '5rem',
                  opacity: 0,
                  animation: 'fadeInUp 1.5s var(--ease-bloom) 0.5s forwards',
                  marginBottom: '1rem',
                  filter: 'drop-shadow(0 0 30px rgba(255, 107, 157, 0.8))',
                }}
              >
                🌸
              </div>

              <div
                style={{
                  opacity: 0,
                  animation: 'fadeInUp 1.5s ease 2s forwards',
                  fontFamily: 'var(--font-script)',
                  fontSize: 'clamp(1rem, 3vw, 1.5rem)',
                  color: 'rgba(255, 215, 0, 0.7)',
                  marginBottom: '1rem',
                  letterSpacing: '0.1em',
                }}
              >
                And now… the real surprise.
              </div>

              <h1
                className="final-big-text chromatic-entry"
                style={{
                  opacity: 0,
                  animation: 'fadeInUp 2s var(--ease-bloom) 3.5s forwards',
                }}
              >
                🎂 Happy Birthday
              </h1>

              <div
                className="final-name"
                style={{
                  opacity: 0,
                  animation: 'fadeInUp 2s var(--ease-bloom) 4.5s forwards',
                }}
              >
                {CONFIG.name} ❤️
              </div>

              <p
                className="final-personal-message"
                style={{
                  opacity: 0,
                  animation: 'fadeInUp 2s ease 5.5s forwards',
                }}
              >
                {CONFIG.finalMessage.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < CONFIG.finalMessage.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </p>

              {/* Restart */}
              <button
                className="continue-btn glitter-hover"
                style={{
                  marginTop: '3rem',
                  opacity: 0,
                  animation: 'fadeIn 1.5s ease 8s forwards',
                }}
                onClick={() => {
                  setScene(SCENES.MYSTERY);
                  setFlowerCount(0);
                  setHeartFormed(false);
                  setHeartTextVisible(false);
                  setCandleBlown(false);
                  setWishExploded(false);
                  setOrbCaught(false);
                }}
              >
                🔄 Relive the journey
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
