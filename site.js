'use strict';

const siteOptions = new URLSearchParams(location.search);
const useDads = true;
const useReview = false;

// Preserve old bookmarks and reveal the section containing a direct-link target.
function revealContentTarget() {
  let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  if (!id) return;
  const target = document.getElementById?.(id);
  if (!target) return;
  if (target.matches('a[data-content-redirect]')) {
    const destination = new URL(target.href);
    if (destination.origin === location.origin) location.replace(destination.href);
    return;
  }
  for (let node = target; node; node = node.parentElement) {
    if (node.tagName === 'DETAILS') node.open = true;
  }
  target.scrollIntoView({block:'start', behavior:'auto'});
}
document.addEventListener('DOMContentLoaded', revealContentTarget);
globalThis.addEventListener?.('hashchange', revealContentTarget);

function refreshContactMailLinks() {
  for (const link of document.querySelectorAll('a[data-contact-mail]')) {
    const original = new URL(link.href);
    if (original.protocol !== 'mailto:') continue;
    const topic = (link.dataset.mailSubject || 'お問い合わせ').replace(/[\r\n]/g, ' ');
    const draft = link.hasAttribute('data-mail-draft') ? document.querySelector('#draft-text') : null;
    const body = draft ? draft.value : link.dataset.mailBody ?? original.searchParams.get('body') ?? '';
    link.href = 'mailto:' + original.pathname
      + '?subject=' + encodeURIComponent('【Σ会ホームページ】' + topic)
      + (body ? '&body=' + encodeURIComponent(body) : '');
  }
}
document.addEventListener('sigma-contact-mail-update', refreshContactMailLinks);
document.addEventListener('click', event => {
  if (event.target.closest('a[data-contact-mail]')) refreshContactMailLinks();
});
refreshContactMailLinks();

const songPlayer = document.querySelector('#song-player');
const songToggle = document.querySelector('#song-toggle');
const songControls = document.querySelector('#song-controls');
const songStatus = document.querySelector('#song-status');
if (songPlayer && songToggle && songControls && songStatus) {
  songControls.hidden = false;
  const updateSongButton = () => {
    songToggle.textContent = songPlayer.paused ? 'このページで再生' : '一時停止';
  };
  const showSongError = () => {
    songStatus.textContent = '再生できませんでした。ページを再読み込みして、もう一度お試しください。';
  };
  songToggle.addEventListener('click', async () => {
    if (!songPlayer.paused) { songPlayer.pause(); return; }
    songStatus.textContent = '読み込んでいます…';
    try {
      await songPlayer.play();
    } catch (error) {
      if (error.name !== 'AbortError') showSongError();
      else songStatus.textContent = '';
    }
    updateSongButton();
  });
  for (const name of ['play', 'pause', 'ended']) songPlayer.addEventListener(name, updateSongButton);
  songPlayer.addEventListener('waiting', () => { songStatus.textContent = '読み込んでいます…'; });
  songPlayer.addEventListener('playing', () => { songStatus.textContent = ''; });
  songPlayer.addEventListener('pause', () => { songStatus.textContent = ''; });
  songPlayer.addEventListener('ended', () => { songStatus.textContent = '再生が終了しました。'; });
  songPlayer.addEventListener('error', showSongError);
}

