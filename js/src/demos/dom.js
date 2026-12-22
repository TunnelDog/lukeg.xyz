// Small helper for building the demos' markup.
export function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
        if (key === 'class') node.className = value;
        else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value);
    }
    node.append(...children);
    return node;
}

// Text only for screen readers, standing in for what a canvas shows. It turns
// into a live region after its first text, so loading the page announces nothing
// and pressing a button announces the change.
export function createSpoken() {
    const node = el('p', { class: 'visually-hidden' });
    return {
        node,
        say(text) {
            const first = !node.firstChild;
            node.textContent = text;
            if (first) node.setAttribute('role', 'status');
        }
    };
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
