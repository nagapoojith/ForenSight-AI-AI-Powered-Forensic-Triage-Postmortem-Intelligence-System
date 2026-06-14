import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { TiltCard } from "@/components/fx/TiltCard";
import { RelationshipGraph } from "@/components/forensic/RelationshipGraph";
import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
  BarChart, Bar, AreaChart, Area, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import {
  Activity, AlertTriangle, Brain, Camera, Database,
  Gauge, Languages, ShieldAlert, Sparkles, Users, Zap, Download
} from "lucide-react";

export const Route = createFileRoute("/analytics")({
  component: AnalyticsPage,
  head: () => ({
    meta: [
      { title: "Forensic Analytics — Intelligence Command Center" },
      { name: "description", content: "Advanced forensic analytics, charts and intelligence visualizations." },
    ],
  }),
});

const COLORS = {
  cyan: "oklch(0.88 0.18 200)",
  violet: "oklch(0.52 0.27 295)",
  magenta: "oklch(0.68 0.32 330)",
  safe: "oklch(0.78 0.16 170)",
  warning: "oklch(0.86 0.17 90)",
  critical: "oklch(0.66 0.27 15)",
};
const PALETTE = [COLORS.cyan, COLORS.violet, COLORS.magenta, COLORS.safe, COLORS.warning, COLORS.critical];

const evidenceSources = [
  { name: "CCTV Footage", value: 35 },
  { name: "Mobile Metadata", value: 22 },
  { name: "Autopsy Reports", value: 18 },
  { name: "Geolocation", value: 12 },
  { name: "Environmental", value: 8 },
  { name: "Call Logs", value: 5 },
];
const causes = [
  { name: "Strangulation", value: 28 },
  { name: "Blunt Trauma", value: 24 },
  { name: "Poisoning", value: 18 },
  { name: "Drowning", value: 12 },
  { name: "Unknown", value: 18 },
];
const priority = [
  { name: "Low", value: 18 }, { name: "Medium", value: 34 },
  { name: "High", value: 26 }, { name: "Critical", value: 12 },
];
const workload = [
  { name: "A. Morgan", cases: 12 }, { name: "R. Patel", cases: 9 },
  { name: "J. Lee", cases: 7 }, { name: "M. Chen", cases: 11 }, { name: "S. Rao", cases: 6 },
];
const eventActivity = [
  { t: "18:00", cctv: 8, mobile: 4, ai: 1, anomaly: 0 },
  { t: "19:00", cctv: 14, mobile: 9, ai: 3, anomaly: 1 },
  { t: "20:00", cctv: 22, mobile: 18, ai: 7, anomaly: 4 },
  { t: "21:00", cctv: 31, mobile: 24, ai: 12, anomaly: 9 },
  { t: "22:00", cctv: 18, mobile: 11, ai: 6, anomaly: 3 },
  { t: "23:00", cctv: 9, mobile: 5, ai: 2, anomaly: 1 },
];
const tempCurve = [
  { t: "18:00", body: 37.0, ambient: 30.2 }, { t: "19:00", body: 36.4, ambient: 30.1 },
  { t: "20:00", body: 35.1, ambient: 30.2 }, { t: "21:00", body: 33.0, ambient: 30.3 },
  { t: "22:00", body: 31.2, ambient: 30.2 }, { t: "23:00", body: 28.1, ambient: 30.1 },
];
const investigationProgress = [
  { day: "Mon", evidence: 30, analysis: 15, report: 5 },
  { day: "Tue", evidence: 55, analysis: 32, report: 12 },
  { day: "Wed", evidence: 72, analysis: 50, report: 22 },
  { day: "Thu", evidence: 88, analysis: 70, report: 40 },
  { day: "Fri", evidence: 95, analysis: 85, report: 60 },
  { day: "Sat", evidence: 100, analysis: 94, report: 78 },
];
const aiConfidence = [
  { t: "T-5", v: 72 }, { t: "T-4", v: 81 }, { t: "T-3", v: 78 },
  { t: "T-2", v: 88 }, { t: "T-1", v: 91 }, { t: "Now", v: 94 },
];
const evidenceCompare = [
  { name: "CCTV", count: 142 }, { name: "Mobile", count: 96 },
  { name: "Call Logs", count: 54 }, { name: "GPS", count: 71 }, { name: "Autopsy", count: 23 },
];
const suspicious = [
  { name: "Mon", count: 4 }, { name: "Tue", count: 6 }, { name: "Wed", count: 11 },
  { name: "Thu", count: 9 }, { name: "Fri", count: 14 }, { name: "Sat", count: 7 }, { name: "Sun", count: 12 },
];
const riskFactors = [
  { factor: "Injury Patterns", score: 92 }, { factor: "Timeline Conflicts", score: 86 },
  { factor: "Environmental", score: 58 }, { factor: "Digital Anomalies", score: 64 },
  { factor: "Behavioral", score: 81 },
];
const activityTrend = Array.from({ length: 14 }, (_, i) => ({
  d: `D${i + 1}`,
  cases: Math.round(20 + 30 * Math.sin(i / 2) + i * 3),
  reviewed: Math.round(15 + 25 * Math.sin(i / 2.4) + i * 2.4),
}));

