/* MoonByte public contact links. Only supplied, verified destinations are listed. */
(() => {
  'use strict';
  const links = [
    { label: 'Hinda · Instagram', url: 'https://www.instagram.com/hinda_blg/', icon: 'instagram' },
    { label: 'Hinda · Personal Discord profile', url: 'https://discord.com/users/1309526140607791250', icon: 'discord' },
    { label: 'Farah · Instagram', url: 'https://www.instagram.com/farah_beghdad/', icon: 'instagram' },
    { label: 'Bella · Instagram', url: 'https://www.instagram.com/bella_maklin/', icon: 'instagram' }
  ];
  const icons = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
    discord: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.3 4.4a19.8 19.8 0 0 0-4.9-1.5l-.7 1.3a18.3 18.3 0 0 0-5.5 0l-.7-1.3a19.7 19.7 0 0 0-4.9 1.5C.5 9 .1 13.6.5 18.1a20 20 0 0 0 6 3l1.2-2a13 13 0 0 1-1.9-.9l.4-.3c3.9 1.8 8.2 1.8 12.1 0l.4.3a12.3 12.3 0 0 1-1.9.9l1.2 2a20 20 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg>'
  };
  const host = document.getElementById('mbLinks');
  if (!host) return;
  links.forEach(item => {
    const a = document.createElement('a'); a.className = 'mb-icon'; a.href = item.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', `${item.label} (opens in a new tab)`); a.title = item.label; a.innerHTML = icons[item.icon]; host.appendChild(a);
  });
})();
