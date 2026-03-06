
import { useState, useEffect, useCallback, useRef } from 'react';
import { useTimer } from '../hooks/useTimer';
import { useKeyboardMonitor } from '../hooks/useKeyboardMonitor';

function TimerRing({ seconds }) {
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const maxCycle = 3600;
  const progress = (seconds % maxCycle) / maxCycle;
  const offset = circ - progress * circ;

  return (
    <svg width="130" height="130" className="timer-ring">
      <circle cx="65" cy="65" r={radius} fill="none" stroke="rgba(34,211,238,0.08)" strokeWidth="6" />
      <circle
        cx="65" cy="65" r={radius} fill="none"
        stroke="url(#ringGrad)" strokeWidth="6"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 65 65)"
        style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.4,0,0.2,1)' }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function WorkTracker({ staff, loginTime, onLogout, onWorkStart }) {
  const [phase, setPhase] = useState('welcome');
  const [isMinimized, setIsMinimized] = useState(false);
  const [idleWarnings, setIdleWarnings] = useState(0);
  const [showIdleAlert, setShowIdleAlert] = useState(false);
  const [showReasonForm, setShowReasonForm] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonSubmitted, setReasonSubmitted] = useState(false);
  const [logs, setLogs] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState({ x: window.innerWidth - 340, y: 20 });
  const dragRef = useRef({ startX: 0, startY: 0, origX: 0, origY: 0 });

  const { seconds, isRunning, isPaused, start, pause, resume, stop, formatTime } = useTimer();

  // Tab title flash when idle alert is showing
  useEffect(() => {
    if (!showIdleAlert) {
      document.title = 'Staff Panel';
      return;
    }
    const titles = ['⚠️ IDLE ALERT', 'Staff Panel'];
    let i = 0;
    const interval = setInterval(() => {
      document.title = titles[i++ % 2];
    }, 800);
    return () => {
      clearInterval(interval);
      document.title = 'Staff Panel';
    };
  }, [showIdleAlert]);

  const handleIdleWarning = useCallback((count) => {
    setIdleWarnings(count);
    setShowIdleAlert(true);
    setIsMinimized(false);
    if (count >= 3) setShowReasonForm(true);
  }, []);

  const { idleSeconds, isIdle, resetIdle } = useKeyboardMonitor({
    isWorking: isRunning,
    onIdleWarning: handleIdleWarning,
    onIdle: () => setIsMinimized(false),
  });

  const handleStartWork = () => {
    setPhase('working');
    start();
    addLog('Work session started');
    onWorkStart && onWorkStart();
  };

  const handlePause = () => {
    pause();
    addLog('Timer paused');
  };

  const handleResume = () => {
    resume();
    addLog('Timer resumed');
  };

  const handleLogout = () => {
    const total = stop();
    const session = {
      staffId: staff.id,
      name: staff.name,
      loginTime: loginTime.toISOString(),
      logoutTime: new Date().toISOString(),
      totalSeconds: total,
      idleWarnings,
      logs,
    };
    onLogout(session);
  };

  const addLog = (msg) => {
    setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), msg }]);
  };

  const handleDismissIdle = () => {
    setShowIdleAlert(false);
    resetIdle();
    addLog('Idle warning dismissed');
  };

  const handleSubmitReason = () => {
    if (!reason.trim()) return;
    addLog(`Idle reason submitted: ${reason}`);
    setReasonSubmitted(true);
    setShowReasonForm(false);
    setShowIdleAlert(false);
    setReason('');
    resetIdle();
    setTimeout(() => setReasonSubmitted(false), 3000);
  };

  const onMouseDown = (e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) return;
    setDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      setPos({
        x: Math.max(0, Math.min(window.innerWidth - 300, dragRef.current.origX + e.clientX - dragRef.current.startX)),
        y: Math.max(0, Math.min(window.innerHeight - 60, dragRef.current.origY + e.clientY - dragRef.current.startY)),
      });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging]);

  const loginTimeStr = loginTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // MINIMIZED
  if (isMinimized) {
    return (
      <div style={{ position: 'fixed', left: pos.x, top: pos.y, zIndex: 9999, cursor: dragging ? 'grabbing' : 'grab' }}
        onMouseDown={onMouseDown}>
        <button onClick={() => setIsMinimized(false)}
          className="flex items-center gap-2 px-3 py-2 rounded-full glass-strong neon-cyan transition-all hover:scale-105"
          style={{ border: '1px solid rgba(34,211,238,0.4)' }}>
          <div className="status-dot" style={{ background: isPaused ? '#f59e0b' : '#22d3ee' }} />
          <span className="font-mono text-xs text-cyan-300">{formatTime(seconds)}</span>
          <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </button>
      </div>
    );
  }

  // WELCOME PHASE
  if (phase === 'welcome') {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50"
        style={{ background: 'rgba(10,15,30,0.85)', backdropFilter: 'blur(8px)' }}>
        <div className="glass-strong rounded-2xl p-8 w-full max-w-md mx-4 animate-slideUp"
          style={{ boxShadow: '0 0 0 1px rgba(34,211,238,0.2), 0 40px 80px rgba(0,0,0,0.6)' }}>

          <div className="flex items-center gap-2 mb-6">
            <div className="status-dot" />
            <span className="font-mono text-xs text-cyan-400 tracking-widest uppercase">Session Initialization</span>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center font-display text-xl font-bold text-cyan-300"
              style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(129,140,248,0.2))', border: '1px solid rgba(34,211,238,0.3)' }}>
              {staff.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">{staff.name}</h2>
              <p className="text-slate-400 text-sm">{staff.role} · {staff.department}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { label: 'Staff ID', value: staff.id },
              { label: 'Login Time', value: loginTimeStr },
              { label: 'Date', value: loginTime.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), full: true },
            ].map(item => (
              <div key={item.label} className={`p-3 rounded-lg ${item.full ? 'col-span-2' : ''}`}
                style={{ background: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.1)' }}>
                <p className="text-slate-500 text-xs font-mono mb-1 uppercase tracking-wider">{item.label}</p>
                <p className="text-cyan-300 font-mono text-sm font-medium">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 p-3 rounded-lg mb-6"
            style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)' }}>
            <span className="text-yellow-400 text-sm mt-0.5">⚡</span>
            <p className="text-yellow-300 text-xs font-body leading-relaxed">
              Your activity will be monitored during this session. Keyboard idle time exceeding 60 seconds will trigger alerts. Screen captures will be taken every 60 seconds.
            </p>
          </div>

          <button onClick={handleStartWork}
            className="w-full py-4 rounded-xl font-display font-bold text-sm tracking-widest transition-all duration-200 hover:scale-[1.02]"
            style={{ background: 'linear-gradient(135deg, #22d3ee, #0891b2)', color: '#0a0f1e', boxShadow: '0 0 30px rgba(34,211,238,0.4)' }}>
            ▶ START TO WORK
          </button>
        </div>
      </div>
    );
  }

  // WORKING PHASE
  return (
    <>
      {showIdleAlert && (
        <div className="fixed inset-0 flex items-center justify-center z-[10000]"
          style={{ background: 'rgba(10,15,30,0.8)', backdropFilter: 'blur(6px)' }}>
          <div className="glass-strong rounded-2xl p-6 w-full max-w-sm mx-4 animate-slideUp warning-flash"
            style={{ boxShadow: '0 0 0 1px rgba(239,68,68,0.4), 0 0 60px rgba(239,68,68,0.2)' }}>
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">⚠️</div>
              <h3 className="font-display text-lg font-bold text-red-400">Keyboard Inactivity Detected</h3>
              <p className="text-slate-400 text-sm mt-1">
                You haven't used the keyboard for <span className="text-red-400 font-mono font-bold">60+ seconds</span>
              </p>
              <p className="text-slate-500 text-xs mt-2 font-mono">Warning {idleWarnings}/3</p>
            </div>

            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-3 h-3 rounded-full transition-all duration-300"
                  style={{ background: i <= idleWarnings ? '#ef4444' : 'rgba(239,68,68,0.2)', boxShadow: i <= idleWarnings ? '0 0 8px #ef4444' : 'none' }} />
              ))}
            </div>

            {showReasonForm ? (
              <div className="space-y-3">
                <p className="text-yellow-400 text-xs text-center font-mono">3 idle warnings reached. Please submit a reason.</p>
                <textarea
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="Explain your inactivity..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg font-body text-sm text-white placeholder-slate-600 resize-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(239,68,68,0.3)' }}
                />
                <button onClick={handleSubmitReason} disabled={!reason.trim()}
                  className="w-full py-2 rounded-lg font-display text-sm font-bold tracking-wider transition-all"
                  style={{ background: reason.trim() ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'rgba(239,68,68,0.2)', color: reason.trim() ? 'white' : '#9ca3af' }}>
                  SUBMIT REASON
                </button>
              </div>
            ) : (
              <button onClick={handleDismissIdle}
                className="w-full py-3 rounded-lg font-display text-sm font-bold tracking-wider transition-all hover:scale-[1.02]"
                style={{ background: 'linear-gradient(135deg, #22d3ee, #0891b2)', color: '#0a0f1e', boxShadow: '0 0 20px rgba(34,211,238,0.3)' }}>
                I'M BACK — DISMISS
              </button>
            )}
          </div>
        </div>
      )}

      {reasonSubmitted && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[10001] animate-slideUp">
          <div className="glass px-4 py-2 rounded-full flex items-center gap-2"
            style={{ border: '1px solid rgba(34,197,94,0.4)', boxShadow: '0 0 20px rgba(34,197,94,0.2)' }}>
            <span className="text-green-400 text-sm">✓</span>
            <span className="text-green-300 text-sm font-mono">Reason submitted</span>
          </div>
        </div>
      )}

      <div style={{ position: 'fixed', left: pos.x, top: pos.y, zIndex: 9999, cursor: dragging ? 'grabbing' : 'auto', userSelect: 'none', width: 300 }}
        onMouseDown={onMouseDown}>
        <div className="glass-strong rounded-2xl overflow-hidden"
          style={{ boxShadow: '0 0 0 1px rgba(34,211,238,0.2), 0 20px 60px rgba(0,0,0,0.6)' }}>

          <div className="flex items-center justify-between px-4 py-3 cursor-grab"
            style={{ borderBottom: '1px solid rgba(34,211,238,0.1)', background: 'rgba(34,211,238,0.05)' }}>
            <div className="flex items-center gap-2">
              <div className="status-dot" style={{ background: isPaused ? '#f59e0b' : '#22d3ee', boxShadow: isPaused ? '0 0 8px #f59e0b' : '0 0 8px #22d3ee' }} />
              <span className="font-mono text-xs text-slate-400 tracking-wider">
                {isPaused ? 'PAUSED' : 'MONITORING'}
              </span>
            </div>
            <button onClick={() => setIsMinimized(true)} className="minimize-btn" title="Minimize" />
          </div>

          <div className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-cyan-300"
                style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(129,140,248,0.2))', border: '1px solid rgba(34,211,238,0.2)' }}>
                {staff.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p className="text-white text-sm font-medium leading-none">{staff.name}</p>
                <p className="text-slate-500 text-xs mt-0.5 font-mono">{staff.id}</p>
              </div>
            </div>

            <div className="flex flex-col items-center py-2">
              <div className="relative flex items-center justify-center">
                <TimerRing seconds={seconds} />
                <div className="absolute flex flex-col items-center">
                  <span className="font-mono text-xl font-bold text-white neon-text">{formatTime(seconds)}</span>
                  <span className="font-mono text-xs text-slate-500 mt-0.5">work time</span>
                </div>
              </div>
            </div>

            {isRunning && !isPaused && (
              <div className="flex items-center justify-between mb-3 px-2 py-1.5 rounded-lg"
                style={{ background: idleSeconds > 30 ? 'rgba(239,68,68,0.1)' : 'rgba(34,211,238,0.05)', border: `1px solid ${idleSeconds > 30 ? 'rgba(239,68,68,0.2)' : 'rgba(34,211,238,0.1)'}` }}>
                <span className="text-xs font-mono text-slate-400">Keyboard idle</span>
                <span className={`text-xs font-mono font-bold ${idleSeconds > 30 ? 'text-red-400' : 'text-cyan-400'}`}>{idleSeconds}s</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 mb-3">
              {!isPaused ? (
                <button onClick={handlePause}
                  className="py-2 rounded-lg font-mono text-xs font-semibold tracking-wider transition-all hover:scale-[1.03]"
                  style={{ background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.3)', color: '#fbbf24' }}>
                  ⏸ PAUSE
                </button>
              ) : (
                <button onClick={handleResume}
                  className="py-2 rounded-lg font-mono text-xs font-semibold tracking-wider transition-all hover:scale-[1.03]"
                  style={{ background: 'rgba(34,211,238,0.15)', border: '1px solid rgba(34,211,238,0.3)', color: '#22d3ee' }}>
                  ▶ RESUME
                </button>
              )}
              <button onClick={handleLogout}
                className="py-2 rounded-lg font-mono text-xs font-semibold tracking-wider transition-all hover:scale-[1.03]"
                style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
                ⏏ LOGOUT
              </button>
            </div>

            {idleWarnings > 0 && (
              <div className="flex items-center justify-between px-2 py-1.5 rounded-lg"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <span className="text-xs text-slate-400 font-mono">Idle warnings</span>
                <div className="flex gap-1">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full"
                      style={{ background: i <= idleWarnings ? '#ef4444' : 'rgba(239,68,68,0.2)' }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}