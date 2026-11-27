// /* ==========================================
//    PART 1 : IMPORT LIBRARIES & SETUP
//    ========================================== */
// // dotenv ka matlab: .env file se API key uthakar Node.js ko dena (process.env me)
// require("dotenv").config();

// /* ==========================================
//    PART 1 : IMPORT LIBRARIES
//    ==========================================

//    WHY?
//    Express aur CORS ko project me use karne ke liye import kar rahe hain.

//    EXAMPLE
//    Jaise toolbox se tools nikalna.

//    TECHNICAL
//    require() module ko load karke uska reference variable me store karta hai.
// ========================================== */

// const express = require("express");
// const cors = require("cors");

// // Google AI package se class import kar rahe hain
// const { GoogleGenerativeAI } = require("@google/generative-ai");

// /* ==========================================
//    PART 2 : CREATE SERVER
//    ==========================================

//    WHY?
//    Express sirf blueprint hai.
//    express() se actual server object banta hai.

//    EXAMPLE
//    Recipe Book → Actual Pizza Shop

//    TECHNICAL
//    express() Application Object return karta hai.
// ========================================== */

// const app = express();

// // Gemini AI ko apni secret key ke sath chalu karna
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// // Hum 1.5 flash model use kar rahe hain (sabse fast hai SVG ke liye)
// const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });


// /* ==========================================
//    PART 3 : MIDDLEWARE
//    ==========================================

//    WHY?
//    Request ko route tak pahunchne se pehle process karna.

//    EXAMPLE
//    Airport Security Check

//    TECHNICAL
//    app.use() middleware register karta hai.
// ========================================== */

// app.use(cors());          // React ko request bhejne ki permission
// app.use(express.json());  // JSON → JavaScript Object


// /* ==========================================
//    PART 4 : TEST ROUTE
//    ==========================================

//    WHY?
//    Check karna ki server chal raha hai ya nahi.

//    TECHNICAL
//    GET "/" route register kar rahe hain.
// ========================================== */

// app.get("/", (req, res) => {

//     res.send("Server Chal Raha Hai");

// });


// /* ==========================================
//    PART 5 : MAIN API
//    ==========================================

//    WHY?
//    React se question receive karna aur response bhejna.

//    TECHNICAL
//    POST request ka data req.body me milta hai.
// ========================================== */



// /*
// app.post("/api/generate", (req, res) => {

//     const question = req.body.question;

//     console.log(question);

//     res.json({

//         success: true,

//         message: "Backend ko mila : " + question

//     });

// });
// */


// /* ==========================================
//    PART 5 : NAYA MAIN API (GEMINI MAGIC)
//    ==========================================
//    WHY async/await?
//    Gemini API internet par request bhejti hai (time lagta hai).
//    Bina await ke code aage badh jayega aur result blank aayega.

//    TECHNICAL FLOW:
//    React → POST /api/generate → Gemini API → SVG Result → React
// ========================================== */


// app.post("/api/generate", async (req, res) => {
//     try {
//         const question = req.body.question;
//         console.log("React ne bheja:", question);
//         // Prompt (Instruction) jo hum Gemini ko bhejenge
//         const prompt = `
//             You are a math diagram generator. 
//             The user asked: "${question}"

//             Generate a clean, scalable SVG diagram for this math problem.
//             Rules:
//             1. ONLY return the raw SVG code. No markdown, no HTML, no explanations.
//             2. Start exactly with <svg> and end with </svg>.
//             3. Use coordinates that fit within a 400x400 viewBox.
//             4. Draw grid lines, X and Y axes, and label the points if applicable.
//         `;
//         // Gemini se answer maango (Network call)
//            console.log("Gemini se diagram mang rahe hain... wait!");
//         const result = await model.generateContent(prompt);

//         // Gemini ka answer text format me nikalo
//         let aiResponse = result.response.text();

//                 /* 4. Cleanup (Safety Check)
//            Agar Gemini galti se markdown (```svg) laga de, toh usko hatana
//            warna browser usko image nahi manega.
//         */