const heatHours = Array.from({ length: 24 }, (_, h) => h);
const heatDays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const heat = (d: number, h: number) => {
  const noise = (Math.sin(d * 1.7 + h * 0.6) + 1) / 2;
  const peak = Math.exp(-Math.pow(h - 21, 2) / 12);
  return Math.min(1, 0.15 + noise * 0.4 + peak * 0.7);
};

const alerts = [
  { l: "Timeline conflict between autopsy & CCTV", t: "2m", c: "critical" },
  { l: "GPS spoofing pattern detected on +91…231", t: "9m", c: "critical" },
  { l: "CCTV evidence gap 21:00–21:18", t: "17m", c: "warning" },
  { l: "Anomaly spike in sector 4-B", t: "33m", c: "magenta" },
  { l: "New witness statement attached", t: "1h", c: "cyan" },
];

const recommendations = [
  "Re-evaluate TOD with humidity-corrected Henssge model",
  "Subpoena adjacent CCTV (19:00–22:30)",
  "Verify GPS spoofing hypothesis 20:55–21:03",
  "Cross-check witness vs. autopsy struggle duration",
  "Request mobile carrier triangulation for +91…231",
];

const xaiBullets = [
  { l: "Neck trauma consistent with ligature", w: 0.92, c: "critical" },
  { l: "Petechial hemorrhage in conjunctiva", w: 0.88, c: "critical" },
  { l: "Cyanosis around lips", w: 0.74, c: "magenta" },
  { l: "No defensive wrist wounds", w: 0.41, c: "warning" },
];

const workflow = [
  { l: "Evidence Collection", v: 100 },
  { l: "Analysis", v: 84 },
  { l: "Correlation", v: 62 },
  { l: "Risk Assessment", v: 41 },
  { l: "Final Review", v: 18 },
];

const tooltipStyle = {
  contentStyle: {
    background: "rgba(15,23,42,0.92)",
    border: "1px solid rgba(0,245,255,0.3)",
    borderRadius: 12, color: "#fff", fontSize: 12,
    boxShadow: "0 8px 32px rgba(0,245,255,0.15)",
  },
  itemStyle: { color: "#e2e8f0" },
  labelStyle: { color: "#94a3b8", fontSize: 11 },
};

function ChartCard({ title, subtitle, icon: Icon, children, color = "cyan" }: any) {
  return (
    <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-bold flex items-center gap-2 text-sm">
            {Icon && <Icon className={`h-4 w-4 text-${color}`} />} {title}
          </h3>
          {subtitle && <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children}
    </TiltCard>
  );
}

