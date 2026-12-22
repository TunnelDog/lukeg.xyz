import { initHero, initTitle } from './hero/scene.js';
import { initAppIcons } from './app-icons.js';

// Each piece fails on its own: if WebGL is missing, the plain <h1> and the
// plain app icon images are already on the page and simply stay visible.
try {
    initHero();
    document.querySelectorAll('.title-scene').forEach(initTitle);
} catch (error) {
    console.error('The 3D letters failed to start, showing plain text instead', error);
    document.documentElement.classList.remove('hero-pending');
}

try {
    initAppIcons();
} catch (error) {
    console.error('3D app icons failed to start, showing the plain images instead', error);
}
