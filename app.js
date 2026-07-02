// Application state - Using JavaScript variables instead of localStorage
let currentUser = null;
let userProfile = {};
let userProgress = [];
let currentWorkoutPlan = [];
let currentMealPlan = [];
let achievements = [];
let workoutHistory = [];

// Sample data from the provided JSON
const sampleWorkouts = {
  bodyweight: {
    name: "Beginner Bodyweight Circuit",
    duration: "15 minutes",
    exercises: [
      "Push-ups: 3 sets of 8-12 reps",
      "Squats: 3 sets of 12-15 reps", 
      "Plank: 3 sets of 30 seconds",
      "Lunges: 3 sets of 10 per leg"
    ],
    equipment: "None"
  },
  hiit: {
    name: "Student Dorm HIIT",
    duration: "20 minutes", 
    exercises: [
      "Jumping Jacks: 45 seconds",
      "Mountain Climbers: 30 seconds",
      "Burpees: 30 seconds",
      "High Knees: 45 seconds"
    ],
    equipment: "None"
  },
  strength: {
    name: "Gym Strength Training",
    duration: "45 minutes",
    exercises: [
      "Bench Press: 4 sets of 8-10 reps",
      "Squats: 4 sets of 10-12 reps",
      "Deadlifts: 3 sets of 6-8 reps",
      "Overhead Press: 3 sets of 8-10 reps"
    ],
    equipment: "Full gym"
  }
};

const sampleMeals = {
  indianVeg: [
    {
      name: "Protein-Rich Dal Khichdi",
      calories: 320,
      protein: "12g",
      carbs: "58g", 
      fat: "4g",
      cost: "Low",
      ingredients: ["Moong dal", "Rice", "Turmeric", "Cumin", "Vegetables"]
    },
    {
      name: "Paneer Tikka with Roti",
      calories: 450,
      protein: "22g",
      carbs: "35g",
      fat: "18g", 
      cost: "Medium",
      ingredients: ["Paneer", "Whole wheat roti", "Greek yogurt", "Spices"]
    }
  ],
  budgetFriendly: [
    {
      name: "Egg Fried Rice",
      calories: 380,
      protein: "18g",
      carbs: "45g",
      fat: "12g",
      cost: "Low", 
      ingredients: ["Eggs", "Rice", "Mixed vegetables", "Soy sauce"]
    },
    {
      name: "Peanut Butter Banana Smoothie",
      calories: 290,
      protein: "16g", 
      carbs: "28g",
      fat: "14g",
      cost: "Low",
      ingredients: ["Banana", "Peanut butter", "Milk", "Oats"]
    }
  ]
};

const studentTips = [
  "💡 Try 5-minute study break exercises between classes to stay energized",
  "🏠 Your dorm room is perfect for bodyweight workouts - no equipment needed!", 
  "💰 Eggs are the most affordable complete protein for students",
  "⏰ Morning workouts can boost your focus for the entire day",
  "🥗 Prep meals on weekends to save time during busy weekdays",
  "💪 Even 15 minutes of daily exercise is better than none"
];

// Navigation functions
function showPage(pageId) {
  console.log('Navigating to:', pageId);
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
  
  // Update browser history for better UX
  if (window.history && window.history.pushState) {
    window.history.pushState({ page: pageId }, '', '#' + pageId);
  }
}

function showLanding() {
  showPage('landing-page');
}

function showLogin() {
  showPage('auth-page');
  document.getElementById('auth-title').textContent = 'Welcome Back';
  document.getElementById('auth-subtitle').textContent = 'Sign in to your account';
  
  // Reset form
  document.getElementById('auth-form').reset();
  
  // Hide name field for login
  const nameGroup = document.getElementById('name').closest('.form-group');
  if (nameGroup) nameGroup.style.display = 'none';
}

function showSignup() {
  showPage('auth-page'); 
  document.getElementById('auth-title').textContent = 'Create Your Account';
  document.getElementById('auth-subtitle').textContent = 'Start your personalized fitness journey';
  
  // Reset form
  document.getElementById('auth-form').reset();
  
  // Show name field for signup
  const nameGroup = document.getElementById('name').closest('.form-group');
  if (nameGroup) nameGroup.style.display = 'block';
}

function showProfile() {
  showPage('profile-page');
  resetProfileSteps();
  // Initialize form validation
  setTimeout(() => {
    setupDropdownHandlers();
    validateStep1();
  }, 100);
}

function showDashboard() {
  showPage('dashboard-page');
  updateDashboard();
}

// Auth handling
document.getElementById('auth-form').addEventListener('submit', function(e) {
  e.preventDefault();
  
  console.log('Form submitted');
  
  // Show loading state
  const submitBtn = this.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Loading...';
  submitBtn.disabled = true;
  
  // Simulate API call delay
  setTimeout(() => {
    const name = document.getElementById('name').value || 'User';
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Basic validation
    if (!email || !password) {
      alert('Please fill in all required fields');
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address');
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      return;
    }
    
    currentUser = { name, email };
    
    // Reset button
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    
    // Show success message
    showSuccessMessage('Account created successfully!');
    
    // Navigate to profile
    setTimeout(() => showProfile(), 1000);
  }, 1000);
});

function toggleAuthMode() {
  // Toggle between login and signup
  const title = document.getElementById('auth-title');
  if (title.textContent === 'Create Your Account') {
    showLogin();
  } else {
    showSignup();
  }
}

// Profile setup steps
let currentStep = 1;

function resetProfileSteps() {
  currentStep = 1;
  updateStepDisplay();
  setupDropdownHandlers();
}

function updateStepDisplay() {
  // Update step indicators
  document.querySelectorAll('.step').forEach((step, index) => {
    step.classList.toggle('active', index < currentStep);
  });
  
  // Show current step content
  document.querySelectorAll('.profile-step').forEach((step, index) => {
    step.classList.toggle('active', index === currentStep - 1);
  });
}

function nextStep() {
  if (validateCurrentStep()) {
    currentStep++;
    updateStepDisplay();
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateStepDisplay();
  }
}

function validateCurrentStep() {
  const currentStepElement = document.querySelector(`#step-${currentStep}`);
  const requiredFields = currentStepElement.querySelectorAll('[required]');
  
  for (let field of requiredFields) {
    if (!field.value.trim()) {
      field.focus();
      showErrorMessage(`Please fill in: ${field.previousElementSibling?.textContent || 'required field'}`);
      return false;
    }
  }
  
  // Check radio groups for step 2
  if (currentStep === 2) {
    const goalRadio = currentStepElement.querySelector('input[name="goal"]:checked');
    if (!goalRadio) {
      showErrorMessage('Please select your primary goal');
      return false;
    }
  }
  
  return true;
}

// NEW: Real-time validation for step 1
function validateStep1() {
  const age = document.getElementById('age')?.value;
  const gender = document.getElementById('gender')?.value;
  const height = document.getElementById('height')?.value;
  const weight = document.getElementById('weight')?.value;
  const activityLevel = document.getElementById('activity-level')?.value;
  
  console.log('🔍 Validating Step 1:', { age, gender, height, weight, activityLevel });
  
  const isValid = age && gender && height && weight && activityLevel &&
                  age >= 16 && age <= 30 &&
                  height >= 140 && height <= 220 &&
                  weight >= 35 && weight <= 150;
  
  console.log('📊 Step 1 validation result:', isValid);
  
  const nextButton = document.getElementById('step-1-next');
  if (nextButton) {
    nextButton.disabled = !isValid;
    if (isValid) {
      nextButton.classList.remove('btn--disabled');
      nextButton.style.opacity = '1';
      nextButton.style.cursor = 'pointer';
      nextButton.textContent = 'Next Step →';
      console.log('✅ Step 1 Next button enabled');
    } else {
      nextButton.classList.add('btn--disabled');
      nextButton.style.opacity = '0.5';
      nextButton.style.cursor = 'not-allowed';
      nextButton.textContent = 'Complete all fields to continue';
      console.log('❌ Step 1 Next button disabled');
    }
  }
  
  // Visual feedback for fields
  const fields = [
    { element: document.getElementById('age'), value: age, min: 16, max: 30 },
    { element: document.getElementById('gender'), value: gender },
    { element: document.getElementById('height'), value: height, min: 140, max: 220 },
    { element: document.getElementById('weight'), value: weight, min: 35, max: 150 },
    { element: document.getElementById('activity-level'), value: activityLevel }
  ];
  
  fields.forEach(field => {
    if (field.element) {
      field.element.classList.remove('valid', 'invalid');
      
      if (field.value) {
        const numValue = parseFloat(field.value);
        const isFieldValid = field.min && field.max ? 
          (numValue >= field.min && numValue <= field.max) : 
          true;
        
        if (isFieldValid) {
          field.element.classList.add('valid');
        } else {
          field.element.classList.add('invalid');
        }
      }
    }
  });
  
  return isValid;
}

// NEW: Setup dropdown event handlers
function setupDropdownHandlers() {
  console.log('Setting up dropdown handlers...');
  
  try {
    // Remove existing listeners to prevent duplicates
    const existingHandlers = document.querySelectorAll('[data-dropdown-handler="true"]');
    existingHandlers.forEach(el => {
      el.removeAttribute('data-dropdown-handler');
    });
    
    // Gender dropdown
    const genderDropdown = document.getElementById('gender');
    if (genderDropdown && !genderDropdown.hasAttribute('data-dropdown-handler')) {
      genderDropdown.addEventListener('change', function() {
        console.log('👤 Gender selected:', this.value);
        // Add visual feedback
        this.classList.remove('invalid');
        if (this.value) {
          this.classList.add('valid');
          showSuccessMessage(`Gender set to: ${this.options[this.selectedIndex].text}`);
        }
        validateStep1();
      });
      genderDropdown.setAttribute('data-dropdown-handler', 'true');
      console.log('✅ Gender dropdown handler attached');
    }

    // Activity level dropdown
    const activityDropdown = document.getElementById('activity-level');
    if (activityDropdown && !activityDropdown.hasAttribute('data-dropdown-handler')) {
      activityDropdown.addEventListener('change', function() {
        console.log('🏃 Activity level selected:', this.value);
        // Add visual feedback
        this.classList.remove('invalid');
        if (this.value) {
          this.classList.add('valid');
          showSuccessMessage(`Activity level set to: ${this.options[this.selectedIndex].text.split('(')[0]}`);
        }
        validateStep1();
      });
      activityDropdown.setAttribute('data-dropdown-handler', 'true');
      console.log('✅ Activity level dropdown handler attached');
    }

    // Age input
    const ageInput = document.getElementById('age');
    if (ageInput && !ageInput.hasAttribute('data-dropdown-handler')) {
      ageInput.addEventListener('input', function() {
        console.log('🎂 Age changed:', this.value);
        this.classList.remove('invalid');
        if (this.value && this.value >= 16 && this.value <= 30) {
          this.classList.add('valid');
        }
        validateStep1();
      });
      ageInput.setAttribute('data-dropdown-handler', 'true');
    }

    // Height input
    const heightInput = document.getElementById('height');
    if (heightInput && !heightInput.hasAttribute('data-dropdown-handler')) {
      heightInput.addEventListener('input', function() {
        console.log('📏 Height changed:', this.value);
        this.classList.remove('invalid');
        if (this.value && this.value >= 140 && this.value <= 220) {
          this.classList.add('valid');
        }
        validateStep1();
      });
      heightInput.setAttribute('data-dropdown-handler', 'true');
    }

    // Weight input
    const weightInput = document.getElementById('weight');
    if (weightInput && !weightInput.hasAttribute('data-dropdown-handler')) {
      weightInput.addEventListener('input', function() {
        console.log('⚖️ Weight changed:', this.value);
        this.classList.remove('invalid');
        if (this.value && this.value >= 35 && this.value <= 150) {
          this.classList.add('valid');
        }
        validateStep1();
      });
      weightInput.setAttribute('data-dropdown-handler', 'true');
    }

    // Style all dropdowns for consistency
    const allDropdowns = document.querySelectorAll('.dropdown');
    console.log(`Found ${allDropdowns.length} dropdowns to style`);
    
    allDropdowns.forEach((dropdown, index) => {
      dropdown.style.appearance = 'none';
      dropdown.style.backgroundImage = 'url("data:image/svg+xml;charset=US-ASCII,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 4 5\'><path fill=\'%23666\' d=\'M2 0L0 2h4zm0 5L0 3h4z\'/></svg>")';
      dropdown.style.backgroundRepeat = 'no-repeat';
      dropdown.style.backgroundPosition = 'right 12px center';
      dropdown.style.backgroundSize = '12px';
      
      console.log(`Styled dropdown ${index + 1}: ${dropdown.id}`);
    });
    
    console.log('✅ Dropdown handlers setup complete');
    
  } catch (error) {
    console.error('❌ Error setting up dropdown handlers:', error);
    showErrorMessage('Error setting up form interactions. Please refresh the page.');
  }
}

