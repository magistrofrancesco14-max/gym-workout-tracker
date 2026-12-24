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

// Shared localStorage helpers
const getWorkouts = function () {
  let workouts = [];
  const savedWorkouts = localStorage.getItem("workouts");
  if (savedWorkouts) {
    workouts = JSON.parse(savedWorkouts);
  }
  return workouts;
};

const saveWorkouts = function (workouts) {
  localStorage.setItem("workouts", JSON.stringify(workouts));
};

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
const profileSessions = document.getElementById("profile-sessions");
const profileVolume = document.getElementById("profile-volume");
const profileExercises = document.getElementById("profile-exercises");

if (profileForm) {
  const userProfile = localStorage.getItem("userProfile");
  if (userProfile) {
    const userProfileObj = JSON.parse(userProfile);
    athleteName.value = userProfileObj.name;
    athleteWeight.value = userProfileObj.weight;
    athleteGoal.value = userProfileObj.goal;
  }

  const workouts = getWorkouts();
  profileExercises.textContent = workouts.length;
  let totalVolume = 0;
  for (let i = 0; i < workouts.length; i++) {
    if (workouts[i].completed === true) {
      totalVolume += workouts[i].sets * workouts[i].reps * workouts[i].weight;
    }
  }
  profileVolume.textContent = `${totalVolume} kg`;
  let completedSessions = 0;
  for (let d = 1; d <= 3; d++) {
    const dayItems = workouts.filter((workout) => workout.day === d);
    const dayCompleted = dayItems.filter((item) => item.completed === true);
    if (dayItems.length > 0 && dayCompleted.length === dayItems.length) {
      completedSessions += 1;
    }
  }
  profileSessions.textContent = completedSessions;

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

// Exercises
const exerciseSearch = document.getElementById("exercise-search");
const muscleFilter = document.getElementById("muscle-filter");
const resetFilters = document.getElementById("reset-filters");
const exercisesStatus = document.getElementById("exercises-status");
const exercisesList = document.getElementById("exercises-list");

if (exercisesList) {
  let exercises = [];
  function renderExercises(list) {
    exercisesList.textContent = "";
    if (list.length === 0) {
      exercisesStatus.textContent = "No exercises found.";
    } else {
      exercisesStatus.textContent = `Showing ${list.length} exercises`;
    }
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const article = document.createElement("article");
      article.classList.add("card");
      const heading3 = document.createElement("h3");
      heading3.textContent = item.name;
      article.appendChild(heading3);
      const span = document.createElement("span");
      span.classList.add("badge");
      span.textContent = item.category;
      article.appendChild(span);
      const p = document.createElement("p");
      p.textContent = `Equipment: ${item.equipment}`;
      article.appendChild(p);
      const select = document.createElement("select");
      select.classList.add("card-day-select");
      for (let d = 1; d <= 3; d++) {
        const option = document.createElement("option");
        option.value = d;
        option.textContent = `Day ${d}`;
        select.appendChild(option);
      }
      article.appendChild(select);
      const input = document.createElement("input");
      input.classList.add("card-weight-input");
      input.type = "number";
      input.min = 0;
      input.max = 500;
      input.step = 0.25;
      input.placeholder = "Starting weight (kg)";
      article.appendChild(input);

      const btn = document.createElement("button");
      btn.classList.add("btn", "add-exercise-btn");
      btn.textContent = `Add to Workout`;
      btn.type = "button";
      btn.dataset.id = item.id;
      article.appendChild(btn);
      exercisesList.appendChild(article);
    }
  }
  async function fetchExercises() {
    try {
      exercisesStatus.textContent = "Loading exercises...";
      const response = await fetch("https://wger.de/api/v2/exerciseinfo/?language=2&limit=50");

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      const data = await response.json();
      exercises = [];
      for (let i = 0; i < data.results.length; i++) {
        const rawExercise = data.results[i];
        let translate = null;
        for (let j = 0; j < rawExercise.translations.length; j++) {
          if (rawExercise.translations[j].language === 2) {
            translate = rawExercise.translations[j];
            break;
          }
        }
        if (translate !== null && translate.name.trim() !== "") {
          let categoryName = "Other";
          if (rawExercise.category && rawExercise.category.name) {
            categoryName = rawExercise.category.name;
          }
          let equipmentName = "Bodyweight";
          if (rawExercise.equipment && rawExercise.equipment.length > 0) {
            equipmentName = rawExercise.equipment[0].name;
          }
          const exercise = {
            id: rawExercise.id,
            name: translate.name.trim(),
            category: categoryName,
            equipment: equipmentName,
          };
          exercises.push(exercise);
        }
      }
      console.log(exercises.length, exercises[0]);
      renderExercises(exercises);
    } catch (error) {
      console.error("Error: ", error);
      exercisesStatus.textContent = "Failed to load exercises. Please try again.";
    }
  }
  fetchExercises();

  const filterExercises = function () {
    const searchText = exerciseSearch.value.trim().toLowerCase();
    const selectedMuscle = muscleFilter.value.toLowerCase();
    const filteredExercises = exercises.filter((exercise) => {
      const isName = exercise.name.toLowerCase().includes(searchText);
      const matchesMuscle = selectedMuscle === "" || exercise.category.toLowerCase() === selectedMuscle;
      return isName && matchesMuscle;
    });
    renderExercises(filteredExercises);
  };
  exerciseSearch.addEventListener("input", (event) => {
    filterExercises();
  });
  muscleFilter.addEventListener("change", () => {
    filterExercises();
  });
  resetFilters.addEventListener("click", (event) => {
    exerciseSearch.value = "";
    muscleFilter.value = "";

    filterExercises();
  });

  exercisesList.addEventListener("click", (event) => {
    const btn = event.target.closest(".add-exercise-btn");
    if (!btn) return;
    const exerciseId = Number(btn.dataset.id);
    const selectedExercise = exercises.find((item) => item.id === exerciseId);
    if (!selectedExercise) return;
    const card = btn.closest(".card");
    const daySelect = card.querySelector(".card-day-select");
    const weightInput = card.querySelector(".card-weight-input");
    const chosenDay = Number(daySelect.value);
    let chosenWeight = 0;
    if (weightInput.value.trim() !== "") {
      const parsedWeight = Number(weightInput.value);
      if (!Number.isNaN(parsedWeight) && parsedWeight >= 0 && parsedWeight <= 500) {
        chosenWeight = parsedWeight;
      }
    }

    let workouts = [];
    const savedWorkouts = localStorage.getItem("workouts");
    if (savedWorkouts) {
      workouts = JSON.parse(savedWorkouts);
    }
    const newWorkout = {
      id: Date.now(),
      name: selectedExercise.name,
      day: chosenDay,
      sets: 3,
      reps: 10,
      weight: chosenWeight,
      rest: 90,
      notes: `${selectedExercise.category} - ${selectedExercise.equipment}`,
      completed: false,
      week2: "",
      week3: "",
      week4: "",
    };
    workouts.push(newWorkout);
    localStorage.setItem("workouts", JSON.stringify(workouts));
    exercisesStatus.textContent = `Added ${selectedExercise.name} to Day ${chosenDay} workout!`;

    btn.textContent = "Added";
  });
}

