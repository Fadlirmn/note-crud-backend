const admin = require("firebase-admin");
const path = require("path");

const serviceAccountPath = path.join(process.cwd(), "serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccountPath),
});

const db = admin.firestore();

async function checkNotes() {
  const snapshot = await db.collection("notes").get();
  console.log(`Total notes found: ${snapshot.size}`);
  snapshot.forEach(doc => {
    console.log(`ID: ${doc.id}, Title: ${doc.data().title}, UserId: ${doc.data().userId || 'MISSING'}`);
  });
  process.exit(0);
}

checkNotes();
