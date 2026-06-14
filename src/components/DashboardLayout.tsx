import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard, Stethoscope, Database, Clock, AlertTriangle,
  Network, FileText, ShieldCheck, Bell, Search, Sparkles,
  GitCompareArrows, Gauge, Link2, Bot, MapPin, BarChart3
} from "lucide-react";
import type { ReactNode } from "react";
import { CursorSpotlight } from "@/components/fx/CursorSpotlight";
import { NeuralBackground, ScanLines } from "@/components/fx/NeuralBackground";
import { PageTransition } from "@/components/fx/PageTransition";
import { AIAssistantOrb } from "@/components/fx/AIAssistantOrb";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/autopsy", label: "Autopsy Analysis", icon: Stethoscope },
  { to: "/evidence", label: "Digital Evidence", icon: Database },
  { to: "/timeline", label: "Timeline", icon: Clock },
  { to: "/contradictions", label: "Contradictions", icon: GitCompareArrows },
  { to: "/anomalies", label: "Anomaly Detection", icon: AlertTriangle },
  { to: "/risk", label: "Risk Analysis", icon: Gauge },
  { to: "/custody", label: "Chain of Custody", icon: Link2 },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/geo", label: "Geo Intelligence", icon: MapPin },
  { to: "/intelligence", label: "Case Intelligence", icon: Network },
  { to: "/reports", label: "Reports & Insights", icon: FileText },
  { to: "/admin", label: "Secure Access", icon: ShieldCheck },
] as const;

export function DashboardLayout({ children, title, subtitle }: { children: ReactNode; title?: ReactNode; subtitle?: ReactNode; }) {
  const { pathname } = useLocation();

  return (
    <div className="aurora-bg min-h-screen text-foreground relative">
      <NeuralBackground />
      <ScanLines />
      <CursorSpotlight />

      <div className="flex min-h-screen relative">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-72 shrink-0 flex-col gap-5 p-5 sticky top-0 h-screen">
          <Link to="/" className="glass-card rounded-2xl p-4 flex items-center gap-3 transition-smooth hover:glow-cyan">
            <div className="relative h-11 w-11 rounded-xl bg-primary-gradient grid place-items-center glow-cyan">
              <Sparkles className="h-5 w-5 text-background" />
            </div>
            <div>
              <div className="text-[11px] tracking-[0.2em] text-muted-foreground">FORENSIC AI</div>
              <div className="text-sm font-semibold text-gradient">INTELLIGENCE SYSTEM</div>
            </div>
          </Link>

          <nav className="glass-card rounded-2xl p-3 flex-1 flex flex-col gap-1 overflow-y-auto scrollbar-thin">
            {nav.map(({ to, label, icon: Icon }) => {
              const active = pathname === to;
              return (
                <Link
                  key={to} to={to}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-smooth active:scale-[0.97] ${
                    active
                      ? "bg-primary-gradient text-background font-semibold glow-cyan"
                      : "text-muted-foreground hover:text-foreground hover:bg-glass hover:translate-x-0.5"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full bg-safe animate-pulse" />
              <span className="text-muted-foreground">Neural Core</span>
            </div>
            <div className="mt-1 text-sm font-semibold text-safe">All Systems Operational</div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0 p-5 lg:p-8 space-y-6">
          {/* Topbar */}
          <header className="glass-card rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                {title ?? <>Welcome back, <span className="text-gradient">NAGA POOJITH</span></>}
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
                {subtitle ?? "AI-Powered Forensic Triage & Postmortem Intelligence System"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="glass rounded-xl px-3 py-2 flex items-center gap-2 min-w-[260px]">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  placeholder="Search cases, evidence, reports…"
                  className="bg-transparent outline-none text-sm flex-1 placeholder:text-muted-foreground"
                />
                <kbd className="text-[10px] text-muted-foreground border border-glass-border rounded px-1.5 py-0.5">⌘K</kbd>
              </div>
              <button className="glass rounded-xl h-10 w-10 grid place-items-center relative transition-smooth hover:glow-cyan active:scale-95">
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-critical animate-pulse" />
              </button>
              <div className="h-10 w-10 rounded-xl bg-rgb grid place-items-center text-background font-bold text-sm glow-violet">NP</div>
            </div>
          </header>

          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      <AIAssistantOrb />
    </div>
  );
}
