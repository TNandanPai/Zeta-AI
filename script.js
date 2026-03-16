async function sendMessage() {
    const input = document.getElementById('userInput');
    const message = input.value.trim();
    if (!message) return;

    const chatBox = document.getElementById('chatMessages');
    chatBox.innerHTML += `<p class="user-msg"><strong>You:</strong> ${message}</p>`;
    input.value = '';

    const loadingMessage = document.createElement('p');
    loadingMessage.className = 'bot-msg';
    loadingMessage.innerHTML = '<strong>Bot:</strong> Thinking...';
    chatBox.appendChild(loadingMessage);

    try {
        const response = await fetch("http://localhost:3000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: message })
        });

        const data = await response.json();

        if (!response.ok || !data.candidates) {
            console.log("Server/API Error:", data);
            loadingMessage.innerHTML = "<strong>Bot:</strong> Server Error. Check console.";
            return;
        }

        const botResponse = data.candidates[0].content.parts[0].text;
        loadingMessage.innerHTML = `<strong>Bot:</strong> ${botResponse}`;

    } catch (error) {
        loadingMessage.innerHTML = '<strong>Bot:</strong> Error retrieving response.';
        console.error('Error:', error);
    }
}

// Authentication Mock Functions
function login() {
    const user = document.getElementById('loginUsername');
    const pass = document.getElementById('loginPassword');
    
    if (user && pass && user.value.trim() !== '' && pass.value.trim() !== '') {
        // Redirect to chat
        window.location.href = 'chat.html';
    } else {
        alert('Please enter both username and password.');
    }
}

function signup() {
    const user = document.getElementById('signupUsername');
    const pass = document.getElementById('signupPassword');
    
    if (user && pass && user.value.trim() !== '' && pass.value.trim() !== '') {
        // Redirect to login after successful "signup"
        alert('Account created successfully! Please log in.');
        window.location.href = 'login.html';
    } else {
        alert('Please fill out all fields to sign up.');
    }
}

function logout() {
    // Redirect to login page
    window.location.href = 'login.html';
}