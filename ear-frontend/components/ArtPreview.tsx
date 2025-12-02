"use client";

import { useEffect, useRef } from "react";

interface ArtPreviewProps {
  redWeight: number;
  greenWeight: number;
  blueWeight: number;
  shapeComplexity: number;
  symmetryPreference: number;
  textureDensity: number;
  width?: number;
  height?: number;
}

export function ArtPreview({
  redWeight,
  greenWeight,
  blueWeight,
  shapeComplexity,
  symmetryPreference,
  textureDensity,
  width = 400,
  height = 400,
}: ArtPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Use color weights directly as RGB values (0-255)
    const r = Math.min(255, Math.max(0, redWeight));
    const g = Math.min(255, Math.max(0, greenWeight));
    const b = Math.min(255, Math.max(0, blueWeight));

    // Base color
    const baseColor = `rgb(${r}, ${g}, ${b})`;

    // Shape complexity affects number of shapes (0-255 -> 3-20 shapes)
    const numShapes = Math.max(3, Math.round((shapeComplexity / 255) * 17) + 3);

    // Symmetry affects pattern (0-100 -> rotation symmetry)
    const symmetry = symmetryPreference / 100; // 0-1
    const rotationSteps = symmetry > 0.5 ? Math.round(symmetry * 8) : 1;

    // Texture density affects detail level (0-255 -> 0-50 detail points)
    const texturePoints = Math.round((textureDensity / 255) * 50);

    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, baseColor);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.3)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Draw shapes with symmetry
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) * 0.4;

    for (let i = 0; i < numShapes; i++) {
      const angle = (i / numShapes) * Math.PI * 2;
      const radius = (maxRadius * (i + 1)) / numShapes;

      for (let step = 0; step < rotationSteps; step++) {
        const rotation = (step / rotationSteps) * Math.PI * 2;
        const x = centerX + Math.cos(angle + rotation) * radius;
        const y = centerY + Math.sin(angle + rotation) * radius;

        // Shape size based on complexity
        const size = (shapeComplexity / 255) * 30 + 10;

        ctx.beginPath();
        ctx.fillStyle = `rgba(${255 - r}, ${255 - g}, ${255 - b}, ${0.3 + (shapeComplexity / 255) * 0.4})`;
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Add texture points
    if (texturePoints > 0) {
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.6)`;
      for (let i = 0; i < texturePoints; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const size = Math.random() * 2 + 1;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Add symmetry lines if high symmetry
    if (symmetry > 0.7) {
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.3)`;
      ctx.lineWidth = 1;
      for (let i = 0; i < rotationSteps; i++) {
        const angle = (i / rotationSteps) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(
          centerX + Math.cos(angle) * maxRadius,
          centerY + Math.sin(angle) * maxRadius
        );
        ctx.stroke();
      }
    }
  }, [
    redWeight,
    greenWeight,
    blueWeight,
    shapeComplexity,
    symmetryPreference,
    textureDensity,
    width,
    height,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="w-full h-full rounded-lg"
      style={{ imageRendering: "crisp-edges" }}
    />
  );
}

