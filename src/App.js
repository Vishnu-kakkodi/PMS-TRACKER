import { useState, useCallback } from 'react';
import './index.css';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import WorkTracker from './components/WorkTracker';
import SessionSummary from './components/SessionSummary';
import { useTabVisibility } from './hooks/useTabVisibility';
import { useScreenCapture } from './hooks/useScreenCapture';
import { saveSession } from './data/staffData';

export default function App() {
  const [appState, setAppState] = useState('login');
  const [staff, setStaff] = useState(null);
  const [loginTime, setLoginTime] = useState(null);
  const [lastSession, setLastSession] = useState(null);
  const [tabWarning, setTabWarning] = useState(false);
  const [isWorking, setIsWorking] = useState(false);

  const { screenshots, permissionDenied, startCapture, stopCapture } = useScreenCapture({
    isWorking,
    intervalSeconds: 60,
  });

  const isLoggedIn = appState === 'working';

  const handleLogin = (staffData) => {
    setStaff(staffData);
    setLoginTime(new Date());
    setAppState('working');
  };

  const handleWorkStart = useCallback(() => {
    setIsWorking(true);
    startCapture();
  }, [startCapture]);

  const handleLogout = useCallback((sessionData) => {
    setIsWorking(false);
    stopCapture();
    saveSession(sessionData);
    setLastSession(sessionData);
    setStaff(null);
    setLoginTime(null);
    setAppState('summary');
  }, [stopCapture]);

  const handleTabHidden = useCallback(() => {
    setTabWarning(true);
    setTimeout(() => setTabWarning(false), 3000);
  }, []);

  const handleBeforeUnload = useCallback(() => {
    if (staff) {
      const session = {
        staffId: staff.id,
        name: staff.name,
        loginTime: loginTime?.toISOString(),
        logoutTime: new Date().toISOString(),
        totalSeconds: 0,
        idleWarnings: 0,
        logs: ['Session ended by tab close'],
        autoLogout: true,
      };
      saveSession(session);
    }
  }, [staff, loginTime]);

  useTabVisibility({
    isLoggedIn,
    onTabHidden: handleTabHidden,
    onBeforeUnload: handleBeforeUnload,
  });

  return (
    <>
      {tabWarning && isLoggedIn && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] animate-slideUp">
          <div className="glass px-5 py-3 rounded-full flex items-center gap-2"
            style={{ border: '1px solid rgba(251,191,36,0.4)', boxShadow: '0 0 20px rgba(251,191,36,0.2)' }}>
            <span className="text-yellow-400">⚠️</span>
            <span className="text-yellow-300 text-sm font-mono">You switched tabs — your session is still running</span>
          </div>
        </div>
      )}

      {appState === 'login' && <LoginPage onLogin={handleLogin} />}

      {appState === 'working' && staff && (
        <>
          <Dashboard
            staff={staff}
            loginTime={loginTime}
            screenshots={screenshots}
            permissionDenied={permissionDenied}
          />
          <WorkTracker
            staff={staff}
            loginTime={loginTime}
            onLogout={handleLogout}
            onWorkStart={handleWorkStart}
          />
        </>
      )}

      {appState === 'summary' && lastSession && (
        <SessionSummary
          session={lastSession}
          onNewLogin={() => setAppState('login')}
        />
      )}
    </>
  );
}