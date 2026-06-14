// Clean premium ambient background — replaces the previous neural-mesh overlay.
// Soft aurora orbs + subtle holographic light. No grid, no criss-cross lines.
export function NeuralBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full blur-3xl opacity-40 animate-pulse-glow"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.27 295 / 0.55), transparent 70%)" }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[560px] w-[560px] rounded-full blur-3xl opacity-35 animate-pulse-glow"
        style={{ background: "radial-gradient(circle, oklch(0.88 0.18 200 / 0.45), transparent 70%)", animationDelay: "1.5s" }}
      />
      <div
        className="absolute -bottom-40 left-1/3 h-[480px] w-[480px] rounded-full blur-3xl opacity-30 animate-pulse-glow"
        style={{ background: "radial-gradient(circle, oklch(0.68 0.32 330 / 0.5), transparent 70%)", animationDelay: "3s" }}
      />
    </div>
  );
}

// Kept as a no-op so existing imports keep working without re-introducing scanlines.
export function ScanLines() {
  return null;
}
