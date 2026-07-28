import { useEffect, useRef } from "react";

interface WaveformProps {
  amplitude: number;
  isRecording: boolean;
}

export function Waveform({ amplitude, isRecording }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const dataRef = useRef<number[]>(Array.from({ length: 40 }, () => 0.1));

  useEffect(() => {
    if (!isRecording) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      dataRef.current.push(amplitude);
      if (dataRef.current.length > 40) {
        dataRef.current.shift();
      }

      const width = canvas.width;
      const height = canvas.height;
      const barWidth = width / dataRef.current.length;

      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const barColor = isDark ? "#60a5fa" : "#3b82f6";

      for (let i = 0; i < dataRef.current.length; i++) {
        const value = Math.min(Math.max(dataRef.current[i], 0.05), 1.0);
        const barHeight = value * height * 0.8;

        const x = i * barWidth;
        const y = (height - barHeight) / 2;

        ctx.fillStyle = barColor;
        ctx.beginPath();
        ctx.roundRect(x + 1, y, barWidth - 2, Math.max(barHeight, 2), 3);
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [amplitude, isRecording]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={80}
      className="w-full h-20 rounded-lg"
    />
  );
}
