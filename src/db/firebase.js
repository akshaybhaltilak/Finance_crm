import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
   apiKey: "AIzaSyCekBXajLCZsii5OBvQHDeuDRCSIvwujO0",
  authDomain: "financecrm-7d402.firebaseapp.com",
  projectId: "financecrm-7d402",
  storageBucket: "financecrm-7d402.firebasestorage.app",
  messagingSenderId: "191975384573",
  appId: "1:191975384573:web:8dda1cbdf2ca9f16f4a594",
  databaseURL: "https://financecrm-7d402-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const storage = getStorage(app);

export { app, database, storage };