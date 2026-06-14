import { ShieldAlert, AlertTriangle, GitCompareArrows, Activity } from "lucide-react";

const insights = [
  { l: "Anomaly Score", v: "87 / 100", t: "critical", I: AlertTriangle },
  { l: "Timeline Conflicts", v: "3 detected", t: "warning", I: GitCompareArrows },
  { l: "Behavioral Markers", v: "High deviation", t: "magenta", I: Activity },
  { l: "Environmental Mismatch", v: "Medium", t: "violet", I: ShieldAlert },
];

const triage = [
  "Re-evaluate TOD with humidity-corrected Henssge model",
  "Subpoena adjacent CCTV (19:00–22:30) for the corridor camera gap",
  "Verify GPS spoofing hypothesis between 20:55–21:03",
  "Cross-check witness statement vs. autopsy struggle duration",
];

export function RiskAnomalyPanel() {
  return (
    <div className="glass-card neon-border rounded-2xl p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-critical" /> Case Risk Scoring & Anomaly Detection</h3>
          <p className="text-xs text-muted-foreground">Structured triage insights for fast prioritization</p>
        </div>
        <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-md bg-critical/20 text-critical">Priority: Immediate</span>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        {insights.map(({ l, v, t, I }) => (
          <div key={l} className="glass rounded-xl p-3">
            <div className={`h-8 w-8 rounded-lg grid place-items-center bg-${t}/20 text-${t}`}>
              <I className="h-4 w-4" />
            </div>
            <div className="mt-2 text-[11px] text-muted-foreground">{l}</div>
            <div className="text-sm font-bold mt-0.5">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-xl p-4">
          <div className="text-xs text-muted-foreground mb-2">Risk breakdown</div>
          {[
            { l: "Injury Patterns", v: 92, c: "critical" },
            { l: "Timeline Conflicts", v: 86, c: "critical" },
            { l: "Digital Anomalies", v: 64, c: "warning" },
            { l: "Environmental Mismatch", v: 58, c: "warning" },
            { l: "Behavioral Indicators", v: 81, c: "magenta" },
          ].map((r) => (
            <div key={r.l} className="mb-2">
              <div className="flex justify-between text-[11px]"><span>{r.l}</span><span className={`text-${r.c} font-mono`}>{r.v}%</span></div>
              <div className="h-1.5 mt-1 bg-glass rounded-full overflow-hidden">
                <div className={`h-full bg-${r.c}`} style={{ width: `${r.v}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="glass rounded-xl p-4">
          <div className="text-xs text-muted-foreground mb-2">AI Triage Recommendations</div>
          <ul className="space-y-2">
            {triage.map((t, i) => (
              <li key={i} className="text-xs flex gap-2 items-start">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
