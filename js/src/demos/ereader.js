import { el, createSpoken, prefersReducedMotion } from './dom.js';
import poems from './poems.json'; // written by tools/bundle.mjs from poetry/index.html

const PAPER = '#e6e5df';
const INK = '#2b2a28';
const SIZES = [15, 18, 22, 27]; // CSS pixels when the screen is REFERENCE_WIDTH wide
const REFERENCE_WIDTH = 320;
const LINE_HEIGHT = 1.28;

const wait = ms => new Promise(resolve => { setTimeout(resolve, ms); });

// An ePaper screen that reflows text to fit, one page at a time.
export function ereader(root) {
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    const spoken = createSpoken();
    const key = (label, face, action) => el('button', { type: 'button', class: 'reader-key', 'aria-label': label, onclick: action }, face);
    const smaller = key('Smaller text', 'A\u2212', () => resizeText(-1));
    const larger = key('Larger text', 'A+', () => resizeText(1));
    root.append(el('div', { class: 'reader', role: 'group', 'aria-label': 'Pocket E-Reader' },
        el('div', { class: 'reader-screen' }, canvas),
        el('div', { class: 'reader-keys' },
            key('Previous page', el('span', { class: 'chevron chevron-up' }), () => turn(-1)),
            key('Next page', el('span', { class: 'chevron chevron-down' }), () => turn(1)),
            smaller, larger)
    ), spoken.node);

    const ctx = canvas.getContext('2d');
    let size = 1;
    let pages = [];
    let page = 0;
    let ghost = null; // the page before, which ePaper never quite clears
    let refresh = 0;

    const scale = () => canvas.width / REFERENCE_WIDTH;
    const font = px => `${px}px "Instrument Serif", Georgia, serif`;

    // Splits the poems into pages. Every line remembers where it came from, so
    // changing the text size can stay at the same place in the text.
    function paginate() {
        const k = scale();
        const textSize = SIZES[size] * k;
        const margin = 18 * k;
        const width = canvas.width - margin * 2;
        const bottom = canvas.height - 24 * k;
        pages = [];

        poems.forEach((poem, poemIndex) => {
            let y = margin * 0.7;
            let lines = [];
            const finish = () => { if (lines.length) pages.push({ poemIndex, title: poem.title, lines }); lines = []; y = margin * 0.7; };
            const place = (text, px, source, indent = 0) => {
                const height = px * LINE_HEIGHT;
                if (y + height > bottom) finish();
                if (!text && !lines.length) return; // no blank line at the top of a page
                lines.push({ text, px, x: margin + indent, y, source });
                y += height;
            };
            const flow = (text, px, source) => {
                ctx.font = font(px);
                let line = '', wrapped = false;
                text.split(' ').forEach(word => {
                    const next = line ? `${line} ${word}` : word;
                    const indent = wrapped ? px : 0;
                    if (line && ctx.measureText(next).width > width - indent) {
                        place(line, px, source, indent);
                        line = word;
                        wrapped = true;
                    } else line = next;
                });
                place(line, px, source, wrapped ? px : 0);
            };
            flow(poem.title, textSize * 1.35, 0);
            y += textSize * 0.3;
            poem.lines.forEach((text, i) => (text ? flow(text, textSize, i + 1) : place('', textSize * 0.6, i + 1)));
            finish();
        });
    }

    function drawLines(target, color, alpha) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.textBaseline = 'top';
        target.lines.forEach(line => {
            ctx.font = font(line.px);
            ctx.fillText(line.text, line.x, line.y);
        });
        ctx.globalAlpha = 1;
    }

    function drawPage(inverted = false) {
        const k = scale();
        ctx.fillStyle = inverted ? INK : PAPER;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (ghost && !inverted) drawLines(ghost, INK, 0.045);
        drawLines(pages[page], inverted ? PAPER : INK, 1);
        ctx.font = `${10 * k}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = inverted ? PAPER : INK;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'right';
        ctx.fillText(`${page + 1} of ${pages.length}`, canvas.width - 18 * k, canvas.height - 9 * k);
        ctx.textAlign = 'left';
    }

    function announce() {
        const { title, lines } = pages[page];
        spoken.say(`${title}, page ${page + 1} of ${pages.length}. ${lines.map(line => line.text).join(' ')}`);
        // Not `disabled`, which would drop keyboard focus as the last size is reached.
        smaller.setAttribute('aria-disabled', size === 0);
        larger.setAttribute('aria-disabled', size === SIZES.length - 1);
    }

    // ePaper clears itself with a flash of inverted ink before a new page settles.
    async function show() {
        const run = ++refresh;
        announce();
        if (!prefersReducedMotion()) {
            drawPage(true);
            await wait(110);
            if (run !== refresh) return;
            ctx.fillStyle = PAPER;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await wait(90);
            if (run !== refresh) return;
        }
        drawPage();
    }

    function turn(step) {
        ghost = pages[page];
        page = (page + step + pages.length) % pages.length;
        show();
    }

    function reflow() {
        const place = pages[page] && { poem: pages[page].poemIndex, source: pages[page].lines[0].source };
        paginate();
        if (place) {
            page = pages.findLastIndex(p => p.poemIndex === place.poem && p.lines[0].source <= place.source);
            page = Math.max(page, 0);
        }
        ghost = null;
    }

    function resizeText(step) {
        const next = Math.min(Math.max(size + step, 0), SIZES.length - 1);
        if (next === size) return;
        size = next;
        reflow();
        show();
    }

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 3);
        const width = Math.round(canvas.clientWidth * ratio);
        if (!width || width === canvas.width) return;
        canvas.width = width;
        canvas.height = Math.round(canvas.clientHeight * ratio);
        refresh++;
        reflow();
        announce();
        drawPage();
    }

    const start = () => new ResizeObserver(resize).observe(canvas);
    if (document.fonts) document.fonts.load('20px "Instrument Serif"').then(start, start);
    else start();

    return { caption: 'Loaded with my own poems. Change the text size and it reflows to fit.' };
}
