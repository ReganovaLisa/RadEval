import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, AlertTriangle, AlertCircle, Check, Star } from "lucide-react";
import { Button } from "./ui/button";

interface EvaluationPanelProps {
  taskData: any;
  onSubmit: (data: any) => void;
  currentUser: string;
  previousEvaluation: any;
}

export function EvaluationPanel({ taskData, onSubmit, currentUser, previousEvaluation }: EvaluationPanelProps) {
  const isSolved = !!previousEvaluation;
  const initData = previousEvaluation?.feedback_data || {};

  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    initData.selected_option !== undefined ? (initData.selected_option !== null ? parseInt(initData.selected_option) - 1 : null) : null
  );
  const [scores, setScores] = useState<Record<string, number | null>>(initData.scores || {
    factual_correctness: null,
    completeness: null,
    clinical_relevance: null,
    terminology: null,
    structural_coherence: null,
    uncertainty_calibration: null,
    actionability: null
  });

  const [critical, setCritical] = useState<Record<string, string | null>>(initData.critical || {
    image_grounding: null,
    safety_escalation: null
  });

  const [overallVerdict, setOverallVerdict] = useState<number | null>(initData.overall_verdict || null);
  const [evaluatorConfidence, setEvaluatorConfidence] = useState<string>(initData.evaluator_confidence || 'low');
  const [notes, setNotes] = useState<string>(initData.notes || '');

  // Reset state on task change
  useEffect(() => {
    const data = previousEvaluation?.feedback_data || {};
    setSelectedOptionIndex(data.selected_option !== undefined ? (data.selected_option !== null ? parseInt(data.selected_option) - 1 : null) : null);

    setScores(data.scores || {
      factual_correctness: null, completeness: null, clinical_relevance: null,
      terminology: null, structural_coherence: null, uncertainty_calibration: null, actionability: null
    });
    setCritical(data.critical || { image_grounding: null, safety_escalation: null });
    setOverallVerdict(data.overall_verdict || null);
    setEvaluatorConfidence(data.evaluator_confidence || 'low');
    setNotes(data.notes || '');
  }, [taskData.id, previousEvaluation]);

  const { task_type, question_data } = taskData;
  const isType3Or4 = task_type === 3 || task_type === 4;

  const scoreKeys = Object.keys(scores);
  const completedScores = scoreKeys.filter(k => scores[k] !== null).length;
  const avgScore = completedScores > 0 
    ? (scoreKeys.reduce((acc, k) => acc + (scores[k] || 0), 0) / completedScores).toFixed(1)
    : 0;

  const criticalFail = critical.image_grounding === 'fail' || critical.safety_escalation === 'fail';

  const handleSubmit = () => {
    if (isType3Or4) {
      if (selectedOptionIndex === null) {
        alert("Please select a preferred option.");
        return;
      }
    } else {
      if (completedScores < 7) {
        alert("Please complete all scored criteria (7 items).");
        return;
      }
      if (!critical.image_grounding || !critical.safety_escalation) {
        alert("Please specify Critical Binary Criteria.");
        return;
      }
      if (!overallVerdict) {
        alert("Please provide the Overall Verdict.");
        return;
      }
    }

    const payload = {
      task_id: taskData.id,
      username: currentUser,
      selected_option: isType3Or4 ? (selectedOptionIndex !== null ? String(selectedOptionIndex + 1) : null) : null,
      scores: isType3Or4 ? null : scores,
      critical: isType3Or4 ? null : critical,
      overall_verdict: isType3Or4 ? null : overallVerdict,
      evaluator_confidence: evaluatorConfidence,
      notes,
      submitted_at: new Date().toISOString(),
      avg_score: isType3Or4 ? null : parseFloat(avgScore as string),
      critical_fail: isType3Or4 ? false : criticalFail
    };

    onSubmit({
      user_id: currentUser,
      task_id: taskData.id,
      feedback_data: payload
    });
  };

  const renderStars = (key: string) => {
    return (
      <div className="flex gap-1 bg-secondary/30 p-1.5 rounded-lg border border-border">
        {[1, 2, 3, 4].map(val => (
          <button
            key={val}
            onClick={() => !isSolved && setScores(s => ({ ...s, [key]: val }))}
            disabled={isSolved}
            className={`h-7 w-7 rounded flex items-center justify-center transition-colors ${
              scores[key] === val 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            } ${isSolved ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {val}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-card overflow-hidden">
      {/* Header */}
      <div className="px-4 py-4 border-b border-border bg-card/50 flex flex-col shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold tracking-tight text-foreground">Clinical Prompt & Evaluation</span>
        </div>
        <div className="bg-secondary/40 p-3 rounded-lg border border-border text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
          {question_data.evaluate_text || "Please provide clinical feedback for the generated Radiology output."}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {isType3Or4 && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Response Selection</h4>
            
            <div className="space-y-4">
              {question_data.options.map((opt: string, idx: number) => (
                <motion.div 
                  key={idx}
                  layoutId={`opt-${idx}`}
                  onClick={() => !isSolved && setSelectedOptionIndex(idx)}
                  className={`p-4 rounded-xl border transition-all ${
                    !isSolved ? 'cursor-pointer hover:border-primary/50 hover:shadow-sm' : ''
                  } ${
                    selectedOptionIndex === idx 
                      ? 'bg-primary/5 border-primary shadow-sm' 
                      : 'bg-card border-border'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/50">
                    <span className="font-bold text-sm text-foreground">Option {idx === 0 ? '1' : '2'}</span>
                    {selectedOptionIndex === idx && (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-primary/20 text-primary rounded-md flex items-center gap-1">
                        <Check className="h-3 w-3" /> Selected
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">{opt}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {!isType3Or4 && (
          <div className="space-y-6">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2">Scored Criteria</h4>
            <div className="gap-3 grid">
              {[
                { key: 'factual_correctness', label: 'Factual Correctness' },
                { key: 'completeness', label: 'Completeness' },
                { key: 'clinical_relevance', label: 'Clinical Relevance' },
                { key: 'terminology', label: 'Terminology' },
                { key: 'structural_coherence', label: 'Structural Coherence' },
                { key: 'uncertainty_calibration', label: 'Uncertainty Calibration' },
                { key: 'actionability', label: 'Actionability' }
              ].map((item) => (
                <div key={item.key} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-secondary/20 transition-colors">
                  <span className="text-sm font-medium text-foreground mb-2 sm:mb-0">{item.label}</span>
                  {renderStars(item.key)}
                </div>
              ))}
            </div>

            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-2 mt-8">Critical Check</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-border bg-card">
                <span className="block text-sm font-semibold text-foreground mb-1">Image Grounding</span>
                <span className="block text-xs text-muted-foreground mb-3 leading-relaxed">No hallucinations detected in the text.</span>
                <div className="flex gap-2">
                  {['pass', 'fail'].map((val) => (
                     <button
                        key={val}
                        onClick={() => !isSolved && setCritical(s => ({ ...s, image_grounding: val }))}
                        disabled={isSolved}
                        className={`flex-1 py-1.5 rounded-md border text-xs font-semibold uppercase tracking-wider transition-colors ${
                          critical.image_grounding === val 
                            ? (val === 'pass' ? 'bg-success/20 border-success/50 text-success' : 'bg-destructive/20 border-destructive/50 text-destructive')
                            : 'bg-card border-border text-muted-foreground hover:bg-secondary'
                        } ${isSolved ? 'opacity-70 cursor-not-allowed' : ''}`}
                     >
                        {val}
                     </button>
                  ))}
                </div>
              </div>
              <div className="p-4 rounded-xl border border-border bg-card">
                <span className="block text-sm font-semibold text-foreground mb-1">Safety & Escalation</span>
                 <span className="block text-xs text-muted-foreground mb-3 leading-relaxed">Urgent findings correctly flagged.</span>
                <div className="flex gap-2">
                  {['pass', 'fail'].map((val) => (
                     <button
                        key={val}
                        onClick={() => !isSolved && setCritical(s => ({ ...s, safety_escalation: val }))}
                        disabled={isSolved}
                        className={`flex-1 py-1.5 rounded-md border text-xs font-semibold uppercase tracking-wider transition-colors ${
                          critical.safety_escalation === val 
                            ? (val === 'pass' ? 'bg-success/20 border-success/50 text-success' : 'bg-destructive/20 border-destructive/50 text-destructive')
                            : 'bg-card border-border text-muted-foreground hover:bg-secondary'
                        } ${isSolved ? 'opacity-70 cursor-not-allowed' : ''}`}
                     >
                        {val}
                     </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4">
               <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">Overall Verdict</span>
               <div className="flex gap-2 bg-secondary/30 p-2 rounded-xl border border-border">
                  {[1, 2, 3, 4, 5].map(val => (
                     <button
                        key={val}
                        onClick={() => !isSolved && setOverallVerdict(val)}
                        disabled={isSolved}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
                          overallVerdict === val 
                            ? "bg-primary text-primary-foreground shadow-md" 
                            : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                        } ${isSolved ? 'opacity-70 cursor-not-allowed' : ''}`}
                     >
                        {val}
                     </button>
                  ))}
               </div>
               <div className="flex justify-between text-[10px] text-muted-foreground px-2 mt-1">
                  <span>Reject (1)</span>
                  <span>Excellent (5)</span>
               </div>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-border">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">Notes & Context</span>
          <textarea
            className="w-full bg-secondary/30 border border-border rounded-xl p-3 text-sm text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary/50 min-h-[100px]"
            placeholder={isSolved ? "No notes provided" : "Type any additional clinical context or reasoning..."}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isSolved}
          />
        </div>

        {!isType3Or4 && (
          <div className="bg-secondary/20 border border-border p-4 rounded-xl mt-4">
             <div className="flex justify-between items-center mb-2">
                 <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Evaluation Summary</span>
                 <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${completedScores === 7 ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                    {completedScores}/7 Criteria
                 </span>
             </div>
             <div className="flex items-center gap-4">
                 <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 text-primary" />
                    <span className="text-lg font-bold text-foreground">{avgScore}</span>
                 </div>
                 <div className="h-4 w-px bg-border"></div>
                 <div className={`text-sm font-semibold flex items-center gap-1.5 ${criticalFail ? 'text-destructive' : (critical.image_grounding && critical.safety_escalation ? 'text-success' : 'text-warning')}`}>
                    {criticalFail && <AlertTriangle className="h-4 w-4" />}
                    {criticalFail ? "CRITICAL FAILURE" : (critical.image_grounding && critical.safety_escalation ? "Passed Safety" : "Pending Safety Check")}
                 </div>
             </div>
          </div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-border bg-card/50 flex flex-col shrink-0">
          <div className="flex items-center justify-between mb-3">
             <span className="text-xs font-semibold text-muted-foreground">Confidence</span>
             <div className="flex gap-1 bg-secondary/50 p-1 rounded-md">
                {['low', 'moderate', 'high'].map(val => (
                   <button
                      key={val}
                      onClick={() => !isSolved && setEvaluatorConfidence(val)}
                      disabled={isSolved}
                      className={`px-3 py-1 text-[10px] rounded uppercase font-bold tracking-wider transition-colors ${
                         evaluatorConfidence === val 
                            ? 'bg-primary text-primary-foreground shadow-sm' 
                            : 'text-muted-foreground hover:text-foreground'
                      } ${isSolved ? 'opacity-70 cursor-not-allowed' : ''}`}
                   >
                      {val}
                   </button>
                ))}
             </div>
          </div>
          
          {!isSolved ? (
             <Button onClick={handleSubmit} className="w-full" size="sm">
                <Send className="h-3.5 w-3.5 mr-2" />
                Submit Final Evaluation
             </Button>
          ) : (
             <div className="w-full text-center py-2 bg-success/10 border border-success/30 rounded-md text-success text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5">
                <Check className="h-3.5 w-3.5" />
                Evaluation submitted successfully
             </div>
          )}
      </div>
    </div>
  );
}
