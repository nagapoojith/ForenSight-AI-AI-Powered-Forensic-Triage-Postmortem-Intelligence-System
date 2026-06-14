import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Camera, Smartphone, MapPin, GitBranch, AlertTriangle, Activity, Sparkles, ShieldCheck, CheckCircle2, Info, BrainCircuit } from "lucide-react";
import { useEffect, useState } from "react";
import { callFastAPI } from "@/lib/ai";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/evidence")({
  component: EvidencePage,
  head: () => ({ meta: [{ title: "Digital Evidence — Forensic AI" }, { name: "description", content: "CCTV, mobile metadata, and geolocation correlation." }] }),
});

function EvidencePage() {
  const [pings, setPings] = useState<any[]>([]);
  const [contradictions, setContradictions] = useState<any[]>([]);
  const [eventLogs, setEventLogs] = useState<any[]>([]);
  const [riskScore, setRiskScore] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [toast, setToast] = useState<{ message: string; sub: string; type?: string } | null>(null);

  const fetchTelemetry = async () => {
    try {
      const data = await callFastAPI({ data: { endpoint: "/api/evidence/telemetry" } });
      if (data && !data.error) {
        setPings(data.pings || []);
        setContradictions(data.contradictions || []);
        setEventLogs(data.event_logs || []);
        setRiskScore(data.risk_score || 0);
      } else {
        // DEFAULT SCENARIO LOAD
        setPings([
            {x: 100, y: 240, label: "8:00 PM - CCTV Entry (Mall A)"},
            {x: 140, y: 210, label: "8:03 PM - GPS Detected near Mall"},
            {x: 450, y: 120, label: "8:20 PM - CCTV Exit (Mall A)"}
        ]);
        setRiskScore(88);
        setContradictions([
            {t: "Suspicious Movement", d: "Person detected in CCTV but Phone ping shows 50m offset at 8:03 PM.", s: "High"}
        ]);
        setEventLogs([
            {time: "20:00:12", event: "Face ID Match: Suspect A", source: "CCTV-04"},
            {time: "20:03:45", event: "Signal Acquired: IMEI-9921", source: "Cell Tower 02"}
        ]);
      }
    } catch (e) {
      console.error("Telemetry failed", e);
    }
  };

  useEffect(() => {
    fetchTelemetry();
  }, []);

  const handleUpload = async (type: string) => {
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch(`http://localhost:8000/api/analyze/realtime-evidence`, {
          method: 'POST',
          body: formData
        });
        const result = await response.json();
        
        if (result.prediction) {
          const pred = result.prediction;
          // INSTANT PREDICTION UPDATE
          setToast({
            message: pred.vision_metadata ? "YOLO-v8 Analysis Complete" : "Neural Prediction Complete",
            sub: pred.vision_metadata 
              ? `Detected: ${pred.vision_metadata.detections.join(", ")} | Conf: ${pred.vision_metadata.confidence}%`
              : `Extracted ${pred.events_found} events from ${file.name}.`,
            type: "brain"
          });
          
          if (pred.new_pings.length > 0) {
            setPings(prev => [...prev, ...pred.new_pings]);
          }
          setRiskScore(prev => Math.min(100, prev + pred.risk_delta));
          
          const newLogs = pred.new_pings.map((p: any) => ({
            time: new Date().toLocaleTimeString(), 
            event: `YOLO-DETECTION: ${p.label}`, 
            source: "Vision-AI"
          }));
          
          setEventLogs(prev => [...newLogs, ...prev]);
        }
      } catch (err) {
        console.error("Real-time analysis failed", err);
      } finally {
        setIsUploading(false);
        setTimeout(() => setToast(null), 8000);
      }
    };
    input.click();
  };

  return (
    <DashboardLayout title="Digital Evidence Correlation" subtitle="Neural engine tracking · multi-modal forensic analysis">
      
      {/* PREMIUM TOAST NOTIFICATION */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className={`fixed bottom-10 left-1/2 z-[100] w-[380px] glass neon-border rounded-2xl p-4 shadow-2xl flex items-center gap-4 bg-background/80 backdrop-blur-xl border-${toast.type === "brain" ? "violet" : "cyan"}/50`}
          >
            <div className={`h-10 w-10 rounded-xl bg-${toast.type === "brain" ? "violet" : "cyan"}/20 flex items-center justify-center text-${toast.type === "brain" ? "violet" : "cyan"}`}>
              {toast.type === "brain" ? <BrainCircuit className="h-6 w-6 animate-pulse" /> : <CheckCircle2 className="h-6 w-6 animate-pulse" />}
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">{toast.message}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-tighter">{toast.sub}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {[
          { i: Camera, t: "CCTV Footage", c: "cyan" },
          { i: Smartphone, t: "Mobile Metadata", c: "magenta" },
        ].map(({ i: Icon, t, c }) => (
          <div key={t} className="glass-card neon-border rounded-2xl p-4 text-center group transition-smooth hover:scale-105">
            <div className={`mx-auto h-12 w-12 rounded-2xl grid place-items-center bg-${c}/20 text-${c} group-hover:glow-${c}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="mt-2 text-sm font-semibold">{t}</div>
            <button 
              onClick={() => handleUpload(t)}
              className="mt-2 w-full py-1.5 rounded-lg glass text-[10px] uppercase font-bold border border-glass-border hover:glow-cyan transition-smooth active:scale-95 disabled:opacity-50"
              disabled={isUploading}
            >
              {isUploading ? "Neural Predicting..." : `Upload & Predict`}
            </button>
          </div>
        ))}
        
        {/* RISK SCORE METER */}
        <div className="glass-card rounded-2xl p-4 flex flex-col items-center justify-center lg:col-span-2 border border-critical/30 relative overflow-hidden">
          <div className="absolute inset-0 bg-critical/5 animate-pulse" />
          <div className="relative z-10 text-center">
            <div className="text-[10px] uppercase tracking-widest text-critical font-bold mb-1">Investigation Risk Level</div>
            <motion.div 
              key={riskScore}
              initial={{ scale: 0.8 }} animate={{ scale: 1 }}
              className="text-4xl font-black text-critical drop-shadow-glow-critical"
            >
              {riskScore}%
            </motion.div>
            <div className="w-48 bg-glass h-1.5 rounded-full mt-3 overflow-hidden mx-auto">
              <motion.div initial={{ width: 0 }} animate={{ width: `${riskScore}%` }} className="h-full bg-critical-gradient" />
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* MAP TRACKING */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-2 relative overflow-hidden">
          <div className="flex items-center gap-2 mb-4"><MapPin className="h-5 w-5 text-cyan" /><h3 className="font-bold">Neural Movement Correlation</h3></div>
          <div className="relative aspect-[16/8] rounded-xl overflow-hidden glass border border-glass-border">
            <svg viewBox="0 0 600 320" className="absolute inset-0 w-full h-full opacity-40">
              {Array.from({length: 12}).map((_,i)=>(<line key={i} x1="0" x2="600" y1={i*30} y2={i*30} stroke="var(--glass-border)" strokeWidth="0.5"/>))}
              {Array.from({length: 20}).map((_,i)=>(<line key={i} y1="0" y2="320" x1={i*32} x2={i*32} stroke="var(--glass-border)" strokeWidth="0.5"/>))}
            </svg>
            
            <svg viewBox="0 0 600 320" className="absolute inset-0 w-full h-full p-4">
              <defs>
                <linearGradient id="pathGradient" x1="0" x2="1">
                  <stop offset="0%" stopColor="var(--neon-cyan)" />
                  <stop offset="100%" stopColor="var(--neon-magenta)" />
                </linearGradient>
              </defs>
              
              <AnimatePresence>
                {pings.length > 1 && (
                  <motion.polyline 
                    points={pings.map(p => `${p.x},${p.y}`).join(' ')}
                    fill="none" stroke="url(#pathGradient)" strokeWidth="2" strokeDasharray="5,5"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  />
                )}

                {pings.map((p: any, i)=>(
                  <motion.g 
                    key={i} 
                    initial={{ opacity: 0, scale: 0 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                  >
                    <circle cx={p.x} cy={p.y} r="5" fill={p.type === 'weapon' ? "var(--status-critical)" : "var(--neon-cyan)"} className={p.type === 'weapon' ? "glow-critical" : "glow-cyan"} />
                    <circle 
                      cx={p.x} cy={p.y} r={p.label.includes("YOLO") ? 20 : 10} 
                      fill="none" 
                      stroke={p.type === 'weapon' ? "var(--status-critical)" : (p.label.includes("YOLO") ? "var(--neon-magenta)" : "var(--neon-cyan)")} 
                      strokeOpacity="0.4" className="animate-ping" 
                    />
                    
                    {/* BOUNDING BOX SIMULATION FOR YOLO */}
                    {p.label.includes("YOLO") && (
                      <rect 
                        x={p.x - 20} y={p.y - 20} width="40" height="40" 
                        fill="none" stroke="var(--neon-magenta)" strokeWidth="1" strokeDasharray="2,2"
                        className="animate-pulse"
                      />
                    )}
                    
                    <text x={p.x + 10} y={p.y - 8} fill={p.label.includes("YOLO") ? "var(--neon-magenta)" : "var(--color-foreground)"} fontSize="9" className="font-mono font-bold uppercase">{p.label}</text>
                  </motion.g>
                ))}
              </AnimatePresence>
            </svg>
          </div>
        </div>

        {/* CONTRADICTIONS & ALERTS */}
        <div className="glass-card rounded-2xl p-6 border border-critical/20">
          <div className="flex items-center gap-2 mb-4"><AlertTriangle className="h-5 w-5 text-critical" /><h3 className="font-bold uppercase text-sm">Forensic Alerts</h3></div>
          <div className="space-y-4">
            {contradictions.map((c, i) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} 
                key={i} className="glass rounded-xl p-3 border-l-2 border-critical bg-critical/5"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-foreground">{c.t}</div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-critical/20 text-critical font-bold uppercase">{c.s}</span>
                </div>
                <div className="text-[10px] text-muted-foreground mt-1 leading-tight">{c.d}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* EVENT LOGS */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="glass-card rounded-2xl p-6 lg:col-span-3">
          <div className="flex items-center gap-2 mb-4"><BrainCircuit className="h-5 w-5 text-violet" /><h3 className="font-bold">Neural Evidence Stream: Predictions & Logs</h3></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto scrollbar-thin pr-2">
            {eventLogs.map((log, i) => (
              <div key={i} className={`flex items-center gap-4 glass p-3 rounded-xl border border-glass-border group hover:bg-glass transition-smooth ${log.event.includes("Prediction") ? "border-violet/40 bg-violet/5" : ""}`}>
                <div className={`text-[10px] font-mono ${log.event.includes("Prediction") ? "text-violet" : "text-cyan"} bg-glass px-2 py-1 rounded`}>{log.time}</div>
                <div className="flex-1 text-xs font-medium">{log.event}</div>
                <div className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter bg-glass px-2 py-1 rounded">{log.source}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
