import { useState, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "./components/ui/sonner";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import { fetchTasks, fetchTask, submitEvaluation, fetchEvaluations, login, fetchUsers, createUser } from './api';
import { Worklist } from './components/Worklist';
import { ContextViewer } from './components/ContextViewer';
import { EvaluationPanel } from './components/EvaluationPanel';
import { DashboardView } from './components/DashboardView';
import { DisagreementList } from './components/DisagreementList';
import { DisagreementPanel } from './components/DisagreementPanel';
import { Activity, LayoutDashboard, List, User, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function Login({ onLogin }: { onLogin: (u: string, isAdmin: boolean) => void }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const u = username.trim();
    if (!u) return;
    setLoading(true);
    setError('');
    try {
      const data = await login(u);
      onLogin(data.username, data.is_admin);
    } catch (e: any) {
      setError(e.message || 'User not allowed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center p-6 h-screen bg-background relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="bg-card/40 backdrop-blur-xl border border-border/50 p-10 max-w-md w-full text-center rounded-2xl shadow-xl relative z-10 transition-all hover:border-primary/30">
        <div className="mx-auto w-16 h-16 bg-primary/10 flex items-center justify-center rounded-2xl mb-6 shadow-sm border border-primary/20">
           <Activity className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-3xl font-bold mb-2 text-foreground tracking-tight">RadEval Platform</h2>
        <p className="text-muted-foreground text-sm mb-8">Clinical feedback interface for radiological models.</p>
        
        <div className="space-y-4">
          <input 
            type="text" 
            value={username} 
            onChange={e => { setUsername(e.target.value); setError(''); }} 
            placeholder="Enter annotator ID" 
            className="w-full bg-secondary/30 border border-border p-3.5 rounded-xl text-center text-foreground font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/60"
            onKeyDown={(e) => e.key === 'Enter' && !loading && handleLogin()}
          />
          {error && (
            <p className="text-sm text-destructive font-medium bg-destructive/10 border border-destructive/20 rounded-lg py-2 px-3">{error}</p>
          )}
          <button 
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold p-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:shadow-[0_0_25px_rgba(var(--primary),0.5)]" 
            onClick={handleLogin}
            disabled={!username.trim() || loading}
          >
            {loading ? 'Verifying...' : 'Access Platform'}
          </button>
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const [currentUser, setCurrentUser] = useState(() => sessionStorage.getItem('username') || '');
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem('isAdmin') === 'true');
  const [tasks, setTasks] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [view, setView] = useState<'worklist' | 'dashboard' | 'disagreements'>('dashboard');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [activeTaskData, setActiveTaskData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadInitialData();
    }
  }, [currentUser]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [tasksData, evalsData, usersData] = await Promise.all([
        fetchTasks(),
        fetchEvaluations(),
        fetchUsers(),
      ]);
      setTasks(tasksData);
      setEvaluations(evalsData);
      setAllUsers(usersData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (username: string, admin: boolean) => {
    sessionStorage.setItem('username', username);
    sessionStorage.setItem('isAdmin', String(admin));
    setCurrentUser(username);
    setIsAdmin(admin);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('username');
    sessionStorage.removeItem('isAdmin');
    setCurrentUser('');
    setIsAdmin(false);
    setActiveTaskId(null);
    setActiveTaskData(null);
    setView('dashboard');
  };

  const loadTask = async (id: string) => {
    try {
      const data = await fetchTask(id);
      setActiveTaskData(data);
      setActiveTaskId(id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleEvaluationSubmit = async (evalData: any) => {
    try {
      await submitEvaluation(evalData);
      // alert('Evaluation submitted successfully!');
      loadInitialData();
      setView('dashboard');
    } catch (e) {
      console.error(e);
      alert('Failed to submit evaluation');
    }
  };

  if (!currentUser) return <Login onLogin={handleLogin} />;
  
  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-background">
      <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
      <div className="text-muted-foreground font-medium animate-pulse tracking-widest text-sm uppercase">Loading Clinical Data</div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background text-foreground font-sans">
      {/* Top bar */}
      <header className="h-14 border-b border-border bg-card/50 backdrop-blur-md flex items-center px-6 shrink-0 z-50">
        <div className="flex items-center gap-2">
           <Activity className="h-5 w-5 text-primary" />
           <span className="text-foreground font-bold tracking-tight text-lg">RadEval</span>
           <span className="text-[10px] text-muted-foreground font-mono ml-2 uppercase tracking-widest px-2 py-0.5 bg-secondary rounded-full border border-border">{isAdmin ? 'Admin Mode' : 'Review Mode'}</span>
        </div>

        <nav className="ml-10 flex items-center gap-2">
          <button
            onClick={() => setView("dashboard")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all font-medium ${
              view === "dashboard" ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>
          <button
            onClick={() => setView("worklist")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all font-medium ${
              view === "worklist" ? "bg-primary/10 text-primary shadow-sm" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
            }`}
          >
            <List className="h-4 w-4" />
            Cases
          </button>
          
          {isAdmin && (
            <button
              onClick={() => { setView("disagreements"); setActiveTaskData(null); setActiveTaskId(null); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all font-medium ${
                view === "disagreements" ? "bg-warning/10 text-warning shadow-sm" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
              Disputes
            </button>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/30 rounded-full border border-border">
             <User className="h-3.5 w-3.5 text-muted-foreground" />
             <span className="text-xs font-semibold text-foreground/90">{currentUser}</span>
          </div>
          <button 
             onClick={handleLogout}
             className="text-xs font-semibold px-3 py-1.5 text-destructive bg-destructive/10 hover:bg-destructive/20 rounded-full transition-colors border border-destructive/20"
          >
             Log Out
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {view === "dashboard" ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-y-auto"
            >
              <DashboardView tasks={tasks} evaluations={evaluations} currentUser={currentUser} isAdmin={isAdmin} allUsers={allUsers} onUserCreated={async () => { const u = await fetchUsers(); setAllUsers(u); }} />
            </motion.div>
          ) : view === "worklist" ? (
            <motion.div
              key="worklist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full flex"
            >
              {/* Left: Worklist sidebar */}
              <div className="w-72 border-r border-border shrink-0 overflow-hidden relative z-10 shadow-[2px_0_10px_rgba(0,0,0,0.1)]">
                <Worklist
                  tasks={tasks}
                  evaluations={evaluations}
                  onSelectTask={loadTask}
                  activeCaseId={activeTaskId}
                  currentUser={currentUser}
                />
              </div>

              {/* Center & Right: Task Content or Placeholder */}
              {activeTaskData ? (
                <>
                  <div className="flex-1 min-w-0">
                    <ContextViewer taskData={activeTaskData} />
                  </div>
                  <div className="w-[450px] shrink-0 border-l border-border shadow-[-2px_0_10px_rgba(0,0,0,0.1)] relative z-10">
                    <EvaluationPanel 
                      taskData={activeTaskData}
                      onSubmit={handleEvaluationSubmit}
                      currentUser={currentUser}
                      previousEvaluation={evaluations.find(e => e.task_id === activeTaskId && e.user_id === currentUser)}
                    />
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-secondary/10 relative overflow-hidden">
                   <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                   <List className="h-16 w-16 opacity-20 mb-4" />
                   <span className="text-xl font-medium tracking-tight text-foreground/70">Select a case from the worklist</span>
                   <p className="text-sm mt-2 opacity-60">Choose a pending task to review patient context and provide feedback.</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="disagreements"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full flex"
            >
              <div className="w-72 border-r border-border shrink-0 overflow-hidden relative z-10 shadow-[2px_0_10px_rgba(0,0,0,0.1)]">
                <DisagreementList
                  tasks={tasks}
                  evaluations={evaluations}
                  onSelectTask={loadTask}
                  activeCaseId={activeTaskId}
                />
              </div>

              {activeTaskData ? (
                <>
                  <div className="flex-1 min-w-0">
                    <ContextViewer taskData={activeTaskData} />
                  </div>
                  <div className="w-[450px] shrink-0 border-l border-border shadow-[-2px_0_10px_rgba(0,0,0,0.1)] relative z-10">
                    <DisagreementPanel 
                      taskData={activeTaskData}
                      evaluations={evaluations}
                    />
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-secondary/10 relative overflow-hidden">
                   <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-warning/5 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                   <AlertTriangle className="h-16 w-16 opacity-20 mb-4 text-warning" />
                   <span className="text-xl font-medium tracking-tight text-foreground/70">Select a dispute from the list</span>
                   <p className="text-sm mt-2 opacity-60">Review tasks where annotators provided conflicting feedback.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const App = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainApp />} />
      </Routes>
    </BrowserRouter>
  </TooltipProvider>
);

export default App;