if (useDads) {
  const scriptURL = new URL(document.currentScript?.src || 'site.js', location.href);
  const assetVersion = scriptURL.searchParams.get('v');
  const styles = [...document.querySelectorAll('link[rel="stylesheet"]')];
  const stylesheetURL = href => {
    const url = new URL(href, scriptURL);
    if (assetVersion) url.searchParams.set('v', assetVersion);
    return url;
  };
  const typography = styles.find(link => new URL(link.href, location.href).pathname.endsWith('/typography.css'));
  for (const href of ['vendor/dads-components.css', 'dads.css']) {
    const url = stylesheetURL(href);
    if (styles.some(link => new URL(link.href, location.href).pathname === url.pathname)) continue;
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = url.href;
    if (typography) typography.before(stylesheet);
    else document.head.append(stylesheet);
  }

  for (const element of document.querySelectorAll('[data-dads-copy]')) {
    if (element.dataset.dadsCopy) {
      element.textContent = element.dataset.dadsCopy;
    } else {
      element.remove();
    }
    element.removeAttribute('data-dads-copy');
  }

  for (const element of document.querySelectorAll('[data-dads-anchor]')) {
    element.id = element.dataset.dadsAnchor;
  }

  const dialog = document.querySelector('#plan');
  if (dialog) {
    const sitemap = document.createElement('nav');
    sitemap.id = 'site-map';
    sitemap.className = 'dads-site-map';
    sitemap.setAttribute('aria-labelledby', 'plan-title');
    sitemap.append(dialog.querySelector('#plan-title'), dialog.querySelector('.site-map-links'));
    document.querySelector('#plan-footer').closest('.footer-bottom').replaceWith(sitemap);
    dialog.remove();
  }

  for (const button of document.querySelectorAll('.button')) {
    button.classList.add('dads-button');
    button.dataset.type = 'solid-fill';
    button.dataset.size = 'md';
  }

  for (const link of document.querySelectorAll('.text-link, .welcome-links a, .campus-picture p a, .footer-main > div a, .page-content p a:not(.button)')) {
    link.classList.add('dads-link');
  }
}

if (useDads || useReview) {
  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname.endsWith('.html')) {
      if (useDads) url.searchParams.set('design', 'dads');
      if (useReview) url.searchParams.set('review', '1');
      link.href = url.href;
    }
  }
}

if (useReview) {
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = 'site-review.css';
  document.head.append(stylesheet);
  const script = document.createElement('script');
  script.src = 'site-review.js';
  document.body.append(script);
}

const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
if (menu && nav) {
  const setMenuOpen = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  menu.addEventListener('click', () => {
    setMenuOpen(menu.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menu.focus();
    }
  });
}

const plan = document.querySelector('#plan');
if (plan) {
  document.querySelector('#plan-footer').addEventListener('click', () => {
    plan.showModal();
    document.body.classList.add('modal-open');
  });
  document.querySelector('#plan-close').addEventListener('click', () => plan.close());
  plan.addEventListener('close', () => document.body.classList.remove('modal-open'));
  plan.addEventListener('click', event => {
    if (event.target.closest('a')) plan.close();
    if (event.target !== plan) return;
    const bounds = plan.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      plan.close();
    }
  });
}

const draftForm = document.querySelector('#memory-draft');
if (draftForm) {
  const text = document.querySelector('#draft-text');
  draftForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(draftForm);
    const value = (key, fallback) => String(data.get(key) || '').trim() || fallback;
    text.value = [
      '「学び舎と宮崎の記憶」投稿文の下書き',
      `掲載名：${value('nickname', '匿名')}`,
      `撮影年：${value('year', '不明')}`,
      `撮影場所：${value('place', '不明')}`,
      `写真の説明・思い出：\n${value('story', '未記入')}`,
      `写っている方の掲載許諾：${value('permission', '未確認')}`,
      '写真の権利者による掲載許諾：受付時に確認'
    ].join('\n\n');
    document.querySelector('#draft-result').hidden = false;
    document.querySelector('#draft-status').textContent = '下書きを作成しました。';
    refreshContactMailLinks();
    text.focus();
  });
  text.addEventListener('input', refreshContactMailLinks);
  document.querySelector('#draft-copy').addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard-unavailable');
      await navigator.clipboard.writeText(text.value);
      document.querySelector('#draft-status').textContent = 'メール本文をコピーしました。メールアプリに貼り付けて送信できます。';
    } catch {
      text.focus(); text.select();
      document.querySelector('#draft-status').textContent = '本文を選択しました。コピーしてメールに貼り付けてください。';
    }
  });
  document.querySelector('#draft-download').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([text.value], {type: 'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sigma-memory-draft.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

