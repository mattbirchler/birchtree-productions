/* All apps and links are available without JavaScript. */
(() => {
    'use strict';

    document.getElementById('current-year').textContent = new Date().getFullYear();

    const filters = document.querySelector('.filters');
    const buttons = filters.querySelectorAll('button');
    const gallery = document.querySelector('.gallery');
    const tiles = gallery.querySelectorAll('.app-tile');
    const status = document.getElementById('filter-status');

    function filterApps(selected) {
        const platform = selected.dataset.platform;
        let count = 0;
        for (const button of buttons) {
            button.setAttribute('aria-pressed', button === selected);
        }
        for (const tile of tiles) {
            tile.hidden = !!platform && !tile.dataset.platforms.split(' ').includes(platform);
            if (!tile.hidden) count++;
        }
        gallery.dataset.remainder = platform ? count % 3 : '';
        status.textContent = platform ? `${count} apps for ${platform}` : `All ${count} apps`;
    }

    for (const button of buttons) {
        button.addEventListener('click', () => filterApps(button));
    }
    filters.hidden = false;

    // Restore the same gallery when returning via an app's homepage link.
    try {
        const saved = JSON.parse(sessionStorage.getItem('homeScrollPosition'));
        sessionStorage.removeItem('homeScrollPosition');
        if (saved && (!location.hash || location.hash === '#apps')) {
            const selected = Array.from(buttons).find(button => button.dataset.platform === saved.platform);
            if (selected) filterApps(selected);
            if (!location.hash) window.scrollTo({ top: saved.top ?? saved, behavior: 'instant' });
        }
    } catch { /* Storage may be unavailable. */ }

    document.querySelectorAll('a[href^="apps/"]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            try {
                const { platform } = filters.querySelector('[aria-pressed=true]').dataset;
                sessionStorage.setItem('homeScrollPosition', JSON.stringify({ top: window.scrollY, platform }));
            } catch { /* Storage may be unavailable. */ }
        });
    });
})();
