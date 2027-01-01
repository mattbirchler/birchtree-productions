/* Quickly page: the launcher people can try, the look picker and the copy button. */
(function () {
    'use strict';

    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    var all = function (root, selector) { return Array.prototype.slice.call(root.querySelectorAll(selector)); };

    function press(buttons, chosen) {
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === chosen)); });
    }

    // ---------- Launcher ----------
    // Each query: rows of [icon, title, kind], then what it means.
    var ANSWERS = {
        'saf': [[['compass', 'Safari', 'App']],
            'Apps, folders and System Settings open by name. Typos are fine too.'],
        '5 km in mi': [[['equals', '3.10686 mi', 'Copy']],
            'Math, units, time zones, dates and currency, answered as you type.'],
        'left half': [[['square-half', 'Left Half', 'Window']],
            'Moves the front window. Halves, thirds, quarters and the next display all work.'],
        'windows invoice': [[['app-window', 'Invoice 1042.pdf', 'Preview'], ['app-window', 'Re: January invoice', 'Mail']],
            'Finds any open window by its title, from any app.'],
        'volume 30': [[['speaker-high', 'Set Volume to 30%', 'Mac']],
            'Also Wi-Fi, dark mode, sleep, lock, screenshots, mute and more.'],
        'export pdf': [[['file-pdf', 'Export as PDF…', 'File menu']],
            "Runs a menu command in the app you're using, so you don't have to hunt for it."],
        'next meeting': [[['calendar-blank', 'Design review', 'In 5 minutes']],
            "Shows what's next. Return joins the call when it's about to start."],
        '/invoice': [[['file', 'Invoice 1042.pdf', 'Documents'], ['file', 'Invoice template.pages', 'Documents'], ['folder', 'Invoices 2026', 'Documents']],
            'Start with a slash to search your files by name.']
    };

    function initLauncher() {
        var demo = document.querySelector('[data-demo="launcher"]');
        if (!demo) { return; }
        var buttons = all(demo, '[data-query]');
        var typed = demo.querySelector('.qk-typed');
        var rows = demo.querySelector('.qk-rows');
        var caption = demo.querySelector('.qk-caption');
        var timer = 0;

        function fill(query) {
            rows.textContent = '';
            ANSWERS[query][0].forEach(function (row, i) {
                var li = document.createElement('li');
                var icon = document.createElement('i');
                icon.className = 'ph ph-' + row[0];
                var title = document.createElement('b');
                title.textContent = row[1];
                var kind = document.createElement('small');
                kind.textContent = row[2];
                li.append(icon, title, kind);
                if (i === 0) {
                    var key = document.createElement('kbd');
                    key.textContent = '\u21A9';
                    li.append(key);
                }
                rows.append(li);
            });
        }

        function run(query) {
            window.clearInterval(timer);
            caption.textContent = ANSWERS[query][1];
            if (still.matches) {
                typed.textContent = query;
                fill(query);
                return;
            }
            var n = 0;
            rows.textContent = '';
            typed.textContent = '';
            timer = window.setInterval(function () {
                n += 1;
                typed.textContent = query.slice(0, n);
                if (n >= query.length) {
                    window.clearInterval(timer);
                    fill(query);
                }
            }, 45);
        }

        buttons.forEach(function (b) {
            b.addEventListener('click', function () {
                press(buttons, b);
                run(b.getAttribute('data-query'));
            });
        });
    }

    // ---------- Looks ----------
    function initLooks() {
        var demo = document.querySelector('[data-demo="looks"]');
        if (!demo) { return; }
        var buttons = all(demo, '[data-look]');
        var panes = all(demo, '[data-look-pane]');

        function show(name) {
            panes.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-look-pane') === name); });
        }

        show('minimal');
        demo.classList.add('is-live');
        demo.querySelector('.qk-picks').hidden = false;
        buttons.forEach(function (b) {
            b.addEventListener('click', function () {
                press(buttons, b);
                show(b.getAttribute('data-look'));
            });
        });
    }

    // ---------- Copy ----------
    function initCopy() {
        if (!navigator.clipboard) { return; }
        all(document, '[data-copy]').forEach(function (b) {
            b.hidden = false;
            b.addEventListener('click', function () {
                navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
                    b.textContent = 'Copied';
                    window.setTimeout(function () { b.textContent = 'Copy'; }, 1600);
                });
            });
        });
    }

    initLauncher();
    initLooks();
    initCopy();
}());
