require("dotenv").config();

const cors = require("cors");
const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const allowedOrigins = new Set(
    (process.env.FRONTEND_ORIGINS || "http://localhost:5173,https://math-diagram-generator.vercel.app")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error("Origin not allowed"));
    }
}));
app.use(express.json({ limit: "12kb" }));

const VALID_SHAPES = new Set(["triangle", "rectangle", "circle", "circle_with_tangents"]);
const SHAPE_DIMENSIONS = {
    triangle: ["base", "height"],
    rectangle: ["width", "height"],
    circle: ["radius"],
    circle_with_tangents: ["radius", "externalDistance"],
};
const TRANSIENT_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

function modelFor(modelOption) {
    const models = {
        "flash-lite": "gemini-3.5-flash-lite",
        flash: "gemini-3.8-flash",
    };
    return models[modelOption] || models["flash-lite"];
}

function isRetryable(error) {
    const status = Number(error?.status || error?.response?.status);
    return TRANSIENT_STATUS_CODES.has(status);
}

function cleanModelText(text) {
    return text
        .replace(/^```(?:json|svg|xml)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();
}

function decodeUnicodeEscapes(value) {
    return String(value).replace(/\\+u(?:\{([0-9a-fA-F]{1,6})\}|([0-9a-fA-F]{4}))/g, (escape, braced, fixed) => {
        const codePoint = Number.parseInt(braced || fixed, 16);
        return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : escape;
    });
}

function normalizeMathNotation(value) {
    return decodeUnicodeEscapes(value)
        .replace(/\/\*\s*angle\s*([A-Z]{3})\s*\*\/?/gi, (_marker, vertices) => `\\(\\angle ${vertices}\\)`)
        .replace(/\\angle(?=[A-Z]{3}\b)/g, "\\angle ");
}

function normalizeAnswer(value) {
    const answer = normalizeMathNotation(typeof value === "string" ? value : String(value ?? "")).trim();
    const hasDelimiters = /\\\(|\\\[|\$\$?/.test(answer);
    const hasLatex = /\\(?:sqrt|frac|dfrac|tfrac|alpha|beta|gamma|theta|pi|sin|cos|tan|cot|log|ln|cdot|times|pm|angle|triangle|circ|infty|leq|geq)\b/.test(answer);
    const plainText = answer.replace(/\\[a-zA-Z]+/g, " ");
    const words = plainText.match(/[A-Za-z]+/g) || [];
    const expressionOnly = words.every((word) => word.length === 1 || /^[A-Z]{2,3}$/.test(word) || ["sin", "cos", "tan", "cot", "log", "ln"].includes(word.toLowerCase()));

    if (!hasDelimiters && hasLatex && expressionOnly) {
        return "\\(" + answer + "\\)";
    }
    return answer;
}

function normalizeSolution(solution, mode) {
    if (mode === "teacher" || !solution || typeof solution !== "object") return null;

    const steps = Array.isArray(solution.steps)
        ? solution.steps.filter((step) => typeof step === "string").slice(0, 20).map((step) => normalizeMathNotation(step.slice(0, 500)))
        : typeof solution.steps === "string"
            ? solution.steps.split("\n").filter(Boolean).slice(0, 20).map((step) => normalizeMathNotation(step.slice(0, 500)))
            : [];

    return {
        steps,
        answer: normalizeAnswer(solution.answer),
    };
}

function validateDiagram(diagram) {
    if (!VALID_SHAPES.has(diagram.shape)) return false;
    const dimensions = SHAPE_DIMENSIONS[diagram.shape];
    if (!dimensions.every((name) => Number.isFinite(Number(diagram[name])) && Number(diagram[name]) > 0 && Number(diagram[name]) <= 10000)) {
        return false;
    }
    if (diagram.shape === "circle_with_tangents" && Number(diagram.externalDistance) <= Number(diagram.radius)) {
        return false;
    }
    return true;
}

function normalizeDiagram(diagram) {
    const normalized = { shape: diagram.shape };
    for (const name of SHAPE_DIMENSIONS[diagram.shape]) {
        normalized[name] = Number(diagram[name]);
    }
    if (diagram.shape === "circle_with_tangents") {
        const angle = Number(diagram.externalAngle);
        normalized.externalAngle = Number.isFinite(angle) ? Math.max(-360, Math.min(360, angle)) : 0;
    }
    return normalized;
}

function normalizeModelResponse(rawText, mode) {
    const text = cleanModelText(rawText);

    if (text.startsWith("<svg") && text.includes("</svg>") && text.length <= 100000) {
        return { kind: "svg", svg: decodeUnicodeEscapes(text), solution: null };
    }

    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch {
        throw new Error("The model returned an unreadable response.");
    }

    if (parsed?.kind === "error" || parsed?.error === true) {
        return {
            kind: "error",
            message: typeof parsed.message === "string"
                ? parsed.message
                : "This prompt needs a math diagram to continue.",
        };
    }

    if (parsed?.kind === "canvas" && parsed.diagram && typeof parsed.diagram === "object") {
        if (!validateDiagram(parsed.diagram)) {
            throw new Error("The model returned an unsupported or invalid shape.");
        }
        return {
            kind: "canvas",
            diagram: normalizeDiagram(parsed.diagram),
            solution: normalizeSolution(parsed.solution, mode),
        };
    }

    if (parsed?.kind === "svg" && typeof parsed.svg === "string" && parsed.svg.startsWith("<svg") && parsed.svg.includes("</svg>") && parsed.svg.length <= 100000) {
        return {
            kind: "svg",
            svg: decodeUnicodeEscapes(parsed.svg),
            solution: normalizeSolution(parsed.solution, mode),
        };
    }

    // Accept the previous basic-shape response during rollout.
    if (validateDiagram(parsed || {})) {
        return {
            kind: "canvas",
            diagram: normalizeDiagram(parsed),
            solution: normalizeSolution({ steps: parsed.steps }, mode),
        };
    }

    throw new Error("The model returned an unsupported diagram format.");
}

function buildPrompt(question, mode) {
    const modeInstruction = mode === "teacher"
        ? `Teacher mode: create an exercise. Leave unknown values as variables such as x or ?. Do not include a solution or final answer anywhere in the response.`
        : `Student mode: include a concise worked solution with numbered steps and the final answer in the solution field. Wrap every inline math expression, including the final answer, in \\( ... \\) and every standalone equation in \\[ ... \\]. Keep prose outside the math delimiters.`;

    return `
You generate accurate math diagrams for a React application.
User prompt (quoted as JSON): ${JSON.stringify(question)}
${modeInstruction}

Return exactly one JSON object and no Markdown.
For a basic supported shape, use:
{"kind":"canvas","diagram":{"shape":"triangle","base":6,"height":4},"solution":{"steps":["Draw the base.","Use the given height."],"answer":"..."}}
For complex geometry, use:
{"kind":"svg","svg":"<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 400 400\\">...</svg>","solution":{"steps":["..."],"answer":"..."}}
For an unsupported or irrelevant prompt, use:
{"kind":"error","message":"This question does not need a math diagram."}

Canvas shape values: triangle (base, height), rectangle (width, height), circle (radius), circle_with_tangents (radius, externalDistance, externalAngle).
Keep all dimensions positive and finite. For circle_with_tangents, externalDistance must be greater than radius. In SVG labels, use actual Unicode symbols (for example, √) or plain readable text; never emit JavaScript-style Unicode escapes such as \\u221a. In solution text, write angles with standard LaTeX such as \\angle ABC, with a space before the vertex letters; never use comment-like markers such as /*angleABC*.
Calculate geometry before drawing. SVG must contain only diagram elements and labels. Do not put solution text inside the SVG. Never include scripts, event handlers, links, foreignObject, or external resources in SVG.
`;
}

app.get("/", (_req, res) => {
    res.type("text/plain").send("Math Diagram Generator API");
});

app.post("/api/generate", async (req, res) => {
    const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
    const mode = req.body?.mode || "student";
    const modelOption = req.body?.model || "flash-lite";

    if (!question || question.length > 1000) {
        return res.status(400).json({
            kind: "error",
            message: "Enter a prompt of 1 to 1000 characters.",
        });
    }
    if (!["student", "teacher"].includes(mode)) {
        return res.status(400).json({ kind: "error", message: "Choose student or teacher mode." });
    }
    if (!["flash-lite", "flash"].includes(modelOption)) {
        return res.status(400).json({ kind: "error", message: "Choose a supported model." });
    }

    const model = genAI.getGenerativeModel({ model: modelFor(modelOption) });
    const prompt = buildPrompt(question, mode);
    let rawText;

    for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
            const result = await model.generateContent(prompt);
            rawText = result.response.text();
            break;
        } catch (error) {
            if (!isRetryable(error) || attempt === 2) {
                console.error("Diagram generation failed:", error?.status || error?.message || "Unknown error");
                const status = isRetryable(error) ? 503 : 502;
                return res.status(status).json({
                    kind: "error",
                    message: "Diagram generation is temporarily unavailable. Please try again.",
                });
            }
            const delay = 500 * (2 ** attempt) + Math.floor(Math.random() * 250);
            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }

    try {
        const output = normalizeModelResponse(rawText, mode);
        return res.json(output);
    } catch (error) {
        console.error("Invalid model response:", error.message);
        return res.status(502).json({
            kind: "error",
            message: "The diagram could not be generated from that prompt. Please try rephrasing it.",
        });
    }
});

app.use((error, _req, res, _next) => {
    const status = error.message === "Origin not allowed" ? 403 : error.status || 400;
    res.status(status).json({ kind: "error", message: "The request could not be processed." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
