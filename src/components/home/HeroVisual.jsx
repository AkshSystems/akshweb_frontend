import React from "react";

export function HeroVisual() {
  return (
    <div className="hero-visual-container">
      {/* Inline styles for 3D Isometric effects & animations */}
      <style>{`
        .hero-visual-container {
          position: relative;
          width: 100%;
          max-width: 550px;
          height: 500px;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 1500px;
          margin: 0 auto;
        }

        .isometric-wrapper {
          position: relative;
          width: 380px;
          height: 380px;
          transform: rotateX(54deg) rotateY(0deg) rotateZ(-40deg);
          transform-style: preserve-3d;
          animation: floatScene 8s ease-in-out infinite;
        }

        @keyframes floatScene {
          0%, 100% { transform: rotateX(54deg) rotateY(0deg) rotateZ(-40deg) translateY(0); }
          50% { transform: rotateX(54deg) rotateY(0deg) rotateZ(-40deg) translateY(-8px); }
        }

        /* Base radial glow under the panels */
        .iso-glow {
          position: absolute;
          width: 350px;
          height: 350px;
          background: radial-gradient(circle, rgba(255, 45, 45, 0.18) 0%, transparent 70%);
          transform: translateZ(-30px);
          filter: blur(20px);
          pointer-events: none;
        }

        /* Glass Panel base styles */
        .iso-panel {
          position: absolute;
          border-radius: 16px;
          background: rgba(17, 17, 24, 0.7);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 45, 45, 0.15);
          box-shadow: 
            0 15px 35px rgba(0, 0, 0, 0.6),
            inset 0 0 1px 1px rgba(255, 255, 255, 0.05);
          padding: 1.5rem;
          transform-style: preserve-3d;
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .iso-panel:hover {
          border-color: rgba(255, 45, 45, 0.4);
          box-shadow: 
            0 25px 45px rgba(255, 45, 45, 0.12),
            0 15px 35px rgba(0, 0, 0, 0.6);
        }

        /* Panel 1: Platform Base (Large Panel) */
        .panel-base {
          width: 320px;
          height: 240px;
          left: 30px;
          top: 70px;
          transform: translateZ(0px);
          animation: floatBase 8s ease-in-out infinite;
        }

        @keyframes floatBase {
          0%, 100% { transform: translateZ(0px) translateY(0); }
          50% { transform: translateZ(0px) translateY(-2px); }
        }

        /* Panel 2: Code Handshake (Middle Panel) */
        .panel-terminal {
          width: 250px;
          height: 150px;
          left: -20px;
          top: 15px;
          transform: translateZ(45px);
          animation: floatTerminal 8s ease-in-out infinite;
          animation-delay: 1.5s;
          border-color: rgba(107, 33, 168, 0.2);
        }

        @keyframes floatTerminal {
          0%, 100% { transform: translateZ(45px) translateY(0); }
          50% { transform: translateZ(45px) translateY(-5px); }
        }

        /* Panel 3: Stats Monitor (Top Panel) */
        .panel-graph {
          width: 200px;
          height: 140px;
          right: -20px;
          bottom: 10px;
          transform: translateZ(80px);
          animation: floatGraph 8s ease-in-out infinite;
          animation-delay: 3s;
        }

        @keyframes floatGraph {
          0%, 100% { transform: translateZ(80px) translateY(0); }
          50% { transform: translateZ(80px) translateY(-8px); }
        }

        /* Terminal contents */
        .terminal-header {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 6px;
        }

        .dot-red { width: 8px; height: 8px; border-radius: 50%; background: #FF2D2D; }
        .dot-yellow { width: 8px; height: 8px; border-radius: 50%; background: #FBBF24; }
        .dot-green { width: 8px; height: 8px; border-radius: 50%; background: #10B981; }

        .terminal-body {
          font-family: var(--font-mono);
          font-size: 10px;
          line-height: 1.5;
          color: rgba(255, 255, 255, 0.85);
        }

        .text-accent-red { color: #FF2D2D; }
        .text-purple { color: #A855F7; }
        .text-green { color: #10B981; }

        .typing-line {
          overflow: hidden;
          white-space: nowrap;
          border-right: 2px solid transparent;
          animation: typing 3s steps(30, end) infinite;
        }

        @keyframes typing {
          0%, 90%, 100% { width: 0; }
          30%, 80% { width: 100%; }
        }

        /* Node Map SVGs */
        .network-map {
          width: 100%;
          height: 100%;
        }

        .pulse-node {
          transform-origin: center;
          animation: pulseNode 3s ease-out infinite;
        }

        @keyframes pulseNode {
          0% { r: 3px; opacity: 1; }
          100% { r: 12px; opacity: 0; }
        }

        /* Moving data packets along paths */
        .data-packet {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          animation: travel 4s linear infinite;
        }

        @keyframes travel {
          0% { stroke-dashoffset: 200; }
          100% { stroke-dashoffset: 0; }
        }

        /* SVG Graph styling */
        .graph-svg {
          width: 100%;
          height: 70px;
          margin-top: 10px;
        }

        .graph-line {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: drawLine 4s ease-out forwards;
        }

        @keyframes drawLine {
          to { stroke-dashoffset: 0; }
        }

        .hero-mobile-orb {
          display: none;
        }

        @media (max-width: 767px) {
          .hero-visual-container {
            height: 300px;
          }
          .isometric-wrapper {
            display: none !important;
          }
          .hero-mobile-orb {
            display: block;
            width: 200px;
            height: 200px;
            background: radial-gradient(circle, rgba(255, 45, 45, 0.4) 0%, rgba(107, 33, 168, 0.1) 50%, transparent 70%);
            filter: blur(20px);
            margin: 0 auto;
            border-radius: 50%;
            pointer-events: none;
          }
        }
      `}</style>

      <div className="hero-mobile-orb" />

      <div className="isometric-wrapper">
        {/* Glow backplate */}
        <div className="iso-glow" />

        {/* Base Layer: Platforms & Connectivity */}
        <div className="iso-panel panel-base">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "1px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
              Platform Connectivity
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span className="dot-green" style={{ animation: "pulseNode 2s infinite" }} />
              <span style={{ fontSize: "10px", color: "#10B981", fontFamily: "var(--font-mono)" }}>Live</span>
            </div>
          </div>
          
          <div style={{ height: "130px", width: "100%" }}>
            <svg className="network-map" viewBox="0 0 300 130" fill="none">
              {/* Grid Background */}
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255, 45, 45, 0.05)" strokeWidth="1" />
                </pattern>
                <linearGradient id="grad-red" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FF2D2D" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#6B21A8" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Connecting paths */}
              <path d="M 40 40 Q 140 10 260 30" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1.5" />
              <path d="M 40 40 Q 150 90 260 30" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1.5" />
              <path d="M 40 40 L 150 65 L 260 30" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />

              {/* Data Packets */}
              <path d="M 40 40 Q 140 10 260 30" stroke="#FF2D2D" strokeWidth="1.8" className="data-packet" />
              <path d="M 40 40 Q 150 90 260 30" stroke="#6B21A8" strokeWidth="1.8" className="data-packet" style={{ animationDelay: "2s" }} />

              {/* Server Nodes */}
              <circle cx="40" cy="40" r="5" fill="#FF2D2D" />
              <circle cx="40" cy="40" r="10" stroke="#FF2D2D" strokeWidth="1.5" className="pulse-node" />
              <text x="30" y="25" fill="#fff" fontSize="8" fontFamily="var(--font-mono)">US-EAST-1</text>

              <circle cx="260" cy="30" r="5" fill="#6B21A8" />
              <circle cx="260" cy="30" r="10" stroke="#6B21A8" strokeWidth="1.5" className="pulse-node" style={{ animationDelay: "1s" }} />
              <text x="235" y="15" fill="#fff" fontSize="8" fontFamily="var(--font-mono)">EU-WEST-2</text>

              <circle cx="150" cy="65" r="4" fill="rgba(255,255,255,0.4)" />
              <text x="140" y="80" fill="var(--text-muted)" fontSize="8" fontFamily="var(--font-mono)">GATEWAY</text>
            </svg>
          </div>
        </div>

        {/* Middle Layer: Terminal / Handshake Code */}
        <div className="iso-panel panel-terminal">
          <div className="terminal-header">
            <span className="dot-red" />
            <span className="dot-yellow" />
            <span className="dot-green" />
            <span style={{ fontSize: "8px", color: "var(--text-muted)", marginLeft: "4px", fontFamily: "var(--font-mono)" }}>sh - Deploying...</span>
          </div>
          <div className="terminal-body">
            <p><span className="text-purple">aksh</span> deploy <span className="text-accent-red">--prod</span></p>
            <p style={{ opacity: 0.65 }}>▸ verifying cluster handshake</p>
            <p className="text-green">✔ handshake verified</p>
            <div className="typing-line" style={{ color: "#FF2D2D" }}>
              $ active edge routing... [4ms]
            </div>
          </div>
        </div>

        {/* Top Layer: Interactive Uptime stats and Chart */}
        <div className="iso-panel panel-graph">
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "8px", textTransform: "uppercase", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
              Edge Traffic Load
            </span>
            <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
              <span style={{ fontSize: "20px", fontWeight: "700", color: "#FF2D2D", letterSpacing: "-0.5px" }}>8,421</span>
              <span style={{ fontSize: "8px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>RPS</span>
            </div>
          </div>

          {/* Sparkline chart */}
          <svg className="graph-svg" viewBox="0 0 180 60">
            <defs>
              <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF2D2D" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FF2D2D" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Area Path */}
            <path
              d="M 10 50 L 30 35 L 50 42 L 70 20 L 90 28 L 110 12 L 130 38 L 150 10 L 170 18 L 170 60 L 10 60 Z"
              fill="url(#chart-fill)"
            />
            {/* Stroke Line */}
            <path
              d="M 10 50 L 30 35 L 50 42 L 70 20 L 90 28 L 110 12 L 130 38 L 150 10 L 170 18"
              fill="none"
              stroke="#FF2D2D"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="graph-line"
            />
            
            {/* Blip Dot on Peak */}
            <circle cx="150" cy="10" r="3" fill="#fff" />
            <circle cx="150" cy="10" r="8" stroke="#fff" strokeWidth="1.5" className="pulse-node" />
          </svg>
        </div>
      </div>
    </div>
  );
}
