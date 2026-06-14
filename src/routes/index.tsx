import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { TODEstimation } from "@/components/forensic/TODEstimation";
import { EvidenceCorrelation } from "@/components/forensic/EvidenceCorrelation";
import { RiskAnomalyPanel } from "@/components/forensic/RiskAnomalyPanel";
import { QuickActionsBar } from "@/components/forensic/QuickActionsBar";
import { useState, useEffect } from "react";
import { callFastAPI } from "@/lib/ai";
import {
  FolderOpen, ShieldAlert, Brain, Database, ArrowUpRight,
  Stethoscope, Camera, AlertTriangle, BarChart3, ChevronRight,
  Heart, Thermometer, Droplet, Clock as ClockIcon, MapPin, ShieldCheck, Smartphone, Loader2
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Forensic AI — Investigation Dashboard" },
      { name: "description", content: "AI-Powered Forensic Triage & Postmortem Intelligence System." },
    ],
  }),
});

const iconMap: Record<string, any> = {
  "Active Investigations": FolderOpen,
  "High Risk Cases": ShieldAlert,
  "AI Triage Accuracy": Brain,
  "Evidence Processed": Database,
};

const defaultTimeline = [
  { time: "19:30", label: "Victim Last Seen", source: "CCTV - Entrance", icon: MapPin, tone: "cyan" },
  { time: "20:15", label: "Suspect Entered", source: "CCTV - Lobby", icon: ShieldAlert, tone: "violet" },
  { time: "20:47", label: "Phone Activity", source: "Mobile Metadata", icon: Smartphone, tone: "cyan" },
  { time: "21:05", label: "Possible Incident", source: "Movement Anomaly", icon: AlertTriangle, tone: "warning" },
  { time: "21:42", label: "Victim Unresponsive", source: "Medical Estimate", icon: Heart, tone: "critical" },
  { time: "22:10", label: "Body Discovered", source: "Crime Scene", icon: ShieldCheck, tone: "magenta" },
];

const modules = [
  { title: "Autopsy Analysis", desc: "AI analysis of autopsy reports and findings", icon: Stethoscope, to: "/autopsy", glow: "violet" },
  { title: "Digital Evidence", desc: "Correlate CCTV, mobile and metadata", icon: Camera, to: "/evidence", glow: "cyan" },
  { title: "Anomaly Detection", desc: "Detect suspicious patterns and anomalies", icon: AlertTriangle, to: "/anomalies", glow: "magenta" },
  { title: "Case Insights", desc: "AI-generated insights and recommendations", icon: BarChart3, to: "/intelligence", glow: "violet" },
];

const defaultSources = [
  { label: "CCTV Footage", pct: 42, color: "var(--neon-cyan)" },
  { label: "Mobile Metadata", pct: 28, color: "var(--neon-violet)" },
  { label: "Autopsy Reports", pct: 15, color: "var(--status-warning)" },
  { label: "Environmental Data", pct: 10, color: "var(--neon-magenta)" },
  { label: "Other Sources", pct: 5, color: "var(--status-critical)" },
];

function tonePill(c: string) {
  if (c === "critical") return "bg-critical/20 text-critical ring-1 ring-critical/40";
  if (c === "warning") return "bg-warning/20 text-warning ring-1 ring-warning/40";
  if (c === "violet") return "bg-violet/20 text-violet ring-1 ring-violet/40";
  if (c === "magenta") return "bg-magenta/20 text-magenta ring-1 ring-magenta/40";
  return "bg-cyan/20 text-cyan ring-1 ring-cyan/40";
}

function getIconForTone(tone: string) {
  if (tone === "critical") return Heart;
  if (tone === "warning") return AlertTriangle;
  if (tone === "violet") return ShieldAlert;
  return MapPin;
}

