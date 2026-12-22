document.addEventListener('DOMContentLoaded', function () {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const navbarHeight = navbar.offsetHeight;
  const scrollThreshold = 2.5; // scroll sensitivity
  let prevScrollPos = window.scrollY;
  let hideTimeout;

  const scrollCue = document.querySelector('.scroll-cue');
  const scrollCueThreshold = 40; // px scrolled before the cue fades out

  window.addEventListener('scroll', function () {
    const currentScrollPos = window.scrollY;
    const scrollDifference = prevScrollPos - currentScrollPos;

    clearTimeout(hideTimeout);

    if (scrollDifference > scrollThreshold) {
      navbar.classList.remove('hidden');
    } else if (scrollDifference < 0) {
      if (currentScrollPos > navbarHeight) {
        hideTimeout = setTimeout(() => {
          navbar.classList.add('hidden');
        }, 5); // delay
      }
    }

    if (scrollCue) {
      scrollCue.classList.toggle('scroll-cue-hidden', currentScrollPos > scrollCueThreshold);
    }

    prevScrollPos = currentScrollPos;
  }, { passive: true });

  // Highlight the nav link for whichever section (home/about/projects) is in view
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  if (!navLinks.length) return;

  const sections = Array.from(navLinks)
    .map(link => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const setActive = (sectionId) => {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
  };

  // The current section is the one crossing the middle of the screen, however
  // tall it is. At the top, over the hero, nothing is highlighted.
  const updateActive = () => {
    const middle = window.innerHeight / 2;
    const current = sections.find(section => {
      const { top, bottom } = section.getBoundingClientRect();
      return top <= middle && bottom > middle;
    });
    setActive(current ? current.id : null);
  };

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();

  // Fade + rise .reveal elements into place the first time they scroll into view
  const revealTargets = document.querySelectorAll('.reveal');
  if (revealTargets.length) {
    // Only hidden from this point on, so if this script ever fails to load the
    // content simply stays visible.
    document.documentElement.classList.add('reveal-ready');

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    revealTargets.forEach(target => revealObserver.observe(target));
  }
});
