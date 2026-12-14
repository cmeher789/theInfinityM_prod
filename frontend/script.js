// script.js - Handles form submissions to Flask backend API

const API_BASE = "http://127.0.0.1:5000/api"; // Adjust if backend runs elsewhere

/**
 * Generic helper to POST JSON data and handle response
 */
async function postJSON(endpoint, data) {
  const response = await fetch(`${API_BASE}/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
    credentials: "include", // allow cookies if any
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Request failed");
  }
  return result;
}

/** Signup form handler */
document.addEventListener("DOMContentLoaded", () => {
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(signupForm);
      const payload = {
        full_name: formData.get("full_name"),
        email: formData.get("email"),
        password: formData.get("password"),
        gender: formData.get("gender"),
        dob: formData.get("dob"),
      };
      try {
        const res = await postJSON("signup", payload);
        alert("Signup successful! Please sign in.");
        window.location.href = "signin.html";
      } catch (err) {
        alert(err.message);
      }
    });
  }

  const signinForm = document.getElementById("signinForm");
  if (signinForm) {
    signinForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(signinForm);
      const payload = {
        email: formData.get("email"),
        password: formData.get("password"),
      };
      try {
        const res = await postJSON("signin", payload);
        // store token if returned
        if (res.access_token) {
          localStorage.setItem("token", res.access_token);
        }
        alert("Signed in!");
        window.location.href = "dashboard.html";
      } catch (err) {
        alert(err.message);
      }
    });
  }
});
