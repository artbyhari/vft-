const appId = typeof __app_id !== 'undefined' ? __app_id : 'solo-leveling-app';
        let state = {
            player: {
                name: "Jin-Woo",
                level: 1,
                exp: 0,
                expToLevelUp: 1000,
                stats: {
                    strength: 10,
                    agility: 10,
                    stamina: 10,
                    intelligence: 10
                },
                statPoints: 0,
                rank: "E-Rank Hunter",
                lastQuestDate: null
            },
            quests: [
                { id: 1, name: "100 Push-ups", description: "Complete 100 push-ups to increase strength", stat: "strength", xp: 50, reward: 5, completed: false, progress: 0, goal: 100 },
                { id: 2, name: "5km Run", description: "Run 5 kilometers to boost stamina", stat: "stamina", xp: 50, reward: 5, completed: false, progress: 0, goal: 5 },
                { id: 3, name: "Study 1 Hour", description: "Study for 1 hour to enhance intelligence", stat: "intelligence", xp: 50, reward: 5, completed: false, progress: 0, goal: 60 }
            ],
            penaltyQuests: [
                { id: 10, name: "200 Push-ups", description: "Complete 200 push-ups", stat: "strength" },
                { id: 11, name: "200 Squats", description: "Complete 200 squats", stat: "strength" },
                { id: 12, name: "20 KM Run", description: "Run 20 kilometers", stat: "stamina" }
            ],
            hasPenalty: false,
            activePage: 'dashboard',
            inventory: [],
            skills: [
                { id: 'shadow-extraction', name: 'Shadow Extraction', description: 'Extract EXP from thin air once a day.', icon: 'fa-skull', unlocked: false, cooldown: null, cooldownDuration: 24 * 60 * 60 * 1000, effect: { exp: 500 } },
                { id: 'ruler-authority', name: 'Ruler\'s Authority', description: 'Unleashed at Level 10.', icon: 'fa-shield-alt', unlocked: false, requiredLevel: 10 }
            ],
            domElements: {}
        };
        const contentContainer = document.getElementById('content-container');
        const statPointsContainer = document.getElementById('stat-points-container');
        const statPointsDisplay = document.getElementById('stat-points-display');
        const statPointsBtn = document.getElementById('stat-points-btn');
        const questModal = document.getElementById('quest-modal');
        const statModal = document.getElementById('stat-modal');
        const resetModal = document.getElementById('reset-modal');
        const newQuestNameInput = document.getElementById('new-quest-name');
        const newQuestTypeSelect = document.getElementById('new-quest-type');
        const newQuestGoalInput = document.getElementById('new-quest-goal');
        const cancelAddQuestBtn = document.getElementById('cancel-add-quest-btn');
        const confirmAddQuestBtn = document.getElementById('confirm-add-quest-btn');
        const closeStatModalBtn = document.getElementById('close-stat-modal-btn');
        const modalStatPointsDisplay = document.getElementById('modal-stat-points-display');
        const statPointBtns = statModal.querySelectorAll('.stat-point-btn');
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        const toastIcon = document.getElementById('toast-icon');
        const navButtons = document.querySelectorAll('.nav-btn');
        const resetBtn = document.getElementById('reset-btn');
        const cancelResetModalBtn = document.getElementById('cancel-reset-modal-btn');
        const confirmResetModalBtn = document.getElementById('confirm-reset-modal-btn');
        let pose, video, canvas, ctx, animationFrameId;
        let repCount = 0;
        let lastRepTime = 0;
        let repCooldown = 1000;
        let currentExercise = "pushups";
        let currentView = "front";
        let exerciseState = "start";
        
        function saveState() {
            try {
                localStorage.setItem(appId, JSON.stringify(state));
            } catch (e) {
                console.error("Failed to save state to localStorage", e);
            }
        }
        
        function loadState() {
            try {
                const savedState = localStorage.getItem(appId);
                if (savedState) {
                    const parsedState = JSON.parse(savedState);
                    state.player = { ...state.player, ...parsedState.player };
                    state.quests = parsedState.quests;
                    state.hasPenalty = parsedState.hasPenalty;
                    state.activePage = parsedState.activePage || 'dashboard';
                    state.inventory = parsedState.inventory;
                    state.skills = parsedState.skills;
                }
            } catch (e) {
                console.error("Failed to load state from localStorage", e);
            }
        }
        
        function showToast(message, type = 'success') {
            toast.className = `fixed top-4 right-4 text-white px-4 py-2 rounded-lg shadow-lg transform translate-x-full transition-transform duration-300 z-50 flex items-center`;
            toast.classList.remove('bg-danger', 'bg-success', 'hidden');
            toast.classList.add(type === 'success' ? 'bg-success' : 'bg-danger');
            toastIcon.className = `fas mr-2 ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}`;
            toastMessage.textContent = message;
            setTimeout(() => {
                toast.classList.remove('translate-x-full');
            }, 50);
            setTimeout(() => {
                toast.classList.add('translate-x-full');
                setTimeout(() => {
                    toast.classList.add('hidden');
                }, 300);
            }, 3000);
        }
        
        function checkLevelUp() {
            const { player } = state;
            if (player.exp >= player.expToLevelUp) {
                player.level++;
                player.exp -= player.expToLevelUp;
                player.expToLevelUp = Math.round(player.expToLevelUp * 1.5);
                state.inventory.push({
                    id: crypto.randomUUID(), 
                    name: "Stat Point Potion", 
                    icon: "fa-bolt", 
                    type: "consumable", 
                    effect: "Adds 1 stat point"
                });
                state.skills.forEach(skill => {
                    if (skill.requiredLevel && player.level >= skill.requiredLevel) {
                        skill.unlocked = true;
                    }
                });
                showToast(`Level Up! You are now Level ${player.level}! You found a Stat Point Potion!`, 'success');
            }
        }
        
        function renderDashboard() {
            const { player } = state;
            contentContainer.innerHTML = `
                <section id="dashboard-page" class="mb-8">
                    <div class="mb-8 bg-secondary/50 rounded-xl p-6 shadow-lg border border-accent/10 backdrop-blur-sm">
                        <div class="flex items-center space-x-4 mb-6">
                            <div class="relative">
                                <img src="https://placehold.co/64x64/3b82f6/020617?text=JW" alt="Hunter avatar" class="w-16 h-16 rounded-full border-2 border-accent object-cover">
                                <div id="level-display" class="absolute -bottom-1 -right-1 bg-accent text-dark text-xs font-bold rounded-full px-2 py-1">Lv.${player.level}</div>
                            </div>
                            <div>
                                <h2 class="text-xl font-bold glow-text">${player.name}</h2>
                                <p class="text-sm text-gray-400" id="rank-display">${player.rank}</p>
                            </div>
                        </div>
                        <div class="mb-6">
                            <div class="flex justify-between text-sm mb-1">
                                <span>Experience</span>
                                <span id="xp-progress-text">${player.exp}/${player.expToLevelUp} XP</span>
                            </div>
                            <div class="h-3 w-full bg-gray-700 rounded-full overflow-hidden">
                                <div id="xp-bar" class="h-full progress-bar rounded-full" style="width: ${(player.exp / player.expToLevelUp) * 100}%"></div>
                            </div>
                        </div>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div class="bg-primary/50 rounded-lg p-3 text-center border border-accent/10 card-hover flex flex-col justify-center items-center">
                                <div class="text-accent mb-1"><i class="fas fa-fist-raised text-2xl"></i></div>
                                <h3 class="text-sm font-medium mb-1">Strength</h3>
                                <div class="text-xl font-bold glow-text" id="stat-strength">${player.stats.strength}</div>
                            </div>
                            <div class="bg-primary/50 rounded-lg p-3 text-center border border-accent/10 card-hover flex flex-col justify-center items-center">
                                <div class="text-accent mb-1"><i class="fas fa-running text-2xl"></i></div>
                                <h3 class="text-sm font-medium mb-1">Agility</h3>
                                <div class="text-xl font-bold glow-text" id="stat-agility">${player.stats.agility}</div>
                            </div>
                            <div class="bg-primary/50 rounded-lg p-3 text-center border border-accent/10 card-hover flex flex-col justify-center items-center">
                                <div class="text-accent mb-1"><i class="fas fa-heartbeat text-2xl"></i></div>
                                <h3 class="text-sm font-medium mb-1">Stamina</h3>
                                <div class="text-xl font-bold glow-text" id="stat-stamina">${player.stats.stamina}</div>
                            </div>
                            <div class="bg-primary/50 rounded-lg p-3 text-center border border-accent/10 card-hover flex flex-col justify-center items-center">
                                <div class="text-accent mb-1"><i class="fas fa-brain text-2xl"></i></div>
                                <h3 class="text-sm font-medium mb-1">Intelligence</h3>
                                <div class="text-xl font-bold glow-text" id="stat-intelligence">${player.stats.intelligence}</div>
                            </div>
                        </div>
                    </div>
                </section>
            `;
        }
        
        function renderQuestsPage() {
            let questListHtml = '';
            state.quests.forEach(quest => {
                const buttonStatus = quest.completed ? 'disabled' : '';
                const buttonText = quest.completed ? '<i class="fas fa-check mr-1"></i> Completed' : 'Start';
                const buttonClasses = quest.completed ? 'bg-success/20 text-success border border-success/30' : 'bg-accent text-dark hover:bg-accent/80';
                const questStatusClass = quest.completed ? 'quest-complete' : 'quest-incomplete';
                questListHtml += `
                    <div class="rounded-lg p-4 shadow flex flex-col sm:flex-row justify-between items-center transition-all ${questStatusClass} border">
                        <div class="flex-1 w-full sm:w-auto">
                            <h3 class="font-medium ${quest.completed ? 'text-gray-400' : 'text-white'}">${quest.name}</h3>
                            <p class="text-xs ${quest.completed ? 'text-gray-500' : 'text-gray-300'}">${quest.description}</p>
                            ${!quest.completed ? `
                            <div class="mt-2">
                                <div class="h-2 w-full bg-gray-700 rounded-full mb-1">
                                    <div class="h-full progress-bar rounded-full" style="width: ${(quest.progress / quest.goal) * 100}%"></div>
                                </div>
                                <div class="flex justify-between text-xs">
                                    <span>Progress</span>
                                    <span>${quest.progress}/${quest.goal}</span>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                        <button class="mt-4 sm:mt-0 sm:ml-4 px-3 py-2 rounded text-sm font-medium transition-colors quest-btn w-full sm:w-auto ${buttonClasses}" 
                                data-id="${quest.id}" ${buttonStatus}>
                            ${buttonText}
                        </button>
                    </div>
                `;
            });
            let penaltyHtml = '';
            if (state.hasPenalty) {
                let penaltyQuestListHtml = '';
                state.penaltyQuests.forEach(pQuest => {
                    penaltyQuestListHtml += `
                        <div class="rounded-lg p-4 shadow flex flex-col sm:flex-row justify-between items-center transition-all bg-danger/10 border-danger border">
                            <div class="flex-1 w-full sm:w-auto">
                                <h3 class="font-medium text-danger">${pQuest.name}</h3>
                                <p class="text-xs text-gray-300">${pQuest.description}</p>
                            </div>
                        </div>
                    `;
                });
                penaltyHtml = `
                    <div id="penalty-module" class="bg-danger/20 rounded-xl p-4 shadow-lg border border-danger">
                        <h2 class="text-xl font-bold text-danger text-center"><i class="fas fa-skull-crossbones mr-2"></i>PENALTY QUEST!</h2>
                        <p class="text-center text-gray-300 my-2">You have failed to complete your Daily Quest. Complete this to avoid a stat reduction!</p>
                        <div class="space-y-3 mt-4">
                            ${penaltyQuestListHtml}
                        </div>
                        <div class="flex flex-col md:flex-row justify-center space-y-2 md:space-y-0 md:space-x-4 mt-4">
                            <button id="complete-penalty-btn" class="w-full md:w-auto px-6 py-3 rounded-full font-bold text-white bg-danger hover:bg-danger/80 transition-all duration-300 shadow-lg">
                                Complete Penalty
                            </button>
                            <button id="accept-penalty-btn" class="w-full md:w-auto px-6 py-3 rounded-full font-bold text-danger bg-dark hover:bg-dark/80 transition-all duration-300 shadow-lg">
                                Accept Stat Reduction
                            </button>
                        </div>
                    </div>
                `;
            }
            contentContainer.innerHTML = `
                <section id="quests-page" class="mb-8">
                    <div class="flex justify-between items-center mb-4">
                        <h2 class="text-xl font-bold glow-text">
                            <i class="fas fa-tasks mr-2 text-accent"></i> DAILY QUESTS
                        </h2>
                        <div class="flex items-center space-x-2">
                            <button id="add-quest-btn" class="px-3 py-2 rounded-full text-xs font-bold text-dark bg-accent hover:bg-accent/80 transition-colors">
                                <i class="fas fa-plus mr-1"></i> Add
                            </button>
                            <button id="complete-quest-btn" class="px-3 py-2 rounded-full text-xs font-bold text-dark bg-success hover:bg-success/80 transition-colors">
                                <i class="fas fa-check-circle mr-1"></i> Complete
                            </button>
                        </div>
                    </div>
                    <div class="space-y-3" id="quests-container">
                        ${questListHtml}
                    </div>
                    ${penaltyHtml}
                </section>
            `;
            document.querySelectorAll('.quest-btn').forEach(btn => btn.addEventListener('click', (e) => handleQuestProgress(parseInt(e.currentTarget.dataset.id))));
            document.getElementById('add-quest-btn').addEventListener('click', () => toggleModal(questModal, true));
            document.getElementById('complete-quest-btn').addEventListener('click', handleCompleteDailyQuest);
            if (state.hasPenalty) {
                document.getElementById('complete-penalty-btn').addEventListener('click', handleCompletePenalty);
                document.getElementById('accept-penalty-btn').addEventListener('click', handleAcceptPenalty);
            }
        }
        
        function renderInventoryPage() {
            let inventoryItemsHtml = '';
            if (state.inventory.length === 0) {
                inventoryItemsHtml = `<p class="text-center text-gray-400 col-span-full">Your inventory is empty.</p>`;
            } else {
                state.inventory.forEach(item => {
                    const buttonText = item.type === 'consumable' ? 'Use' : 'Equip';
                    inventoryItemsHtml += `
                        <div class="bg-secondary rounded-lg p-4 text-center card-hover border border-accent/10 flex flex-col justify-between items-center">
                            <i class="fas ${item.icon} text-3xl text-accent mb-2"></i>
                            <p class="font-medium text-sm mb-1">${item.name}</p>
                            <p class="text-xs text-gray-400">x1</p>
                            <button class="mt-2 px-3 py-1 rounded-full text-xs font-bold text-dark bg-success hover:bg-success/80 transition-colors use-item-btn" data-id="${item.id}">
                                ${buttonText}
                            </button>
                        </div>
                    `;
                });
            }
            contentContainer.innerHTML = `
                <section id="inventory-page" class="mb-8">
                    <h2 class="text-xl font-bold glow-text mb-4">
                        <i class="fas fa-archive mr-2 text-accent"></i> INVENTORY
                    </h2>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        ${inventoryItemsHtml}
                    </div>
                </section>
            `;
            document.querySelectorAll('.use-item-btn').forEach(btn => btn.addEventListener('click', handleUseItem));
        }
        
        function renderSkillsPage() {
            let skillsHtml = '';
            state.skills.forEach(skill => {
                const isUsable = skill.unlocked && !skill.cooldown;
                const buttonText = isUsable ? 'Use Skill' : (skill.cooldown ? 'On Cooldown' : 'Locked');
                const buttonStatus = isUsable ? '' : 'disabled';
                const buttonClasses = isUsable ? 'bg-accent text-dark hover:bg-accent/80' : 'bg-gray-700 text-gray-500 cursor-not-allowed';
                const cooldownText = skill.cooldown ? `(Ready in ${Math.ceil((skill.cooldownDuration - (Date.now() - skill.cooldown)) / 1000)}s)` : '';
                skillsHtml += `
                    <div class="bg-secondary rounded-lg p-4 flex flex-col items-center card-hover border border-accent/10">
                        <div class="w-12 h-12 bg-accent/10 rounded-full mb-3 flex items-center justify-center text-accent text-xl">
                            <i class="fas ${skill.icon}"></i>
                        </div>
                        <h3 class="font-medium text-center">${skill.name}</h3>
                        <p class="text-xs text-gray-400 text-center mt-1 mb-2">${skill.unlocked ? `Unlocked ${cooldownText}` : (skill.requiredLevel ? `Lv.${skill.requiredLevel} Required` : 'Locked')}</p>
                        <p class="text-xs text-gray-500 text-center">${skill.description}</p>
                        <button class="mt-4 w-full px-3 py-2 rounded-full text-xs font-bold transition-colors use-skill-btn ${buttonClasses}" data-id="${skill.id}" ${buttonStatus}>
                            ${buttonText}
                        </button>
                    </div>
                `;
            });
            contentContainer.innerHTML = `
                <section id="skills-page" class="mb-8">
                    <h2 class="text-xl font-bold glow-text mb-4">
                        <i class="fas fa-scroll mr-2 text-accent"></i> SKILLS
                    </h2>
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                        ${skillsHtml}
                    </div>
                </section>
            `;
            document.querySelectorAll('.use-skill-btn').forEach(btn => btn.addEventListener('click', handleUseSkill));
        }
        
        function renderTrainingPage() {
            contentContainer.innerHTML = `
                <section id="training-page" class="mb-8">
                    <h2 class="text-xl font-bold glow-text">
                        <i class="fas fa-video mr-2 text-accent"></i> TRAINING
                    </h2>
                    <p class="text-gray-400 text-sm mb-4">
                        Select your exercise and view, then perform reps in front of your camera for automatic counting!
                    </p>
                    
                    <!-- Exercise Selection -->
                    <div class="w-full max-w-lg mx-auto mb-4">
                        <label for="exercise-select" class="block text-sm font-medium text-gray-300 mb-2">Select Exercise</label>
                        <select id="exercise-select" class="w-full bg-secondary text-gray-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-accent">
                            <option value="pushups">Push-ups</option>
                            <option value="squats">Squats</option>
                            <option value="pullups">Pull-ups</option>
                        </select>
                    </div>
                    
                    <!-- View Selection -->
                    <div class="w-full max-w-lg mx-auto mb-6">
                        <label class="block text-sm font-medium text-gray-300 mb-2">Select View</label>
                        <div class="flex space-x-2">
                            <button id="front-view-btn" class="view-btn active">Front View</button>
                            <button id="side-view-btn" class="view-btn inactive">Side View</button>
                        </div>
                    </div>
                    
                    <div class="relative w-full max-w-lg mx-auto bg-black rounded-lg overflow-hidden border border-gray-700">
                        <video id="video-feed" class="w-full h-auto" autoplay playsinline></video>
                        <canvas id="pose-canvas" class="absolute top-0 left-0 w-full h-full"></canvas>
                        <div id="training-message" class="absolute bottom-4 left-1/2 -translate-x-1/2 p-2 bg-gray-800 bg-opacity-70 text-white rounded-lg text-sm text-center min-w-[200px]">
                            Adjust your position to fit in the frame.
                        </div>
                    </div>
                    <div class="flex space-x-4 mt-4">
                        <button id="start-training-btn" class="px-6 py-3 rounded-full font-bold text-dark bg-accent hover:bg-accent/80 transition-colors">
                            <i class="fas fa-play mr-2"></i> Start Training
                        </button>
                        <button id="stop-training-btn" class="hidden px-6 py-3 rounded-full font-bold text-dark bg-danger hover:bg-danger/80 transition-colors">
                            <i class="fas fa-stop mr-2"></i> Stop Training
                        </button>
                    </div>
                    <div class="text-center mt-4">
                        <p class="text-2xl font-bold glow-text">Reps: <span id="rep-count">0</span></p>
                    </div>
                </section>
            `;
            
            // Re-bind event listeners for training page
            document.getElementById('start-training-btn').addEventListener('click', startTraining);
            document.getElementById('stop-training-btn').addEventListener('click', stopTraining);
            document.getElementById('exercise-select').addEventListener('change', (e) => {
                currentExercise = e.target.value;
                exerciseState = "start";
                repCount = 0;
                document.getElementById('rep-count').textContent = "0";
            });
            
            // Fixed view selection buttons with proper event listeners
            const frontViewBtn = document.getElementById('front-view-btn');
            const sideViewBtn = document.getElementById('side-view-btn');
            
            frontViewBtn.addEventListener('click', function() {
                currentView = "front";
                frontViewBtn.classList.remove('inactive');
                frontViewBtn.classList.add('active');
                sideViewBtn.classList.remove('active');
                sideViewBtn.classList.add('inactive');
                exerciseState = "start";
                repCount = 0;
                document.getElementById('rep-count').textContent = "0";
                document.getElementById('training-message').textContent = "Switched to Front View. Adjust your position.";
            });
            
            sideViewBtn.addEventListener('click', function() {
                currentView = "side";
                sideViewBtn.classList.remove('inactive');
                sideViewBtn.classList.add('active');
                frontViewBtn.classList.remove('active');
                frontViewBtn.classList.add('inactive');
                exerciseState = "start";
                repCount = 0;
                document.getElementById('rep-count').textContent = "0";
                document.getElementById('training-message').textContent = "Switched to Side View. Adjust your position.";
            });
        }
        
        function renderResetPage() {
            contentContainer.innerHTML = `
                <section id="reset-page" class="flex flex-col items-center justify-center h-full text-center p-8">
                    <h2 class="text-2xl font-bold text-danger mb-4">SYSTEM MANAGEMENT</h2>
                    <p class="text-gray-400 mb-6 max-w-sm">Use this section to manage your System. Proceed with caution, as some actions are permanent.</p>
                    <button id="main-reset-btn" class="px-6 py-3 rounded-full font-bold text-white bg-danger hover:bg-danger/80 transition-colors">
                        <i class="fas fa-sync-alt mr-2"></i> Reset System
                    </button>
                </section>
            `;
            document.getElementById('main-reset-btn').addEventListener('click', () => toggleModal(resetModal, true));
        }
        
        function updateUI() {
            const { player } = state;
            const currentPage = state.activePage;
            if (currentPage === 'dashboard') {
                renderDashboard();
            } else if (currentPage === 'quests') {
                renderQuestsPage();
            } else if (currentPage === 'inventory') {
                renderInventoryPage();
            } else if (currentPage === 'skills') {
                renderSkillsPage();
            } else if (currentPage === 'training') {
                renderTrainingPage();
            } else if (currentPage === 'reset') {
                renderResetPage();
            }
            if (player.statPoints > 0) {
                statPointsContainer.classList.remove('hidden');
                statPointsDisplay.textContent = player.statPoints;
                if (modalStatPointsDisplay) {
                    modalStatPointsDisplay.textContent = player.statPoints;
                }
                statPointBtns.forEach(btn => btn.disabled = false);
            } else {
                statPointsContainer.classList.add('hidden');
                statPointBtns.forEach(btn => btn.disabled = true);
            }
            const today = new Date().toDateString();
            if (player.lastQuestDate && player.lastQuestDate !== today) {
                const lastDate = new Date(player.lastQuestDate);
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                if (lastDate.toDateString() === yesterday.toDateString()) {
                     state.hasPenalty = true;
                }
            } else {
                state.hasPenalty = false;
            }
        }
        
        function handleQuestProgress(questId) {
            const quest = state.quests.find(q => q.id === questId);
            if (!quest || quest.completed) return;
            quest.progress = Math.min(quest.goal, quest.progress + (quest.goal / 5));
            if (quest.progress >= quest.goal) {
                quest.completed = true;
                state.player.stats[quest.stat] += quest.reward;
                showToast(`Quest completed! +${quest.reward} ${quest.stat.charAt(0).toUpperCase() + quest.stat.slice(1)}!`, 'success');
            } else {
                 showToast(`Quest progress updated for ${quest.name}.`, 'success');
            }
            updateUI();
            saveState();
        }
        
        function handleCompleteDailyQuest() {
            const today = new Date().toDateString();
            if (state.player.lastQuestDate === today) {
                showToast("You have already completed your daily quest today.", 'danger');
                return;
            }
            const totalXpGained = state.quests.reduce((acc, quest) => {
                if (quest.completed) return acc + quest.xp;
                return acc;
            }, 0);
            state.player.exp += totalXpGained;
            state.player.lastQuestDate = today;
            state.quests.forEach(q => { q.completed = false; q.progress = 0; });
            checkLevelUp();
            updateUI();
            saveState();
            showToast("Daily Quest Completed! EXP awarded!", 'success');
        }
        
        function handleCompletePenalty() {
            state.hasPenalty = false;
            state.player.lastQuestDate = new Date().toDateString();
            state.quests.forEach(q => { q.completed = false; q.progress = 0; });
            showToast("Penalty Quest Complete! You've avoided a stat reduction.", 'success');
            updateUI();
            saveState();
        }
        
        function handleAcceptPenalty() {
            state.hasPenalty = false;
            state.player.lastQuestDate = new Date().toDateString();
            state.player.stats.strength = Math.max(1, state.player.stats.strength - 1);
            state.player.stats.agility = Math.max(1, state.player.stats.agility - 1);
            state.player.stats.stamina = Math.max(1, state.player.stats.stamina - 1);
            state.player.stats.intelligence = Math.max(1, state.player.stats.intelligence - 1);
            state.quests.forEach(q => { q.completed = false; q.progress = 0; });
            showToast("Penalty accepted. All stats reduced by 1.", 'danger');
            updateUI();
            saveState();
        }
        
        function handleUseItem(event) {
            const itemId = event.currentTarget.dataset.id;
            const itemIndex = state.inventory.findIndex(item => item.id === itemId);
            if (itemIndex > -1) {
                const item = state.inventory[itemIndex];
                if (item.name === "Stat Point Potion") {
                    state.player.statPoints += 1;
                    state.inventory.splice(itemIndex, 1);
                    showToast("You gained 1 Stat Point!", 'success');
                } else {
                    showToast("This item has no 