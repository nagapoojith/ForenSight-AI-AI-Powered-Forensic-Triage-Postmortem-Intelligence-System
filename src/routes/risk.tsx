import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { TiltCard } from "@/components/fx/TiltCard";
import { motion } from "framer-motion";
import { Gauge, AlertTriangle, ShieldAlert, Activity, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/risk")({
  component: RiskPage,
  head: () => ({ meta: [{ title: "AI Risk Analysis — Forensic AI" }] }),
});

const factors = [
  { name: "Injury Severity", weight: 92, color: "var(--status-critical)" },
  { name: "Timeline Conflicts", weight: 88, color: "var(--neon-magenta)" },
  { name: "Digital Anomalies", weight: 71, color: "var(--neon-violet)" },
  { name: "Behavioral Indicators", weight: 84, color: "var(--neon-cyan)" },
  { name: "Environmental Mismatch", weight: 56, color: "var(--status-warning)" },
];

function RiskPage() {
  const score = 87;
  return (
    <DashboardLayout title={<>AI <span className="text-gradient">Risk Analysis</span></>} subtitle="Real-time suspicion scoring & investigation urgency">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <TiltCard className="glass-card neon-border rounded-2xl p-6 lg:col-span-1">
          <div className="text-xs text-muted-foreground">Composite Risk Score</div>
          <div className="relative mt-4 mx-auto h-56 w-56">
            <svg viewBox="0 0 200 200" className="-rotate-90">
              <defs>
                <linearGradient id="risk-g" x1="0" x2="1">
                  <stop offset="0%" stopColor="var(--neon-cyan)" />
                  <stop offset="50%" stopColor="var(--neon-magenta)" />
                  <stop offset="100%" stopColor="var(--status-critical)" />
                </linearGradient>
              </defs>
              <circle cx="100" cy="100" r="86" stroke="var(--glass-border)" strokeWidth="14" fill="none" />
              <motion.circle
                cx="100" cy="100" r="86" stroke="url(#risk-g)" strokeWidth="14" fill="none" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 86}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 86 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 86 * (1 - score / 100) }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="text-5xl font-bold text-gradient">{score}</motion.div>
                <div className="text-[11px] text-muted-foreground tracking-widest mt-1">CRITICAL</div>
              </div>
            </div>
            <div className="absolute inset-0 rounded-full pointer-events-none animate-pulse-glow" style={{ boxShadow: "0 0 80px var(--status-critical)" }} />
          </div>
          <div className="mt-4 glass rounded-xl p-3 flex items-center gap-2 text-xs text-critical">
            <AlertTriangle className="h-4 w-4" /> Immediate triage recommended
          </div>
        </TiltCard>

        <TiltCard intensity={5} className="glass-card neon-border rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Gauge className="h-4 w-4 text-cyan" />
            <h3 className="font-bold">Weighted Risk Factors</h3>
          </div>
          <div className="space-y-4">
            {factors.map((f, i) => (
              <div key={f.name}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>{f.name}</span><span className="font-mono text-muted-foreground">{f.weight}%</span>
                </div>
                <div className="h-2 rounded-full bg-glass overflow-hidden relative">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${f.weight}%` }}
                    transition={{ duration: 1, delay: i * 0.08 }}
                    className="h-full rounded-full" style={{ background: f.color, boxShadow: `0 0 14px ${f.color}` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </TiltCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
        {[
          { l: "Suspicious Patterns", v: "12", I: ShieldAlert, c: "magenta" },
          { l: "Activity Spikes", v: "5", I: Activity, c: "cyan" },
          { l: "7-day Trend", v: "+24%", I: TrendingUp, c: "violet" },
        ].map(({ l, v, I, c }) => (
          <TiltCard key={l} className="glass-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className={`h-11 w-11 rounded-xl bg-${c}/20 text-${c} grid place-items-center`}><I className="h-5 w-5" /></div>
              <div>
                <div className="text-xs text-muted-foreground">{l}</div>
                <div className="text-2xl font-bold">{v}</div>
              </div>
            </div>
          </TiltCard>
        ))}
      </div>
    </DashboardLayout>
  );
}
