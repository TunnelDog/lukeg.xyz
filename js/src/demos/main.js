import { cognizant, fliplinks } from './flipper.js';
import { clock } from './clock.js';
import { signature } from './signature.js';
import { ereader } from './ereader.js';
import { el } from './dom.js';

const demos = { cognizant, fliplinks, clock, signature, ereader };

// Each <div class="demo" data-demo="..."> on the page becomes a working copy of
// that project. If one fails, its space collapses and the text stands alone.
document.querySelectorAll('.demo[data-demo]').forEach(root => {
    try {
        const { caption } = demos[root.dataset.demo](root) || {};
        if (caption) root.append(el('p', { class: 'demo-caption' }, caption));
    } catch (error) {
        console.error(`The ${root.dataset.demo} demo failed to start`, error);
        root.replaceChildren();
    }
});