// NEW: Setup dropdown debugging
function setupDropdownDebugging() {
  try {
    console.log('Setting up dropdown debugging...');
    
    // Add click listeners to all dropdowns for debugging
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('dropdown')) {
        console.log('📝 Dropdown clicked:', e.target.id, 'Current value:', e.target.value);
      }
    });
    
    // Add focus listeners
    document.addEventListener('focus', function(e) {
      if (e.target.classList.contains('dropdown')) {
        console.log('🎯 Dropdown focused:', e.target.id);
      }
    }, true);
    
    console.log('✅ Dropdown debugging setup complete');
    
  } catch (error) {
    console.error('Error setting up dropdown debugging:', error);
  }
}

function generatePlans() {
  if (!validateCurrentStep()) return;
  
  console.log('Generating personalized plans...');
  
  // Show loading state
  const btn = document.querySelector('#step-3 .btn--primary');
  const originalText = btn.textContent;
  btn.textContent = '🔄 Generating Plans...';
  btn.disabled = true;
  
  // Simulate AI processing time
  setTimeout(() => {
    try {
      // Collect profile data
      userProfile = {
        age: parseInt(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        height: parseInt(document.getElementById('height').value), 
        weight: parseInt(document.getElementById('weight').value),
        activityLevel: document.getElementById('activity-level').value,
        goal: document.querySelector('input[name="goal"]:checked').value,
        culturalPref: document.getElementById('cultural-pref').value,
        budget: document.getElementById('budget').value,
        equipment: document.getElementById('equipment').value,
        timeAvailable: document.getElementById('time-available').value,
        allergies: document.getElementById('allergies').value
      };
      
      console.log('User profile:', userProfile);
      
      // Generate AI plans based on profile
      generateWorkoutPlan();
      generateMealPlan();
      
      // Initialize progress tracking
      initializeProgress();
      
      // Reset button
      btn.textContent = originalText;
      btn.disabled = false;
      
      // Show success and navigate
      showSuccessMessage('Your personalized plans are ready!');
      setTimeout(() => showDashboard(), 1500);
      
    } catch (error) {
      console.error('Error generating plans:', error);
      btn.textContent = originalText;
      btn.disabled = false;
      alert('Sorry, there was an error generating your plans. Please try again.');
    }
  }, 2000);
}

// AI Plan Generation
function generateWorkoutPlan() {
  let selectedWorkout;
  
  // AI logic to select workout based on user preferences
  if (userProfile.equipment === 'bodyweight' || userProfile.equipment === 'basic-home') {
    if (userProfile.timeAvailable === '15min') {
      selectedWorkout = sampleWorkouts.bodyweight;
    } else {
      selectedWorkout = sampleWorkouts.hiit;
    }
  } else if (userProfile.equipment === 'college-gym' || userProfile.equipment === 'commercial-gym') {
    selectedWorkout = sampleWorkouts.strength;
  } else {
    selectedWorkout = sampleWorkouts.bodyweight;
  }
  
  // Adjust workout difficulty based on activity level
  const difficulty = getDifficultyLevel();
  console.log('Selected workout type:', selectedWorkout.name, 'Difficulty:', difficulty);
  
  // Customize workout based on goal
  currentWorkoutPlan = {
    ...selectedWorkout,
    customizedFor: userProfile.goal,
    difficulty: userProfile.activityLevel === 'sedentary' ? 'Beginner' : 
                userProfile.activityLevel === 'light' ? 'Intermediate' : 'Advanced'
  };
}

function generateMealPlan() {
  let meals = [];
  
  // AI logic to select meals based on cultural preference and budget
  if (userProfile.culturalPref.includes('indian') && userProfile.culturalPref.includes('veg')) {
    meals = sampleMeals.indianVeg;
  } else if (userProfile.budget === 'low') {
    meals = sampleMeals.budgetFriendly;
  } else {
    // Mix of different meals
    meals = [...sampleMeals.indianVeg, ...sampleMeals.budgetFriendly];
  }
  
  // Generate daily meal plan
  currentMealPlan = {
    breakfast: meals[0],
    lunch: meals[1] || meals[0],
    dinner: meals[1] || meals[0],
    snack: meals.find(m => m.calories < 300) || meals[0]
  };
}

function initializeProgress() {
  const bmi = calculateBMI(userProfile.weight, userProfile.height);
  
  userProgress = [{
    date: new Date().toISOString().split('T')[0],
    weight: userProfile.weight,
    bmi: bmi,
    workoutCompleted: false,
    mood: 'good'
  }];
  
  // Initialize achievements
  achievements = [
    { 
      id: 'first-profile',
      name: 'Profile Complete!',
      description: 'Created your personalized fitness profile',
      icon: '🎯',
      unlocked: true,
      date: new Date().toISOString().split('T')[0]
    }
  ];
}

// Dashboard functions
function updateDashboard() {
  if (!currentUser) return;
  
  // Update user info
  document.getElementById('user-name-display').textContent = `Welcome back, ${currentUser.name}!`;
  document.getElementById('user-goal-display').textContent = `Goal: ${userProfile.goal?.replace('-', ' ') || 'General fitness'}`;
  
  // Update today's workout
  if (currentWorkoutPlan.name) {
    document.getElementById('today-workout').innerHTML = `
      <div class="workout-preview">
        <h4>${currentWorkoutPlan.name}</h4>
        <p><strong>Duration:</strong> ${currentWorkoutPlan.duration}</p>
        <p><strong>Equipment:</strong> ${currentWorkoutPlan.equipment}</p>
        <p><strong>Difficulty:</strong> ${currentWorkoutPlan.difficulty || 'Beginner'}</p>
      </div>
    `;
  }
  
  // Update today's nutrition
  if (currentMealPlan.breakfast) {
    const totalCalories = Object.values(currentMealPlan).reduce((sum, meal) => sum + (meal.calories || 0), 0);
    document.getElementById('today-nutrition').innerHTML = `
      <div class="nutrition-preview">
        <p><strong>Daily Target:</strong> ${totalCalories} calories</p>
        <p><strong>Breakfast:</strong> ${currentMealPlan.breakfast.name}</p>
        <p><strong>Lunch:</strong> ${currentMealPlan.lunch.name}</p>
      </div>
    `;
  }
  
  // Update stats
  const currentBMI = userProgress.length > 0 ? userProgress[userProgress.length - 1].bmi : 0;
  const totalWorkouts = workoutHistory.length;
  const streak = calculateStreak();
  
  document.getElementById('total-workouts').textContent = totalWorkouts;
  document.getElementById('current-bmi').textContent = currentBMI.toFixed(1);
  document.getElementById('streak-days').textContent = streak;
  
  // Update student tips
  const randomTip = studentTips[Math.floor(Math.random() * studentTips.length)];
  document.getElementById('student-tips').innerHTML = `<p>${randomTip}</p>`;
}

function calculateBMI(weight, height) {
  const heightInMeters = height / 100;
  return weight / (heightInMeters * heightInMeters);
}

function calculateStreak() {
  if (userProgress.length === 0) return 0;
  
  let streak = 0;
  const today = new Date();
  
  for (let i = userProgress.length - 1; i >= 0; i--) {
    const progressDate = new Date(userProgress[i].date);
    const daysDiff = Math.floor((today - progressDate) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === streak && userProgress[i].workoutCompleted) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
}

// Tab navigation
function showTab(tabName) {
  // Update tab buttons
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.classList.toggle('active', tab.textContent.toLowerCase() === tabName);
  });
  
  // Update tab content
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `${tabName}-tab`);
  });
  
  // Load tab-specific content
  if (tabName === 'workout') {
    loadWorkoutTab();
  } else if (tabName === 'nutrition') {
    loadNutritionTab();
  } else if (tabName === 'progress') {
    loadProgressTab();
  }
}