// Workouts
const workoutForm = document.getElementById("workout-form");
const workoutMessage = document.getElementById("workout-message");
const exerciseName = document.getElementById("exercise-name");
const exerciseDay = document.getElementById("exercise-day");
const exerciseSets = document.getElementById("exercise-sets");
const exerciseReps = document.getElementById("exercise-reps");
const exerciseWeight = document.getElementById("exercise-weight");
const exerciseRest = document.getElementById("exercise-rest");
const exerciseNotes = document.getElementById("exercise-notes");
const currentDayTitle = document.getElementById("current-day-title");
const workoutList = document.getElementById("workout-list");
const completeDayBtn = document.getElementById("complete-day-btn");
const progressionBody = document.getElementById("progression-body");
const tabDay1 = document.getElementById("tab-day-1");
const tabDay2 = document.getElementById("tab-day-2");
const tabDay3 = document.getElementById("tab-day-3");

if (workoutList) {
  let selectedDay = 1;
  const renderWorkouts = function () {
    workoutList.textContent = "";
    progressionBody.textContent = "";
    currentDayTitle.textContent = `Day ${selectedDay} Exercises`;
    const workouts = getWorkouts();
    const dayWorkouts = workouts.filter((workout) => workout.day === selectedDay);
    if (dayWorkouts.length === 0) {
      const p = document.createElement("p");
      p.textContent = "No exercises for this day yet.";
      workoutList.appendChild(p);
      return;
    }

    for (let i = 0; i < dayWorkouts.length; i++) {
      const item = dayWorkouts[i];
      const article = document.createElement("article");
      article.classList.add("card");
      const h3 = document.createElement("h3");
      h3.textContent = item.name;
      const span = document.createElement("span");
      span.classList.add("status-badge");
      if (item.completed) {
        span.classList.add("badge-accent");
        span.textContent = "Completed";
      } else {
        span.textContent = "To do";
      }
      article.append(h3, span);
      const summaryP = document.createElement("p");
      summaryP.textContent = `${item.sets} sets x ${item.reps} reps - ${item.weight} kg - Rest: ${item.rest}s`;
      article.appendChild(summaryP);
      const notesP = document.createElement("p");
      if (item.notes !== "") {
        notesP.textContent = `Notes: ${item.notes}`;
        article.appendChild(notesP);
      }
      const toggleBtn = document.createElement("button");
      toggleBtn.classList.add("btn", "toggle-complete-btn");
      if (item.completed === true) {
        toggleBtn.textContent = "Undo";
      } else {
        toggleBtn.textContent = "Mark Completed";
      }
      toggleBtn.type = "button";
      toggleBtn.dataset.id = item.id;

      const deleteBtn = document.createElement("button");
      deleteBtn.classList.add("btn", "delete-workout-btn");
      deleteBtn.textContent = "Delete";
      deleteBtn.type = "button";
      deleteBtn.dataset.id = item.id;
      article.append(toggleBtn, deleteBtn);
      workoutList.appendChild(article);
      let tableNotes = "-";
      if (item.notes !== "") {
        tableNotes = item.notes;
      }
      const tr = document.createElement("tr");
      const infoValues = [item.name, `${item.sets} x ${item.reps}`, `${item.rest}s`];
      for (let j = 0; j < infoValues.length; j++) {
        const td = document.createElement("td");
        td.textContent = infoValues[j];
        tr.appendChild(td);
      }
      const weekKeys = ["weight", "week2", "week3", "week4"];
      for (let w = 0; w < weekKeys.length; w++) {
        const key = weekKeys[w];
        const td = document.createElement("td");
        const weekInput = document.createElement("input");
        weekInput.classList.add("week-weight-input");
        weekInput.type = "number";
        weekInput.min = 0;
        weekInput.max = 500;
        weekInput.step = 0.25;
        weekInput.placeholder = "-";
        weekInput.value = item[key] ?? "";
        weekInput.dataset.id = item.id;
        weekInput.dataset.week = key;
        td.appendChild(weekInput);
        tr.appendChild(td);
      }
      const notedTd = document.createElement("td");
      notedTd.textContent = tableNotes;
      tr.appendChild(notedTd);
      progressionBody.appendChild(tr);
    }
  };
  tabDay1.addEventListener("click", (event) => {
    selectedDay = 1;
    renderWorkouts();
  });
  tabDay2.addEventListener("click", (event) => {
    selectedDay = 2;
    renderWorkouts();
  });
  tabDay3.addEventListener("click", (event) => {
    selectedDay = 3;
    renderWorkouts();
  });
  workoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = exerciseName.value.trim();
    const day = Number(exerciseDay.value);
    const sets = Number(exerciseSets.value);
    const reps = Number(exerciseReps.value);
    const weight = Number(exerciseWeight.value);
    const rest = Number(exerciseRest.value);
    const notes = exerciseNotes.value.trim();
    if (
      name === "" ||
      Number.isNaN(day) ||
      day < 1 ||
      day > 3 ||
      Number.isNaN(sets) ||
      sets < 1 ||
      sets > 15 ||
      Number.isNaN(reps) ||
      reps < 1 ||
      reps > 200 ||
      Number.isNaN(weight) ||
      weight < 0 ||
      weight > 500 ||
      Number.isNaN(rest) ||
      rest < 15 ||
      rest > 300
    ) {
      workoutMessage.textContent = "Please enter valid exercise details (name, day 1-3, sets 1-15, reps 1-200, weight 0-500 kg, rest 15-300 s)";
    } else {
      const workouts = getWorkouts();
      const newExercise = {
        id: Date.now(),
        name: name,
        day: day,
        sets: sets,
        reps: reps,
        weight: weight,
        rest: rest,
        notes: notes,
        completed: false,
        week2: "",
        week3: "",
        week4: "",
      };
      workouts.push(newExercise);
      saveWorkouts(workouts);
      console.log(newExercise);
      selectedDay = day;
      renderWorkouts();
      workoutMessage.textContent = "Exercise added successfully!";
      workoutForm.reset();
    }
  });
  workoutList.addEventListener("click", (event) => {
    const toggleBtn = event.target.closest(".toggle-complete-btn");
    const deleteBtn = event.target.closest(".delete-workout-btn");
    if (toggleBtn) {
      const workoutId = Number(toggleBtn.dataset.id);
      const workouts = getWorkouts();
      const targetWorkout = workouts.find((item) => item.id === workoutId);
      if (targetWorkout) {
        targetWorkout.completed = !targetWorkout.completed;
        saveWorkouts(workouts);
        renderWorkouts();
      }
    } else if (deleteBtn) {
      const workoutId = Number(deleteBtn.dataset.id);
      const workouts = getWorkouts();
      const updatedWorkouts = workouts.filter((workout) => workout.id !== workoutId);
      saveWorkouts(updatedWorkouts);
      renderWorkouts();
    }
  });
  completeDayBtn.addEventListener("click", (event) => {
    const workouts = getWorkouts();
    for (let i = 0; i < workouts.length; i++) {
      if (workouts[i].day === selectedDay) {
        workouts[i].completed = true;
      }
    }
    saveWorkouts(workouts);
    renderWorkouts();
    workoutMessage.textContent = `Day ${selectedDay} marked as completed!`;
  });
  renderWorkouts();
  progressionBody.addEventListener("change", (event) => {
    const input = event.target.closest(".week-weight-input");
    if (!input) return;
    const workoutId = Number(input.dataset.id);
    const weekKey = input.dataset.week;
    const workouts = getWorkouts();
    const targetWorkout = workouts.find((item) => item.id === workoutId);
    if (!targetWorkout) return;
    const rawValue = input.value.trim();
    if (rawValue === "") {
      targetWorkout[weekKey] = "";
    } else {
      const parsedValue = Number(rawValue);
      if (!Number.isNaN(parsedValue) && parsedValue >= 0 && parsedValue <= 500) {
        targetWorkout[weekKey] = parsedValue;
      } else {
        return;
      }
    }

    saveWorkouts(workouts);
    workoutMessage.textContent = "Progression saved!";
    if (weekKey === "weight") {
      renderWorkouts();
    }
  });
}

