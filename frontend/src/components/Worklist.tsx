import { motion } from "framer-motion";
import { Activity, FileText, CheckCircle2, Clock, CheckCircle } from "lucide-react";
import { useState } from "react";

interface Task {
  id: string;
  task_type: number;
}

interface Evaluation {
  task_id: string;
  user_id: string;
}

interface WorklistProps {
  tasks: Task[];
  evaluations: Evaluation[];
  onSelectTask: (caseId: string) => void;
  activeCaseId?: string | null;
  currentUser: string;
}

// Group tasks by type
const groupTasks = (tasks: Task[]) => {
  return tasks.reduce((acc, t) => {
    if (!acc[t.task_type]) acc[t.task_type] = [];
    acc[t.task_type].push(t);
    return acc;
  }, {} as Record<number, Task[]>);
};

export function Worklist({ tasks, evaluations, onSelectTask, activeCaseId, currentUser }: WorklistProps) {
  const evaluatedTaskIds = new Set(evaluations.filter(e => e.user_id === currentUser).map(e => e.task_id));
  const tasksByType = groupTasks(tasks);
  const [showUnsolvedOnly, setShowUnsolvedOnly] = useState(false);

  const getStatus = (id: string, isActive: boolean) => {
    if (evaluatedTaskIds.has(id)) return "completed";
    if (isActive) return "in-progress";
    return "pending";
  };

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="px-4 py-4 border-b border-border bg-card/50">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="h-4 w-4 text-primary" />
          <h2 className="text-ui font-semibold tracking-tight">Worklist</h2>
          <span className="ml-auto text-ui text-muted-foreground text-xs font-semibold">
            {evaluatedTaskIds.size}/{tasks.length}
          </span>
        </div>
        {/* Progress bar */}
        <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: tasks.length > 0 ? `${(evaluatedTaskIds.size / tasks.length) * 100}%` : '0%' }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="mt-4 flex items-center">
             <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                <input 
                    type="checkbox" 
                    checked={showUnsolvedOnly} 
                    onChange={e => setShowUnsolvedOnly(e.target.checked)}
                    className="rounded border-border bg-secondary text-primary focus:ring-primary focus:ring-offset-background"
                />
                Show Unsolved Only
             </label>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto w-full">
        {Object.entries(tasksByType).map(([type, typeTasks]) => {
          const filteredTasks = typeTasks.filter(t => !showUnsolvedOnly || !evaluatedTaskIds.has(t.id));
          if (filteredTasks.length === 0) return null;

          return (
            <div key={type} className="mb-2">
              <div className="px-4 py-2 bg-secondary/30 border-y border-border/50 sticky top-0 backdrop-blur-sm z-10 flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Type {type}</span>
                <span className="text-[10px] text-muted-foreground">{filteredTasks.filter(t => evaluatedTaskIds.has(t.id)).length}/{filteredTasks.length} Done</span>
              </div>
              
              <div className="flex flex-col">
                {filteredTasks.map((t, idx) => {
                  const isActive = t.id === activeCaseId;
                  const status = getStatus(t.id, isActive);

                  return (
                    <motion.button
                      key={t.id}
                      onClick={() => onSelectTask(t.id)}
                      className={`w-full text-left px-4 py-3 border-b border-border/50 transition-colors group relative overflow-hidden ${
                         isActive ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-secondary/50 border-l-2 border-l-transparent"
                      }`}
                      whileTap={{ scale: 0.99 }}
                    >
                      {isActive && (
                        <motion.div 
                          layoutId="activeIndicator"
                          className="absolute inset-0 bg-primary/5 -z-10"
                        />
                      )}
                      
                      <div className="flex items-center gap-2 mb-1">
                        {isActive && <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
                        {status === "completed" && <CheckCircle className="h-3.5 w-3.5 text-success" />}
                        {status === "pending" && <Clock className="h-3.5 w-3.5 text-muted-foreground" />}
                        <span className={`text-sm font-medium ${isActive ? 'text-primary' : 'text-foreground'}`}>
                           {t.id.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <FileText className="h-3 w-3" />
                         Evaluate {type === '1' ? 'Description' : type === '2' ? 'Diagnosis' : 'Preference'}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
