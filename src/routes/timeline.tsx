import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Clock, ZoomIn, ZoomOut, AlertTriangle, User, ShieldAlert, Heart, MapPin, Upload, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/timeline")({
  component: TimelinePage,
  head: () => ({ meta: [{ title: "Investigation Timeline — Forensic AI" }, { name: "description", content: "Full event reconstruction timeline." }] }),
});

function TimelinePage() {
  const [caseId, setCaseId] = useState("DEMO-CASE");
  const [events, setEvents] = useState<any[]>([]);
  const [contradictions, setContradictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTimeline = async () => {
    setLoading(true);
    try {
      console.log("Fetching timeline for:", caseId);
      const res = await fetch(`http://localhost:8000/timeline/generate-timeline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ case_id: caseId })
      });
      const data = await res.json();
      console.log("Timeline Data Received:", data);
      setEvents(data.timeline || []);
      
      // Handle potential API fallback formatting
      if (data.contradictions && data.contradictions.length > 0 && data.contradictions[0].error) {
         setContradictions([]);
      } else {
         setContradictions(data.contradictions || []);
      }
    } catch (e) {
      console.error("Connection to Forensic Backend failed.", e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setLoading(true);
    console.log("Uploading files...");
    const formData = new FormData();
    Array.from(e.target.files).forEach(f => formData.append('files', f));

    try {
      const response = await fetch(`http://localhost:8000/timeline/upload-timeline-evidence?case_id=${caseId}`, {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        console.log("Upload successful");
        setTimeout(() => {
          fetchTimeline();
        }, 1000);
      } else {
        console.error("Upload failed with status:", response.status);
      }
    } catch (err) {
      console.error("Network error during upload:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTimeline(); }, [caseId]);

  return (
    <DashboardLayout title="Investigation Timeline" subtitle="RAG-Powered neural reconstruction of forensic events">
      <section className="glass-card rounded-2xl p-4 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-3 glass px-4 py-2 rounded-xl border border-glass-border">
          <span className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Case ID:</span>
          <input 
            value={caseId} 
            onChange={(e) => setCaseId(e.target.value)}
            className="bg-transparent outline-none text-sm font-mono text-cyan w-32"
          />
        </div>
        
        <label className="cursor-pointer glass rounded-xl px-4 py-2 flex items-center gap-2 hover:glow-cyan transition-smooth border border-glass-border">
          <Upload className="h-4 w-4 text-cyan" />
          <span className="text-xs font-semibold">Upload Evidence</span>
          <input type="file" multiple className="hidden" onChange={handleFileUpload} />
        </label>

        <div className="ml-auto flex gap-2">
          <button className="glass rounded-lg p-2 hover:glow-cyan transition-smooth"><ZoomOut className="h-4 w-4"/></button>
          <button className="glass rounded-lg p-2 hover:glow-cyan transition-smooth"><ZoomIn className="h-4 w-4"/></button>
          <button onClick={fetchTimeline} className="px-3 py-2 rounded-lg bg-primary-gradient text-background text-xs font-semibold flex items-center gap-2">
            <Sparkles className="h-3 w-3" /> Sync AI
          </button>
        </div>
      </section>

      {/* TIMELINE VISUALIZATION */}
      <section className="glass-card neon-border rounded-2xl p-6 overflow-x-auto min-h-[400px] relative">
        {loading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 grid place-items-center rounded-2xl">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 border-4 border-cyan/30 border-t-cyan rounded-full animate-spin" />
              <div className="text-xs font-mono animate-pulse">Neural Reconstructing...</div>
            </div>
          </div>
        )}
        
        <div className="min-w-[1200px] space-y-4">
          <div className="flex items-center justify-between px-2 mb-8">
            {["18:00","19:00","20:00","21:00","22:00","23:00","00:00"].map(t => (
              <div key={t} className="flex flex-col items-center gap-2">
                <div className="h-2 w-px bg-glass-border" />
                <span className="text-[10px] font-mono text-muted-foreground">{t}</span>
              </div>
            ))}
          </div>

          <div className="relative pt-8 pb-12">
            <div className="absolute left-0 right-0 top-1/2 h-px bg-primary-gradient opacity-20" />
            <div className="flex gap-12 px-4 relative overflow-x-auto min-h-[150px]">
              <AnimatePresence>
                {events.length > 0 ? events.map((e, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8, x: -20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    key={idx} 
                    className="relative shrink-0 w-64 group"
                  >
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 h-10 w-px bg-cyan/30 group-hover:bg-cyan transition-colors" />
                    <div className="glass-card rounded-xl p-3 border border-glass-border hover:glow-cyan transition-smooth cursor-help">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono text-cyan bg-cyan/10 px-2 py-0.5 rounded">{e.time || "N/A"}</span>
                        <div className="h-2 w-2 rounded-full bg-safe animate-pulse" title="Evidence Verified" />
                      </div>
                      <div className="text-xs font-semibold text-foreground line-clamp-2 mb-1">{e.event || "No description available"}</div>
                      <div className="text-[9px] text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                        <MapPin className="h-2 w-2" /> {e.source || "Unknown Source"}
                      </div>
                    </div>
                  </motion.div>
                )) : (
                  <div className="w-full h-32 grid place-items-center">
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground italic">No forensic events reconstructed for this case yet.</div>
                      <div className="text-[10px] text-cyan/50 mt-2">Upload PDF autopsy reports or CSV logs to begin.</div>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ANALYSIS SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-6 border border-critical/30">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-critical" />
            <h3 className="font-bold text-sm uppercase tracking-wider">AI Contradiction Analysis</h3>
          </div>
          <div className="space-y-3">
            {contradictions.length > 0 ? contradictions.map((c, i) => (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} key={i} className="glass rounded-xl p-4 border border-critical/20 bg-critical/5">
                <div className="flex justify-between items-start mb-2">
                  <div className="text-[11px] text-critical font-bold uppercase">{c.severity} CONFLICT</div>
                  <div className="text-[10px] text-muted-foreground font-mono">CONF: {c.confidence}%</div>
                </div>
                <div className="text-sm font-semibold text-foreground mb-2">{c.title}</div>
                {c.a && c.b && (
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="bg-background/40 p-2 rounded border border-glass-border">
                      <span className="text-cyan">{c.a.time}</span> - {c.a.claim}
                    </div>
                    <div className="bg-background/40 p-2 rounded border border-glass-border">
                      <span className="text-cyan">{c.b.time}</span> - {c.b.claim}
                    </div>
                  </div>
                )}
              </motion.div>
            )) : (
              <div className="text-xs text-muted-foreground italic">No logical contradictions detected in the current evidence stream.</div>
            )}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-cyan/30">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-cyan" />
            <h3 className="font-bold text-sm uppercase tracking-wider">Forensic Metadata Summary</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="glass p-3 rounded-xl">
              <div className="text-[10px] text-muted-foreground uppercase">Total Events</div>
              <div className="text-2xl font-bold text-cyan">{events.length}</div>
            </div>
            <div className="glass p-3 rounded-xl">
              <div className="text-[10px] text-muted-foreground uppercase">Conflict Ratio</div>
              <div className="text-2xl font-bold text-critical">{(contradictions.length / (events.length || 1) * 100).toFixed(1)}%</div>
            </div>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
