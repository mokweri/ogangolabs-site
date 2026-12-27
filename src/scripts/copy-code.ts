for (const button of document.querySelectorAll<HTMLElement>('[data-copy]')) {
  const label = button.querySelector('span')!;
  let reset: number | undefined;
  button.addEventListener('click', async () => {
    const code = button.closest('figure')!.querySelector('pre')!.textContent;
    try {
      await navigator.clipboard.writeText(code);
      label.textContent = 'Copied';
    } catch {
      label.textContent = 'Could not copy';
    }
    clearTimeout(reset);
    reset = window.setTimeout(() => (label.textContent = 'Copy'), 1600);
  });
}
