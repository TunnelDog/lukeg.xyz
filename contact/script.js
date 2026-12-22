// Sends the form in the background, so people get an answer without leaving the
// page and never lose what they wrote.
(function () {
  const form = document.getElementById('contact-form');
  if (!form || !window.fetch) return;

  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.contact-status');
  const label = button.textContent;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    delete fields.redirect; // only for sending without JavaScript

    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || `Status ${response.status}`);
      form.reset();
      status.textContent = 'Message sent. Thanks for getting in touch.';
    } catch (error) {
      console.error('The contact form failed to send', error);
      status.textContent = 'Your message didn’t send, and it’s still here. Check your connection and try again.';
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
})();
