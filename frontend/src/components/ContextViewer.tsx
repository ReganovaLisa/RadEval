import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, User, Scan, Info } from "lucide-react";

interface ContextViewerProps {
  taskData: any;
}

export function ContextViewer({ taskData }: ContextViewerProps) {
  const { task_type, context_data } = taskData;
  const { demographics, image, images, clinical_history } = context_data || {};

  return (
    <div className="flex flex-col h-full bg-background border-r border-border overflow-y-auto">
      <div className="p-4 border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-10 flex items-center justify-between">
         <div className="flex items-center gap-2">
            <Scan className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold tracking-tight text-foreground">Clinical Context</h2>
         </div>
         <div className="px-2.5 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold">
           Task Type {task_type}
         </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Demographics Card */}
        {demographics && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/50">
               <User className="h-4 w-4 text-muted-foreground" />
               <h3 className="text-sm font-semibold">Patient Demographics</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-muted-foreground block mb-1">Age</span>
                <span className="text-sm font-medium">{demographics.age}</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block mb-1">Sex</span>
                <span className="text-sm font-medium">{demographics.sex}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Clinical History */}
        {clinical_history && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-border bg-card p-4 shadow-sm"
          >
             <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/50">
               <Info className="h-4 w-4 text-muted-foreground" />
               <h3 className="text-sm font-semibold">Clinical History</h3>
            </div>
            <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
              {clinical_history}
            </p>
          </motion.div>
        )}

        {/* Images Display */}
        {task_type === 1 || task_type === 3 ? (
          <motion.div 
             initial={{ opacity: 0, scale: 0.98 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.2 }}
             className="rounded-xl border border-border bg-black overflow-hidden relative group"
          >
            <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 flex items-center gap-1.5 rounded-md border border-white/10 z-10">
                <AlertCircle className="h-3 w-3 text-primary" />
                <span className="text-[10px] font-medium text-white">Primary Scan</span>
            </div>
            <img 
               src={image} 
               alt="Radiology Scan" 
               className="w-full h-auto object-contain max-h-[600px] transition-transform duration-500 ease-out group-hover:scale-[1.02]" 
            />
          </motion.div>
        ) : (
          <div className="space-y-4">
             <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 mb-2">
                 <Scan className="h-4 w-4" /> Available Scans ({images?.length || 0})
             </h3>
             {images?.map((imgObj: any, idx: number) => (
                <motion.div 
                   key={idx}
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: 0.1 * idx }}
                   className="rounded-xl border border-border bg-card overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="bg-black relative group">
                     <span className="absolute top-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded-md border border-white/10 z-10">
                        Scan {idx + 1}
                     </span>
                     <img 
                        src={imgObj.path} 
                        alt={`Scan ${idx + 1}`} 
                        className="w-full h-auto object-contain max-h-[400px] transition-transform duration-300 group-hover:scale-[1.02]" 
                     />
                  </div>
                  <div className="p-4 bg-secondary/20">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 block">Real Description</span>
                    <p className="text-sm whitespace-pre-wrap text-foreground">{imgObj.real_description}</p>
                  </div>
                </motion.div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}