function loadWorkoutTab() {
  if (!currentWorkoutPlan.name) {
    document.getElementById('workout-plan').innerHTML = `
      <div class="card">
        <div class="card__body">
          <h3>No Workout Plan</h3>
          <p>Please complete your profile setup to generate a personalized workout plan.</p>
          <button class="btn btn--primary" id="complete-profile-workout">Complete Profile</button>
        </div>
      </div>
    `;
    
    // Add event listener for the dynamically created button
    setTimeout(() => {
      const completeProfileBtn = document.getElementById('complete-profile-workout');
      if (completeProfileBtn) {
        completeProfileBtn.addEventListener('click', function(e) {
          e.preventDefault();
          console.log('Complete profile button clicked from workout tab');
          showProfile();
        });
      }
    }, 0);
    
    return;
  }
  
  const workoutPlanHTML = `
    <div class="card">
      <div class="card__body">
        <h3>${currentWorkoutPlan.name}</h3>
        <div class="workout-details">
          <p><strong>Duration:</strong> ${currentWorkoutPlan.duration}</p>
          <p><strong>Equipment:</strong> ${currentWorkoutPlan.equipment}</p>
          <p><strong>Difficulty:</strong> ${currentWorkoutPlan.difficulty || 'Beginner'}</p>
          <p><strong>Customized for:</strong> ${currentWorkoutPlan.customizedFor?.replace('-', ' ') || 'General fitness'}</p>
        </div>
        
        <h4>Exercises:</h4>
        <div class="exercises-list">
          ${currentWorkoutPlan.exercises.map((exercise, index) => {
            const exerciseName = exercise.split(':')[0];
            const exerciseDetails = exercise.split(':')[1] || '';
            return `
              <div class="exercise-item" id="exercise-${index}">
                <div class="exercise-content">
                  <div class="exercise-name">${exerciseName}</div>
                  <div class="exercise-details">${exerciseDetails}</div>
                </div>
                <div class="exercise-actions">
                  <button class="btn btn--outline btn--sm" data-action="complete-exercise" data-exercise="${exerciseName}">Complete Exercise</button>
                  <button class="btn btn--secondary btn--sm" data-action="view-exercise-details" data-exercise="${exerciseName}">View Details</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        
        <div class="workout-actions">
          <button class="btn btn--primary btn--lg" id="start-full-workout">🏃‍♂️ Start Full Workout</button>
          <button class="btn btn--outline" id="track-workout-progress">📊 Track Progress</button>
          <button class="btn btn--secondary" id="save-workout-plan">💾 Save Plan</button>
        </div>
      </div>
    </div>
    
    <div class="workout-tips card">
      <div class="card__body">
        <h4>💡 Workout Tips</h4>
        <ul>
          <li>Always warm up before starting exercises</li>
          <li>Focus on proper form over speed</li>
          <li>Stay hydrated throughout your workout</li>
          <li>Listen to your body and rest when needed</li>
          <li>Cool down and stretch after completing exercises</li>
        </ul>
      </div>
    </div>
  `;
  
  document.getElementById('workout-plan').innerHTML = workoutPlanHTML;
  
  // Add event listeners for dynamically created workout buttons
  setTimeout(() => {
    try {
      const startFullWorkoutBtn = document.getElementById('start-full-workout');
      const trackWorkoutProgressBtn = document.getElementById('track-workout-progress');
      const saveWorkoutPlanBtn = document.getElementById('save-workout-plan');
      
      if (startFullWorkoutBtn) {
        startFullWorkoutBtn.addEventListener('click', function(e) {
          e.preventDefault();
          console.log('Start full workout button clicked');
          startWorkout();
        });
      }
      
      if (trackWorkoutProgressBtn) {
        trackWorkoutProgressBtn.addEventListener('click', function(e) {
          e.preventDefault();
          console.log('Track workout progress button clicked');
          showWorkoutTracker();
        });
      }
      
      if (saveWorkoutPlanBtn) {
        saveWorkoutPlanBtn.addEventListener('click', function(e) {
          e.preventDefault();
          console.log('Save workout plan button clicked');
          saveWorkoutPlan();
        });
      }
      
      // Add listeners for exercise action buttons
      const exerciseActionBtns = document.querySelectorAll('[data-action]');
      exerciseActionBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          const action = this.dataset.action;
          const exercise = this.dataset.exercise;
          console.log(`Exercise action: ${action} for ${exercise}`);
          
          if (action === 'complete-exercise') {
            completeExercise(this);
          } else if (action === 'view-exercise-details') {
            showExerciseDetails(exercise);
          }
        });
      });
      
    } catch (error) {
      console.error('Error adding workout tab event listeners:', error);
    }
  }, 0);
}

function loadNutritionTab() {
  if (!currentMealPlan.breakfast) {
    document.getElementById('nutrition-summary').innerHTML = `
      <div class="nutrition-placeholder">
        <p>No meal plan available. Please complete your profile setup.</p>
        <button class="btn btn--primary" id="complete-profile-nutrition">Complete Profile</button>
      </div>
    `;
    document.getElementById('meal-plan').innerHTML = '';
    document.getElementById('shopping-list').innerHTML = '';
    
    // Add event listener for the dynamically created button
    setTimeout(() => {
      const completeProfileBtn = document.getElementById('complete-profile-nutrition');
      if (completeProfileBtn) {
        completeProfileBtn.addEventListener('click', function(e) {
          e.preventDefault();
          console.log('Complete profile button clicked from nutrition tab');
          showProfile();
        });
      }
    }, 0);
    
    return;
  }
  
  const meals = [
    { type: 'Breakfast', meal: currentMealPlan.breakfast, icon: '🍳' },
    { type: 'Lunch', meal: currentMealPlan.lunch, icon: '🥗' },
    { type: 'Dinner', meal: currentMealPlan.dinner, icon: '🍽️' },
    { type: 'Snack', meal: currentMealPlan.snack, icon: '🍎' }
  ];
  
  const totalCalories = meals.reduce((sum, m) => sum + m.meal.calories, 0);
  const totalProtein = meals.reduce((sum, m) => sum + parseInt(m.meal.protein), 0);
  const totalCarbs = meals.reduce((sum, m) => sum + parseInt(m.meal.carbs), 0);
  const totalFat = meals.reduce((sum, m) => sum + parseInt(m.meal.fat), 0);
  
  // Update nutrition summary
  document.getElementById('nutrition-summary').innerHTML = `
    <div class="nutrition-stat">
      <span class="nutrition-value">${totalCalories}</span>
      <span class="nutrition-label">Calories</span>
    </div>
    <div class="nutrition-stat">
      <span class="nutrition-value">${totalProtein}g</span>
      <span class="nutrition-label">Protein</span>
    </div>
    <div class="nutrition-stat">
      <span class="nutrition-value">${totalCarbs}g</span>
      <span class="nutrition-label">Carbs</span>
    </div>
    <div class="nutrition-stat">
      <span class="nutrition-value">${totalFat}g</span>
      <span class="nutrition-label">Fat</span>
    </div>
  `;
  
  // Update meal plan with enhanced actions
  const mealPlanHTML = meals.map(({ type, meal, icon }, index) => `
    <div class="meal-item" id="meal-${index}">
      <div class="meal-header">
        <div class="meal-name">${icon} ${type}: ${meal.name}</div>
        <div class="meal-calories">${meal.calories} cal</div>
      </div>
      <div class="meal-macros">
        <span><strong>Protein:</strong> ${meal.protein}</span>
        <span><strong>Carbs:</strong> ${meal.carbs}</span>
        <span><strong>Fat:</strong> ${meal.fat}</span>
        <span><strong>Cost:</strong> ${meal.cost}</span>
      </div>
      <div class="meal-ingredients">
        <strong>Ingredients:</strong> ${meal.ingredients.join(', ')}
      </div>
      <div class="meal-actions">
        <button class="btn btn--primary btn--sm" data-action="view-recipe" data-meal="${meal.name}" data-meal-data='${JSON.stringify(meal).replace(/'/g, '&apos;')}'>📖 View Recipe</button>
        <button class="btn btn--outline btn--sm" data-action="mark-eaten" data-meal="${meal.name}">✅ Mark as Eaten</button>
        <button class="btn btn--secondary btn--sm" data-action="add-to-shopping" data-meal="${meal.name}">🛒 Add to Shopping List</button>
      </div>
    </div>
  `).join('');
  
  document.getElementById('meal-plan').innerHTML = mealPlanHTML;
  
  // Generate enhanced shopping list
  const allIngredients = meals.reduce((ingredients, { meal }) => {
    return ingredients.concat(meal.ingredients);
  }, []);
  
  const uniqueIngredients = [...new Set(allIngredients)];
  
  const shoppingListHTML = `
    <div class="shopping-list-header">
      <h4>📝 Weekly Shopping List</h4>
      <div class="shopping-actions">
        <button class="btn btn--primary btn--sm" id="generate-shopping-list">Generate Full List</button>
        <button class="btn btn--outline btn--sm" id="export-shopping-list">Export List</button>
      </div>
    </div>
    <div class="shopping-items-grid">
      ${uniqueIngredients.map((ingredient, index) => 
        `<div class="shopping-item" id="shopping-${index}">
          <label class="shopping-checkbox">
            <input type="checkbox" data-action="toggle-shopping-item">
            <span>${ingredient}</span>
          </label>
        </div>`
      ).join('')}
    </div>
    <div class="shopping-tips">
      <h5>💡 Shopping Tips:</h5>
      <ul>
        <li>Buy fresh produce 2-3 times per week</li>
        <li>Purchase dry goods in bulk to save money</li>
        <li>Check for student discounts at local stores</li>
        <li>Consider seasonal ingredients for better prices</li>
      </ul>
    </div>
  `;
  
  document.getElementById('shopping-list').innerHTML = shoppingListHTML;
  
  // Add event listeners for dynamically created nutrition buttons
  setTimeout(() => {
    try {
      // Meal action buttons
      const mealActionBtns = document.querySelectorAll('.meal-actions [data-action]');
      mealActionBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          const action = this.dataset.action;
          const mealName = this.dataset.meal;
          console.log(`Meal action: ${action} for ${mealName}`);
          
          if (action === 'view-recipe') {
            const mealData = this.dataset.mealData;
            showRecipeModal(mealName, mealData);
          } else if (action === 'mark-eaten') {
            markMealAsEaten(this);
          } else if (action === 'add-to-shopping') {
            addToShoppingList(mealName);
          }
        });
      });
      
      // Shopping list buttons
      const generateShoppingBtn = document.getElementById('generate-shopping-list');
      const exportShoppingBtn = document.getElementById('export-shopping-list');
      
      if (generateShoppingBtn) {
        generateShoppingBtn.addEventListener('click', function(e) {
          e.preventDefault();
          console.log('Generate shopping list button clicked');
          generateShoppingList();
        });
      }
      
      if (exportShoppingBtn) {
        exportShoppingBtn.addEventListener('click', function(e) {
          e.preventDefault();
          console.log('Export shopping list button clicked');
          exportShoppingList();
        });
      }
      
      // Shopping item checkboxes
      const shoppingCheckboxes = document.querySelectorAll('[data-action="toggle-shopping-item"]');
      shoppingCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function(e) {
          console.log('Shopping item toggled');
          toggleShoppingItem(this);
        });
      });
      
    } catch (error) {
      console.error('Error adding nutrition tab event listeners:', error);
    }
  }, 0);
}

function loadProgressTab() {
  // Load charts
  loadWeightChart();
  loadWorkoutChart();
  
  // Load achievements
  loadAchievements();
}

let weightChart = null;
let workoutChart = null;

function loadWeightChart() {
  const ctx = document.getElementById('weight-chart');
  
  if (weightChart) {
    weightChart.destroy();
  }
  
  const dates = userProgress.map(p => new Date(p.date).toLocaleDateString());
  const weights = userProgress.map(p => p.weight);
  
  weightChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [{
        label: 'Weight (kg)',
        data: weights,
        borderColor: '#1FB8CD',
        backgroundColor: 'rgba(31, 184, 205, 0.1)',
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: false
        }
      }
    }
  });
}

function loadWorkoutChart() {
  const ctx = document.getElementById('workout-chart');
  
  if (workoutChart) {
    workoutChart.destroy();
  }
  
  // Generate sample workout consistency data
  const last7Days = [];
  const workoutsCompleted = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    last7Days.push(date.toLocaleDateString());
    
    // Simulate workout completion
    workoutsCompleted.push(Math.random() > 0.3 ? 1 : 0);
  }
  
  workoutChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: last7Days,
      datasets: [{
        label: 'Workouts Completed',
        data: workoutsCompleted,
        backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 1,
          ticks: {
            stepSize: 1,
            callback: function(value) {
              return value === 1 ? 'Yes' : 'No';
            }
          }
        }
      }
    }
  });
}

function loadAchievements() {
  const achievementsHTML = achievements.map(achievement => `
    <div class="achievement-item">
      <div class="achievement-icon">${achievement.icon}</div>
      <div class="achievement-details">
        <h5>${achievement.name}</h5>
        <p class="achievement-description">${achievement.description}</p>
        ${achievement.date ? `<small>Unlocked: ${new Date(achievement.date).toLocaleDateString()}</small>` : ''}
      </div>
    </div>
  `).join('');
  
  document.getElementById('achievements-list').innerHTML = achievementsHTML;
}

// Workout functions
function startWorkout() {
  console.log('Starting workout:', currentWorkoutPlan.name);
  
  if (!currentWorkoutPlan.name) {
    alert('Please generate your workout plan first!');
    return;
  }
  
  // Show workout modal or detailed view
  showWorkoutTracker();
}

// NEW: Workout tracker function
function showWorkoutTracker() {
  if (confirm('🏃‍♂️ Ready to start your workout? Remember to warm up first and stay hydrated!')) {
    // Add to workout history
    workoutHistory.push({
      date: new Date().toISOString().split('T')[0],
      workout: currentWorkoutPlan.name,
      completed: true
    });
    
    // Update current progress
    if (userProgress.length > 0) {
      userProgress[userProgress.length - 1].workoutCompleted = true;
    }
    
    // Check for achievements
    checkWorkoutAchievements();
    
    // Show success message
    showSuccessMessage('🎉 Workout completed! Great job!');
    
    // Update dashboard
    updateDashboard();
    
    // If on progress tab, reload charts
    if (document.querySelector('#progress-tab.active')) {
      setTimeout(() => loadProgressTab(), 500);
    }
  }
}

function changeWorkoutType(type) {
  // Generate new workout based on type
  if (sampleWorkouts[type]) {
    currentWorkoutPlan = {
      ...sampleWorkouts[type],
      customizedFor: userProfile.goal,
      difficulty: userProfile.activityLevel === 'sedentary' ? 'Beginner' : 
                  userProfile.activityLevel === 'light' ? 'Intermediate' : 'Advanced'
    };
    
    loadWorkoutTab();
  }
}

function checkWorkoutAchievements() {
  const workoutCount = workoutHistory.length;
  
  // First workout achievement
  if (workoutCount === 1 && !achievements.some(a => a.id === 'first-workout')) {
    achievements.push({
      id: 'first-workout',
      name: 'First Workout Complete!',
      description: 'Completed your very first workout',
      icon: '🎉',
      unlocked: true,
      date: new Date().toISOString().split('T')[0]
    });
  }
  
  // 5 workouts achievement
  if (workoutCount === 5 && !achievements.some(a => a.id === 'five-workouts')) {
    achievements.push({
      id: 'five-workouts',
      name: 'Workout Warrior',
      description: 'Completed 5 workouts - you\'re on fire!',
      icon: '🔥',
      unlocked: true,
      date: new Date().toISOString().split('T')[0]
    });
  }
}

// Progress tracking
function addProgress() {
  document.getElementById('progress-modal').classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

function saveProgress() {
  const weight = parseFloat(document.getElementById('current-weight').value);
  const mood = document.querySelector('.mood-btn.selected')?.dataset.mood;
  const workoutCompleted = document.querySelector('input[name="workout-completed"]:checked')?.value;
  
  if (weight && mood && workoutCompleted) {
    const bmi = calculateBMI(weight, userProfile.height);
    
    userProgress.push({
      date: new Date().toISOString().split('T')[0],
      weight: weight,
      bmi: bmi,
      workoutCompleted: workoutCompleted === 'yes',
      mood: mood
    });
    
    // Update current user profile weight
    userProfile.weight = weight;
    
    closeModal('progress-modal');
    updateDashboard();
    
    if (document.querySelector('#progress-tab.active')) {
      loadProgressTab();
    }
    
    // Reset form
    document.getElementById('current-weight').value = '';
    document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
    document.querySelectorAll('input[name="workout-completed"]').forEach(input => input.checked = false);
  } else {
    alert('Please fill in all fields');
  }
}

// Enhanced global event handlers
document.addEventListener('click', function(e) {
  try {
    // Mood selector
    if (e.target.classList.contains('mood-btn')) {
      document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
      e.target.classList.add('selected');
      console.log('Mood selected:', e.target.dataset.mood);
    }
    
    // Handle workout filter buttons
    if (e.target.closest('.workout-filters') && e.target.classList.contains('btn')) {
      const workoutType = e.target.textContent.toLowerCase();
      console.log('Workout filter selected:', workoutType);
      changeWorkoutType(workoutType);
    }
    
    // Handle meal action buttons
    if (e.target.classList.contains('btn') && e.target.textContent.includes('Recipe')) {
      console.log('Recipe button clicked');
      showRecipeDetails(e.target);
    }
    
    // Handle shopping list buttons
    if (e.target.classList.contains('btn') && e.target.textContent.includes('Shopping')) {
      console.log('Shopping button clicked');
      generateShoppingList();
    }
    
    // Handle modal backdrop clicks
    if (e.target.classList.contains('modal')) {
      const modalId = e.target.id;
      console.log('Modal backdrop clicked:', modalId);
      closeModal(modalId);
    }
    
  } catch (error) {
    console.error('Error in global click handler:', error);
  }
});

// Enhanced keyboard event handler
document.addEventListener('keydown', function(e) {
  try {
    // Enter key on buttons
    if (e.key === 'Enter' && e.target.classList.contains('btn')) {
      e.preventDefault();
      e.target.click();
    }
    
    // Escape to close modals
    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.modal.active');
      if (activeModal) {
        closeModal(activeModal.id);
      }
    }
    
    // Arrow keys for navigation in forms
    if (e.key === 'ArrowRight' && currentStep < 3 && document.querySelector('#profile-page.active')) {
      e.preventDefault();
      nextStep();
    }
    if (e.key === 'ArrowLeft' && currentStep > 1 && document.querySelector('#profile-page.active')) {
      e.preventDefault();
      prevStep();
    }
    
  } catch (error) {
    console.error('Error in keyboard handler:', error);
  }
});

// NEW: Utility functions
function showSuccessMessage(message) {
  // Create and show success toast
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--color-success);
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 10000;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;
  toast.textContent = message;
  
  document.body.appendChild(toast);
  
  // Animate in
  setTimeout(() => {
    toast.style.transform = 'translateX(0)';
  }, 100);
  
  // Remove after 3 seconds
  setTimeout(() => {
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => document.body.removeChild(toast), 300);
  }, 3000);
}

function showErrorMessage(message) {
  // Create and show error toast
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--color-error);
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 10000;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;
  toast.textContent = message;
  
  document.body.appendChild(toast);
  
  // Animate in
  setTimeout(() => {
    toast.style.transform = 'translateX(0)';
  }, 100);
  
  // Remove after 4 seconds
  setTimeout(() => {
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => document.body.removeChild(toast), 300);
  }, 4000);
}

function showRecipeDetails(button) {
  const mealItem = button.closest('.meal-item');
  if (!mealItem) return;
  
  const mealName = mealItem.querySelector('.meal-name').textContent.split(': ')[1];
  
  // Find the meal in our data
  let meal = null;
  Object.values(sampleMeals).flat().forEach(m => {
    if (m.name === mealName) meal = m;
  });
  
  if (!meal) {
    showErrorMessage('Recipe details not available');
    return;
  }
  
  alert(`🍽️ Recipe: ${meal.name}\n\nIngredients:\n${meal.ingredients.join('\n')}\n\nNutrition:\n• ${meal.calories} calories\n• ${meal.protein} protein\n• ${meal.carbs} carbs\n• ${meal.fat} fat`);
}

function generateShoppingList() {
  if (!currentMealPlan.breakfast) {
    showErrorMessage('Please generate your meal plan first!');
    return;
  }
  
  const meals = [currentMealPlan.breakfast, currentMealPlan.lunch, currentMealPlan.dinner, currentMealPlan.snack];
  const allIngredients = meals.reduce((ingredients, meal) => {
    return ingredients.concat(meal.ingredients);
  }, []);
  
  const uniqueIngredients = [...new Set(allIngredients)];
  
  const listText = uniqueIngredients.map(item => `• ${item}`).join('\n');
  
  // Show in alert for now (could be enhanced with a proper modal)
  alert(`🛒 Your Weekly Shopping List:\n\n${listText}\n\nTip: Buy in bulk to save money!`);
  
  showSuccessMessage('Shopping list generated!');
}

// NEW: Enhanced validation with better error messages
function validateCurrentStep() {
  const currentStepElement = document.querySelector(`#step-${currentStep}`);
  const requiredFields = currentStepElement.querySelectorAll('[required]');
  const radioGroups = currentStepElement.querySelectorAll('input[type="radio"]');
  
  // Check required fields
  for (let field of requiredFields) {
    if (!field.value.trim()) {
      field.focus();
      showErrorMessage(`Please fill in: ${field.previousElementSibling?.textContent || 'required field'}`);
      return false;
    }
  }
  
  // Check radio groups
  const radioNames = [...new Set([...radioGroups].map(radio => radio.name))];
  for (let name of radioNames) {
    const checked = currentStepElement.querySelector(`input[name="${name}"]:checked`);
    if (!checked) {
      showErrorMessage(`Please select an option for: ${name.replace('-', ' ')}`);
      return false;
    }
  }
  
  return true;
}

