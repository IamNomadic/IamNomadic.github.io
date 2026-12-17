(() => {
    const storageKey = 'madsandgames-found-easter-eggs';
    const eggs = [
        {
            id: 'konami',
            title: 'Konami Code!',
            message: 'Up, up, down, down, left, right, left, right, B, A. A true arcade classic.',
            keys: ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'],
            page: 'secret.html'
        },
        { id: 'doom', title: 'DOOM: God Mode', message: 'IDDQD — you found the legendary cheat code.', keys: [...'iddqd'] },
        { id: 'mario', title: 'Super Mario!', message: 'It’s-a you! A power-up for your secret-hunting skills.', keys: [...'mario'] },
        { id: 'pacman', title: 'Pac-Man!', message: 'Waka waka! You cleared another maze.', keys: [...'waka'] },
        { id: 'tetris', title: 'Tetris!', message: 'A perfect line clear. Nicely stacked.', keys: [...'tetris'] },
        { id: 'sonic', title: 'Sonic the Hedgehog!', message: 'Gotta go fast — another secret in the bag!', keys: [...'sonic'] },
        { id: 'zelda', title: 'The Legend of Zelda!', message: 'It’s dangerous to go alone. Take this secret!', keys: [...'zelda'] },
        { id: 'street-fighter', title: 'Street Fighter II!', message: 'Hadouken! You landed a secret hit.', keys: [...'hadouken'] },
        { id: 'mortal-kombat', title: 'Mortal Kombat!', message: 'Finish Him! You uncovered another hidden fatality.', keys: [...'finishhim'] },
        { id: 'space-invaders', title: 'Space Invaders!', message: 'Insert coin. The arcade cabinet has one more secret.', keys: [...'insertcoin'] }
    ];

    let found = [];
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) {
            found = [...new Set(saved.filter(id => eggs.some(egg => egg.id === id)))];
        }
    } catch {}

    const style = document.createElement('style');
    style.textContent = `
        #easter-egg-count {
            position: fixed;
            right: 12px;
            bottom: 12px;
            z-index: 10000;
            padding: 10px 12px;
            border: 2px solid #00ffff;
            background: #120024;
            color: #fff;
            font: 10px/1.5 'Press Start 2P', monospace;
            box-shadow: 0 0 12px #00ffff;
        }
        #easter-egg-count a { color: #ffeb3b; }
        #easter-egg-hints-toggle {
            margin-left: 8px;
            border: 1px outset #fff;
            padding: 4px 6px;
            background: #c0c0c0;
            color: #000;
            font: inherit;
            cursor: pointer;
        }
        #easter-egg-hints {
            position: fixed;
            right: 12px;
            bottom: 58px;
            z-index: 10000;
            display: none;
            width: min(390px, calc(100vw - 48px));
            max-height: 60vh;
            overflow-y: auto;
            padding: 12px;
            border: 2px solid #ff0066;
            background: #120024;
            color: #fff;
            font: 9px/1.7 'Press Start 2P', monospace;
            box-shadow: 0 0 12px #ff0066;
        }
        #easter-egg-hints p { margin: 0 0 8px; }
        #easter-egg-hints code { color: #ffeb3b; }
        #easter-egg-overlay {
            position: fixed;
            inset: 0;
            z-index: 10001;
            display: grid;
            place-items: center;
            padding: 20px;
            background: rgba(0, 0, 0, .8);
        }
        #easter-egg-dialog {
            width: min(460px, 100%);
            padding: 24px;
            border: 4px solid #00ffff;
            background: #120024;
            color: #fff;
            text-align: center;
            box-shadow: 0 0 24px #ff0066;
            font: 12px/1.8 'Press Start 2P', monospace;
        }
        #easter-egg-dialog h2 { color: #ffeb3b; font: inherit; }
        #easter-egg-dialog p { font: inherit; }
        #easter-egg-dialog button {
            margin-top: 12px;
            padding: 10px 14px;
            border: 2px outset #fff;
            background: #c0c0c0;
            color: #000;
            font: inherit;
            cursor: pointer;
        }
        @media (max-width: 600px) {
            #easter-egg-count { font-size: 8px; }
            #easter-egg-dialog { font-size: 10px; }
        }
    `;
    document.head.appendChild(style);

    const counter = document.createElement('div');
    counter.id = 'easter-egg-count';
    counter.setAttribute('role', 'status');
    counter.setAttribute('aria-live', 'polite');
    document.body.appendChild(counter);

    const counterText = document.createElement('span');
    counter.appendChild(counterText);
    const hintButton = document.createElement('button');
    hintButton.id = 'easter-egg-hints-toggle';
    hintButton.type = 'button';
    hintButton.textContent = 'Show codes';
    hintButton.setAttribute('aria-expanded', 'false');
    hintButton.setAttribute('aria-controls', 'easter-egg-hints');
    counter.appendChild(hintButton);

    const hints = document.createElement('aside');
    hints.id = 'easter-egg-hints';
    hints.setAttribute('aria-label', 'Easter egg keyboard codes');
    const hintIntro = document.createElement('p');
    hintIntro.textContent = 'Type a code anywhere on the page (not in a form field):';
    hints.appendChild(hintIntro);
    eggs.forEach(egg => {
        const row = document.createElement('p');
        const code = document.createElement('code');
        code.textContent = egg.keys.map(key => key.startsWith('Arrow') ? key.replace('Arrow', '') : key).join(' ');
        row.textContent = `${egg.title}: `;
        row.appendChild(code);
        hints.appendChild(row);
    });
    document.body.appendChild(hints);
    hintButton.addEventListener('click', () => {
        const expanded = hintButton.getAttribute('aria-expanded') === 'true';
        hintButton.setAttribute('aria-expanded', String(!expanded));
        hintButton.textContent = expanded ? 'Show codes' : 'Hide codes';
        hints.style.display = expanded ? 'none' : 'block';
    });

    const updateCounter = () => {
        counterText.textContent = `Secrets found: ${found.length}/${eggs.length}`;
        if (found.length === eggs.length) {
            const prizeLink = document.createElement('a');
            prizeLink.href = 'all-secrets.html';
            prizeLink.textContent = ' View your prize!';
            counter.appendChild(prizeLink);
        }
    };

    const closeDialog = () => document.getElementById('easter-egg-overlay')?.remove();

    const showDialog = (title, message, count) => {
        closeDialog();
        const overlay = document.createElement('div');
        overlay.id = 'easter-egg-overlay';
        overlay.addEventListener('click', event => {
            if (event.target === overlay) closeDialog();
        });

        const dialog = document.createElement('section');
        dialog.id = 'easter-egg-dialog';
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.setAttribute('aria-labelledby', 'easter-egg-title');

        const heading = document.createElement('h2');
        heading.id = 'easter-egg-title';
        heading.textContent = title;
        const description = document.createElement('p');
        description.textContent = message;
        const total = document.createElement('p');
        total.textContent = `Secrets found: ${count}/${eggs.length}`;
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.textContent = 'Continue';
        closeButton.addEventListener('click', closeDialog);

        dialog.append(heading, description, total, closeButton);
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
        closeButton.focus();
    };

    const foundEgg = egg => {
        if (found.includes(egg.id)) return;
        found.push(egg.id);
        try {
            localStorage.setItem(storageKey, JSON.stringify(found));
        } catch {}
        updateCounter();

        if (found.length === eggs.length) {
            showDialog('All secrets found!', 'You discovered every retro gaming Easter egg. Congratulations!', found.length);
            window.setTimeout(() => {
                window.location.href = 'all-secrets.html';
            }, 1800);
            return;
        }

        if (egg.page) {
            window.location.href = egg.page;
            return;
        }

        showDialog(egg.title, egg.message, found.length);
    };

    const progress = new Map(eggs.map(egg => [egg.id, 0]));
    document.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
        if (event.target instanceof HTMLElement &&
            (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))) return;
        if (document.getElementById('easter-egg-overlay') && event.key === 'Escape') {
            closeDialog();
            return;
        }

        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        for (const egg of eggs) {
            if (found.includes(egg.id)) continue;
            let position = progress.get(egg.id);
            if (key === egg.keys[position]) {
                position++;
            } else {
                position = key === egg.keys[0] ? 1 : 0;
            }
            progress.set(egg.id, position);
            if (position === egg.keys.length) {
                progress.set(egg.id, 0);
                foundEgg(egg);
            }
        }
    });

    updateCounter();
})();
