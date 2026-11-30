/* Quick Reviews - live feature demos.
   Loaded only by apps/quick-reviews/index.html, after app.js. The stepped
   demos (data-steps) are run by app.js; this file holds the interactive
   ones. */
(function () {
    'use strict';

    if (!document.body || !document.body.classList.contains('calm-app')) {
        return;
    }

    function all(root, selector) {
        return Array.prototype.slice.call(root.querySelectorAll(selector));
    }

    // Marks one button of a group as the pressed one.
    function choose(buttons, chosen) {
        buttons.forEach(function (btn) {
            var active = btn === chosen;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active);
        });
    }

    // ---------- Library: filter the poster wall by type ----------
    function initLibrary() {
        var tile = document.querySelector('[data-demo="library"]');
        if (!tile) { return; }
        var chips = all(tile, '[data-qv-kind]');
        var months = all(tile, '[data-qv-month]');
        var total = tile.querySelector('[data-qv-lib-total]');

        chips.forEach(function (chip) {
            chip.addEventListener('click', function () {
                var kind = chip.getAttribute('data-qv-kind');
                var shown = 0;
                choose(chips, chip);
                months.forEach(function (month) {
                    var count = 0;
                    all(month, '.qv-wall-item').forEach(function (item) {
                        var match = kind === 'all' || item.getAttribute('data-kind') === kind;
                        item.hidden = !match;
                        if (match) { count++; }
                    });
                    month.hidden = count === 0;
                    month.querySelector('[data-qv-month-count]').textContent = count;
                    shown += count;
                });
                total.textContent = shown;
            });
        });
    }

    // ---------- Editor: write and style one card on one screen ----------
    function initEditor() {
        var tile = document.querySelector('[data-demo="editor"]');
        if (!tile) { return; }
        var card = tile.querySelector('.qv-card');
        var inner = tile.querySelector('.qv-card-in');
        var cardTitle = tile.querySelector('.qv-title');
        var cardText = tile.querySelector('.qv-text');
        var textBox = tile.querySelector('.qv-text-box');
        var titleInput = tile.querySelector('#qv-in-title');
        var textInput = tile.querySelector('#qv-in-text');
        var sizeNote = tile.querySelector('[data-qv-size-note]');
        var autoBtn = tile.querySelector('[data-qv-size="auto"]');

        var MIN_SIZE = 0.5;
        var MAX_SIZE = 1.6;
        var manualSize = null; // null means Auto
        var fitted = 1;

        // Auto: the largest size at which the review still fits its box.
        function fit() {
            var size = manualSize;
            if (size === null) {
                size = MAX_SIZE;
                cardText.style.setProperty('--qv-text-size', size);
                while (size > MIN_SIZE && cardText.scrollHeight > textBox.clientHeight) {
                    size = Math.round((size - 0.04) * 100) / 100;
                    cardText.style.setProperty('--qv-text-size', size);
                }
                fitted = size;
            }
            cardText.style.setProperty('--qv-text-size', size);
        }

        // Tabs
        var tabs = all(tile, '[role="tab"]');

        function selectTab(tab) {
            tabs.forEach(function (other) {
                var active = other === tab;
                other.classList.toggle('is-active', active);
                other.setAttribute('aria-selected', active);
                other.tabIndex = active ? 0 : -1;
                document.getElementById(other.getAttribute('aria-controls')).hidden = !active;
            });
        }

        tabs.forEach(function (tab, index) {
            tab.addEventListener('click', function () { selectTab(tab); });
            tab.addEventListener('keydown', function (event) {
                var step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
                if (!step) { return; }
                var next = tabs[(index + step + tabs.length) % tabs.length];
                selectTab(next);
                next.focus();
            });
        });

        // Write
        titleInput.addEventListener('input', function () {
            cardTitle.textContent = titleInput.value.trim() || 'Title';
            fit();
        });

        textInput.addEventListener('input', function () {
            cardText.textContent = textInput.value.trim() || 'Your review goes here.';
            fit();
        });

        var scorePicks = all(tile, '[data-qv-pick-score]');
        var cardScores = all(tile, '.qv-score');
        scorePicks.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var picked = parseInt(btn.getAttribute('data-qv-pick-score'), 10);
                choose(scorePicks, btn);
                cardScores.forEach(function (score, index) {
                    score.classList.toggle('is-active', index === picked);
                });
            });
        });

        // Tapping the title or review on the card jumps to its field.
        all(tile, '[data-qv-jump]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var field = document.getElementById(btn.getAttribute('data-qv-jump'));
                selectTab(tabs[0]);
                field.focus();
            });
        });

        // Colors
        var base = '#8f2a14';
        var shade = 0;
        var MAX_SHADE = 2;

        function paint() {
            var color = base;
            if (shade < 0) {
                color = 'color-mix(in srgb, ' + base + ', #000 ' + (-shade * 22) + '%)';
            } else if (shade > 0) {
                color = 'color-mix(in srgb, ' + base + ', #fff ' + (shade * 14) + '%)';
            }
            inner.style.setProperty('--qv-bg', color);
            all(tile, '[data-qv-shade]').forEach(function (btn) {
                var step = parseInt(btn.getAttribute('data-qv-shade'), 10);
                btn.disabled = shade * step >= MAX_SHADE;
            });
        }

        function group(attr, apply) {
            var buttons = all(tile, '[' + attr + ']');
            buttons.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    choose(buttons, btn);
                    apply(btn.getAttribute(attr));
                });
            });
        }

        group('data-qv-bg', function (value) {
            base = value;
            shade = 0;
            paint();
        });

        group('data-qv-score', function (value) {
            inner.style.setProperty('--qv-score', value);
        });

        all(tile, '[data-qv-shade]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                shade += parseInt(btn.getAttribute('data-qv-shade'), 10);
                shade = Math.max(-MAX_SHADE, Math.min(MAX_SHADE, shade));
                paint();
            });
        });

        // Text
        group('data-qv-font', function (value) {
            card.setAttribute('data-font', value);
            fit();
        });

        all(tile, '[data-qv-size]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var value = btn.getAttribute('data-qv-size');
                if (value === 'auto') {
                    manualSize = null;
                } else {
                    var from = manualSize === null ? fitted : manualSize;
                    manualSize = Math.max(MIN_SIZE, Math.min(MAX_SIZE + 0.4, from + parseInt(value, 10) * 0.1));
                }
                autoBtn.classList.toggle('is-active', manualSize === null);
                autoBtn.setAttribute('aria-pressed', manualSize === null);
                sizeNote.textContent = manualSize === null
                    ? 'Sized to fit automatically.'
                    : 'Set by hand. Auto puts it back.';
                fit();
            });
        });

        // Layout
        group('data-qv-layout', function (value) {
            card.setAttribute('data-layout', value);
            fit();
        });

        // The fit depends on the card's width and on the fonts being in.
        var resizeTimer;
        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(fit, 120);
        });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(fit);
        }
        fit();
    }

    // ---------- Alternate posters ----------
    function initPosters() {
        var tile = document.querySelector('[data-demo="posters"]');
        if (!tile) { return; }
        var poster = tile.querySelector('.qv-card .qv-poster');
        var picks = all(tile, '[data-qv-poster]');

        picks.forEach(function (pick) {
            pick.addEventListener('click', function () {
                choose(picks, pick);
                poster.className = 'qv-poster ' + pick.getAttribute('data-qv-poster');
            });
        });
    }

    initLibrary();
    initEditor();
    initPosters();
}());