// Enhanced close modal function
function closeModal(modalId) {
  try {
    console.log('Closing modal:', modalId);
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      
      // Reset any timers or states
      if (modalId === 'workout-tracker-modal' && currentWorkoutState.restTimer) {
        clearInterval(currentWorkoutState.restTimer);
        currentWorkoutState.restTimer = null;
      }
      
      // Reset forms if needed
      if (modalId === 'progress-modal') {
        const form = modal.querySelector('form');
        if (form) form.reset();
        
        // Clear selections
        modal.querySelectorAll('.mood-btn.selected').forEach(btn => {
          btn.classList.remove('selected');
        });
      }
      
      console.log('Modal closed successfully:', modalId);
    } else {
      console.warn('Modal not found:', modalId);
    }
  } catch (error) {
    console.error('Error closing modal:', error);
  }
}

// Enhanced reset profile with better confirmation
function resetProfile() {
  try {
    console.log('Reset profile function called');
    
    const confirmReset = confirm('⚠️ Are you sure you want to reset your profile? This will delete all your data and progress.');
    
    if (!confirmReset) {
      console.log('User cancelled profile reset');
      return;
    }
    
    // Double confirmation for safety
    const doubleConfirm = confirm('🚨 Last chance! This will permanently delete:\n\n• Your personal profile\n• All workout history\n• Progress tracking\n• Meal plans\n• Achievements\n\nAre you absolutely sure?');
    
    if (!doubleConfirm) {
      console.log('User cancelled on double confirmation');
      showSuccessMessage('Profile reset cancelled. Your data is safe!');
      return;
    }
    
    console.log('User confirmed profile reset, proceeding...');
    
    // Show loading message
    showSuccessMessage('Resetting profile...');
    
    setTimeout(() => {
      try {
        // Reset all data
        currentUser = null;
        userProfile = {};
        userProgress = [];
        currentWorkoutPlan = {};
        currentMealPlan = {};
        achievements = [];
        workoutHistory = [];
        
        // Reset step counter
        currentStep = 1;
        
        // Clear any stored data
        window.dailyNutrition = {};
        window.shoppingList = [];
        window.savedWorkoutPlans = [];
        
        console.log('Profile reset completed successfully');
        
        showSuccessMessage('Profile reset successfully! Starting fresh...');
        
        setTimeout(() => {
          // Reset UI state
          document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
          document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
          
          // Navigate to landing
          showLanding();
        }, 1000);
        
      } catch (resetError) {
        console.error('Error during profile reset:', resetError);
        showErrorMessage('Error occurred during reset. Please refresh the page.');
      }
    }, 500);
    
  } catch (error) {
    console.error('Error in resetProfile function:', error);
    showErrorMessage('Failed to reset profile. Please try again.');
  }
}

// Enhanced delete account with comprehensive confirmation
function deleteAccount() {
  try {
    console.log('Delete account function called');
    
    const step1 = confirm('⚠️ DELETE ACCOUNT\n\nThis will permanently delete your account and ALL data including:\n\n• Profile information\n• Workout history\n• Progress tracking\n• Meal plans\n• Achievements\n\nThis action CANNOT be undone.\n\nContinue?');
    
    if (!step1) {
      console.log('User cancelled account deletion (step 1)');
      return;
    }
    
    const step2 = confirm('🚨 FINAL WARNING\n\nYou are about to permanently delete your FitStudent AI account.\n\nThis will erase everything and cannot be recovered.\n\nAre you absolutely certain you want to delete your account?');
    
    if (!step2) {
      console.log('User cancelled account deletion (step 2)');
      showSuccessMessage('Account deletion cancelled. Your data is safe!');
      return;
    }
    
    // Final typed confirmation
    const confirmText = prompt('Type "DELETE" (in capital letters) to confirm account deletion:');
    
    if (confirmText !== 'DELETE') {
      console.log('User did not provide correct confirmation text');
      if (confirmText !== null) {
        showErrorMessage('Confirmation text incorrect. Account deletion cancelled.');
      }
      return;
    }
    
    console.log('User confirmed account deletion, proceeding...');
    
    showSuccessMessage('Deleting account...');
    
    setTimeout(() => {
      try {
        // Complete data wipe
        currentUser = null;
        userProfile = {};
        userProgress = [];
        currentWorkoutPlan = {};
        currentMealPlan = {};
        achievements = [];
        workoutHistory = [];
        
        // Clear all additional data
        window.dailyNutrition = {};
        window.shoppingList = [];
        window.savedWorkoutPlans = [];
        
        // Reset UI
        currentStep = 1;
        
        console.log('Account deletion completed');
        
        // Show goodbye message
        alert('Account deleted successfully. We\'re sorry to see you go! 👋\n\nThank you for using FitStudent AI. Take care!');
        
        // Navigate to landing page
        showLanding();
        
      } catch (deleteError) {
        console.error('Error during account deletion:', deleteError);
        showErrorMessage('Error occurred during account deletion. Please contact support.');
      }
    }, 1000);
    
  } catch (error) {
    console.error('Error in deleteAccount function:', error);
    showErrorMessage('Failed to delete account. Please try again.');
  }
}

