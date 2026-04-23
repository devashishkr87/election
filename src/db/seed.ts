import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, writeBatch } from "firebase/firestore";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.resolve(__dirname, "../../firebase-applet-config.json");
const config = JSON.parse(readFileSync(configPath, "utf8"));

const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

const states = ["Maharashtra", "Karnataka"];
const constituencies: Record<string, string[]> = {
  "Maharashtra": ["Mumbai South", "Pune"],
  "Karnataka": ["Bangalore Central", "Mysore"]
};

const parties = ["Democratic Front", "National Union", "Green Party"];

const manifestos = [
  {
    party: "Democratic Front",
    summary: {
      economy: "Focus on industrial growth and tax reforms.",
      education: "Universal primary education and improved teacher training.",
      healthcare: "Affordable healthcare clinics in every rural district."
    }
  },
  {
    party: "National Union",
    summary: {
      economy: "Strengthening small businesses and local markets.",
      education: "Digital literacy and vocational training programs.",
      healthcare: "Modernizing state hospitals and emergency services."
    }
  },
  {
    party: "Green Party",
    summary: {
      economy: "Transition to a circular economy and green jobs.",
      education: "Eco-education and sustainable living skills.",
      healthcare: "Focus on preventative care and clean air initiatives."
    }
  }
];

async function seed() {
  console.log("Seeding candidates...");

  const collections = ["candidates", "manifestos", "candidatePositions"];
  for (const collName of collections) {
    const snap = await getDocs(collection(db, collName));
    const batch = writeBatch(db);
    snap.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }

  for (const m of manifestos) {
    await addDoc(collection(db, "manifestos"), m);
  }

  let count = 0;
  for (const state of states) {
    for (const constituency of constituencies[state]) {
      for (let i = 0; i < 3; i++) {
        const party = parties[i];
        const candidateData = {
          name: `Candidate ${count + 1}`,
          party,
          constituency,
          state,
          education: i % 2 === 0 ? "Post Graduate" : "Graduate",
          criminal_cases: i % 3,
          assets: (count + 1) * 50,
          liabilities: (count + 1) * 10,
          profile_image: ""
        };

        const candRef = await addDoc(collection(db, "candidates"), candidateData);
        
        await addDoc(collection(db, "candidatePositions"), {
          candidateId: candRef.id,
          scores: {
            economy: Math.floor(Math.random() * 5) + 1,
            education: Math.floor(Math.random() * 5) + 1,
            healthcare: Math.floor(Math.random() * 5) + 1,
            environment: Math.floor(Math.random() * 5) + 1
          }
        });
        count++;
      }
    }
  }

  console.log(`Done. ${count} candidates and positions inserted.`);
}

seed().catch(console.error);
