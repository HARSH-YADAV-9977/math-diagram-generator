/* ==========================================
   PART 1 : IMPORT LIBRARIES
   ==========================================
   WHY?
   Express aur CORS ko project me use karne ke liye import kar rahe hain.

   EXAMPLE
   Jaise toolbox se tools nikalna.

   WHY EXPRESS NOT PLAIN NODE?
   Node.js = Engine (sab manually banana padta)
   Express = Ready-made Car (routing, parsing sab ready)

   TECHNICAL
   require() module ko disk se load karke Heap me rakhta hai.
   Baar baar call karo — require.cache se milega, disk nahi jayega.

   INTERVIEW Q: require() dubara call se module dubara load hota hai?
   Answer: Nahi. Pehli baar Heap me load, baad me cache se milta hai.
========================================== */

const express = require("express");
const cors    = require("cors");


/* ==========================================
   PART 2 : CREATE SERVER
   ==========================================
   WHY?
   Express sirf blueprint hai.
   express() se actual server object banta hai.

   EXAMPLE
   Recipe Book (express) → Actual Pizza Shop (app)

   TECHNICAL
   express() Heap me Application Object return karta hai:
   { get(), post(), use(), listen(), _router: { stack: [] } }

   Stack me 'app' sirf us Heap Object ka address hai.
========================================== */

const app = express();


/* ==========================================
   PART 3 : MIDDLEWARE
   ==========================================
   WHY?
   Request ko route tak pahunchne se pehle process karna.

   EXAMPLE
   Airport Security — Pehle check, phir flight.
   Request → Middleware → Route

   TECHNICAL
   app.use() middleware ko router.stack me push karta hai.
   Har request un sab se guzarti hai pehle.

   cors():
   React (5173) aur Backend (5000) alag ports → Browser block karta hai.
   cors() bolta hai: "React ko andar aane do."
   INTERVIEW: CORS full form? Cross Origin Resource Sharing.

   express.json():
   React JSON String bhejta hai body me.
   express.json() use String ko JS Object me convert karta hai.
   Bina iske req.body = undefined — CRASH!
========================================== */

app.use(cors());          // React ko request bhejne ki permission
app.use(express.json());  // JSON String → JavaScript Object (req.body ke liye)


/* ==========================================
   PART 4 : TEST ROUTE
   ==========================================
   WHY?
   Check karna ki server chal raha hai ya nahi.

   EXAMPLE
   Dukaan ke bahar "OPEN" board.

   TECHNICAL
   GET "/" route router.stack me register hota hai.
   Callback tab chalta hai jab actual GET request aaye — abhi nahi.
========================================== */

app.get("/", (req, res) => {
    res.send("Server Chal Raha Hai");
});


/* ==========================================
   PART 5 : MAIN API ROUTE
   ==========================================
   WHY?
   React se question receive karna aur response dena.
   Ye hamara main bridge hai — React yahan POST karega.

   WHY POST not GET?
   GET = sirf data mangna (body nahi hoti)
   POST = data bhejna — question string body me safe rahti hai

   WHY res.json() not res.send()?
   res.json() = Content-Type: application/json auto set karta hai
   React ka fetch() ise seedha samajhta hai

   TECHNICAL
   req.body.question = express.json() ne JSON ko Object banaya,
   ab us Object ki 'question' property padh rahe hain.
========================================== */

app.post("/api/generate", (req, res) => {

    const question = req.body.question;  // React ne jo bheja

    console.log("React ne bheja:", question);

    res.json({
        success: true,
        message: "Backend ko mila : " + question
    });

});


/* ==========================================
   PART 6 : START SERVER
   ==========================================
   WHY?
   Jab tak listen() nahi, server koi request nahi sunega.

   EXAMPLE
   Dukaan ban gayi — lekin shutter band hai.
   listen() = Shutter khol do.

   TECHNICAL
   Node → libuv → Windows Kernel → Port 5000 lock
   Ab koi bhi localhost:5000 pe aaye → Node Event Loop ko milega.
   Callback tab chalta hai jab OS ne port confirm kiya — tab console print hoga.
========================================== */

app.listen(5000, () => {
    console.log("Server Running On Port 5000");
});