function Index() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/dashboard/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch(e) { console.error(e); }
      setLoading(false);
    };
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const alerts = stats?.alerts?.length > 0 ? stats.alerts : [
    { title: "Timeline Conflict Detected", case: "FRS-2024-0891", t: "2m ago", color: "critical" },
    { title: "Digital Anomaly Detected", case: "FRS-2024-0890", t: "15m ago", color: "warning" },
    { title: "CCTV Gap Detected", case: "FRS-2024-0889", t: "32m ago", color: "cyan" },
  ];

  const displayTimeline = stats?.timeline?.length > 0 ? stats.timeline : defaultTimeline;
  const displaySources = stats?.sources?.length > 0 ? stats.sources : defaultSources;
  const riskScore = stats?.risk_score !== undefined ? stats.risk_score : 87;

  return (
    <DashboardLayout>
      <QuickActionsBar />

      {/* KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {(stats?.kpis || [
          { label: "Active Investigations", value: "24", delta: "+12% this week", color: "cyan" },
          { label: "High Risk Cases", value: "7", delta: "+16% this week", color: "critical" },
          { label: "AI Triage Accuracy", value: "98.6%", delta: "+2.4% this week", color: "violet" },
          { label: "Evidence Processed", value: "1,286", delta: "+18% this week", color: "magenta" },
        ]).map((kpi: any) => {
          const Icon = iconMap[kpi.label] || FolderOpen;
          return (
            <Link key={kpi.label} to="/analytics" className="glass-card neon-border rounded-2xl p-5 relative overflow-hidden transition-smooth hover:-translate-y-1 hover:glow-cyan group block">
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-30 blur-3xl animate-pulse-glow group-hover:opacity-50 transition-smooth"
                   style={{ background: kpi.color === "critical" ? "var(--status-critical)" : kpi.color === "violet" ? "var(--neon-violet)" : kpi.color === "magenta" ? "var(--neon-magenta)" : "var(--neon-cyan)" }} />
              <div className="flex items-start justify-between relative">
                <div className={`h-12 w-12 rounded-xl grid place-items-center ${tonePill(kpi.color)}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-cyan transition-smooth" />
              </div>
              <div className="mt-4 text-sm text-muted-foreground">{kpi.label}</div>
              <div className="mt-1 text-3xl font-bold tracking-tight">{kpi.value}</div>
              <div className="mt-2 text-xs text-safe">{kpi.delta}</div>
            </Link>
          );
        })}
      </section>

      {/* Timeline + Risk */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="glass-card rounded-2xl p-6 xl:col-span-2 relative overflow-hidden">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-lg font-bold">Case Timeline Reconstruction</h2>
              <p className="text-xs text-muted-foreground">AI-correlated timeline of events</p>
            </div>
            <Link to="/intelligence" className="glass rounded-lg px-3 py-2 text-xs flex items-center gap-2 hover:text-cyan transition-smooth">
              Case ID: <span className="text-cyan font-mono">DEMO-CASE</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Timeline */}
          <div className="mt-8 relative">
            <div className="absolute left-0 right-0 top-6 h-px bg-rgb opacity-50" />
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 relative">
              {displayTimeline.map((t:any, i:number) => {
                const Icon = t.icon || getIconForTone(t.tone);
                return (
                  <div key={i} className="flex flex-col items-center text-center">
                    <div className={`h-12 w-12 rounded-full glass grid place-items-center ${tonePill(t.tone)} relative z-10`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="mt-3 text-sm font-semibold font-mono">{t.time}</div>
                    <div className="text-[11px] mt-0.5 leading-tight">{t.label}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5 truncate max-w-full px-1">{t.source}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <svg viewBox="0 0 600 120" className="w-full h-28 mt-6">
            <defs>
              <linearGradient id="g1" x1="0" x2="1">
                <stop offset="0%" stopColor="var(--neon-cyan)" />
                <stop offset="50%" stopColor="var(--neon-violet)" />
                <stop offset="100%" stopColor="var(--neon-magenta)" />
              </linearGradient>
              <linearGradient id="g1f" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--neon-violet)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--neon-violet)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,80 C60,40 100,90 160,60 C220,30 260,80 320,50 C380,20 420,90 480,55 C540,25 580,70 600,50 L600,120 L0,120 Z" fill="url(#g1f)" />
            <path d="M0,80 C60,40 100,90 160,60 C220,30 260,80 320,50 C380,20 420,90 480,55 C540,25 580,70 600,50" fill="none" stroke="url(#g1)" strokeWidth="2" />
          </svg>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Link to="/autopsy" className="glass rounded-xl p-4 hover:bg-glass/50 transition-smooth block">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-cyan/20 text-cyan grid place-items-center">
                  <ClockIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Estimated Time of Death</div>
                  <div className="text-lg font-bold font-mono">20:45 – 21:15</div>
                  <div className="text-[11px] text-safe">Confidence: 92.4%</div>
                </div>
              </div>
            </Link>
            <div className="glass rounded-xl p-4">
              <div className="text-xs text-muted-foreground mb-2">Environmental Conditions</div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { l: "Room Temp", v: "31.2°C", I: Thermometer },
                  { l: "Humidity", v: "62%", I: Droplet },
                  { l: "Body Temp", v: "28.1°C", I: Heart },
                  { l: "Rigor Mortis", v: "Partial", I: ClockIcon },
                ].map(({ l, v }) => (
                  <div key={l} className="rounded-lg p-2 bg-glass">
                    <div className="text-[10px] text-muted-foreground">{l}</div>
                    <div className="text-xs font-bold mt-1">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <Link to="/risk" className="glass-card rounded-2xl p-6 relative overflow-hidden block hover:glow-critical transition-smooth group">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">AI Risk Assessment</h3>
              <span className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-md ${riskScore > 50 ? 'bg-critical/20 text-critical' : 'bg-cyan/20 text-cyan'}`}>
                {riskScore > 50 ? 'High Risk' : 'Monitoring'}
              </span>
            </div>
            <div className="mt-4 flex items-center gap-5">
              <div className="relative h-32 w-32 shrink-0">
                <svg viewBox="0 0 120 120" className="-rotate-90">
                  <defs>
                    <linearGradient id="risk" x1="0" x2="1">
                      <stop offset="0%" stopColor="var(--neon-magenta)" />
                      <stop offset="100%" stopColor="var(--status-critical)" />
                    </linearGradient>
                  </defs>
                  <circle cx="60" cy="60" r="50" stroke="var(--glass-border)" strokeWidth="10" fill="none" />
                  <circle cx="60" cy="60" r="50" stroke="url(#risk)" strokeWidth="10" fill="none"
                    strokeDasharray={`${2 * Math.PI * 50 * riskScore / 100} ${2 * Math.PI * 50}`} strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="text-2xl font-bold">{riskScore}%</div>
                    <div className="text-[10px] text-muted-foreground">Risk Score</div>
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-2">
                <div className="text-xs text-muted-foreground mb-1">Risk Factors</div>
                {(stats?.risks || [
                  { name: "Injury Patterns", level: "High", color: "critical" },
                  { name: "Timeline Conflicts", level: "High", color: "critical" },
                  { name: "Digital Anomalies", level: "Medium", color: "warning" },
                ]).map((r: any) => (
                  <div key={r.name} className="flex items-center justify-between text-xs">
                    <span className="truncate max-w-[100px]" title={r.name}>{r.name}</span>
                    <span className={`px-2 py-0.5 rounded-md ${tonePill(r.color)}`}>{r.level}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 glass rounded-lg p-3 text-xs flex items-center gap-2 text-critical group-hover:bg-critical/10 transition-smooth">
              <AlertTriangle className="h-4 w-4" />
              {riskScore > 50 ? "Recommendation: Immediate investigation priority" : "Observation mode engaged."}
            </div>
          </Link>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Recent AI Alerts</h3>
              <Link to="/anomalies" className="text-xs text-cyan hover:underline">View All</Link>
            </div>
            <div className="mt-3 space-y-2">
              {alerts.map((a:any, i:number) => {
                const Icon = getIconForTone(a.color);
                return (
                  <div key={i} className="glass rounded-xl p-3 flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-lg grid place-items-center ${tonePill(a.color)}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate" title={a.title}>{a.title}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">Case {a.case}</div>
                    </div>
                    <div className="text-[10px] text-muted-foreground shrink-0">{a.t}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 xl:col-span-2">
          {modules.map((m) => (
            <Link key={m.title} to={m.to}
              className="glass-card neon-border rounded-2xl p-5 group transition-smooth hover:-translate-y-1 relative overflow-hidden block">
              <div className={`absolute -bottom-12 -right-12 h-32 w-32 rounded-full blur-3xl opacity-30 group-hover:opacity-60 transition-smooth`}
                   style={{ background: m.glow === "cyan" ? "var(--neon-cyan)" : m.glow === "magenta" ? "var(--neon-magenta)" : "var(--neon-violet)" }} />
              <div className="relative">
                <div className="h-12 w-12 rounded-xl glass grid place-items-center text-cyan">
                  <m.icon className="h-5 w-5" />
                </div>
                <div className="mt-4 font-semibold">{m.title}</div>
                <div className="text-[11px] text-muted-foreground mt-1">{m.desc}</div>
                <div className="mt-4 h-8 w-8 rounded-lg bg-primary-gradient grid place-items-center text-background">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Evidence Sources</h3>
            <div className="text-[10px] text-muted-foreground font-mono">LIVE FEED</div>
          </div>
          <div className="mt-4 flex items-center gap-5">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="-rotate-90">
                {(() => {
                  let acc = 0;
                  const r = 50, c = 2 * Math.PI * r;
                  return displaySources.map((s:any, i:number) => {
                    const dash = (s.pct / 100) * c;
                    const el = (
                      <circle key={i} cx="60" cy="60" r={r} fill="none" stroke={s.color}
                        strokeWidth="14" strokeDasharray={`${dash} ${c - dash}`} strokeDashoffset={-acc} className="transition-all duration-700" />
                    );
                    acc += dash;
                    return el;
                  });
                })()}
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="text-xl font-bold">{stats?.kpis?.[3]?.value || "0"}</div>
                  <div className="text-[10px] text-muted-foreground">Total Events</div>
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-1.5">
              {displaySources.map((s:any, i:number) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 truncate pr-2" title={s.label}>
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="truncate">{s.label}</span>
                  </div>
                  <span className="font-mono text-muted-foreground shrink-0">{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <TODEstimation />
        <EvidenceCorrelation />
      </section>

      <RiskAnomalyPanel />
    </DashboardLayout>
  );
}
