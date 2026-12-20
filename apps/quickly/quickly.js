// Moves the light behind the bar: one pass on load, then it follows the pointer.
(() => {
    const stage = document.querySelector('.qk-stage');
    if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rest = { x: 0.7, y: 0.06 };
    const from = { x: -0.12, y: 0.5 };
    const passLength = 3600;
    const light = { ...from };
    let target = { ...rest };
    let passing = true;
    let frame = 0;
    let start = 0;
    let last = 0;

    const place = () => {
        stage.style.setProperty('--lx', light.x.toFixed(4));
        stage.style.setProperty('--ly', light.y.toFixed(4));
    };

    const tick = (now) => {
        if (!start) start = last = now;
        if (passing) {
            const t = Math.min((now - start) / passLength, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            light.x = from.x + (rest.x - from.x) * eased;
            light.y = from.y + (rest.y - from.y) * eased;
            stage.style.setProperty('--glow', Math.min(t * 4, 1).toFixed(3));
            if (t === 1) passing = false;
        } else {
            const pull = 1 - Math.exp(-(now - last) / 220);
            light.x += (target.x - light.x) * pull;
            light.y += (target.y - light.y) * pull;
        }
        last = now;
        place();
        const settled = Math.abs(target.x - light.x) + Math.abs(target.y - light.y) < 0.002;
        frame = passing || !settled ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    };

    const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

    addEventListener('pointermove', (event) => {
        const box = stage.getBoundingClientRect();
        // Stays close to the bar, so there is always an edge to catch it.
        target = {
            x: clamp((event.clientX - box.left) / box.width, 0, 1),
            y: clamp((event.clientY - box.top) / box.height, -0.2, 1.2),
        };
        wake();
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
        target = { ...rest };
        wake();
    });

    stage.style.setProperty('--glow', '0');
    place();
    wake();
})();
