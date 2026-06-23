import React from 'react';
import { Position, AndroidEra, GameSettings } from '../types';
import { Volume2, VolumeX, Smartphone, RefreshCw, HelpCircle, Eye, EyeOff } from 'lucide-react';
import { triggerHaptic, playClickSound } from '../utils/audio';

interface ControlsProps {
  onDirectionChange: (newDir: Position) => void;
  direction: Position;
  settings: GameSettings;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  onRestart: () => void;
  score: number;
  highScore: number;
}

export default function Controls({
  onDirectionChange,
  direction,
  settings,
  onUpdateSettings,
  onRestart,
  score,
  highScore
}: ControlsProps) {

  const handlePress = (newDir: Position, name: string) => {
    // Prevent reverse motion instantly
    if (direction.x + newDir.x === 0 && direction.y + newDir.y === 0) return;
    
    // Play touch feed-back
    playClickSound(settings.soundEnabled);
    triggerHaptic(settings.vibrateEnabled, 35);
    
    onDirectionChange(newDir);
  };

  const toggleSound = () => {
    onUpdateSettings({ soundEnabled: !settings.soundEnabled });
    playClickSound(!settings.soundEnabled);
    triggerHaptic(settings.vibrateEnabled, 25);
  };

  const toggleVibration = () => {
    onUpdateSettings({ vibrateEnabled: !settings.vibrateEnabled });
    playClickSound(settings.soundEnabled);
    triggerHaptic(!settings.vibrateEnabled, 50);
  };

  const toggleWrap = () => {
    onUpdateSettings({ wrapEnabled: !settings.wrapEnabled });
    playClickSound(settings.soundEnabled);
    triggerHaptic(settings.vibrateEnabled, 25);
  };

  const handleEraChange = (era: AndroidEra) => {
    onUpdateSettings({ era });
    playClickSound(settings.soundEnabled);
    triggerHaptic(settings.vibrateEnabled, 30);
  };

  const handleSpeedChange = (speed: 'slow' | 'normal' | 'fast') => {
    onUpdateSettings({ speed });
    playClickSound(settings.soundEnabled);
    triggerHaptic(settings.vibrateEnabled, 30);
  };

  // Helper styles based on Android Era
  const getButtonClass = (btnDir: Position, active: boolean) => {
    const base = "w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-md active:scale-90 select-none touch-none ";
    
    if (settings.era === 'gingerbread') {
      return base + (active 
        ? "bg-emerald-500 text-neutral-950 font-bold border-2 border-emerald-400" 
        : "bg-neutral-900 text-emerald-400 border-2 border-emerald-900 hover:border-emerald-700");
    } else if (settings.era === 'kitkat') {
      return base + (active 
        ? "bg-[#33b5e5] text-white border border-cyan-300 shadow-cyan-500/20 shadow-lg" 
        : "bg-neutral-800 text-[#33b5e5] border border-neutral-700 hover:border-[#33b5e5]/40");
    } else if (settings.era === 'oreo') {
      return base + (active 
        ? "bg-teal-600 text-white rounded-full" 
        : "bg-neutral-800 text-teal-400 rounded-full hover:bg-neutral-700");
    } else {
      // Material You (Smooth dynamic pastel colors)
      return base + (active 
        ? "bg-emerald-300 text-emerald-950 rounded-3xl font-semibold scale-105" 
        : "bg-neutral-800 text-neutral-300 rounded-3xl hover:bg-neutral-700");
    }
  };

  return (
    <div id="controls-section" className="w-full space-y-5">
      {/* 1. Score and Real-time Status Panel */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-3 text-center shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-0.5">Current Build</span>
          <span className="text-xl font-mono font-bold text-emerald-400">{score} Treats</span>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-3 text-center shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-0.5">Stable Record</span>
          <span className="text-xl font-mono font-bold text-amber-400">{highScore} Treats</span>
        </div>
      </div>

      {/* 2. Compact settings toggles */}
      <div className="bg-neutral-950/40 border border-neutral-800/80 rounded-2xl p-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          {/* Sound toggle */}
          <button
            id="toggle-sound-btn"
            onClick={toggleSound}
            className={`p-2.5 rounded-xl transition-all ${
              settings.soundEnabled 
                ? 'bg-neutral-800 text-emerald-400' 
                : 'bg-neutral-900 text-neutral-500'
            }`}
            title="Toggle Sound"
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Haptic toggle */}
          <button
            id="toggle-haptic-btn"
            onClick={toggleVibration}
            className={`p-2.5 rounded-xl transition-all ${
              settings.vibrateEnabled 
                ? 'bg-neutral-800 text-emerald-400' 
                : 'bg-neutral-900 text-neutral-500'
            }`}
            title="Toggle Haptic Vibration"
          >
            <Smartphone className={`w-4 h-4 ${settings.vibrateEnabled ? 'animate-pulse' : ''}`} />
          </button>

          {/* Wall Wraparound toggle */}
          <button
            id="toggle-wrap-btn"
            onClick={toggleWrap}
            className={`px-3 py-2 text-xs font-mono font-medium rounded-xl transition-all ${
              settings.wrapEnabled 
                ? 'bg-neutral-800 text-emerald-400' 
                : 'bg-neutral-900 text-neutral-500'
            }`}
            title="Border Wrapping Mode"
          >
            Walls: {settings.wrapEnabled ? 'WRAP' : 'SOLID'}
          </button>
        </div>

        {/* Speed Adjustment */}
        <div className="flex items-center bg-neutral-900 p-1 rounded-xl">
          {(['slow', 'normal', 'fast'] as const).map((spd) => (
            <button
              id={`speed-btn-${spd}`}
              key={spd}
              onClick={() => handleSpeedChange(spd)}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-lg transition-all ${
                settings.speed === spd
                  ? 'bg-emerald-500 text-neutral-950'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {spd}
            </button>
          ))}
        </div>
      </div>

      {/* 3. D-Pad Controller Area */}
      <div id="dpad-container" className="flex flex-col items-center justify-center p-3 select-none">
        <div className="relative w-44 h-44 flex items-center justify-center">
          {/* UP Button */}
          <button
            id="dpad-up"
            onMouseDown={(e) => { e.preventDefault(); handlePress({ x: 0, y: -1 }, 'UP'); }}
            onTouchStart={(e) => { e.preventDefault(); handlePress({ x: 0, y: -1 }, 'UP'); }}
            className={`absolute top-0 ${getButtonClass({ x: 0, y: -1 }, direction.x === 0 && direction.y === -1)}`}
          >
            ▲
          </button>

          {/* LEFT Button */}
          <button
            id="dpad-left"
            onMouseDown={(e) => { e.preventDefault(); handlePress({ x: -1, y: 0 }, 'LEFT'); }}
            onTouchStart={(e) => { e.preventDefault(); handlePress({ x: -1, y: 0 }, 'LEFT'); }}
            className={`absolute left-0 ${getButtonClass({ x: -1, y: 0 }, direction.x === -1 && direction.y === 0)}`}
          >
            ◀
          </button>

          {/* CENTER LOGO / RESET */}
          <button
            id="dpad-center"
            onClick={() => {
              playClickSound(settings.soundEnabled);
              triggerHaptic(settings.vibrateEnabled, 60);
              onRestart();
            }}
            className="w-12 h-12 bg-neutral-900 border border-neutral-800 rounded-full flex items-center justify-center text-lg active:scale-95 shadow-inner transition-colors text-emerald-400 hover:text-emerald-300"
            title="Restart Loop"
          >
            🤖
          </button>

          {/* RIGHT Button */}
          <button
            id="dpad-right"
            onMouseDown={(e) => { e.preventDefault(); handlePress({ x: 1, y: 0 }, 'RIGHT'); }}
            onTouchStart={(e) => { e.preventDefault(); handlePress({ x: 1, y: 0 }, 'RIGHT'); }}
            className={`absolute right-0 ${getButtonClass({ x: 1, y: 0 }, direction.x === 1 && direction.y === 0)}`}
          >
            ▶
          </button>

          {/* DOWN Button */}
          <button
            id="dpad-down"
            onMouseDown={(e) => { e.preventDefault(); handlePress({ x: 0, y: 1 }, 'DOWN'); }}
            onTouchStart={(e) => { e.preventDefault(); handlePress({ x: 0, y: 1 }, 'DOWN'); }}
            className={`absolute bottom-0 ${getButtonClass({ x: 0, y: 1 }, direction.x === 0 && direction.y === 1)}`}
          >
            ▼
          </button>
        </div>
      </div>

      {/* 4. Era Switcher Panel */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
        <h4 className="text-xs text-neutral-400 font-bold uppercase tracking-wider mb-3 text-center">
          Visual Interface Era
        </h4>
        <div id="era-switcher-grid" className="grid grid-cols-4 gap-2">
          {(['gingerbread', 'kitkat', 'oreo', 'material_you'] as const).map((era) => {
            const isActive = settings.era === era;
            const labels: Record<AndroidEra, string> = {
              gingerbread: 'Gingerbread (2.3)',
              kitkat: 'KitKat (4.4)',
              oreo: 'Oreo (8.0)',
              material_you: 'Material You (12+)'
            };
            const shortLabels: Record<AndroidEra, string> = {
              gingerbread: 'v2.3 Green',
              kitkat: 'v4.4 Holo',
              oreo: 'v8.0 Oreo',
              material_you: 'v12.0+ You'
            };

            return (
              <button
                id={`era-btn-${era}`}
                key={era}
                onClick={() => handleEraChange(era)}
                className={`py-2 px-1 text-[10px] font-bold rounded-xl border text-center transition-all ${
                  isActive
                    ? 'border-emerald-500 bg-emerald-950/20 text-emerald-400'
                    : 'border-neutral-800 bg-neutral-950/30 text-neutral-400 hover:border-neutral-700 hover:text-white'
                }`}
                title={labels[era]}
              >
                {shortLabels[era]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
