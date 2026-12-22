import { createScreen } from './pixels.js';
import { el } from './dom.js';

// The GPS clock's 128x32 display, drawn the way clock.ino draws it: text size
// 2, local time at (17, 0) and GMT at (17, 17). Only the time source differs.
export function clock(root) {
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    root.append(el('div', { class: 'oled', role: 'img', 'aria-label': 'The clock\'s display, showing Central time above GMT' },
        el('div', { class: 'oled-glass' }, canvas)));
    const screen = createScreen(canvas, 128, 32, '#eaf6ff');

    const format = timeZone => new Intl.DateTimeFormat('en-GB', {
        timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    const central = format('America/Chicago');
    const gmt = format('UTC');

    let visible = false;
    let timer = 0;
    function tick() {
        clearTimeout(timer);
        if (!visible) return;
        const now = new Date();
        screen.clear();
        screen.text(central.format(now), 17, 0, { size: 2 });
        screen.text(gmt.format(now), 17, 17, { size: 2 });
        timer = setTimeout(tick, 1000 - now.getMilliseconds() + 5);
    }
    new IntersectionObserver(entries => {
        visible = entries[entries.length - 1].isIntersecting;
        tick();
    }).observe(root);

    return { caption: 'Central time above GMT, laid out like the real one. This copy reads your device\'s clock instead of GPS.' };
}
