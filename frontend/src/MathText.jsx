import katex from "katex";

const MATH_DELIMITERS = /(\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$\$([\s\S]*?)\$\$|\$([^\n$]+?)\$)/g;

function splitMathSegments(text) {
    const segments = [];
    let cursor = 0;
    let match;

    MATH_DELIMITERS.lastIndex = 0;
    while ((match = MATH_DELIMITERS.exec(text)) !== null) {
        if (match.index > cursor) {
            segments.push({ type: "text", value: text.slice(cursor, match.index) });
        }

        segments.push({
            type: "math",
            value: match[2] ?? match[3] ?? match[4] ?? match[5],
            display: match[2] !== undefined || match[4] !== undefined,
        });
        cursor = MATH_DELIMITERS.lastIndex;
    }

    if (cursor < text.length || segments.length === 0) {
        segments.push({ type: "text", value: text.slice(cursor) });
    }

    return segments;
}

function MathText({ text }) {
    return splitMathSegments(String(text ?? "")).map((segment, index) => {
        if (segment.type === "text") {
            return <span key={index} style={{ whiteSpace: "pre-wrap" }}>{segment.value}</span>;
        }

        const html = katex.renderToString(segment.value, {
            displayMode: segment.display,
            throwOnError: false,
            trust: false,
        });

        if (segment.display) {
            return <div key={index} className="solution-math-display" dangerouslySetInnerHTML={{ __html: html }} />;
        }
        return <span key={index} className="solution-math-inline" dangerouslySetInnerHTML={{ __html: html }} />;
    });
}

export default MathText;