//         // Agar galti se Gemini ne ```svg ... ``` markdown laga diya ho, toh use hata do
//         aiResponse = aiResponse.replace(/```svg/g, "").replace(/```/g, "").trim();
//         console.log("Gemini ne Diagram bana diya! React ko bhej rahe hain..");
//         // Wapas React ko bhej do
//         res.json({
//             success: true,
//             message: aiResponse // Ab 'message' ke andar actual SVG code hai
//         });
//     } catch (error) {
//         console.error("Error with Gemini:", error);
//         res.json({
//             success: false,
//             message: "<p style='color:red;'>Diagram generate karne me problem hui. API key check karo.</p>"
//         });
//     }
// });


// /* ==========================================
//    PART 6 : START SERVER
//    ==========================================

//    WHY?
//    Server ko Port 5000 par start karna.

//    TECHNICAL
//    listen() incoming requests ka wait karta hai.
// ========================================== */

// app.listen(5000, () => {

//     console.log("Server Running On Port 5000");

// });
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-lite-latest" });
 // Fast and smart model

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server Chal Raha Hai");
});

app.post("/api/generate", async (req, res) => {
    try {
        const question = req.body.question;
        const mode = req.body.mode || "student"; // Default to student

        console.log(`React ne bheja: [${mode.toUpperCase()} MODE]`, question);

        let modeInstruction = "";
        if (mode === "teacher") {
            modeInstruction = `
            - TEACHER MODE (Test Question): Do NOT calculate or show the final answer in the diagram.
            - If there is an unknown value to be calculated, label it with a variable like 'x', 'y' or '?'.
            - Do not include solution steps.
            - IMPORTANT: In Teacher Mode, you MUST return raw SVG code even for basic shapes, so you can draw the text variables 'x' or '?' directly on the image. DO NOT return JSON in Teacher Mode.
            `;
        } else {
            modeInstruction = `
            - STUDENT MODE (Solution): Calculate and show all answers clearly on the diagram.
            - Include full step-by-step logic.
            `;
        }

        const prompt = `
            You are an expert Math Diagram Generator and Geometry engine for a React application.
            The user asked: "${question}"
            
            ${modeInstruction}
            
            🧠 STRICT MATH & COORDINATE ENGINE (CRITICAL):
            - Before generating SVG paths, mathematically calculate the exact (x, y) coordinates for all points using Trigonometry (sine/cosine) and Geometry (Pythagorean theorem).
            - DO NOT guess coordinates. If you draw a tangent from an external point to a circle, mathematically ensure the line strictly starts at the point and ends EXACTLY on the circle's circumference.
            - There must be NO floating, broken, or disjointed lines. Lines must intersect perfectly at the calculated vertices.
            - Ensure angles visually match the math. A 90-degree angle MUST look perfectly perpendicular on the screen.
            
            DECISION LOGIC (For Student Mode):
            1. If it is a BASIC shape (triangle, circle, rectangle), return ONLY a valid JSON object.
               Example JSON format:
               {"shape": "triangle", "base": 6, "height": 4, "steps": "Step 1: Draw base.\\nStep 2: Draw height."}
            
            2. If it is a COMPLEX geometry or graph (or if you are in Teacher Mode), return ONLY raw SVG code.
               Example SVG format:
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">...</svg>
               
            3. OUT OF SCOPE / NO DIAGRAM NEEDED: If the question is not related to math/geometry, or does not logically require a diagram (e.g., "What is the capital of India?", "Write a poem", "Solve 2+2"), return ONLY this JSON object:
               {"error": true, "message": "⚠️ This question does not require a diagram or is out of scope."}
            
            STRICT RULES:
            - Never mix JSON and SVG.
            - Do not include markdown codeblocks (like \`\`\`json or \`\`\`xml) in your response, return ONLY the raw JSON string or raw SVG string.
            - Ensure JSON is perfectly valid and parsable.
            - 🛠️ ENGINEERING FIXES: 
                1. Text: Never replace the letter 'S' with '8'. Spell text correctly.
                2. ViewBox: Add +50px padding to the SVG viewBox so titles/borders are NEVER cut off.
                3. Centerlines: Use Chain Lines (long dash, short dash) for axis lines.
                4. Hidden Lines: Use Dashed Lines for components hidden inside other materials.
                5. Anti-Overlapping (CRITICAL): Text labels MUST NEVER overlap with lines. Use 'dx' and 'dy' SVG attributes to gently push text labels away from their exact geometric points. ALWAYS apply a white halo shield to ALL <text> tags so lines behind them become invisible. Example format: <text x="10" y="10" paint-order="stroke" stroke="white" stroke-width="4px" fill="black">A</text>

            ${modeInstruction}
        `;

        // 🚀 SDE LEVEL FEATURE: AUTO-RETRY LOGIC (Exponential Backoff)
        // Agar Google ka server busy (503) ho gaya, toh app crash hone ki jagah 
        // 3 baar khud try karega bina user ko bataye!
        const MAX_RETRIES = 3;
        let aiResponse = "";

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                console.log(`Gemini API Call (Attempt ${attempt}/3)... wait!`);
                const result = await model.generateContent(prompt);
                aiResponse = result.response.text();
                break; // Answer mil gaya, loop se bahar niklo!
            } catch (err) {
                console.error(`Attempt ${attempt} Failed:`, err.message);
                if (attempt === MAX_RETRIES) {
                    throw err; // 3 baar bhi nahi chala, ab final error dikhao
                }
                console.log("Google server busy hai, 2 second ruk ke wapas try kar rahe hain...");
                await new Promise(resolve => setTimeout(resolve, 2000)); // 2 sec delay
            }
        }

        // 🧹 Cleanup markdown ticks
        aiResponse = aiResponse.replace(/```json/gi, "").replace(/```svg/gi, "").replace(/```/g, "").trim();

        // 🛡️ SECURITY CHECK 1: Detect Truncated JSON (Aadha Pizza)
        if (aiResponse.startsWith("{") && !aiResponse.endsWith("}")) {
            return res.json({
                success: false,
                message: "<p style='color:#f59e0b;'>⚠️ Google Servers busy! Aadha answer aaya hai. Please click Generate again.</p>"
            });
        }

        // 🛡️ SECURITY CHECK 2: Fix Invalid JSON (Unescaped Newlines / Control Characters)
        // Agar Gemini ne JSON diya hai, toh use frontend ke liye 100% safe banana zaroori hai.
        if (aiResponse.startsWith("{") && aiResponse.endsWith("}")) {
            try {
                // Gemini kabhi kabhi string ke andar real newlines (Enter key) daal deta hai, 
                // jisse frontend ka JSON.parse fail ho jata hai. Hum unhe escape kar denge.
                let cleanJsonStr = aiResponse.replace(/\n/g, "\\n").replace(/\r/g, "");

                // Ek baar verify kar lete hain ki ab ye parse ho raha hai ya nahi
                JSON.parse(cleanJsonStr);

                // Agar pass ho gaya, toh ab frontend ko yahi clean string bhejenge
                aiResponse = cleanJsonStr;
            } catch (err) {
                console.error("JSON Repair Failed:", err);
            }
        }

        console.log("Gemini ne Answer bana diya! React ko bhej rahe hain..");
        res.json({
            success: true,
            message: aiResponse
        });
    } catch (error) {
        console.error("Error with Gemini:", error);
        // Extract real error message from Google
        const realError = error.message ? error.message.substring(0, 100) : "Unknown Server Error";

        res.json({
            success: false,
            message: `<p style='color:#dc2626; background: #fee2e2; padding: 10px; border-radius: 8px;'>⚠️ API Error: ${realError}...</p>`
        });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server Running On Port ${PORT}`);
});
