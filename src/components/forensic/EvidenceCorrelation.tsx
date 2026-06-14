import { Camera, Smartphone, Phone, MapPin, Link2, AlertTriangle } from "lucide-react";

const sources = [
  { I: Camera, l: "CCTV Footage", v: "7 clips · 19:30–22:10", t: "cyan" },
  { I: Smartphone, l: "Mobile Metadata", v: "342 events · 18:42–21:05", t: "violet" },
  { I: Phone, l: "Call Logs", v: "27 records · 18:00–23:00", t: "magenta" },
  { I: MapPin, l: "GeoLocation Data", v: "128 pings · 18:30–22:30", t: "warning" },
] as const;

const synced = [
  { time: "19:30", label: "CCTV entrance ping", t: "cyan" },
  { time: "20:15", label: "Suspect call to victim", t: "violet" },
  { time: "20:47", label: "GPS anomaly (signal loss)", t: "warning" },
  { time: "21:05", label: "Final mobile event", t: "magenta" },
  { time: "21:42", label: "Heart rate sensor flatline", t: "critical" },
];

export function EvidenceCorrelation() {
  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-bold flex items-center gap-2"><Link2 className="h-4 w-4 text-cyan" /> Digital Evidence Correlation</h3>
          <p className="text-xs text-muted-foreground">Cross-source timestamp & metadata fusion</p>
        </div>
        <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-md bg-cyan/20 text-cyan">Live sync</span>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          {sources.map(({ I, l, v, t }) => (
            <div key={l} className="glass rounded-xl p-3 flex items-center gap-3">
              <div className={`h-9 w-9 rounded-lg grid place-items-center bg-${t}/20 text-${t}`}>
                <I className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold">{l}</div>
                <div className="text-[10px] text-muted-foreground font-mono truncate">{v}</div>
              </div>
              <span className="h-2 w-2 rounded-full bg-safe animate-pulse" />
            </div>
          ))}
        </div>

        <div className="glass rounded-xl p-4">
          <div className="text-xs text-muted-foreground mb-3">Synchronized Timeline</div>
          <div className="relative pl-3">
            <div className="absolute left-1 top-1 bottom-1 w-px bg-rgb opacity-50" />
            {synced.map((e) => (
              <div key={e.time} className="relative flex items-center gap-3 py-1.5">
                <span className={`absolute -left-[5px] h-2.5 w-2.5 rounded-full bg-${e.t} ring-2 ring-background`} />
                <span className="text-[11px] font-mono text-muted-foreground w-12 ml-3">{e.time}</span>
                <span className="text-xs flex-1">{e.label}</span>
                {e.t === "warning" || e.t === "critical" ? (
                  <AlertTriangle className={`h-3.5 w-3.5 text-${e.t}`} />
                ) : null}
              </div>
            ))}
          </div>
          <div className="mt-3 text-[11px] text-muted-foreground">
            <span className="text-cyan font-semibold">Correlation engine:</span> 4 evidence streams aligned within ±2s precision; 1 GPS anomaly flagged.
          </div>
        </div>
      </div>
    </div>
  );
}
