import { createScreen, CHAR_WIDTH } from './pixels.js';
import { el } from './dom.js';
import wordBank from './word-bank.json';

const WIDTH = 128;
const HEIGHT = 64;
const PIXEL = '#1d0f00';

// A Flipper Zero with working buttons. `keys` maps the buttons an app listens
// to ("up", "down", "ok", "back") to what they do; the rest are just drawn.
function createFlipper(root, { label, keys }) {
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    const names = { up: 'Up', down: 'Down', left: 'Left', right: 'Right', ok: 'OK', back: 'Back' };
    const button = key => {
        const face = key === 'ok' ? 'OK' : '';
        return keys[key]
            ? el('button', { type: 'button', class: `key key-${key}`, 'aria-label': names[key], onclick: keys[key] }, face)
            : el('span', { class: `key key-${key}`, 'aria-hidden': 'true' }, face);
    };
    // Screen readers get the screen's text here, since a canvas has none.
    const spoken = el('p', { class: 'visually-hidden', role: 'status' });

    root.append(el('div', { class: 'flipper', role: 'group', 'aria-label': label },
        el('div', { class: 'flipper-bezel' }, canvas),
        el('div', { class: 'flipper-pad' }, ...['up', 'left', 'right', 'down', 'ok'].map(button)),
        button('back')
    ), spoken);

    return { screen: createScreen(canvas, WIDTH, HEIGHT, PIXEL), say: text => { spoken.textContent = text; } };
}

// A port of cognizantflipper.c: the same grid, the same word bank and the same
// rules for wrapping and for wiping the screen once it's full.
export function cognizant(root) {
    const MAX_LINES = HEIGHT / 8;
    const MAX_CHARS_PER_LINE = Math.floor(WIDTH / CHAR_WIDTH);
    const words = wordBank.split('|');

    let lines = null; // null shows the instructions

    function draw(latest) {
        screen.clear();
        if (!lines) {
            screen.centered('Press OK to start', 28);
            say('Press OK to start');
            return;
        }
        lines.forEach((line, i) => screen.text(line, 0, i * 8));
        if (latest) say(latest);
    }

    const { screen, say } = createFlipper(root, {
        label: 'Cognizant Flipper running on a Flipper Zero',
        keys: {
            ok() {
                if (!lines) {
                    lines = [''];
                    draw();
                    return;
                }
                const word = words[Math.floor(Math.random() * words.length)];
                const line = lines[lines.length - 1];
                if (line.length + word.length + 1 > MAX_CHARS_PER_LINE) {
                    if (lines.length === MAX_LINES) lines = [];
                    lines.push(word);
                } else {
                    lines[lines.length - 1] = line ? `${line} ${word}` : word;
                }
                draw(word);
            },
            back() {
                lines = null;
                draw();
            }
        }
    });
    draw();

    return { caption: `Press OK. It has ${words.length.toLocaleString('en-US')} words to choose from.` };
}

// FlipLinks isn't finished, so this is the plan rather than a port: its menu,
// and what picking a link is meant to do.
export function fliplinks(root) {
    const links = [
        { name: 'GitHub', url: 'https://github.com/TunnelDog' },
        { name: 'YouTube', url: 'https://www.youtube.com/@Luke-dt4jn' },
        { name: 'LinkedIn', url: 'https://www.linkedin.com/in/luke-gamertsfelder-0436962bb' }
    ];
    const result = el('p', { class: 'demo-caption' });
    let selected = 0;
    let sending = false;

    const idle = 'A preview of the finished app. Pick a link and press OK.';

    function draw() {
        const { ctx } = screen;
        const link = links[selected];
        screen.clear();
        if (sending) {
            // A phone-sized target with radio waves reaching for it.
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.strokeStyle = PIXEL;
                ctx.arc(14, 32, 10 + i * 7, -0.7, 0.7);
                ctx.stroke();
            }
            ctx.fillRect(8, 28, 8, 8);
            screen.text('Sending', 48, 18);
            screen.text(link.name, 48, 34);
            say(`Sending ${link.name}`);
            result.replaceChildren('Your phone would open ',
                el('a', { href: link.url, target: '_blank', rel: 'noopener' }, link.url.replace(/^https:\/\/(www\.)?/, '').split('/in/')[0]), '.');
            return;
        }
        screen.text('FlipLinks', 4, 4);
        links.forEach(({ name }, i) => {
            const y = 17 + i * 15;
            if (i === selected) {
                ctx.beginPath();
                ctx.roundRect(0, y, 121, 14, 3);
                ctx.fill();
            }
            screen.text(name, 6, y + 4, { erase: i === selected });
        });
        // The Flipper's own menus have this dotted scrollbar.
        for (let y = 1; y < HEIGHT; y += 3) ctx.fillRect(125, y, 1, 1);
        ctx.fillRect(124, Math.round(selected * (HEIGHT / links.length)), 3, Math.round(HEIGHT / links.length));
        say(`${link.name}, ${selected + 1} of ${links.length}`);
        result.textContent = idle;
    }

    const move = step => () => {
        if (sending) return;
        selected = (selected + step + links.length) % links.length;
        draw();
    };
    const { screen, say } = createFlipper(root, {
        label: 'FlipLinks running on a Flipper Zero',
        keys: {
            up: move(-1),
            down: move(1),
            ok() { sending = true; draw(); },
            back() { sending = false; draw(); }
        }
    });
    root.append(result);
    draw();
}
