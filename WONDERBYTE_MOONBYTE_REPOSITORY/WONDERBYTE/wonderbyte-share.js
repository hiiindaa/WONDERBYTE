/* WONDERBYTE — public-build sharing. Local file paths are never presented as share links. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const dialog = $('wbShareDialog');
  const openBtn = $('wbShareOpen');
  const status = $('wbShareStatus');
  const urlBox = $('wbShareUrl');
  if (!dialog || !openBtn || !status || !urlBox) return;

  const pageUrl = () => {
    const u = new URL(window.location.href);
    u.hash = '';
    return u.href;
  };
  const isPublicBuild = () => {
    const u = new URL(window.location.href);
    return (u.protocol === 'https:' || u.protocol === 'http:') &&
      !['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(u.hostname);
  };
  const publicBuild = isPublicBuild();
  const setStatus = (message) => { status.textContent = message; };
  const copy = async (value, success) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const ok = document.execCommand('copy');
        field.remove();
        if (!ok) throw new Error('Clipboard unavailable');
      }
      setStatus(success);
    } catch (_) {
      setStatus('Copy was blocked by this browser. Select and copy the public link manually: ' + pageUrl());
    }
  };
  const inviteText = () => `Come explore WONDERBYTE — The Null Signal prologue, made by MoonByte for InfoBrain Game Jam. Step into Nova, meet its characters and follow all four connected challenges. Play here: ${pageUrl()}`;
  const copyButton = $('wbCopyLink');
  const shareButton = $('wbNativeShare');
  const publishPanel = $('wbSharePublish');
  const inviteButton = $('wbCopyInvite');
  urlBox.textContent = publicBuild ? pageUrl() : 'Not published yet — this is a local preview.';
  [copyButton, shareButton, inviteButton].forEach(button => { if (button) button.disabled = !publicBuild; });
  if (publishPanel) publishPanel.hidden = publicBuild;
  if (publicBuild) {
    setStatus('Live site detected. Copy this HTTPS link or share it with your Game Jam group.');
  } else {
    setStatus('This is a local preview, not a public link yet. Deploy the WONDERBYTE folder with Vercel first.');
  }

  let previousFocus = null;
  const open = () => {
    previousFocus = document.activeElement;
    urlBox.textContent = publicBuild ? pageUrl() : 'Not published yet — this is a local preview.';
    dialog.classList.add('is-open');
    dialog.setAttribute('aria-hidden', 'false');
    document.body.classList.add('wb-share-lock');
    (publicBuild ? copyButton : $('wbDeployNow'))?.focus?.();
  };
  const close = () => {
    dialog.classList.remove('is-open');
    dialog.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('wb-share-lock');
    previousFocus?.focus?.();
  };
  openBtn.addEventListener('click', open);
  dialog.querySelectorAll('[data-share-close]').forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (dialog.classList.contains('is-open') && e.key === 'Escape') close();
  });
  if (publicBuild) {
    copyButton?.addEventListener('click', () => copy(pageUrl(), 'Public showcase link copied. Send this HTTPS link to your group.'));
    inviteButton?.addEventListener('click', () => copy(inviteText(), 'Group invitation copied. Paste it into your event chat.'));
    shareButton?.addEventListener('click', async () => {
      const shareData = { title: 'WONDERBYTE — A pixel adventure in Nova', text: 'Four strange frequencies. A city full of secrets. Enter Nova.', url: pageUrl() };
      if (navigator.share) {
        try { await navigator.share(shareData); setStatus('Share sheet opened. Choose where to send the public build.'); }
        catch (err) { if (err?.name !== 'AbortError') setStatus('Sharing is unavailable here. Use Copy link instead.'); }
      } else {
        await copy(pageUrl(), 'Your browser does not support the share sheet, so the public link was copied instead.');
      }
    });
  }
})();
