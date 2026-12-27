for (const frame of document.querySelectorAll<HTMLElement>('[data-video]')) {
  frame.querySelector('button')!.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.src = `https://www.youtube-nocookie.com/embed/${frame.dataset.video}?autoplay=1`;
    player.title = 'YouTube video player';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.replaceChildren(player);
    player.focus();
  });
}
