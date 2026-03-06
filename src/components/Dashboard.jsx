
import { useState } from 'react';

const QUICK_LINKS = [
  { icon: '📋', label: 'My Tasks', desc: '12 pending' },
  { icon: '📊', label: 'Reports', desc: 'View analytics' },
  { icon: '🗓️', label: 'Schedule', desc: 'This week' },
  { icon: '💬', label: 'Messages', desc: '3 unread' },
  { icon: '📁', label: 'Documents', desc: 'Shared files' },
  { icon: '⚙️', label: 'Settings', desc: 'Preferences' },
];

export default function Dashboard({ staff, loginTime, screenshots = [], permissionDenied }) {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = ['overview', 'tasks', 'reports', 'captures'];

  return (
    <div className="min-h-screen grid-bg p-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-slate-500 font-mono text-xs tracking-widest uppercase mb-1">Staff Dashboard</p>
            <h1 className="font-display text-2xl font-bold text-white">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'},{' '}
              <span className="text-cyan-400">{staff.name.split(' ')[0]}</span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-3 glass px-4 py-2 rounded-xl">
            <div className="status-dot" />
            <div>
              <p className="font-mono text-xs text-cyan-300">{staff.id}</p>
              <p className="font-body text-xs text-slate-400">{staff.role}</p>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Department', value: staff.department, icon: '🏢' },
            { label: 'Login Time', value: loginTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), icon: '🕐' },
            { label: 'Status', value: 'Active', icon: '✅' },
            { label: 'Captures', value: `${screenshots.length} taken`, icon: '📸' },
          ].map(stat => (
            <div key={stat.label} className="glass rounded-xl p-4"
              style={{ border: '1px solid rgba(34,211,238,0.1)' }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{stat.icon}</span>
                <span className="text-slate-500 text-xs font-mono uppercase tracking-wider">{stat.label}</span>
              </div>
              <p className="text-white font-display font-semibold text-sm">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit"
          style={{ background: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.1)' }}>
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="px-4 py-2 rounded-lg font-mono text-xs tracking-wider transition-all capitalize"
              style={{
                background: activeTab === tab ? 'rgba(34,211,238,0.15)' : 'transparent',
                color: activeTab === tab ? '#22d3ee' : '#64748b',
                border: activeTab === tab ? '1px solid rgba(34,211,238,0.3)' : '1px solid transparent',
              }}>
              {tab}
              {tab === 'captures' && screenshots.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold"
                  style={{ background: 'rgba(34,211,238,0.2)', color: '#22d3ee' }}>
                  {screenshots.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab !== 'captures' && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {QUICK_LINKS.map(link => (
                <div key={link.label}
                  className="glass rounded-xl p-4 cursor-pointer transition-all duration-200 hover:scale-[1.02] group"
                  style={{ border: '1px solid rgba(34,211,238,0.08)' }}
                  onMouseEnter={e => e.currentTarget.style.border = '1px solid rgba(34,211,238,0.3)'}
                  onMouseLeave={e => e.currentTarget.style.border = '1px solid rgba(34,211,238,0.08)'}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{link.icon}</span>
                    <div>
                      <p className="text-white text-sm font-display font-semibold group-hover:text-cyan-300 transition-colors">{link.label}</p>
                      <p className="text-slate-500 text-xs mt-0.5 font-body">{link.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-xl flex items-start gap-3"
              style={{ background: 'rgba(34,211,238,0.04)', border: '1px solid rgba(34,211,238,0.1)' }}>
              <div className="status-dot mt-1 shrink-0" />
              <div>
                <p className="text-cyan-300 text-sm font-mono font-medium">Activity Monitoring Active</p>
                <p className="text-slate-500 text-xs mt-0.5 font-body">
                  Your work session is being tracked. The floating timer in the corner shows your current session time. Keyboard inactivity for 60+ seconds will trigger an alert.
                </p>
              </div>
            </div>
          </>
        )}

        {/* Captures tab */}
        {activeTab === 'captures' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">Screen Captures</p>
              <span className="text-slate-600 font-mono text-xs">{screenshots.length} / 20 stored</span>
            </div>

            {permissionDenied && (
              <div className="p-4 rounded-lg text-center mb-4"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <p className="text-red-400 text-sm font-mono">⚠ Screen capture permission was denied</p>
                <p className="text-slate-500 text-xs mt-1">Screenshots cannot be taken for this session</p>
              </div>
            )}

            {!permissionDenied && screenshots.length === 0 && (
              <div className="p-8 rounded-xl text-center"
                style={{ background: 'rgba(34,211,238,0.04)', border: '1px solid rgba(34,211,238,0.1)' }}>
                <p className="text-4xl mb-3">📸</p>
                <p className="text-slate-400 text-sm font-mono">Waiting for first capture...</p>
                <p className="text-slate-600 text-xs mt-1">First capture taken when work starts, then every 60 seconds</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...screenshots].reverse().map((s, i) => (
                <div key={i} className="rounded-xl overflow-hidden"
                  style={{ border: '1px solid rgba(34,211,238,0.15)' }}>
                  <img src={s.dataUrl} alt={`capture-${i}`} className="w-full object-cover" style={{ maxHeight: 200 }} />
                  <div className="px-3 py-2 flex items-center justify-between"
                    style={{ background: 'rgba(10,15,30,0.9)', borderTop: '1px solid rgba(34,211,238,0.1)' }}>
                    <p className="text-slate-400 text-xs font-mono">📸 {s.timestamp}</p>
                    <span className="text-slate-600 text-xs font-mono">#{screenshots.length - i}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}