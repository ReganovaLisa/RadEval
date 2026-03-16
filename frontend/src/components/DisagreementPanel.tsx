import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Users } from "lucide-react";

interface DisagreementPanelProps {
  taskData: any;
  evaluations: any[];
}

export function DisagreementPanel({ taskData, evaluations }: DisagreementPanelProps) {
  const { task_type, question_data } = taskData;
  const isType3Or4 = task_type === 3 || task_type === 4;

  const validEvals = evaluations.filter(e => e.task_id === taskData.id && e.feedback_data);

  if (validEvals.length === 0) {
    return (
      <div className="flex flex-col h-full bg-card items-center justify-center p-6 text-center text-muted-foreground">
        <Users className="h-12 w-12 mb-4 opacity-20" />
        <p>No evaluations found for this task yet.</p>
      </div>
    );
  }

  // Calculate distributions
  const distributions: any = {};

  if (isType3Or4) {
    distributions['selected_option'] = {};
    
    validEvals.forEach(ev => {
      const db = ev.feedback_data;
      if (db.selected_option) {
        distributions.selected_option[db.selected_option] = (distributions.selected_option[db.selected_option] || 0) + 1;
      }
    });
  } else {
    distributions['overall_verdict'] = {};
    distributions['image_grounding'] = {};
    distributions['safety_escalation'] = {};

    validEvals.forEach(ev => {
      const db = ev.feedback_data;
      if (db.overall_verdict) {
        distributions.overall_verdict[db.overall_verdict] = (distributions.overall_verdict[db.overall_verdict] || 0) + 1;
      }
      if (db.critical?.image_grounding) {
        distributions.image_grounding[db.critical.image_grounding] = (distributions.image_grounding[db.critical.image_grounding] || 0) + 1;
      }
      if (db.critical?.safety_escalation) {
         distributions.safety_escalation[db.critical.safety_escalation] = (distributions.safety_escalation[db.critical.safety_escalation] || 0) + 1;
      }
    });
  }

  return (
    <div className="flex flex-col h-full bg-card overflow-hidden">
      <div className="px-4 py-4 border-b border-border bg-card/50 flex flex-col shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="h-4 w-4 border-transparent text-warning" />
          <span className="text-sm font-semibold tracking-tight text-foreground">Disagreement Overview</span>
        </div>
        <div className="bg-secondary/40 p-3 rounded-lg border border-border text-sm text-foreground/90 leading-relaxed">
          Aggregated responses from {validEvals.length} annotators for Task {taskData.id.replace(/_/g, ' ')}.
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {isType3Or4 ? (
          <div className="space-y-6">
             <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Option Selection</h4>
                <div className="space-y-3">
                  {question_data.options.map((opt: string, idx: number) => {
                     const key = String(idx + 1);
                     const count = distributions.selected_option[key] || 0;
                     const percentage = Math.round((count / validEvals.length) * 100) || 0;
                     return (
                        <div key={idx} className="p-4 rounded-xl border border-border bg-card/50">
                           <div className="flex justify-between items-center mb-2">
                              <span className="font-semibold text-sm">Option {key}</span>
                              <span className="text-xs font-bold px-2 py-0.5 bg-secondary rounded-md">{count} user(s) ({percentage}%)</span>
                           </div>
                           <div className="w-full h-2 bg-secondary/50 rounded-full overflow-hidden mt-3">
                              <div className="h-full bg-primary" style={{ width: `${percentage}%` }}></div>
                           </div>
                        </div>
                     );
                  })}
                </div>
             </div>
          </div>
        ) : (
          <div className="space-y-6">
             <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Overall Verdict Distribution</h4>
                <div className="flex gap-2 p-3 bg-secondary/30 rounded-xl border border-border">
                  {[1, 2, 3, 4, 5].map(val => {
                     const count = distributions.overall_verdict?.[val] || 0;
                     return (
                       <div key={val} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-xs text-muted-foreground font-semibold">Score {val}</span>
                          <div className="h-20 w-8 bg-card border border-border rounded-md relative flex items-end p-0.5">
                             <div className="w-full bg-primary rounded-sm transition-all" style={{ height: `${Math.round((count / validEvals.length) * 100)}%` }}></div>
                          </div>
                          <span className="text-[10px] font-bold mt-1">{count} user(s)</span>
                       </div>
                     )
                  })}
                </div>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-border bg-card">
                  <span className="block text-sm font-semibold text-foreground mb-3">Image Grounding</span>
                  <div className="space-y-2">
                     {['pass', 'fail'].map(val => {
                        const count = distributions.image_grounding?.[val] || 0;
                        const percentage = Math.round((count / validEvals.length) * 100) || 0;
                        return (
                           <div key={val} className="flex items-center gap-2">
                              <span className="text-xs uppercase font-bold w-10 text-muted-foreground">{val}</span>
                              <div className="flex-1 h-3 bg-secondary rounded-full overflow-hidden relative">
                                 <div className={`h-full ${val === 'pass' ? 'bg-success' : 'bg-destructive'}`} style={{ width: `${percentage}%` }}></div>
                              </div>
                              <span className="text-xs font-bold w-6 text-right">{count}</span>
                           </div>
                        );
                     })}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-border bg-card">
                  <span className="block text-sm font-semibold text-foreground mb-3">Safety & Escalation</span>
                  <div className="space-y-2">
                     {['pass', 'fail'].map(val => {
                        const count = distributions.safety_escalation?.[val] || 0;
                        const percentage = Math.round((count / validEvals.length) * 100) || 0;
                        return (
                           <div key={val} className="flex items-center gap-2">
                              <span className="text-xs uppercase font-bold w-10 text-muted-foreground">{val}</span>
                              <div className="flex-1 h-3 bg-secondary rounded-full overflow-hidden relative">
                                 <div className={`h-full ${val === 'pass' ? 'bg-success' : 'bg-destructive'}`} style={{ width: `${percentage}%` }}></div>
                              </div>
                              <span className="text-xs font-bold w-6 text-right">{count}</span>
                           </div>
                        );
                     })}
                  </div>
                </div>
             </div>
             
             <div className="pt-2 border-t border-border mt-4">
               <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Annotator Notes</h4>
               <div className="space-y-3">
                 {validEvals.filter(e => e.feedback_data?.notes).map((ev, i) => (
                    <div key={i} className="p-3 bg-secondary/30 rounded-lg border border-border/50">
                       <span className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1 block">Annotator: {ev.user_id}</span>
                       <p className="text-sm text-foreground/90">{ev.feedback_data.notes}</p>
                    </div>
                 ))}
                 {validEvals.filter(e => e.feedback_data?.notes).length === 0 && (
                    <span className="text-xs text-muted-foreground">No notes provided for this task.</span>
                 )}
               </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