// NEW: Export progress data
function exportData() {
  if (!currentUser) {
    showErrorMessage('No data to export');
    return;
  }
  
  const exportData = {
    user: currentUser,
    profile: userProfile,
    progress: userProgress,
    workoutHistory: workoutHistory,
    achievements: achievements,
    exportDate: new Date().toISOString()
  };
  
  const dataStr = JSON.stringify(exportData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `fitstudent-data-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showSuccessMessage('Data exported successfully!');
}

// NEW: Import data (basic implementation)
function importData() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  
  input.onchange = function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const importedData = JSON.parse(e.target.result);
        
        // Validate data structure
        if (importedData.user && importedData.profile) {
          currentUser = importedData.user;
          userProfile = importedData.profile;
          userProgress = importedData.progress || [];
          workoutHistory = importedData.workoutHistory || [];
          achievements = importedData.achievements || [];
          
          // Regenerate plans if needed
          if (Object.keys(userProfile).length > 0) {
            generateWorkoutPlan();
            generateMealPlan();
          }
          
          showSuccessMessage('Data imported successfully!');
          updateDashboard();
        } else {
          throw new Error('Invalid data format');
        }
      } catch (error) {
        console.error('Import error:', error);
        showErrorMessage('Failed to import data. Please check the file format.');
      }
    };
    
    reader.readAsText(file);
  };
  
  input.click();
}

// NEW: Update weight function
function updateWeight() {
  const currentWeight = userProfile.weight || 0;
  const newWeight = prompt(`Enter your current weight (kg):\nCurrent: ${currentWeight}kg`);
  
  if (newWeight && !isNaN(newWeight) && newWeight > 0) {
    const weight = parseFloat(newWeight);
    const bmi = calculateBMI(weight, userProfile.height);
    
    // Update profile
    userProfile.weight = weight;
    
    // Add to progress
    userProgress.push({
      date: new Date().toISOString().split('T')[0],
      weight: weight,
      bmi: bmi,
      workoutCompleted: false,
      mood: 'good'
    });
    
    showSuccessMessage(`Weight updated to ${weight}kg (BMI: ${bmi.toFixed(1)})`);
    updateDashboard();
    
    // Refresh progress tab if active
    if (document.querySelector('#progress-tab.active')) {
      loadProgressTab();
    }
  } else if (newWeight !== null) {
    showErrorMessage('Please enter a valid weight');
  }
}

// NEW: Set new goal function
function setNewGoal() {
  const goals = ['weight-loss', 'muscle-gain', 'maintenance', 'fitness'];
  const goalNames = ['Weight Loss', 'Muscle Gain', 'Maintenance', 'General Fitness'];
  
  let goalOptions = 'Choose your new goal:\n\n';
  goals.forEach((goal, index) => {
    goalOptions += `${index + 1}. ${goalNames[index]}\n`;
  });
  
  const choice = prompt(goalOptions + '\nEnter number (1-4):');
  const goalIndex = parseInt(choice) - 1;
  
  if (goalIndex >= 0 && goalIndex < goals.length) {
    userProfile.goal = goals[goalIndex];
    
    // Regenerate plans with new goal
    generateWorkoutPlan();
    generateMealPlan();
    
    showSuccessMessage(`Goal updated to: ${goalNames[goalIndex]}`);
    updateDashboard();
  } else if (choice !== null) {
    showErrorMessage('Please enter a valid option (1-4)');
  }
}

// NEW: Enhanced changeWorkoutType function
function changeWorkoutType(type) {
  console.log('Changing workout type to:', type);
  
  // Map workout types to our sample data
  const typeMap = {
    'strength': 'strength',
    'cardio': 'hiit',
    'hiit': 'hiit',
    'flexibility': 'bodyweight'
  };
  
  const workoutKey = typeMap[type] || 'bodyweight';
  
  if (sampleWorkouts[workoutKey]) {
    currentWorkoutPlan = {
      ...sampleWorkouts[workoutKey],
      customizedFor: userProfile.goal,
      difficulty: userProfile.activityLevel === 'sedentary' ? 'Beginner' : 
                  userProfile.activityLevel === 'light' ? 'Intermediate' : 'Advanced'
    };
    
    loadWorkoutTab();
    showSuccessMessage(`Workout changed to ${type}!`);
  } else {
    showErrorMessage(`${type} workout not available yet`);
  }
}

// NEW: Additional meal and workout functions
function showExerciseDetails(exerciseName) {
  const exerciseInfo = {
    'Push-ups': {
      description: 'A bodyweight exercise that targets chest, shoulders, and triceps.',
      form: 'Keep body straight, hands shoulder-width apart, lower chest to ground.',
      benefits: 'Builds upper body strength, improves core stability.',
      modifications: 'Knee push-ups for beginners, diamond push-ups for advanced.'
    },
    'Squats': {
      description: 'A fundamental lower body exercise targeting quads, glutes, and hamstrings.',
      form: 'Feet shoulder-width apart, lower until thighs parallel to ground.',
      benefits: 'Builds leg strength, improves functional movement.',
      modifications: 'Chair squats for beginners, jump squats for advanced.'
    },
    'Plank': {
      description: 'An isometric core exercise that strengthens the entire core.',
      form: 'Hold straight line from head to heels, engage core muscles.',
      benefits: 'Improves core strength, posture, and stability.',
      modifications: 'Knee planks for beginners, side planks for variation.'
    },
    'Jumping Jacks': {
      description: 'A cardiovascular exercise that works the whole body.',
      form: 'Jump while spreading legs and raising arms overhead.',
      benefits: 'Improves cardiovascular fitness, coordination.',
      modifications: 'Step touch for low impact, add weights for resistance.'
    },
    'Mountain Climbers': {
      description: 'A dynamic exercise combining cardio and core strengthening.',
      form: 'Plank position, alternate bringing knees to chest quickly.',
      benefits: 'Builds core strength, improves cardiovascular fitness.',
      modifications: 'Slow mountain climbers for beginners, cross-body for obliques.'
    },
    'Burpees': {
      description: 'A full-body exercise combining squat, plank, and jump.',
      form: 'Squat down, jump back to plank, push-up, jump forward, jump up.',
      benefits: 'Total body conditioning, improves strength and cardio.',
      modifications: 'Step back burpees for beginners, add push-up for advanced.'
    }
  };
  
  const info = exerciseInfo[exerciseName] || {
    description: 'Exercise information not available.',
    form: 'Please consult a fitness professional for proper form.',
    benefits: 'General fitness benefits apply.',
    modifications: 'Adjust intensity based on your fitness level.'
  };
  
  alert(`🏋️ ${exerciseName}\n\n📋 Description:\n${info.description}\n\n✅ Proper Form:\n${info.form}\n\n💪 Benefits:\n${info.benefits}\n\n🔄 Modifications:\n${info.modifications}`);
}

function saveWorkoutPlan() {
  if (!currentWorkoutPlan.name) {
    showErrorMessage('No workout plan to save');
    return;
  }
  
  // Use in-memory storage instead of localStorage
  const savedPlans = window.savedWorkoutPlans || [];
  const planToSave = {
    ...currentWorkoutPlan,
    savedDate: new Date().toISOString(),
    id: Date.now()
  };
  
  savedPlans.push(planToSave);
  window.savedWorkoutPlans = savedPlans;
  
  showSuccessMessage('Workout plan saved! You can access it later.');
}

function addToShoppingList(mealName) {
  const meal = Object.values(sampleMeals).flat().find(m => m.name === mealName);
  if (!meal) {
    showErrorMessage('Meal not found');
    return;
  }
  
  // Use in-memory storage instead of localStorage
  const shoppingList = window.shoppingList || [];
  meal.ingredients.forEach(ingredient => {
    if (!shoppingList.includes(ingredient)) {
      shoppingList.push(ingredient);
    }
  });
  
  window.shoppingList = shoppingList;
  showSuccessMessage(`Added ingredients for ${mealName} to shopping list!`);
}

function exportShoppingList() {
  const shoppingItems = [...document.querySelectorAll('.shopping-item span')]
    .map(item => item.textContent);
  
  if (shoppingItems.length === 0) {
    showErrorMessage('No items in shopping list');
    return;
  }
  
  const listText = `🛒 FitStudent AI Shopping List\n\nGenerated on: ${new Date().toLocaleDateString()}\n\n${shoppingItems.map((item, index) => `${index + 1}. ${item}`).join('\n')}\n\n💡 Student Tips:\n• Buy in bulk to save money\n• Check for seasonal discounts\n• Compare prices at different stores\n• Use student discount cards`;
  
  // Create downloadable file
  const blob = new Blob([listText], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `shopping-list-${new Date().toISOString().split('T')[0]}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showSuccessMessage('Shopping list exported successfully!');
}

function toggleShoppingItem(checkbox) {
  const item = checkbox.closest('.shopping-item');
  if (checkbox.checked) {
    item.style.opacity = '0.6';
    item.style.textDecoration = 'line-through';
  } else {
    item.style.opacity = '1';
    item.style.textDecoration = 'none';
  }
}

// Enhanced workout generation with better error handling
function generateNewWorkout(buttonElement = null) {
  try {
    console.log('Generating new workout...');
    
    // Get button reference safely
    let btn = buttonElement;
    if (!btn && event && event.target) {
      btn = event.target;
    }
    if (!btn) {
      btn = document.getElementById('generate-new-workout-btn');
    }
    
    if (!btn) {
      console.error('Generate workout button not found');
      showErrorMessage('Button not found');
      return;
    }
    
    const originalText = btn.textContent;
    
    // Show loading state
    btn.textContent = '🔄 Generating...';
    btn.disabled = true;
    btn.classList.add('processing');
    
    setTimeout(() => {
      try {
        // Cycle through different workout types
        const workoutTypes = Object.keys(sampleWorkouts);
        
        if (workoutTypes.length === 0) {
          throw new Error('No workout templates available');
        }
        
        const currentType = Object.keys(sampleWorkouts).find(key => 
          currentWorkoutPlan.name && sampleWorkouts[key].name === currentWorkoutPlan.name
        );
        
        let nextIndex = 0;
        if (currentType) {
          const currentIndex = workoutTypes.indexOf(currentType);
          nextIndex = (currentIndex + 1) % workoutTypes.length;
        }
        
        const newType = workoutTypes[nextIndex];
        
        // Generate new workout plan
        currentWorkoutPlan = {
          ...sampleWorkouts[newType],
          customizedFor: userProfile.goal || 'general-fitness',
          difficulty: getDifficultyLevel(),
          generatedAt: new Date().toISOString()
        };
        
        console.log('New workout generated:', currentWorkoutPlan.name);
        
        // Reset button state
        btn.textContent = originalText;
        btn.disabled = false;
        btn.classList.remove('processing');
        
        // Update UI
        updateDashboard();
        
        // If on workout tab, reload it
        if (document.querySelector('#workout-tab.active')) {
          loadWorkoutTab();
        }
        
        showSuccessMessage(`🏋️ New workout generated: ${currentWorkoutPlan.name}!`);
        
      } catch (error) {
        console.error('Error generating workout:', error);
        
        // Reset button state
        btn.textContent = originalText;
        btn.disabled = false;
        btn.classList.remove('processing');
        
        showErrorMessage('Failed to generate new workout. Please try again.');
      }
    }, 1500);
    
  } catch (error) {
    console.error('Error in generateNewWorkout:', error);
    showErrorMessage('Workout generation failed. Please try again.');
  }
}

// Helper function to determine difficulty level
function getDifficultyLevel() {
  try {
    if (!userProfile.activityLevel) return 'Beginner';
    
    switch (userProfile.activityLevel) {
      case 'sedentary':
      case 'lightly-active':
        return 'Beginner';
      case 'moderately-active':
        return 'Intermediate';
      case 'very-active':
      case 'extremely-active':
        return 'Advanced';
      default:
        return 'Beginner';
    }
  } catch (error) {
    console.error('Error determining difficulty level:', error);
    return 'Beginner';
  }
}

// Enhanced meal plan generation
function generateNewMealPlan(buttonElement = null) {
  try {
    console.log('Generating new meal plan...');
    
    // Get button reference safely
    let btn = buttonElement;
    if (!btn && event && event.target) {
      btn = event.target;
    }
    if (!btn) {
      btn = document.getElementById('generate-new-meal-plan-btn');
    }
    
    if (!btn) {
      console.error('Generate meal plan button not found');
      showErrorMessage('Button not found');
      return;
    }
    
    const originalText = btn.textContent;
    
    // Show loading state
    btn.textContent = '🔄 Generating...';
    btn.disabled = true;
    btn.classList.add('processing');
    
    setTimeout(() => {
      try {
        // Get all available meals
        const allMeals = [...sampleMeals.indianVeg, ...sampleMeals.budgetFriendly];
        
        if (allMeals.length === 0) {
          throw new Error('No meal templates available');
        }
        
        // Shuffle meals for variety
        const shuffled = [...allMeals].sort(() => Math.random() - 0.5);
        
        // Create balanced meal plan
        currentMealPlan = {
          breakfast: shuffled.find(m => m.calories < 400) || shuffled[0],
          lunch: shuffled.find(m => m.calories >= 350 && m.calories <= 500) || shuffled[1] || shuffled[0],
          dinner: shuffled.find(m => m.calories >= 300 && m.calories <= 450) || shuffled[2] || shuffled[0],
          snack: shuffled.find(m => m.calories < 300) || shuffled[0]
        };
        
        // Ensure no duplicate meals if possible
        if (shuffled.length >= 4) {
          const usedMeals = [];
          Object.keys(currentMealPlan).forEach(mealType => {
            let meal = currentMealPlan[mealType];
            let attempts = 0;
            
            while (usedMeals.includes(meal.name) && attempts < 10) {
              meal = shuffled[Math.floor(Math.random() * shuffled.length)];
              attempts++;
            }
            
            currentMealPlan[mealType] = meal;
            usedMeals.push(meal.name);
          });
        }
        
        console.log('New meal plan generated:', Object.values(currentMealPlan).map(m => m.name));
        
        // Reset button state
        btn.textContent = originalText;
        btn.disabled = false;
        btn.classList.remove('processing');
        
        // Update UI
        updateDashboard();
        
        if (document.querySelector('#nutrition-tab.active')) {
          loadNutritionTab();
        }
        
        // Calculate total calories for feedback
        const totalCalories = Object.values(currentMealPlan).reduce((sum, meal) => sum + meal.calories, 0);
        
        showSuccessMessage(`🥗 New meal plan generated! Total: ${totalCalories} calories`);
        
      } catch (error) {
        console.error('Error generating meal plan:', error);
        
        // Reset button state
        btn.textContent = originalText;
        btn.disabled = false;
        btn.classList.remove('processing');
        
        showErrorMessage('Failed to generate new meal plan. Please try again.');
      }
    }, 1500);
    
  } catch (error) {
    console.error('Error in generateNewMealPlan:', error);
    showErrorMessage('Meal plan generation failed. Please try again.');
  }
}

// Enhanced logout function
function logout() {
  try {
    console.log('Logout function called');
    
    if (confirm('Are you sure you want to logout? Your progress will be saved locally.')) {
      // Save current state before logout
      console.log('User confirmed logout, saving state...');
      
      showSuccessMessage('Logged out successfully. See you soon! 👋');
      
      // Reset UI state but keep data
      setTimeout(() => {
        // Reset active states
        document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        // Navigate to landing
        showLanding();
      }, 1000);
    } else {
      console.log('User cancelled logout');
    }
  } catch (error) {
    console.error('Error during logout:', error);
    showErrorMessage('Error during logout. Redirecting to home page.');
    setTimeout(() => showLanding(), 1500);
  }
}

function showSettings() {
  showTab('settings');
  loadSettingsTab();
}

function loadSettingsTab() {
  if (!currentUser || !userProfile) return;
  
  // Update settings display
  document.getElementById('settings-name').textContent = currentUser.name || 'Not set';
  document.getElementById('settings-email').textContent = currentUser.email || 'Not set';
  document.getElementById('settings-goal').textContent = 
    userProfile.goal ? userProfile.goal.replace('-', ' ').toUpperCase() : 'Not set';
  document.getElementById('settings-weight').textContent = 
    userProfile.weight ? `${userProfile.weight} kg` : 'Not set';
  document.getElementById('settings-diet').textContent = 
    userProfile.culturalPref ? userProfile.culturalPref.replace('-', ' ').toUpperCase() : 'Not set';
}

function editUserInfo() {
  const newName = prompt('Enter your name:', currentUser.name || '');
  if (newName && newName.trim()) {
    currentUser.name = newName.trim();
    loadSettingsTab();
    updateDashboard();
    showSuccessMessage('Profile updated successfully!');
  }
}

function editDietPreference() {
  const options = {
    'indian-veg': 'Indian Vegetarian',
    'indian-nonveg': 'Indian Non-Vegetarian', 
    'mediterranean': 'Mediterranean',
    'continental': 'Continental',
    'vegan': 'Vegan',
    'keto': 'Keto-Friendly'
  };
  
  let optionText = 'Choose your dietary preference:\n\n';
  Object.entries(options).forEach(([key, value], index) => {
    optionText += `${index + 1}. ${value}\n`;
  });
  
  const choice = prompt(optionText + '\nEnter number (1-6):');
  const optionIndex = parseInt(choice) - 1;
  const optionKeys = Object.keys(options);
  
  if (optionIndex >= 0 && optionIndex < optionKeys.length) {
    userProfile.culturalPref = optionKeys[optionIndex];
    
    // Regenerate meal plan with new preference
    generateMealPlan();
    
    loadSettingsTab();
    updateDashboard();
    showSuccessMessage(`Diet preference updated to: ${options[optionKeys[optionIndex]]}`);
    
    if (document.querySelector('#nutrition-tab.active')) {
      loadNutritionTab();
    }
  } else if (choice !== null) {
    showErrorMessage('Please enter a valid option (1-6)');
  }
}

// NEW: Workout Tracker Functions
let currentWorkoutState = {
  exercises: [],
  currentExerciseIndex: 0,
  isActive: false,
  startTime: null,
  restTimer: null
};

function showWorkoutTracker() {
  if (!currentWorkoutPlan.name) {
    showErrorMessage('Please generate your workout plan first!');
    return;
  }
  
  // Initialize workout state
  currentWorkoutState = {
    exercises: currentWorkoutPlan.exercises,
    currentExerciseIndex: 0,
    isActive: true,
    startTime: new Date()
  };
  
  document.getElementById('workout-tracker-modal').classList.add('active');
  displayCurrentExercise();
}

function displayCurrentExercise() {
  const exercise = currentWorkoutState.exercises[currentWorkoutState.currentExerciseIndex];
  const exerciseDiv = document.getElementById('current-exercise');
  
  if (!exercise) {
    completeWorkout();
    return;
  }
  
  const exerciseName = exercise.split(':')[0];
  const exerciseDetails = exercise.split(':')[1] || '';
  
  exerciseDiv.innerHTML = `
    <div class="exercise-display">
      <h4>Exercise ${currentWorkoutState.currentExerciseIndex + 1} of ${currentWorkoutState.exercises.length}</h4>
      <h3>${exerciseName}</h3>
      <p class="exercise-instruction">${exerciseDetails}</p>
      <div class="exercise-progress">
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${((currentWorkoutState.currentExerciseIndex + 1) / currentWorkoutState.exercises.length) * 100}%"></div>
        </div>
      </div>
    </div>
  `;
}

function nextExercise() {
  if (currentWorkoutState.currentExerciseIndex < currentWorkoutState.exercises.length - 1) {
    // Start rest timer
    startRestTimer();
  } else {
    completeWorkout();
  }
}

function startRestTimer() {
  let timeLeft = 30; // 30 seconds rest
  const timerDisplay = document.querySelector('.timer-display');
  const restDiv = document.getElementById('rest-timer');
  
  restDiv.style.display = 'block';
  
  currentWorkoutState.restTimer = setInterval(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (timeLeft <= 0) {
      skipRest();
    }
    timeLeft--;
  }, 1000);
}

