import { useEffect, useRef } from "react";

const CENTER = 200;
const MAX_RADIUS = 155;

function finitePositive(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : fallback;
}

function DiagramCanvas({ data }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!data) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, 400, 400);
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        if (data.shape === "circle" || data.shape === "circle_with_tangents") {
            const radius = finitePositive(data.radius, 100);
            const externalDistance = data.shape === "circle_with_tangents"
                ? Math.max(finitePositive(data.externalDistance, radius * 1.8), radius + 1)
                : radius;
            const extent = data.shape === "circle_with_tangents" ? externalDistance : radius;
            const scale = MAX_RADIUS / extent;
            const pixelRadius = radius * scale;

            ctx.beginPath();
            ctx.arc(CENTER, CENTER, pixelRadius, 0, 2 * Math.PI);
            ctx.strokeStyle = "#2563eb";
            ctx.fillStyle = "rgba(37, 99, 235, 0.1)";
            ctx.fill();
            ctx.stroke();

            if (data.shape === "circle_with_tangents") {
                const externalAngle = (Number(data.externalAngle) || 0) * (Math.PI / 180);
                const px = CENTER + externalDistance * scale * Math.cos(externalAngle);
                const py = CENTER - externalDistance * scale * Math.sin(externalAngle);
                const tangentOffset = Math.acos(radius / externalDistance);
                const firstAngle = externalAngle + tangentOffset;
                const secondAngle = externalAngle - tangentOffset;

                ctx.beginPath();
                ctx.moveTo(CENTER + radius * Math.cos(firstAngle) * scale, CENTER - radius * Math.sin(firstAngle) * scale);
                ctx.lineTo(px, py);
                ctx.moveTo(CENTER + radius * Math.cos(secondAngle) * scale, CENTER - radius * Math.sin(secondAngle) * scale);
                ctx.lineTo(px, py);
                ctx.strokeStyle = "#dc2626";
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(px, py, 3, 0, Math.PI * 2);
                ctx.fillStyle = "#dc2626";
                ctx.fill();
            }
        } else if (data.shape === "rectangle" || data.shape === "triangle") {
            const width = finitePositive(data.shape === "rectangle" ? data.width : data.base, 150);
            const height = finitePositive(data.height, 150);
            const scale = (MAX_RADIUS * 2) / Math.max(width, height);
            const pixelWidth = width * scale;
            const pixelHeight = height * scale;
            const left = CENTER - pixelWidth / 2;
            const top = CENTER - pixelHeight / 2;

            ctx.strokeStyle = data.shape === "rectangle" ? "#9333ea" : "#d97706";
            ctx.fillStyle = data.shape === "rectangle" ? "rgba(147, 51, 234, 0.1)" : "rgba(217, 119, 6, 0.1)";

            if (data.shape === "rectangle") {
                ctx.fillRect(left, top, pixelWidth, pixelHeight);
                ctx.strokeRect(left, top, pixelWidth, pixelHeight);
            } else {
                ctx.beginPath();
                ctx.moveTo(left, top + pixelHeight);
                ctx.lineTo(left + pixelWidth, top + pixelHeight);
                ctx.lineTo(CENTER, top);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }
    }, [data]);

    return (
        <canvas
            id="mathCanvas"
            ref={canvasRef}
            width={400}
            height={400}
            role="img"
            aria-label="Generated math diagram"
            style={{
                width: "100%",
                maxWidth: "400px",
                background: "#ffffff",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            }}
        />
    );
}

export default DiagramCanvas;
