document.addEventListener('DOMContentLoaded', () => {
    const BLOCKS = {
        RESULTS: document.getElementById('block-3'),
        CONTROLS: document.getElementById('block-4'),
        ANIMATION: document.getElementById('block-5')
    };
    const playBtn = document.getElementById('play-btn');

    let savedContent = '';
    let isAnimating = false;
    let animationInterval = null;

    let workArea, animArea, controlsArea, circle;
    let localStorageQueue = [];

    if (playBtn) {
        playBtn.addEventListener('click', startWorkMode);
    }

    function startWorkMode() {
        savedContent = BLOCKS.ANIMATION.innerHTML;

        BLOCKS.ANIMATION.innerHTML = '';

        workArea = document.createElement('div');
        workArea.id = 'work';
        workArea.style.width = '100%';
        workArea.style.height = '100%';
        workArea.style.position = 'relative';
        workArea.style.display = 'flex';
        workArea.style.flexDirection = 'column';

        animArea = document.createElement('div');
        animArea.id = 'anim';
        animArea.style.flexGrow = '1';
        animArea.style.border = '5px solid orange';
        animArea.style.margin = '5px';
        animArea.style.marginBottom = '0';
        animArea.style.position = 'relative';
        animArea.style.backgroundImage = 'url("src/texture.svg")';
        animArea.style.backgroundRepeat = 'repeat';

        controlsArea = document.createElement('div');
        controlsArea.id = 'controls';
        controlsArea.style.height = '50px';
        controlsArea.style.display = 'flex';
        controlsArea.style.alignItems = 'center';
        controlsArea.style.justifyContent = 'space-between';
        controlsArea.style.padding = '0 10px';
        controlsArea.style.borderTop = '1px solid #ccc';
        controlsArea.style.backgroundColor = '#f9f9f9';

        const closeBtn = document.createElement('button');
        closeBtn.textContent = 'Close';
        closeBtn.addEventListener('click', closeWorkMode);

        const startBtn = document.createElement('button');
        startBtn.textContent = 'Start';
        startBtn.id = 'anim-start-btn';
        startBtn.addEventListener('click', startAnimation);

        controlsArea.appendChild(closeBtn);

        const msgContainer = document.createElement('div');
        msgContainer.id = 'msg-log';
        msgContainer.style.fontSize = '12px';
        msgContainer.style.flexGrow = '1';
        msgContainer.style.textAlign = 'right';
        msgContainer.style.marginRight = '10px';
        msgContainer.style.whiteSpace = 'nowrap';
        msgContainer.style.overflow = 'hidden';
        msgContainer.style.textOverflow = 'ellipsis';
        controlsArea.appendChild(msgContainer);

        controlsArea.appendChild(startBtn);

        workArea.appendChild(animArea);
        workArea.appendChild(controlsArea);
        BLOCKS.ANIMATION.appendChild(workArea);

        initLogging();
    }

    function closeWorkMode() {
        stopAnimationLogic();
        BLOCKS.ANIMATION.innerHTML = savedContent;
        finalizeSession();
    }

    function startAnimation() {
        if (isAnimating) return;
        const startBtn = document.getElementById('anim-start-btn');
        if (startBtn) {
            startBtn.textContent = 'Stop';
            startBtn.id = 'anim-stop-btn';
            startBtn.removeEventListener('click', startAnimation);
            startBtn.addEventListener('click', stopAnimation);
        } else {
            const reloadBtn = document.getElementById('anim-reload-btn');
            if (reloadBtn) {
                reloadBtn.textContent = 'Stop';
                reloadBtn.id = 'anim-stop-btn';
                reloadBtn.removeEventListener('click', reloadAnimation);
                reloadBtn.addEventListener('click', stopAnimation);
            }
        }

        if (!circle) {
            circle = document.createElement('div');
            circle.style.width = '30px';
            circle.style.height = '30px';
            circle.style.borderRadius = '50%';
            circle.style.backgroundColor = 'green';
            circle.style.position = 'absolute';

            const w = animArea.clientWidth;
            const h = animArea.clientHeight;
            circle.dataset.x = (w / 2 - 15);
            circle.dataset.y = (h / 2 - 15);
            circle.style.left = circle.dataset.x + 'px';
            circle.style.top = circle.dataset.y + 'px';
            animArea.appendChild(circle);

            circle.dataset.dir = 0;
            circle.dataset.stepSize = 1;
        }

        isAnimating = true;
        logEvent("Animation Started", "Button Click");

        animationInterval = setInterval(() => {
            if (!isAnimating) return;

            let x = parseFloat(circle.dataset.x);
            let y = parseFloat(circle.dataset.y);
            let dir = parseInt(circle.dataset.dir);
            let stepSize = parseInt(circle.dataset.stepSize);

            switch (dir) {
                case 0: x -= stepSize; break;
                case 1: y += stepSize; break;
                case 2: x += stepSize; break;
                case 3: y -= stepSize; break;
            }

            let nextDir = (dir + 1) % 4;
            let nextStepSize = stepSize + 1;

            const w = animArea.clientWidth;
            const h = animArea.clientHeight;
            const circleSize = 30;

            const isFullExit = (x + circleSize <= 0) || (x >= w) || (y + circleSize <= 0) || (y >= h);
            const isTouching = (x <= 0) || (x + circleSize >= w) || (y <= 0) || (y + circleSize >= h);

            circle.style.left = x + 'px';
            circle.style.top = y + 'px';
            circle.dataset.x = x;
            circle.dataset.y = y;
            circle.dataset.dir = nextDir;
            circle.dataset.stepSize = nextStepSize;

            logEvent(`Step: Moved ${stepSize}px ${getDirName(dir)}.`, "Step");

            if (isFullExit) {
                logEvent("Circle flew out!", "Exit");
                stopAnimationLogic();
                handleStopUI();
            } else if (isTouching) {
                logEvent("Circle touched wall!", "Wall Touch");
                stopAnimationLogic();
                handleCrashUI();
            }

        }, 100);
    }

    function getDirName(d) {
        return ["Left", "Down", "Right", "Up"][d];
    }

    function stopAnimation() {
        if (!isAnimating) return;
        stopAnimationLogic();
        logEvent("Animation Stopped by User", "Button Click");
        handleStopUI();
    }

    function reloadAnimation() {
        if (circle) circle.remove();
        circle = null;
        logEvent("Animation Reloaded", "Button Click");

        const reloadBtn = document.getElementById('anim-reload-btn');
        if (reloadBtn) {
            reloadBtn.textContent = 'Start';
            reloadBtn.id = 'anim-start-btn';
            reloadBtn.removeEventListener('click', reloadAnimation);
            reloadBtn.addEventListener('click', startAnimation);
        }
    }

    function stopAnimationLogic() {
        isAnimating = false;
        if (animationInterval) clearInterval(animationInterval);
    }

    function handleStopUI() {
        const stopBtn = document.getElementById('anim-stop-btn');
        if (stopBtn) {
            stopBtn.textContent = 'Start';
            stopBtn.id = 'anim-start-btn';
            stopBtn.removeEventListener('click', stopAnimation);
            stopBtn.addEventListener('click', startAnimation);
        }
    }

    function handleCrashUI() {
        const stopBtn = document.getElementById('anim-stop-btn');
        if (stopBtn) {
            stopBtn.textContent = 'Reload';
            stopBtn.id = 'anim-reload-btn';
            stopBtn.removeEventListener('click', stopAnimation);
            stopBtn.addEventListener('click', reloadAnimation);
        }
    }

    function initLogging() {
        localStorage.setItem('animopts_events', JSON.stringify([]));
        localStorageQueue = [];
    }

    function logEvent(message, type) {
        const timestamp = new Date().toISOString();
        const eventData = {
            id: Date.now() + Math.random(),
            message: message,
            type: type,
            clientTime: timestamp
        };

        const msgEl = document.getElementById('msg-log');
        if (msgEl) msgEl.textContent = message;

        fetch('src/log_event.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        }).catch(err => console.error("Server log failed", err));

        const lsEvent = { ...eventData, lsSaveTime: new Date().toISOString() };
        let stored = JSON.parse(localStorage.getItem('animopts_events') || '[]');
        stored.push(lsEvent);
        localStorage.setItem('animopts_events', JSON.stringify(stored));
    }

    function finalizeSession() {

        const stored = JSON.parse(localStorage.getItem('animopts_events') || '[]');

        fetch('src/save_bulk_events.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(stored)
        })
            .then(res => res.json())
            .then(data => {
                fetchComparisonResults();
            });
    }

    function fetchComparisonResults() {
        fetch('src/get_logs.php')
            .then(res => res.text())
            .then(html => {
                if (BLOCKS.RESULTS) BLOCKS.RESULTS.innerHTML = html;
            });
    }

});
