export default function SessionSummary({ session, onNewLogin }) {
  const duration = session.totalSeconds;
  const h = Math.floor(duration / 3600);
  const m = Math.floor((duration % 3600) / 60);
  const s = duration % 60;
  const formatted = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center">
      <div className="glass-strong rounded-2xl p-8 w-full max-w-md mx-4 animate-slideUp"
        style={{ boxShadow: '0 0 0 1px rgba(34,211,238,0.2), 0 40px 80px rgba(0,0,0,0.6)' }}>

        <div className="text-center mb-6">
          <div className="text-4xl mb-3">✅</div>
          <h2 className="font-display text-2xl font-bold text-white">Session Complete</h2>
          <p className="text-slate-400 text-sm mt-1">Your session has been saved</p>
        </div>

        <div className="space-y-3 mb-6">
          {[
            { label: 'Staff', value: `${session.name} (${session.staffId})` },
            { label: 'Login', value: new Date(session.loginTime).toLocaleTimeString() },
            { label: 'Logout', value: new Date(session.logoutTime).toLocaleTimeString() },
            { label: 'Work Time', value: formatted, highlight: true },
            { label: 'Idle Warnings', value: `${session.idleWarnings} / 3`, warn: session.idleWarnings >= 3 },
          ].map(item => (
            <div key={item.label} className="flex justify-between items-center px-4 py-2 rounded-lg"
              style={{ background: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.1)' }}>
              <span className="text-slate-400 text-xs font-mono uppercase tracking-wider">{item.label}</span>
              <span className={`font-mono text-sm font-bold ${item.highlight ? 'text-cyan-300' : item.warn ? 'text-red-400' : 'text-white'}`}>
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={onNewLogin}
          className="w-full py-3 rounded-xl font-display font-bold text-sm tracking-widest transition-all hover:scale-[1.02]"
          style={{ background: 'linear-gradient(135deg, #22d3ee, #0891b2)', color: '#0a0f1e', boxShadow: '0 0 20px rgba(34,211,238,0.3)' }}
        >
          NEW LOGIN
        </button>
      </div>
    </div>
  );
}
