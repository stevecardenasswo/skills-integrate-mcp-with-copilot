document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const messageDiv = document.getElementById("message");

  // Function to show message
  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = type;
    messageDiv.classList.remove("hidden");
    setTimeout(() => {
      messageDiv.classList.add("hidden");
    }, 5000);
  }

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      // Clear loading message
      activitiesList.innerHTML = "";

      // Populate activities list
      Object.entries(activities).forEach(([name, details]) => {
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";

        const spotsLeft =
          details.max_participants - details.participants.length;
        const isFull = spotsLeft === 0;

        // Determine spots indicator styling
        let spotsClass = "spots-available";
        if (isFull) {
          spotsClass = "spots-full";
        } else if (spotsLeft <= 3) {
          spotsClass = "spots-limited";
        }

        // Create participants HTML with delete icons
        const participantsHTML =
          details.participants.length > 0
            ? `<div class="participants-section">
              <h5>Registered Students</h5>
              <ul class="participants-list">
                ${details.participants
                  .map(
                    (email) =>
                      `<li><span class="participant-email">${email}</span><button class="delete-btn" data-activity="${name}" data-email="${email}">❌</button></li>`
                  )
                  .join("")}
              </ul>
            </div>`
            : `<p><em>Be the first to register!</em></p>`;

        activityCard.innerHTML = `
          <div class="activity-info">
            <h4>${name}</h4>
            <p>${details.description}</p>
            <div class="activity-meta">
              <p><strong>📅 Schedule:</strong> ${details.schedule}</p>
              <p><strong>👥 Availability:</strong> <span class="spots-indicator ${spotsClass}">${spotsLeft} spots left</span></p>
            </div>
            <div class="participants-container">
              ${participantsHTML}
            </div>
          </div>
          <button class="register-btn" data-activity="${name}" ${isFull ? "disabled" : ""}>
            ${isFull ? "Activity Full" : "Register Now"}
          </button>
          <div class="register-form" id="form-${name.replace(/\s+/g, "-")}" style="display: none;">
            <input type="email" class="email-input" placeholder="your-email@mergington.edu" required />
            <div class="form-actions">
              <button class="submit-register" data-activity="${name}">Sign Up</button>
              <button class="cancel-btn" data-activity="${name}">Cancel</button>
            </div>
          </div>
        `;

        activitiesList.appendChild(activityCard);
      });

      // Add event listeners to delete buttons
      document.querySelectorAll(".delete-btn").forEach((button) => {
        button.addEventListener("click", handleUnregister);
      });

      // Add event listeners to register buttons
      document.querySelectorAll(".register-btn").forEach((button) => {
        button.addEventListener("click", handleRegisterClick);
      });

      // Add event listeners to cancel buttons
      document.querySelectorAll(".cancel-btn").forEach((button) => {
        button.addEventListener("click", handleCancelClick);
      });

      // Add event listeners to submit buttons
      document.querySelectorAll(".submit-register").forEach((button) => {
        button.addEventListener("click", handleSubmitRegister);
      });
    } catch (error) {
      activitiesList.innerHTML =
        "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle register button click
  function handleRegisterClick(event) {
    const button = event.target;
    const activity = button.getAttribute("data-activity");
    const formId = `form-${activity.replace(/\s+/g, "-")}`;
    const form = document.getElementById(formId);
    
    // Hide all other forms
    document.querySelectorAll(".register-form").forEach(f => {
      if (f.id !== formId) f.style.display = "none";
    });
    
    // Toggle this form
    if (form.style.display === "none") {
      form.style.display = "block";
      form.querySelector(".email-input").focus();
    } else {
      form.style.display = "none";
    }
  }

  // Handle cancel button click
  function handleCancelClick(event) {
    const button = event.target;
    const activity = button.getAttribute("data-activity");
    const formId = `form-${activity.replace(/\s+/g, "-")}`;
    const form = document.getElementById(formId);
    form.style.display = "none";
    form.querySelector(".email-input").value = "";
  }

  // Handle submit register
  async function handleSubmitRegister(event) {
    const button = event.target;
    const activity = button.getAttribute("data-activity");
    const formId = `form-${activity.replace(/\s+/g, "-")}`;
    const form = document.getElementById(formId);
    const emailInput = form.querySelector(".email-input");
    const email = emailInput.value;

    if (!email) {
      showMessage("Please enter your email address", "error");
      return;
    }

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(
          activity
        )}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        showMessage(result.message, "success");
        form.style.display = "none";
        emailInput.value = "";
        fetchActivities();
      } else {
        showMessage(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showMessage("Failed to sign up. Please try again.", "error");
      console.error("Error signing up:", error);
    }
  }

  // Handle unregister functionality
  async function handleUnregister(event) {
    const button = event.target;
    const activity = button.getAttribute("data-activity");
    const email = button.getAttribute("data-email");

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(
          activity
        )}/unregister?email=${encodeURIComponent(email)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (response.ok) {
        showMessage(result.message, "success");
        fetchActivities();
      } else {
        showMessage(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showMessage("Failed to unregister. Please try again.", "error");
      console.error("Error unregistering:", error);
    }
  }

  // Initialize app
  fetchActivities();
});
