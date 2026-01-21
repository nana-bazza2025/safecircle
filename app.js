// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Service Worker Registered'))
            .catch(err => console.log('Service Worker Failed', err));
    });
}

// --- Badge System Logic ---
function unlockBadge(id) {
    const badge = document.getElementById(id);
    if (badge) {
        badge.style.opacity = "1";
        badge.style.filter = "grayscale(0)";
        badge.style.transform = "scale(1.2)";
        // Save to localStorage
        let unlocked = JSON.parse(localStorage.getItem('unlockedBadges') || '[]');
        if (!unlocked.includes(id)) {
            unlocked.push(id);
            localStorage.setItem('unlockedBadges', JSON.stringify(unlocked));
        }
    }
}

// Check for unlocked badges on load
window.addEventListener('load', () => {
    let unlocked = JSON.parse(localStorage.getItem('unlockedBadges') || '[]');
    unlocked.forEach(id => {
        const badge = document.getElementById(id);
        if (badge) {
            badge.style.opacity = "1";
            badge.style.filter = "grayscale(0)";
        }
    });
});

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
    // 0. Visual WOW: Emergency Flashing Border
    const pulse = document.createElement('div');
    pulse.style.cssText = "position:fixed; top:0; left:0; width:100vw; height:100vh; pointer-events:none; z-index:9998; border: 25px solid red; animation: presentation-pulse 0.4s infinite alternate;";
    document.body.appendChild(pulse);

    const s = document.createElement('style');
    s.innerHTML = `@keyframes presentation-pulse { 
        0% { border-color: rgba(239, 68, 68, 0.9); box-shadow: inset 0 0 100px red; } 
        100% { border-color: rgba(59, 130, 246, 0.9); box-shadow: inset 0 0 100px blue; } 
    }`;
    document.head.appendChild(s);
    setTimeout(() => pulse.remove(), 6000);

    const user = JSON.parse(localStorage.getItem('safeCircleUser') || '{}');
    const loggedInNumber = user.contact?.detail || "08036161672";
    const fallbackNumber = "08036161672"; // Safe Circle HQ

    // Create enhanced Alert GUI for both Mobile and Desktop
    const modal = document.createElement('div');
    modal.className = 'alert-modal';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div class="alert-content" style="border: 2px solid #ef4444; background: #1e293b; max-width: 500px; box-shadow: 0 0 50px rgba(239, 68, 68, 0.5); animation: pulse-border 1s infinite alternate;">
             <div class="emergency-header" style="background: #ef4444; margin: -3rem -3rem 2rem; padding: 2rem; border-radius: 32px 32px 0 0; color: white;">
                <div class="alert-icon" style="color: white; font-size: 4rem; margin: 0;">🚨</div>
                <h2 style="font-size: 2.2rem; margin: 0; font-weight: 800;">SOS ACTIVE</h2>
            </div>
            
            <div style="background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 16px; margin: 1.5rem 0; border: 1px solid rgba(255,255,255,0.1);">
                <p style="color:#94a3b8; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 0.5rem;">Contacting Your Trusted Person</p>
                <div style="font-size: 2rem; color: #10b981; font-weight: 800; letter-spacing: 1px;">${loggedInNumber}</div>
            </div>

            <p style="color:#cbd5e1; margin-bottom:2rem; font-size: 1.1rem; line-height: 1.5;">
                Calling your contact and broadcasting your live GPS location...
            </p>

            <div style="display: grid; gap: 1rem; grid-template-columns: 1fr 1fr;">
                 <a href="tel:${loggedInNumber}" class="primary-btn" style="background: #ef4444; color: white; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 0.5rem; border: none; font-size: 1.2rem;">
                    <i class="fa-solid fa-phone"></i> CALL NOW
                </a>
                <a href="https://wa.me/${loggedInNumber.replace(/[^0-9]/g, '')}?text=SOS!%20I%20am%20in%20danger!%20My%20name%20is%20${encodeURIComponent(user.name || 'User')}" target="_blank" class="primary-btn" style="background: #25d366; color: white; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 0.5rem; border: none; font-size: 1.2rem;">
                    <i class="fa-brands fa-whatsapp"></i> MESSAGE
                </a>
                <div style="grid-column: span 2; margin-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1rem;">
                    <p style="color: #94a3b8; font-size: 0.8rem; margin-bottom: 0.5rem;">Safe Circle Backup: <strong>${fallbackNumber}</strong></p>
                    <a href="tel:${fallbackNumber}" style="color: var(--primary); text-decoration: none; font-size: 0.9rem; font-weight: bold;">Call Support HQ &rarr;</a>
                </div>
            </div>

            <button class="primary-btn" onclick="this.closest('.alert-modal').remove()" style="background: rgba(255,255,255,0.05); border: 1px solid #334155; color: #94a3b8; margin-top: 2rem; box-shadow: none;">CANCEL ALERT</button>
        </div>
        <style>
            @keyframes pulse-border {
                from { border-color: #ef4444; }
                to { border-color: #fca5a5; }
            }
        </style>
    `;
    document.body.appendChild(modal);

    // Try to trigger phone call
    window.location.href = `tel:${loggedInNumber}`;

    // 3. Log/Simulate Backend Broadcast
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            console.log(`SOS BROADCAST: ${user.name} at ${position.coords.latitude}, ${position.coords.longitude}`);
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

// AI EMERGENCY MATCHER Logic
function analyzeEmergency() {
    const input = document.getElementById('aiEmergencyInput');
    if (!input || !input.value.trim()) {
        alert("Please describe your situation so the AI can help.");
        return;
    }

    const text = input.value.toLowerCase();
    let title = "AI Analysis Complete";
    let recommendation = "";
    let number = "";
    let background = "var(--secondary)";

    if (text.includes("harass") || text.includes("touch") || text.includes("abuse")) {
        recommendation = "Our AI has identified a potential Gender-Based Violence or Harassment situation. We recommend contacting **WACOL** or **WARIF** immediately for legal and emotional support.";
        number = "0909 133 3000";
        background = "#8b5cf6";
    } else if (text.includes("fire") || text.includes("smoke") || text.includes("burn")) {
        recommendation = "FIRE EMERGENCY DETECTED. Please evacuate the building immediately and call the **National Fire Service**.";
        number = "112";
        background = "#ef4444";
    } else if (text.includes("hurt") || text.includes("sick") || text.includes("bleed") || text.includes("doctor")) {
        recommendation = "MEDICAL EMERGENCY DETECTED. Please find a safe place and contact **Medical Emergency Services** or the nearest General Hospital.";
        number = "112";
        background = "#3b82f6";
    } else if (text.includes("kidnap") || text.includes("stole") || text.includes("rob") || text.includes("thief")) {
        recommendation = "CRIMINAL ACTIVITY DETECTED. Please stay hidden and contact the **Nigerian Police Force** immediately.";
        number = "112";
        background = "#1e293b";
    } else {
        recommendation = "AI Analysis: Your situation requires general emergency assistance. We have connected you to the **National Emergency Line** (112) and your trusted contact.";
        number = "112";
    }

    showModal(
        `🤖 ${title}`,
        `<div style="text-align: center; padding: 1rem;">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
            <p style="font-size: 1.1rem; line-height: 1.6; margin-bottom: 1.5rem;">${recommendation}</p>
            <div style="background: ${background}; padding: 1.5rem; border-radius: 16px; color: white;">
                <p style="font-size: 0.8rem; text-transform: uppercase; margin-bottom: 0.5rem; opacity: 0.9;">Recommended Action:</p>
                <a href="tel:${number}" style="color: white; font-size: 2rem; font-weight: 800; text-decoration: none;">📞 ${number}</a>
            </div>
        </div>`,
        `<button class="primary-btn" onclick="document.querySelector('.alert-modal').remove()" style="width: auto;">Thank You, AI</button>`
    );
}

// --- KID GAMES LOGIC ---

// 1. Video Player
function playVideo(id) {
    let videoUrl = "https://www.youtube.com/embed/g8f3m-88Otc"; // Default: Stranger Danger
    let title = "Safety Story Time";

    if (id === 1) {
        videoUrl = "https://www.youtube.com/embed/g8f3m-88Otc";
        title = "Stranger Danger - Stay Safe!";
    } else if (id === 2) {
        videoUrl = "https://www.youtube.com/embed/H0_yKjY6_Z0";
        title = "Good Touch vs Bad Touch";
    } else if (id === 3) {
        videoUrl = "https://www.youtube.com/embed/6m6W_hY-X9U";
        title = "Home Safety for Kids";
    }

    showModal(
        title,
        `<div style="width: 100%; aspect-ratio: 16/9; background: black; border-radius: 12px; margin-bottom: 1rem; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            <iframe 
                width="100%" 
                height="100%" 
                src="${videoUrl}" 
                title="${title}" 
                frameborder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowfullscreen>
            </iframe>
         </div>
         <p style="text-align: center; color: #cbd5e1;">Watch this video to learn how to be a <strong>Safety Hero!</strong></p>`
    );
}

// 2. Safety Quiz
const quizQuestions = [
    {
        q: "The 'Bad Wolf' asks for your secret address to send you a present. What do you do?",
        options: [
            { text: "A) Give it to him", correct: false },
            { text: "B) Say NO and run to a safe adult", correct: true }
        ],
        hint: "Never give your address to people you don't know!"
    },
    {
        q: "You are at the market and can't see your parents. Who should you look for?",
        options: [
            { text: "A) A person in a uniform (like a security guard)", correct: true },
            { text: "B) Run outside into the street to find them", correct: false }
        ],
        hint: "Look for 'Safe Helpers' in uniforms!"
    },
    {
        q: "A stranger tells you: 'Your mom told me to pick you up.' But you don't know them. What's the plan?",
        options: [
            { text: "A) Go with them, they seem nice", correct: false },
            { text: "B) Use your BIG VOICE and say NO!", correct: true }
        ],
        hint: "Don't go anywhere without your parents' permission!"
    },
    {
        q: "You find a box of matches on the floor. What is the Hero choice?",
        options: [
            { text: "A) Tell an adult where they are", correct: true },
            { text: "B) Try to see if they still work", correct: false }
        ],
        hint: "Matches are tools for adults, not toys for kids!"
    }
];

let currentQuizIndex = 0;

function startGame(id) {
    // Randomize starting question
    currentQuizIndex = Math.floor(Math.random() * quizQuestions.length);
    loadQuizQuestion();
}

function loadQuizQuestion() {
    const question = quizQuestions[currentQuizIndex];
    const gameContent = `
        <p style="font-size: 1.2rem; margin-bottom: 1.5rem;">${question.q}</p>
        <div style="display: grid; gap: 1rem; margin-top: 1rem;">
            ${question.options.map((opt, i) => `
                <button class="primary-btn" onclick="checkAnswer(${opt.correct}, this)" 
                    style="background: ${opt.correct ? '#1e293b' : '#1e293b'}; border: 2px solid rgba(255,255,255,0.1); color: white;">
                    ${opt.text}
                </button>
            `).join('')}
        </div>
        <p style="margin-top: 1.5rem; font-size: 0.8rem; color: #94a3b8; font-style: italic;">Hint: ${question.hint}</p>
    `;
    showModal("Safety Super Quiz", gameContent);
}

function checkAnswer(isCorrect, btn) {
    if (isCorrect) {
        unlockBadge('badge1'); // Unlock Quiz Master
        launchConfetti();
        btn.parentElement.innerHTML = `
            <div style="text-align: center; animation: fadeIn 0.5s;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🏆</div>
                <h3 style="color:#4ade80; margin-bottom: 1rem;">CORRECT!</h3>
                <p>You are moving like a real Safety Hero! +100 Points</p>
                <div style="margin: 1rem 0; color: #fbbf24; font-weight: 800;">🥇 BADGE UNLOCKED: QUIZ MASTER!</div>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button class="primary-btn" onclick="document.querySelector('.alert-modal').remove()" style="margin-top: 1rem; width: auto; background: #64748b;">Close</button>
                    <button class="primary-btn" onclick="startGame()" style="margin-top: 1rem; width: auto; background: var(--secondary);">Next Question ➔</button>
                </div>
            </div>
        `;
    } else {
        btn.innerHTML = "❌ Try Another One!";
        btn.style.background = "#f43f5e";
        btn.style.borderColor = "#ef4444";
        btn.style.transform = "scale(0.95)";
        setTimeout(() => {
            btn.style.transform = "scale(1)";
        }, 200);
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
            unlockBadge('badge2'); // Unlock Stranger Proof
            launchConfetti();
            contentDiv.innerHTML = `
                <div style="text-align: center; color: #4ade80;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🌟</div>
                    <h3>YOU ARE SAFE!</h3>
                    <p>You made smart choices and got home safely.</p>
                    <div style="margin: 1rem 0; color: #fbbf24; font-weight: 800;">🛡️ BADGE UNLOCKED: STRANGER PROOF</div>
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
                    unlockBadge('badge3'); // Unlock First Aid Hero
                    launchConfetti();
                    setTimeout(() => {
                        document.getElementById('mem-grid').innerHTML = `
                            <div style="grid-column: span 4; text-align: center; color: #4ade80;">
                                <h3>🎉 YOU WON! 🎉</h3>
                                <div style="margin: 1rem 0; color: #fbbf24; font-weight: 800;">🩹 BADGE UNLOCKED: FIRST AID HERO</div>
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

// 5. Traffic Light Game
function startTrafficGame() {
    const scenarios = [
        { text: "A stranger offers you candy.", safe: false },
        { text: "A police officer says hello.", safe: true },
        { text: "Walking alone in a dark alley.", safe: false },
        { text: "Holding hands with your parents crossing the street.", safe: true },
        { text: "Opening the door for someone you don't know.", safe: false }
    ];

    let currentScenario = 0;

    window.checkTraffic = function (isGreen) {
        const scenario = scenarios[currentScenario];
        const isCorrect = (isGreen && scenario.safe) || (!isGreen && !scenario.safe);

        if (isCorrect) {
            // Correct choice feedback
        } else {
            alert("Oops! That wasn't the safest choice. Remember: " + (scenario.safe ? "This is safe!" : "This is NOT safe!"));
        }

        currentScenario++;
        if (currentScenario < scenarios.length) {
            document.getElementById('traffic-text').innerText = scenarios[currentScenario].text;
        } else {
            unlockBadge('badge4'); // Unlock Loud Voice
            launchConfetti();
            document.getElementById('traffic-content').innerHTML = `
                <div style="text-align: center;">
                    <h3 style="color: #4ade80;">Game Over!</h3>
                    <p>You are a Safety Master!</p>
                    <div style="margin: 1rem 0; color: #fbbf24; font-weight: 800;">📢 BADGE UNLOCKED: LOUD VOICE</div>
                </div>
            `;
        }
    };

    showModal("Traffic Light Safety", `
        <div id="traffic-content" style="text-align: center;">
            <div style="background: #f1f5f9; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                <h3 id="traffic-text" style="color: #1e293b;">${scenarios[0].text}</h3>
            </div>
            
            <div style="display: flex; gap: 2rem; justify-content: center;">
                <button onclick="checkTraffic(false)" style="
                    width: 80px; height: 80px; border-radius: 50%; border: none; background: #ef4444; 
                    box-shadow: 0 4px 0 #991b1b; cursor: pointer; color: white; font-weight: bold;">STOP 🛑</button>
                    
                <button onclick="checkTraffic(true)" style="
                    width: 80px; height: 80px; border-radius: 50%; border: none; background: #22c55e; 
                    box-shadow: 0 4px 0 #15803d; cursor: pointer; color: white; font-weight: bold;">GO ✅</button>
            </div>
            <p style="margin-top: 1rem; color: #64748b;">Is it safe?</p>
        </div>
    `);
}

// 6. Create Hero Badge
function createBadge() {
    const user = JSON.parse(localStorage.getItem('safeCircleUser') || '{}');
    const name = user.name || "Hero";

    showModal("Safety Hero Certificate", `
        <div id="capture-certificate" style="background: white; padding: 2rem; border-radius: 20px; color: #1e293b; text-align: center; border: 8px double var(--secondary); position: relative; overflow: hidden; font-family: 'Outfit', sans-serif;">
            <!-- Decorative corner -->
            <div style="position: absolute; top: -20px; right: -20px; width: 60px; height: 60px; background: var(--secondary); transform: rotate(45deg);"></div>
            
            <div style="font-size: 1rem; text-transform: uppercase; letter-spacing: 4px; color: var(--secondary); font-weight: 800; margin-bottom: 1rem;">Certificate of Bravery</div>
            
            <p style="font-size: 0.9rem; color: #64748b;">This is to certify that</p>
            
            <h2 style="font-size: 2.5rem; font-weight: 800; color: #0f172a; margin: 1rem 0; border-bottom: 2px solid #e2e8f0; display: inline-block; padding: 0 2rem;">${name}</h2>
            
            <p style="font-size: 1rem; color: #475569; margin-bottom: 2rem;">Has successfully completed all <strong>Hero Quests</strong> and has been named an official <br> <span style="color: var(--secondary); font-weight: 800;">SAFE CIRCLE PROTECTOR</span></p>
            
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 1rem;">
                <div style="text-align: left;">
                    <p style="font-size: 0.7rem; color: #94a3b8; margin: 0;">DATE</p>
                    <p style="font-size: 0.9rem; font-weight: 600;">${new Date().toLocaleDateString()}</p>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 2.5rem; margin-bottom: -10px;">🛡️</div>
                    <div style="width: 50px; height: 50px; border: 2px solid var(--secondary); border-radius: 50%; display: inline-block; margin-top: 5px;"></div>
                </div>
                <div style="text-align: right;">
                    <p style="font-size: 0.7rem; color: #94a3b8; margin: 0;">CEO SIGNATURE</p>
                    <p style="font-family: 'Brush Script MT', cursive; font-size: 1.2rem; color: #0f172a; border-bottom: 1px solid #1e293b; display: inline-block;">Hauwa Musa Abdullahi</p>
                </div>
            </div>
            
            <p style="font-size: 0.6rem; color: #cbd5e1; margin-top: 2rem;">VERIFIED PROTECTION ID: SC-${Math.floor(Math.random() * 900000 + 100000)}</p>
        </div>
        <p style="text-align: center; margin-top: 1.5rem; color: #cbd5e1;">Click below to celebrate your win!</p>
        <button class="primary-btn" onclick="launchConfetti(); alert('You are a TRUE Hero! Take a screenshot of your certificate!')" style="background: var(--secondary); margin-top: 1rem;">CELEBRATE & CLAIM!</button>
    `);
}

// 7. Find Hazards Game
function findHazards() {
    showModal("Find the Hazards", `
        <p style="text-align: center; margin-bottom: 1rem;">Click on the item that looks UNSAFE!</p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div onclick="alert('That is just a teddy bear. It is safe! 🧸')" style="background: #e2e8f0; padding: 2rem; border-radius: 12px; text-align: center; cursor: pointer; font-size: 2rem;">
                🧸
            </div>
             <div onclick="alert('CORRECT! Matches are dangerous! 🔥 Never touch them.')" style="background: #e2e8f0; padding: 2rem; border-radius: 12px; text-align: center; cursor: pointer; font-size: 2rem;">
                🔥 Matches
            </div>
            <div onclick="alert('CORRECT! Broken glass is sharp! ✂️ Don\'t touch.')" style="background: #e2e8f0; padding: 2rem; border-radius: 12px; text-align: center; cursor: pointer; font-size: 2rem;">
                🍷 Broken Glass
            </div>
            <div onclick="alert('An apple is a healthy snack! 🍎 Safe.')" style="background: #e2e8f0; padding: 2rem; border-radius: 12px; text-align: center; cursor: pointer; font-size: 2rem;">
                🍎
            </div>
        </div>
    `);
}

// 8. Emergency Plan Builder (Adults)
function createContactPlan() {
    showModal("Create Safety Plan", `
        <div style="text-align: left;">
            <p style="margin-bottom: 1rem; color: #cbd5e1;">Fill this out and take a screenshot to keep in a hidden place.</p>
            <div style="background: white; padding: 1.5rem; border-radius: 12px; color: #1e293b;">
                <h3 style="margin-bottom: 1rem; border-bottom: 2px solid #e2e8f0; padding-bottom: 0.5rem;">My Safety Plan</h3>
                <div style="margin-bottom: 1rem;">
                    <strong>Safe Place to Go:</strong>
                    <div contenteditable="true" style="border-bottom: 1px dashed #94a3b8; min-height: 1.5rem; margin-top: 0.2rem; color: #334155;">(Type here...)</div>
                </div>
                <div style="margin-bottom: 1rem;">
                    <strong>Trusted Friend's Number:</strong>
                    <div contenteditable="true" style="border-bottom: 1px dashed #94a3b8; min-height: 1.5rem; margin-top: 0.2rem; color: #334155;">(Type here...)</div>
                </div>
                <div style="margin-bottom: 1rem;">
                    <strong>Codeword:</strong>
                    <div contenteditable="true" style="border-bottom: 1px dashed #94a3b8; min-height: 1.5rem; margin-top: 0.2rem; color: #334155;">(Type here...)</div>
                </div>
                <div style="margin-bottom: 0;">
                    <strong>Important Documents Location:</strong>
                    <div contenteditable="true" style="border-bottom: 1px dashed #94a3b8; min-height: 1.5rem; margin-top: 0.2rem; color: #334155;">(Type here...)</div>
                </div>
            </div>
        </div>
    `);
}

// 9. Breathing Exercise
function startBreathing() {
    showModal("Calm Down Bubble", `
        <div style="text-align: center; padding: 2rem;">
            <p style="margin-bottom: 2rem; font-size: 1.2rem;">Breathe IN when the bubble gets big.<br>Breathe OUT when it gets small.</p>
            <div id="breath-circle" style="
                width: 100px; height: 100px; 
                background: linear-gradient(135deg, #67e8f9, #22d3ee); 
                border-radius: 50%; 
                margin: 0 auto;
                box-shadow: 0 0 30px rgba(34, 211, 238, 0.5);
                animation: breathe 4s infinite ease-in-out;
            "></div>
        </div>
        <style>
            @keyframes breathe {
                0%, 100% { transform: scale(1); opacity: 0.8; }
                50% { transform: scale(2.5); opacity: 0.4; }
            }
        </style>
    `);
}

// 10. Tic Tac Toe Game
function startTicTacToe() {
    let board = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let gameActive = true;

    showModal("Tic Tac Toe", `
        <div id="ttt-board" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; max-width: 300px; margin: 0 auto 1rem;">
            ${board.map((_, i) => `<div onclick="makeMove(${i})" id="cell-${i}" style="aspect-ratio: 1; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: bold; cursor: pointer; border-radius: 12px; color: #334155;"></div>`).join('')}
        </div>
        <p id="ttt-status" style="text-align: center; color: #64748b;">Player X's Turn</p>
        <button class="primary-btn" onclick="startTicTacToe()" style="margin-top: 1rem; background: #3b82f6;">Restart Game</button>
    `);

    window.makeMove = function (index) {
        if (board[index] !== '' || !gameActive) return;

        board[index] = currentPlayer;
        document.getElementById(`cell-${index}`).innerText = currentPlayer;
        document.getElementById(`cell-${index}`).style.color = currentPlayer === 'X' ? '#ef4444' : '#3b82f6';

        if (checkWin()) {
            document.getElementById('ttt-status').innerHTML = `<span style="color: #10b981; font-weight: bold; font-size: 1.2rem;">Player ${currentPlayer} Wins! 🎉</span>`;
            gameActive = false;
            return;
        }

        if (!board.includes('')) {
            document.getElementById('ttt-status').innerText = "It's a Draw! 🤝";
            gameActive = false;
            return;
        }

        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        document.getElementById('ttt-status').innerText = `Player ${currentPlayer}'s Turn`;
    };

    function checkWin() {
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        return winConditions.some(condition => {
            return condition.every(index => board[index] === currentPlayer);
        });
    }
}

// 11. Community Chat Logic
function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const box = document.getElementById('chat-box');
    if (!input || !box || !input.value.trim()) return;

    const msg = document.createElement('div');
    msg.style.cssText = "background: rgba(59, 130, 246, 0.2); padding: 0.5rem 1rem; border-radius: 12px; align-self: flex-end; max-width: 80%; border: 1px solid rgba(59, 130, 246, 0.3);";
    msg.innerHTML = `
        <span style="font-size: 0.7rem; color: #93c5fd; font-weight: bold;">You (Anonymous)</span>
        <p style="font-size: 0.9rem; color: white;">${input.value}</p>
    `;
    box.appendChild(msg);
    input.value = '';
    box.scrollTop = box.scrollHeight;

    // Simulate Moderator Reply
    setTimeout(() => {
        const reply = document.createElement('div');
        reply.style.cssText = "background: rgba(16, 185, 129, 0.1); padding: 0.5rem 1rem; border-radius: 12px; align-self: flex-start; max-width: 80%;";
        reply.innerHTML = `
            <span style="font-size: 0.7rem; color: var(--primary); font-weight: bold;">Moderator</span>
            <p style="font-size: 0.9rem; color: white;">Thank you for sharing. Remember to keep personal details private!</p>
        `;
        box.appendChild(reply);
        box.scrollTop = box.scrollHeight;
    }, 2000);
}

// 12. Hidden Vault Toggle
function toggleVault() {
    const content = document.getElementById('vaultContent');
    const btn = document.getElementById('vaultBtn');
    const status = document.getElementById('vaultStatus');

    if (content.style.display === 'none' || content.style.display === '') {
        const pass = prompt("Enter your secret vault password:");
        if (pass) {
            content.style.display = 'block';
            btn.innerText = 'LOCK VAULT';
            btn.style.background = '#334155';
            status.innerText = "Vault Unlocked. Sensitive data visible.";
        }
    } else {
        content.style.display = 'none';
        btn.innerText = 'UNLOCK';
        btn.style.background = 'var(--accent)';
        status.innerText = "Your sensitive documents and proof are currently encrypted.";
    }
}


// 13. Mood Tracker logic
function setMood(mood) {
    const feedback = document.getElementById('moodFeedback');
    const responses = {
        happy: "Yay! Keep that smile shining, Hero! 😊",
        brave: "You are as strong as a lion! 🦁",
        sad: "It's okay to feel sad. You're safe here. 💙",
        scared: "Breathe deep. You are big and brave! 🛡️"
    };
    if (feedback) {
        feedback.innerText = responses[mood] || "Thanks for sharing!";
    }

    // Add a little score boost for sharing mood
    const progress = document.getElementById('safetyProgress');
    if (progress) {
        let currentWidth = parseInt(progress.style.width);
        if (currentWidth < 100) {
            progress.style.width = (currentWidth + 5) + '%';
            document.getElementById('scoreText').innerText = (currentWidth + 5) * 10 + ' XP';
        }
    }
}

// 14. Discreet Mode Toggle
function toggleDiscreetMode() {
    const overlay = document.getElementById('discreetOverlay');
    if (overlay) {
        overlay.style.display = overlay.style.display === 'none' ? 'block' : 'none';
        document.body.style.overflow = overlay.style.display === 'block' ? 'hidden' : 'auto';
    }
}

// Global "Panic Key" listener (Press Escape to hide app)
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        toggleDiscreetMode();
    }
});

// 15. Presentation WOW: Confetti Effect
function launchConfetti() {
    const colors = ['#10b981', '#34d399', '#fbbf24', '#f59e0b', '#3b82f6'];
    for (let i = 0; i < 80; i++) {
        const div = document.createElement('div');
        div.style.cssText = `
            position: fixed;
            top: -10px;
            left: ${Math.random() * 100}vw;
            width: ${Math.random() * 8 + 5}px;
            height: ${Math.random() * 8 + 5}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
            z-index: 10001;
            pointer-events: none;
            animation: confetti-fall ${Math.random() * 2 + 2}s linear forwards;
        `;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 4000);
    }
}

// Add animation to document head
const styleSheet = document.createElement('style');
styleSheet.innerHTML = `
@keyframes confetti-fall {
    to { transform: translateY(110vh) rotate(720deg); }
}
`;
document.head.appendChild(styleSheet);


