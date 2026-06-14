// Tailwind v4 safelist — these class names are referenced via dynamic
// string interpolation and must be present as literal strings so the
// JIT scanner generates them.
export const SAFELIST = [
  "bg-cyan/20", "text-cyan", "ring-cyan/40", "border-cyan",
  "bg-violet/20", "text-violet", "ring-violet/40", "border-violet",
  "bg-magenta/20", "text-magenta", "ring-magenta/40", "border-magenta",
  "bg-safe/20", "text-safe", "ring-safe/40", "border-safe",
  "bg-warning/20", "text-warning", "ring-warning/40", "border-warning",
  "bg-critical/20", "text-critical", "ring-critical/40", "border-critical",
  "bg-cyan", "bg-violet", "bg-magenta", "bg-safe", "bg-warning", "bg-critical",
  "text-cyan", "text-violet", "text-magenta", "text-safe", "text-warning", "text-critical",
];
