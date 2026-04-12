'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import CircuitBackground from '@/components/CircuitBackground';
import { fetchGameState, loginTeamDB, loginAdminDB } from '@/lib/gameStore';

// Removed hardcoded ADMIN_PASSWORD constant

interface GameTeam { id: number; name: string; color: string; password: string; }
interface GameConfig { numTeams: number; teams: GameTeam[]; gameStarted: boolean; }

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<GameTeam | null>(null);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPw, setShowAdminPw] = useState(false);
  const [error, setError] = useState('');
  const passwordRef = useRef<HTMLInputElement>(null);

  const handleRoleSelect = async (r: string) => {
    setRole(r); setError(''); setPassword(''); setSelectedTeam(null);
    if (r === 'contestant') {
      try {
        const state = await fetchGameState();
        if (state && state.gameStarted) {
          setGameConfig({ numTeams: state.numTeams, teams: state.teams, gameStarted: state.gameStarted });
        } else {
          setGameConfig(null);
        }
      } catch { setGameConfig(null); }
    }
  };

  useEffect(() => { if (selectedTeam && passwordRef.current) passwordRef.current.focus(); }, [selectedTeam]);

  const handleAdminSubmit = async () => {
    if (!adminUsername.trim()) { setError('Please enter a username'); return; }
    if (!adminPassword.trim()) { setError('Please enter a password'); return; }
    
    const success = await loginAdminDB(adminPassword.trim());
    if (!success) { setError('Invalid administrator password'); return; }

    sessionStorage.setItem('snakeUser', JSON.stringify({ 
      role: 'administrator', 
      username: adminUsername.trim(), 
      password: adminPassword.trim() 
    }));
    router.push('/admin');
  };

  const handleContestantSubmit = async () => {
    if (!selectedTeam) { setError('Please select your team'); return; }
    if (!password.trim()) { setError('Please enter the team password'); return; }
    
    const success = await loginTeamDB(selectedTeam.id, password.trim());
    if (!success) { setError('Incorrect team password'); return; }

    sessionStorage.setItem('snakeUser', JSON.stringify({
      role: 'contestant', username: selectedTeam.name, teamNumber: selectedTeam.id, teamColor: selectedTeam.color,
    }));
    router.push('/game');
  };

  const inputStyle = (err = false) => ({
    width: '100%',
    padding: '13px 18px',
    borderRadius: 8,
    border: `1px solid ${err ? 'rgba(255,60,80,0.55)' : 'rgba(0,245,255,0.2)'}`,
    background: 'rgba(255,255,255,0.03)',
    color: '#fff',
    fontFamily: "'Space Grotesk',sans-serif",
    fontSize: 15,
    outline: 'none',
    caretColor: '#00f5ff',
    boxSizing: 'border-box' as const,
    WebkitAppearance: 'none' as const,
    /* Prevent iOS zoom on focus */
  });

  const labelStyle = {
    fontSize: 11,
    letterSpacing: '0.18em',
    color: 'rgba(255,255,255,0.35)',
    marginBottom: 8,
    display: 'block' as const,
  };

  const EyeBtn = ({ show, toggle }: { show: boolean; toggle: () => void }) => (
    <button
      type="button"
      onClick={toggle}
      style={{
        position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'rgba(255,255,255,0.35)', fontSize: 16, padding: 0,
        display: 'flex', alignItems: 'center',
        /* Larger touch target */
        minWidth: 36, minHeight: 36, justifyContent: 'center',
      }}>
      {show ? '🙈' : '👁'}
    </button>
  );

  return (
    <div
      className="no-scrollbar"
      style={{
        background: '#000',
        minHeight: '100vh',
        color: '#fff',
        fontFamily: "'Space Grotesk',sans-serif",
        overflowY: 'auto',
        overflowX: 'hidden',
      }}>
      <CircuitBackground />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          minHeight: '100vh',
          /* Extra top padding on mobile so HOME btn doesn't overlap card */
          padding: 'clamp(70px, 10vw, 90px) clamp(12px, 4vw, 20px) clamp(24px, 5vw, 40px)',
        }}>

        {/* HOME button */}
        <button
          onClick={() => router.push('/')}
          style={{
            position: 'absolute',
            top: 16,
            left: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 6,
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)',
            color: 'rgba(255,255,255,0.4)',
            cursor: 'pointer',
            fontSize: 11,
            letterSpacing: '0.12em',
            fontFamily: "'Space Grotesk',sans-serif",
            /* Ensure tappable on mobile */
            minHeight: 36,
          }}>
          ← HOME
        </button>

        {/* Main card */}
        <div
          style={{
            width: '100%',
            maxWidth: 580,
            background: 'rgba(4,15,30,0.92)',
            border: '1px solid rgba(0,245,255,0.12)',
            borderRadius: 16,
            backdropFilter: 'blur(16px)',
            boxShadow: '0 0 60px rgba(0,245,255,0.07)',
            overflow: 'hidden',
          }}>

          {/* Card header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px clamp(16px, 5vw, 28px)',
              borderBottom: '1px solid rgba(0,245,255,0.12)',
            }}>
            <div style={{ display: 'flex', gap: 7 }}>
              {['rgba(255,80,80,0.7)', 'rgba(255,200,0,0.7)', 'rgba(0,255,136,0.7)'].map((c, i) =>
                <div key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />
              )}
            </div>
            <span style={{ fontSize: 12, letterSpacing: '0.15em', color: 'rgba(0,245,255,0.6)' }}>AUTH_PORTAL</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'rgba(0,212,170,0.8)' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00d4aa', animation: 'pulse 2s infinite' }} />
              <span>SECURE</span>
            </div>
          </div>

          {/* Card body */}
          <div style={{ padding: 'clamp(20px, 6vw, 36px)' }}>

            {/* ── ROLE SELECTION ── */}
            {!role && (
              <>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{ fontSize: 15, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)', marginBottom: 10 }}>
                    SELECT ACCESS LEVEL
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(0,245,255,0.45)' }}>Choose your role to continue</div>
                </div>

                {/* Role cards — stack on very small screens */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                    gap: 16,
                    marginBottom: 24,
                  }}>
                  {[
                    { key: 'administrator', label: 'Administrator', icon: '⬟', desc: 'Manage game session, full control', color: '#a78bfa' },
                    { key: 'contestant',    label: 'Contestant',    icon: '◆', desc: 'Join as a competing team',         color: '#00f5ff' },
                  ].map(opt => (
                    <button
                      key={opt.key}
                      onClick={() => handleRoleSelect(opt.key)}
                      style={{
                        padding: 'clamp(20px, 5vw, 28px) clamp(16px, 4vw, 22px)',
                        borderRadius: 12,
                        border: `1px solid ${opt.color}40`,
                        background: 'rgba(0,0,0,0)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        color: '#fff',
                        fontFamily: "'Space Grotesk',sans-serif",
                        width: '100%',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = `${opt.color}10`; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0)'; }}
                      onTouchStart={e => { e.currentTarget.style.background = `${opt.color}10`; }}
                      onTouchEnd={e => { e.currentTarget.style.background = 'rgba(0,0,0,0)'; }}>
                      <div style={{ fontSize: 28, marginBottom: 12 }}>{opt.icon}</div>
                      <div style={{ fontSize: 'clamp(1rem, 4vw, 1.2rem)', color: opt.color, letterSpacing: '0.05em', marginBottom: 6 }}>
                        {opt.label}
                      </div>
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.55 }}>{opt.desc}</div>
                    </button>
                  ))}
                </div>

                <div
                  style={{
                    padding: 'clamp(16px, 4vw, 20px) clamp(16px, 4vw, 24px)',
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(0,245,255,0.1)',
                    textAlign: 'center',
                  }}>
                  <div style={{ fontSize: 'clamp(2rem, 8vw, 2.8rem)', fontWeight: 700, color: '#00f5ff', lineHeight: 1 }}>60</div>
                  <div style={{ fontSize: 11, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.28)', marginTop: 6 }}>
                    QUESTIONS PER SESSION
                  </div>
                </div>
              </>
            )}

            {/* ── ADMINISTRATOR LOGIN ── */}
            {role === 'administrator' && (
              <>
                <button
                  onClick={() => { setRole(null); setError(''); setAdminUsername(''); setAdminPassword(''); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6, marginBottom: 24,
                    padding: '8px 14px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.03)', color: 'rgba(255,255,255,0.45)',
                    cursor: 'pointer', fontSize: 12, letterSpacing: '0.1em',
                    fontFamily: "'Space Grotesk',sans-serif", minHeight: 36,
                  }}>
                  ← BACK
                </button>

                <div style={{ marginBottom: 22 }}>
                  <div style={{
                    display: 'inline-flex', padding: '6px 14px', borderRadius: 6,
                    background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.4)',
                    fontSize: 12, color: '#a78bfa', letterSpacing: '0.1em', marginBottom: 8,
                  }}>⬟ ADMINISTRATOR</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.28)' }}>Full game control & session management</div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={labelStyle}>USERNAME</label>
                  <input
                    type="text"
                    value={adminUsername}
                    onChange={e => { setAdminUsername(e.target.value); setError(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleAdminSubmit()}
                    placeholder="Enter admin callsign..."
                    maxLength={20}
                    autoComplete="off"
                    style={inputStyle(!adminUsername.trim() && !!error)}
                  />
                </div>

                <div style={{ marginBottom: 6 }}>
                  <label style={labelStyle}>PASSWORD</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showAdminPw ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={e => { setAdminPassword(e.target.value); setError(''); }}
                      onKeyDown={e => e.key === 'Enter' && handleAdminSubmit()}
                      placeholder="Admin password..."
                      maxLength={32}
                      autoComplete="current-password"
                      style={{ ...inputStyle(!adminPassword.trim() && !!error), paddingRight: 50 }}
                    />
                    <EyeBtn show={showAdminPw} toggle={() => setShowAdminPw(s => !s)} />
                  </div>
                  <div style={{ marginTop: 6, fontSize: 11, color: 'rgba(167,139,250,0.4)', letterSpacing: '0.08em' }}>
                    🔒 Administrator credentials required
                  </div>
                </div>

                {error && <div style={{ marginTop: 8, fontSize: 12, color: 'rgba(255,80,100,0.85)' }}>⚠ {error}</div>}

                <button
                  onClick={handleAdminSubmit}
                  style={{
                    width: '100%', marginTop: 22, padding: '15px 12px',
                    fontSize: 'clamp(0.85rem, 3.5vw, 1rem)', letterSpacing: '0.15em',
                    borderRadius: 10, cursor: 'pointer',
                    border: '1px solid rgba(167,139,250,0.5)', background: 'rgba(167,139,250,0.06)',
                    color: '#a78bfa', fontFamily: "'Space Grotesk',sans-serif", minHeight: 48,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.14)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.06)'; }}>
                  ▶ AUTHENTICATE & ENTER
                </button>
              </>
            )}

            {/* ── CONTESTANT LOGIN ── */}
            {role === 'contestant' && (
              <>
                <button
                  onClick={() => { setRole(null); setError(''); setSelectedTeam(null); setPassword(''); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6, marginBottom: 24,
                    padding: '8px 14px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.03)', color: 'rgba(255,255,255,0.45)',
                    cursor: 'pointer', fontSize: 12, letterSpacing: '0.1em',
                    fontFamily: "'Space Grotesk',sans-serif", minHeight: 36,
                  }}>
                  ← BACK
                </button>

                {/* Game not started */}
                {!gameConfig && (
                  <div style={{ textAlign: 'center', padding: 'clamp(28px, 8vw, 40px) 20px' }}>
                    <div style={{ fontSize: 36, marginBottom: 18, animation: 'pulse 1.5s infinite' }}>⧗</div>
                    <div style={{ fontSize: 10, letterSpacing: '0.25em', color: 'rgba(0,245,255,0.5)', marginBottom: 12 }}>
                      GAME NOT STARTED
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 10 }}>
                      Waiting for Administrator
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', lineHeight: 1.7 }}>
                      The administrator has not started a session yet.<br />
                      Please check back once the session has been initialised.
                    </div>
                    <div style={{ marginTop: 24, display: 'flex', gap: 6, justifyContent: 'center' }}>
                      {[0, 1, 2].map(i => (
                        <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#00f5ff', animation: `pulse 1.5s ${i * 0.3}s infinite` }} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Game started */}
                {gameConfig && (
                  <>
                    <div style={{ marginBottom: 20 }}>
                      <div style={{
                        display: 'inline-flex', padding: '6px 14px', borderRadius: 6,
                        background: 'rgba(0,245,255,0.1)', border: '1px solid rgba(0,245,255,0.3)',
                        fontSize: 12, color: '#00f5ff', letterSpacing: '0.1em', marginBottom: 8,
                      }}>◆ CONTESTANT</div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.28)' }}>
                        {gameConfig.numTeams} teams registered for this session
                      </div>
                    </div>

                    {/* Team grid — responsive: 2 cols on narrow, up to 4 on wide */}
                    <div style={{ marginBottom: 20 }}>
                      <label style={labelStyle}>SELECT YOUR TEAM</label>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(80px, 22vw, 110px), 1fr))',
                          gap: 8,
                        }}>
                        {gameConfig.teams.map(team => {
                          const isSelected = selectedTeam?.id === team.id;
                          return (
                            <button
                              key={team.id}
                              onClick={() => { setSelectedTeam(team); setPassword(''); setError(''); }}
                              style={{
                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                justifyContent: 'center', gap: 7,
                                padding: 'clamp(10px, 3vw, 14px) 6px',
                                borderRadius: 8, cursor: 'pointer',
                                fontFamily: "'Space Grotesk',sans-serif",
                                border: `1px solid ${isSelected ? team.color + '90' : 'rgba(255,255,255,0.08)'}`,
                                background: isSelected ? `${team.color}14` : 'rgba(255,255,255,0.02)',
                                transition: 'all 0.18s',
                                boxShadow: isSelected ? `0 0 16px ${team.color}30` : 'none',
                                /* Minimum touch target */
                                minHeight: 60,
                              }}>
                              <div style={{
                                width: 13, height: 13, borderRadius: '50%', background: team.color,
                                boxShadow: isSelected ? `0 0 10px ${team.color}` : 'none', flexShrink: 0,
                              }} />
                              <span style={{
                                fontSize: 10, fontWeight: 700,
                                color: isSelected ? team.color : 'rgba(255,255,255,0.6)',
                                textAlign: 'center', lineHeight: 1.3, wordBreak: 'break-word',
                              }}>
                                {team.name}
                              </span>
                              {isSelected && (
                                <span style={{ fontSize: 8, color: team.color, letterSpacing: '0.1em' }}>✓ SELECTED</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Password section after team selection */}
                    {selectedTeam && (
                      <>
                        <div style={{ marginBottom: 14 }}>
                          <label style={labelStyle}>USERNAME</label>
                          <div style={{
                            padding: '13px 18px', borderRadius: 8,
                            border: `1px solid ${selectedTeam.color}50`,
                            background: `${selectedTeam.color}08`,
                            color: selectedTeam.color, fontSize: 15, fontWeight: 700,
                            /* Prevent overflow on long team names */
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {selectedTeam.name}
                          </div>
                          <div style={{ marginTop: 5, fontSize: 10, color: 'rgba(255,255,255,0.18)', letterSpacing: '0.1em' }}>
                            AUTO-ASSIGNED BY TEAM SELECTION
                          </div>
                        </div>

                        <div style={{ marginBottom: 6 }}>
                          <label style={labelStyle}>TEAM PASSWORD</label>
                          <div style={{ position: 'relative' }}>
                            <input
                              ref={passwordRef}
                              type={showPw ? 'text' : 'password'}
                              value={password}
                              onChange={e => { setPassword(e.target.value); setError(''); }}
                              onKeyDown={e => e.key === 'Enter' && handleContestantSubmit()}
                              placeholder="Enter team password set by admin..."
                              maxLength={32}
                              autoComplete="current-password"
                              style={{ ...inputStyle(!password.trim() && !!error), paddingRight: 50 }}
                            />
                            <EyeBtn show={showPw} toggle={() => setShowPw(s => !s)} />
                          </div>
                        </div>

                        {error && <div style={{ marginTop: 8, fontSize: 12, color: 'rgba(255,80,100,0.85)' }}>⚠ {error}</div>}

                        <button
                          onClick={handleContestantSubmit}
                          style={{
                            width: '100%', marginTop: 22, padding: '15px 12px',
                            fontSize: 'clamp(0.85rem, 3.5vw, 1rem)', letterSpacing: '0.15em',
                            borderRadius: 10, cursor: 'pointer',
                            border: `1px solid ${selectedTeam.color}60`,
                            background: `${selectedTeam.color}08`,
                            color: selectedTeam.color, transition: 'all 0.2s',
                            fontFamily: "'Space Grotesk',sans-serif", minHeight: 48,
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = selectedTeam.color + '18'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = selectedTeam.color + '08'; }}>
                          ▶ AUTHENTICATE & ENTER
                        </button>
                      </>
                    )}
                  </>
                )}
              </>
            )}

          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1}50%{opacity:.4} }
        input::placeholder { color: rgba(255,255,255,0.2); }
        input:focus { border-color: rgba(0,245,255,0.45) !important; box-shadow: 0 0 0 2px rgba(0,245,255,0.08); }
        /* Prevent iOS font bump on inputs */
        input { font-size: max(16px, 15px) !important; }
        /* Smooth tap highlight removal */
        button { -webkit-tap-highlight-color: transparent; }
      `}</style>
    </div>
  );
}