function skipRest() {
  if (currentWorkoutState.restTimer) {
    clearInterval(currentWorkoutState.restTimer);
    currentWorkoutState.restTimer = null;
  }
  
  document.getElementById('rest-timer').style.display = 'none';
  currentWorkoutState.currentExerciseIndex++;
  displayCurrentExercise();
}

function pauseWorkout() {
  const btn = event.target;
  if (btn.textContent === 'Pause') {
    btn.textContent = 'Resume';
    currentWorkoutState.isActive = false;
    if (currentWorkoutState.restTimer) {
      clearInterval(currentWorkoutState.restTimer);
    }
    showSuccessMessage('Workout paused');
  } else {
    btn.textContent = 'Pause';
    currentWorkoutState.isActive = true;
    showSuccessMessage('Workout resumed');
  }
}

function completeWorkout() {
  if (currentWorkoutState.restTimer) {
    clearInterval(currentWorkoutState.restTimer);
  }
  
  const duration = Math.round((new Date() - currentWorkoutState.startTime) / 1000 / 60); // minutes
  
  // Add to workout history
  workoutHistory.push({
    date: new Date().toISOString().split('T')[0],
    workout: currentWorkoutPlan.name,
    completed: true,
    duration: duration
  });
  
  // Update current progress
  if (userProgress.length > 0) {
    userProgress[userProgress.length - 1].workoutCompleted = true;
  }
  
  // Check for achievements
  checkWorkoutAchievements();
  
  closeModal('workout-tracker-modal');
  showSuccessMessage(`🎉 Workout completed in ${duration} minutes! Great job!`);
  
  updateDashboard();
  
  // If on progress tab, reload charts
  if (document.querySelector('#progress-tab.active')) {
    setTimeout(() => loadProgressTab(), 500);
  }
}

// NEW: Enhanced Recipe Functions
function showRecipeModal(mealName, meal) {
  try {
    console.log('Showing recipe modal for:', mealName);
    
    // Handle both string and object inputs
    let mealData;
    if (typeof meal === 'string') {
      try {
        mealData = JSON.parse(meal.replace(/&apos;/g, "'"));
      } catch (e) {
        // Fallback: find meal in our data
        mealData = Object.values(sampleMeals).flat().find(m => m.name === mealName);
      }
    } else {
      mealData = meal;
    }
    
    if (!mealData) {
      console.error('Recipe data not found for:', mealName);
      showErrorMessage('Recipe details not available');
      return;
    }
    
    console.log('Recipe data loaded:', mealData);
  
  document.getElementById('recipe-title').textContent = mealData.name;
  
  // Generate cooking instructions if not available
  const defaultInstructions = {
    'Protein-Rich Dal Khichdi': [
      'Wash and soak moong dal and rice for 30 minutes',
      'Heat oil in pressure cooker, add cumin seeds',
      'Add dal, rice, turmeric, and water (1:3 ratio)',
      'Pressure cook for 3-4 whistles',
      'Add chopped vegetables and simmer for 5 minutes',
      'Garnish with fresh coriander and serve hot'
    ],
    'Paneer Tikka with Roti': [
      'Cut paneer into cubes and marinate in yogurt and spices for 30 minutes',
      'Heat grill pan or oven to 200°C',
      'Grill paneer cubes until golden brown on all sides',
      'Warm rotis on tawa or microwave',
      'Serve hot paneer with fresh rotis and mint chutney'
    ],
    'Egg Fried Rice': [
      'Heat oil in a large pan or wok',
      'Scramble eggs and set aside',
      'Add cooked rice to the pan and stir-fry',
      'Add mixed vegetables and cook for 2-3 minutes',
      'Add scrambled eggs back to pan',
      'Season with soy sauce and serve hot'
    ],
    'Peanut Butter Banana Smoothie': [
      'Add banana, peanut butter, and milk to blender',
      'Add oats and a pinch of honey if desired',
      'Blend until smooth and creamy',
      'Add ice cubes for a colder smoothie',
      'Pour into glass and enjoy immediately'
    ]
  };
  
  const instructions = mealData.instructions || defaultInstructions[mealData.name] || [
    'Prepare all ingredients as listed',
    'Follow standard cooking methods for the dish type',
    'Cook until ingredients are properly done',
    'Season to taste and serve hot'
  ];
  
  const recipeContent = document.getElementById('recipe-content');
  recipeContent.innerHTML = `
    <div class="recipe-details">
      <div class="recipe-nutrition">
        <h4>📊 Nutrition Information</h4>
        <div class="nutrition-grid">
          <div><strong>Calories:</strong> ${mealData.calories}</div>
          <div><strong>Protein:</strong> ${mealData.protein}</div>
          <div><strong>Carbs:</strong> ${mealData.carbs}</div>
          <div><strong>Fat:</strong> ${mealData.fat}</div>
          <div><strong>Cost:</strong> ${mealData.cost}</div>
          <div><strong>Prep Time:</strong> ${mealData.prep_time || '20-30 mins'}</div>
        </div>
      </div>
      
      <div class="recipe-ingredients">
        <h4>🥘 Ingredients</h4>
        <ul>
          ${mealData.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
        </ul>
      </div>
      
      <div class="recipe-instructions">
        <h4>👨‍🍳 Cooking Instructions</h4>
        <ol>
          ${instructions.map(instruction => `<li>${instruction}</li>`).join('')}
        </ol>
      </div>
      
      <div class="recipe-tips">
        <h4>💡 Student Tips</h4>
        <ul>
          <li>Buy ingredients in bulk to save money</li>
          <li>Prep vegetables on weekends for busy weekdays</li>
          <li>Double the recipe and freeze portions for later</li>
          <li>Use a rice cooker for easier cooking</li>
          <li>Share cooking with roommates to split costs</li>
        </ul>
      </div>
      
      <div class="recipe-variations">
        <h4>🔄 Variations</h4>
        <ul>
          <li>Add different vegetables based on season and availability</li>
          <li>Adjust spices according to your taste preference</li>
          <li>Substitute ingredients if you have allergies</li>
          <li>Make it vegan by using plant-based alternatives</li>
        </ul>
      </div>
    </div>
  `;
  
    document.getElementById('recipe-modal').classList.add('active');
    
    document.getElementById('recipe-modal').classList.add('active');
    
  } catch (error) {
    console.error('Error showing recipe modal:', error);
    showErrorMessage('Failed to load recipe details');
  }
}

function addToShoppingList(mealName = null) {
  try {
    console.log('Adding to shopping list:', mealName);
    
    let ingredients = [];
    
    if (mealName) {
      // Adding specific meal to shopping list
      const meal = Object.values(sampleMeals).flat().find(m => m.name === mealName);
      if (meal && meal.ingredients) {
        ingredients = meal.ingredients;
      } else {
        console.error('Meal not found:', mealName);
        showErrorMessage('Meal not found');
        return;
      }
    } else {
      // Adding from recipe modal
      const recipeTitle = document.getElementById('recipe-title')?.textContent;
      ingredients = [...document.querySelectorAll('#recipe-content .recipe-ingredients li')]
        .map(li => li.textContent);
      
      if (ingredients.length === 0) {
        console.error('No ingredients found in recipe modal');
        showErrorMessage('No ingredients found to add');
        return;
      }
    }
    
    // Use in-memory storage instead of localStorage
    const currentList = window.shoppingList || [];
    let addedCount = 0;
    
    ingredients.forEach(ingredient => {
      if (!currentList.includes(ingredient)) {
        currentList.push(ingredient);
        addedCount++;
      }
    });
    
    window.shoppingList = currentList;
    
    const itemName = mealName || document.getElementById('recipe-title')?.textContent || 'recipe';
    showSuccessMessage(`Added ${addedCount} new ingredients from ${itemName} to your shopping list!`);
    
    if (!mealName) {
      closeModal('recipe-modal');
    }
    
    // Refresh nutrition tab if active
    if (document.querySelector('#nutrition-tab.active')) {
      loadNutritionTab();
    }
    
  } catch (error) {
    console.error('Error adding to shopping list:', error);
    showErrorMessage('Failed to add ingredients to shopping list');
  }
}

