import { useState } from "react";
import DiagramCanvas from "./DiagramCanvas";
import MathText from "./MathText";

const SVG_ELEMENTS = new Set([
    "svg", "g", "path", "line", "rect", "circle", "ellipse", "polygon",
    "polyline", "text", "tspan", "defs", "marker", "clipPath", "mask",
    "linearGradient", "radialGradient", "stop",
]);
const SVG_ATTRIBUTES = new Set([
    "xmlns", "viewBox", "width", "height", "x", "y", "x1", "y1", "x2", "y2",
    "cx", "cy", "r", "rx", "ry", "d", "points", "fill", "fill-opacity",
    "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray",
    "stroke-dashoffset", "opacity", "transform", "font-size", "font-weight",
    "font-family", "text-anchor", "dominant-baseline", "dx", "dy", "id",
    "offset", "stop-color", "stop-opacity", "gradientUnits", "gradientTransform",
    "markerWidth", "markerHeight", "refX", "refY", "orient", "markerUnits",
    "clip-path", "mask",
]);

function sanitizeSvg(source) {
    const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
    const sourceRoot = parsed.documentElement;
    if (sourceRoot.localName !== "svg" || parsed.querySelector("parsererror")) {
        throw new Error("Invalid SVG");
    }

    const cleanDocument = document.implementation.createDocument("http://www.w3.org/2000/svg", "svg");
    const cleanRoot = cleanDocument.documentElement;

    function copyNode(sourceNode, targetParent) {
        if (sourceNode.nodeType === Node.TEXT_NODE) {
            targetParent.appendChild(cleanDocument.createTextNode(sourceNode.nodeValue || ""));
            return;
        }
        if (sourceNode.nodeType !== Node.ELEMENT_NODE || !SVG_ELEMENTS.has(sourceNode.localName)) return;

        const cleanNode = cleanDocument.createElementNS("http://www.w3.org/2000/svg", sourceNode.localName);
        for (const attribute of sourceNode.attributes) {
            const name = attribute.name;
            const value = attribute.value.trim();
            if (!SVG_ATTRIBUTES.has(name) || /^on/i.test(name)) continue;
            if (/(?:javascript:|data:|https?:|\/\/)/i.test(value)) continue;
            if (/url\(/i.test(value) && !/^url\(#[\w-]+\)$/i.test(value)) continue;
            if (name === "id" && !/^[\w-]+$/.test(value)) continue;
            cleanNode.setAttribute(name, value);
        }
        targetParent.appendChild(cleanNode);
        for (const child of sourceNode.childNodes) copyNode(child, cleanNode);
    }

    for (const attribute of sourceRoot.attributes) {
        const name = attribute.name;
        const value = attribute.value.trim();
        if (SVG_ATTRIBUTES.has(name) && !/^on/i.test(name) && !/(?:javascript:|data:|https?:|\/\/)/i.test(value) && !/url\(/i.test(value)) {
            cleanRoot.setAttribute(name, value);
        }
    }
    for (const child of sourceRoot.childNodes) copyNode(child, cleanRoot);

    return new XMLSerializer().serializeToString(cleanRoot);
}

function App() {
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState("student");
    const [model, setModel] = useState("flash-lite");
    const [output, setOutput] = useState(null);
    const [error, setError] = useState("");
    const [showSolution, setShowSolution] = useState(false);

    async function handleGenerate() {
        if (!question.trim()) return;

        setLoading(true);
        setError("");
        setOutput(null);
        setShowSolution(false);

        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
            const response = await fetch(`${backendUrl}/api/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question: question.trim(), mode, model }),
            });
            const data = await response.json();

            if (!response.ok || data.kind === "error") {
                setError(data.message || "Generation failed. Please try again.");
                return;
            }
            if (data.kind === "svg") {
                data.svg = sanitizeSvg(data.svg);
            }
            if (data.kind !== "svg" && data.kind !== "canvas") {
                throw new Error("The server returned an unsupported response.");
            }
            setOutput(data);
        } catch (requestError) {
            setError(requestError.message === "Invalid SVG"
                ? "The generated diagram was invalid and could not be displayed."
                : "Could not reach the generator. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }

    function handleDownload() {
        if (output?.kind === "canvas") {
            const canvas = document.getElementById("mathCanvas");
            if (!canvas) return;
            const link = document.createElement("a");
            link.href = canvas.toDataURL("image/png");
            link.download = "math-diagram.png";
            link.click();
            return;
        }
        if (output?.kind === "svg") {
            const url = URL.createObjectURL(new Blob([output.svg], { type: "image/svg+xml;charset=utf-8" }));
            const link = document.createElement("a");
            link.href = url;
            link.download = "math-diagram.svg";
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
    }

    const solution = output?.solution;
    const hasSolution = solution && (solution.steps?.length || solution.answer);

    return (
        <main style={{ minHeight: "100vh", backgroundColor: "#f1f5f9", color: "#333", padding: "40px 20px", fontFamily: "sans-serif" }}>
            <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
                <h1 style={{ color: "#1e293b", marginBottom: "30px" }}>Math Diagram AI 📐</h1>

                <form onSubmit={(event) => { event.preventDefault(); handleGenerate(); }}
                    style={{ background: "white", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
                    <label htmlFor="math-question" style={{ display: "block", textAlign: "left", maxWidth: "500px", margin: "0 auto 8px" }}>
                        Math problem
                    </label>
                    <textarea
                        id="math-question"
                        placeholder="E.g., Draw a triangle with base 6 and height 4..."
                        value={question}
                        onChange={(event) => setQuestion(event.target.value)}
                        maxLength={1000}
                        rows={3}
                        required
                        style={{ width: "100%", maxWidth: "500px", boxSizing: "border-box", padding: "12px", fontSize: "16px", borderRadius: "6px", border: "1px solid #ccc", marginBottom: "15px" }}
                    />
                    <div>
                        <label htmlFor="model-choice" style={{ marginRight: "8px" }}>Model</label>
                        <select id="model-choice" value={model} onChange={(event) => setModel(event.target.value)}>
                            <option value="flash-lite">Gemini 3.5 Flash-Lite</option>
                            <option value="flash">Gemini 3.8 Flash</option>
                        </select>
                    </div>
                    <button type="submit" disabled={loading || !question.trim()}
                        style={{ padding: "12px 24px", fontSize: "16px", cursor: loading ? "not-allowed" : "pointer", borderRadius: "6px", background: loading ? "#94a3b8" : "#2563eb", color: "white", border: "none", marginTop: "10px" }}>
                        {loading ? "Generating…" : "Generate Diagram 🚀"}
                    </button>
                </form>

                <div role="group" aria-label="Generation mode" style={{ marginTop: "20px" }}>
                    <button type="button" aria-pressed={mode === "teacher"} onClick={() => setMode("teacher")}
                        style={{ background: mode === "teacher" ? "#333" : "#e2e8f0", color: mode === "teacher" ? "white" : "black", padding: "10px 20px", margin: "5px", cursor: "pointer", borderRadius: "4px", border: "none" }}>
                        👨‍🏫 Teacher Mode
                    </button>
                    <button type="button" aria-pressed={mode === "student"} onClick={() => setMode("student")}
                        style={{ background: mode === "student" ? "#333" : "#e2e8f0", color: mode === "student" ? "white" : "black", padding: "10px 20px", margin: "5px", cursor: "pointer", borderRadius: "4px", border: "none" }}>
                        👨‍🎓 Student Mode
                    </button>
                </div>

                {error && <p role="alert" style={{ marginTop: "20px", color: "#b91c1c" }}>{error}</p>}

                {output && (
                    <section aria-label="Generated math content" style={{ marginTop: "30px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <h2>Diagram</h2>
                        {output.kind === "canvas" && <DiagramCanvas data={output.diagram} />}
                        {output.kind === "svg" && (
                            <img
                                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(output.svg)}`}
                                alt="Generated math diagram"
                                style={{ width: "100%", maxWidth: "400px", background: "white", border: "1px solid #cbd5e1", borderRadius: "8px" }}
                            />
                        )}
                        <button type="button" onClick={handleDownload}
                            style={{ marginTop: "15px", padding: "10px 20px", background: "#10b981", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "16px" }}>
                            ⬇️ Download Diagram
                        </button>

                        {mode === "student" && hasSolution && (
                            <div style={{ marginTop: "20px", textAlign: "left", background: "#e0f2fe", border: "1px solid #bae6fd", padding: "20px", borderRadius: "8px", width: "100%", maxWidth: "500px" }}>
                                <button type="button" onClick={() => setShowSolution((visible) => !visible)} aria-expanded={showSolution}>
                                    {showSolution ? "Hide solution" : "Show solution"}
                                </button>
                                {showSolution && (
                                    <div style={{ marginTop: "12px" }}>
                                        <h3 style={{ margin: "0 0 10px", color: "#0369a1" }}>Step-by-step solution</h3>
                                        {solution.steps?.length > 0 && (
                                            <ol style={{ margin: "0 0 10px", paddingLeft: "22px", color: "#334155" }}>
                                                {solution.steps.map((step, index) => <li key={index}><MathText text={step} /></li>)}
                                            </ol>
                                        )}
                                        {solution.answer && <p style={{ color: "#334155" }}><strong>Answer: </strong><MathText text={solution.answer} /></p>}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}
            </div>
        </main>
    );
}

export default App;
