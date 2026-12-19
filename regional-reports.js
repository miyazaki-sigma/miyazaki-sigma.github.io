'use strict';
// Keep old top-page activity bookmarks and open the selected regional record.
function openRegionalRecord() {
  let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  const target = document.getElementById(id);
  if (!target) return;
  if (target.matches('a[data-region-redirect]')) {
    const destination = new URL(target.href);
    if (destination.origin === location.origin) location.replace(destination.href);
    return;
  }
  const profile = target.matches('details.regional-profile') ? target : target.closest('details.regional-profile');
  if (profile) { profile.open = true; target.scrollIntoView({block: 'start'}); }
}
window.addEventListener('hashchange', openRegionalRecord);
openRegionalRecord();
