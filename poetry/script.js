// Shuffles the poems, from the button at the top or the one in "Planning Ahead".
(function () {
  const list = document.querySelector('.poem-list');
  const buttons = document.querySelectorAll('[data-randomize]');
  if (!list) return;

  const poems = Array.from(list.children);
  // Named so the browser can slide each poem from its old place to its new one.
  poems.forEach(poem => { poem.style.viewTransitionName = 'poem-' + poem.id; });

  function shuffle() {
    const first = list.firstElementChild;
    for (let i = poems.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [poems[i], poems[j]] = [poems[j], poems[i]];
    }
    // Always lead with a different poem, so it's clear something happened.
    if (poems[0] === first) poems.push(poems.shift());
    list.append(...poems);
  }

  buttons.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const update = () => {
        shuffle();
        // From inside a poem, go back up to the new first one.
        if (list.contains(button)) list.scrollIntoView({ behavior: 'instant', block: 'start' });
      };
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !still) document.startViewTransition(update);
      else update();
    });
  });
})();
