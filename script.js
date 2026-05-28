// Живой счет раундов внутри текущего матча
let playerScore = 0;
let botScore = 0;
let currentRound = 1;

// Здоровье участников дуэли
let playerHP = 100;
let enemyHP = 100; // Жизнь Бота добавлена!

let p1Choice = null;
let p2Choice = null;

// Таймер ходов
let timeLeft = 10;
let timerInterval = null;

const weaponOptions = ['rock', 'scissors', 'paper'];
const weaponEmojis = { rock: '✊', scissors: '✌️', paper: '✋' };

// Старт игры
function startGame() {
    playerScore = 0;
    botScore = 0;
    currentRound = 1;
    playerHP = 100;
    enemyHP = 100;
    
    document.getElementById('score-player').innerText = '0';
    document.getElementById('score-bot').innerText = '0';
    document.getElementById('round-title').innerText = 'РАУНД 1';
    
    updateHPBars();
    
    document.getElementById('menu-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    
    resetRoundInterface();
    startTimer();
}

// Запуск 10-секундного отсчета раунда
function startTimer() {
    clearInterval(timerInterval);
    timeLeft = 10;
    
    const timerDisplay = document.getElementById('timer-display');
    timerDisplay.innerText = timeLeft + 's';
    timerDisplay.classList.remove('urgent');
    
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft + 's';
        
        if (timeLeft <= 3) {
            timerDisplay.classList.add('urgent');
        }
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            forceAutoChoice();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

// Если игрок проспал 10 секунд — берем рандомный предмет
function forceAutoChoice() {
    document.getElementById('battle-status').innerText = 'ВРЕМЯ ИСТЕКЛО! АВТОВЫБОР!';
    const randomWeapon = weaponOptions[Math.floor(Math.random() * weaponOptions.length)];
    handleChoice(randomWeapon);
}

// Логика выбора оружия
function handleChoice(choice) {
    stopTimer();
    p1Choice = choice;
    
    // Бот делает мгновенный выбор
    p2Choice = weaponOptions[Math.floor(Math.random() * weaponOptions.length)];
    
    animateFight();
}

// Боевая анимация персонажей
function animateFight() {
    document.getElementById('controls').style.pointerEvents = 'none';
    
    const pChar = document.getElementById('player-character');
    const eChar = document.getElementById('enemy-character');
    
    // Персонажи начинают трястись (подготовка к выпаду)
    pChar.classList.add('preparing');
    eChar.classList.add('preparing');

    setTimeout(() => {
        pChar.classList.remove('preparing');
        eChar.classList.remove('preparing');

        // Персонажи делают резкий выпад вперед
        pChar.classList.add('p-attack');
        eChar.classList.add('e-attack');

        // Показываем их жесты прямо над ними
        revealChoices();

        // Момент удара и вспышки
        setTimeout(() => {
            triggerHitVisuals();
            calculateRoundResult();
        }, 150);

    }, 1200); // 1.2 секунды тряски
}

// Показать значки оружия над головами
function revealChoices() {
    const pVisual = document.getElementById('player-hand-visual');
    const eVisual = document.getElementById('enemy-hand-visual');
    
    pVisual.innerText = weaponEmojis[p1Choice];
    eVisual.innerText = weaponEmojis[p2Choice];
    
    pVisual.classList.add('reveal');
    eVisual.classList.add('reveal');
}

// Вспышка и сотрясение арены
function triggerHitVisuals() {
    document.getElementById('hit-flash').classList.add('active');
    document.getElementById('arena').classList.add('screen-shake');
    
    setTimeout(() => {
        document.getElementById('hit-flash').classList.remove('active');
        document.getElementById('arena').classList.remove('screen-shake');
    }, 300);
}

// Подсчет результатов СРАЗУ ВО ВРЕМЯ ИГРЫ + манипуляции с HP
function calculateRoundResult() {
    let winner = 'draw';
    
    if (p1Choice !== p2Choice) {
        if (
            (p1Choice === 'rock' && p2Choice === 'scissors') ||
            (p1Choice === 'scissors' && p2Choice === 'paper') ||
            (p1Choice === 'paper' && p2Choice === 'rock')
        ) {
            winner = 'p1';
        } else {
            winner = 'p2';
        }
    }

    const log = document.getElementById('battle-status');

    if (winner === 'p1') {
        playerScore++; // Очко игроку мгновенно
        document.getElementById('score-player').innerText = playerScore;
        
        // Наносим урон Боту (-20) и восстанавливаем здоровье Игроку (+10 бонусом)
        enemyHP -= 20;
        playerHP = Math.min(100, playerHP + 10); 
        
        log.innerText = `ТВОЯ ПОБЕДА! Бот теряет HP! ты +10 HP`;
    } else if (winner === 'p2') {
        botScore++; // Очко боту мгновенно
        document.getElementById('score-bot').innerText = botScore;
        
        // Получаем урон сами (-20 HP)
        playerHP -= 20;
        
        log.innerText = `БОТ ПОБЕЖДАЕТ! Ты теряешь 20 HP!`;
    } else {
        log.innerText = 'НИЧЬЯ В РАУНДЕ! ОБА ВЫБРАЛИ ОДИНАКОВО.';
    }

    // Ограничиваем нижний порог HP до нуля, чтобы полоски корректно сжимались
    if (playerHP < 0) playerHP = 0;
    if (enemyHP < 0) enemyHP = 0;

    updateHPBars();

    // Проверка на общее окончание игры (до 0 HP или по очкам до 5 побед)
    setTimeout(() => {
        if (playerHP <= 0 || enemyHP <= 0 || playerScore >= 5 || botScore >= 5) {
            endGame();
        } else {
            currentRound++;
            document.getElementById('round-title').innerText = 'РАУНД ' + currentRound;
            resetRoundInterface();
            document.getElementById('controls').style.pointerEvents = 'all';
            startTimer();
        }
    }, 1500);
}

// Обновление графических шкал здоровья
function updateHPBars() {
    const pBar = document.getElementById('player-hp-bar');
    const eBar = document.getElementById('enemy-hp-bar');
    
    pBar.style.width = playerHP + '%';
    eBar.style.width = enemyHP + '%';
    
    pBar.style.backgroundColor = playerHP <= 20 ? 'var(--hp-red)' : 'var(--hp-green)';
    eBar.style.backgroundColor = enemyHP <= 20 ? 'var(--hp-red)' : 'var(--hp-green)';
}

// Очистка анимаций для следующего раунда
function resetRoundInterface() {
    p1Choice = null;
    p2Choice = null;
    
    document.getElementById('player-hand-visual').classList.remove('reveal');
    document.getElementById('enemy-hand-visual').classList.remove('reveal');
    
    document.getElementById('player-character').classList.remove('p-attack');
    document.getElementById('enemy-character').classList.remove('e-attack');
    
    document.getElementById('battle-status').innerText = 'ЖДУ ТВОЙ ХОД...';
}

// Конец матча
function endGame() {
    stopTimer();
    const overlay = document.getElementById('match-overlay');
    const title = document.getElementById('match-result-title');
    const desc = document.getElementById('match-result-desc');
    
    if (playerHP <= 0 && enemyHP <= 0) {
        title.innerText = 'ВЗАИМНЫЙ НОКАУТ';
        desc.innerText = `Оба участника лишились здоровья!`;
    } else if (playerHP <= 0 || botScore > playerScore) {
        title.innerText = 'БОТ ВЫИГРАЛ ИГРУ';
        desc.innerText = `Ты проиграл по очкам или HP со счетом — ${playerScore}:${botScore}`;
    } else {
        title.innerText = 'ТЫ ВЫИГРАЛ ИГРУ!';
        desc.innerText = `Бот разгромлен! Финальный счет — ${playerScore}:${botScore}`;
    }
    
    overlay.classList.add('active');
}

// Выход в главное меню
function exitToMenu() {
    stopTimer();
    document.getElementById('match-overlay').classList.remove('active');
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('menu-screen').classList.add('active');
    document.getElementById('controls').style.pointerEvents = 'all';
}