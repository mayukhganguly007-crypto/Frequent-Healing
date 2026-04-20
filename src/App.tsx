/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, Volume2, Info, Moon, Sun, Wind, Music, Sparkles } from 'lucide-react';
import { audioManager, PRESETS, FrequencyPreset } from './lib/audioManager';
import { Visualizer } from './components/Visualizer';

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePreset, setActivePreset] = useState<FrequencyPreset>(PRESETS[0]);
  const [volume, setVolume] = useState(0.5);
  const [showInfo, setShowInfo] = useState(false);
  const [isSoundBath, setIsSoundBath] = useState(false);

  useEffect(() => {
    if (isPlaying) {
      audioManager.start(activePreset.frequency, volume);
    } else {
      audioManager.stop();
    }
  }, [isPlaying, activePreset.id]);

  useEffect(() => {
    audioManager.setVolume(volume);
  }, [volume]);

  // Sound Bath Logic: Slight frequency modulation
  useEffect(() => {
    let interval: number;
    if (isSoundBath && isPlaying) {
      interval = window.setInterval(() => {
        const drift = (Math.random() - 0.5) * 5;
        audioManager.setFrequency(activePreset.frequency + drift);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isSoundBath, isPlaying, activePreset.frequency]);

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handlePresetSelect = (preset: FrequencyPreset) => {
    setActivePreset(preset);
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-between p-6 md:p-12">
      <div className="atmosphere" />
      
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center z-10">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <h1 className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-white">
            Frequent Healing
          </h1>
          <p className="text-sm font-sans text-white/40 uppercase letter-spacing-wide">
            Resonance Therapy
          </p>
        </motion.div>

        <div className="flex gap-4">
          <button 
            onClick={() => setShowInfo(!showInfo)}
            className="p-3 glass hover:bg-white/10 transition-colors"
          >
            <Info size={20} className="text-white/60" />
          </button>
        </div>
      </header>

      {/* Main Experience */}
      <main className="flex-1 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-10 py-12">
        <div className="flex flex-col items-center justify-center space-y-8">
          <div className="relative group">
            <Visualizer isPlaying={isPlaying} />
            
            <AnimatePresence>
              {activePreset.mantra && isPlaying && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <span className="text-8xl md:text-9xl mantra-text text-white/20 select-none">
                    {activePreset.mantra}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute inset-0 flex items-center justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleTogglePlay}
                className="w-20 h-20 rounded-full glass flex items-center justify-center text-white shadow-xl hover:bg-white/10 transition-colors backdrop-blur-2xl"
              >
                {isPlaying ? <Square fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} className="ml-1" />}
              </motion.button>
            </div>
          </div>

          <div className="flex flex-col items-center space-y-2 text-center">
            <h2 className="text-2xl font-serif italic text-white/90">
              {activePreset.name}
            </h2>
            <p className="text-white/50 max-w-xs text-sm">
              {activePreset.description}
            </p>
          </div>

          <div className="w-full max-w-xs flex items-center gap-4 px-6 py-4 glass">
            <Volume2 size={18} className="text-white/40" />
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="flex-1 accent-white/50 h-1 rounded-full appearance-none bg-white/10 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-col space-y-8">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setIsSoundBath(!isSoundBath)}
              className={`p-6 glass flex flex-col items-start gap-3 transition-all ${isSoundBath ? 'ring-2 ring-white/20 bg-white/5' : 'hover:bg-white/5'}`}
            >
              <Wind className={isSoundBath ? 'text-blue-400' : 'text-white/40'} />
              <div className="text-left">
                <p className="font-semibold text-sm">Sound Bath</p>
                <p className="text-xs text-white/40">Dynamic drift</p>
              </div>
            </button>
            <button 
              className="p-6 glass flex flex-col items-start gap-3 hover:bg-white/5 transition-all opacity-50 cursor-not-allowed"
            >
              <Sparkles className="text-white/40" />
              <div className="text-left">
                <p className="font-semibold text-sm">Guided Mode</p>
                <p className="text-xs text-white/40">Coming soon</p>
              </div>
            </button>
          </div>

          {/* Custom Frequency Selector */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-white/30 font-semibold px-2">
              Manual Resonance
            </h3>
            <div className="p-6 glass space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-white/70">Custom Frequency</span>
                <span className="text-sm font-mono text-emerald-400">{activePreset.frequency.toFixed(1)} Hz</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="1000" 
                step="0.1" 
                value={activePreset.frequency}
                onChange={(e) => {
                  const freq = parseFloat(e.target.value);
                  setActivePreset({
                    id: 'custom',
                    name: 'Custom Frequency',
                    description: 'Your personal resonance',
                    frequency: freq,
                    type: 'custom'
                  });
                }}
                className="w-full accent-emerald-500/50 h-1 rounded-full appearance-none bg-white/10 cursor-pointer"
              />
            </div>
          </div>

          {/* Presets Grid */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-white/30 font-semibold px-2">
              Healing Frequencies
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handlePresetSelect(preset)}
                  className={`p-4 rounded-2xl border transition-all text-left group ${
                    activePreset.id === preset.id 
                      ? 'bg-white/10 border-white/20' 
                      : 'bg-transparent border-white/5 hover:border-white/10 hover:bg-white/[0.02]'
                  }`}
                >
                  <p className={`text-sm font-medium ${activePreset.id === preset.id ? 'text-white' : 'text-white/60'}`}>
                    {preset.name}
                  </p>
                  <p className="text-[10px] text-white/30 truncate mt-1 group-hover:text-white/40">
                    {preset.frequency} Hz
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer / Daily Insight */}
      <footer className="w-full max-w-6xl z-10 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3 text-white/30 text-sm">
          <Moon size={16} />
          <span>Restorative Daily Bath active</span>
        </div>
        <div className="text-xs text-white/20 font-sans tracking-wide">
          &copy; 2026 FREQUENT HEALING &bull; VIBRATIONAL WELLNESS
        </div>
      </footer>

      {/* Info Modal Overlay */}
      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-md"
            onClick={() => setShowInfo(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md glass p-10 space-y-6"
            >
              <h2 className="text-3xl font-serif">About Frequencies</h2>
              <div className="space-y-4 text-white/60 leading-relaxed text-sm">
                <p>
                  Sound therapy uses specific frequencies to bring the body and mind into a state of resonance.
                </p>
                <div>
                  <h4 className="text-white font-semibold mb-1">Solfeggio Frequencies</h4>
                  <p>A set of ancient musical scales once used in Gregorian and Sanskrit chants to balance energy and spirit.</p>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">The Ohm (136.1 Hz)</h4>
                  <p>Often referred to as the frequency of the Earth's year, it is connected to the heart chakra and represents universal serenity.</p>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Sound Bath</h4>
                  <p>Activates a gentle drift in the oscillator, mimicking the natural harmonic variations of a singing bowl or gong.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowInfo(false)}
                className="w-full py-4 bg-white/10 hover:bg-white/20 transition-colors rounded-xl font-medium"
              >
                Continue Presence
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