function FragmentRow({ d, di }: { d: string; di: number }) {
  return (
    <>
      <div className="text-[10px] text-muted-foreground self-center">{d}</div>
      {heatHours.map((h) => {
        const v = heat(di, h);
        const color = v > 0.7 ? COLORS.critical : v > 0.5 ? COLORS.magenta : v > 0.3 ? COLORS.violet : COLORS.cyan;
        return (
          <div key={`${d}-${h}`}
            className="h-5 rounded-sm transition-smooth hover:scale-125 hover:z-10"
            style={{ background: color, opacity: 0.15 + v * 0.85, boxShadow: v > 0.7 ? `0 0 10px ${color}` : "none" }}
            title={`${d} ${h}:00 — ${(v * 100).toFixed(0)}%`} />
        );
      })}
    </>
  );
}

function AnalyticsPage() {
  return (
    <DashboardLayout
      title={<>Forensic <span className="text-gradient">Analytics & Intelligence</span></>}
      subtitle="Real-time visual intelligence across cases, evidence and AI reasoning"
    >
      {/* Command center */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { l: "Active Investigations", v: "24", c: "cyan", I: Activity },
          { l: "Critical Alerts", v: "7", c: "critical", I: AlertTriangle },
          { l: "AI Confidence", v: "94.2%", c: "violet", I: Brain },
          { l: "Unresolved Conflicts", v: "3", c: "warning", I: ShieldAlert },
          { l: "Evidence Processed", v: "1.2K", c: "magenta", I: Database },
          { l: "Investigators Online", v: "18", c: "safe", I: Users },
        ].map((s, i) => (
          <motion.div key={s.l}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <TiltCard intensity={5} className="glass-card neon-border rounded-2xl p-4">
              <div className={`h-9 w-9 rounded-lg grid place-items-center bg-${s.c}/20 text-${s.c} mb-2`}>
                <s.I className="h-4 w-4" />
              </div>
              <div className="text-[11px] text-muted-foreground">{s.l}</div>
              <div className={`text-2xl font-bold text-${s.c} font-mono`}>{s.v}</div>
            </TiltCard>
          </motion.div>
        ))}
      </section>

      {/* Donuts row */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          { title: "Evidence Source Distribution", data: evidenceSources, color: "cyan" as const, I: Camera },
          { title: "Cause of Death Distribution", data: causes, color: "magenta" as const, I: Activity },
          { title: "Case Priority Distribution", data: priority, color: "warning" as const, I: ShieldAlert },
          { title: "Investigator Workload", data: workload.map(w => ({ name: w.name, value: w.cases })), color: "violet" as const, I: Users },
        ].map((d) => (
          <ChartCard key={d.title} title={d.title} icon={d.I} color={d.color}>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={d.data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3} stroke="rgba(11,15,25,0.5)">
                  {d.data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2">
              {d.data.map((it, i) => (
                <div key={it.name} className="flex items-center gap-1.5 text-[10px]">
                  <span className="h-2 w-2 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                  <span className="text-muted-foreground truncate">{it.name}</span>
                  <span className="ml-auto font-mono">{it.value}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        ))}
      </section>

      {/* Line + temp + progress */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <ChartCard title="Timeline Event Activity" subtitle="CCTV · Mobile · AI · Anomalies" icon={Activity} color="cyan">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={eventActivity}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="t" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Line type="monotone" dataKey="cctv" stroke={COLORS.cyan} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="mobile" stroke={COLORS.violet} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="ai" stroke={COLORS.magenta} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="anomaly" stroke={COLORS.critical} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Body Temperature vs Time" subtitle="TOD cooling pattern" icon={Activity} color="magenta">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={tempCurve}>
              <defs>
                <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.magenta} stopOpacity={0.6} />
                  <stop offset="100%" stopColor={COLORS.magenta} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="t" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} domain={[27, 38]} />
              <Tooltip {...tooltipStyle} />
              <Area type="monotone" dataKey="body" stroke={COLORS.magenta} strokeWidth={2} fill="url(#bodyGrad)" />
              <Line type="monotone" dataKey="ambient" stroke={COLORS.cyan} strokeDasharray="4 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Investigation Progress" subtitle="Evidence · Analysis · Reports" icon={Gauge} color="violet">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={investigationProgress}>
              <defs>
                {(["cyan","violet","magenta"] as const).map(c => (
                  <linearGradient key={c} id={`g-${c}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS[c]} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={COLORS[c]} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} />
              <Tooltip {...tooltipStyle} />
              <Area type="monotone" dataKey="evidence" stroke={COLORS.cyan} fill="url(#g-cyan)" />
              <Area type="monotone" dataKey="analysis" stroke={COLORS.violet} fill="url(#g-violet)" />
              <Area type="monotone" dataKey="report" stroke={COLORS.magenta} fill="url(#g-magenta)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      {/* Bars + AI confidence + radar */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <ChartCard title="Evidence Type Comparison" icon={Database} color="cyan">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={evidenceCompare}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" radius={[6,6,0,0]}>
                {evidenceCompare.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Suspicious Activity Count" icon={AlertTriangle} color="critical">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={suspicious}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" fill={COLORS.critical} radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Risk Factor Contribution" icon={Gauge} color="magenta">
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={riskFactors}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="factor" stroke="#94a3b8" fontSize={10} />
              <PolarRadiusAxis stroke="rgba(255,255,255,0.1)" fontSize={9} />
              <Radar dataKey="score" stroke={COLORS.magenta} fill={COLORS.magenta} fillOpacity={0.35} />
              <Tooltip {...tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      {/* Activity area + AI confidence trend */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <ChartCard title="Investigation Activity Trend" subtitle="Cases opened vs reviewed (14 days)" icon={Zap} color="cyan">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={activityTrend}>
                <defs>
                  <linearGradient id="ac1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.cyan} stopOpacity={0.6} />
                    <stop offset="100%" stopColor={COLORS.cyan} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ac2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.violet} stopOpacity={0.6} />
                    <stop offset="100%" stopColor={COLORS.violet} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="d" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="cases" stroke={COLORS.cyan} fill="url(#ac1)" />
                <Area type="monotone" dataKey="reviewed" stroke={COLORS.violet} fill="url(#ac2)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <ChartCard title="AI Confidence Trend" icon={Brain} color="violet">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={aiConfidence}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="t" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} domain={[60, 100]} />
              <Tooltip {...tooltipStyle} />
              <Line type="monotone" dataKey="v" stroke={COLORS.violet} strokeWidth={3} dot={{ r: 4, fill: COLORS.magenta }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gradient font-mono">94.2%</span>
            <span className="text-[11px] text-safe">▲ 6.4% trend</span>
          </div>
        </ChartCard>
      </section>

      {/* Heatmap + Network graph */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-critical" /> Suspicious Activity Heatmap</h3>
          <p className="text-[11px] text-muted-foreground">Hour × day anomaly density</p>
          <div className="mt-4 overflow-x-auto">
            <div className="inline-block min-w-full">
              <div className="grid" style={{ gridTemplateColumns: `60px repeat(24, minmax(14px,1fr))`, gap: 3 }}>
                <div />
                {heatHours.map(h => <div key={h} className="text-[8px] text-muted-foreground text-center font-mono">{h}</div>)}
                {heatDays.map((d, di) => (
                  <FragmentRow key={d} d={d} di={di} />
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 text-[10px] text-muted-foreground">
            <span>Low</span>
            <div className="flex-1 h-1.5 rounded-full" style={{ background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.violet}, ${COLORS.magenta}, ${COLORS.critical})` }} />
            <span>High</span>
          </div>
        </TiltCard>

        <RelationshipGraph />
      </section>

      {/* Live alerts + Recommendations + XAI */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-critical" /> Live Alert Center</h3>
          <ul className="mt-3 space-y-2">
            {alerts.map((a, i) => (
              <motion.li key={i}
                initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
                className={`glass rounded-xl p-3 flex items-start gap-3 border-l-2 border-${a.c}`}>
                <span className={`h-2 w-2 rounded-full bg-${a.c} mt-1.5 animate-pulse`} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">{a.l}</div>
                  <div className="text-[10px] text-muted-foreground">{a.t} ago</div>
                </div>
              </motion.li>
            ))}
          </ul>
        </TiltCard>

        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm flex items-center gap-2"><Sparkles className="h-4 w-4 text-cyan" /> AI Recommendation Center</h3>
          <ul className="mt-3 space-y-2">
            {recommendations.map((r, i) => (
              <li key={i} className="glass rounded-xl p-3 text-xs flex gap-2 hover:translate-x-1 transition-smooth cursor-pointer">
                <span className="h-5 w-5 rounded-md bg-cyan/20 text-cyan grid place-items-center text-[10px] font-bold shrink-0">{i + 1}</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </TiltCard>

        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm flex items-center gap-2"><Brain className="h-4 w-4 text-violet" /> Explainable AI Verdict</h3>
          <p className="text-[11px] text-muted-foreground">Probable cause: <span className="text-magenta font-semibold">Strangulation</span> · 91% confidence</p>
          <div className="mt-3 space-y-2">
            {xaiBullets.map((b) => (
              <div key={b.l}>
                <div className="flex justify-between text-[11px]"><span>{b.l}</span><span className={`font-mono text-${b.c}`}>{(b.w * 100).toFixed(0)}%</span></div>
                <div className="h-1.5 mt-1 bg-glass rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${b.w * 100}%` }} transition={{ duration: 1 }} className={`h-full bg-${b.c}`} />
                </div>
              </div>
            ))}
          </div>
        </TiltCard>
      </section>

      {/* Contradiction + Integrity + Multilingual */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm">Contradiction Intelligence</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="glass rounded-xl p-3 border border-critical/30">
              <div className="text-[10px] text-muted-foreground">Autopsy</div>
              <div className="text-sm font-bold text-critical">Death ~ 20:00</div>
              <div className="text-[10px] mt-1">TOD via Henssge nomogram</div>
            </div>
            <div className="glass rounded-xl p-3 border border-warning/30">
              <div className="text-[10px] text-muted-foreground">CCTV</div>
              <div className="text-sm font-bold text-warning">Alive at 21:05</div>
              <div className="text-[10px] mt-1">Camera #07 corridor</div>
            </div>
          </div>
          <div className="mt-3 glass rounded-xl p-3 text-[11px]">
            <span className="text-magenta font-semibold">Δ Conflict:</span> 65 min discrepancy. AI suggests revising TOD with humidity correction.
          </div>
        </TiltCard>

        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm">Evidence Integrity Score</h3>
          <div className="mt-2 flex items-center gap-4">
            <div className="relative h-28 w-28">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.6" />
                <motion.circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#int-grad)" strokeWidth="2.6" strokeLinecap="round"
                  initial={{ strokeDasharray: "0 100" }} animate={{ strokeDasharray: "98 100" }} transition={{ duration: 1.4 }} />
                <defs>
                  <linearGradient id="int-grad"><stop offset="0%" stopColor={COLORS.cyan} /><stop offset="100%" stopColor={COLORS.violet} /></linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-2xl font-bold text-gradient font-mono">98%</div>
              </div>
            </div>
            <div className="flex-1 text-[11px] space-y-1">
              <div className="flex justify-between"><span>Cryptographic signatures</span><span className="text-safe">100%</span></div>
              <div className="flex justify-between"><span>Hash chain validation</span><span className="text-safe">100%</span></div>
              <div className="flex justify-between"><span>Tamper attempts blocked</span><span className="text-warning">1</span></div>
              <div className="flex justify-between"><span>Custodian verification</span><span className="text-safe">96%</span></div>
            </div>
          </div>
        </TiltCard>

        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm flex items-center gap-2"><Languages className="h-4 w-4 text-cyan" /> Multilingual NLP</h3>
          <div className="mt-3 space-y-2">
            {[
              { lang: "Tamil", txt: "சந்தேகநபர் இரவு 9 மணிக்கு வீட்டை விட்டு வெளியேறினார்", v: 0.96 },
              { lang: "Hindi", txt: "गवाह ने तेज़ आवाज़ें सुनीं", v: 0.93 },
              { lang: "Telugu", txt: "శరీరం 10 గంటలకు కనుగొనబడింది", v: 0.94 },
              { lang: "English", txt: "Body discovered at 22:10 — apt 4B", v: 0.99 },
            ].map((l) => (
              <div key={l.lang} className="glass rounded-xl p-2.5">
                <div className="flex justify-between text-[10px]">
                  <span className="text-cyan font-semibold">{l.lang}</span>
                  <span className="font-mono text-muted-foreground">conf {(l.v * 100).toFixed(0)}%</span>
                </div>
                <div className="text-[11px] mt-1 truncate">{l.txt}</div>
              </div>
            ))}
          </div>
        </TiltCard>
      </section>

      {/* Workflow tracker + Case comparison + Export */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5 xl:col-span-2">
          <h3 className="font-bold text-sm">Investigation Workflow</h3>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {workflow.map((w, i) => (
              <div key={w.l} className="text-center">
                <div className="relative h-1.5 bg-glass rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${w.v}%` }} transition={{ duration: 1, delay: i * 0.1 }}
                    className="h-full bg-primary-gradient" />
                </div>
                <div className="text-[10px] mt-2 text-muted-foreground">{w.l}</div>
                <div className="text-xs font-bold font-mono text-cyan">{w.v}%</div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h4 className="font-bold text-sm mb-2">Case Comparison — Case A vs Case B</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { l: "Case A · FRS-0891", risk: 87, anom: 12, evid: 94, conf: 92, c: "critical" as const },
                { l: "Case B · FRS-0884", risk: 54, anom: 6, evid: 81, conf: 88, c: "warning" as const },
              ].map((c) => (
                <div key={c.l} className="glass rounded-xl p-3">
                  <div className={`text-[11px] text-${c.c} font-semibold`}>{c.l}</div>
                  {[
                    { k: "Risk Score", v: c.risk }, { k: "Anomalies", v: c.anom },
                    { k: "Evidence Completeness", v: c.evid }, { k: "AI Confidence", v: c.conf },
                  ].map(m => (
                    <div key={m.k} className="mt-2">
                      <div className="flex justify-between text-[10px]"><span>{m.k}</span><span className="font-mono">{m.v}{m.k==="Anomalies"?"":"%"}</span></div>
                      <div className="h-1 mt-0.5 bg-glass rounded-full overflow-hidden">
                        <div className={`h-full bg-${c.c}`} style={{ width: `${Math.min(100, m.v)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </TiltCard>

        <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-5">
          <h3 className="font-bold text-sm flex items-center gap-2"><Download className="h-4 w-4 text-cyan" /> Export Center</h3>
          <p className="text-[11px] text-muted-foreground">Professional investigation deliverables</p>
          <div className="mt-3 space-y-2">
            {[
              { l: "Full PDF Report", d: "Complete forensic dossier · 42 pages", c: "cyan" },
              { l: "Executive Summary", d: "Key findings · 3 pages", c: "violet" },
              { l: "Evidence Package", d: "ZIP with hash manifest", c: "magenta" },
              { l: "Chain-of-Custody Ledger", d: "Signed CSV export", c: "safe" },
            ].map((e) => (
              <button key={e.l} className={`w-full glass rounded-xl p-3 text-left flex items-center gap-3 hover:glow-cyan transition-smooth border border-${e.c}/20`}>
                <div className={`h-9 w-9 rounded-lg grid place-items-center bg-${e.c}/20 text-${e.c}`}>
                  <Download className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-semibold">{e.l}</div>
                  <div className="text-[10px] text-muted-foreground">{e.d}</div>
                </div>
              </button>
            ))}
          </div>
        </TiltCard>
      </section>
    </DashboardLayout>
  );
}
