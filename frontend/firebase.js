import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
authDomain: "vertexaiproject-152e6.firebaseapp.com",
  projectId: "vertexaiproject-152e6",
  storageBucket: "vertexaiproject-152e6.firebasestorage.app",
  messagingSenderId: "575434875119",
  appId: "1:575434875119:web:681e1c64cae568493a7b1a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()