// NEW: Enhanced meal interaction
function showRecipeDetails(button) {
  const mealItem = button.closest('.meal-item');
  if (!mealItem) return;
  
  const mealNameElement = mealItem.querySelector('.meal-name');
  if (!mealNameElement) return;
  
  const fullMealText = mealNameElement.textContent;
  const mealName = fullMealText.includes(': ') ? fullMealText.split(': ')[1] : fullMealText;
  
  // Find the meal in our data
  let meal = null;
  Object.values(sampleMeals).flat().forEach(m => {
    if (m.name === mealName) meal = m;
  });
  
  if (!meal) {
    showErrorMessage('Recipe details not available');
    return;
  }
  
  showRecipeModal(mealName, meal);
}

// Enhanced saveProgress function with better validation
function saveProgress() {
  try {
    console.log('Saving progress...');
    
    const weightInput = document.getElementById('current-weight');
    const notesInput = document.getElementById('progress-notes');
    
    if (!weightInput || !notesInput) {
      console.error('Progress form elements not found');
      showErrorMessage('Progress form not properly loaded');
      return;
    }
    
    const weight = parseFloat(weightInput.value);
    const mood = document.querySelector('.mood-btn.selected')?.dataset.mood;
    const workoutCompleted = document.querySelector('input[name="workout-completed"]:checked')?.value;
    const notes = notesInput.value;
    
    // Validation
    if (!weight || isNaN(weight)) {
      showErrorMessage('Please enter a valid weight');
      weightInput.focus();
      return;
    }
    
    if (!mood) {
      showErrorMessage('Please select your mood');
      return;
    }
    
    if (!workoutCompleted) {
      showErrorMessage('Please indicate if you completed your workout');
      return;
    }
    
    if (weight <= 0 || weight > 300) {
      showErrorMessage('Please enter a valid weight (1-300 kg)');
      weightInput.focus();
      return;
    }
    
    if (!userProfile.height) {
      showErrorMessage('Height not found in profile. Please complete your profile setup.');
      return;
    }
    
    const bmi = calculateBMI(weight, userProfile.height);
    
    const progressEntry = {
      date: new Date().toISOString().split('T')[0],
      weight: weight,
      bmi: bmi,
      workoutCompleted: workoutCompleted === 'yes',
      mood: mood,
      notes: notes.trim()
    };
    
    userProgress.push(progressEntry);
    
    // Update current user profile weight
    userProfile.weight = weight;
    
    console.log('Progress saved:', progressEntry);
    
    closeModal('progress-modal');
    showSuccessMessage(`Progress logged! Weight: ${weight}kg, BMI: ${bmi.toFixed(1)}`);
    
    updateDashboard();
    
    if (document.querySelector('#progress-tab.active')) {
      loadProgressTab();
    }
    
    // Reset form
    weightInput.value = '';
    notesInput.value = '';
    document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
    document.querySelectorAll('input[name="workout-completed"]').forEach(input => input.checked = false);
    
    // Check for progress achievements
    checkProgressAchievements();
    
  } catch (error) {
    console.error('Error saving progress:', error);
    showErrorMessage('Failed to save progress. Please try again.');
  }
}

function checkProgressAchievements() {
  const progressCount = userProgress.length;
  
  // Weekly logging achievement
  if (progressCount >= 7 && !achievements.some(a => a.id === 'weekly-logger')) {
    achievements.push({
      id: 'weekly-logger',
      name: 'Consistent Logger',
      description: 'Logged progress for a full week!',
      icon: '📊',
      unlocked: true,
      date: new Date().toISOString().split('T')[0]
    });
    showSuccessMessage('🏆 Achievement unlocked: Consistent Logger!');
  }
  
  // Weight goal achievement (example)
  if (userProgress.length >= 2) {
    const latestWeight = userProgress[userProgress.length - 1].weight;
    const previousWeight = userProgress[userProgress.length - 2].weight;
    
    if (userProfile.goal === 'weight-loss' && latestWeight < previousWeight) {
      if (!achievements.some(a => a.id === 'weight-loss-progress')) {
        achievements.push({
          id: 'weight-loss-progress',
          name: 'Weight Loss Progress',
          description: 'Lost weight since last measurement!',
          icon: '📉',
          unlocked: true,
          date: new Date().toISOString().split('T')[0]
        });
        showSuccessMessage('🏆 Achievement unlocked: Weight Loss Progress!');
      }
    }
  }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 FitStudent AI app initializing...');
  
  try {
    // Initialize event listeners FIRST
    console.log('1. Initializing event listeners...');
    initializeEventListeners();
    
    // Show landing page
    console.log('2. Showing landing page...');
    showLanding();
    
    // Set default tab
    console.log('3. Setting default dashboard tab...');
    showTab('overview');
    
    // Handle browser back/forward
    console.log('4. Setting up browser navigation...');
    window.addEventListener('popstate', function(e) {
      try {
        if (e.state && e.state.page) {
          console.log('Browser navigation:', e.state.page);
          showPage(e.state.page);
        }
      } catch (error) {
        console.error('Error handling browser navigation:', error);
      }
    });
    
    // Add form enhancement
    console.log('5. Enhancing form experience...');
    enhanceFormExperience();
    
    // Add dropdown debugging
    console.log('6. Setting up dropdown debugging...');
    setupDropdownDebugging();
    
    console.log('✅ FitStudent AI app initialized successfully!');
    
  } catch (error) {
    console.error('❌ Critical error during app initialization:', error);
    showErrorMessage('Failed to initialize app. Please refresh the page.');
  }
});

// CRITICAL: Initialize all event listeners with proper error handling
function initializeEventListeners() {
  console.log('Initializing event listeners...');
  
  try {
    // Landing page buttons
    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');
    const getStartedBtn = document.getElementById('get-started-btn');
    const learnMoreBtn = document.getElementById('learn-more-btn');
    
    if (loginBtn) {
      loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Login button clicked');
        showLogin();
      });
    }
    
    if (signupBtn) {
      signupBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Signup button clicked');
        showSignup();
      });
    }
    
    if (getStartedBtn) {
      getStartedBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Get Started button clicked');
        showSignup();
      });
    }
    
    if (learnMoreBtn) {
      learnMoreBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Learn More button clicked');
        scrollToFeatures();
      });
    }
    
    // Auth page buttons
    const toggleAuthLink = document.getElementById('toggle-auth-link');
    const backToHomeBtn = document.getElementById('back-to-home-btn');
    
    if (toggleAuthLink) {
      toggleAuthLink.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Toggle auth link clicked');
        toggleAuthMode();
      });
    }
    
    if (backToHomeBtn) {
      backToHomeBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Back to home button clicked');
        showLanding();
      });
    }
    
    // Profile setup buttons
    const step1NextBtn = document.getElementById('step-1-next');
    const step2PrevBtn = document.getElementById('step-2-prev');
    const step2NextBtn = document.getElementById('step-2-next');
    const step3PrevBtn = document.getElementById('step-3-prev');
    const generatePlansBtn = document.getElementById('generate-plans-btn');
    
    if (step1NextBtn) {
      step1NextBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Step 1 next button clicked');
        if (validateStep1()) {
          nextStep();
        }
      });
    }
    
    if (step2PrevBtn) {
      step2PrevBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Step 2 prev button clicked');
        prevStep();
      });
    }
    
    if (step2NextBtn) {
      step2NextBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Step 2 next button clicked');
        nextStep();
      });
    }
    
    if (step3PrevBtn) {
      step3PrevBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Step 3 prev button clicked');
        prevStep();
      });
    }
    
    if (generatePlansBtn) {
      generatePlansBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Generate plans button clicked');
        generatePlans();
      });
    }
    
    // Dashboard header buttons
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (editProfileBtn) {
      editProfileBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Edit profile button clicked');
        showProfile();
      });
    }
    
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Logout button clicked');
        logout();
      });
    }
    
    // Dashboard navigation tabs
    const navTabs = document.querySelectorAll('.nav-tab[data-tab]');
    navTabs.forEach(tab => {
      tab.addEventListener('click', function(e) {
        e.preventDefault();
        const tabName = this.dataset.tab;
        console.log('Nav tab clicked:', tabName);
        showTab(tabName);
      });
    });
    
    // Overview tab buttons
    const startWorkoutBtn = document.getElementById('start-workout-btn');
    const generateNewWorkoutBtn = document.getElementById('generate-new-workout-btn');
    const viewMealPlanBtn = document.getElementById('view-meal-plan-btn');
    const generateNewMealPlanBtn = document.getElementById('generate-new-meal-plan-btn');
    
    if (startWorkoutBtn) {
      startWorkoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Start workout button clicked');
        startWorkout();
      });
    }
    
    if (generateNewWorkoutBtn) {
      generateNewWorkoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Generate new workout button clicked');
        generateNewWorkout();
      });
    }
    
    if (viewMealPlanBtn) {
      viewMealPlanBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('View meal plan button clicked');
        showTab('nutrition');
      });
    }
    
    if (generateNewMealPlanBtn) {
      generateNewMealPlanBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Generate new meal plan button clicked');
        generateNewMealPlan();
      });
    }
    
    // Workout filter buttons
    const workoutFilterBtns = document.querySelectorAll('[data-workout-type]');
    workoutFilterBtns.forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const workoutType = this.dataset.workoutType;
        console.log('Workout filter clicked:', workoutType);
        changeWorkoutType(workoutType);
      });
    });
    
    // Progress tab buttons
    const logProgressBtn = document.getElementById('log-progress-btn');
    const updateWeightBtn = document.getElementById('update-weight-btn');
    const setNewGoalBtn = document.getElementById('set-new-goal-btn');
    const exportDataBtn = document.getElementById('export-data-btn');
    
    if (logProgressBtn) {
      logProgressBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Log progress button clicked');
        addProgress();
      });
    }
    
    if (updateWeightBtn) {
      updateWeightBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Update weight button clicked');
        updateWeight();
      });
    }
    
    if (setNewGoalBtn) {
      setNewGoalBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Set new goal button clicked');
        setNewGoal();
      });
    }
    
    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Export data button clicked');
        exportData();
      });
    }
    
    // Initialize modal event listeners
    initializeModalListeners();
    
    // Initialize settings event listeners
    initializeSettingsListeners();
    
    // Initialize dropdown handlers for profile page
    setupDropdownHandlers();
    
    console.log('✅ Event listeners initialized successfully');
    
    // Add global error handler for unhandled button clicks
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('btn') && !e.defaultPrevented) {
        const buttonText = e.target.textContent.trim();
        const buttonId = e.target.id;
        const hasDataAction = e.target.dataset.action;
        
        // Only log if button seems to have no handler
        if (!buttonId && !hasDataAction && !e.target.closest('.modal')) {
          console.warn('⚠️ Unhandled button click detected:', buttonText);
        }
      }
    }, true); // Use capture phase
    
  } catch (error) {
    console.error('❌ Critical error initializing event listeners:', error);
    showErrorMessage('Failed to initialize app properly. Please refresh the page.');
  }
}

// Initialize modal event listeners
function initializeModalListeners() {
  console.log('Initializing modal listeners...');
  
  try {
    // Modal close buttons
    const modalCloseButtons = document.querySelectorAll('.modal-close, [data-close]');
    modalCloseButtons.forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const modalId = this.dataset.close || this.closest('.modal').id;
        console.log('Closing modal:', modalId);
        closeModal(modalId);
      });
    });
    
    // Progress modal save button
    const saveProgressBtn = document.getElementById('save-progress-btn');
    if (saveProgressBtn) {
      saveProgressBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Save progress button clicked');
        saveProgress();
      });
    }
    
    // Workout tracker modal buttons
    const nextExerciseBtn = document.getElementById('next-exercise-btn');
    const pauseWorkoutBtn = document.getElementById('pause-workout-btn');
    const completeWorkoutBtn = document.getElementById('complete-workout-btn');
    const skipRestBtn = document.getElementById('skip-rest-btn');
    
    if (nextExerciseBtn) {
      nextExerciseBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Next exercise button clicked');
        nextExercise();
      });
    }
    
    if (pauseWorkoutBtn) {
      pauseWorkoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Pause workout button clicked');
        pauseWorkout();
      });
    }
    
    if (completeWorkoutBtn) {
      completeWorkoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Complete workout button clicked');
        completeWorkout();
      });
    }
    
    if (skipRestBtn) {
      skipRestBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Skip rest button clicked');
        skipRest();
      });
    }
    
    // Recipe modal add to shopping button
    const addToShoppingBtn = document.getElementById('add-to-shopping-btn');
    if (addToShoppingBtn) {
      addToShoppingBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Add to shopping list button clicked');
        addToShoppingList();
      });
    }
    
    console.log('Modal listeners initialized successfully');
    
  } catch (error) {
    console.error('Error initializing modal listeners:', error);
  }
}

