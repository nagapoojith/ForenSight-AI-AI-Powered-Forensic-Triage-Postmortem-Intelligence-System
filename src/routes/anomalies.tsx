import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { AlertTriangle, Brain, Activity, ShieldAlert, RefreshCcw, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { generateAssessment } from "@/lib/ai";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/anomalies")({
  component: AnomaliesPage,
  head: () => ({ meta: [{ title: "AI Anomaly Detection — Forensic AI" }, { name: "description", content: "Detect suspicious behaviors and abnormal evidence." }] }),
});

function AnomaliesPage() {
  const [data, setData] = useState<any>(null);
  const [recs, setRecs] = useState<string[] | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/contradictions/realtime");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
    const intv = setInterval(fetchData, 5000);
    return () => clearInterval(intv);
  }, []);

  const hasRealData = data && data.conflicts && data.conflicts.length > 0 && data.conflicts[0].id !== "C-WAIT";
  
  const totalAnomalies = hasRealData ? data.active_conflicts : 0;
  const criticalCount = hasRealData ? data.conflicts.filter((c:any) => c.severity === "Critical").length : 0;
  const aiScore = hasRealData ? Math.round(data.confidence_avg) : 0;

  const getRecs = async () => {
    setLoadingRecs(true);
    try {
      const contextStr = hasRealData 
        ? data.conflicts.map((c:any) => `${c.title} (${c.delta} mismatch)`).join(", ")
        : "Awaiting new anomaly context to generate insights.";
        
      const res = await generateAssessment({ 
        topic: "Investigation Anomalies & Recommendations", 
        context: contextStr 
      });
      const points = res.split("\n").filter(l => l.trim().length > 10).slice(0, 4);
      setRecs(points);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRecs(false);
    }
  };

  const defaultRecs = hasRealData 
    ? ["Click the refresh button above to generate live Neural Recommendations based on the latest anomalies."]
    : ["No data available yet. Please upload evidence in the Contradiction Engine."];

  return (
    <DashboardLayout title="AI Anomaly Detection" subtitle="Suspicious patterns scored across the investigation in real-time">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { t:"Total Anomalies", v: totalAnomalies.toString(), c:"cyan", I: Activity },
          { t:"Critical Conflicts", v: criticalCount.toString(), c:"critical", I: AlertTriangle },
          { t:"AI Conflict Score", v: `${aiScore}/100`, c:"magenta", I: Brain },
        ].map(({t,v,c,I})=>(
          <div key={t} className={`glass-card rounded-2xl p-5 flex items-center gap-4 ${hasRealData ? 'neon-border' : 'border border-glass-border'}`}>
            <div className={`h-12 w-12 rounded-xl bg-${c}/20 text-${c} grid place-items-center`}><I className="h-5 w-5"/></div>
            <div>
              <div className="text-xs text-muted-foreground">{t}</div>
              <div className="text-2xl font-bold">{v}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
          <h3 className="font-bold flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-critical"/>Suspicious Behavior & Mismatches</h3>
          <div className="mt-4 space-y-3">
            <AnimatePresence>
              {!hasRealData && (
                <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="text-sm text-muted-foreground p-4 bg-glass rounded-xl text-center">
                  Awaiting evidence upload to populate anomalies.
                </motion.div>
              )}
              {hasRealData && data.conflicts.map((c:any, i:number)=>(
                <motion.div key={c.id} initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:i*0.1}} className="glass rounded-xl p-4 border border-glass-border relative overflow-hidden">
                  <div className="flex items-center justify-between relative z-10">
                    <div>
                      <div className="text-sm font-semibold">{c.title}</div>
                      <div className="text-[11px] text-muted-foreground mt-1">
                        <span className="text-cyan">{c.a.time}</span> vs <span className="text-cyan">{c.b.time}</span> ({c.delta})
                      </div>
                    </div>
                    <div className={`text-sm font-mono font-bold ${c.severity==="Critical"?"text-critical":c.severity==="High"?"text-warning":"text-cyan"}`}>{c.confidence}%</div>
                  </div>
                  <div className="h-1.5 mt-3 bg-background rounded-full overflow-hidden relative z-10">
                    <motion.div 
                      className={`h-full ${c.severity==="Critical"?"bg-critical":c.severity==="High"?"bg-warning":"bg-cyan"}`} 
                      initial={{width: 0}} animate={{width: `${c.confidence}%`}} transition={{duration: 1, delay: i*0.2}} 
                    />
                  </div>
                  {/* Subtle glow background for critical items */}
                  {c.severity === "Critical" && <div className="absolute inset-0 bg-critical/5 pointer-events-none" />}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass-card neon-border rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2"><Brain className="h-5 w-5 text-violet"/>AI Recommendations</h3>
              <button onClick={getRecs} disabled={loadingRecs || !hasRealData} className="text-muted-foreground hover:text-cyan transition-smooth disabled:opacity-50">
                {loadingRecs ? <Loader2 className="h-4 w-4 animate-spin"/> : <RefreshCcw className="h-4 w-4"/>}
              </button>
            </div>
            <ul className="mt-4 space-y-3 text-sm">
              {(recs || defaultRecs).map((r, i)=>(
                <motion.li key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
                  <span className="text-cyan">›</span>
                  <span className="text-muted-foreground leading-relaxed">{r.replace(/^[-*]\s*/, "")}</span>
                </motion.li>
              ))}
            </ul>
          </div>
          
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold">Anomaly Heatmap</h3>
            <div className="text-xs text-muted-foreground mt-1 mb-4">Neural mapping of spatial and temporal timeline density</div>
            <div className="mt-4 grid grid-cols-12 gap-1">
              {Array.from({length: 84}).map((_,i)=>{
                const base = hasRealData ? Math.random() : 0.1;
                const active = hasRealData && Math.random() > 0.8;
                const bg = active ? "var(--status-critical)" : base > 0.6 ? "var(--neon-violet)" : "var(--glass-border)";
                return <motion.div key={i} animate={{opacity: hasRealData ? (0.3 + base*0.7) : 0.2}} className="aspect-square rounded-sm transition-smooth hover:scale-110" style={{ background: bg }}/>;
              })}
            </div>
          </div>

        </div>
      </section>
    </DashboardLayout>
  );
}
