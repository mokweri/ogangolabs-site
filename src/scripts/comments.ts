import { currentTheme } from './theme';

const section = document.querySelector<HTMLElement>('[data-comments]');
if (section) start(section);

function start(section: HTMLElement) {
  const { page, address, repo, light, dark } = section.dataset;
  const box = section.querySelector<HTMLElement>('.giscus')!;
  const theme = () => (currentTheme() === 'dark' ? dark! : light!);

  function load() {
    // Giscus links a new discussion to this address.
    const backlink = document.createElement('meta');
    backlink.name = 'giscus:backlink';
    backlink.content = address!;
    document.head.append(backlink);

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    Object.assign(script.dataset, {
      repo,
      repoId: 'R_kgDOWghKGg',
      // Only Obed and Giscus can start discussions in Announcements.
      category: 'Announcements',
      categoryId: 'DIC_kwDOWghKGs4DOf0N',
      mapping: 'specific',
      term: page,
      strict: '1',
      reactionsEnabled: '1',
      emitMetadata: '0',
      inputPosition: 'bottom',
      theme: theme(),
      lang: 'en',
    });
    section.append(script);
  }

  // Loaded only when the reader gets near, or comes back from signing in.
  if (new URLSearchParams(location.search).has('giscus')) load();
  else {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        load();
      },
      { rootMargin: '400px' },
    );
    observer.observe(section);
  }

  // Follow the theme button in the header.
  new MutationObserver(() => {
    box
      .querySelector('iframe')
      ?.contentWindow?.postMessage(
        { giscus: { setConfig: { theme: theme() } } },
        'https://giscus.app',
      );
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
}
