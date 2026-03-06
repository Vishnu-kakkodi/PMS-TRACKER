import { useState } from 'react';
import { getStaff } from '../data/staffData';

export default function LoginPage({ onLogin }) {
  const [staffId, setStaffId] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!staffId.trim()) {
      triggerError('Please enter your Staff ID');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800)); // Simulate auth
    const staff = getStaff(staffId.trim());
    if (!staff) {
      setLoading(false);
      triggerError('Invalid Staff ID. Please try again.');
      return;
    }
    setLoading(false);
    onLogin({ id: staffId.toUpperCase(), ...staff });
  };

  const triggerError = (msg) => {
    setError(msg);
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center relative overflow-hidden">
      {/* Ambient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full opacity-8 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #818cf8 0%, transparent 70%)', filter: 'blur(50px)' }} />

      <div className={`glass-strong rounded-2xl p-8 w-full max-w-sm mx-4 animate-slideUp ${shake ? 'animate-shake' : ''}`}
        style={{ boxShadow: '0 0 0 1px rgba(34,211,238,0.15), 0 25px 50px rgba(0,0,0,0.5)' }}>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl mb-4 relative"
            style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(129,140,248,0.2))', border: '1px solid rgba(34,211,238,0.3)' }}>
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4" stroke="#22d3ee" strokeWidth="1.5" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div className="absolute top-1 right-1 status-dot" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">Staff Portal</h1>
          <p className="text-slate-400 text-sm mt-1 font-body">Enter your credentials to continue</p>
        </div>

        {/* Input */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2 tracking-widest uppercase">Staff ID</label>
            <input
              type="text"
              value={staffId}
              onChange={e => { setStaffId(e.target.value); setError(''); }}
              onKeyDown={handleKeyDown}
              placeholder="e.g. PMS1"
              className="w-full px-4 py-3 rounded-lg font-mono text-sm text-white placeholder-slate-600 transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: error ? '1px solid rgba(239,68,68,0.6)' : '1px solid rgba(34,211,238,0.2)',
                boxShadow: error ? '0 0 0 3px rgba(239,68,68,0.1)' : 'none',
              }}
              onFocus={e => {
                e.target.style.border = '1px solid rgba(34,211,238,0.6)';
                e.target.style.boxShadow = '0 0 0 3px rgba(34,211,238,0.1)';
              }}
              onBlur={e => {
                e.target.style.border = error ? '1px solid rgba(239,68,68,0.6)' : '1px solid rgba(34,211,238,0.2)';
                e.target.style.boxShadow = error ? '0 0 0 3px rgba(239,68,68,0.1)' : 'none';
              }}
            />
            {error && (
              <p className="text-red-400 text-xs mt-2 font-mono flex items-center gap-1 animate-fadeIn">
                <span>⚠</span> {error}
              </p>
            )}
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 rounded-lg font-display font-semibold text-sm tracking-wider transition-all duration-200 relative overflow-hidden group"
            style={{
              background: loading ? 'rgba(34,211,238,0.3)' : 'linear-gradient(135deg, #22d3ee, #0891b2)',
              color: loading ? '#94a3b8' : '#0a0f1e',
              boxShadow: loading ? 'none' : '0 0 20px rgba(34,211,238,0.3)',
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin inline-block" />
                AUTHENTICATING...
              </span>
            ) : (
              'ACCESS PANEL →'
            )}
          </button>
        </div>

        {/* Demo hint */}
        <div className="mt-6 p-3 rounded-lg text-center" style={{ background: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.1)' }}>
          <p className="text-slate-500 text-xs font-mono">Demo IDs: PMS1 – PMS7</p>
        </div>
      </div>
    </div>
  );
}
