// User state navbar + login
const updateUserState = function () {
  const userEmail = localStorage.getItem("userEmail");
  const userState = document.getElementById("user-state");
  const loginStatus = document.getElementById("login-status");

  if (userState) {
    if (userEmail) {
      userState.textContent = "Logged in: " + userEmail;
    } else {
      userState.textContent = "Not logged in";
    }
  }

  if (loginStatus) {
    if (userEmail) {
      loginStatus.textContent = "Logged in as " + userEmail;
    } else {
      loginStatus.textContent = "Not logged in";
    }
  }
};

updateUserState();

// Login form
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPwd = document.getElementById("login-password");
const loginMsg = document.getElementById("login-message");

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = loginEmail.value.trim();
    const pwd = loginPwd.value;
    if (!email.includes("@") || pwd.length < 6) {
      loginMsg.textContent = "Enter a valid email and a password of at least 6 characters.";
    } else {
      localStorage.setItem("userEmail", email);
      console.log(`User logged in: ${email}`);
      loginMsg.textContent = "Login successful!";
      updateUserState();
      loginForm.reset();
    }
  });
}

const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", (event) => {
    localStorage.removeItem("userEmail");
    updateUserState();
    if (loginMsg) {
      loginMsg.textContent = "You have been logged out.";
    }
  });
}

// Profile form
const profileForm = document.getElementById("profile-form");
const athleteName = document.getElementById("athlete-name");
const athleteWeight = document.getElementById("athlete-weight");
const athleteGoal = document.getElementById("athlete-goal");
const profileMessage = document.getElementById("profile-message");

if (profileForm) {
  const userProfile = localStorage.getItem("userProfile");
  if (userProfile) {
    const userProfileObj = JSON.parse(userProfile);
    athleteName.value = userProfileObj.name;
    athleteWeight.value = userProfileObj.weight;
    athleteGoal.value = userProfileObj.goal;
  }
  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = athleteName.value.trim();
    const weight = Number(athleteWeight.value);
    const goal = Number(athleteGoal.value);
    if (name === "" || Number.isNaN(weight) || weight < 30 || weight > 250 || Number.isNaN(goal) || goal < 1 || goal > 7) {
      profileMessage.textContent = "Please enter a valid name, weight (30-250 kg), and weekly goal (1-7 days).";
    } else {
      const newProfile = {
        name: name,
        weight: weight,
        goal: goal,
      };
      localStorage.setItem("userProfile", JSON.stringify(newProfile));
      console.log("Profile saved: ", newProfile);
      profileMessage.textContent = "Profile saved successfully!";
    }
  });
}
