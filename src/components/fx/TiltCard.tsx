import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "onMouseMove" | "onMouseLeave"> {
  children: ReactNode;
  intensity?: number;
  glare?: boolean;
}

export function TiltCard({ children, className, intensity = 8, glare = true, ...rest }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [intensity, -intensity]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-intensity, intensity]), { stiffness: 200, damping: 20 });
  const gx = useTransform(mx, (v) => `${v * 100}%`);
  const gy = useTransform(my, (v) => `${v * 100}%`);

  return (
    <motion.div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onMouseLeave={() => { mx.set(0.5); my.set(0.5); }}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      className={cn("relative will-change-transform", className)}
      {...(rest as object)}
    >
      <div style={{ transform: "translateZ(20px)" }} className="relative h-full">
        {children}
      </div>
      {glare && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-60 mix-blend-overlay"
          style={{
            background: useTransform(
              [gx, gy] as never,
              ([x, y]: string[]) =>
                `radial-gradient(380px circle at ${x} ${y}, oklch(1 0 0 / 0.18), transparent 45%)`
            ),
          }}
        />
      )}
    </motion.div>
  );
}
