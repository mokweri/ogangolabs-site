// Shows clear messages in the page's own style. A valid address is sent by the browser.
const form = document.querySelector<HTMLFormElement>('[data-subscribe]');
if (form) {
  const field = form.querySelector<HTMLInputElement>('#email')!;
  const error = form.querySelector<HTMLElement>('#email-error')!;
  form.noValidate = true;

  const show = (message: string) => {
    error.textContent = message;
    field.setAttribute('aria-invalid', String(message !== ''));
  };

  form.addEventListener('submit', (event) => {
    field.value = field.value.trim();
    if (field.validity.valid) return;
    event.preventDefault();
    show(
      field.validity.valueMissing
        ? 'Enter your email address.'
        : 'Check the address. It should look like name@example.com.',
    );
    field.focus();
  });
  field.addEventListener('input', () => show(''));
}
