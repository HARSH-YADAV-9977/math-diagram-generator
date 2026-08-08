import { useEffect, useRef } from "react";

function DiagramCanvas({ data }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!data) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    
    // Canvas Safai (Clear)
    ctx.clearRect(0, 0, 400, 400);
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";

    // 🚀 THE SCALING FIX! 
    // Agar Gemini ne base=6 diya hai (units), toh usko pixel me bada dikhane ke liye scale karenge.
    const scale = (val) => (val < 20 ? 15 : val < 50 ? 4 : 1);

    // 1. Circle
    if (data.shape === "circle" || data.shape === "circle_with_tangents") {
      const radius = (data.radius || 100) * scale(data.radius || 100);
      ctx.beginPath();
      ctx.arc(200, 200, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = "#2563eb"; 
      ctx.fillStyle = "rgba(37, 99, 235, 0.1)";
      ctx.fill();
      ctx.stroke();
      
      if (data.shape === "circle_with_tangents") {
          const angle = data.angle || 37;
          const radians = (angle / 2) * (Math.PI / 180);
          const tLen = radius * 1.5;
          ctx.beginPath();
          ctx.moveTo(200, 200);
          ctx.lineTo(200 + tLen * Math.cos(radians), 200 - tLen * Math.sin(radians));
          ctx.lineTo(200 + tLen * Math.cos(-radians), 200 - tLen * Math.sin(-radians));
          ctx.closePath();
          ctx.strokeStyle = "#dc2626"; 
          ctx.stroke();
      }
    } 
    // 2. Rectangle
    else if (data.shape === "rectangle") {
      const w = (data.width || 200) * scale(data.width || 200);
      const h = (data.height || 100) * scale(data.height || 100);
      ctx.strokeStyle = "#9333ea"; 
      ctx.fillStyle = "rgba(147, 51, 234, 0.1)";
      ctx.fillRect(200 - w/2, 200 - h/2, w, h);
      ctx.strokeRect(200 - w/2, 200 - h/2, w, h);
    } 
    // 3. Triangle
    else if (data.shape === "triangle") {
      const b = (data.base || 150) * scale(data.base || 150);
      const h = (data.height || 150) * scale(data.height || 150);
      ctx.beginPath();
      ctx.moveTo(200 - b/2, 200 + h/2);
      ctx.lineTo(200 + b/2, 200 + h/2);
      ctx.lineTo(200, 200 - h/2);
      ctx.closePath();
      ctx.strokeStyle = "#d97706"; 
      ctx.fillStyle = "rgba(217, 119, 6, 0.1)";
      ctx.fill();
      ctx.stroke();
    }
  }, [data]);

  return <canvas id="mathCanvas" ref={canvasRef} width={400} height={400} style={{
      width: "100%", maxWidth: "400px",
      background: "#ffffff", 
      border: "1px solid #cbd5e1", 
      borderRadius: "8px",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
  }} />;
}

export default DiagramCanvas;
