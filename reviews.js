(() => {
    const browser = document.querySelector('.review-browser');
    const archive = document.querySelector('.review-archive');
    const form = browser.querySelector('form');
    const panels = browser.querySelector('.review-panels');
    const status = browser.querySelector('.review-status');
    const genreSelect = form.elements.genre;
    const reviews = [...archive.querySelectorAll('.review-category')].flatMap(section =>
        [...section.querySelectorAll('.review')].map(article => ({
            article,
            id: article.id,
            title: article.querySelector('h3').textContent.trim(),
            media: section.dataset.media,
            genres: (article.dataset.genres || '').split(',').map(genre => genre.trim()).filter(Boolean),
            tier: article.querySelector('.review-tier').textContent.trim().split(/\s+/)[0].toUpperCase(),
            date: article.querySelector('time')?.dateTime || ''
        }))
    );

    const genres = [...new Set(reviews.flatMap(review => review.genres))].sort((a, b) => a.localeCompare(b));
    for (const genre of genres) genreSelect.add(new Option(genre, genre));

    const shuffle = items => {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    };
    const groups = shuffle([
        ...['Movies', 'Anime', 'TV'].map(value => ({ label: value, matches: review => review.media === value })),
        ...genres.map(value => ({ label: `Genre: ${value}`, matches: review => review.genres.includes(value) })),
        ...['S', 'A', 'B', 'C', 'D'].map(value => ({ label: `${value} tier`, matches: review => review.tier === value }))
    ].filter(group => reviews.some(group.matches)));

    const detail = document.createElement('section');
    detail.className = 'review-detail';
    detail.hidden = true;
    browser.after(detail);
    archive.hidden = true;
    browser.hidden = false;

    function showReview() {
        let id;
        try {
            id = decodeURIComponent(location.hash.slice(1));
        } catch (error) {
            if (!(error instanceof URIError)) throw error;
            detail.hidden = true;
            return;
        }
        const review = reviews.find(item => item.id === id);
        if (!review) {
            detail.hidden = true;
            return;
        }
        detail.replaceChildren(review.article);
        detail.hidden = false;
        detail.scrollIntoView();
    }

    function render() {
        const search = form.elements.search.value.trim().toLocaleLowerCase();
        const media = form.elements.media.value;
        const genre = genreSelect.value;
        const tier = form.elements.tier.value;
        const sort = form.elements.sort.value;
        const matches = reviews.filter(review =>
            review.title.toLocaleLowerCase().includes(search) &&
            (!media || review.media === media) &&
            (!genre || review.genres.includes(genre)) &&
            (!tier || review.tier === tier)
        ).sort((a, b) => {
            if (sort === 'newest' && a.date !== b.date) return b.date.localeCompare(a.date);
            return (sort === 'name-desc' ? -1 : 1) * a.title.localeCompare(b.title);
        });
        status.textContent = reviews.length
            ? `${matches.length} review${matches.length === 1 ? '' : 's'} found.`
            : 'No reviews yet. Check back soon!';
        const available = groups.filter(group => matches.some(group.matches));
        const displayed = [{ label: 'All reviews', matches: () => true }, ...available].slice(0, 6);
        panels.replaceChildren();
        for (let i = 0; i < 6; i++) {
            const group = displayed[i];
            const panel = document.createElement('section');
            panel.className = 'review-panel';
            const heading = document.createElement('h2');
            heading.id = `review-panel-${i}`;
            heading.textContent = group ? group.label : 'More collections';
            panel.setAttribute('aria-labelledby', heading.id);
            panel.append(heading);
            const items = group ? matches.filter(group.matches) : [];
            if (items.length) {
                const list = document.createElement('ul');
                list.className = 'review-panel-list';
                list.tabIndex = 0;
                list.setAttribute('aria-label', `${group.label} reviews; scroll for more`);
                for (const review of items) {
                    const item = document.createElement('li');
                    const link = document.createElement('a');
                    link.href = `#${encodeURIComponent(review.id)}`;
                    const title = document.createElement('strong');
                    title.textContent = review.title;
                    const meta = document.createElement('span');
                    meta.textContent = `${review.media} · ${review.tier} tier`;
                    link.append(title, meta);
                    item.append(link);
                    list.append(item);
                }
                panel.append(list);
            } else {
                const empty = document.createElement('p');
                empty.className = 'review-panel-empty';
                empty.textContent = group ? 'No matching reviews.' : 'More collections appear as reviews are added.';
                panel.append(empty);
            }
            panels.append(panel);
        }
    }

    form.addEventListener('input', render);
    form.addEventListener('change', render);
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('reset', () => setTimeout(render, 0));
    window.addEventListener('hashchange', showReview);
    render();
    showReview();
})();
