import { el } from './dom.js';

// The kiosk step of the volunteer system: sign on the screen. The ink stays in
// this canvas and is never sent anywhere.
export function signature(root) {
    const canvas = el('canvas', { 'aria-label': 'Signature area', role: 'img' });
    const clear = el('button', { type: 'button', class: 'tablet-clear', onclick: reset }, 'Clear');
    const pad = el('div', { class: 'tablet-screen' }, el('span', { class: 'tablet-hint', 'aria-hidden': 'true' }, 'Sign here'), canvas, clear);
    root.append(el('div', { class: 'tablet' }, pad));

    const ctx = canvas.getContext('2d');
    let strokes = []; // each a list of points in 0..1 units, so a resize can redraw them
    let ratio = 1;

    function resize() {
        ratio = Math.min(window.devicePixelRatio || 1, 3);
        canvas.width = canvas.clientWidth * ratio;
        canvas.height = canvas.clientHeight * ratio;
        strokes.forEach(stroke => stroke.forEach((_, i) => drawSegment(stroke, i)));
    }

    // Curves through the midpoints between samples, thinner where the pen moved
    // faster, which is what makes it look like ink.
    function drawSegment(stroke, i) {
        const w = canvas.width, h = canvas.height;
        const at = k => stroke[Math.max(k, 0)];
        const a = at(i - 2), b = at(i - 1), c = at(i);
        ctx.strokeStyle = ctx.fillStyle = '#33406f';
        ctx.lineCap = 'round';
        ctx.lineWidth = c.width * ratio;
        ctx.beginPath();
        if (i === 0) {
            ctx.arc(c.x * w, c.y * h, c.width * ratio * 0.6, 0, Math.PI * 2);
            ctx.fill();
            return;
        }
        ctx.moveTo((a.x + b.x) / 2 * w, (a.y + b.y) / 2 * h);
        ctx.quadraticCurveTo(b.x * w, b.y * h, (b.x + c.x) / 2 * w, (b.y + c.y) / 2 * h);
        ctx.stroke();
    }

    function addPoint(stroke, event) {
        const rect = canvas.getBoundingClientRect();
        const point = {
            x: (event.clientX - rect.left) / rect.width,
            y: (event.clientY - rect.top) / rect.height,
            time: event.timeStamp,
            width: 2.6
        };
        const last = stroke[stroke.length - 1];
        if (last) {
            const distance = Math.hypot((point.x - last.x) * rect.width, (point.y - last.y) * rect.height);
            if (distance < 1) return;
            const speed = distance / Math.max(point.time - last.time, 1);
            const target = Math.max(1.2, 3.4 - speed * 1.3);
            point.width = last.width + (target - last.width) * 0.35;
        }
        stroke.push(point);
        drawSegment(stroke, stroke.length - 1);
    }

    let current = null;
    canvas.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        event.preventDefault();
        canvas.setPointerCapture(event.pointerId);
        current = { id: event.pointerId, stroke: [] };
        strokes.push(current.stroke);
        addPoint(current.stroke, event);
        pad.classList.add('is-signed');
    });
    canvas.addEventListener('pointermove', event => {
        if (!current || current.id !== event.pointerId) return;
        const samples = event.getCoalescedEvents ? event.getCoalescedEvents() : [];
        (samples.length ? samples : [event]).forEach(sample => addPoint(current.stroke, sample));
    });
    const lift = () => { current = null; };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);

    function reset() {
        strokes = [];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pad.classList.remove('is-signed');
    }

    new ResizeObserver(resize).observe(canvas);
    return { caption: 'Sign with your mouse or finger. Nothing is saved.' };
}