// Initialize settings event listeners
function initializeSettingsListeners() {
  console.log('Initializing settings listeners...');
  
  try {
    const editUserInfoBtn = document.getElementById('edit-user-info-btn');
    const editUserEmailBtn = document.getElementById('edit-user-email-btn');
    const changeGoalBtn = document.getElementById('change-goal-btn');
    const updateWeightSettingsBtn = document.getElementById('update-weight-settings-btn');
    const editDietPrefBtn = document.getElementById('edit-diet-pref-btn');
    const exportDataSettingsBtn = document.getElementById('export-data-settings-btn');
    const importDataBtn = document.getElementById('import-data-btn');
    const resetProfileBtn = document.getElementById('reset-profile-btn');
    const deleteAccountBtn = document.getElementById('delete-account-btn');
    
    if (editUserInfoBtn) {
      editUserInfoBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Edit user info button clicked');
        editUserInfo();
      });
    }
    
    if (editUserEmailBtn) {
      editUserEmailBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Edit user email button clicked');
        editUserEmail();
      });
    }
    
    if (changeGoalBtn) {
      changeGoalBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Change goal button clicked');
        setNewGoal();
      });
    }
    
    if (updateWeightSettingsBtn) {
      updateWeightSettingsBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Update weight settings button clicked');
        updateWeight();
      });
    }
    
    if (editDietPrefBtn) {
      editDietPrefBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Edit diet preference button clicked');
        editDietPreference();
      });
    }
    
    if (exportDataSettingsBtn) {
      exportDataSettingsBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Export data settings button clicked');
        exportData();
      });
    }
    
    if (importDataBtn) {
      importDataBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Import data button clicked');
        importData();
      });
    }
    
    if (resetProfileBtn) {
      resetProfileBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Reset profile button clicked');
        resetProfile();
      });
    }
    
    if (deleteAccountBtn) {
      deleteAccountBtn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Delete account button clicked');
        deleteAccount();
      });
    }
    
    console.log('Settings listeners initialized successfully');
    
  } catch (error) {
    console.error('Error initializing settings listeners:', error);
  }
}

// Scroll to features function for Learn More button


function scrollToFeatures() {
  try {
    console.log('Scrolling to features section...');
    
    const featuresSection = document.querySelector('.hero-features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'center'
      });
      
      // Highlight features briefly
      featuresSection.style.transition = 'all 0.3s ease';
      featuresSection.style.transform = 'scale(1.02)';
      featuresSection.style.boxShadow = '0 8px 24px rgba(31, 184, 205, 0.2)';
      
      setTimeout(() => {
        featuresSection.style.transform = 'scale(1)';
        featuresSection.style.boxShadow = 'none';
      }, 1000);
      
      console.log('Scrolled to features successfully');
    } else {
      console.warn('Features section not found');
    }
    
  } catch (error) {
    console.error('Error scrolling to features:', error);
  }
}

// NEW: Enhanced form experience
function enhanceFormExperience() {
  try {
    console.log('Enhancing form experience...');
    
    // Add real-time validation feedback
    const inputs = document.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
      input.addEventListener('blur', function() {
        validateField(this);
      });
      
      input.addEventListener('input', function() {
        // Clear error state on input
        this.style.borderColor = '';
        this.style.boxShadow = '';
      });
    });
    
    // Add progress indicators to multi-step form
    updateStepProgress();
    
  } catch (error) {
    console.error('Error enhancing form experience:', error);
  }
}

// New function for missing editUserEmail
function editUserEmail() {
  const newEmail = prompt('Enter your email:', currentUser.email || '');
  if (newEmail && newEmail.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      showErrorMessage('Please enter a valid email address');
      return;
    }
    
    currentUser.email = newEmail.trim();
    loadSettingsTab();
    showSuccessMessage('Email updated successfully!');
  }
}

// Enhanced complete exercise function
function completeExercise(button) {
  try {
    console.log('Completing exercise...');
    
    const exerciseItem = button.closest('.exercise-item');
    if (exerciseItem) {
      exerciseItem.classList.add('completed');
      button.textContent = '✅ Completed';
      button.disabled = true;
      button.classList.add('btn--success');
      
      showSuccessMessage('Exercise completed! Great job!');
      
      // Check if all exercises are completed
      const allExercises = document.querySelectorAll('.exercise-item');
      const completedExercises = document.querySelectorAll('.exercise-item.completed');
      
      if (allExercises.length === completedExercises.length) {
        setTimeout(() => {
          if (confirm('🎉 All exercises completed! Mark workout as finished?')) {
            showWorkoutTracker();
          }
        }, 1000);
      }
    }
    
  } catch (error) {
    console.error('Error completing exercise:', error);
    showErrorMessage('Failed to complete exercise');
  }
}

// Enhanced mark meal as eaten function
function markMealAsEaten(button) {
  try {
    console.log('Marking meal as eaten...');
    
    const mealItem = button.closest('.meal-item');
    if (mealItem) {
      mealItem.classList.add('completed');
      button.textContent = '✅ Eaten';
      button.disabled = true;
      button.classList.add('btn--success');
      
      // Get meal name and calories
      const mealName = mealItem.querySelector('.meal-name').textContent;
      const calories = mealItem.querySelector('.meal-calories').textContent;
      
      showSuccessMessage(`${mealName.split(': ')[1]} logged! ${calories}`);
      
      // Update daily nutrition tracking
      if (!window.dailyNutrition) window.dailyNutrition = {};
      const today = new Date().toISOString().split('T')[0];
      if (!window.dailyNutrition[today]) window.dailyNutrition[today] = [];
      window.dailyNutrition[today].push({
        meal: mealName,
        calories: calories,
        timestamp: new Date().toISOString()
      });
    }
    
  } catch (error) {
    console.error('Error marking meal as eaten:', error);
    showErrorMessage('Failed to log meal');
  }
}

// Enhanced generate shopping list function
function generateShoppingList() {
  try {
    console.log('Generating comprehensive shopping list...');
    
    if (!currentMealPlan.breakfast) {
      showErrorMessage('Please generate your meal plan first!');
      return;
    }
    
    const meals = [currentMealPlan.breakfast, currentMealPlan.lunch, currentMealPlan.dinner, currentMealPlan.snack];
    const allIngredients = meals.reduce((ingredients, meal) => {
      return ingredients.concat(meal.ingredients);
    }, []);
    
    // Count ingredient frequency
    const ingredientCount = {};
    allIngredients.forEach(ingredient => {
      ingredientCount[ingredient] = (ingredientCount[ingredient] || 0) + 1;
    });
    
    let listText = '🛒 Your Weekly Shopping List\n\n';
    listText += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
    
    // Group ingredients by category
    const categories = {
      'Proteins': ['Eggs', 'Paneer', 'Dal', 'Moong dal', 'Protein powder'],
      'Grains & Carbs': ['Rice', 'Oats', 'Bread', 'Whole wheat roti'],
      'Dairy': ['Milk', 'Greek yogurt', 'Butter', 'Ghee'],
      'Vegetables': ['Mixed vegetables', 'Vegetables'],
      'Pantry Items': ['Turmeric', 'Cumin', 'Spices', 'Salt', 'Soy sauce'],
      'Fruits & Others': ['Banana', 'Peanut butter']
    };
    
    Object.entries(categories).forEach(([category, items]) => {
      const categoryItems = Object.entries(ingredientCount)
        .filter(([ingredient]) => items.some(item => ingredient.toLowerCase().includes(item.toLowerCase())))
        .sort(([a], [b]) => a.localeCompare(b));
      
      if (categoryItems.length > 0) {
        listText += `\n📂 ${category}:\n`;
        categoryItems.forEach(([ingredient, count]) => {
          listText += `   • ${ingredient}${count > 1 ? ` (needed for ${count} meals)` : ''}\n`;
        });
      }
    });
    
    // Add uncategorized items
    const categorizedIngredients = Object.values(categories).flat();
    const uncategorized = Object.entries(ingredientCount)
      .filter(([ingredient]) => !categorizedIngredients.some(item => 
        ingredient.toLowerCase().includes(item.toLowerCase())
      ));
    
    if (uncategorized.length > 0) {
      listText += '\n📂 Other Items:\n';
      uncategorized.forEach(([ingredient, count]) => {
        listText += `   • ${ingredient}${count > 1 ? ` (needed for ${count} meals)` : ''}\n`;
      });
    }
    
    listText += '\n💡 Student Shopping Tips:\n';
    listText += '• Buy in bulk to save money\n';
    listText += '• Check for seasonal discounts\n';
    listText += '• Compare prices at different stores\n';
    listText += '• Use student discount cards\n';
    listText += '• Shop with friends to split costs\n';
    
    // Show in alert for now (could be enhanced with a proper modal)
    alert(listText);
    
    showSuccessMessage('Comprehensive shopping list generated!');
    
  } catch (error) {
    console.error('Error generating shopping list:', error);
    showErrorMessage('Failed to generate shopping list');
  }
}

function validateField(field) {
  let isValid = true;
  let message = '';
  
  if (field.hasAttribute('required') && !field.value.trim()) {
    isValid = false;
    message = 'This field is required';
  } else if (field.type === 'email' && field.value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(field.value)) {
      isValid = false;
      message = 'Please enter a valid email address';
    }
  } else if (field.type === 'number' && field.value) {
    const num = parseFloat(field.value);
    if (field.min && num < parseFloat(field.min)) {
      isValid = false;
      message = `Minimum value is ${field.min}`;
    }
    if (field.max && num > parseFloat(field.max)) {
      isValid = false;
      message = `Maximum value is ${field.max}`;
    }
  }
  
  // Visual feedback
  if (!isValid) {
    field.style.borderColor = 'var(--color-error)';
    field.style.boxShadow = '0 0 0 3px rgba(var(--color-error-rgb), 0.2)';
    
    // Show tooltip with error
    showFieldError(field, message);
  } else {
    field.style.borderColor = 'var(--color-success)';
    field.style.boxShadow = '0 0 0 3px rgba(var(--color-success-rgb), 0.2)';
  }
  
  return isValid;
}

function showFieldError(field, message) {
  // Remove existing error tooltip
  const existingTooltip = field.parentNode.querySelector('.field-error');
  if (existingTooltip) {
    existingTooltip.remove();
  }
  
  // Create error tooltip
  const tooltip = document.createElement('div');
  tooltip.className = 'field-error';
  tooltip.textContent = message;
  tooltip.style.cssText = `
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--color-error);
    color: white;
    padding: 4px 8px;
    font-size: 12px;
    border-radius: 4px;
    margin-top: 4px;
    z-index: 1000;
    white-space: nowrap;
  `;
  
  field.parentNode.style.position = 'relative';
  field.parentNode.appendChild(tooltip);
  
  // Remove after 3 seconds
  setTimeout(() => {
    if (tooltip.parentNode) {
      tooltip.parentNode.removeChild(tooltip);
    }
  }, 3000);
}

function updateStepProgress() {
  try {
    console.log('Updating step progress...');
    
    // This could be called whenever step changes to show completion percentage
    const totalFields = document.querySelectorAll('#profile-page input, #profile-page select').length;
    const completedFields = [...document.querySelectorAll('#profile-page input, #profile-page select')]
      .filter(field => field.value.trim() !== '').length;
    
    const progress = totalFields > 0 ? (completedFields / totalFields) * 100 : 0;
    
    console.log(`Form progress: ${completedFields}/${totalFields} fields completed (${progress.toFixed(1)}%)`);
    
    // Update any progress indicators
    const progressBars = document.querySelectorAll('.progress-fill');
    progressBars.forEach(bar => {
      if (bar.closest('#profile-page')) {
        bar.style.width = `${progress}%`;
      }
    });
    
  } catch (error) {
    console.error('Error updating step progress:', error);
  }
}

// Scroll to features function for Learn More button
function scrollToFeatures() {
  try {
    console.log('Scrolling to features section...');
    
    const featuresSection = document.querySelector('.hero-features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'center'
      });
      
      // Highlight features briefly
      featuresSection.style.transition = 'all 0.3s ease';
      featuresSection.style.transform = 'scale(1.02)';
      featuresSection.style.boxShadow = '0 8px 24px rgba(31, 184, 205, 0.2)';
      
      setTimeout(() => {
        featuresSection.style.transform = 'scale(1)';
        featuresSection.style.boxShadow = 'none';
      }, 1000);
      
      console.log('Scrolled to features successfully');
      showSuccessMessage('Scroll down to explore all features!');
    } else {
      console.warn('Features section not found');
      // Fallback: scroll to hero visual
      const heroVisual = document.querySelector('.hero-visual');
      if (heroVisual) {
        heroVisual.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    
  } catch (error) {
    console.error('Error scrolling to features:', error);
  }
}