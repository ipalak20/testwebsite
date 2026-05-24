// DOM Elements
const skillForm = document.getElementById('skillForm');
const skillsContainer = document.getElementById('skillsContainer');

// Load skills and requests from localStorage
let skillsArray = JSON.parse(localStorage.getItem('skills')) || [];
let requestsArray = JSON.parse(localStorage.getItem('requests')) || [];

// Get correct username from prompt
let currentUser = "";
while (!currentUser) {
    currentUser = prompt("Enter your name:").trim();
}
alert("You are logged in as: " + currentUser);

// Function to display skills
function displaySkills() {
    skillsContainer.innerHTML = '';

    if (skillsArray.length === 0) {
        skillsContainer.innerHTML = "<p style='text-align:center; color:gray;'>No skills posted yet.</p>";
        return;
    }

    skillsArray.forEach((skill, index) => {
        const skillCard = document.createElement('div');
        skillCard.classList.add('skill-card');

        const isOwner = skill.name.toLowerCase() === currentUser.toLowerCase();

        skillCard.innerHTML = `
            <h3>${skill.name}</h3>
            <p><strong>Offering:</strong> ${skill.skill}</p>
            <p><strong>Looking for:</strong> ${skill.need}</p>
            <p>${skill.details}</p>
            <div style="display:flex; gap:10px;">
                <button class="exchange-btn" ${isOwner ? "" : `onclick="requestSkill(${index})"`}>
                    ${isOwner ? "Your Skill" : "Request Skill"}
                </button>
                ${isOwner ? `
                    <button class="exchange-btn" style="background:red; color:white;" onclick="deleteSkill(${index})">
                        Delete Skill
                    </button>` 
                : ""}
            </div>
        `;
        skillsContainer.appendChild(skillCard);
    });
}

// Handle skill request
function requestSkill(index) {
    const requestedSkill = skillsArray[index];

    if (requestedSkill.name.toLowerCase() === currentUser.toLowerCase()) {
        alert("You cannot request your own skill!");
        return;
    }

    const newRequest = {
        skillIndex: index,
        skillName: requestedSkill.skill,
        owner: requestedSkill.name,
        requester: currentUser,
        status: "Pending"
    };

    requestsArray.push(newRequest);
    localStorage.setItem('requests', JSON.stringify(requestsArray));

    alert(`Request sent to ${requestedSkill.name}!\nThey offer: "${requestedSkill.skill}"`);

    notifyRequests();
}

// Delete a skill (only for owner)
function deleteSkill(index) {
    const skillToDelete = skillsArray[index];

    if (skillToDelete.name.toLowerCase() !== currentUser.toLowerCase()) {
        alert("You can only delete your own skills!");
        return;
    }

    if (confirm(`Are you sure you want to delete your skill: "${skillToDelete.skill}"?`)) {
        skillsArray.splice(index, 1);
        localStorage.setItem('skills', JSON.stringify(skillsArray));
        displaySkills();
        alert("Skill deleted successfully.");
    }
}

// Notify current user of incoming requests
function notifyRequests() {
    const myRequests = requestsArray.filter(req =>
        req.owner.toLowerCase() === currentUser.toLowerCase() && req.status === "Pending"
    );

    myRequests.forEach(req => {
        alert(`You have a new skill request from ${req.requester} for your skill: "${req.skillName}"`);
        req.status = "Notified";
    });

    localStorage.setItem('requests', JSON.stringify(requestsArray));
}

// Handle form submission
skillForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const skill = document.getElementById('skill').value.trim();
    const need = document.getElementById('need').value.trim();
    const details = document.getElementById('details').value.trim();

    if (!skill || !need || !details) {
        alert("Please fill all fields!");
        return;
    }

    const newSkill = { 
        name: currentUser, 
        skill, 
        need, 
        details 
    };

    skillsArray.push(newSkill);
    localStorage.setItem('skills', JSON.stringify(skillsArray));

    displaySkills();
    skillForm.reset();
});

// Initial load
displaySkills();
notifyRequests();
