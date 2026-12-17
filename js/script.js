// Validate trimmed values before sending any request.
const contactForm = document.getElementById('portfolio-contact-form');
const contactRules = {name: [2,100,'Full name'], email: [1,254,'Email address'], subject: [3,150,'Subject'], message: [10,2000,'Message']};
function validateContactField(field) {
  const [min,max,label] = contactRules[field.name];
  const value = field.value.trim();
  field.setCustomValidity('');
  if (!value) field.setCustomValidity(label + ' is required.');
  else if (value.length < min || value.length > max) field.setCustomValidity(label + ' must contain ' + min + '–' + max + ' characters.');
  else if (field.name === 'email' && field.validity.typeMismatch) field.setCustomValidity('Please enter a valid email address.');
  const valid = field.validity.valid;
  const error = document.getElementById('contact-' + field.name + '-error');
  field.setAttribute('aria-invalid', String(!valid));
  error.textContent = valid ? '' : field.validationMessage;
  error.hidden = valid;
  return valid;
}
for (const name of Object.keys(contactRules)) {
  const field = contactForm.elements.namedItem(name);
  field.addEventListener('input', () => validateContactField(field));
  field.addEventListener('blur', () => validateContactField(field));
}
contactForm.addEventListener('reset', () => {
  for (const name of Object.keys(contactRules)) {
    const field = contactForm.elements.namedItem(name);
    field.setCustomValidity('');
    field.removeAttribute('aria-invalid');
    const error = document.getElementById('contact-' + name + '-error');
    error.hidden = true;
    error.textContent = '';
  }
  setContactStatus('', '');
});
// Use native browser feedback after running all custom checks.
contactForm.noValidate = true;
function setContactStatus(state, message) {
  const status = document.getElementById('desktop-status');
  status.dataset.state = state;
  status.textContent = message;
}
let lastContactAttempt = 0;
const CONTACT_COOLDOWN_MS = 10000;
async function handleDesktopSubmit(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  const fields = Object.keys(contactRules).map(name => form.elements.namedItem(name));
  const valid = fields.map(validateContactField).every(Boolean);
  if (!valid) {
    setContactStatus('error', 'Please correct the highlighted fields.');
    fields.find(field => !field.validity.valid)?.focus();
    return;
  }
  if (form.elements.namedItem("_gotcha").value.trim()) {
    setContactStatus("error", "Unable to submit this form. Please reload and try again.");
    return;
  }
  if (Date.now() - lastContactAttempt < CONTACT_COOLDOWN_MS) {
    setContactStatus("error", "Please wait a few seconds before sending another message.");
    return;
  }
  lastContactAttempt = Date.now();
  const data = new FormData(form);
  fields.forEach(field => data.set(field.name, field.value.trim()));
  const label = button.querySelector('.contact-button-label');
  const spinner = button.querySelector('.contact-spinner');
  button.disabled = true;
  fields.forEach(field => field.readOnly = true);
  label.textContent = 'Sending Message...';
  spinner.hidden = false;
  setContactStatus('loading', 'Sending your message...');
  form.setAttribute('aria-busy', 'true');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(form.action, {
      method: 'POST', body: data, signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error('Submission not accepted');
    form.reset();
    setContactStatus('success', 'Message sent successfully! Thank you for reaching out.');
  } catch (error) {
    setContactStatus('error', 'Submission could not be confirmed. Your information is retained. Check your connection before trying again.');
  } finally {
    clearTimeout(timeout);
    button.disabled = false;
    fields.forEach(field => field.readOnly = false);
    label.textContent = 'Send Message';
    spinner.hidden = true;
    form.removeAttribute('aria-busy');
  }
}

    let previousProjectFocus = null;

function openProjectModal() {
    const modal = document.getElementById('project-modal');

    if (modal) {
        previousProjectFocus = document.activeElement;
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        const content = modal.querySelector('.overlay-scroll');
        if (content) content.scrollTop = 0;

        modal.querySelector('button')?.focus();
    }
}

function closeProjectModal() {
    const modal = document.getElementById('project-modal');

    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
        previousProjectFocus?.focus();
    }
}

/* Close overlay using Escape key */
document.addEventListener('keydown', function (event) {
    const modal = document.getElementById('project-modal');

    if (event.key === 'Escape' &&
        modal &&
        !modal.classList.contains('hidden')) {
        closeProjectModal();
    }
});

/* Close overlay by clicking outside */
document.getElementById('project-modal')
    ?.addEventListener('click', function (event) {
        if (event.target === this) {
            closeProjectModal();
        }
    });

/* Shared responsive navigation drawer. */
const drawer = document.getElementById('tablet-menu');
const drawerToggle = document.getElementById('tablet-menu-toggle');
const desktopMedia = window.matchMedia('(min-width: 1024px)');
let drawerPreviousOverflow = '';
function closeDrawer() { if (drawer.open) drawer.close(); }
function openDrawer() {
    if (desktopMedia.matches || drawer.open) return;
    drawerPreviousOverflow = document.body.style.overflow;
    drawer.showModal();
    document.body.style.overflow = 'hidden';
    drawerToggle.setAttribute('aria-expanded', 'true');
    document.getElementById('drawer-close').focus();
}
drawerToggle.addEventListener('click', openDrawer);
document.getElementById('drawer-close').addEventListener('click', closeDrawer);
drawer.addEventListener('close', () => {
    document.body.style.overflow = drawerPreviousOverflow;
    drawerToggle.setAttribute('aria-expanded', 'false');
    if (!desktopMedia.matches) drawerToggle.focus({preventScroll:true});
});
drawer.addEventListener('cancel', event => { event.preventDefault(); closeDrawer(); });
drawer.addEventListener('click', event => {
    if (event.target === drawer) closeDrawer();
    const link = event.target.closest('a[href^="#"]');
    if (link) {
        event.preventDefault();
        const target = document.getElementById(link.hash.slice(1));
        closeDrawer();
        document.body.style.overflow = drawerPreviousOverflow;
        if (target) { history.pushState(null, '', link.hash); target.scrollIntoView(); }
    }
});
desktopMedia.addEventListener('change', event => { if (event.matches) closeDrawer(); });
