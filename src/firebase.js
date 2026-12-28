import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCfuwkHEl2IhsvHel460NZSam9mNUE71EQ",
  authDomain: "dailynest-a46ae.firebaseapp.com",
  projectId: "dailynest-a46ae",
  storageBucket: "dailynest-a46ae.firebasestorage.app",
  messagingSenderId: "1019440906780",
  appId: "1:1019440906780:web:fc63ac1afcb2fb547b15d9",
  measurementId: "G-QJXNRE2R0D"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);