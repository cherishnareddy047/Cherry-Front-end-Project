import React, { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Text, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Word Component
 * Renders a single word in 3D space with interaction
 */
function Word({ word, weight, position, color, onWordClick }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Calculate font size based on weight
  const fontSize = 0.14 + weight * 0.9;

  // Handle word click
  const handleClick = useCallback(() => {
    if (onWordClick) {
      onWordClick(word);
    }
  }, [word, onWordClick]);

  // Handle hover state
  const handlePointerOver = useCallback(() => {
    setHovered(true);
  }, []);

  const handlePointerOut = useCallback(() => {
    setHovered(false);
  }, []);

  return (
    <group
      ref={meshRef}
      position={position}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <Text
        fontSize={fontSize}
        color={hovered ? '#ffffff' : color}
        anchorX="center"
        anchorY="middle"
        maxWidth={15}
      >
        {word}
      </Text>
    </group>
  );
}

/**
 * WordCloud3D Component
 * Main 3D word cloud visualization component
 */
function WordCloud3D({ words = [] }) {
  const [selectedWord, setSelectedWord] = useState(null);
  const canvasRef = useRef(null);

  // Limit words for better performance - only show top 20 words
  const displayWords = useMemo(() => {
    return words.slice(0, 20);
  }, [words]);

  // Calculate 3D positions using Fibonacci sphere algorithm
  const wordPositions = useMemo(() => {
    const positions = [];
    const numWords = displayWords.length;

    if (numWords === 0) {
      return positions;
    }

    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const angleIncrement = Math.PI * 2 * goldenRatio;

    displayWords.forEach((wordData, index) => {
      const t = index / numWords;
      const inclination = Math.acos(1 - 2 * t);
      const azimuth = angleIncrement * index;

      const baseRadius = 4;
      const weightMultiplier = 0.6 + wordData.weight * 1.4;
      const radius = baseRadius * weightMultiplier;

      const x = radius * Math.sin(inclination) * Math.cos(azimuth);
      const y = radius * Math.sin(inclination) * Math.sin(azimuth);
      const z = radius * Math.cos(inclination);

      positions.push([x, y, z]);
    });

    return positions;
  }, [displayWords]);

  // Color palette for words
  const colorPalette = [
    '#ff4757', '#3742fa', '#2ed573', '#ffa502', '#ff6348',
    '#7bed9f', '#5352ed', '#c44569', '#f7b731', '#26de81',
    '#fc5a8d', '#1e90ff', '#32cd32', '#ff8c00', '#da70d6',
    '#20b2aa', '#ff1493', '#4169e1', '#00ced1', '#ff4500',
  ];

  // Handle word selection
  const handleWordClick = useCallback((word) => {
    setSelectedWord(word);
  }, []);

  // Clear selection after 3 seconds
  useEffect(() => {
    if (selectedWord) {
      const timer = setTimeout(() => {
        setSelectedWord(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [selectedWord]);

  return (
    <div
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '500px',
        position: 'relative',
        backgroundColor: '#0a0e27',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 12], fov: 75 }}
        gl={{
          antialias: true,
          pixelRatio: Math.min(window.devicePixelRatio, 1.5),
          powerPreference: 'high-performance',
        }}
      >
        {/* Background color */}
        <color attach="background" args={['#0a0e27']} />

        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />

        {/* Render words */}
        {displayWords.map((wordData, index) => (
          <Word
            key={`word-${index}-${wordData.word}`}
            word={wordData.word}
            weight={wordData.weight}
            position={wordPositions[index]}
            color={colorPalette[index % colorPalette.length]}
            onWordClick={handleWordClick}
          />
        ))}

        {/* OrbitControls for camera interaction */}
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          enableRotate={true}
          autoRotate={false}
          minDistance={5}
          maxDistance={50}
        />
      </Canvas>

      {/* Selected word display */}
      {selectedWord && (
        <div
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            color: '#fff',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '500',
            zIndex: 100,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            animation: 'fadeIn 0.3s ease-in-out',
          }}
        >
          Selected: <strong>{selectedWord}</strong>
        </div>
      )}

      {/* Loading/Empty state message */}
      {displayWords.length === 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: '#888',
            fontSize: '16px',
          }}
        >
          <p>Waiting for data...</p>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default WordCloud3D;
