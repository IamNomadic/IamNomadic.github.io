(() => {
    const storageKey = 'madsandgames-found-easter-eggs';
    const eggs = [
        {
            id: 'konami', title: 'Konami',
            keys: ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'],
            art: 'arcade', alt: 'An arcade cabinet lights up with thirty extra lives.',
            color: '#ff537d', sound: [[392, 523], [523, 784], [784, 1047]], wave: 'square'
        },
        {
            id: 'doom', title: 'DOOM',
            keys: [...'iddqd'], color: '#e65b35',
            game: 'https://ceyo0134.github.io/doom-web/',
            credit: 'DOOM shareware / doomgeneric web port',
            source: 'https://github.com/ceyo0134/doom-web'
        },
        {
            id: 'mario', title: 'Super Mario',
            keys: [...'mario'], color: '#ff574f', art: 'mushroom',
            alt: 'A startled red mushroom springs out of a brick block.',
            sound: [[180, 360], [360, 540], [540, 900]], wave: 'square'
        },
        {
            id: 'pacman', title: 'Pac-Man',
            keys: [...'waka'], color: '#ffe259',
            game: 'https://pacman.platzh1rsch.ch/',
            credit: 'pacman-canvas / Platzh1rsch (CC0)',
            source: 'https://github.com/platzhersh/pacman-canvas'
        },
        {
            id: 'tetris', title: 'Tetris',
            keys: [...'tetris'], color: '#68e5f5',
            game: 'https://dionyziz.com/graphics/canvas-tetris/',
            credit: 'Canvas Tetris / Dionysis Zindros (MIT)',
            source: 'https://github.com/dionyziz/canvas-tetris'
        },
        {
            id: 'sonic', title: 'Sonic the Hedgehog',
            keys: [...'sonic'], color: '#64a2ff', art: 'rings',
            alt: 'Golden rings scatter around a blue hedgehog with wide eyes.',
            sound: [[1480, 2093], [2093, 2960], [1480, 2960]], wave: 'sine'
        },
        {
            id: 'zelda', title: 'The Legend of Zelda',
            keys: [...'zelda'], color: '#8ae5ae', art: 'sword',
            alt: 'A sword rises from a stone beneath three glowing golden triangles.',
            sound: [[330, 330], [440, 440], [554, 554], [880, 880]], wave: 'triangle'
        },
        {
            id: 'street-fighter', title: 'Street Fighter II',
            keys: [...'hadouken'], color: '#60eaff', art: 'energy',
            alt: 'A martial artist in a white gi launches a bright blue energy blast.',
            sound: [[110, 220], [220, 880], [880, 80]], wave: 'sawtooth'
        },
        {
            id: 'mortal-kombat', title: 'Mortal Kombat',
            keys: [...'finishhim'], color: '#ffc15e', art: 'scorpion',
            alt: 'A yellow-masked fighter throws a chained spear toward the viewer.',
            sound: [[1000, 120], [140, 65], [65, 40]], wave: 'sawtooth'
        },
        {
            id: 'space-invaders', title: 'Space Invaders',
            keys: [...'insertcoin'], color: '#a5f26c',
            game: 'https://dwmkerr.github.io/spaceinvaders/',
            credit: 'Space Invaders / Dave Kerr (MIT)',
            source: 'https://github.com/dwmkerr/spaceinvaders'
        }
    ];

    let found = [];
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) {
            found = [...new Set(saved.filter(id => eggs.some(egg => egg.id === id)))];
        }
    } catch (error) {
        console.warn('Easter egg progress could not be read.', error);
    }

    const style = document.createElement('style');
    style.textContent = `
        #easter-egg-dialog, #easter-egg-dialog * { box-sizing: border-box; }
        #easter-egg-dialog {
            --egg-color: #00ffff;
            box-sizing: border-box;
            width: min(1000px, calc(100vw - 24px));
            max-height: calc(100dvh - 24px);
            padding: 18px;
            border: 2px solid var(--egg-color);
            background: #100e19;
            color: #fff;
            text-align: left;
            box-shadow: 0 0 32px #000;
            font: 14px/1.6 monospace;
            overscroll-behavior: contain;
        }
        #easter-egg-dialog::backdrop { background: rgba(0, 0, 0, .88); }
        #easter-egg-dialog header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            margin-bottom: 12px;
        }
        #easter-egg-dialog h2 { margin: 0; color: var(--egg-color); font-size: 20px; }
        #easter-egg-dialog button, #easter-egg-dialog a { font: inherit; }
        #easter-egg-dialog button {
            padding: 8px 14px;
            border: 1px solid var(--egg-color);
            background: #201d2b;
            color: #fff;
            cursor: pointer;
        }
        #easter-egg-dialog :focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
        #easter-egg-dialog a {
            margin: 0;
            padding: 0;
            border: 0;
            background: none;
            color: var(--egg-color);
        }
        #easter-egg-dialog iframe {
            display: block;
            width: 100%;
            flex: 1 1 0;
            min-height: 0;
            border: 0;
            background: #000;
        }
        #easter-egg-dialog.game-dialog[open] {
            display: flex;
            flex-direction: column;
            width: calc(100vw - 24px);
            max-width: none;
            height: calc(100dvh - 24px);
            overflow: hidden;
        }
        #easter-egg-dialog .egg-art {
            display: block;
            width: 100%;
            max-height: 60dvh;
            margin: 0;
            border: 0;
            object-fit: contain;
            animation: egg-reveal .4s ease-out;
        }
        #easter-egg-dialog .egg-status { margin: 12px 0; }
        #easter-egg-dialog footer { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 12px; }
        @keyframes egg-reveal {
            from { opacity: 0; transform: scale(.9); }
            to { opacity: 1; transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
            #easter-egg-dialog .egg-art { animation: none; }
        }
    `;
    document.head.appendChild(style);

    let activeDialog;
    let audio;
    const stopSound = () => {
        const current = audio;
        audio = undefined;
        if (current) current.close().catch(error => console.warn('Could not close Easter egg audio.', error));
    };

    const playSound = async (egg, status) => {
        stopSound();
        if (document.documentElement.dataset.sound === 'off') {
            status.textContent = 'Easter egg sounds are disabled in site preferences.';
            return;
        }
        let context;
        try {
            context = new AudioContext();
            audio = context;
            await context.resume();
            if (audio !== context || !activeDialog?.open) return;
            if (context.state !== 'running') throw new Error('Audio playback was blocked by the browser.');
            egg.sound.forEach(([start, end], index) => {
                const time = context.currentTime + index * .14;
                const oscillator = context.createOscillator();
                const gain = context.createGain();
                oscillator.type = egg.wave;
                oscillator.frequency.setValueAtTime(start, time);
                oscillator.frequency.exponentialRampToValueAtTime(end, time + .22);
                gain.gain.setValueAtTime(0, time);
                gain.gain.linearRampToValueAtTime(.055, time + .01);
                gain.gain.exponentialRampToValueAtTime(.001, time + .25);
                oscillator.connect(gain).connect(context.destination);
                oscillator.start(time);
                oscillator.stop(time + .26);
            });
            status.textContent = '';
        } catch (error) {
            if (context && audio !== context) return;
            console.warn('Easter egg sound could not play.', error);
            status.textContent = 'Sound could not play. Use Replay sound to try again.';
            stopSound();
        }
    };

    const link = (text, href) => {
        const anchor = document.createElement('a');
        anchor.textContent = text;
        anchor.href = href;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        return anchor;
    };

    const showEvent = egg => {
        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        const dialog = document.createElement('dialog');
        activeDialog = dialog;
        dialog.id = 'easter-egg-dialog';
        dialog.style.setProperty('--egg-color', egg.color);
        dialog.setAttribute('aria-labelledby', 'easter-egg-title');
        const header = document.createElement('header');
        const heading = document.createElement('h2');
        heading.id = 'easter-egg-title';
        heading.textContent = egg.title;
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = 'Close';
        close.autofocus = !egg.game;
        const closeDialog = () => {
            if (!dialog.isConnected) return;
            dialog.close();
            dialog.remove();
            stopSound();
            activeDialog = undefined;
            document.body.style.overflow = previousOverflow;
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
        };
        close.addEventListener('click', closeDialog);
        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            if (!egg.game) closeDialog();
        });
        dialog.addEventListener('keydown', event => event.stopPropagation());
        header.append(heading, close);
        dialog.appendChild(header);
        const footer = document.createElement('footer');
        const status = document.createElement('p');
        status.className = 'egg-status';
        status.setAttribute('role', 'status');

        if (egg.game) {
            dialog.classList.add('game-dialog');
            const frame = document.createElement('iframe');
            frame.title = `${egg.title} browser game`;
            frame.src = egg.game;
            frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-pointer-lock');
            frame.allow = 'autoplay; fullscreen; gamepad';
            frame.allowFullscreen = true;
            frame.referrerPolicy = 'no-referrer';
            const instructions = 'Click inside the game to play. Internet connection required.';
            status.textContent = instructions;
            frame.addEventListener('error', () => {
                status.textContent = 'The embedded game is unavailable. Use Reload game to try again.';
            });
            const reload = document.createElement('button');
            reload.type = 'button';
            reload.textContent = 'Reload game';
            reload.addEventListener('click', () => {
                status.textContent = instructions;
                frame.src = egg.game;
                frame.focus();
            });
            dialog.append(frame, status);
            footer.append(reload, link(egg.credit, egg.source));
        } else {
            const art = document.createElement('img');
            art.className = 'egg-art';
            art.src = `easter-egg-art/${egg.art}.svg`;
            art.alt = egg.alt;
            art.addEventListener('error', () => {
                status.textContent = 'The reaction image could not load.';
            });
            const replay = document.createElement('button');
            replay.type = 'button';
            replay.textContent = 'Replay sound';
            replay.addEventListener('click', () => playSound(egg, status));
            dialog.append(art, status);
            footer.appendChild(replay);
            if (egg.id === 'konami') {
                const secret = document.createElement('a');
                secret.href = 'secret.html';
                secret.textContent = 'Secret room';
                footer.appendChild(secret);
            }
        }
        if (found.length === eggs.length) {
            const prize = document.createElement('a');
            prize.href = 'all-secrets.html';
            prize.textContent = 'All secrets found';
            footer.appendChild(prize);
        }
        dialog.appendChild(footer);
        dialog.addEventListener('close', closeDialog, { once: true });
        document.body.appendChild(dialog);
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        if (egg.game) dialog.querySelector('iframe').focus();
        if (egg.sound) playSound(egg, status);
    };

    const foundEgg = egg => {
        if (!found.includes(egg.id)) {
            found.push(egg.id);
            try {
                localStorage.setItem(storageKey, JSON.stringify(found));
            } catch (error) {
                console.warn('Easter egg progress could not be saved.', error);
            }
        }
        showEvent(egg);
    };

    const consoleDialog = document.createElement('dialog');
    consoleDialog.id = 'dos-console';
    consoleDialog.setAttribute('aria-labelledby', 'dos-console-title');
    consoleDialog.innerHTML = '<header><h2 id="dos-console-title">Terminal</h2>' +
        '<button type="button" data-close>Close</button></header>' +
        '<div class="console-screen"><div id="dos-console-output" role="log" aria-live="polite"></div>' +
        '<form><label for="dos-console-input"></label>' +
        '<input id="dos-console-input" name="command" aria-label="Terminal command" autocomplete="off" ' +
        'autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="100" autofocus></form></div>';
    document.body.appendChild(consoleDialog);
    const commandInput = consoleDialog.querySelector('input');
    const output = consoleDialog.querySelector('#dos-console-output');
    const prompt = consoleDialog.querySelector('label');
    const screen = consoleDialog.querySelector('.console-screen');
    const home = '/home/visitor';
    const pages = {
        home: 'index.html', games: 'games.html', minecraft: 'minecraft.html',
        youtube: 'youtube.html', news: 'news.html', socials: 'socials.html',
        'support-me': 'support.html', friends: 'friends.html'
    };
    let directory = home;
    const updatePrompt = () => {
        prompt.textContent = `visitor@debian:${directory === home ? '~' : directory}$`;
    };
    const resolvePath = path => {
        const parts = (path.startsWith('/') ? [] : directory.split('/').filter(Boolean));
        for (const part of path.split('/')) {
            if (!part || part === '.') continue;
            if (part === '..') parts.pop();
            else parts.push(part);
        }
        return '/' + parts.join('/');
    };
    updatePrompt();
    consoleDialog.querySelector('[data-close]').addEventListener('click', () => consoleDialog.close());
    consoleDialog.addEventListener('keydown', event => event.stopPropagation());
    consoleDialog.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        const command = commandInput.value.trim();
        commandInput.value = '';
        output.append(document.createTextNode(`${prompt.textContent} ${command}\n`));
        const [name, ...args] = command.split(/\s+/);
        const argument = args.join(' ');
        let result = '';
        if (!command) {
            screen.scrollTop = screen.scrollHeight;
            return;
        }
        if (command === 'help') {
            result = 'Commands: ls, cd [directory], pwd, clear, prefs, exit';
        } else if (command === 'clear' || command === 'cls') {
            output.textContent = '';
        } else if (command === 'exit') {
            consoleDialog.close();
        } else if (command === 'prefs' || command === 'preferences') {
            consoleDialog.close();
            document.dispatchEvent(new Event('open-site-preferences'));
        } else if (command === 'pwd') {
            result = directory;
        } else if (command === 'ls') {
            result = directory === home ? Object.keys(pages).join('  ') :
                directory === '/home' ? 'visitor' : 'home';
        } else if (name === 'cd') {
            const path = !argument || argument === '~' ? home :
                resolvePath(argument.startsWith('~/') ? `${home}/${argument.slice(2)}` : argument);
            const page = path.startsWith(`${home}/`) ? path.slice(home.length + 1) : '';
            if (Object.hasOwn(pages, page)) {
                window.location.href = pages[page];
            } else if ([home, '/home', '/'].includes(path)) {
                directory = path;
                updatePrompt();
            } else {
                result = `bash: cd: ${argument}: No such file or directory`;
            }
        } else {
            const egg = eggs.find(entry => entry.keys.every(key => key.length === 1) &&
                entry.keys.join('') === command.toLowerCase()) ||
                (['konami', 'up up down down left right left right b a',
                    'arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a'].includes(command.toLowerCase()) ?
                    eggs.find(entry => entry.id === 'konami') : undefined);
            if (egg) {
                consoleDialog.close();
                foundEgg(egg);
            } else {
                result = `bash: ${name}: command not found`;
            }
        }
        if (result) output.append(document.createTextNode(`${result}\n`));
        screen.scrollTop = screen.scrollHeight;
    });
    document.addEventListener('click', event => {
        if (!(event.target instanceof Element) || !event.target.closest('[data-open-console]')) return;
        if (!consoleDialog.open) {
            output.textContent = '';
            consoleDialog.showModal();
            commandInput.focus();
        }
    });
    document.addEventListener('site-preferences-change', () => {
        if (document.documentElement.dataset.sound === 'off') stopSound();
    });

    const recentKeys = [];
    const longestCode = Math.max(...eggs.map(egg => egg.keys.length));
    document.addEventListener('keydown', event => {
        if (activeDialog?.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
        if (event.target instanceof HTMLElement &&
            (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))) return;
        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        recentKeys.push(key);
        if (recentKeys.length > longestCode) recentKeys.shift();
        for (const egg of eggs) {
            const start = recentKeys.length - egg.keys.length;
            if (start >= 0 && egg.keys.every((part, index) => part === recentKeys[start + index])) {
                recentKeys.length = 0;
                foundEgg(egg);
                break;
            }
        }
    });
})();
