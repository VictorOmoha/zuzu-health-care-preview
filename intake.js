(() => {
  'use strict';
  const form = document.querySelector('form[data-intake]');
  if (!form) return;
  const care = form.dataset.intake === 'care';
  const panels = Array.from(form.querySelectorAll('[data-step]'));
  const tracker = Array.from(document.querySelectorAll('.tracker li'));
  const back = form.querySelector('[data-back]');
  const next = form.querySelector('[data-next]');
  const error = form.querySelector('.error');
  const pending = form.querySelector('.pending');
  const result = document.querySelector('[data-result]');
  let step = 0;
  let busy = false;

  const recipient = new URLSearchParams(location.search).get('recipient');
  if (care && recipient) {
    for (const radio of form.querySelectorAll('[name="recipient"]')) {
      if (radio.value === recipient) radio.checked = true;
    }
  }
  function navigate(index, focus = true) {
    step = index;
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    tracker.forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    error.textContent = '';
    back.hidden = !care || index === 0;
    next.textContent = care ? (index < panels.length - 1 ? 'Continue' : 'Finish walkthrough') : 'Finish walkthrough';
    if (focus && panels[index]) panels[index].querySelector('h2').focus();
  }
  function whyInvalid(field) {
    const text = field.value.trim();
    switch (field.name) {
      case 'recipient': return form.elements.recipient.value ? '' : 'Choose who the care is for.';
      case 'need': return form.elements.need.value ? '' : 'Choose a kind of support, or select “Not sure yet.”';
      case 'name': return text.length <= 80 && /\p{L}/u.test(text) && /^[\p{L}\p{M} .’'-]+$/u.test(text) ? '' : 'Enter your name using letters, spaces, periods, apostrophes or hyphens (up to 80 characters).';
      case 'phone': return /^(?:\+?1[ .-]?)?(?:\([0-9]{3}\)|[0-9]{3})[ .-]?[0-9]{3}[ .-]?[0-9]{4}$/.test(text) ? '' : 'Enter a ten-digit US phone number, including the area code.';
      case 'zip': return /^\d{5}$/.test(text) ? '' : 'Enter a five-digit ZIP code.';
      case 'time': return text ? '' : 'Choose a preferred time or select “No preference.”';
      case 'consent': return field.checked ? '' : 'Please confirm your permission to be contacted before sending.';
      default: return '';
    }
  }
  function clearInvalid(field) {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-errormessage');
  }
  function validate(container) {
    for (const field of container.querySelectorAll('input,select')) {
      const message = whyInvalid(field);
      if (!message) continue;
      error.textContent = message;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-errormessage', error.id);
      field.focus();
      return false;
    }
    return true;
  }
  error.id = 'intake-error';
  form.addEventListener('input', event => {
    const name = event.target.name;
    for (const field of form.querySelectorAll('[aria-invalid]')) {
      if (field.name === name && !whyInvalid(field)) {
        clearInvalid(field);
        error.textContent = '';
      }
    }
  });
  back.addEventListener('click', () => {
    if (!busy && step > 0) {
      form.querySelectorAll('[aria-invalid]').forEach(clearInvalid);
      navigate(step - 1);
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    if (!validate(care ? panels[step] : form)) return;
    if (care && step < panels.length - 1) { navigate(step + 1); return; }
    form.reset(); form.hidden = true; result.hidden = false;
    result.querySelector('.reference').textContent = 'DEMO';
    if (care) document.querySelector('.tracker').hidden = true;
    result.querySelector('h2').focus();
  });
  navigate(0, false);
  form.hidden = false;
})();
