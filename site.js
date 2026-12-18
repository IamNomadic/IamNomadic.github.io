(() => {
    const storageKey = 'madsandgames-site-preferences';
    const defaults = { theme: 'light', animation: true, news: true, largeText: false, sound: true };
    let preferences = { ...defaults };
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
        if (saved && typeof saved === 'object') {
            if (saved.theme === 'light' || saved.theme === 'dark') preferences.theme = saved.theme;
            for (const key of ['animation', 'news', 'largeText', 'sound']) {
                if (typeof saved[key] === 'boolean') preferences[key] = saved[key];
            }
        }
    } catch (error) {
        console.warn('Site preferences could not be read.', error);
    }
    const apply = () => {
        const root = document.documentElement;
        root.dataset.theme = preferences.theme;
        root.dataset.animation = preferences.animation ? 'on' : 'off';
        root.dataset.news = preferences.news ? 'on' : 'off';
        root.dataset.largeText = preferences.largeText ? 'on' : 'off';
        root.dataset.sound = preferences.sound ? 'on' : 'off';
        document.dispatchEvent(new Event('site-preferences-change'));
    };
    apply();

    if (document.body.classList.contains('news-page')) {
        const background = document.createElement('div');
        background.setAttribute('aria-hidden', 'true');
        background.innerHTML = '<div class="sky-texture"></div><div class="moon"></div>' +
            '<div class="planet planet-1"></div><div class="planet planet-2"><div class="planet-ring"></div></div>' +
            '<div class="planet planet-3"></div><div class="grid-wrapper"><div class="grid-overlay"></div></div>';
        document.body.prepend(background);
    }

    const consoleButton = () => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'site-console-button';
        button.dataset.openConsole = '';
        button.setAttribute('aria-label', 'Open console');
        button.setAttribute('aria-haspopup', 'dialog');
        return button;
    };
    for (const bar of document.querySelectorAll('.title-bar')) {
        let controls = bar.querySelector('.title-bar-controls');
        if (!controls) {
            controls = document.createElement('div');
            controls.className = 'title-bar-controls';
            bar.appendChild(controls);
        }
        controls.replaceChildren(consoleButton());
    }

    const dialog = document.createElement('dialog');
    dialog.id = 'site-preferences';
    dialog.setAttribute('aria-labelledby', 'site-preferences-title');
    dialog.innerHTML = '<header><h2 id="site-preferences-title">Site preferences</h2>' +
        '<button type="button" data-close>Close</button></header>' +
        '<label>Appearance <select name="theme"><option value="light">Light</option>' +
        '<option value="dark">Dark</option></select></label>' +
        '<label><input type="checkbox" name="animation">Animated background</label>' +
        '<label><input type="checkbox" name="news">Show news popup / sidebar</label>' +
        '<label><input type="checkbox" name="largeText">Larger text</label>' +
        '<label><input type="checkbox" name="sound">Easter egg sounds</label>' +
        '<p>Reduced-motion system settings always take priority. Preferences apply to this browser.</p>' +
        '<button type="button" data-reset>Reset preferences</button><p role="status"></p>';
    document.body.appendChild(dialog);
    const syncControls = () => {
        dialog.querySelector('select').value = preferences.theme;
        for (const input of dialog.querySelectorAll('input')) input.checked = preferences[input.name];
    };
    const save = () => {
        apply();
        try {
            localStorage.setItem(storageKey, JSON.stringify(preferences));
            dialog.querySelector('[role="status"]').textContent = 'Preferences saved.';
        } catch (error) {
            console.warn('Site preferences could not be saved.', error);
            dialog.querySelector('[role="status"]').textContent = 'Preferences could not be saved. Changes apply only to this page.';
        }
    };
    syncControls();
    dialog.addEventListener('change', event => {
        const control = event.target;
        if (control instanceof HTMLSelectElement) preferences.theme = control.value;
        else if (control instanceof HTMLInputElement) preferences[control.name] = control.checked;
        save();
    });
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-reset]').addEventListener('click', () => {
        preferences = { ...defaults };
        syncControls();
        save();
    });
    dialog.addEventListener('keydown', event => event.stopPropagation());
    const openPreferences = () => {
        if (!dialog.open) dialog.showModal();
    };
    document.addEventListener('open-site-preferences', openPreferences);
    const nav = document.querySelector('.site-nav');
    if (nav) {
        const pages = [
            ['index.html', 'Home'],
            ['games.html', 'Games'],
            ['minecraft.html', 'Minecraft'],
            ['youtube.html', 'YouTube'],
            ['news.html', 'News'],
            ['socials.html', 'Socials'],
            ['support.html', 'Support Me!'],
            ['friends.html', 'Friends!']
        ];
        const currentPage = location.pathname.split('/').pop() || 'index.html';
        const links = pages.map(([href, label]) => {
            const link = document.createElement('a');
            link.href = href;
            link.textContent = label;
            if (href === currentPage) link.setAttribute('aria-current', 'page');
            return link;
        });
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'site-preferences-button';
        button.textContent = 'Preferences';
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', openPreferences);
        nav.replaceChildren(...links, button);
    }
})();
