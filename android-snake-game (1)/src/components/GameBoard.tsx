import React, { useEffect, useRef } from 'react';
import { Position, AndroidEra, AndroidVersionInfo } from '../types';

interface GameBoardProps {
  snake: Position[];
  food: Position;
  currentDessert: AndroidVersionInfo;
  gridSize: number;
  era: AndroidEra;
  direction: Position;
  isGameOver: boolean;
  isPaused: boolean;
  onRestart: () => void;
  onStart: () => void;
  hasStarted: boolean;
}

export default function GameBoard({
  snake,
  food,
  currentDessert,
  gridSize,
  era,
  direction,
  isGameOver,
  isPaused,
  onRestart,
  onStart,
  hasStarted
}: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Redraw whenever the game state updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cellSize = width / gridSize;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Era-Specific Background and Grid
    drawBackground(ctx, width, height, cellSize, gridSize, era);

    // 2. Draw Food
    drawFood(ctx, food, cellSize, currentDessert, era);

    // 3. Draw Snake
    drawSnake(ctx, snake, cellSize, direction, era, currentDessert.color);

  }, [snake, food, currentDessert, gridSize, era, direction, isGameOver, isPaused, hasStarted]);

  // Helper: Draw background grid and board styling
  const drawBackground = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    cellSize: number,
    gridSize: number,
    era: AndroidEra
  ) => {
    if (era === 'gingerbread') {
      // Gingerbread: Retro terminal dark black/green
      ctx.fillStyle = '#0f140f';
      ctx.fillRect(0, 0, width, height);

      // Draw faint pixel grid
      ctx.strokeStyle = '#1b2a1b';
      ctx.lineWidth = 1;
      for (let i = 0; i <= gridSize; i++) {
        // Vertical
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, height);
        ctx.stroke();

        // Horizontal
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(width, i * cellSize);
        ctx.stroke();
      }
    } else if (era === 'kitkat') {
      // KitKat: Dark slate with thin Holo Blue grid lines
      ctx.fillStyle = '#1c1d1f';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(51, 181, 229, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= gridSize; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(width, i * cellSize);
        ctx.stroke();
      }
    } else if (era === 'oreo') {
      // Oreo: Clean deep blue-gray with soft grid lines
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= gridSize; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(width, i * cellSize);
        ctx.stroke();
      }
    } else {
      // Material You: Light/Dark dynamic theme (Let's use an elegant soft charcoal/pastel grid)
      ctx.fillStyle = '#1e1b1b'; // Dark Cocoa background
      ctx.fillRect(0, 0, width, height);

      // Cute dynamic soft rounded background patches or subtle dots instead of grid lines
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      for (let x = 0; x < gridSize; x++) {
        for (let y = 0; y < gridSize; y++) {
          if ((x + y) % 2 === 0) {
            ctx.beginPath();
            ctx.arc(
              x * cellSize + cellSize / 2,
              y * cellSize + cellSize / 2,
              1.5,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      }
    }
  };

  // Helper: Draw food (sweet treat emoji with glow or letter overlay)
  const drawFood = (
    ctx: CanvasRenderingContext2D,
    pos: Position,
    cellSize: number,
    dessert: AndroidVersionInfo,
    era: AndroidEra
  ) => {
    const x = pos.x * cellSize;
    const y = pos.y * cellSize;
    const half = cellSize / 2;

    ctx.save();

    if (era === 'gingerbread') {
      // Pixelated classic gingerbread candy look
      ctx.fillStyle = '#3ddc84'; // Android Green
      ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
      ctx.fillStyle = '#0f140f';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dessert.emoji ? 'A' : 'A', x + half, y + half);
    } else {
      // Draw a subtle soft colorful back-glow
      ctx.shadowBlur = era === 'kitkat' ? 8 : 12;
      ctx.shadowColor = dessert.color;
      
      // Draw food bubble
      ctx.fillStyle = `${dessert.color}22`; // 13% opacity
      ctx.beginPath();
      ctx.arc(x + half, y + half, cellSize / 2 - 1, 0, Math.PI * 2);
      ctx.fill();

      // Border ring
      ctx.strokeStyle = dessert.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x + half, y + half, cellSize / 2 - 1.5, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Emoji / Letter
      ctx.shadowBlur = 0; // Reset shadow for text
      ctx.font = `${cellSize * 0.7}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      try {
        ctx.fillText(dessert.emoji, x + half, y + half + 1);
      } catch (e) {
        // Fallback to first letter of the name if emoji crashes in outdated WebView
        ctx.fillStyle = dessert.color;
        ctx.font = `bold ${cellSize * 0.6}px sans-serif`;
        ctx.fillText(dessert.name[0], x + half, y + half);
      }
    }

    ctx.restore();
  };

  // Helper: Draw snake body and head with eyes
  const drawSnake = (
    ctx: CanvasRenderingContext2D,
    body: Position[],
    cellSize: number,
    dir: Position,
    era: AndroidEra,
    accentColor: string
  ) => {
    if (body.length === 0) return;

    ctx.save();

    body.forEach((segment, index) => {
      const isHead = index === 0;
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;
      const half = cellSize / 2;

      if (era === 'gingerbread') {
        // Pixel blocky snake (pure Android Green)
        ctx.fillStyle = '#3ddc84';
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);

        // Add small black eyes on head
        if (isHead) {
          ctx.fillStyle = '#0f140f';
          const eyeSize = 3;
          if (dir.x !== 0) { // Moving Horizontally
            const eyeX = dir.x > 0 ? x + cellSize - 6 : x + 3;
            ctx.fillRect(eyeX, y + 4, eyeSize, eyeSize);
            ctx.fillRect(eyeX, y + cellSize - 7, eyeSize, eyeSize);
          } else { // Moving Vertically (or static start)
            const eyeY = dir.y > 0 ? y + cellSize - 6 : y + 3;
            ctx.fillRect(x + 4, eyeY, eyeSize, eyeSize);
            ctx.fillRect(x + cellSize - 7, eyeY, eyeSize, eyeSize);
          }
        }
      } else if (era === 'kitkat') {
        // Flat, modern neon blue Holo styling
        ctx.fillStyle = '#33b5e5';
        
        if (isHead) {
          // Rounded front edge for head
          ctx.beginPath();
          drawRoundedRect(ctx, x + 1, y + 1, cellSize - 2, cellSize - 2, 4);
          ctx.fill();

          // Holo style glowing eyes
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#ffffff';
          const eyeRadius = 2.5;
          if (dir.x !== 0) {
            const eyeX = dir.x > 0 ? x + cellSize - 6 : x + 6;
            ctx.beginPath();
            ctx.arc(eyeX, y + 5, eyeRadius, 0, Math.PI * 2);
            ctx.arc(eyeX, y + cellSize - 5, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const eyeY = dir.y > 0 ? y + cellSize - 6 : y + 6;
            ctx.beginPath();
            ctx.arc(x + 5, eyeY, eyeRadius, 0, Math.PI * 2);
            ctx.arc(x + cellSize - 5, eyeY, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Standard square segments
          ctx.fillRect(x + 1.5, y + 1.5, cellSize - 3, cellSize - 3);
        }
      } else if (era === 'oreo') {
        // Teal / Indigo Android Oreo vibe
        ctx.fillStyle = index % 2 === 0 ? '#00abc0' : '#00838f';
        
        if (isHead) {
          ctx.beginPath();
          drawRoundedRect(ctx, x + 1, y + 1, cellSize - 2, cellSize - 2, 6);
          ctx.fill();

          // Minimal white/black eyes
          ctx.fillStyle = '#ffffff';
          const r = 3;
          if (dir.x !== 0) {
            const eyeX = dir.x > 0 ? x + cellSize - 6 : x + 6;
            ctx.beginPath(); ctx.arc(eyeX, y + 5, r, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(eyeX, y + cellSize - 5, r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(eyeX + (dir.x > 0 ? 1 : -1), y + 5, 1.2, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(eyeX + (dir.x > 0 ? 1 : -1), y + cellSize - 5, 1.2, 0, Math.PI * 2); ctx.fill();
          } else {
            const eyeY = dir.y > 0 ? y + cellSize - 6 : y + 6;
            ctx.beginPath(); ctx.arc(x + 5, eyeY, r, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x + cellSize - 5, eyeY, r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(x + 5, eyeY + (dir.y > 0 ? 1 : -1), 1.2, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x + cellSize - 5, eyeY + (dir.y > 0 ? 1 : -1), 1.2, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          // Slightly rounded body segments
          ctx.beginPath();
          drawRoundedRect(ctx, x + 1.5, y + 1.5, cellSize - 3, cellSize - 3, 4);
          ctx.fill();
        }
      } else {
        // Material You: Liquid fluid look, soft color gradients using the current unlocked dessert color!
        // Body color interpolates or alternates beautifully
        ctx.fillStyle = index === 0 
          ? '#a4c639' // Android green head
          : index % 2 === 0 ? accentColor : `${accentColor}bb`; // Body alternates with dessert color
        
        if (isHead) {
          // Draw standard circular Android head
          ctx.beginPath();
          ctx.arc(x + half, y + half, cellSize / 2 - 0.5, 0, Math.PI * 2);
          ctx.fill();

          // Draw iconic Android antennae!
          ctx.strokeStyle = '#a4c639';
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          if (dir.x > 0) { // Moving Right - antennae on right side pointing forward-outwards
            ctx.beginPath(); ctx.moveTo(x + half + 2, y + 5); ctx.lineTo(x + cellSize, y + 1); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + half + 2, y + cellSize - 5); ctx.lineTo(x + cellSize, y + cellSize - 1); ctx.stroke();
          } else if (dir.x < 0) { // Moving Left
            ctx.beginPath(); ctx.moveTo(x + half - 2, y + 5); ctx.lineTo(x, y + 1); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + half - 2, y + cellSize - 5); ctx.lineTo(x, y + cellSize - 1); ctx.stroke();
          } else if (dir.y > 0) { // Moving Down
            ctx.beginPath(); ctx.moveTo(x + 5, y + half + 2); ctx.lineTo(x + 1, y + cellSize); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + cellSize - 5, y + half + 2); ctx.lineTo(x + cellSize - 1, y + cellSize); ctx.stroke();
          } else { // Moving Up (or starting)
            ctx.beginPath(); ctx.moveTo(x + 5, y + half - 2); ctx.lineTo(x + 1, y); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + cellSize - 5, y + half - 2); ctx.lineTo(x + cellSize - 1, y); ctx.stroke();
          }

          // Big friendly white circles with black pupil eyes
          ctx.fillStyle = '#ffffff';
          const r = 3.5;
          if (dir.x !== 0) {
            const eyeX = dir.x > 0 ? x + cellSize - 7 : x + 7;
            ctx.beginPath(); ctx.arc(eyeX, y + 6, r, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(eyeX, y + cellSize - 6, r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#000000';
            ctx.beginPath(); ctx.arc(eyeX + (dir.x > 0 ? 1 : -1), y + 6, 1.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(eyeX + (dir.x > 0 ? 1 : -1), y + cellSize - 6, 1.5, 0, Math.PI * 2); ctx.fill();
          } else {
            const eyeY = dir.y > 0 ? y + cellSize - 7 : y + 7;
            ctx.beginPath(); ctx.arc(x + 6, eyeY, r, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x + cellSize - 6, eyeY, r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#000000';
            ctx.beginPath(); ctx.arc(x + 6, eyeY + (dir.y > 0 ? 1 : -1), 1.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x + cellSize - 6, eyeY + (dir.y > 0 ? 1 : -1), 1.5, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          // Circular body segments with continuous overlap
          ctx.beginPath();
          const segmentRadius = (cellSize / 2) - 1.5;
          ctx.arc(x + half, y + half, segmentRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    ctx.restore();
  };

  // Helper utility to draw rounded rects
  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  return (
    <div id="game-board-container" className="relative w-full max-w-[340px] aspect-square mx-auto rounded-2xl overflow-hidden shadow-xl border border-neutral-800">
      <canvas
        id="game-canvas"
        ref={canvasRef}
        width={400}
        height={400}
        className="w-full h-full block"
      />

      {/* Overlays (Start Screen, Game Over, Paused) */}
      {!hasStarted && (
        <div className="absolute inset-0 bg-neutral-950/85 flex flex-col items-center justify-center text-center p-6 animate-fade-in">
          <div className="text-emerald-400 text-5xl mb-3 animate-pulse">🤖</div>
          <h3 className="text-white font-sans text-xl font-bold tracking-tight mb-2">Android Snake Quest</h3>
          <p className="text-neutral-400 text-xs max-w-xs mb-6 leading-relaxed">
            Grow your Android snake, eat sweet desserts, and upgrade through Android history from API 3 to API 35!
          </p>
          <button
            id="start-game-btn"
            onClick={onStart}
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-neutral-950 text-sm font-bold rounded-full shadow-md transition-all uppercase tracking-wider"
          >
            Start Quest
          </button>
        </div>
      )}

      {isGameOver && (
        <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center text-center p-6 animate-fade-in">
          <div className="text-red-400 text-4xl mb-3">💥</div>
          <h3 className="text-white font-sans text-xl font-bold mb-1">System Crash!</h3>
          <p className="text-neutral-300 text-xs mb-1">Android {currentDessert.version} ({currentDessert.name}) failed.</p>
          <p className="text-emerald-400 text-xs font-mono font-bold mb-6">Score: {snake.length - 3} Upgrades</p>
          <button
            id="restart-game-btn"
            onClick={onRestart}
            className="px-5 py-2 bg-white hover:bg-neutral-100 active:scale-95 text-neutral-950 text-xs font-bold rounded-full shadow-md transition-all uppercase tracking-wider"
          >
            Reboot System
          </button>
        </div>
      )}

      {hasStarted && !isGameOver && isPaused && (
        <div className="absolute inset-0 bg-neutral-950/75 flex flex-col items-center justify-center text-center p-6">
          <div className="text-neutral-400 text-3xl mb-2">⏸️</div>
          <h3 className="text-white font-sans text-lg font-bold mb-4">Quest Paused</h3>
          <p className="text-neutral-400 text-xs max-w-xs mb-4">Click below or press Spacebar to resume your upgrade path.</p>
          <button
            id="resume-game-btn"
            onClick={onStart} // Starts the loop back up
            className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-neutral-950 text-xs font-bold rounded-full shadow-md transition-all uppercase tracking-wider"
          >
            Resume Loop
          </button>
        </div>
      )}
    </div>
  );
}
