import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/DashboardLayout";
import { ShieldCheck, Lock, KeyRound, Users, FileLock2, Fingerprint } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "Secure Access — Forensic AI" }, { name: "description", content: "Investigator authentication, RBAC, and audit logs." }] }),
});

const audit = [
  { who: "NAGA POOJITH", a: "Opened case FRS-2024-0891", t: "2m ago", c: "cyan" },
  { who: "Capt. R. Vance", a: "Granted access to Suspect A profile", t: "14m ago", c: "violet" },
  { who: "Forensic Lab #4", a: "Uploaded autopsy_FRS-0891.pdf", t: "1h ago", c: "magenta" },
  { who: "AI Engine", a: "Generated risk assessment 87%", t: "2h ago", c: "warning" },
  { who: "Det. M. Chen", a: "Failed login (incorrect 2FA)", t: "3h ago", c: "critical" },
];

const roles = [
  { r: "Lead Investigator", n: 4, p: "Full case access" },
  { r: "Forensic Analyst", n: 12, p: "Evidence read/write" },
  { r: "Medical Examiner", n: 6, p: "Autopsy uploads" },
  { r: "Auditor", n: 2, p: "Read-only · audit log" },
];

function AdminPage() {
  return (
    <DashboardLayout title="Secure Access" subtitle="Authentication · RBAC · Tamper-proof audit trail">
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card neon-border rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-rgb opacity-[0.04]"/>
          <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-rgb opacity-25 blur-3xl animate-pulse-glow"/>
          <div className="relative">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-primary-gradient grid place-items-center glow-cyan">
              <Fingerprint className="h-7 w-7 text-background"/>
            </div>
            <h2 className="mt-4 text-center text-xl font-bold">Investigator Sign-In</h2>
            <p className="text-center text-xs text-muted-foreground">Biometric & Hardware Key Required</p>

            <div className="mt-6 space-y-3 max-w-sm mx-auto">
              <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                <KeyRound className="h-4 w-4 text-cyan"/>
                <input className="bg-transparent outline-none text-sm flex-1" placeholder="Badge ID" />
              </div>
              <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                <Lock className="h-4 w-4 text-cyan"/>
                <input type="password" className="bg-transparent outline-none text-sm flex-1" placeholder="Secure Passphrase" />
              </div>
              <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-safe"/>
                <input className="bg-transparent outline-none text-sm flex-1" placeholder="2FA Code"/>
                <span className="text-[10px] text-safe">Verified</span>
              </div>
              <button className="w-full py-3 rounded-xl bg-primary-gradient text-background font-semibold transition-smooth hover:glow-magenta">
                Authenticate
              </button>
              <div className="text-center text-[10px] text-muted-foreground">
                All access events are cryptographically signed and immutable.
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold flex items-center gap-2"><Users className="h-5 w-5 text-violet"/>Role-Based Access</h3>
            <div className="mt-4 space-y-2">
              {roles.map(r=>(
                <div key={r.r} className="glass rounded-xl p-3 flex items-center">
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{r.r}</div>
                    <div className="text-[11px] text-muted-foreground">{r.p}</div>
                  </div>
                  <div className="text-xs font-mono px-2 py-1 rounded-md bg-cyan/20 text-cyan">{r.n} users</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold flex items-center gap-2"><FileLock2 className="h-5 w-5 text-magenta"/>Case Permissions</h3>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              {[
                {l:"Cases",v:"24"},{l:"Restricted",v:"7"},{l:"Public",v:"3"},
              ].map(s=>(
                <div key={s.l} className="glass rounded-xl p-3">
                  <div className="text-[10px] text-muted-foreground">{s.l}</div>
                  <div className="text-lg font-bold mt-1">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6">
        <h3 className="font-bold">Audit Log</h3>
        <div className="mt-4 space-y-2">
          {audit.map((e,i)=>(
            <div key={i} className="glass rounded-xl p-3 flex items-center gap-3">
              <span className={`h-2 w-2 rounded-full ${e.c==="critical"?"bg-critical":e.c==="warning"?"bg-warning":e.c==="violet"?"bg-violet":e.c==="magenta"?"bg-magenta":"bg-cyan"}`}/>
              <div className="flex-1 min-w-0">
                <div className="text-sm"><span className="font-semibold">{e.who}</span> <span className="text-muted-foreground">— {e.a}</span></div>
              </div>
              <div className="text-[11px] text-muted-foreground font-mono">{e.t}</div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
