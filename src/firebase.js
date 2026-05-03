import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAY7fgwciA5a2Y6-PFZjE_bm4Gyagd9bGg",
  authDomain: "paysupplier.firebaseapp.com",
  projectId: "paysupplier",
  storageBucket: "paysupplier.firebasestorage.app",
  messagingSenderId: "19027542762",
  appId: "1:19027542762:web:0dd7cd73c606664de40d93"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const githubProvider = new GithubAuthProvider();
// Note: GitHub doesn't have a direct equivalent to 'prompt: select_account' in the same way Google does,
// but we can add params to force re-auth if needed.
githubProvider.setCustomParameters({
  allow_signup: 'false'
});

export default app;
