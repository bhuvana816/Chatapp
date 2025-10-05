import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from "firebase/auth";
import { 
  getFirestore, 
  setDoc, 
  doc 
} from "firebase/firestore";
import { getStorage } from "firebase/storage";   // 👈 add this
import { toast } from "react-toastify";

const firebaseConfig = {
  apiKey: "AIzaSyBt-I3YWO0GF_cOzXkT_Bd1Hwu5hvZAjiA",
  authDomain: "chata-app-gs.firebaseapp.com",
  projectId: "chata-app-gs",
  storageBucket: "chata-app-gs.appspot.com",
  messagingSenderId: "513056353285",
  appId: "1:513056353285:web:6eadb2f6be85b7b5c6c06c",
  measurementId: "G-9TG8LL08SQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);   // 👈 now you have storage

// SIGNUP
const signup = async (username, email, password) => {
  try {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    const user = res.user;

    // Save user details in Firestore
    await setDoc(doc(db, "users", user.uid), {
      id: user.uid,
      username: username.toLowerCase(),
      email,
      name: "",
      avatar: "",
      bio: "Hey, there I am using chat app",
      lastSeen: Date.now(),
    });

    // Create empty chat structure
    await setDoc(doc(db, "chats", user.uid), {
      chatData: [],
    });

    toast.success("Signup successful 🎉");
  } catch (error) {
    console.log(error);
    toast.error(error.code.split("/")[1].split("-").join(" "));
  }
};

// LOGIN
const login = async (email, password) => {
  try {
    const res = await signInWithEmailAndPassword(auth, email, password);
    toast.success("Login successful 🎉");
    return res.user;
  } catch (error) {
    console.log(error);
    toast.error(error.code.split("/")[1].split("-").join(" "));
  }
};

// LOGOUT
const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.log(error);
    toast.error(error.code.split("/")[1].split("-").join(" "));
  }
};

export { signup, login, auth, db, storage, logout };
