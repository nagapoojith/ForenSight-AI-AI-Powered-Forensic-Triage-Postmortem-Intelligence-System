import { Thermometer, Droplet, Heart, Clock, Wind, Activity } from "lucide-react";

const indicators = [
  { l: "Body Temperature", v: "28.1°C", I: Thermometer, tone: "cyan" },
  { l: "Ambient Temperature", v: "30.2°C", I: Thermometer, tone: "violet" },
  { l: "Rigor Mortis", v: "Partial (jaw, neck)", I: Clock, tone: "warning" },
  { l: "Livor Mortis", v: "Fixed, posterior", I: Heart, tone: "magenta" },
  { l: "Humidity", v: "62%", I: Droplet, tone: "cyan" },
  { l: "Air Movement", v: "Low (indoor)", I: Wind, tone: "violet" },
] as const;

const tempCurve = [
  { t: "18:00", v: 37.0 }, { t: "19:00", v: 36.4 }, { t: "20:00", v: 35.1 },
  { t: "21:00", v: 33.0 }, { t: "22:00", v: 31.2 }, { t: "23:00", v: 28.1 },
];

export function TODEstimation() {
  const max = 38, min = 27;
  const w = 100 / (tempCurve.length - 1);
  const path = tempCurve.map((p, i) => {
    const x = i * w;
    const y = 100 - ((p.v - min) / (max - min)) * 100;
    return `${i === 0 ? "M" : "L"}${x},${y}`;
  }).join(" ");

  return (
    <div className="glass-card neon-border rounded-2xl p-6 relative overflow-hidden">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold flex items-center gap-2"><Activity className="h-4 w-4 text-cyan" /> Time-of-Death Estimation</h3>
          <p className="text-xs text-muted-foreground">Postmortem indicators × environmental conditions</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Estimated TOD Window</div>
          <div className="text-xl font-bold text-gradient font-mono">20:45 – 21:15</div>
          <div className="text-[11px] text-safe">AI Confidence: 92.4%</div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          {indicators.map(({ l, v, I, tone }) => (
            <div key={l} className="glass rounded-xl p-3 flex items-center gap-3">
              <div className={`h-9 w-9 rounded-lg grid place-items-center bg-${tone}/20 text-${tone}`}>
                <I className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] text-muted-foreground">{l}</div>
                <div className="text-sm font-semibold truncate">{v}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="glass rounded-xl p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Body Temperature vs Time</span>
            <span className="font-mono text-cyan">−1.5°C / hr</span>
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-3 w-full h-40">
            <defs>
              <linearGradient id="tod-line" x1="0" x2="1">
                <stop offset="0%" stopColor="var(--neon-cyan)" />
                <stop offset="100%" stopColor="var(--neon-magenta)" />
              </linearGradient>
              <linearGradient id="tod-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--neon-violet)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--neon-violet)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${path} L100,100 L0,100 Z`} fill="url(#tod-fill)" />
            <path d={path} stroke="url(#tod-line)" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke" />
            {tempCurve.map((p, i) => {
              const x = i * w;
              const y = 100 - ((p.v - min) / (max - min)) * 100;
              return <circle key={i} cx={x} cy={y} r="1.4" fill="var(--neon-cyan)" />;
            })}
            {/* TOD window band */}
            <rect x="55" y="0" width="18" height="100" fill="var(--status-critical)" opacity="0.12" />
          </svg>
          <div className="flex justify-between text-[10px] text-muted-foreground font-mono mt-1">
            {tempCurve.map((p) => <span key={p.t}>{p.t}</span>)}
          </div>
          <div className="mt-3 text-[11px] text-muted-foreground leading-relaxed">
            <span className="text-cyan font-semibold">AI reasoning:</span> Henssge nomogram corrected for ambient (30.2°C) and humidity (62%) places death between 20:45–21:15, corroborated by partial rigor and fixed lividity.
          </div>
        </div>
      </div>
    </div>
  );
}
