import * as admin from "firebase-admin";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const serviceAccountPath = path.join(process.cwd(), "serviceAccountKey.json");

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
    });
    console.log("Firebase Admin initialized with service account.");
  } catch (error) {
    console.error("Firebase Admin initialization failed. Make sure serviceAccountKey.json exists.");
    // Fallback to default credentials if needed, or just let it fail
    admin.initializeApp(); 
  }
}

export const db = admin.firestore();
