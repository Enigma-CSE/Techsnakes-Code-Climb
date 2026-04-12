'use client';

import CircuitBackground from '@/components/CircuitBackground';
import styles from './loading.module.css';

export default function GlobalLoading() {
  return (
    <div
      style={{
        background: '#000',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Space Grotesk', sans-serif",
        color: '#fff',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 9999,
      }}
    >
      <CircuitBackground />
      
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        {/* Animated Tech Loader */}
        <div style={{ position: 'relative', width: 100, height: 100 }}>
          <div className={styles.loader} />
          <div className={styles.innerLoader} />
          <div className={styles.pulseDot} />
        </div>

        {/* Text Loader */}
        <div style={{ textAlign: 'center' }}>
          <div className={styles.initializingText}>
            INITIALIZING MISSION
          </div>
          <div className={styles.blinkText}>
            ESTABLISHING SECURE CONNECTION...
          </div>
        </div>
      </div>
    </div>
  );
}
