(() => {
    const interval = 5000;
    const wideScreen = window.matchMedia('(min-width: 1280px)');
    const sidebar = () => wideScreen.matches && !document.querySelector('.fullscreen-window');
    const archive = document.querySelector('[data-news-archive]');
    let posts = [];
    let widget;
    let list;
    let pauseButton;
    let timer;
    let index = 0;
    let visible = true;
    let paused = false;
    let hovered = false;
    let articleDialog;

    const makeLink = post => {
        const link = document.createElement('a');
        link.href = `news.html?post=${encodeURIComponent(post.slug)}`;
        link.dataset.newsPost = post.slug;
        link.textContent = post.title;
        return link;
    };

    const makeList = entries => {
        const items = document.createElement('ul');
        items.className = 'news-list';
        for (const post of entries) {
            const item = document.createElement('li');
            const date = document.createElement('time');
            date.dateTime = post.date;
            date.textContent = new Date(`${post.date}T00:00:00Z`).toLocaleDateString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'
            });
            const summary = document.createElement('p');
            summary.textContent = post.summary;
            item.append(date, makeLink(post), summary);
            items.appendChild(item);
        }
        return items;
    };

    const renderRotation = () => {
        widget.classList.toggle('news-is-hidden', !sidebar() && !visible);
        [...list.children].forEach((item, position) => {
            item.hidden = !sidebar() && position !== index;
        });
        pauseButton.textContent = paused ? 'Resume' : 'Pause';
        pauseButton.setAttribute('aria-label', paused ? 'Resume news rotation' : 'Pause news rotation');
    };

    const schedule = () => {
        window.clearTimeout(timer);
        if (!widget || !list) return;
        if (document.documentElement.dataset.news === 'off') return;
        const focused = widget.contains(document.activeElement);
        if (sidebar() || paused || hovered || focused || articleDialog || document.hidden) {
            visible = true;
            renderRotation();
            return;
        }
        renderRotation();
        timer = window.setTimeout(() => {
            visible = !visible;
            if (visible) index = (index + 1) % Math.min(3, posts.length);
            schedule();
        }, interval);
    };

    const showArticle = post => {
        if (articleDialog) return;
        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        const request = new AbortController();
        const dialog = document.createElement('dialog');
        dialog.id = 'news-article-dialog';
        dialog.setAttribute('aria-labelledby', 'news-article-title');
        articleDialog = dialog;
        const header = document.createElement('header');
        const title = document.createElement('h2');
        title.id = 'news-article-title';
        title.textContent = post.title;
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = 'Close';
        close.autofocus = true;
        const closeArticle = () => {
            if (!dialog.isConnected) return;
            request.abort();
            dialog.close();
            dialog.remove();
            articleDialog = undefined;
            document.body.style.overflow = previousOverflow;
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
            schedule();
        };
        close.addEventListener('click', closeArticle);
        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            closeArticle();
        });
        dialog.addEventListener('keydown', event => event.stopPropagation());
        dialog.addEventListener('close', closeArticle, { once: true });
        header.append(title, close);
        const status = document.createElement('p');
        status.className = 'news-status';
        status.setAttribute('role', 'status');
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = 'Retry article';
        retry.hidden = true;
        const loadArticle = async () => {
            retry.hidden = true;
            status.textContent = 'Loading article...';
            try {
                const url = new URL(`news/${post.slug}.html`, document.baseURI);
                const response = await fetch(url, { signal: request.signal });
                if (!response.ok) throw new Error(`Article request failed (${response.status}).`);
                const content = new DOMParser().parseFromString(await response.text(), 'text/html');
                if (!content.querySelector('article')) throw new Error('News pages must contain an article element.');
                content.querySelectorAll('base').forEach(base => base.remove());
                const base = content.createElement('base');
                base.href = url.href;
                content.head.prepend(base);
                if (request.signal.aborted) return;
                const frame = document.createElement('iframe');
                frame.title = post.title;
                frame.setAttribute('sandbox', 'allow-same-origin');
                frame.srcdoc = `<!DOCTYPE html>${content.documentElement.outerHTML}`;
                status.textContent = '';
                dialog.appendChild(frame);
            } catch (error) {
                if (request.signal.aborted) return;
                console.error('News article could not be loaded.', error);
                status.textContent = 'This article could not be loaded. Please try again.';
                retry.hidden = false;
            }
        };
        retry.addEventListener('click', loadArticle);
        dialog.append(header, status, retry);
        document.body.appendChild(dialog);
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        schedule();
        loadArticle();
    };

    const buildWidget = () => {
        widget = document.createElement('aside');
        widget.id = 'news-widget';
        widget.setAttribute('aria-label', 'Latest MadSandGames news');
        const header = document.createElement('header');
        const heading = document.createElement('a');
        heading.href = 'news.html';
        heading.textContent = 'MadSandGames News';
        pauseButton = document.createElement('button');
        pauseButton.type = 'button';
        pauseButton.addEventListener('click', () => {
            paused = !paused;
            schedule();
        });
        header.append(heading, pauseButton);
        list = makeList(posts);
        list.setAttribute('aria-label', 'Latest news');
        list.tabIndex = 0;
        widget.append(header, list);
        widget.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse') {
                hovered = true;
                schedule();
            }
        });
        widget.addEventListener('pointerleave', () => {
            hovered = false;
            schedule();
        });
        widget.addEventListener('focusin', schedule);
        widget.addEventListener('focusout', () => window.setTimeout(schedule, 0));
        document.body.appendChild(widget);
        document.body.classList.add('has-news');
        schedule();
    };

    const loadNews = async () => {
        if (archive) archive.textContent = 'Loading news...';
        try {
            const response = await fetch('news/posts.json', { cache: 'no-cache' });
            if (!response.ok) throw new Error(`News request failed (${response.status}).`);
            const entries = await response.json();
            if (!Array.isArray(entries)) throw new Error('News index must be an array.');
            const slugs = new Set();
            for (const entry of entries) {
                if (!entry || typeof entry.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug) ||
                    slugs.has(entry.slug) ||
                    typeof entry.title !== 'string' || !entry.title.trim() ||
                    typeof entry.summary !== 'string' || !entry.summary.trim() ||
                    typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) ||
                    !Number.isFinite(Date.parse(`${entry.date}T00:00:00Z`)) ||
                    new Date(`${entry.date}T00:00:00Z`).toISOString().slice(0, 10) !== entry.date) {
                    throw new Error('Each news post needs a unique slug, title, summary and valid YYYY-MM-DD date.');
                }
                slugs.add(entry.slug);
            }
            posts = entries.sort((a, b) => b.date.localeCompare(a.date));
            if (archive) {
                archive.replaceChildren(posts.length ? makeList(posts) : document.createTextNode('No news posts yet.'));
            }
            document.getElementById('news-load-error')?.remove();
            if (posts.length) buildWidget();
            const selected = new URLSearchParams(window.location.search).get('post');
            if (archive && selected) {
                const post = posts.find(entry => entry.slug === selected);
                if (post) showArticle(post);
                else {
                    const error = document.createElement('p');
                    error.textContent = 'That news article was not found.';
                    error.setAttribute('role', 'status');
                    archive.prepend(error);
                }
            }
        } catch (error) {
            console.error('MadSandGames news could not be loaded.', error);
            const notice = document.createElement('div');
            notice.id = 'news-load-error';
            notice.className = 'news-status';
            notice.setAttribute('role', 'status');
            notice.textContent = 'News is unavailable. ';
            const retry = document.createElement('button');
            retry.type = 'button';
            retry.textContent = 'Retry news';
            retry.addEventListener('click', () => {
                notice.remove();
                loadNews();
            });
            notice.appendChild(retry);
            if (archive) archive.replaceChildren(notice);
            else document.body.appendChild(notice);
        }
    };

    document.addEventListener('click', event => {
        const link = event.target instanceof Element ? event.target.closest('a[data-news-post]') : null;
        if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const post = posts.find(entry => entry.slug === link.dataset.newsPost);
        if (!post) return;
        event.preventDefault();
        showArticle(post);
    });
    wideScreen.addEventListener('change', () => {
        visible = true;
        schedule();
    });
    document.addEventListener('visibilitychange', schedule);
    document.addEventListener('site-preferences-change', schedule);
    loadNews();
})();
