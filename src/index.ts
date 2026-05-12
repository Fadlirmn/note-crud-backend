import express from "express";
import cors from "cors";
import * as admin from "firebase-admin";
import { db } from "./db";
import cron from "node-cron";

const app = express()
const port = 3000;

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

const COLLECTION_NAME = "notes";
const LOGS_COLLECTION = "system_logs";

// --- Scheduled Task (CRON) ---
cron.schedule("0 0 * * *", async () => {
    try {
        console.log("Running daily activity log...");
        await db.collection(LOGS_COLLECTION).add({
            type: "activity_ping",
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            message: "Automatic activity log to keep project active"
        });
        console.log("Daily log added successfully.");
    } catch (err) {
        console.error("Failed to add daily log:", err);
    }
});

// Startup log
const initialLog = async () => {
    try {
        await db.collection(LOGS_COLLECTION).add({
            type: "startup_ping",
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            message: "Server started/restarted"
        });
    } catch (err) {
        console.error("Startup log failed:", err);
    }
};
initialLog();

/*create note*/
app.post("/notes", async(req,res)=>{
    try{
        const {title, note, color} = req.body
        if (!title && !note){
            return res.status(400).json({error:"title or note required!!!"})
        }
        
        const docRef = await db.collection(COLLECTION_NAME).add({
            title: title || "",
            note: note || "",
            color: color || "transparent",
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const docSnap = await docRef.get();
        res.json({ id: docSnap.id, ...docSnap.data() });

    }catch(err){
        console.error("ERROR FIREBASE INSERT: ", err)
        res.status(500).json({error:"insert failed"})
    }
})

/*Read note */
app.get("/notes", async(_req,res)=>{
    try {
        const snapshot = await db.collection(COLLECTION_NAME).orderBy("createdAt", "desc").get();
        const notes = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        res.json(notes)
    } catch (err) {
        console.error("ERROR FIREBASE GET: ", err)
        res.status(500).json({error: "fetch failed"})
    }
})

/**update */
app.put("/notes/:id", async(req,res)=>{
    try {
        const {id} = req.params
        const {title, note, color} = req.body

        const docRef = db.collection(COLLECTION_NAME).doc(id);
        await docRef.update({
            title,
            note,
            color,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        res.json({message:"note has updated!!!"})
    } catch (err) {
        console.error("ERROR FIREBASE UPDATE: ", err)
        res.status(500).json({error: "update failed"})
    }
})

/**delete */
app.delete("/notes/:id", async(req,res)=>{
    try {
        const {id} = req.params
        await db.collection(COLLECTION_NAME).doc(id).delete();
        res.json({message:"note has DELETED!!!"})
    } catch (err) {
        console.error("ERROR FIREBASE DELETE: ", err)
        res.status(500).json({error: "delete failed"})
    }
})

app.get("/", (_req,res)=>{
    res.json({message:"Firebase API Running!!"})
})

app.listen(port,()=>{
    console.log(`server running at http://localhost:${port}`)
})