// Remember which campaign link brought the visitor, whichever page they land on.
(() => {
  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get('utm_source');
    const campaign = params.get('utm_campaign');
    if (source) sessionStorage.setItem('pranamyaLeadSource', campaign ? `${source} (${campaign})` : source);
  } catch (err) {
    // Storage can be blocked; enquiries still work without a source.
  }
})();

// Count this page view for the admin dashboard. Only daily totals are stored on the server.
(() => {
  let isNew = false;
  try {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    isNew = localStorage.getItem('pranamyaLastVisit') !== today;
    if (isNew) localStorage.setItem('pranamyaLastVisit', today);
  } catch (err) {
    // Storage can be blocked; the page view is still counted.
  }
  const page = window.location.pathname.split('/').pop() || 'index.html';
  navigator.sendBeacon?.('site_visit.php', new URLSearchParams({ page, new: isNew ? '1' : '0' }));
})();

// Apply the banner and contact details saved in the admin dashboard to every page.
(() => {
  // The values written into the HTML, which dashboard edits replace.
  const builtIn = {
    phone_primary: '96865 75508',
    phone_secondary: '96203 20309',
    phone_tertiary: '90087 35478',
    whatsapp_number: '919686575508',
    email: 'pranamyatutorials@gmail.com',
    address: '#637/B, 1st K Block, E Block, Dr. Rajkumar Road, 2nd Stage, Rajajinagar, Bengaluru – 560010',
  };
  const digitsOf = (value) => String(value || '').replace(/\D/g, '');
  const telHref = (value) => {
    const digits = digitsOf(value);
    return `tel:+${digits.length === 10 ? '91' : ''}${digits}`;
  };

  window.pranamyaApplyContact = (contact, root = document.body) => {
    if (!contact) return;
    const phones = ['phone_primary', 'phone_secondary', 'phone_tertiary'];

    root.querySelectorAll('a[href^="tel:"]').forEach((link) => {
      const key = phones.find((k) => link.getAttribute('href') === telHref(builtIn[k]));
      if (!key || contact[key] === undefined) return;
      if (digitsOf(contact[key])) {
        link.href = telHref(contact[key]);
      } else {
        // Number removed in the dashboard: hide the link and the dot before it.
        link.style.display = 'none';
        const dot = link.previousElementSibling;
        if (dot && dot.textContent.trim() === '·') dot.style.display = 'none';
      }
    });
    if (contact.whatsapp_number) {
      root.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
        link.href = link.href.replace(`wa.me/${builtIn.whatsapp_number}`, `wa.me/${contact.whatsapp_number}`);
      });
    }
    if (contact.email) {
      root.querySelectorAll(`a[href="mailto:${builtIn.email}"]`).forEach((link) => { link.href = `mailto:${contact.email}`; });
    }

    // Swap the visible text in one pass, so two swapped phone numbers don't undo each other.
    const swaps = new Map([...phones, 'email', 'address']
      .filter((k) => contact[k] && contact[k] !== builtIn[k])
      .map((k) => [builtIn[k], contact[k]]));
    if (!swaps.size) return;
    const pattern = new RegExp([...swaps.keys()].map((t) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|'), 'g');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (/^(SCRIPT|STYLE)$/.test(node.parentNode.nodeName)) continue;
      const text = node.nodeValue.replace(pattern, (found) => swaps.get(found));
      if (text !== node.nodeValue) node.nodeValue = text;
    }
    if (swaps.has(builtIn.address)) {
      root.querySelectorAll('.location-address').forEach((el) => { el.textContent = contact.address; });
    }
  };

  const applyBanner = (banner) => {
    const bar = document.querySelector('.announcement');
    if (!bar || !banner) return;
    bar.hidden = banner.enabled === false;
    if (bar.hidden || !banner.text) return;
    const make = (className, text) => {
      const span = document.createElement('span');
      span.className = className;
      span.textContent = text;
      return span;
    };
    const link = document.createElement('a');
    link.href = banner.cta_href || 'contact.html';
    link.textContent = `${banner.cta_label || 'Book a free demo'} ↗`;
    const sparkle = make('announcement-sparkle', '✳');
    sparkle.setAttribute('aria-hidden', 'true');
    bar.replaceChildren(make('announcement-dot', ''), ` ${banner.text} `, sparkle, ' ', link);
  };

  // The gallery page links to each full photo; the homepage opens its first six in a pop-up (see app.js).
  const applyGallery = (photos) => {
    if (!Array.isArray(photos) || !photos.length) return;
    const make = (tag, className, text = '') => {
      const el = document.createElement(tag);
      el.className = className;
      el.textContent = text;
      return el;
    };
    document.querySelectorAll('.gallery-page-grid, .gallery-photos').forEach((grid) => {
      const isPage = grid.matches('.gallery-page-grid');
      grid.replaceChildren(...(isPage ? photos : photos.slice(0, 6)).map((photo) => {
        const opener = make(isPage ? 'a' : 'button', `gallery-photo${photo.group ? ' gallery-photo-group' : ''}`);
        opener.setAttribute('aria-label', `${isPage ? 'Open' : 'View'} larger photo: ${photo.title || photo.alt}`);
        if (isPage) {
          Object.assign(opener, { href: photo.image, target: '_blank', rel: 'noreferrer' });
        } else {
          opener.type = 'button';
          opener.setAttribute('aria-haspopup', 'dialog');
          opener.dataset.galleryPhoto = '';
          opener.dataset.galleryCaption = photo.title || photo.alt;
        }
        const img = document.createElement('img');
        Object.assign(img, { loading: 'lazy', decoding: 'async', alt: photo.alt, width: photo.width, height: photo.height, src: photo.image });
        opener.append(img);
        if (photo.title) opener.append(make('span', 'gallery-photo-label', `${photo.title} ↗`));
        const card = make('figure', 'gallery-card');
        card.append(opener);
        if (photo.caption) card.append(make('figcaption', 'gallery-caption', photo.caption));
        return card;
      }));
    });
    // The homepage shows the first 6 photos; the link names how many there are in all.
    document.querySelectorAll('[data-gallery-all]').forEach((link) => {
      link.firstChild.textContent = photos.length > 6 ? `See all ${photos.length} photos ` : 'See all photos ';
    });
  };

  // app.js waits for this too. It resolves to null when the saved content is unavailable.
  window.pranamyaContent = fetch('site_content.php', { cache: 'no-cache' })
    .then((res) => (res.ok ? res.json() : null))
    .then((cms) => {
      if (!cms || typeof cms !== 'object') return null;
      if (cms.contact) {
        window.pranamyaWhatsapp = digitsOf(cms.contact.whatsapp_number);
        window.pranamyaPhone = cms.contact.phone_primary;
      }
      applyBanner(cms.announcement);
      if (cms.updated_at) applyGallery(cms.gallery);
      window.pranamyaApplyContact(cms.contact);
      // Courses added in the dashboard have a name; offer them in every enquiry form.
      const added = Object.values(cms.courses || {}).filter((course) => course && course.name);
      document.querySelectorAll('select[name="course"]').forEach((select) => {
        added.forEach((course) => select.add(new Option(course.name, course.name)));
      });
      return cms;
    })
    .catch(() => null); // The built-in page content stays as it is.
})();

(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (!menuButton || !nav) return;

  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('open');
  };

  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  nav.querySelectorAll('a[href]').forEach((link) => {
    const target = link.getAttribute('href').split('#')[0].toLowerCase();
    if (target === currentFile || (currentFile === '' && target === 'index.html')) {
      link.setAttribute('aria-current', 'page');
    }
    link.addEventListener('click', closeMenu);
  });

  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', open);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
})();
