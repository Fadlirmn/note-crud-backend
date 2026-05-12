import express from "express";
import cors from "cors";
import * as admin from "firebase-admin";
import { db } from "./db";
import cron from "node-cron";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import "dotenv/config";
import { authenticateToken } from "./middleware/auth";

const app = express()
const port = 3000;

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-access-token-key";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your-super-secret-refresh-token-key";

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

const COLLECTION_NAME = "notes";
const LOGS_COLLECTION = "system_logs";
const USERS_COLLECTION = "users";

// --- Auth Routes ---

app.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password required" });
        }

        const userRef = db.collection(USERS_COLLECTION).where("email", "==", email);
        const snapshot = await userRef.get();
        if (!snapshot.empty) {
            return res.status(400).json({ error: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await db.collection(USERS_COLLECTION).add({
            email,
            password: hashedPassword,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });

        res.json({ message: "User registered successfully", userId: newUser.id });
    } catch (err) {
        console.error("REGISTER ERROR:", err);
        res.status(500).json({ error: "Registration failed" });
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const snapshot = await db.collection(USERS_COLLECTION).where("email", "==", email).limit(1).get();

        if (snapshot.empty) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const userDoc = snapshot.docs[0];
        const user = userDoc.data();

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const userId = userDoc.id;
        const accessToken = jwt.sign({ userId, email: user.email }, JWT_SECRET, { expiresIn: '4h' });
        const refreshToken = jwt.sign({ userId, email: user.email }, JWT_REFRESH_SECRET, { expiresIn: '7d' });

        res.json({ accessToken, refreshToken, user: { email: user.email, id: userId } });
    } catch (err) {
        console.error("LOGIN ERROR:", err);
        res.status(500).json({ error: "Login failed" });
    }
});

app.post("/refresh-token", async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ error: "Refresh token required" });

    jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err: any, user: any) => {
        if (err) return res.status(403).json({ error: "Invalid refresh token" });

        const accessToken = jwt.sign({ userId: user.userId, email: user.email }, JWT_SECRET, { expiresIn: '4h' });
        const newRefreshToken = jwt.sign({ userId: user.userId, email: user.email }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
        
        res.json({ accessToken, refreshToken: newRefreshToken });
    });
});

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
app.post("/notes", authenticateToken, async(req: any,res)=>{
    try{
        const {title, note, color} = req.body
        const userId = req.user.userId;

        if (!title && !note){
            return res.status(400).json({error:"title or note required!!!"})
        }
        
        const docRef = await db.collection(COLLECTION_NAME).add({
            title: title || "",
            note: note || "",
            color: color || "transparent",
            userId: userId,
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
app.get("/notes", authenticateToken, async(req: any,res)=>{
    try {
        const userId = req.user.userId;
        const snapshot = await db.collection(COLLECTION_NAME)
            .where("userId", "==", userId)
            .orderBy("createdAt", "desc")
            .get();
            
        const notes = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        res.json(notes)
    } catch (err: any) {
        console.error("ERROR FIREBASE GET: ", err)
        res.status(500).json({ error: err.message || "fetch failed" })
    }
})

/**update */
app.put("/notes/:id", authenticateToken, async(req: any,res)=>{
    try {
        const {id} = req.params
        const {title, note, color} = req.body
        const userId = req.user.userId;

        const docRef = db.collection(COLLECTION_NAME).doc(id);
        const doc = await docRef.get();

        if (!doc.exists || doc.data()?.userId !== userId) {
            return res.status(403).json({ error: "Unauthorized or note not found" });
        }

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
app.delete("/notes/:id", authenticateToken, async(req: any,res)=>{
    try {
        const {id} = req.params
        const userId = req.user.userId;

        const docRef = db.collection(COLLECTION_NAME).doc(id);
        const doc = await docRef.get();

        if (!doc.exists || doc.data()?.userId !== userId) {
            return res.status(403).json({ error: "Unauthorized or note not found" });
        }

        await docRef.delete();
        res.json({message:"note has DELETED!!!"})
    } catch (err) {
        console.error("ERROR FIREBASE DELETE: ", err)
        res.status(500).json({error: "delete failed"})
    }
})

app.get("/migrate-notes", authenticateToken, async (req: any, res) => {
    try {
        const userId = req.user.userId;
        const snapshot = await db.collection(COLLECTION_NAME).get();
        let count = 0;

        const batch = db.batch();
        snapshot.forEach(doc => {
            if (!doc.data().userId) {
                batch.update(doc.ref, { userId: userId });
                count++;
            }
        });

        await batch.commit();
        res.json({ message: `Successfully migrated ${count} notes to user ${userId}` });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

app.get("/debug-db", async (req, res) => {
    try {
        const snapshot = await db.collection(COLLECTION_NAME).get();
        const usersSnapshot = await db.collection(USERS_COLLECTION).get();
        res.json({
            notesCount: snapshot.size,
            usersCount: usersSnapshot.size,
            collectionName: COLLECTION_NAME
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

app.get("/", (_req,res)=>{
    res.json({message:"Firebase API Running!!"})
})

app.listen(port,()=>{
    console.log(`server running at http://localhost:${port}`)
})