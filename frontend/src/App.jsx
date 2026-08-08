import { useState } from "react";
import DiagramCanvas from "./DiagramCanvas";

function App() {
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState("student"); 
    const [diagramData, setDiagramData] = useState(null); 
    const [svgFallback, setSvgFallback] = useState("");   

    async function handleGenerate() {
        if (!question) return;
        setLoading(true);

        try {
            const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
            const res = await fetch(`${BACKEND_URL}/api/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question: question, mode: mode })
            });

            const data = await res.json();

            // 🛡️ THE HYBRID FALLBACK LOGIC
            try {
                // Attempt 1: Parse JSON (For Canvas)
                // (Backend ab clean JSON string hi bhejega)
                const parsed = JSON.parse(data.message);
                
                // 🛡️ SDE Feature: Out of Scope Input Validation Interceptor
                if (parsed.error) {
                    setSvgFallback(`<p style='color:#dc2626; background:#fee2e2; padding:12px; border-radius:8px; border: 1px solid #f87171;'>${parsed.message}</p>`);
                    setDiagramData(null);
                } else {
                    setDiagramData(parsed);
                    setSvgFallback(""); 
                }
            } catch (e) {
                // Attempt 2: Direct SVG (For Complex Coordinate Geometry)
                setSvgFallback(data.message);
                setDiagramData(null); 
            }
        }
        catch (error) {
            setSvgFallback("<p style='color:red;'>Server Error! Please try again.</p>");
            setDiagramData(null);
        }
        finally {
            setLoading(false);
        }
    }

    // 📥 DOWNLOAD FEATURE
    function handleDownload() {
        if (diagramData) {
            // Download Canvas as PNG
            const canvas = document.getElementById("mathCanvas");
            const url = canvas.toDataURL("image/png");
            const a = document.createElement("a");
            a.href = url;
            a.download = "math-diagram.png";
            a.click();
        } else if (svgFallback) {
            // Download SVG File
            const blob = new Blob([svgFallback], {type: "image/svg+xml;charset=utf-8"});
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "math-diagram.svg";
            a.click();
        }
    }

    return (
        <div style={{ minHeight: "100vh", backgroundColor: "#f1f5f9", color: "#333", padding: "40px 20px", fontFamily: "sans-serif" }}>
            <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
                
                <h1 style={{ color: "#1e293b", marginBottom: "30px" }}>Math Diagram AI 📐</h1>

                {/* INPUT AREA */}
                <div style={{ background: "white", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
                    <input
                        type="text"
                        placeholder="E.g., Draw a triangle with base 6 and height 4..."
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        style={{ width: "100%", maxWidth: "500px", padding: "12px", fontSize: "16px", borderRadius: "6px", border: "1px solid #ccc", marginBottom: "15px", outline: "none" }}
                    />
                    <br/>
                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        style={{ padding: "12px 24px", fontSize: "16px", cursor: loading ? "not-allowed" : "pointer", borderRadius: "6px", background: loading ? "#94a3b8" : "#2563eb", color: "white", border: "none" }}
                    >
                        {loading ? "Generating..." : "Generate Diagram 🚀"}
                    </button>
                </div>

                {/* MODES */}
                <div style={{ marginTop: "20px" }}>
                    <button onClick={() => setMode("teacher")} style={{ background: mode === "teacher" ? "#333" : "#e2e8f0", color: mode === "teacher" ? "white" : "black", padding: "10px 20px", margin: "5px", cursor: "pointer", borderRadius: "4px", border: "none" }}>👨‍🏫 Teacher Mode</button>
                    <button onClick={() => setMode("student")} style={{ background: mode === "student" ? "#333" : "#e2e8f0", color: mode === "student" ? "white" : "black", padding: "10px 20px", margin: "5px", cursor: "pointer", borderRadius: "4px", border: "none" }}>👨‍🎓 Student Mode</button>
                </div>

                {/* RENDER AREA */}
                <div style={{ marginTop: "30px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    
                    {diagramData && <DiagramCanvas data={diagramData} />}
                    
                    {svgFallback && (
                        <div style={{ background: "white", padding: "20px", borderRadius: "8px", border: "1px solid #ccc", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }} dangerouslySetInnerHTML={{ __html: svgFallback }} />
                    )}

                    {/* DOWNLOAD BUTTON */}
                    {(diagramData || svgFallback) && (
                        <button onClick={handleDownload} style={{ marginTop: "15px", padding: "10px 20px", background: "#10b981", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "16px" }}>
                            ⬇️ Download Diagram
                        </button>
                    )}

                    {/* STUDENT STEPS */}
                    {mode === "student" && diagramData && diagramData.steps && (
                        <div style={{ marginTop: "20px", textAlign: "left", background: "#e0f2fe", border: "1px solid #bae6fd", padding: "20px", borderRadius: "8px", width: "100%", maxWidth: "500px" }}>
                            <h4 style={{ margin: "0 0 10px 0", color: "#0369a1" }}>📝 Step-by-Step Logic:</h4>
                            <p style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: "1.5", color: "#334155" }}>{diagramData.steps}</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

export default App;
