import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { UploadCloud, FileText, Brain, Activity, Target, AlertTriangle, CheckCircle2, Stethoscope, Loader2 } from "lucide-react";
import { analyzeForensicReport } from "@/lib/ai";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/autopsy")({
  component: AutopsyPage,
  head: () => ({ meta: [{ title: "Autopsy Analysis — Forensic AI" }, { name: "description", content: "AI analysis of autopsy reports & medical findings." }] }),
});

function AutopsyPage() {
  const [drag, setDrag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([
    { l: "autopsy_FRS-0891.pdf", s: "3.2 MB", status: "processed" },
  ]);

  // AI Extracted State
  const [injuries, setInjuries] = useState<any[]>([
    { l: "Ligature marks (anterior neck)", c: 96, severity: "critical" },
    { l: "Petechial hemorrhage (conjunctiva)", c: 94, severity: "critical" },
    { l: "Blunt trauma — occipital region", c: 91, severity: "critical" },
  ]);
  const [observations, setObservations] = useState<any[]>([
    { l: "Cyanosis", v: "Marked, facial", t: "critical" },
    { l: "Pulmonary edema", v: "Bilateral, moderate", t: "warning" },
  ]);
  const [cause, setCause] = useState<any>({
    primary: "Asphyxiation by manual strangulation",
    confidence: 92.4,
    secondary: "Blunt force cranial trauma (peri-mortem)"
  });
  const [reasoning, setReasoning] = useState<any[]>([
    { t: "Pattern Match", d: "Injury distribution matches known strangulation cases (92.4% similarity)." },
  ]);
  const [keywords, setKeywords] = useState<string[]>(["asphyxiation", "strangulation", "petechiae"]);
  const [datasetMatches, setDatasetMatches] = useState<any[]>([]);

  const processFile = async (file: File) => {
    setLoading(true);
    setFiles(prev => [{ l: file.name, s: `${(file.size / 1024 / 1024).toFixed(1)} MB`, status: "analyzing" }, ...prev]);
    
    try {
      // 1. Get LLM Analysis from uploaded file
      const res = await analyzeForensicReport({ 
        data: { filename: file.name, content: `Analyzing report: ${file.name}` } 
      });

      if (res) {
        setInjuries(res.injuries || []);
        setObservations(res.observations || []);
        setCause(res.causeOfDeath || {});
        setReasoning(res.reasoning || []);
        setKeywords(res.keywords || []);
        
        // 2. SEPARATE: Cross-reference with the Trained Dataset (from the notebook logic)
        // We use keywords/injuries from the analysis to query our trained engine
        const symptoms = res.injuries?.map((i: any) => i.l.toLowerCase()) || [];
        try {
          const datasetRes = await fetch("http://localhost:8000/api/analyze/dataset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ symptoms })
          });
          const datasetData = await datasetRes.json();
          setDatasetMatches(datasetData.matches || []);
        } catch (e) {
          console.error("Dataset Engine Offline", e);
        }

        setFiles(prev => prev.map(f => f.l === file.name ? { ...f, status: "processed" } : f));
      }
    } catch (err) {
      console.error(err);
      setFiles(prev => prev.map(f => f.l === file.name ? { ...f, status: "error" } : f));
    } finally {
      setLoading(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDrag(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  return (
    <DashboardLayout title="Autopsy Analysis" subtitle="AI-driven medical findings extraction & cause-of-death reasoning">
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="glass-card neon-border rounded-2xl p-6 lg:col-span-2 relative overflow-hidden">
          <div className="absolute inset-0 bg-rgb opacity-[0.04]" />
          <label
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            className={`relative block text-center py-10 border-2 border-dashed rounded-2xl cursor-pointer transition-smooth ${
              drag ? "border-cyan bg-cyan/10 glow-cyan" : "border-glass-border hover:border-cyan/50"
            }`}
          >
            <input type="file" className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
              }}
            />
            <div className="mx-auto h-16 w-16 rounded-2xl bg-primary-gradient grid place-items-center glow-cyan animate-float">
              {loading ? <Loader2 className="h-7 w-7 text-background animate-spin" /> : <UploadCloud className="h-7 w-7 text-background" />}
            </div>
            <div className="mt-4 font-semibold text-lg">{loading ? "Neural Engine Analyzing..." : "Drop forensic PDF / DOCX here"}</div>
            <div className="text-xs text-muted-foreground mt-1">unstructured forensic reports · Featherless AI NLP processing</div>
            <div className="mt-5 inline-flex px-5 py-2 rounded-xl bg-primary-gradient text-background text-sm font-semibold transition-smooth hover:glow-magenta">Browse files</div>
          </label>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
            {files.map((f) => (
              <div key={f.l} className="glass rounded-xl p-3 flex items-center gap-3">
                <FileText className="h-5 w-5 text-cyan shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold truncate">{f.l}</div>
                  <div className="text-[10px] text-muted-foreground">{f.s} · {f.status}</div>
                </div>
                <span className={`h-2 w-2 rounded-full ${f.status === "processed" ? "bg-safe" : "bg-warning animate-pulse"}`} />
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-violet" />
            <h3 className="font-bold">AI Confidence</h3>
          </div>
          <div className="relative mt-4 h-40 grid place-items-center">
            <svg viewBox="0 0 120 120" className="-rotate-90 h-40 w-40">
              <circle cx="60" cy="60" r="50" stroke="var(--glass-border)" strokeWidth="10" fill="none" />
              <circle cx="60" cy="60" r="50" stroke="var(--neon-cyan)" strokeWidth="10" fill="none"
                strokeDasharray={`${2 * Math.PI * 50 * (cause?.confidence || 90) / 100} ${2 * Math.PI * 50}`} strokeLinecap="round" className="transition-all duration-1000" />
            </svg>
            <div className="absolute text-center">
              <div className="text-3xl font-bold">{Math.round(cause?.confidence || 90)}%</div>
              <div className="text-[10px] text-muted-foreground">Diagnostic confidence</div>
            </div>
          </div>
          <div className="mt-2 glass rounded-lg p-3 text-xs text-muted-foreground">
            Processed via **Featherless AI** using Meta-Llama-3.1-8B-Instruct model for forensic entity extraction.
          </div>
        </div>
      </section>

      <AnimatePresence mode="wait">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={files[0].l} className="space-y-5">
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2"><Activity className="h-5 w-5 text-cyan" /><h3 className="font-bold">Extracted Injury Patterns</h3></div>
              <div className="mt-4 space-y-3">
                {injuries.map((f) => (
                  <div key={f.l}>
                    <div className="flex justify-between text-xs items-center">
                      <span className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full ${f.severity === "critical" ? "bg-critical" : "bg-warning"}`} />
                        {f.l}
                      </span>
                      <span className="font-mono text-cyan">{f.c}%</span>
                    </div>
                    <div className="h-1.5 mt-1 bg-glass rounded-full overflow-hidden">
                      <div className="h-full bg-rgb" style={{ width: `${f.c}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2"><Stethoscope className="h-5 w-5 text-magenta" /><h3 className="font-bold">Medical Observations</h3></div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {observations.map((o) => (
                  <div key={o.l} className="glass rounded-xl p-3">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{o.l}</div>
                    <div className={`text-sm font-semibold mt-0.5 text-${o.t || "cyan"}`}>{o.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2"><Target className="h-5 w-5 text-magenta" /><h3 className="font-bold">Probable Cause of Death</h3></div>
              <div className="mt-4 glass rounded-xl p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Primary</div>
                <div className="mt-1 text-lg font-bold text-gradient">{cause?.primary}</div>
                <div className="mt-2 text-xs text-safe flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" /> AI Confidence: {cause?.confidence}%</div>
              </div>
              {cause?.secondary && (
                <div className="mt-3 glass rounded-xl p-4">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Secondary contributing</div>
                  <div className="mt-1 text-sm font-semibold">{cause.secondary}</div>
                </div>
              )}
              <div className="mt-4">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Forensic keyword highlights</div>
                <div className="flex flex-wrap gap-2">
                  {keywords.map((k) => (
                    <span key={k} className="text-[11px] px-2.5 py-1 rounded-full glass border border-glass-border text-cyan">#{k}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass-card neon-border rounded-2xl p-6">
              <div className="flex items-center gap-2"><Brain className="h-5 w-5 text-violet" /><h3 className="font-bold">Explainable AI Reasoning</h3>
                <span className="ml-auto text-[10px] uppercase tracking-wider px-2 py-1 rounded-md bg-warning/20 text-warning flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> High Caution</span>
              </div>
              <div className="mt-4 space-y-3">
                {reasoning.map((c) => (
                  <div key={c.t} className="glass rounded-xl p-3">
                    <div className="text-xs text-cyan font-semibold">{c.t}</div>
                    <div className="mt-1 text-xs text-muted-foreground leading-relaxed">{c.d}</div>
                  </div>
                ))}
              </div>

              {/* DATASET CORRELATION SECTION */}
              {datasetMatches.length > 0 && (
                <div className="mt-5 border-t border-glass-border pt-4">
                  <div className="text-[10px] uppercase tracking-wider text-violet font-bold mb-2">Historical Dataset Correlation (WiDS)</div>
                  <div className="space-y-2">
                    {datasetMatches.map((m: any) => (
                      <div key={m.pattern} className="flex justify-between items-center glass p-2 rounded-lg border border-violet/20">
                        <span className="text-xs text-violet font-semibold uppercase">{m.pattern}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-violet/20 text-violet">Match: {(m.match_score * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </motion.div>
      </AnimatePresence>
    </DashboardLayout>
  );
}
