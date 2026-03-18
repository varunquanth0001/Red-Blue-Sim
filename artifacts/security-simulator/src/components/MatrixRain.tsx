import { useEffect, useRef } from "react";

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const fontSize = 13;
    const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>{}[]|/\\!@#$%^&*";
    const cols = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(cols).fill(1);
    const speeds: number[] = Array(cols).fill(0).map(() => 0.3 + Math.random() * 0.7);
    const brightnesses: number[] = Array(cols).fill(0).map(() => Math.random());

    let frame = 0;

    const draw = () => {
      frame++;
      ctx.fillStyle = "rgba(0, 4, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < drops.length; i++) {
        if (frame % Math.max(1, Math.round(1 / speeds[i])) !== 0) continue;

        const char = chars[Math.floor(Math.random() * chars.length)];
        const bright = brightnesses[i];

        if (bright > 0.92) {
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "#00ff66";
          ctx.shadowBlur = 8;
        } else if (bright > 0.7) {
          ctx.fillStyle = "#00ff66";
          ctx.shadowColor = "#00ff66";
          ctx.shadowBlur = 4;
        } else {
          ctx.fillStyle = `rgba(0, ${Math.floor(150 + bright * 105)}, ${Math.floor(bright * 60)}, ${0.5 + bright * 0.5})`;
          ctx.shadowBlur = 0;
        }

        ctx.font = `${fontSize}px monospace`;
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        ctx.shadowBlur = 0;

        brightnesses[i] = Math.random();

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
          speeds[i] = 0.3 + Math.random() * 0.7;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.18 }}
    />
  );
}
