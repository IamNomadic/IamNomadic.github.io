# IamNomadic.github.io
MadSandGames website

The ChunkLands and PermaFrost play pages expect their web builds at `chunklands-web/index.html` and `permafrost-web/index.html`, with each build's assets alongside its index.

The YouTube page reads `latest-video.json`, updated daily from the channel's YouTube feed by the **Update latest YouTube video** GitHub Actions workflow. The workflow can also be run manually, or the file refreshed locally with `python scripts/update-latest-video.py`. The workflow needs Actions enabled and permission to write repository contents.

The Socials tab (`socials.html`) collects confirmed MadSandGames social, community, support and Steam links. Add new profiles or game pages to its link lists; omit unconfirmed URLs. The news widget uses fixed positioning on both mobile and desktop, keeping it visible as the page scrolls.

Social icons are from [Font Awesome Free 6.7.2](https://github.com/FortAwesome/Font-Awesome/tree/6.7.2/svgs), copyright Fonticons, Inc., and licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They are unmodified; brand logos remain trademarks of their respective owners. The Ko-fi card uses a generic coffee icon.

## Publishing reviews

Edit `reviews.html` and paste an article like the one below inside the Movies, Anime or TV section. Remove that section's "No reviews yet" message when adding its first review. Give each review a unique, URL-friendly `id`, use S, A, B, C or D for its tier, and list its genres in `data-genres`, separated by commas. Use consistent genre names across reviews; leave the attribute empty if there are none. Publish the changes through GitHub Pages; there is no browser-based editor. Link directly to a review with `https://thedesert.ca/reviews.html#your-review-slug`.

```html
<article class="review" id="your-review-slug" data-genres="Adventure, Fantasy">
    <h3><a href="#your-review-slug">Title of the movie or show</a></h3>
    <div class="review-meta">
        <strong class="review-tier">A tier</strong>
        <time datetime="2026-12-18">December 18, 2026</time>
    </div>
    <p>Your spoiler-free review goes here.</p>
    <div class="review-images">
        <figure>
            <img src="assets/reviews/your-image.jpg" alt="Describe the image">
            <figcaption>Optional caption</figcaption>
        </figure>
    </div>
    <details>
        <summary>Reveal spoilers</summary>
        <p>Your spoiler-filled thoughts go here.</p>
    </details>
</article>
```

Upload images to `assets/reviews/` (or use another path relative to `reviews.html`) and add a `<figure>` for each one. Remove the entire `review-images` block if there are no images, and remove `figcaption` if a caption is unnecessary. Keep spoiler text and spoiler images inside `<details>`; omit that block if the review has no spoilers. Spoilers are visually hidden, not secret: they remain in the page source.

The Reviews page searches titles and filters by media type, genre and tier; results can be sorted by name or date. It shows an all-reviews collection and up to five randomly selected nonempty media, genre or tier collections. Each collection displays three reviews at a time and scrolls for more; unused slots appear until enough collections exist. Collections are chosen on page load. Without JavaScript, the reviews remain available in their original sections.

## Publishing news

1. Copy `news/welcome-to-madsandgames-news.html` to `news/your-post-slug.html`. Replace the title, description, date and content inside `<article>`. Keep the `../news.css` stylesheet link; relative images resolve from the article's folder.
2. Add an entry to `news/posts.json` with `slug` (the filename without `.html`), `title`, `date` (`YYYY-MM-DD`) and `summary`. Slugs must be unique lowercase words separated by hyphens. Publish both files together through the usual GitHub Pages deployment.

The News tab lists every post newest-first (index order breaks same-date ties). Headlines open an accessible article dialog over the current page, without navigating or restarting an embedded game. Articles are sandboxed HTML pages; scripts, forms and popups are disabled.

At widths of 1280px and above, the shared `news.js` / `news.css` widget is a scrollable sidebar with all posts, filling the spare space to the right of the centered main window. Smaller screens and maximized game windows use a bottom overlay: only the three newest posts rotate, five seconds visible, five seconds hidden, then the next headline fades in. No space is reserved above or beside the main window. Rotation pauses on mouse hover, keyboard focus, article reading or a hidden browser tab; a Pause/Resume control is also available. Reduced-motion preferences disable fading. An empty index hides the widget; failed requests show an explicit retry control.

`site.css` and `site.js` share the retro window theme and main navigation. Update the page list in `site.js` to change the navigation, and update the static `.site-nav` links in the HTML pages as a fallback for visitors without JavaScript. The title bar's settings button opens browser-local saved settings for light/dark windows, background animation, news visibility, larger text and Easter egg sounds. Reduced-motion system settings override animation. Preferences can also be opened with `PREFS` in the console.

Keyboard easter eggs are handled by `easter-eggs.js`. The blank title-bar button opens a Debian-style console in the site's retro window theme. `ls` lists page directories and `cd` opens one (for example, `cd support-me`); `pwd`, `clear`, `prefs` and `exit` are also available. The virtual `secret/easter eggs` directory contains a `.sh` file for each event: use `cd secret`, `cd easter eggs`, `ls`, then `./mario.sh` (or `bash mario.sh`) to launch one. Paths with spaces also accept quotes or backslash escapes. Mobile users can still submit codes there, including `konami` for the arrow-key sequence. Discoveries are saved locally, but each event can be replayed. Finding every egg adds a link to the completion page without interrupting the final event.

DOOM uses the third-party hosted shareware doomgeneric port by ceyo0134; Pac-Man uses Platzh1rsch's pacman-canvas (CC0); Tetris uses Dionysis Zindros's Canvas Tetris (MIT); Space Invaders uses Dave Kerr's JavaScript version (MIT). The Konami code opens Den Odell's Frogger; Mario, Sonic, Street Fighter and Mortal Kombat use fan games by Pablo Gozalvez, coreh, Iuri Torres and Simon Sablowski; Zelda uses Frank Force's Zelda-inspired Bounce Back. External games run in sandboxed frames with reload controls and source attribution. They require internet access, and their availability and embedding policies are controlled by their hosts. No commercial ROMs or game assets are bundled. The bonus `wellbound`, `permafrost` and `chunklands` codes open the site's own browser games and do not affect the original completion reward.

The Konami event also uses a synthesized Web Audio effect, with a sound replay control. Character and game rights remain with their respective owners.

The Report a Bug page prepares a structured email to the business address using the visitor's email app; it does not send or store reports on the site. Visitors must review and send the email themselves, or copy the generated report into webmail.
