"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface RippleProps {
  className?: string;
}

export function Ripple({ className }: RippleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let ripples: Array<{
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      opacity: number;
      speed: number;
    }> = [];

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    const createRipple = (x: number, y: number) => {
      // Limit the number of ripples for performance
      if (ripples.length >= 8) return;
      
      ripples.push({
        x,
        y,
        radius: 0,
        maxRadius: Math.random() * 100 + 80,
        opacity: 1,
        speed: Math.random() * 2 + 1.5,
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ripples.forEach((ripple, index) => {
        ripple.radius += ripple.speed;
        ripple.opacity -= 0.015;

        if (ripple.opacity <= 0) {
          ripples.splice(index, 1);
          return;
        }

        // Single ripple with glow effect
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(120, 255, 120, ${ripple.opacity * 0.6})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Simple glow
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius + 3, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(120, 255, 120, ${ripple.opacity * 0.2})`;
        ctx.lineWidth = 6;
        ctx.stroke();
      });

      // Create random ripples less frequently
      if (Math.random() < 0.02 && ripples.length < 4) {
        createRipple(
          Math.random() * canvas.width,
          Math.random() * canvas.height
        );
      }

      animationId = requestAnimationFrame(animate);
    };

    resizeCanvas();
    animate();

    // Create only 2 initial ripples
    for (let i = 0; i < 2; i++) {
      setTimeout(() => {
        createRipple(
          Math.random() * canvas.width,
          Math.random() * canvas.height
        );
      }, i * 2000);
    }

    const handleResize = () => {
      resizeCanvas();
    };

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      createRipple(x, y);
    };

    window.addEventListener("resize", handleResize);
    canvas.addEventListener("click", handleClick);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        "absolute inset-0 w-full h-full pointer-events-auto",
        className
      )}
    />
  );
} 