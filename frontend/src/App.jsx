/* ==========================================
   PART 1 : IMPORT REACT TOOLS
   ==========================================

   WHY?
   React ke Hooks ko use karne ke liye.

   EXAMPLE
   Jaise toolbox se screwdriver nikalna.

   TECHNICAL
   useState Hook reactive state create karta hai.
========================================== */

import { useState } from "react";


/* ==========================================
   PART 2 : MAIN COMPONENT
   ==========================================

   WHY?
   Ye hamara complete webpage hai.

   EXAMPLE
   Dukaan ka Main Hall

   TECHNICAL
   Function Component JSX return karta hai.
========================================== */

function App() {

    /* ==========================================
       PART 3 : STATE BOXES
       ==========================================

       WHY?
       Screen pe badalne wali values ko store karna.

       question → User Input
       reply    → Backend Response
       loading  → Request Status

       TECHNICAL
       useState() React Fiber me state slot banata hai.
    ========================================== */

    const [question, setQuestion] = useState("");
    const [reply,    setReply]    = useState("");
    const [loading,  setLoading]  = useState(false);


    /* ==========================================
       PART 4 : HANDLE BUTTON CLICK
       ==========================================

       WHY?
       Backend ko Question bhejna.

       EXAMPLE
       Customer order kitchen me bhejna.

       TECHNICAL
       async/await asynchronous network request handle karta hai.
    ========================================== */

    async function handleGenerate() {

        // Empty Question mat bhejo
        if (!question) return;

        // Button Disable
        setLoading(true);

        try {

            /* ==========================================
               fetch()
               ==========================================

               WHY?
               Backend se communicate karna.

               WHY POST not GET?
               GET = sirf data mangna, body nahi hoti.
               POST = data bhejna — question body me safe.

               WHY JSON.stringify?
               fetch body me sirf String ja sakti hai, Object nahi.

               WHY "Content-Type":"application/json"?
               Express ko batao — body JSON hai.
               Tabhi express.json() parse karega req.body me.

               TECHNICAL
               Browser HTTP POST request bhejta hai.
            ========================================== */

            const res = await fetch(
                "http://localhost:5000/api/generate",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        question: question
                    })
                }
            );

            /* ==========================================
               RESPONSE PARSE
               ==========================================

               WHY await res.json()?
               res.json() bhi Promise hai — time lagta hai.
               Bina await — Promise {pending} milega, data nahi.

               TECHNICAL
               res.json() → JSON String → JavaScript Object (Heap me)
            ========================================== */

            const data = await res.json();

            // Screen Update — Fiber slot → Re-render → UI
            setReply(data.message);

        }

        catch (error) {

            // Server band ho ya internet cut — app crash nahi hogi
            setReply("Server se connect nahi hua!");

        }

        finally {

            // finally = Chahe try ho ya catch — ye HAMESHA chalega
            // WHY finally not after try/catch:
            // Agar catch me bhi error aaye — setLoading tab bhi chalega
            setLoading(false);

        }

    }


    /* ==========================================
       PART 5 : JSX UI
       ==========================================

       WHY?
       Browser pe UI dikhana.

       TECHNICAL
       JSX → React.createElement()
       → Virtual DOM
       → Real DOM
    ========================================== */

    return (

        <div style={{ padding: "50px", textAlign: "center", fontFamily: "sans-serif" }}>

            <h1>Math Diagram Generator</h1>

            {/* CONTROLLED INPUT
                value    = React State → Input me dikhao
                onChange = Input → React State update karo
                WHY controlled: React aur UI hamesha sync */}
            <input
                type="text"
                placeholder="Math ka Question likho..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                style={{ width: "320px", padding: "12px", fontSize: "16px", borderRadius: "8px" }}
            />

            {/* BUTTON
                onClick  = handleGenerate chalao
                disabled = Double click se double request nahi */}
            <button
                onClick={handleGenerate}
                disabled={loading}
                style={{
                    padding: "12px 24px",
                    marginLeft: "10px",
                    fontSize: "16px",
                    cursor: "pointer",
                    borderRadius: "8px",
                    background: loading ? "#888" : "#4CAF50",
                    color: "white",
                    border: "none"
                }}
            >
                {loading ? "Generating..." : "Generate Diagram 🚀"}
            </button>

            {/* CONDITIONAL RENDER
                reply && = Sirf tab dikhao jab reply aaya ho
                WHY: Shuru me reply="" — empty tag mat dikhao */}
            {reply && (
                <p style={{ marginTop: "30px", fontSize: "18px", color: "#333" }}>
                    <strong>{reply}</strong>
                </p>
            )}

        </div>

    );

}


/* ==========================================
   PART 6 : EXPORT

   WHY?
   main.jsx ko App Component dena.

   TECHNICAL
   Default Export — is file ka ek hi main component hai.
========================================== */

export default App;
