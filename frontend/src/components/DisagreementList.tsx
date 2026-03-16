import { motion } from "framer-motion";
import { Activity, FileText, AlertTriangle } from "lucide-react";

interface Task {
  id: string;
  task_type: number;
}

interface DisagreementListProps {
  tasks: Task[];
  evaluations: any[];
  onSelectTask: (caseId: string) => void;
  activeCaseId?: string | null;
}

export function DisagreementList({ tasks, evaluations, onSelectTask, activeCaseId }: DisagreementListProps) {
  // Find tasks with disagreements
  const disagreementTasks = tasks.filter(task => {
    const taskEvals = evaluations.filter(e => e.task_id === task.id && e.feedback_data);
    if (taskEvals.length < 2) return false;

    // Check for differences
    const isType3Or4 = task.task_type === 3 || task.task_type === 4;
    if (isType3Or4) {
      const firstOpt = taskEvals[0].feedback_data.selected_option;
      return taskEvals.some(e => e.feedback_data.selected_option !== firstOpt);
    } else {
      const fb0 = taskEvals[0].feedback_data;
      const firstVerdict = fb0.overall_verdict;
      const firstImg = fb0.critical?.image_grounding;
      const firstSafety = fb0.critical?.safety_escalation;

      return taskEvals.some(e => {
        const fb = e.feedback_data;
        return fb.overall_verdict !== firstVerdict || 
               fb.critical?.image_grounding !== firstImg || 
               fb.critical?.safety_escalation !== firstSafety;
      });
    }
  });

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="px-4 py-4 border-b border-border bg-card/50">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="h-4 w-4 text-warning" />
          <h2 className="text-ui font-semibold tracking-tight text-warning flex-1">Disagreements</h2>
          <span className="text-xs font-bold text-muted-foreground px-2 py-0.5 bg-secondary rounded-full border border-border">
             {disagreementTasks.length} Cases
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mt-2">
          Cases where annotators provided conflicting feedback or ratings.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto w-full">
         {disagreementTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center text-muted-foreground p-6">
               <span className="font-semibold mb-1 text-sm">No Disagreements Detected</span>
               <span className="text-xs">All cross-annotated cases are unanimous so far.</span>
            </div>
         ) : (
            <div className="flex flex-col">
               {disagreementTasks.map((t) => {
                  const isActive = t.id === activeCaseId;
                  const ecount = evaluations.filter(e => e.task_id === t.id).length;

                  return (
                  <motion.button
                     key={t.id}
                     onClick={() => onSelectTask(t.id)}
                     className={`w-full text-left px-4 py-3 border-b border-border/50 transition-colors group relative overflow-hidden ${
                        isActive ? "bg-warning/10 border-l-2 border-l-warning" : "hover:bg-secondary/50 border-l-2 border-l-transparent"
                     }`}
                     whileTap={{ scale: 0.99 }}
                  >
                     {isActive && (
                        <motion.div 
                        layoutId="activeIndicator"
                        className="absolute inset-0 bg-warning/5 -z-10"
                        />
                     )}
                     
                     <div className="flex items-center gap-2 mb-1">
                        {isActive && <div className="h-1.5 w-1.5 rounded-full bg-warning animate-pulse" />}
                        <AlertTriangle className="h-3.5 w-3.5 text-warning" />
                        <span className={`text-sm font-semibold ${isActive ? 'text-warning' : 'text-foreground'}`}>
                           {t.id.replace(/_/g, ' ')}
                        </span>
                     </div>
                     <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1.5"><FileText className="h-3 w-3" /> Type {t.task_type} Dispute</span>
                        <span className="font-bold px-1.5 py-0.5 bg-secondary rounded-sm">{ecount} Evals</span>
                     </div>
                  </motion.button>
                  );
               })}
            </div>
         )}
      </div>
    </div>
  );
}
