"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import type { PointerEvent, ReactNode } from "react";

const MAX_TILT_DEG = 6;
const SPRING = { stiffness: 220, damping: 22 } as const;

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Tilts toward the mouse pointer. Touch and pen input are ignored, because tilt follows a cursor
 * and a finger tapping the card would otherwise make it jump.
 */
export function TiltCard({ children, className }: TiltCardProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useTiltSpring(pointerY, -MAX_TILT_DEG, MAX_TILT_DEG);
  const rotateY = useTiltSpring(pointerX, MAX_TILT_DEG, -MAX_TILT_DEG);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (event.pointerType !== "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function resetTilt(): void {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      {children}
    </motion.div>
  );
}

/** Maps a pointer position from -0.5..0.5 onto a springy angle range. */
function useTiltSpring(source: MotionValue<number>, fromDeg: number, toDeg: number): MotionValue<number> {
  const angle = useTransform(source, [-0.5, 0.5], [fromDeg, toDeg]);
  return useSpring(angle, SPRING);
}
