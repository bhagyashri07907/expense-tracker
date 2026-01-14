// ================== INPUT ELEMENTS (SAFE) ==================
const resetEmail = document.getElementById("resetEmail");
const newPassword = document.getElementById("newPassword");

const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

// ================== SIGNUP ==================
function signup() {
  const name = signupName.value.trim();
  const email = signupEmail.value.trim();
  const password = signupPassword.value.trim();

  if (!name || !email || !password) {
    alert("All fields required");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];

  if (users.find(u => u.email === email)) {
    alert("User already exists");
    return;
  }

  users.push({ name, email, password });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Account created! Please login.");
  window.location.href = "login.html";
}

// ================== LOGIN ==================
function login() {
  const email = loginEmail.value.trim();
  const password = loginPassword.value.trim();

  const users = JSON.parse(localStorage.getItem("users")) || [];

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    alert("Invalid credentials");
    return;
  }

  localStorage.setItem("loggedInUser", JSON.stringify(user));
  window.location.href = "index.html";
}

// ================== RESET PASSWORD ==================
function resetPassword() {
  if (!resetEmail || !newPassword) return;

  const email = resetEmail.value.trim();
  const password = newPassword.value.trim();

  if (!email || !password) {
    alert("All fields required");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const userIndex = users.findIndex(u => u.email === email);

  if (userIndex === -1) {
    alert("No account found with this email");
    return;
  }

  users[userIndex].password = password;
  localStorage.setItem("users", JSON.stringify(users));

  alert("Password reset successful. Please login.");
  window.location.href = "login.html";
}

// ================== EMAIL VALIDATION (SAFE) ==================
if (resetEmail) {
  const resetBtn = document.querySelector("button");

  resetEmail.addEventListener("input", () => {
    if (resetBtn) {
      resetBtn.disabled = !resetEmail.value.includes("@");
    }
  });
}



const togglePassword = document.getElementById("togglePassword");

if (togglePassword && newPassword) {
  togglePassword.addEventListener("click", () => {
    if (newPassword.type === "password") {
      newPassword.type = "text";
      togglePassword.textContent = "🙈";
    } else {
      newPassword.type = "password";
      togglePassword.textContent = "👁";
    }
  });
}

// ================== PASSWORD STRENGTH ==================
const strengthText = document.getElementById("passwordStrength");

if (newPassword && strengthText) {
  newPassword.addEventListener("input", () => {
    const value = newPassword.value;

    let strength = 0;

    if (value.length >= 6) strength++;
    if (/[A-Z]/.test(value)) strength++;
    if (/[0-9]/.test(value)) strength++;
    if (/[@$!%*?&]/.test(value)) strength++;

    if (value.length === 0) {
      strengthText.textContent = "";
      strengthText.className = "strength-text";
    } 
    else if (strength <= 1) {
      strengthText.textContent = " Weak password";
      strengthText.className = "strength-text strength-weak";
    } 
    else if (strength === 2 || strength === 3) {
      strengthText.textContent = "g Medium strength";
      strengthText.className = "strength-text strength-medium";
    } 
    else {
      strengthText.textContent = "Strong password";
      strengthText.className = "strength-text strength-strong";
    }
  });
}
