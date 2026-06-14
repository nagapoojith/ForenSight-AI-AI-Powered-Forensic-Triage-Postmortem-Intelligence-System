import { motion } from "framer-motion";
import { Plus, UploadCloud, FileDown, Bot, Shield, Bell } from "lucide-react";
import { Link } from "@tanstack/react-router";

const actions = [
  { I: Plus, label: "New Case", to: "/" },
  { I: UploadCloud, label: "Upload Evidence", to: "/evidence" },
  { I: FileDown, label: "Export Report", to: "/reports" },
  { I: Bot, label: "Ask Aether", to: "/assistant" },
  { I: Shield, label: "Custody Log", to: "/custody" },
  { I: Bell, label: "Alerts", to: "/anomalies" },
] as const;

export function QuickActionsBar() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="glass-card neon-border rounded-2xl p-3 grid grid-cols-3 sm:grid-cols-6 gap-2"
    >
      {actions.map(({ I, label, to }) => (
        <Link key={label} to={to}
          className="group glass rounded-xl p-3 flex flex-col items-center gap-1.5 transition-smooth hover:-translate-y-0.5 hover:glow-cyan">
          <div className="h-9 w-9 rounded-lg bg-primary-gradient grid place-items-center text-background">
            <I className="h-4 w-4" />
          </div>
          <span className="text-[10px] text-center text-muted-foreground group-hover:text-foreground">{label}</span>
        </Link>
      ))}
    </motion.div>
  );
}
