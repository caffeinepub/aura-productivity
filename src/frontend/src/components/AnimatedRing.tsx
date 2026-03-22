import { useEffect, useRef } from "react";

interface AnimatedRingProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}

export function AnimatedRing({
  value,
  size = 90,
  strokeWidth = 8,
  color = "#7c3aed",
  trackColor = "rgba(255,255,255,0.06)",
  children,
}: AnimatedRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;

  useEffect(() => {
    const el = circleRef.current;
    if (!el) return;
    const target = circ - (value / 100) * circ;
    el.style.strokeDasharray = `${circ}`;
    el.style.strokeDashoffset = `${circ}`;
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (el) {
          el.style.transition =
            "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)";
          el.style.strokeDashoffset = `${target}`;
        }
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [value, circ]);

  return (
    <div
      style={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      <svg
        role="img"
        aria-label="Progress ring"
        width={size}
        height={size}
        style={{
          transform: "rotate(-90deg)",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        {children}
      </div>
    </div>
  );
}
