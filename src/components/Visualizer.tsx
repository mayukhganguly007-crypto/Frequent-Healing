/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { audioManager } from '../lib/audioManager';

export function Visualizer({ isPlaying }: { isPlaying: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = audioManager.getAnalyser();
    if (!analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.4;

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw background glow
      const avg = dataArray.reduce((a, b) => a + b, 0) / bufferLength;
      const pulseSize = (avg / 255) * 50;

      ctx.beginPath();
      const gradient = ctx.createRadialGradient(centerX, centerY, radius, centerX, centerY, radius + pulseSize + 100);
      gradient.addColorStop(0, 'rgba(137, 180, 250, 0.1)');
      gradient.addColorStop(1, 'rgba(137, 180, 250, 0)');
      ctx.fillStyle = gradient;
      ctx.arc(centerX, centerY, radius + pulseSize + 100, 0, Math.PI * 2);
      ctx.fill();

      // Draw frequency circle
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(137, 180, 250, 0.8)';
      ctx.lineWidth = 2;

      for (let i = 0; i < bufferLength; i++) {
        const angle = (i / bufferLength) * Math.PI * 2;
        const v = dataArray[i] / 128.0;
        const r = radius + v * 40;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.stroke();

      // Secondary smooth wave
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(203, 166, 247, 0.4)';
      ctx.lineWidth = 1;
      for (let i = 0; i < bufferLength; i++) {
        const angle = (i / bufferLength) * Math.PI * 2;
        const v = dataArray[bufferLength - i - 1] / 128.0;
        const r = radius + v * 30;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.stroke();
    };

    if (isPlaying) {
      draw();
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw static circle when idle
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  return (
    <div className="relative w-full aspect-square max-w-md mx-auto">
      <canvas
        ref={canvasRef}
        width={600}
        height={600}
        className="w-full h-full"
      />
    </div>
  );
}
