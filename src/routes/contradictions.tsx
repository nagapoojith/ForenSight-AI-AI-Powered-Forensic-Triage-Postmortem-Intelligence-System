import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { TiltCard } from "@/components/fx/TiltCard";
import { motion, AnimatePresence } from "framer-motion";
import { 
  GitCompareArrows, AlertTriangle, Clock, Camera, Stethoscope, Smartphone, Activity,
  Upload, ShieldAlert, Cpu, ActivitySquare, ShieldCheck, Database, FileText, Zap, Crosshair
} from "lucide-react";
import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";

export const Route = createFileRoute("/contradictions")({
  component: ContradictionsPage,
  head: () => ({ meta: [{ title: "Contradiction Engine — Forensic AI" }] }),
});

function getIconForSource(src: string) {
  if (src.includes("Autopsy")) return Stethoscope;
  if (src.includes("CCTV") || src.includes("Camera")) return Camera;
  if (src.includes("Mobile") || src.includes("Phone") || src.includes("Device")) return Smartphone;
  if (src.includes("GPS") || src.includes("Geo")) return Clock;
  if (src.includes("Log")) return Database;
  return FileText;
}

function ContradictionsPage() {
  const [data, setData] = useState({
    active_conflicts: 0,
    resolved_today: 0,
    confidence_avg: 0,
    conflicts: [] as any[]
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [caseId, setCaseId] = useState("DEMO-CASE");
  const [uploading, setUploading] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);

  const fetchData = async () => {
    setIsUpdating(true);
    try {
      const res = await fetch(`http://localhost:8000/api/contradictions/realtime?case_id=${caseId}`);
      const json = await res.json();
      setData(json);
      
      // Generate some simulated live logs based on the data
      if (json.conflicts.length > 0 && json.conflicts[0].id !== "C-WAIT") {
        const newLogs = json.conflicts.map((c: any) => ({
          time: new Date().toLocaleTimeString(),
          case: caseId,
          type: c.title,
          status: "Pending Investigation"
        }));
        setLogs(newLogs);
      }
    } catch (e) {
      console.error("Failed to fetch live contradictions");
    } finally {
      setTimeout(() => setIsUpdating(false), 800);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    const formData = new FormData();
    Array.from(e.target.files).forEach(f => formData.append('files', f));

    try {
      const uploadRes = await fetch(`http://localhost:8000/timeline/upload-timeline-evidence?case_id=${caseId}`, {
        method: 'POST', body: formData
      });
      if (uploadRes.ok) {
        // Trigger AI Generation
        await fetch(`http://localhost:8000/timeline/generate-timeline`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ case_id: caseId })
        });
        fetchData();
      }
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  const severityData = [
    { name: "Critical", value: data.conflicts.filter(c => c.severity === "Critical").length || 1, color: "var(--neon-magenta)" },
    { name: "High", value: data.conflicts.filter(c => c.severity === "High").length || 2, color: "var(--status-critical)" },
    { name: "Medium", value: data.conflicts.filter(c => c.severity === "Medium").length || 1, color: "var(--neon-cyan)" }
  ];

  const hasRealData = data.conflicts.length > 0 && data.conflicts[0].id !== "C-WAIT";

  return (
    <DashboardLayout
      title={
        <div className="flex items-center gap-3">
          <Cpu className="h-7 w-7 text-cyan" /> 
          Evidence <span className="text-gradient">Contradiction Engine</span>
        </div>
      }
      subtitle="Cyberpunk Neural Forensic Dashboard • Real-time Multi-Modal Conflict Detection"
    >
      {/* HEADER: UPLOAD & LIVE ALERTS */}
      <section className="flex flex-col lg:flex-row gap-5 mb-6">
        <div className="glass-card neon-border rounded-2xl p-4 flex items-center justify-between flex-1">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-cyan/10 rounded-xl grid place-items-center text-cyan">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] text-cyan font-mono uppercase tracking-widest">Active Investigation</div>
              <input 
                value={caseId} onChange={(e) => setCaseId(e.target.value)}
                className="bg-transparent border-none outline-none text-lg font-bold text-foreground w-32"
              />
            </div>
          </div>
          <label className="cursor-pointer bg-primary-gradient px-6 py-2.5 rounded-xl flex items-center gap-2 hover:opacity-90 transition-smooth hover:glow-violet active:scale-95 text-background font-bold text-sm">
            {uploading ? <Activity className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? "NEURAL INGESTION..." : "UPLOAD EVIDENCE"}
            <input type="file" multiple className="hidden" onChange={handleFileUpload} />
          </label>
        </div>

        {/* SECTION 4: Live Contradiction Alerts */}
        <div className="glass-card rounded-2xl p-4 flex-1 border border-critical/30 relative overflow-hidden flex flex-col justify-center">
          <div className="absolute top-0 left-0 w-1 h-full bg-critical" />
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-4 w-4 text-critical animate-pulse" />
            <div className="text-[10px] font-mono uppercase text-critical tracking-widest">Live Neural Alerts</div>
          </div>
          <div className="h-6 overflow-hidden relative">
            <AnimatePresence mode="popLayout">
              {hasRealData ? (
                <motion.div 
                  key={data.conflicts[0].id}
                  initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}
                  className="text-sm font-semibold text-foreground truncate"
                >
                  <span className="text-critical mr-2">DETECTED:</span> {data.conflicts[0].title}
                </motion.div>
              ) : (
                <div className="text-sm text-muted-foreground italic">Awaiting data ingestion...</div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* TOP ANALYTICS & SEVERITY */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-5 mb-6">
        {/* SECTION 6: Contradiction Severity Indicators */}
        <div className="glass-card rounded-2xl p-5 border border-glass-border lg:col-span-1 relative">
          <h3 className="text-[10px] uppercase font-mono text-muted-foreground mb-4">Severity Analytics</h3>
          <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severityData} innerRadius={35} outerRadius={50} paddingAngle={5} dataKey="value" stroke="none">
                  {severityData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--glass-border)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {severityData.map(s => (
              <div key={s.name} className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-[9px] uppercase font-mono">{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 2 & 7: AI Risk Insights & Analysis Panel */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-3 border border-violet/30 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-64 h-64 bg-violet/5 rounded-full blur-3xl group-hover:bg-violet/10 transition-smooth" />
          <div className="flex items-start justify-between relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <ActivitySquare className="h-5 w-5 text-violet" />
                <h3 className="font-bold uppercase tracking-wider text-sm">AI Risk Insights & Global Analysis</h3>
              </div>
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                {hasRealData 
                  ? `Neural engine has identified ${data.active_conflicts} critical deviations in the evidentiary chain. The suspect's timeline exhibits impossible spatial translations. Recommendation: Immediate subpoena of secondary CCTV networks.`
                  : "Upload multimodal evidence to generate AI risk insights and behavioral profiling."}
              </p>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase text-muted-foreground mb-1">Global Confidence</div>
              <div className="text-3xl font-black text-violet drop-shadow-glow-violet">{data.confidence_avg}%</div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        
        {/* SECTION 1 & 5: Evidence Comparison Viewer & Table */}
        <div className="xl:col-span-2 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <Crosshair className="h-5 w-5 text-cyan" />
            <h3 className="font-bold text-sm uppercase tracking-wider">Evidence Comparison Viewer</h3>
          </div>
          
          <AnimatePresence mode="popLayout">
            {data.conflicts.map((c, i) => (
              <motion.div
                key={c.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.1 }}
              >
                <TiltCard intensity={2} className={`glass-card rounded-2xl p-6 relative overflow-hidden border ${c.severity === 'Critical' ? 'border-critical/50 shadow-glow-magenta' : 'border-glass-border'}`}>
                  {c.severity === 'Critical' && <div className="absolute -inset-px rounded-2xl pointer-events-none opacity-20 animate-pulse-glow bg-critical" />}
                  
                  {/* Top Bar */}
                  <div className="relative flex items-center justify-between mb-6 pb-4 border-b border-glass-border">
                    <div className="flex items-center gap-3">
                      <div className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${c.severity === 'Critical' ? 'bg-critical text-background' : 'bg-cyan/20 text-cyan'}`}>
                        {c.severity}
                      </div>
                      <div className="font-bold text-foreground">{c.title}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-[10px] text-muted-foreground font-mono">ID: {c.id}</div>
                      <div className="text-[10px] font-mono text-cyan bg-cyan/10 px-2 py-1 rounded">CONF: {c.confidence}%</div>
                    </div>
                  </div>

                  {/* Comparison Panels */}
                  <div className="relative grid md:grid-cols-2 gap-6">
                    {[c.a, c.b].map((side, idx) => {
                      if(!side) return null;
                      const Icon = getIconForSource(side.src);
                      return (
                        <div key={idx} className="glass rounded-xl p-5 border border-glass-border relative overflow-hidden group">
                          <div className={`absolute top-0 left-0 w-1 h-full ${idx === 0 ? 'bg-cyan' : 'bg-violet'}`} />
                          <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                              <Icon className={`h-4 w-4 ${idx === 0 ? 'text-cyan' : 'text-violet'}`} /> {side.src}
                            </div>
                            <div className={`font-mono font-bold text-lg ${idx === 0 ? 'text-cyan' : 'text-violet'}`}>{side.time}</div>
                          </div>
                          <div className="text-sm text-foreground bg-background/40 p-3 rounded-lg border border-glass-border leading-relaxed">
                            {side.claim}
                          </div>
                        </div>
                      );
                    })}
                    
                    {/* Conflict Node */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background border-2 border-critical flex items-center justify-center z-10 shadow-glow-magenta">
                      <GitCompareArrows className="h-5 w-5 text-critical" />
                    </div>
                  </div>
                  
                  {/* Status Footer */}
                  <div className="mt-5 flex items-center justify-between text-[10px] uppercase font-mono tracking-widest">
                    <div className="text-muted-foreground flex items-center gap-2">
                      <ShieldAlert className="h-3 w-3 text-critical" /> Status: <span className="text-critical font-bold">Unresolved Conflict</span>
                    </div>
                    <div className="text-cyan">Delta Offset: <span className="font-bold">{c.delta}</span></div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* SIDEBAR: SECTION 3 & 8 */}
        <div className="space-y-6">
          
          {/* SECTION 3: Timeline Comparison */}
          <div className="glass-card rounded-2xl p-5 border border-glass-border">
            <div className="flex items-center gap-2 mb-5">
              <Clock className="h-4 w-4 text-magenta" />
              <h3 className="font-bold text-xs uppercase tracking-wider">Timeline Discrepancy</h3>
            </div>
            <div className="relative pl-4 space-y-6 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-glass-border">
              {hasRealData ? data.conflicts.slice(0, 2).map((c, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-critical shadow-glow-magenta" />
                  <div className="text-[10px] font-mono text-cyan mb-1">{c.a?.time || "--:--"}</div>
                  <div className="text-xs text-foreground font-semibold">{c.a?.src}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">Conflicts with {c.b?.src} at {c.b?.time}</div>
                </div>
              )) : (
                <div className="text-xs text-muted-foreground italic">No timeline data available.</div>
              )}
            </div>
          </div>

          {/* SECTION 8: Recent Logs */}
          <div className="glass-card rounded-2xl p-5 border border-glass-border">
            <div className="flex items-center gap-2 mb-5">
              <FileText className="h-4 w-4 text-cyan" />
              <h3 className="font-bold text-xs uppercase tracking-wider">Recent Logs</h3>
            </div>
            <div className="space-y-3">
              {logs.length > 0 ? logs.map((log, i) => (
                <div key={i} className="glass p-3 rounded-xl border border-glass-border">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[9px] font-mono text-cyan">{log.time}</span>
                    <span className="text-[9px] font-mono bg-cyan/10 text-cyan px-1.5 py-0.5 rounded">{log.case}</span>
                  </div>
                  <div className="text-[10px] font-bold text-foreground mb-1 truncate">{log.type}</div>
                  <div className="text-[9px] uppercase tracking-widest text-critical flex items-center gap-1">
                    <AlertTriangle className="h-2 w-2" /> {log.status}
                  </div>
                </div>
              )) : (
                <div className="text-xs text-muted-foreground italic">No recent contradiction logs.</div>
              )}
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}

