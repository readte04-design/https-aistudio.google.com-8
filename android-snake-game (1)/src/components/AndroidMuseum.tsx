import React, { useState } from 'react';
import { AndroidVersionInfo } from '../types';
import { ANDROID_VERSIONS } from '../data/androidHistory';
import { Award, Lock, HelpCircle, CheckCircle } from 'lucide-react';

interface AndroidMuseumProps {
  unlockedVersions: string[];
  currentDessert: AndroidVersionInfo;
}

export default function AndroidMuseum({ unlockedVersions, currentDessert }: AndroidMuseumProps) {
  const [selectedVersion, setSelectedVersion] = useState<AndroidVersionInfo | null>(ANDROID_VERSIONS[0]);

  return (
    <div id="android-museum-panel" className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award id="museum-award-icon" className="w-5 h-5 text-amber-500" />
          <h3 className="text-white font-sans text-base font-semibold">Android Dessert Archive</h3>
        </div>
        <span className="text-xs font-mono bg-neutral-800 text-neutral-400 px-2.5 py-1 rounded-full">
          Unlocked: {unlockedVersions.length} / {ANDROID_VERSIONS.length}
        </span>
      </div>

      <p className="text-neutral-400 text-xs mb-4 leading-relaxed">
        Eat treats in the game to unlock new Android versions chronologically! Click on any unlocked version below to read its historical specs.
      </p>

      {/* Grid of Version Icons */}
      <div id="museum-grid" className="grid grid-cols-5 sm:grid-cols-10 gap-2 mb-5">
        {ANDROID_VERSIONS.map((v, idx) => {
          const isUnlocked = unlockedVersions.includes(v.dessert);
          const isCurrent = currentDessert.dessert === v.dessert;
          const isSelected = selectedVersion?.dessert === v.dessert;

          return (
            <button
              id={`museum-badge-${v.name.toLowerCase().replace(/\s+/g, '-')}`}
              key={v.dessert}
              onClick={() => setSelectedVersion(v)}
              className={`relative aspect-square rounded-xl flex flex-col items-center justify-center transition-all border ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-950/20 scale-105 shadow-md shadow-emerald-500/10'
                  : isUnlocked
                  ? 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700/80'
                  : 'border-neutral-800 bg-neutral-950/40 opacity-40 hover:opacity-60'
              }`}
              title={`${v.name} (${v.year})`}
            >
              {isUnlocked ? (
                <span className="text-xl">{v.emoji}</span>
              ) : (
                <Lock className="w-4 h-4 text-neutral-500" />
              )}
              
              <span className="text-[9px] font-mono font-medium text-neutral-400 mt-1 block truncate max-w-full px-1">
                API {v.apiLevel}
              </span>

              {isCurrent && (
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-neutral-900 animate-ping" />
              )}
            </button>
          );
        })}
      </div>

      {/* Detail panel of selected version */}
      {selectedVersion && (
        <div id="museum-detail-panel" className="bg-neutral-950/50 border border-neutral-800/80 rounded-xl p-4 transition-all">
          {unlockedVersions.includes(selectedVersion.dessert) ? (
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md shrink-0 self-center sm:self-start"
                style={{ backgroundColor: `${selectedVersion.color}20`, border: `2px solid ${selectedVersion.color}` }}
              >
                {selectedVersion.emoji}
              </div>
              
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h4 className="text-white text-sm font-bold">Android {selectedVersion.version} "{selectedVersion.name}"</h4>
                  <span className="text-[10px] bg-neutral-800 text-neutral-300 font-mono px-2 py-0.5 rounded-full">
                    API {selectedVersion.apiLevel}
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono">Released: {selectedVersion.year}</span>
                </div>
                
                <p className="text-neutral-300 text-xs leading-relaxed">
                  {selectedVersion.description}
                </p>

                <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-mono mt-2 pt-1 border-t border-neutral-900">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Sweet Treat Unlocked!</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 py-4 text-neutral-500 justify-center">
              <Lock className="w-5 h-5" />
              <div className="text-center">
                <p className="text-xs font-bold text-neutral-400">Android API {selectedVersion.apiLevel} - Sweet Treat Locked</p>
                <p className="text-[10px]">Grow your snake past {selectedVersion.name}'s level to unlock this history card.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
