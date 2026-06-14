import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { FileText, Download, Sparkles, RefreshCcw, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { generateAssessment } from "@/lib/ai";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/reports")({
  component: ReportsPage,
  head: () => ({ meta: [{ title: "Reports & Insights — Forensic AI" }, { name: "description", content: "Downloadable AI investigation reports." }] }),
});

function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchReportsData = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/reports/realtime");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error("Reports Realtime fetch failed:", e);
    }
  };

  useEffect(() => {
    fetchReportsData();
    const intv = setInterval(fetchReportsData, 8000);
    return () => clearInterval(intv);
  }, []);

  const hasData = data?.has_data;
  
  const reports = data?.reports || [
    { id: "FRS-2024-0891", t: "Strangulation Investigation", d: "Apr 14, 2026", s: "High Risk", c: "critical" },
    { id: "FRS-2024-0890", t: "Suspicious Overdose", d: "Apr 12, 2026", s: "Pending", c: "warning" },
    { id: "FRS-2024-0889", t: "Vehicular Incident", d: "Apr 10, 2026", s: "Closed", "c": "safe" },
    { id: "FRS-2024-0888", t: "Missing Person", d: "Apr 08, 2026", s: "Active", "c": "cyan" },
  ];

  const caseSummary = data?.summary || {
    case: "Awaiting Data",
    victim: "Unknown",
    cause: "Unknown"
  };

  const nextSteps = data?.next_steps || [
    "Awaiting evidence upload in Contradiction Engine.",
    "Initialize neural pipeline once documents are ingested.",
    "Stand by for automated mismatch detection."
  ];

  const summarize = async () => {
    if (!hasData) return;
    setLoading(true);
    try {
      const res = await generateAssessment({ 
        topic: `Case ${caseSummary.case} Final Summary Report`, 
        context: data.context_str
      });
      setSummary(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = (report: any) => {
    const printWindow = window.open('', '', 'height=800,width=800');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>${report.id} - Forensic Report</title>
          <style>
            body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #111; line-height: 1.6; }
            h1 { color: #000; border-bottom: 2px solid #000; padding-bottom: 10px; font-size: 24px; }
            h3 { color: #333; margin-top: 30px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            .header { margin-bottom: 30px; font-size: 14px; color: #555; background: #f9f9f9; padding: 15px; border-radius: 8px; border: 1px solid #eee; }
            .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; background: #333; color: white; }
            .content { margin-top: 20px; }
            .footer { margin-top: 50px; font-size: 10px; color: #888; text-align: center; border-top: 1px solid #ccc; padding-top: 20px; }
            ul { margin-top: 10px; }
            li { margin-bottom: 8px; }
          </style>
        </head>
        <body>
          <h1>AIVENTRA Forensic Intelligence Report</h1>
          <div class="header">
            <strong>Case ID:</strong> ${report.id}<br/>
            <strong>Classification:</strong> ${report.t}<br/>
            <strong>Date Generated:</strong> ${new Date().toLocaleString()}<br/>
            <strong>System Status:</strong> <span class="badge">${report.s}</span>
          </div>
          <div class="content">
            <h3>Executive Case Summary</h3>
            <p>${summary ? summary.replace(/\n/g, '<br/>') : "No detailed narrative generated. Please click the 'Live Case Summary' refresh button on the dashboard to generate the full AI analysis."}</p>
            
            <h3>Target Entity Information</h3>
            <ul>
              <li><strong>Status:</strong> ${caseSummary.victim}</li>
              <li><strong>Primary Catalyst:</strong> ${caseSummary.cause}</li>
            </ul>

            <h3>Automated Protocol (Next Steps)</h3>
            <ul>
              ${nextSteps.map((s:string) => `<li>${s}</li>`).join('')}
            </ul>
          </div>
          <div class="footer">
            CONFIDENTIAL - Generated securely by AIVENTRA Neural Engine | Report ID: ${report.id}-${Math.floor(Math.random()*10000)}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  return (
    <DashboardLayout title="Reports & Insights" subtitle="AI-generated investigation summaries — exportable as PDF">
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-4">
        <div className={`glass-card rounded-2xl p-6 lg:col-span-2 ${hasData ? 'neon-border' : 'border border-glass-border'}`}>
          <h3 className="font-bold">Available Reports</h3>
          <div className="mt-4 space-y-2">
            <AnimatePresence>
              {reports.map((r:any, i:number)=>(
                <motion.div key={r.id} initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} transition={{delay: i*0.1}} className="glass rounded-xl p-4 flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-lg bg-primary-gradient text-background grid place-items-center ${r.id === "DEMO-CASE" ? 'shadow-glow-cyan animate-pulse' : ''}`}><FileText className="h-5 w-5"/></div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold flex items-center gap-2">
                      {r.t}
                      {r.id === "DEMO-CASE" && <span className="h-2 w-2 rounded-full bg-critical animate-pulse"/>}
                    </div>
                    <div className="text-[11px] text-muted-foreground font-mono">{r.id} · {r.d}</div>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded-md ${r.c==="critical"?"bg-critical/20 text-critical":r.c==="warning"?"bg-warning/20 text-warning":r.c==="safe"?"bg-safe/20 text-safe":"bg-cyan/20 text-cyan"}`}>{r.s}</span>
                  <button onClick={() => downloadPDF(r)} className="px-3 py-2 rounded-lg bg-primary-gradient text-background text-xs font-semibold flex items-center gap-1 hover:glow-magenta transition-smooth">
                    <Download className="h-3 w-3"/> PDF
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className={`glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col ${hasData ? 'neon-border' : 'border border-glass-border'}`}>
          <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-rgb opacity-25 blur-3xl"/>
          <div className="flex items-center justify-between relative">
            <h3 className="font-bold flex items-center gap-2"><Sparkles className="h-5 w-5 text-cyan"/>Live Case Summary</h3>
            <button onClick={summarize} disabled={loading || !hasData} className="text-muted-foreground hover:text-cyan transition-smooth disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin"/> : <RefreshCcw className="h-4 w-4"/>}
            </button>
          </div>
          
          <div className="relative mt-4 space-y-3 text-sm flex-1">
            {summary ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-xl p-4 text-[11px] leading-relaxed text-muted-foreground max-h-[300px] overflow-y-auto scrollbar-thin">
                {summary}
              </motion.div>
            ) : (
              <div className="flex flex-col gap-3 h-full justify-center">
                <div className="glass rounded-xl p-4">
                  <div className="text-[10px] text-muted-foreground uppercase">Case Identifier</div>
                  <div className={`font-semibold mt-0.5 ${hasData ? 'text-gradient' : ''}`}>{caseSummary.case}</div>
                </div>
                <div className="glass rounded-xl p-4">
                  <div className="text-[10px] text-muted-foreground uppercase">Entity Status</div>
                  <div className="font-semibold mt-0.5">{caseSummary.victim}</div>
                </div>
                <div className="glass rounded-xl p-4">
                  <div className="text-[10px] text-muted-foreground uppercase">Primary Event Catalyst</div>
                  <div className="font-semibold mt-0.5 text-cyan">{caseSummary.cause}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className={`glass-card rounded-2xl p-6 mt-5 ${hasData ? 'neon-border' : 'border border-glass-border'}`}>
        <h3 className="font-bold flex items-center gap-2"><Sparkles className="h-5 w-5 text-violet"/>Automated Protocol (Next Steps)</h3>
        <div className="mt-4 grid md:grid-cols-3 gap-3 text-sm">
          <AnimatePresence mode="popLayout">
            {nextSteps.map((s:string, i:number)=>(
              <motion.div key={i} initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} transition={{delay: i*0.1}} className={`glass rounded-xl p-4 text-muted-foreground ${hasData && s.includes('subpoena') || s.includes('tactical') || s.includes('arrest') ? 'border-l-2 border-critical' : ''}`}>
                {s}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>
    </DashboardLayout>
  );
}
