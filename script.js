
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDQ4kgqEX68i1jm59OeaiZMxzoOy3Y9WA0",
  authDomain: "esmiringhoy-3e1da.firebaseapp.com",
  projectId: "esmiringhoy-3e1da",
  storageBucket: "esmiringhoy-3e1da.firebasestorage.app",
  messagingSenderId: "264475212360",
  appId: "1:264475212360:web:e07c8fec3c278d3976367d",
  measurementId: "G-YE362HXMQ6"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// GOOGLE AUTHENTICATION
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// GOOGLE SITES LANDING PAGE
const LANDING_PAGE =
  "https://sites.google.com/view/eithel-d-pegarro/home";

// MESSAGE
function showMessage(text, type = "error") {
  const box = document.getElementById("message");

  if (!box) return;

  box.textContent = text;
  box.style.display = "block";
  box.style.color =
    type === "success" ? "#47734f" : "#a33d32";

  box.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}

// ERROR HANDLING
function getErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "This email already has an account. Please sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must be at least 6 characters.";

    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/user-not-found":
      return "No account was found with this email.";

    case "auth/wrong-password":
      return "Incorrect password. Please try again.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup.";

    case "auth/unauthorized-domain":
      return "This Vercel domain is not authorized in Firebase.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase.";

    default:
      return "Unable to continue: " + error.message;
  }
}

// BUTTON LOADING
function setLoading(button, loading, text) {
  if (!button) return;

  button.disabled = loading;
  button.textContent = loading ? "PLEASE WAIT..." : text;
}

// PERSISTENCE
const rememberMe = document.getElementById("rememberMe");

await setPersistence(
  auth,
  rememberMe && !rememberMe.checked
    ? browserSessionPersistence
    : browserLocalPersistence
);

// REMEMBER ME SETTING
rememberMe?.addEventListener("change", async () => {
  try {
    await setPersistence(
      auth,
      rememberMe.checked
        ? browserLocalPersistence
        : browserSessionPersistence
    );
  } catch (error) {
    showMessage(getErrorMessage(error));
  }
});

// ======================================
// CREATE ACCOUNT
// ======================================

const signupForm = document.getElementById("signupForm");

signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fullname =
    document.getElementById("fullname").value.trim();

  const email =
    document.getElementById("signupEmail").value.trim();

  const password =
    document.getElementById("signupPassword").value;

  const confirmPassword =
    document.getElementById("confirmPassword").value;

  const button = document.getElementById("signupBtn");

  if (!fullname || !email || !password || !confirmPassword) {
    showMessage("Please complete all fields.");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Passwords do not match.");
    return;
  }

  setLoading(button, true, "CREATE ACCOUNT");

  try {
    const credential =
      await createUserWithEmailAndPassword(auth, email, password);

    await updateProfile(credential.user, {
      displayName: fullname
    });

    showMessage(
      "Welcome to ÉCLAT BEAUTY! Redirecting...",
      "success"
    );

    window.location.replace(LANDING_PAGE);

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(button, false, "CREATE ACCOUNT");
  }
});

// ======================================
// SIGN IN
// ======================================

const signinForm = document.getElementById("signinForm");

signinForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email =
    document.getElementById("signinEmail").value.trim();

  const password =
    document.getElementById("signinPassword").value;

  const button = document.getElementById("signinBtn");

  if (!email || !password) {
    showMessage("Please enter your email and password.");
    return;
  }

  setLoading(button, true, "SIGN IN");

  try {
    const persistence = rememberMe && !rememberMe.checked
      ? browserSessionPersistence
      : browserLocalPersistence;

    await setPersistence(auth, persistence);

    await signInWithEmailAndPassword(auth, email, password);

    showMessage("Welcome back! Redirecting...", "success");

    window.location.replace(LANDING_PAGE);

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(button, false, "SIGN IN");
  }
});

// ======================================
// GOOGLE SIGN IN / SIGN UP
// ======================================

async function googleLogin(button) {
  setLoading(button, true, "CONTINUE WITH GOOGLE");

  try {
    const persistence = rememberMe && !rememberMe.checked
      ? browserSessionPersistence
      : browserLocalPersistence;

    await setPersistence(auth, persistence);

    await signInWithPopup(auth, googleProvider);

    showMessage("Google authentication successful!", "success");

    window.location.replace(LANDING_PAGE);

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(button, false, "CONTINUE WITH GOOGLE");
  }
}

document.getElementById("googleSignup")
  ?.addEventListener("click", function () {
    googleLogin(this);
  });

document.getElementById("googleSignin")
  ?.addEventListener("click", function () {
    googleLogin(this);
  });

// ======================================
// FORGOT PASSWORD
// ======================================

const forgotPassword =
  document.getElementById("forgotPassword");

forgotPassword?.addEventListener("click", async (event) => {
  event.preventDefault();

  const email =
    document.getElementById("signinEmail").value.trim();

  if (!email) {
    showMessage("Please enter your email address first.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage(
      "Password reset instructions have been sent to your email.",
      "success"
    );

  } catch (error) {
    showMessage(getErrorMessage(error));
  }
});
