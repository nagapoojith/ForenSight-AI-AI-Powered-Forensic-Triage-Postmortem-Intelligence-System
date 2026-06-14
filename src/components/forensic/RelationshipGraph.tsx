import { motion } from "framer-motion";
import { useState } from "react";

type Node = { id: string; x: number; y: number; label: string; type: "victim" | "suspect" | "evidence" | "location" | "device" };
type Edge = { from: string; to: string; label?: string; tone?: "cyan" | "violet" | "magenta" | "critical" };

const nodes: Node[] = [
  { id: "victim", x: 50, y: 50, label: "Victim — J. Doe", type: "victim" },
  { id: "suspect", x: 80, y: 30, label: "Suspect A", type: "suspect" },
  { id: "cctv1", x: 25, y: 22, label: "CCTV #04 Lobby", type: "evidence" },
  { id: "cctv2", x: 18, y: 65, label: "CCTV #07 Corridor", type: "evidence" },
  { id: "phone", x: 78, y: 72, label: "Mobile +91…231", type: "device" },
  { id: "gps", x: 52, y: 88, label: "GPS Cluster", type: "location" },
  { id: "scene", x: 50, y: 14, label: "Scene — Apt 4B", type: "location" },
  { id: "autopsy", x: 8, y: 42, label: "Autopsy Report", type: "evidence" },
];

const edges: Edge[] = [
  { from: "victim", to: "suspect", label: "contact", tone: "critical" },
  { from: "victim", to: "cctv1", tone: "cyan" },
  { from: "victim", to: "cctv2", tone: "cyan" },
  { from: "victim", to: "autopsy", tone: "magenta" },
  { from: "victim", to: "scene", tone: "violet" },
  { from: "suspect", to: "phone", tone: "cyan" },
  { from: "suspect", to: "scene", tone: "critical" },
  { from: "phone", to: "gps", tone: "violet" },
  { from: "cctv2", to: "gps", tone: "cyan" },
];

const typeColor: Record<Node["type"], string> = {
  victim: "magenta", suspect: "critical", evidence: "cyan", location: "violet", device: "warning",
};

export function RelationshipGraph() {
  const [hover, setHover] = useState<string | null>(null);
  const find = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="glass-card neon-border rounded-2xl p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-bold">Evidence Relationship Graph</h3>
          <p className="text-xs text-muted-foreground">Interactive network of entities, devices and evidence</p>
        </div>
        <div className="flex gap-2 text-[10px]">
          {(["victim","suspect","evidence","location","device"] as const).map((t) => (
            <span key={t} className={`px-2 py-1 rounded-full bg-${typeColor[t]}/15 text-${typeColor[t]} capitalize`}>{t}</span>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 100 100" className="w-full h-[420px]" preserveAspectRatio="xMidYMid meet">
        <defs>
          {(["cyan","violet","magenta","critical"] as const).map((c) => (
            <linearGradient key={c} id={`edge-${c}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={`var(--neon-cyan)`} stopOpacity="0.9" />
              <stop offset="100%" stopColor={c === "critical" ? "var(--status-critical)" : `var(--neon-${c})`} stopOpacity="0.9" />
            </linearGradient>
          ))}
          <radialGradient id="node-glow"><stop offset="0%" stopColor="var(--neon-cyan)" stopOpacity="0.55"/><stop offset="100%" stopColor="var(--neon-cyan)" stopOpacity="0"/></radialGradient>
        </defs>

        {edges.map((e, i) => {
          const a = find(e.from), b = find(e.to);
          const active = hover === e.from || hover === e.to;
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={`url(#edge-${e.tone ?? "cyan"})`}
                strokeWidth={active ? 0.6 : 0.25}
                opacity={hover && !active ? 0.15 : 0.85}
                strokeDasharray="0.8 0.6"
                vectorEffect="non-scaling-stroke">
                <animate attributeName="stroke-dashoffset" values="0;-3" dur="3s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })}

        {nodes.map((n, i) => {
          const c = typeColor[n.type];
          const active = hover === n.id;
          return (
            <motion.g key={n.id}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring" }}
              onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover(null)}
              style={{ cursor: "pointer" }}>
              <circle cx={n.x} cy={n.y} r={active ? 5.5 : 4} fill="url(#node-glow)" opacity={0.5} />
              <circle cx={n.x} cy={n.y} r={active ? 2.4 : 1.9}
                fill={c === "critical" ? "var(--status-critical)" : c === "warning" ? "var(--status-warning)" : `var(--neon-${c})`}
                stroke="rgba(255,255,255,0.6)" strokeWidth="0.15" />
              <text x={n.x} y={n.y - 3.2} textAnchor="middle"
                fontSize="2.2" fill="currentColor"
                className={active ? "fill-foreground" : "fill-muted-foreground"}>
                {n.label}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
