import { useMemo, useState, useRef, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell, PieChart, Pie } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Activity, Users, CheckCircle, ChevronDown, Check, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import { createUser } from "../api";

interface DashboardProps {
  tasks: any[];
  evaluations: any[];
  currentUser: string;
  isAdmin: boolean;
  allUsers: any[];
  onUserCreated: () => void;
}

export function DashboardView({ tasks, evaluations, currentUser, isAdmin, allUsers, onUserCreated }: DashboardProps) {
  const [selectedUser, setSelectedUser] = useState<string>('__all__');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [newUsername, setNewUsername] = useState('');
  const [addingUser, setAddingUser] = useState(false);
  const [addUserError, setAddUserError] = useState('');
  const [addUserSuccess, setAddUserSuccess] = useState('');

  // Close dropdown on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAddUser = async () => {
    const name = newUsername.trim();
    if (!name) return;
    setAddingUser(true);
    setAddUserError('');
    setAddUserSuccess('');
    try {
      await createUser(name);
      setAddUserSuccess(`'${name}' added successfully`);
      setNewUsername('');
      onUserCreated();
      setTimeout(() => setAddUserSuccess(''), 3000);
    } catch (e: any) {
      setAddUserError(e.message || 'Failed to add user');
    } finally {
      setAddingUser(false);
    }
  };

  // For non-admins, always show their own data. For admin, show all or selected user.
  const visibleEvaluations = useMemo(() => {
    if (!isAdmin) return evaluations.filter(e => e.user_id === currentUser);
    if (selectedUser === '__all__') return evaluations;
    return evaluations.filter(e => e.user_id === selectedUser);
  }, [isAdmin, evaluations, currentUser, selectedUser]);

  const viewLabel = useMemo(() => {
    if (!isAdmin) return null;
    if (selectedUser === '__all__') return 'All Users (Aggregated)';
    return `User: ${selectedUser}`;
  }, [isAdmin, selectedUser]);

  const completionRate = tasks.length > 0 ? Math.round((visibleEvaluations.length / tasks.length) * 100) : 0;

  const topUsersData = useMemo(() => {
    if (!isAdmin) return [];
    const userCounts = visibleEvaluations.reduce((acc: any, ev: any) => {
      acc[ev.user_id] = (acc[ev.user_id] || 0) + 1;
      return acc;
    }, {});
    
    return Object.entries(userCounts)
      .map(([name, count]) => ({ name, value: count }))
      .sort((a: any, b: any) => b.value - a.value)
      .slice(0, 5);
  }, [visibleEvaluations, isAdmin]);

  const taskDistributionData = useMemo(() => {
    const tasksByType = tasks.reduce((acc, t) => {
      if (!acc[t.task_type]) acc[t.task_type] = { total: 0, completed: 0 };
      acc[t.task_type].total += 1;
      return acc;
    }, {});

    visibleEvaluations.forEach((ev: any) => {
      const task = tasks.find(t => t.id === ev.task_id);
      if (task && tasksByType[task.task_type]) {
        tasksByType[task.task_type].completed += 1;
      }
    });

    return Object.entries(tasksByType).map(([type, data]: [string, any]) => ({
      name: `Type ${type}`,
      Completed: data.completed,
      Remaining: data.total - data.completed
    }));
  }, [tasks, visibleEvaluations]);

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--destructive))', 'hsl(var(--secondary-foreground))'];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center gap-3 mb-8">
         <div className="p-3 bg-primary/10 rounded-xl border border-primary/20 flex items-center justify-center">
            <Activity className="h-6 w-6 text-primary" />
         </div>
         <div className="flex-1">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Analytics Overview</h2>
            <p className="text-muted-foreground text-sm">Real-time metrics for radiological evaluations.</p>
         </div>
         {isAdmin && (
           <div className="relative" ref={dropdownRef}>
             <button
               onClick={() => setDropdownOpen(o => !o)}
               className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-secondary/30 hover:bg-secondary/50 transition-all shadow-sm min-w-[180px] group"
             >
               <Users className="h-4 w-4 text-primary shrink-0" />
               <span className="text-sm font-semibold text-foreground flex-1 text-left truncate">
                 {selectedUser === '__all__' ? 'All Users' : selectedUser}
               </span>
               <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
             </button>

             {dropdownOpen && (
               <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-xl z-50 py-1.5 overflow-hidden">
                 <div className="px-3 py-2 border-b border-border/50">
                   <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Select Annotator</span>
                 </div>
                 <div className="max-h-60 overflow-y-auto">
                   {[{ username: '__all__', label: 'All Users' }, ...allUsers.filter(u => !u.is_admin).map(u => ({ username: u.username, label: u.username }))].map(u => (
                     <button
                       key={u.username}
                       onClick={() => { setSelectedUser(u.username); setDropdownOpen(false); }}
                       className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors ${
                         selectedUser === u.username
                           ? 'bg-primary/10 text-primary font-semibold'
                           : 'text-foreground/80 hover:bg-secondary/50 hover:text-foreground'
                       }`}
                     >
                       <div className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                         selectedUser === u.username
                           ? 'bg-primary border-primary'
                           : 'border-border bg-secondary/30'
                       }`}>
                         {selectedUser === u.username && <Check className="h-3 w-3 text-primary-foreground" />}
                       </div>
                       <span className="truncate">{u.label}</span>
                     </button>
                   ))}
                 </div>
                 <div className="border-t border-border/50 px-3 py-2.5">
                   <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 block">Add Annotator</span>
                   <div className="flex gap-1.5">
                     <input
                       type="text"
                       value={newUsername}
                       onChange={e => { setNewUsername(e.target.value); setAddUserError(''); setAddUserSuccess(''); }}
                       placeholder="username"
                       className="flex-1 bg-secondary/30 border border-border rounded-lg px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/50 min-w-0"
                       onKeyDown={e => e.key === 'Enter' && !addingUser && newUsername.trim() && handleAddUser()}
                     />
                     <button
                       onClick={handleAddUser}
                       disabled={addingUser || !newUsername.trim()}
                       className="px-2.5 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 shrink-0"
                     >
                       <UserPlus className="h-3 w-3" />
                       {addingUser ? '...' : 'Add'}
                     </button>
                   </div>
                   {addUserError && <p className="text-[11px] text-destructive mt-1.5 font-medium">{addUserError}</p>}
                   {addUserSuccess && <p className="text-[11px] text-success mt-1.5 font-medium">{addUserSuccess}</p>}
                 </div>
               </div>
             )}
           </div>
         )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
           <Card className="h-full border-border/50 bg-card/40 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow">
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                 <CardTitle className="text-sm font-medium">Total Evaluations</CardTitle>
                 <Users className="h-4 w-4 text-muted-foreground" />
               </CardHeader>
               <CardContent>
                 <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">{visibleEvaluations.length}</div>
                 <p className="text-xs text-muted-foreground mt-1">{isAdmin ? (selectedUser === '__all__' ? 'Across all users and task types.' : `Evaluations by ${selectedUser}.`) : 'Your total completed evaluations.'}</p>
               </CardContent>
           </Card>
        </motion.div>
        
         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
           <Card className="h-full border-border/50 bg-card/40 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-5 rotate-12 -z-10">
                   <Activity className="h-32 w-32" />
               </div>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                 <CardTitle className="text-sm font-medium">Overall Completion</CardTitle>
                 <CheckCircle className="h-4 w-4 text-success" />
               </CardHeader>
               <CardContent>
                 <div className="text-4xl font-bold text-success">{completionRate}%</div>
                  <div className="w-full bg-secondary/50 rounded-full h-2 mt-4 flex overflow-hidden">
                   <motion.div 
                      className="bg-success h-2 rounded-full" 
                      initial={{ width: 0 }}
                      animate={{ width: `${completionRate}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                   ></motion.div>
                 </div>
               </CardContent>
           </Card>
        </motion.div>
      </div>

      <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-2' : ''} gap-6 pt-4`}>
        {isAdmin && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
             <Card className="h-full border-border/50 bg-card/40 backdrop-blur-sm shadow-sm">
               <CardHeader>
                 <CardTitle className="text-lg font-semibold text-foreground">Top Evaluators</CardTitle>
               </CardHeader>
               <CardContent>
                 <div className="h-[300px] w-full">
                   {topUsersData.length > 0 ? (
                     <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={topUsersData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                         <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} vertical={true} opacity={0.3} />
                         <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                         <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" width={100} fontSize={12} tickLine={false} axisLine={false} />
                         <Tooltip 
                           cursor={{fill: 'hsl(var(--secondary))', opacity: 0.3}} 
                           contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }} 
                         />
                         <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={32}>
                           {topUsersData.map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                           ))}
                         </Bar>
                       </BarChart>
                     </ResponsiveContainer>
                   ) : (
                     <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
                        <Activity className="h-8 w-8 opacity-20" />
                        <span className="text-sm font-medium">No evaluation data available</span>
                     </div>
                   )}
                 </div>
               </CardContent>
             </Card>
          </motion.div>
        )}

         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
           <Card className="h-full border-border/50 bg-card/40 backdrop-blur-sm shadow-sm">
             <CardHeader>
               <CardTitle className="text-lg font-semibold text-foreground">Task Coverage</CardTitle>
             </CardHeader>
             <CardContent>
               <div className="h-[300px] w-full">
                 {taskDistributionData.length > 0 ? (
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={taskDistributionData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                       <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} horizontal={true} opacity={0.3} />
                       <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                       <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                       <Tooltip 
                         cursor={{fill: 'hsl(var(--secondary))', opacity: 0.3}} 
                         contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }} 
                       />
                       <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} iconType="circle" />
                       <Bar dataKey="Completed" stackId="a" fill="hsl(var(--success))" radius={[0, 0, 4, 4]} barSize={40} />
                       <Bar dataKey="Remaining" stackId="a" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} barSize={40} />
                     </BarChart>
                   </ResponsiveContainer>
                 ) : (
                   <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
                      <Activity className="h-8 w-8 opacity-20" />
                      <span className="text-sm font-medium">No task distribution data available</span>
                   </div>
                 )}
               </div>
             </CardContent>
           </Card>
        </motion.div>
      </div>
    </div>
  );
}
