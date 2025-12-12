import React, { useState, useCallback, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Maximize, Minimize, Camera, Palette, Box } from 'lucide-react';

import ParticleSystem from './components/ParticleSystem';
import HandTracker from './components/HandTracker';
import AIChatPanel from './components/AIChatPanel';
import { ShapeType, ParticleState, HandInteraction } from './types';

const App: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [particleConfig, setParticleConfig] = useState<ParticleState>({
    shape: ShapeType.HEART,
    color: '#ff0066',
    count: 5000
  });
  
  const [handInteraction, setHandInteraction] = useState<HandInteraction>({
    active: false,
    scale: 1,
    spread: 0
  });

  // Fullscreen toggle logic
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  // Keyboard controls for convenience
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
        if (e.key === 'f') toggleFullscreen();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleInteractionUpdate = useCallback((interaction: HandInteraction) => {
    setHandInteraction(interaction);
  }, []);

  // UI Handlers
  const handleShapeChange = (shape: ShapeType) => {
    // Set default colors for specific shapes as requested
    let color = particleConfig.color;
    if (shape === ShapeType.HEART) color = '#ff0066';
    if (shape === ShapeType.FIREWORKS) color = '#ffaa00';
    if (shape === ShapeType.BUDDHA) color = '#00ffaa';
    
    setParticleConfig(prev => ({ ...prev, shape, color }));
  };

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 30], fov: 60 }}>
          <color attach="background" args={['#050505']} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          
          <ParticleSystem 
            config={particleConfig} 
            interaction={handInteraction}
          />
          
          <OrbitControls 
            enableZoom={true} 
            enablePan={false} 
            autoRotate={!handInteraction.active} 
            autoRotateSpeed={0.5}
            enableDamping
          />
        </Canvas>
      </div>

      {/* Hand Tracker (Hidden/Overlay) */}
      <HandTracker onInteractionUpdate={handleInteractionUpdate} />

      {/* Main UI Panel */}
      <aside className={`absolute top-0 left-0 h-full w-80 p-6 z-40 transition-transform duration-300 transform ${isFullscreen ? '-translate-x-full hover:translate-x-0' : 'translate-x-0'}`}>
        <div className="w-full h-full bg-black/40 backdrop-blur-md border-r border-white/10 rounded-r-3xl flex flex-col p-6 shadow-2xl">
          
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2">
              ZenParticles
            </h1>
            <p className="text-xs text-gray-400">
              Interactive AI & Gesture Art
            </p>
          </div>

          {/* Model Selection */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4 text-white/80">
                <Box size={16} />
                <span className="text-sm font-semibold uppercase tracking-wider">Models</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(ShapeType).filter(s => s !== ShapeType.SPHERE).map((shape) => (
                <button
                  key={shape}
                  onClick={() => handleShapeChange(shape)}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border ${
                    particleConfig.shape === shape
                      ? 'bg-white/10 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]'
                      : 'bg-transparent border-white/10 text-gray-400 hover:bg-white/5 hover:border-white/30'
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </div>

          {/* Color & Density */}
          <div className="mb-8 space-y-6">
             <div>
                <div className="flex items-center gap-2 mb-3 text-white/80">
                    <Palette size={16} />
                    <span className="text-sm font-semibold uppercase tracking-wider">Appearance</span>
                </div>
                
                {/* Custom Color Picker Style */}
                <div className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/10">
                    <input 
                        type="color" 
                        value={particleConfig.color}
                        onChange={(e) => setParticleConfig({...particleConfig, color: e.target.value})}
                        className="w-8 h-8 rounded-full border-none cursor-pointer bg-transparent" 
                    />
                    <div className="flex flex-col">
                        <span className="text-xs text-gray-400">Base Color</span>
                        <span className="text-xs font-mono text-white">{particleConfig.color}</span>
                    </div>
                </div>
             </div>

             <div>
                <div className="flex justify-between mb-2">
                    <span className="text-xs text-gray-400">Particle Count</span>
                    <span className="text-xs text-blue-400">{particleConfig.count}</span>
                </div>
                <input 
                    type="range" 
                    min="1000" 
                    max="15000" 
                    step="1000"
                    value={particleConfig.count}
                    onChange={(e) => setParticleConfig({...particleConfig, count: parseInt(e.target.value)})}
                    className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full"
                />
             </div>
          </div>

          {/* Status Indicator */}
          <div className="mt-auto">
             <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                <div className={`w-2 h-2 rounded-full ${handInteraction.active ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                <div className="flex flex-col">
                    <span className="text-xs font-medium text-white">
                        {handInteraction.active ? 'Hands Detected' : 'No Hands Detected'}
                    </span>
                    <span className="text-[10px] text-gray-500">
                        {handInteraction.active ? 'Gestures Active' : 'Waiting for camera...'}
                    </span>
                </div>
             </div>
          </div>

        </div>
      </aside>

      {/* Top Right Controls */}
      <div className="absolute top-6 right-6 z-40 flex gap-4">
        <button 
          onClick={toggleFullscreen}
          className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full text-white transition-all"
        >
          {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
      </div>

      {/* AI Chat */}
      <AIChatPanel />

    </div>
  );
};

export default App;