// Home dashboard
// Overview
const weekProgress = document.getElementById("week-progress");
const weekProgressBar = document.getElementById("week-progress-bar");
const completedSessionsEl = document.getElementById("completed-sessions");
const totalVolumeEl = document.getElementById("total-volume");
const weeklyGoalEl = document.getElementById("weekly-goal");
// Today's Workout
const todayDayBadge = document.getElementById("today-day-badge");
const todayTitle = document.getElementById("today-title");
const homeDay1 = document.getElementById("home-day-1");
const homeDay2 = document.getElementById("home-day-2");
const homeDay3 = document.getElementById("home-day-3");
const todayExercisesList = document.getElementById("today-exercises-list");
const resetWeekBtn = document.getElementById("reset-week-btn");
const homeMessage = document.getElementById("home-message");
// Your Split
const summaryDay1 = document.getElementById("summary-day-1");
const summaryDay2 = document.getElementById("summary-day-2");
const summaryDay3 = document.getElementById("summary-day-3");
const statusDay1 = document.getElementById("status-day-1");
const statusDay2 = document.getElementById("status-day-2");
const statusDay3 = document.getElementById("status-day-3");

if (weekProgress) {
  let homeSelectedDay = 1;
  const renderHome = function () {
    const workouts = getWorkouts();
    let weeklyGoal = 3;
    const userProfile = localStorage.getItem("userProfile");
    if (userProfile) {
      const userProfileObj = JSON.parse(userProfile);
      if (userProfileObj.goal > 0) {
        weeklyGoal = userProfileObj.goal;
      }
    }
    let totalVolume = 0;
    for (let i = 0; i < workouts.length; i++) {
      if (workouts[i].completed === true) {
        totalVolume += workouts[i].sets * workouts[i].reps * workouts[i].weight;
      }
    }
    const summaryEls = [summaryDay1, summaryDay2, summaryDay3];
    const statusEls = [statusDay1, statusDay2, statusDay3];
    let completedSessions = 0;
    for (let d = 1; d <= 3; d++) {
      const dayItems = workouts.filter((workout) => workout.day === d);
      const dayCompleted = dayItems.filter((item) => item.completed === true);
      if (dayItems.length === 0) {
        summaryEls[d - 1].textContent = "0 exercises";
      } else {
        summaryEls[d - 1].textContent = `${dayCompleted.length} / ${dayItems.length} exercises completed`;
      }
      if (dayItems.length > 0 && dayCompleted.length === dayItems.length) {
        completedSessions += 1;
        statusEls[d - 1].textContent = "Completed";
        statusEls[d - 1].classList.add("badge-accent");
      } else {
        statusEls[d - 1].textContent = "Pending";
        statusEls[d - 1].classList.remove("badge-accent");
      }
    }
    weekProgress.textContent = `${completedSessions} of ${weeklyGoal} days completed`;
    weekProgressBar.max = weeklyGoal;
    weekProgressBar.value = completedSessions;
    completedSessionsEl.textContent = completedSessions;
    totalVolumeEl.textContent = `${totalVolume} kg`;
    weeklyGoalEl.textContent = `${completedSessions} / ${weeklyGoal}`;
    todayDayBadge.textContent = `Day ${homeSelectedDay}`;
    todayTitle.textContent = `Day ${homeSelectedDay}`;
    todayExercisesList.textContent = "";
    const todayItems = workouts.filter((workout) => workout.day === homeSelectedDay);
    if (todayItems.length === 0) {
      const p = document.createElement("p");
      p.textContent = "No exercises scheduled for this day.";
      todayExercisesList.append(p);
    } else {
      for (const todayItem of todayItems) {
        let statusLabel = "To do";
        if (todayItem.completed) {
          statusLabel = "Completed";
        }
        const p = document.createElement("p");
        p.textContent = `${todayItem.name} - ${todayItem.sets} x ${todayItem.reps} ${todayItem.weight} kg ${statusLabel}`;
        todayExercisesList.append(p);
      }
    }
  };
  homeDay1.addEventListener("click", (event) => {
    homeSelectedDay = 1;
    renderHome();
  });
  homeDay2.addEventListener("click", (event) => {
    homeSelectedDay = 2;
    renderHome();
  });
  homeDay3.addEventListener("click", (event) => {
    homeSelectedDay = 3;
    renderHome();
  });
  resetWeekBtn.addEventListener("click", (event) => {
    const workouts = getWorkouts();
    for (const workout of workouts) {
      workout.completed = false;
    }
    saveWorkouts(workouts);
    renderHome();
    homeMessage.textContent = "Week reset! Ready for a new training week";
  });
  renderHome();
}
