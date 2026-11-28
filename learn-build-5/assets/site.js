(function(){var t=document.getElementById('menuToggle'),s=document.getElementById('sidebar'),c=document.getElementById('closeBtn');if(!t)return;
function o(){s.classList.add('open');t.setAttribute('aria-expanded','true');c.focus()}function x(){if(!s.classList.contains('open'))return;s.classList.remove('open');t.setAttribute('aria-expanded','false');t.focus()}
t.addEventListener('click',o);c.addEventListener('click',x);document.addEventListener('keydown',function(e){if(e.key==='Escape')x()});})();

(() => {
  const directory = document.querySelector('#ess-site-directory');
  if (!directory || typeof directory.showModal !== 'function') return;
  const header = document.querySelector('.ess-global');
  const trigger = header.querySelector('[data-directory-open]');
  const closer = directory.querySelector('[data-directory-close]');
  const body = directory.querySelector('.ess-directory-body');
  const groups = [...directory.querySelectorAll('[data-directory-expand]')];
  const root = document.documentElement;
  const sectionLinks = [...header.querySelectorAll('[data-ess-section]'), ...directory.querySelectorAll('[data-ess-section]')];
  let scroll;

  function syncSection() {
    const view = document.body.dataset.labView;
    const current = { garage: 'My Garage', learn: 'Learn', compare: 'Build', build: 'Build', performance: 'Build', tools: 'Build', suspension: 'Build' }[view] ?? header.dataset.essCurrent;
    for (const link of sectionLinks) {
      if (link.dataset.essSection === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  syncSection();
  new MutationObserver(syncSection).observe(document.body, {attributes: true, attributeFilter: ['data-lab-view']});

  // Learn / Build: the Menu opens with the section you are in expanded and the others collapsed, so Home, Learn,
  // Build and My Garage are all visible at once. Headings open their landing pages; chevrons expand.
  function setOpen(button, open) {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  }
  function expand() {
    const current = header.querySelector('.ess-primary-nav [aria-current]')?.dataset.essSection;
    for (const button of groups) setOpen(button, button.dataset.essSection === current);
  }
  header.dataset.directoryReady = '';
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    if (directory.open) return;
    expand();
    scroll = {left: window.scrollX, top: window.scrollY};
    directory.showModal();
    root.classList.add('ess-directory-lock');
    body.scrollTop = 0;
    closer.focus({preventScroll: true});
    trigger.setAttribute('aria-expanded', 'true');
  });
  function closeDirectory(restore = true) {
    root.classList.remove('ess-directory-lock');
    trigger.setAttribute('aria-expanded', 'false');
    directory.close();
    if (restore) {
      trigger.focus({preventScroll: true});
      window.scrollTo({...scroll, behavior: 'instant'});
    }
  }
  closer.addEventListener('click', () => closeDirectory());
  directory.addEventListener('cancel', event => {
    event.preventDefault();
    closeDirectory();
  });
  directory.addEventListener('click', event => {
    const toggle = event.target.closest('[data-directory-expand]');
    if (toggle) {
      setOpen(toggle, toggle.getAttribute('aria-expanded') !== 'true');
      return;
    }
    const link = event.target.closest('a[href]');
    if (link && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      // Leave anchor scrolling to the browser for navigation.
      closeDirectory(false);
      return;
    }
    if (event.target === directory) {
      const bounds = directory.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) closeDirectory();
    }
  });
})();

// A link to a section inside a folded <details> opens it first (e.g. plan/#model-before-you-spend).
(() => {
  const reveal = () => {
    let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = id ? document.getElementById(id) : null;
    const fold = target?.closest('details:not([open])');
    if (fold) { fold.open = true; target.scrollIntoView(); }
  };
  reveal(); addEventListener('hashchange', reveal);
})();
