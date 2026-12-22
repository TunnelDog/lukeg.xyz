// Collects pointer and scroll input into one object the render loop reads.
// Touch has no hover, so only mouse movement drives the letter stretch.
// Positions are measured within `area`, which can be larger than the hero.
export function createInput(hero, { onSelect, area = hero, followScroll = true }) {
    const input = {
        hasPointer: false,
        x: 0, // CSS pixels within the area
        y: 0,
        nx: 0, // -1..1 across the hero
        ny: 0,
        scroll: 0 // 0 at the top of the page, 1 once the hero has scrolled away
    };

    let rect = area.getBoundingClientRect();
    const measure = () => { rect = area.getBoundingClientRect(); };

    function place(event) {
        measure();
        input.x = event.clientX - rect.left;
        input.y = event.clientY - rect.top;
        input.nx = (input.x / rect.width) * 2 - 1;
        input.ny = (input.y / rect.height) * 2 - 1;
    }

    window.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        place(event);
        input.hasPointer = input.y >= 0 && input.y <= rect.height;
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => { input.hasPointer = false; });

    // Taps are read from pointer events because iOS Safari doesn't fire "click"
    // on plain elements like this section. A swipe to scroll cancels the press.
    // Links inside the hero (the scroll cue) keep their normal behaviour.
    const TAP_SLOP = 10; // CSS pixels a tap may wander
    let press = null;

    hero.addEventListener('pointerdown', event => {
        if (event.button !== 0 || event.target.closest('a')) return;
        press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    hero.addEventListener('pointercancel', () => { press = null; });
    hero.addEventListener('pointerup', event => {
        if (!press || press.id !== event.pointerId) return;
        const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
        press = null;
        if (moved > TAP_SLOP) return;
        place(event);
        onSelect(input.x, input.y);
    });

    input.readScroll = () => {
        if (!followScroll) return;
        const height = hero.offsetHeight || 1;
        input.scroll = Math.min(Math.max(window.scrollY / height, 0), 1);
    };
    input.readScroll();
    return input;
}
