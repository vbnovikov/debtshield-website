const CONTACT_ENDPOINT = "https://debtshield-intake-worker.vbconsulting.workers.dev/contact"; // Available after the intake Worker update is deployed.
const TURNSTILE_SITE_KEY = "0x4AAAAAAHC3KDCUX-FHcwGU";
for (const id of ["heroQuickForm", "mainContactForm"]) {
  const form = document.getElementById(id);
  const status = form.querySelector(".form-status");
  const button = form.querySelector('button[type="submit"]');
  let widget;
  const ready = () => {
    if (!CONTACT_ENDPOINT || !TURNSTILE_SITE_KEY) {
      status.textContent = "Online requests are not available yet. Please call (647) 424-4161 or email info@debtshieldcanada.com.";
      button.disabled = true;
      return;
    }
    if (!window.turnstile) return setTimeout(ready, 250);
    widget = turnstile.render(form.querySelector('.turnstile-container'), { sitekey: TURNSTILE_SITE_KEY });
  };
  ready();
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data['cf-turnstile-response']) { status.textContent = 'Please complete the verification first.'; return; }
    button.disabled = true;
    status.textContent = 'Sending your request…';
    try {
      const response = await fetch(CONTACT_ENDPOINT, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      status.textContent = 'Thank you. Your request has been sent.';
    } catch {
      status.textContent = 'We could not send your request. Please try again or call (647) 424-4161.';
    } finally {
      if (widget !== undefined) turnstile.reset(widget);
      button.disabled = false;
    }
  });
}
