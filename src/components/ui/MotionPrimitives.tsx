"use client";

import { ReactNode, useCallback, useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export function FadeInStagger({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.06, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function FadeInItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
      }}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
}

export function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const spotlight = useTransform([mx, my], ([mx, my]) => {
    return `radial-gradient(500px circle at ${mx}px ${my}px, rgba(99, 102, 241, 0.16), transparent 55%)`;
  });

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      mx.set(event.clientX - rect.left);
      my.set(event.clientY - rect.top);
    },
    [mx, my]
  );

  return (
    <motion.div
      className={`glass-card p-5 relative overflow-hidden ${className ?? ""}`}
      onMouseMove={handleMouseMove}
      style={{ backgroundImage: spotlight }}
    >
      <div className="absolute inset-0 -z-10 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      {children}
    </motion.div>
  );
}

export function AnimatedCurrencyNumber({
  value,
  currency,
  decimals = 2,
}: {
  value: number;
  currency: string;
  decimals?: number;
}) {
  const [display, setDisplay] = useState(value);
  const target = useMotionValue(value);
  const spring = useSpring(target, { stiffness: 260, damping: 26 });

  useEffect(() => {
    target.set(value);
  }, [value, target]);

  useEffect(() => {
    return spring.on("change", (latest) => {
      setDisplay(Math.round(latest * 100) / 100);
    });
  }, [spring]);

  const formatter = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return <>{formatter.format(display)}</>;
}