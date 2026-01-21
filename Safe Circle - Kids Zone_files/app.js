// Main Application Logic

function handleLogin(e) {
    if (e) e.preventDefault();

    const username = document.getElementById('username').value;
    const contactName = document.getElementById('contactName').value;
    const contactDetail = document.getElementById('contactDetail').value;
    const role = localStorage.getItem('selectedRole') || 'adult';

    // Save to local storage (Simulation of backend)
    const user = {
        name: username,
        contact: {
            name: contactName,
            detail: contactDetail
        },
        role: role
    };

    localStorage.setItem('safeCircleUser', JSON.stringify(user));

    // Request Location Permission immediately upon login for safety
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log("Location secured for emergency:", position.coords);
                localStorage.setItem('lastLocation', JSON.stringify({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                }));
            },
            (error) => {
                console.warn("Location permission denied. Emergency features limited.");
            }
        );
    }

    // Redirect
    if (role === 'kid') {
        window.location.href = 'kids.html';
    } else {
        window.location.href = 'adults.html';
    }
}

// SOS Logic
function triggerSOS() {
    // 1. Get Location
    const user = JSON.parse(localStorage.getItem('safeCircleUser') || '{}');

    // Create Alert GUI
    const modal = document.createElement('div');
    modal.className = 'alert-modal';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div class="alert-content" style="border: 2px solid #ef4444; background: #1e293b;">
            <div class="alert-icon" style="color: #ef4444;">🚨</div>
            <h2 style="color:white; margin-bottom:1rem; font-size: 2rem;">EMERGENCY ALERT</h2>
            <p style="color:#cbd5e1; margin-bottom:2rem; font-size: 1.2rem;">
                Notifying <strong>${user.contact?.name || 'Contacts'}</strong>...<br>
                Broadcasting Location...
            </p>
            <div style="height: 4px; width: 100%; background: #334155; margin-bottom: 2rem; border-radius: 2px;">
                <div style="height: 100%; width: 0%; background: #ef4444; animation: progress 3s forwards; border-radius: 2px;"></div>
            </div>
            <button class="primary-btn" onclick="this.closest('.alert-modal').remove()" style="background: #334155; color: white;">CANCEL (Test Mode)</button>
        </div>
        <style>@keyframes progress { to { width: 100%; } }</style>
    `;
    document.body.appendChild(modal);

    // 2. Simulate API Call
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            console.log(`SOS SENT: Lat ${position.coords.latitude}, Lng ${position.coords.longitude}`);
        });
    }
}

// Custom Modal System
function showModal(title, content, actionBtn = null) {
    // Remove existing
    const existing = document.querySelector('.alert-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.className = 'alert-modal fade-in';
    modal.innerHTML = `
        <div class="alert-content" style="border-color: var(--secondary); max-width: 600px; position: relative;">
             <button onclick="this.closest('.alert-modal').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer;">&times;</button>
            <h2 style="color:white; margin-bottom:1.5rem; color: var(--secondary);">${title}</h2>
            <div style="color:#cbd5e1; margin-bottom:2rem; font-size: 1.1rem; line-height: 1.6;">${content}</div>
            <div style="display:flex; justify-content:center; gap:1rem;">
                ${actionBtn ? actionBtn : ''}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// --- KID GAMES LOGIC ---

// 1. Video Player
function playVideo(id) {
    showModal(
        "Playing Content",
        `<div style="aspect-ratio: 16/9; background: black; display: flex; align-items: center; justify-content: center; border-radius: 12px; margin-bottom: 1rem;">
            <span style="font-size: 3rem;">▶️</span>
         </div>
         <p>Watch carefully: How do they stay safe?</p>`
    );
}

// 2. Safety Quiz
function startGame(id) {
    const gameContent = `
        <p style="font-size: 1.2rem; margin-bottom: 1.5rem;">The <strong>'Bad Wolf'</strong> asks for your secret address to send you a present. What do you do?</p>
        <div style="display: grid; gap: 1rem; margin-top: 1rem;">
            <button class="primary-btn" onclick="checkAnswer(false, this)" style="background: #f87171; color: white;">A) Give it to him</button>
            <button class="primary-btn" onclick="checkAnswer(true, this)" style="background: #10b981; color: white;">B) Say NO and run to a safe adult</button>
        </div>
    `;
    showModal("Safety Quiz", gameContent);
}

function checkAnswer(isCorrect, btn) {
    if (isCorrect) {
        btn.parentElement.innerHTML = `
            <div style="text-align: center; animation: fadeIn 0.5s;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🏆</div>
                <h3 style="color:#4ade80; margin-bottom: 1rem;">CORRECT!</h3>
                <p>You kept your information safe! +100 Points</p>
                <button class="primary-btn" onclick="document.querySelector('.alert-modal').remove()" style="margin-top: 1rem; width: auto;">Play Again</button>
            </div>
        `;
    } else {
        btn.innerText = "❌ Try Again";
        btn.style.transform = "scale(0.95)";
        setTimeout(() => btn.style.transform = "scale(1)", 200);
    }
}

// 3. Safe Path Game
function startSafePathGame() {
    let step = 0;

    // Simple state machine for the game
    window.gameNextStep = function (choice) {
        const contentDiv = document.getElementById('game-container');

        if (choice === 'start') {
            step = 1;
            contentDiv.innerHTML = `
                <p>You are walking home from school. A stranger in a car pulls up and offers you candy.</p>
                <div style="display: grid; gap: 1rem; margin-top: 2rem;">
                    <button class="primary-btn" onclick="gameNextStep('car')" style="background: #f43f5e;">Go to the car</button>
                    <button class="primary-btn" onclick="gameNextStep('run')" style="background: #3b82f6;">Run away to the store</button>
                </div>
            `;
        } else if (choice === 'car') {
            contentDiv.innerHTML = `
                <div style="text-align: center; color: #f87171;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">⚠️</div>
                    <h3>Oh no! unsafe choice.</h3>
                    <p>Never go near a stranger's car. Try again!</p>
                    <button class="primary-btn" onclick="startSafePathGame()" style="margin-top: 1rem;">Restart</button>
                </div>
            `;
        } else if (choice === 'run') {
            contentDiv.innerHTML = `
                <p>Good job! You ran to the store where there are people.</p>
                <p>Now, the store owner asks if you are okay. What do you say?</p>
                <div style="display: grid; gap: 1rem; margin-top: 2rem;">
                    <button class="primary-btn" onclick="gameNextStep('win')" style="background: #10b981;">"I need to call my parents"</button>
                    <button class="primary-btn" onclick="gameNextStep('quiet')" style="background: #fbbf24; color: black;">Say nothing and leave</button>
                </div>
            `;
        } else if (choice === 'win') {
            contentDiv.innerHTML = `
                <div style="text-align: center; color: #4ade80;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🌟</div>
                    <h3>YOU ARE SAFE!</h3>
                    <p>You made smart choices and got home safely.</p>
                    <button class="primary-btn" onclick="document.querySelector('.alert-modal').remove()" style="margin-top: 1rem;">Finish</button>
                </div>
            `;
        } else if (choice === 'quiet') {
            contentDiv.innerHTML = `
                <p>It's hard to be brave, but you need to ask for help! Try to use your voice.</p>
                <button class="primary-btn" onclick="gameNextStep('start')" style="margin-top: 1rem;">Try Again</button>
            `;
        }
    };

    showModal("Safe Path Adventure", `
        <div id="game-container">
            <p>Guide your character home safely by making the right choices!</p>
            <div style="font-size: 3rem; text-align: center; margin: 2rem;">🚶‍♂️ 🏠</div>
            <button class="primary-btn" onclick="gameNextStep('start')">Start Walking</button>
        </div>
    `);
}

// 4. Memory Game
function startMemoryGame() {
    const symbols = ['👮', '👮', '🚑', '🚑', '🚒', '🚒', '🏠', '🏠'];
    // Shuffle
    symbols.sort(() => Math.random() - 0.5);

    let cardsHtml = '';
    symbols.forEach((s, i) => {
        cardsHtml += `
            <div class="mem-card" data-val="${s}" id="card-${i}" onclick="flipCard(${i})" 
                style="aspect-ratio: 1; background: #334155; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 2rem; transition: transform 0.3s; color: transparent;">
                ${s}
            </div>
        `;
    });

    showModal("Safety Memory Match", `
        <div id="mem-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; max-width: 300px; margin: 0 auto;">
            ${cardsHtml}
        </div>
        <p style="text-align: center; margin-top: 1rem;">Find the matching pairs!</p>
        <p style="text-align: center; font-size: 0.8rem; color: #94a3b8;">Click cards to flip</p>
    `);

    // Game State
    let flipped = [];
    let matched = [];

    window.flipCard = function (i) {
        if (flipped.length >= 2 || flipped.includes(i) || matched.includes(i)) return;

        const card = document.getElementById(`card-${i}`);
        card.style.background = 'white';
        card.style.color = 'black'; // Reveal
        flipped.push(i);

        if (flipped.length === 2) {
            const [a, b] = flipped;
            const cardA = document.getElementById(`card-${a}`);
            const cardB = document.getElementById(`card-${b}`);

            if (cardA.innerText === cardB.innerText) {
                matched.push(a, b);
                flipped = [];
                if (matched.length === symbols.length) {
                    setTimeout(() => {
                        document.getElementById('mem-grid').innerHTML = `
                            <div style="grid-column: span 4; text-align: center; color: #4ade80;">
                                <h3>🎉 YOU WON! 🎉</h3>
                            </div>
                         `;
                    }, 500);
                }
            } else {
                setTimeout(() => {
                    document.getElementById(`card-${a}`).style.color = 'transparent';
                    document.getElementById(`card-${a}`).style.background = '#334155';
                    document.getElementById(`card-${b}`).style.color = 'transparent';
                    document.getElementById(`card-${b}`).style.background = '#334155';
                    flipped = [];
                }, 1000);
            }
        }
    }
}
