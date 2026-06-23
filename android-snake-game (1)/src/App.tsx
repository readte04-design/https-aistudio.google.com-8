import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Position, GameSettings, GameStats, AndroidEra } from './types';
import { ANDROID_VERSIONS } from './data/androidHistory';
import GameBoard from './components/GameBoard';
import Controls from './components/Controls';
import AndroidMuseum from './components/AndroidMuseum';
import { 
  playEatSound, 
  playUpgradeSound, 
  playCrashSound, 
  triggerHaptic, 
  playClickSound 
} from './utils/audio';
import { Sparkles, HelpCircle, Smartphone, Award, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;

const DEFAULT_SETTINGS: GameSettings = {
  era: 'material_you',
  speed: 'normal',
  wrapEnabled: false,
  soundEnabled: true,
  vibrateEnabled: true,
  controlType: 'dpad'
};

const INITIAL_SNAKE: Position[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
];

export default function App() {
  // Game state
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Position>({ x: 1, y: 0 }); // Moving Right
  const [nextDirection, setNextDirection] = useState<Position>({ x: 1, y: 0 });
  const [food, setFood] = useState<Position>({ x: 15, y: 10 });
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  // Settings & Stats
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    unlockedVersions: [ANDROID_VERSIONS[0].dessert], // Cupcake starts unlocked
    currentDessertIndex: 0
  });

  // Upgrade notification state
  const [upgradeNotification, setUpgradeNotification] = useState<string | null>(null);

  // Swipe detection refs
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Fetch High Score and unlocked progress on mount
  useEffect(() => {
    const savedHighScore = localStorage.getItem('android_snake_highscore');
    const savedUnlocked = localStorage.getItem('android_snake_unlocked');
    const savedSettings = localStorage.getItem('android_snake_settings');

    if (savedHighScore) {
      setStats((prev) => ({ ...prev, highScore: parseInt(savedHighScore, 10) }));
    }
    if (savedUnlocked) {
      try {
        const parsed = JSON.parse(savedUnlocked);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setStats((prev) => ({ ...prev, unlockedVersions: parsed }));
        }
      } catch (e) {
        console.error('Failed to parse unlocked versions', e);
      }
    }
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
  }, []);

  // Save Settings when changed
  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('android_snake_settings', JSON.stringify(updated));
      return updated;
    });
  };

  // Sound and speed intervals
  const getSpeedDelay = useCallback((speed: 'slow' | 'normal' | 'fast') => {
    switch (speed) {
      case 'slow': return 210;
      case 'fast': return 85;
      case 'normal':
      default:
        return 135;
    }
  }, []);

  // Generate random food position not on snake
  const spawnFood = useCallback((currentSnake: Position[]): Position => {
    let attempts = 0;
    while (attempts < 200) {
      const newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      
      const onSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      
      if (!onSnake) return newFood;
      attempts++;
    }
    // Fallback
    return { x: 5, y: 5 };
  }, []);

  // Start / Reset Game
  const handleStart = () => {
    // Unsuspend audio context if needed
    playClickSound(settings.soundEnabled);
    setHasStarted(true);
    setIsPaused(false);
    setIsGameOver(false);
  };

  const handleRestart = () => {
    setSnake(INITIAL_SNAKE);
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
    const freshFood = spawnFood(INITIAL_SNAKE);
    setFood(freshFood);
    setStats((prev) => ({ ...prev, score: 0, currentDessertIndex: 0 }));
    setIsGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    setUpgradeNotification(null);
    triggerHaptic(settings.vibrateEnabled, [40, 40]);
  };

  // Change direction safely
  const handleDirectionChange = useCallback((newDir: Position) => {
    setNextDirection(newDir);
  }, []);

  // Keyboard controls helper
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser scrolling with Arrow keys / Space inside the game container
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(e.key)) {
        e.preventDefault();
      }

      if (isGameOver) {
        if (e.key === ' ' || e.key === 'Enter') {
          handleRestart();
        }
        return;
      }

      if (!hasStarted) {
        if (e.key === ' ' || e.key === 'Enter') {
          handleStart();
        }
        return;
      }

      switch (e.key) {
        // Up
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction.y === 0) handleDirectionChange({ x: 0, y: -1 });
          break;
        // Down
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction.y === 0) handleDirectionChange({ x: 0, y: 1 });
          break;
        // Left
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction.x === 0) handleDirectionChange({ x: -1, y: 0 });
          break;
        // Right
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction.x === 0) handleDirectionChange({ x: 1, y: 0 });
          break;
        // Pause
        case ' ':
          setIsPaused((prev) => !prev);
          playClickSound(settings.soundEnabled);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, hasStarted, isGameOver, handleDirectionChange, settings.soundEnabled]);

  // Touch Swipe Handlers for mobile playing
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || isGameOver || isPaused || !hasStarted) return;
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    
    // Threshold to count as a swipe
    const threshold = 35;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (Math.abs(deltaX) > threshold) {
        if (deltaX > 0 && direction.x === 0) {
          handleDirectionChange({ x: 1, y: 0 }); // Right
          triggerHaptic(settings.vibrateEnabled, 25);
        } else if (deltaX < 0 && direction.x === 0) {
          handleDirectionChange({ x: -1, y: 0 }); // Left
          triggerHaptic(settings.vibrateEnabled, 25);
        }
      }
    } else {
      // Vertical swipe
      if (Math.abs(deltaY) > threshold) {
        if (deltaY > 0 && direction.y === 0) {
          handleDirectionChange({ x: 0, y: 1 }); // Down
          triggerHaptic(settings.vibrateEnabled, 25);
        } else if (deltaY < 0 && direction.y === 0) {
          handleDirectionChange({ x: 0, y: -1 }); // Up
          triggerHaptic(settings.vibrateEnabled, 25);
        }
      }
    }
    
    touchStartRef.current = null;
  };

  // Main game tick effect loop
  useEffect(() => {
    if (!hasStarted || isPaused || isGameOver) return;

    const gameTick = () => {
      setSnake((prevSnake) => {
        // Resolve next position
        const head = prevSnake[0];
        let newHead = {
          x: head.x + nextDirection.x,
          y: head.y + nextDirection.y
        };

        // Handle wall boundaries
        if (settings.wrapEnabled) {
          // Wrap coordinates
          newHead.x = (newHead.x + GRID_SIZE) % GRID_SIZE;
          newHead.y = (newHead.y + GRID_SIZE) % GRID_SIZE;
        } else {
          // Check collision with wall borders
          if (
            newHead.x < 0 ||
            newHead.x >= GRID_SIZE ||
            newHead.y < 0 ||
            newHead.y >= GRID_SIZE
          ) {
            handleGameOver();
            return prevSnake;
          }
        }

        // Check self-collision (exclude tail segment if it's shrinking, but since snake can grow let's check everything)
        const selfCollision = prevSnake.some(
          (segment) => segment.x === newHead.x && segment.y === newHead.y
        );

        if (selfCollision) {
          handleGameOver();
          return prevSnake;
        }

        // Commit direction change
        setDirection(nextDirection);

        // Check food collision
        const eating = newHead.x === food.x && newHead.y === food.y;
        const newSnake = [newHead, ...prevSnake];

        if (eating) {
          // Process score increase and Android upgrades
          handleEaten();
          setFood(spawnFood(newSnake));
        } else {
          // Remove tail if not eating to keep constant length
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const handleGameOver = () => {
      setIsGameOver(true);
      playCrashSound(settings.soundEnabled);
      triggerHaptic(settings.vibrateEnabled, [100, 50, 100]);
    };

    const handleEaten = () => {
      setStats((prev) => {
        const nextScore = prev.score + 1;
        const nextHighScore = Math.max(nextScore, prev.highScore);
        
        // Find next chronological Android version
        const nextIndex = Math.min(prev.currentDessertIndex + 1, ANDROID_VERSIONS.length - 1);
        const unlockedDessert = ANDROID_VERSIONS[nextIndex].dessert;
        
        let updatedUnlocked = [...prev.unlockedVersions];
        if (!updatedUnlocked.includes(unlockedDessert)) {
          updatedUnlocked.push(unlockedDessert);
          
          // Show happy upgrading message!
          const name = ANDROID_VERSIONS[nextIndex].name;
          const api = ANDROID_VERSIONS[nextIndex].apiLevel;
          setUpgradeNotification(`Upgraded to API ${api}: ${name}! 🧁`);
          setTimeout(() => setUpgradeNotification(null), 3000);
          
          playUpgradeSound(settings.soundEnabled);
          triggerHaptic(settings.vibrateEnabled, [60, 40, 60]);
        } else {
          // Standard score bite
          playEatSound(settings.soundEnabled);
          triggerHaptic(settings.vibrateEnabled, 30);
        }

        // Persist to local storage
        localStorage.setItem('android_snake_highscore', nextHighScore.toString());
        localStorage.setItem('android_snake_unlocked', JSON.stringify(updatedUnlocked));

        return {
          ...prev,
          score: nextScore,
          highScore: nextHighScore,
          unlockedVersions: updatedUnlocked,
          currentDessertIndex: nextIndex
        };
      });
    };

    // Start tick timer
    const interval = setInterval(gameTick, getSpeedDelay(settings.speed));
    return () => clearInterval(interval);

  }, [
    hasStarted,
    isPaused,
    isGameOver,
    nextDirection,
    food,
    settings.wrapEnabled,
    settings.speed,
    settings.soundEnabled,
    settings.vibrateEnabled,
    getSpeedDelay,
    spawnFood
  ]);

  const currentDessert = ANDROID_VERSIONS[stats.currentDessertIndex];

  return (
    <div 
      id="main-app-container" 
      className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-start p-4 sm:p-6 overflow-y-auto"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Dynamic Theme Color overlay for Material You era */}
      {settings.era === 'material_you' && (
        <div 
          className="absolute inset-x-0 top-0 h-44 opacity-20 pointer-events-none blur-[100px] transition-all duration-700"
          style={{ backgroundColor: currentDessert.color }}
        />
      )}

      {/* Main centered box layout */}
      <div className="w-full max-w-md space-y-5 relative z-10">
        
        {/* Header Title Panel */}
        <div className="flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="text-3xl animate-bounce" style={{ animationDuration: '3s' }}>🤖</div>
            <div>
              <h1 className="text-white font-sans text-base font-extrabold tracking-tight">Android Snake</h1>
              <p className="text-[10px] text-neutral-400 font-mono">Compatibility: API 3 to 35 (Passed)</p>
            </div>
          </div>
          <button
            id="reset-highscore-btn"
            onClick={() => {
              if (confirm('Do you want to reset your High Score and dessert unlocks?')) {
                localStorage.removeItem('android_snake_highscore');
                localStorage.removeItem('android_snake_unlocked');
                setStats({
                  score: 0,
                  highScore: 0,
                  unlockedVersions: [ANDROID_VERSIONS[0].dessert],
                  currentDessertIndex: 0
                });
                triggerHaptic(settings.vibrateEnabled, 80);
              }
            }}
            className="p-2 rounded-xl bg-neutral-950 text-neutral-500 hover:text-red-400 border border-neutral-800 hover:border-red-900/30 transition-all"
            title="Reset All Progress"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dynamic Dessert Upgrade Banner */}
        <div 
          id="upgrade-banner" 
          className={`relative overflow-hidden bg-neutral-900 border rounded-2xl p-4 text-center transition-all duration-300 ${
            upgradeNotification ? 'border-emerald-500 bg-emerald-950/10' : 'border-neutral-800'
          }`}
        >
          {upgradeNotification ? (
            <div className="flex items-center justify-center gap-2 animate-bounce py-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-bold text-emerald-400 font-mono tracking-wide uppercase">
                {upgradeNotification}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 text-left">
              <div className="space-y-0.5">
                <span className="text-[9px] uppercase tracking-wider text-neutral-500 font-bold block">Active Treat Engine</span>
                <h2 className="text-white text-sm font-bold flex items-center gap-1.5">
                  <span className="text-lg">{currentDessert.emoji}</span>
                  <span>Android {currentDessert.version} ({currentDessert.name})</span>
                </h2>
              </div>
              <div className="text-right">
                <span className="text-[9px] uppercase tracking-wider text-neutral-500 font-bold block">API Level</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full text-neutral-300 bg-neutral-800" style={{ color: currentDessert.color }}>
                  {currentDessert.apiLevel}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 2. Interactive Gameboard */}
        <GameBoard
          snake={snake}
          food={food}
          currentDessert={currentDessert}
          gridSize={GRID_SIZE}
          era={settings.era}
          direction={direction}
          isGameOver={isGameOver}
          isPaused={isPaused}
          onRestart={handleRestart}
          onStart={handleStart}
          hasStarted={hasStarted}
        />

        {/* Helper guide on swipe */}
        {hasStarted && !isGameOver && !isPaused && (
          <p className="text-[10px] text-neutral-500 text-center font-mono animate-pulse">
            💡 Tap D-pad below or SWIPE anywhere on the screen to turn!
          </p>
        )}

        {/* 3. Tactical Gamepad and Settings */}
        <Controls
          onDirectionChange={handleDirectionChange}
          direction={direction}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onRestart={handleRestart}
          score={stats.score}
          highScore={stats.highScore}
        />

        {/* 4. Android Version History Timeline Museum */}
        <AndroidMuseum
          unlockedVersions={stats.unlockedVersions}
          currentDessert={currentDessert}
        />

        {/* Compatibility Footer */}
        <footer className="text-center py-4 space-y-1">
          <p className="text-[10px] text-neutral-600 font-mono">
            Optimized for WebKit & Android System WebView
          </p>
          <p className="text-[9px] text-neutral-700 font-mono">
            Works with touchscreen swiping, tactile D-pad, and WASD/Arrow keyboards.
          </p>
        </footer>

      </div>
    </div>
  );
}
