
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* FIREBASE CONFIGURATION */

const firebaseConfig = {
  apiKey: "AIzaSyDQ4kgqEX68i1jm59OeaiZMxzoOy3Y9WA0",
  authDomain: "esmiringhoy-3e1da.firebaseapp.com",
  projectId: "esmiringhoy-3e1da",
  storageBucket: "esmiringhoy-3e1da.firebasestorage.app",
  messagingSenderId: "264475212360",
  appId: "1:264475212360:web:e07c8fec3c278d3976367d",
  measurementId: "G-YE362HXMQ6"
};

/* INITIALIZE FIREBASE */

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

provider.setCustomParameters({
  prompt: "select_account"
});

/* ELEMENTS */

const signupForm = document.getElementById("signupForm");
const signupBtn = document.getElementById("signupBtn");
const googleSignup = document.getElementById("googleSignup");
const message = document.getElementById("message");

const fullname = document.getElementById("fullname");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

/* SETTINGS */

const HOME_URL =
  "https://sites.google.com/view/eithel-d-pegarro/home";

/* MESSAGE HANDLER */

function showMessage(text, type = "error") {
  message.textContent = text;

  message.style.color =
    type === "success" ? "#c6a978" : "#e5a19a";
}

/* LOADING STATE */

function setLoading(button, loading, originalText) {
  button.disabled = loading;
  button.textContent = loading ? "PLEASE WAIT..." : originalText;
}

/* REDIRECT AFTER SUCCESSFUL SIGNUP */

function redirectHome() {
  showMessage(
    "Welcome to ÉCLAT! Your account is ready. Redirecting...",
    "success"
  );

  document.body.classList.add("page-leaving");

  setTimeout(() => {
    window.location.replace(HOME_URL);
  }, 1500);
}

/* EMAIL AND PASSWORD SIGNUP */

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = fullname.value.trim();
  const userEmail = email.value.trim();
  const userPassword = password.value;
  const confirm = confirmPassword.value;

  if (!name || !userEmail || !userPassword || !confirm) {
    showMessage("Please complete all fields.");
    return;
  }

  if (userPassword.length < 6) {
    showMessage("Your password must contain at least 6 characters.");
    return;
  }

  if (userPassword !== confirm) {
    showMessage("Your passwords do not match.");
    confirmPassword.focus();
    return;
  }

  setLoading(signupBtn, true, "CREATE ACCOUNT");
  showMessage("");

  try {
    const userCredential =
      await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

    await updateProfile(userCredential.user, {
      displayName: name
    });

    redirectHome();

  } catch (error) {
    console.error("Signup error:", error);

    const errors = {
      "auth/email-already-in-use":
        "An account already exists with this email. Please sign in instead.",

      "auth/invalid-email":
        "Please enter a valid email address.",

      "auth/weak-password":
        "Please choose a stronger password.",

      "auth/network-request-failed":
        "Network error. Please check your connection.",

      "auth/operation-not-allowed":
        "Email signup is not enabled in Firebase Authentication."
    };

    showMessage(
      errors[error.code] ||
      "Unable to create your account. Please try again."
    );

    setLoading(signupBtn, false, "CREATE ACCOUNT");
  }
});

/* GOOGLE SIGNUP */

googleSignup.addEventListener("click", async () => {

  setLoading(googleSignup, true, "Continue with Google");
  showMessage("");

  try {
    const result = await signInWithPopup(auth, provider);

    console.log("Google account:", result.user.email);

    redirectHome();

  } catch (error) {
    console.error("Google signup error:", error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",

      "auth/popup-blocked":
        "Your browser blocked the Google popup. Please allow popups and try again.",

      "auth/unauthorized-domain":
        "This website domain is not authorized in Firebase.",

      "auth/account-exists-with-different-credential":
        "An account already exists with this email using another sign-in method."
    };

    showMessage(
      errors[error.code] ||
      "Google signup failed. Please try again."
    );

    setLoading(googleSignup, false, "Continue with Google");
  }
});
