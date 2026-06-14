import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { TiltCard } from "@/components/fx/TiltCard";
import { motion } from "framer-motion";
import { Link2, ShieldCheck, Hash, Upload, Eye, FileSearch, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/custody")({
  component: CustodyPage,
  head: () => ({ meta: [{ title: "Chain of Custody — Forensic AI" }] }),
});

const blocks = [
  { actor: "Det. A. Morgan", action: "Uploaded autopsy_report.pdf", t: "08:14:02", hash: "a3f9…b21d", icon: Upload, status: "verified" },
  { actor: "Forensic AI Core", action: "Extracted 47 medical findings", t: "08:14:18", hash: "9c4e…772f", icon: FileSearch, status: "verified" },
  { actor: "Dr. R. Patel", action: "Reviewed & signed observations", t: "09:02:41", hash: "1de8…06aa", icon: Eye, status: "verified" },
  { actor: "Officer J. Lee", action: "Attached CCTV exhibit_04.mp4", t: "10:21:55", hash: "f08c…3b9e", icon: Upload, status: "verified" },
  { actor: "Unknown Endpoint", action: "Metadata edit attempt blocked", t: "11:47:12", hash: "—", icon: AlertTriangle, status: "tampered" },
  { actor: "Forensic AI Core", action: "Re-hashed evidence bundle", t: "11:47:13", hash: "5b71…ee03", icon: ShieldCheck, status: "verified" },
];

function CustodyPage() {
  return (
    <DashboardLayout title={<>Chain-of-Custody <span className="text-gradient">Integrity Ledger</span></>} subtitle="Cryptographically signed evidence trail">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {[
          { l: "Total Events", v: "284", c: "cyan" },
          { l: "Verified", v: "281", c: "safe" },
          { l: "Tamper Attempts", v: "1", c: "critical" },
          { l: "Signatures", v: "100%", c: "violet" },
        ].map((s) => (
          <TiltCard key={s.l} className="glass-card neon-border rounded-2xl p-5">
            <div className="text-xs text-muted-foreground">{s.l}</div>
            <div className={`text-3xl font-bold mt-1 text-${s.c}`}>{s.v}</div>
          </TiltCard>
        ))}
      </div>

      <TiltCard intensity={3} className="glass-card neon-border rounded-2xl p-6 mt-5">
        <div className="flex items-center gap-2 mb-6">
          <Link2 className="h-4 w-4 text-cyan" />
          <h3 className="font-bold">Immutable Audit Ledger</h3>
          <span className="ml-auto text-[10px] glass rounded-full px-2 py-1 font-mono text-muted-foreground">SHA-256 • ED25519</span>
        </div>

        <div className="relative pl-6">
          <div className="absolute left-2 top-2 bottom-2 w-px bg-rgb opacity-60" />
          {blocks.map((b, i) => {
            const tampered = b.status === "tampered";
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="relative mb-4 glass rounded-xl p-4 ml-2 group hover:translate-x-1 transition-smooth"
              >
                <div className={`absolute -left-[22px] top-5 h-3 w-3 rounded-full ring-4 ring-background ${tampered ? "bg-critical animate-pulse" : "bg-cyan"}`} />
                <div className="flex items-start gap-3">
                  <div className={`h-9 w-9 rounded-lg grid place-items-center ${tampered ? "bg-critical/20 text-critical" : "bg-cyan/20 text-cyan"}`}>
                    <b.icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-sm font-semibold">{b.action}</div>
                      {tampered ? (
                        <span className="text-[10px] bg-critical/20 text-critical px-2 py-0.5 rounded-full">TAMPER ALERT</span>
                      ) : (
                        <span className="text-[10px] bg-safe/20 text-safe px-2 py-0.5 rounded-full">✓ VERIFIED</span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{b.actor} • {b.t}</div>
                  </div>
                  <div className="hidden md:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
                    <Hash className="h-3 w-3" /> {b.hash}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </TiltCard>
    </DashboardLayout>
  );
}
