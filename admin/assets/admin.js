(() => {
  'use strict';

  const state = {
    csrf: document.body.dataset.csrf || '',
    username: null,
    analytics: null,
    visits: null,
    enquiries: [],
    content: null,
    gallery: [], // Photos being edited; state.content.gallery is what is saved
    galleryChanged: false,
    heroPhoto: null, // A newly chosen hero photo, uploaded on save
    activeView: 'overview',
    activeCmsTab: 'general',
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Full number for WhatsApp and calls, or '' when it isn't a valid 10-digit Indian mobile number.
  function dialNumber(phone) {
    const digits = String(phone ?? '').replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
    return /^[6-9]\d{9}$/.test(digits) ? `91${digits}` : '';
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
  }

  async function api(action, body = null) {
    const opts = {
      method: body ? 'POST' : 'GET',
      credentials: 'same-origin',
      headers: {},
    };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.headers['X-CSRF-Token'] = state.csrf;
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, opts);
    const data = await res.json().catch(() => ({ success: false, message: 'Server returned invalid response.' }));
    if (data.csrf_token) state.csrf = data.csrf_token;
    return { ok: res.ok && data.success, status: res.status, data };
  }

  // ---------- Auth & Boot ----------
  async function boot() {
    const { ok, data } = await api('me');
    if (!ok) {
      showAuth(true);
      return;
    }
    if (data.authenticated) {
      state.username = data.username;
      showApp();
      await loadDashboard();
    } else {
      showAuth(data.setup_complete);
    }
  }

  function showAuth(setupComplete) {
    $('#app-shell').hidden = true;
    $('#auth-screen').hidden = false;
    $('#setup-form').hidden = setupComplete;
    $('#login-form').hidden = !setupComplete;
    $('#auth-subtitle').textContent = setupComplete ? 'Sign in to Admin Dashboard' : 'First-Time Admin Setup';
  }

  function showApp() {
    $('#auth-screen').hidden = true;
    $('#app-shell').hidden = false;
    $('#admin-user-pill').textContent = state.username || 'admin';
  }

  $('#setup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('#setup-error');
    errEl.textContent = '';
    const username = $('#setup-user').value.trim();
    const password = $('#setup-pass').value;
    const confirm = $('#setup-pass2').value;
    if (password !== confirm) {
      errEl.textContent = 'Passwords do not match.';
      return;
    }
    const setup_code = $('#setup-code').value.trim();
    const { ok, data } = await api('setup', { setup_code, username, password });
    if (!ok) {
      errEl.textContent = data.message || 'Setup failed.';
      return;
    }
    state.username = data.username;
    showApp();
    showToast('Admin account created.');
    await loadDashboard();
  });

  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('#login-error');
    errEl.textContent = '';
    const username = $('#login-user').value.trim();
    const password = $('#login-pass').value;
    const { ok, data } = await api('login', { username, password });
    if (!ok) {
      errEl.textContent = data.message || 'Login failed.';
      return;
    }
    state.username = data.username;
    $('#login-pass').value = '';
    showApp();
    await loadDashboard();
  });

  $('#logout-btn').addEventListener('click', async () => {
    await api('logout', {});
    state.username = null;
    showAuth(true);
    showToast('Signed out.');
  });

  // ---------- Navigation ----------
  const viewTitles = {
    overview: 'Overview & Analytics',
    visitors: 'Site Visitors',
    enquiries: 'Enquiries CRM',
    leadgen: 'Lead Generation & Campaigns',
    cms: 'Website Content Manager',
    gallery: 'Photo Gallery',
    settings: 'Security & Settings',
  };

  function switchView(view) {
    state.activeView = view;
    $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    $$('.view-section').forEach((s) => { s.hidden = s.id !== `view-${view}`; });
    $('#view-title').textContent = viewTitles[view] || 'Dashboard';
    closeSidebar();
  }

  $$('.nav-item').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));
  $('#goto-enquiries-btn').addEventListener('click', () => switchView('enquiries'));

  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#sidebar-backdrop').hidden = true;
  }
  $('#mobile-menu-btn').addEventListener('click', () => {
    const open = !$('#sidebar').classList.contains('open');
    $('#sidebar').classList.toggle('open', open);
    $('#sidebar-backdrop').hidden = !open;
  });
  $('#sidebar-backdrop').addEventListener('click', closeSidebar);
  $('#refresh-btn').addEventListener('click', async () => {
    await loadDashboard();
    showToast('Dashboard refreshed.');
  });

  // ---------- Load & Render Dashboard ----------
  async function loadDashboard() {
    const { ok, status, data } = await api('get_dashboard');
    if (!ok) {
      if (status === 401) showAuth(true);
      else showToast(data.message || 'Failed to load dashboard.');
      return;
    }
    state.analytics = data.analytics;
    state.visits = data.visits;
    state.enquiries = data.enquiries || [];
    state.content = data.site_content || null;

    renderOverview();
    renderVisits();
    populateCourseFilter();
    renderCrmTable();
    renderLeadGen();
    renderCms();
    if (!state.galleryChanged) resetGallery();
    enhanceAllSelects();
  }

  function statusBadgeClass(st) {
    if (st === 'Demo Scheduled') return 'badge-Demo';
    return `badge-${st}`;
  }

  function renderOverview() {
    const a = state.analytics;
    if (!a) return;
    $('#kpi-total').textContent = a.total;
    $('#kpi-new').textContent = a.new_leads;
    $('#kpi-demo').textContent = a.demo_scheduled;
    $('#kpi-enrolled').textContent = a.enrolled;
    $('#kpi-conv').textContent = `${a.conversion_rate}% conversion rate`;

    const badge = $('#nav-new-badge');
    badge.textContent = a.new_leads;
    badge.hidden = a.new_leads <= 0;

    renderBarChart('#course-chart', Object.entries(a.by_course || {}).slice(0, 8));
    renderBarChart('#status-chart', Object.entries(a.by_status || {}));

    const recent = state.enquiries.slice(0, 6);
    const tbody = $('#recent-enquiries-body');
    if (!recent.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="muted">No enquiries recorded yet.</td></tr>';
      return;
    }
    tbody.innerHTML = recent.map((r) => `
      <tr>
        <td><span class="cell-title">${esc(r.student_name)}</span><span class="cell-sub">${esc(r.parent_name)}</span></td>
        <td>${esc(r.course)}</td>
        <td><a href="tel:${esc(r.phone)}">${esc(r.phone)}</a></td>
        <td><span class="badge ${statusBadgeClass(r.status)}">${esc(r.status)}</span></td>
        <td><span class="cell-sub">${esc(r.timestamp)}</span></td>
      </tr>
    `).join('');
  }

  function renderVisits() {
    const v = state.visits;
    if (!v) return;
    $('#kpi-visitors-today').textContent = v.today;
    $('#kpi-visitors-7').textContent = v.last_7;
    $('#kpi-visitors-30').textContent = v.last_30;
    $('#kpi-views-30').textContent = v.views_30;
    renderBarChart('#visitors-chart', v.views_30 ? v.daily.map((d) => [d.label, d.visitors]) : []);
    const pageName = (file) => (file === 'index.html' ? 'Homepage' : file.replace('.html', '').replace(/-/g, ' '));
    renderBarChart('#pages-chart', Object.entries(v.pages || {}).slice(0, 8).map(([file, views]) => [pageName(file), views]));
  }

  function renderBarChart(selector, entries) {
    const el = $(selector);
    if (!entries.length) {
      el.innerHTML = '<p class="muted">No data yet.</p>';
      return;
    }
    const max = Math.max(...entries.map(([, v]) => v), 1);
    el.innerHTML = entries.map(([label, val]) => `
      <div class="bar-row">
        <span class="bar-label" title="${esc(label)}">${esc(label)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val / max) * 100)}%"></div></div>
        <span class="bar-count">${val}</span>
      </div>
    `).join('');
  }

  // ---------- Enquiries CRM ----------
  function populateCourseFilter() {
    const select = $('#crm-course-filter');
    const current = select.value;
    const courses = [...new Set(state.enquiries.map((r) => r.course).filter(Boolean))].sort();
    select.innerHTML = '<option value="">All Courses</option>' + courses.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    if (courses.includes(current)) select.value = current;
  }

  function renderCrmTable() {
    const q = $('#crm-search').value.trim().toLowerCase();
    const statusFilter = $('#crm-status-filter').value;
    const courseFilter = $('#crm-course-filter').value;

    const filtered = state.enquiries.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (courseFilter && r.course !== courseFilter) return false;
      if (q) {
        const hay = `${r.student_name} ${r.parent_name} ${r.phone} ${r.email} ${r.course} ${r.enquiry_id} ${r.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $('#crm-table-body');
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="muted">No matching enquiries found.</td></tr>';
      return;
    }

    const statuses = ['New', 'Contacted', 'Demo Scheduled', 'Enrolled', 'Closed'];
    tbody.innerHTML = filtered.map((r) => {
      const waNum = dialNumber(r.phone);
      const waText = encodeURIComponent(`Hello ${r.student_name}, this is Pranamya Tutorials, Rajajinagar regarding your enquiry for ${r.course}.`);
      return `
        <tr>
          <td>
            <span class="cell-title">${esc(r.student_name)}</span>
            <span class="cell-sub">Parent: ${esc(r.parent_name)}</span>
            <span class="cell-sub">${esc(r.enquiry_id)} · ${esc(r.timestamp)}</span>
          </td>
          <td>
            <span class="cell-title">${esc(r.course)}</span>
            <span class="cell-sub">Source: ${esc(r.source)}</span>
          </td>
          <td>
            <span class="cell-title">${esc(r.phone)}</span>
            <span class="cell-sub">${esc(r.email)}</span>
          </td>
          <td>
            <select class="status-select" data-status-id="${esc(r.enquiry_id)}" aria-label="Status for ${esc(r.student_name)}">
              ${statuses.map((s) => `<option value="${s}"${r.status === s ? ' selected' : ''}>${s}</option>`).join('')}
            </select>
          </td>
          <td>
            <span class="cell-sub">${esc(r.notes || r.message || '—')}</span>
          </td>
          <td>
            <div class="action-group">
              ${waNum ? `<a class="action-pill wa" href="https://wa.me/${esc(waNum)}?text=${waText}" target="_blank" rel="noreferrer">WhatsApp</a>` : ''}
              ${waNum ? `<a class="action-pill call" href="tel:+${esc(waNum)}">Call</a>` : ''}
              <button type="button" class="action-pill" data-notes-id="${esc(r.enquiry_id)}">Notes</button>
              <button type="button" class="action-pill del" data-delete-id="${esc(r.enquiry_id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  $('#crm-search').addEventListener('input', () => { renderCrmTable(); enhanceAllSelects('#crm-table-body'); });
  $('#crm-status-filter').addEventListener('change', () => { renderCrmTable(); enhanceAllSelects('#crm-table-body'); });
  $('#crm-course-filter').addEventListener('change', () => { renderCrmTable(); enhanceAllSelects('#crm-table-body'); });

  $('#crm-table-body').addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-status-id]');
    if (!sel) return;
    const { ok, data } = await api('update_enquiry', { enquiry_id: sel.dataset.statusId, status: sel.value });
    if (!ok) {
      showToast(data.message || 'Failed to update status.');
      return;
    }
    showToast(`Status updated to ${sel.value}.`);
    await loadDashboard();
  });

  $('#crm-table-body').addEventListener('click', async (e) => {
    const notesBtn = e.target.closest('[data-notes-id]');
    if (notesBtn) {
      const row = state.enquiries.find((r) => r.enquiry_id === notesBtn.dataset.notesId);
      if (!row) return;
      $('#notes-enquiry-id').value = row.enquiry_id;
      $('#notes-modal-title').textContent = `Notes — ${row.student_name}`;
      $('#notes-enquiry-msg').textContent = row.message ? `Student message: ${row.message}` : '';
      $('#notes-textarea').value = row.notes || '';
      $('#notes-modal').showModal();
      return;
    }
    const delBtn = e.target.closest('[data-delete-id]');
    if (delBtn) {
      if (!window.confirm('Delete this enquiry permanently?')) return;
      const { ok, data } = await api('delete_enquiry', { enquiry_id: delBtn.dataset.deleteId });
      if (!ok) {
        showToast(data.message || 'Delete failed.');
        return;
      }
      showToast('Enquiry deleted.');
      await loadDashboard();
    }
  });

  // Modals
  $$('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.closeModal);
      if (dlg && dlg.open) dlg.close();
    });
  });

  $('#add-enquiry-btn').addEventListener('click', () => {
    $('#add-enquiry-form').reset();
    enhanceAllSelects('#add-enquiry-modal');
    $('#add-enquiry-modal').showModal();
  });

  $('#add-enquiry-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    const { ok, data } = await api('add_enquiry', payload);
    if (!ok) {
      showToast(data.message || 'Could not add enquiry.');
      return;
    }
    $('#add-enquiry-modal').close();
    showToast('Enquiry added.');
    await loadDashboard();
  });

  $('#notes-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { ok, data } = await api('update_enquiry', {
      enquiry_id: $('#notes-enquiry-id').value,
      notes: $('#notes-textarea').value,
    });
    if (!ok) {
      showToast(data.message || 'Failed to save notes.');
      return;
    }
    $('#notes-modal').close();
    showToast('Notes saved.');
    await loadDashboard();
  });

  // ---------- Lead Generation ----------
  function buildUtmUrl() {
    const base = $('#utm-page').value;
    const src = $('#utm-source').value;
    const camp = $('#utm-campaign').value.trim().replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase() || 'admissions';
    const url = `${base}?utm_source=${encodeURIComponent(src)}&utm_campaign=${encodeURIComponent(camp)}`;
    $('#utm-output').value = url;
  }

  function renderLeadGen() {
    if (state.analytics) {
      renderBarChart('#source-chart', Object.entries(state.analytics.by_source || {}));
    }
    buildUtmUrl();

    const lg = state.content?.lead_gen || {};
    $('#lg-cb-enabled').checked = lg.callback_enabled !== false;
    $('#lg-cb-btn').value = lg.callback_button || 'Free Callback';
    $('#lg-cb-title').value = lg.callback_title || 'Get a Free Callback & Demo Slot';
    $('#lg-cb-sub').value = lg.callback_subtitle || '';

    const templates = Array.isArray(lg.templates) && lg.templates.length ? lg.templates : [
      { name: 'Demo Invite', text: 'Hello {student}, thank you for contacting Pranamya Tutorials, Rajajinagar! We would love to invite you for a free demo class for {course}.' },
    ];
    const sel = $('#lg-template-select');
    const prevIdx = sel.value || '0';
    sel.innerHTML = templates.map((t, i) => `<option value="${i}">${esc(t.name)}</option>`).join('');
    sel.value = Number(prevIdx) < templates.length ? prevIdx : '0';
    renderFollowupQueue();
  }

  function renderFollowupQueue() {
    const templates = state.content?.lead_gen?.templates || [];
    const idx = Number($('#lg-template-select').value || 0);
    const tpl = templates[idx]?.text || 'Hello {student}, following up from Pranamya Tutorials regarding {course}.';
    const activeLeads = state.enquiries.filter((r) => r.status === 'New' || r.status === 'Contacted');
    const tbody = $('#followup-queue-body');
    if (!activeLeads.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="muted">All leads have been followed up or enrolled!</td></tr>';
      return;
    }
    tbody.innerHTML = activeLeads.map((r) => {
      const waNum = dialNumber(r.phone);
      const msg = tpl.replace(/\{student\}/g, r.student_name || 'there').replace(/\{course\}/g, r.course || 'your class');
      return `
        <tr>
          <td><span class="cell-title">${esc(r.student_name)}</span><span class="cell-sub">${esc(r.phone)}</span></td>
          <td>${esc(r.course)}</td>
          <td><span class="cell-sub">${esc(r.source)}</span></td>
          <td><span class="badge ${statusBadgeClass(r.status)}">${esc(r.status)}</span></td>
          <td>
            <div class="action-group">
              ${waNum ? `<a class="action-pill wa" href="https://wa.me/${esc(waNum)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noreferrer">Send WhatsApp ↗</a>` : ''}
              ${waNum ? `<a class="action-pill call" href="tel:+${esc(waNum)}">Call</a>` : '<span class="cell-sub">No valid phone number</span>'}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  $('#utm-page').addEventListener('change', buildUtmUrl);
  $('#utm-source').addEventListener('change', buildUtmUrl);
  $('#utm-campaign').addEventListener('input', buildUtmUrl);
  $('#lg-template-select').addEventListener('change', renderFollowupQueue);

  $('#copy-utm-btn').addEventListener('click', async () => {
    const val = $('#utm-output').value;
    try {
      await navigator.clipboard.writeText(val);
      showToast('Tracking URL copied to clipboard!');
    } catch {
      $('#utm-output').select();
      document.execCommand('copy');
      showToast('Tracking URL copied!');
    }
  });

  $('#save-leadgen-btn').addEventListener('click', async () => {
    state.content.lead_gen = {
      ...(state.content.lead_gen || {}),
      callback_enabled: $('#lg-cb-enabled').checked,
      callback_button: $('#lg-cb-btn').value.trim() || 'Free Callback',
      callback_title: $('#lg-cb-title').value.trim() || 'Get a Free Callback & Demo Slot',
      callback_subtitle: $('#lg-cb-sub').value.trim(),
    };
    const { ok, data } = await api('save_content', { site_content: { lead_gen: state.content.lead_gen } });
    if (!ok) {
      showToast(data.message || 'Could not save lead widget settings.');
      return;
    }
    state.content = data.site_content;
    showToast('Lead generation widget settings saved!');
  });

  // ---------- Photos ----------
  // Shrinks a chosen photo to a web-sized JPEG, which also removes its location data.
  async function preparePhoto(file) {
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (err) {
      throw new Error(`"${file.name}" can't be opened. Please use a JPG, PNG or WebP photo.`);
    }
    for (const [maxSide, quality] of [[1600, 0.85], [1600, 0.7], [1200, 0.65]]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', quality); });
      // Many hosts refuse files over 2 MB.
      if (blob && blob.size < 1.8 * 1024 * 1024) return { blob, preview: URL.createObjectURL(blob) };
    }
    throw new Error(`"${file.name}" is too large. Please choose a smaller photo.`);
  }

  async function uploadPhoto(blob) {
    const form = new FormData();
    form.append('photo', blob, 'photo.jpg');
    const res = await fetch('api.php?action=upload_photo', {
      method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': state.csrf }, body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) throw new Error(data.message || 'The photo did not upload. Please try again.');
    return { image: data.image, width: data.width, height: data.height };
  }

  // Runs one task at a time, so a double click cannot upload the same photos twice
  // and nothing is saved while chosen photos are still being prepared.
  async function withBusyButton(button, task, busyLabel = 'Saving…') {
    if (button.disabled) return;
    const label = button.textContent;
    button.disabled = true;
    button.textContent = busyLabel;
    try {
      await task();
    } catch (err) {
      showToast(err.message || 'Could not save. Please try again.');
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  }

  // ---------- Photo Gallery ----------
  function resetGallery() {
    state.gallery.forEach((p) => { if (p.preview) URL.revokeObjectURL(p.preview); });
    state.gallery = (state.content?.gallery || []).map((p) => ({ ...p }));
    state.galleryChanged = false;
    renderGallery();
  }

  function renderGallery() {
    const last = state.gallery.length - 1;
    $('#gallery-list').innerHTML = state.gallery.map((p, i) => `
      <div class="panel" data-photo-idx="${i}">
        <img src="${esc(p.preview || `../${p.image}`)}" alt="" loading="lazy" />
        ${p.preview ? '<span class="photo-new">New: not saved yet</span>' : ''}
        <div><label for="photo-title-${i}">Title</label><input id="photo-title-${i}" data-pf="title" maxlength="80" value="${esc(p.title)}" placeholder="e.g. Annual Day" /></div>
        <div><label for="photo-caption-${i}">Caption</label><textarea id="photo-caption-${i}" data-pf="caption" rows="2" maxlength="300">${esc(p.caption)}</textarea></div>
        <div><label for="photo-alt-${i}">What the photo shows (helps Google)</label><input id="photo-alt-${i}" data-pf="alt" maxlength="200" value="${esc(p.alt)}" placeholder="e.g. Students solving maths problems" /></div>
        <div class="photo-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-photo-move="-1" ${i === 0 ? 'disabled' : ''}>Move Earlier</button>
          <button type="button" class="btn btn-ghost btn-sm" data-photo-move="1" ${i === last ? 'disabled' : ''}>Move Later</button>
          <button type="button" class="btn btn-danger btn-sm" data-photo-remove>Remove</button>
        </div>
      </div>
    `).join('');
  }

  $('#gallery-input').addEventListener('change', (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (files.length) withBusyButton($('#save-gallery-btn'), () => addGalleryPhotos(files), 'Preparing photos…');
  });

  async function addGalleryPhotos(files) {
    const added = [];
    let problem = '';
    for (const file of files) {
      try {
        added.push({ ...(await preparePhoto(file)), title: '', caption: '', alt: '', group: false });
      } catch (err) {
        problem = err.message;
      }
    }
    if (added.length) {
      state.gallery.unshift(...added);
      state.galleryChanged = true;
      renderGallery();
    }
    showToast(problem || `${added.length} photo${added.length === 1 ? '' : 's'} added. Click Save Gallery to publish.`);
  }

  $('#gallery-list').addEventListener('input', (e) => {
    const field = e.target.dataset.pf;
    if (!field) return;
    state.gallery[Number(e.target.closest('[data-photo-idx]').dataset.photoIdx)][field] = e.target.value;
    state.galleryChanged = true;
  });

  $('#gallery-list').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const i = Number(button.closest('[data-photo-idx]').dataset.photoIdx);
    const [photo] = state.gallery.splice(i, 1);
    if (button.dataset.photoMove) {
      state.gallery.splice(i + Number(button.dataset.photoMove), 0, photo);
    } else {
      if (photo.preview) URL.revokeObjectURL(photo.preview);
      showToast('Photo removed. Click Save Gallery to finish.');
    }
    state.galleryChanged = true;
    renderGallery();
  });

  $('#save-gallery-btn').addEventListener('click', (e) => withBusyButton(e.currentTarget, async () => {
    if (!state.gallery.length) throw new Error('Keep at least one photo in the gallery.');
    for (const photo of state.gallery) {
      // A photo keeps its uploaded path, so trying again after an error does not upload it twice.
      if (photo.blob && !photo.image) Object.assign(photo, await uploadPhoto(photo.blob));
    }
    const gallery = state.gallery.map(({ blob, preview, ...photo }) => photo);
    const { ok, data } = await api('save_content', { site_content: { gallery } });
    if (!ok) throw new Error(data.message || 'Could not save the gallery.');
    state.content.gallery = data.site_content.gallery;
    resetGallery();
    showToast('Gallery saved and live!');
  }));

  window.addEventListener('beforeunload', (e) => {
    if (state.galleryChanged || state.heroPhoto) e.preventDefault();
  });

  // ---------- Homepage Hero ----------
  const originalHeroPhoto = 'assets/images/hero-students.webp';
  const heroFields = [
    ['headline_1', 'Headline, Line 1 (keep it short)', 40], ['headline_2', 'Headline, Line 2 (orange)', 40],
    ['eyebrow', 'Small Line Above the Headline', 80], ['image_alt', 'What the Photo Shows (helps Google)', 200],
    ['intro', 'Introduction', 300], ['detail', 'Details (classes, boards, area)', 300],
    ['button_primary', 'Orange Button', 40], ['button_secondary', 'Second Button', 40],
    ['proof_1_title', 'Highlight 1, Bold', 60], ['proof_1_text', 'Highlight 1, Text', 60],
    ['proof_2_title', 'Highlight 2, Bold', 60], ['proof_2_text', 'Highlight 2, Text', 60],
    ['note_1_text', 'Photo Note 1, Text', 40], ['note_1_bold', 'Photo Note 1, Bold', 40],
    ['note_2_text', 'Photo Note 2, Text', 40], ['note_2_bold', 'Photo Note 2, Bold', 40],
  ];

  function setHeroPhoto(photo) {
    if (state.heroPhoto) URL.revokeObjectURL(state.heroPhoto.preview);
    state.heroPhoto = photo;
    $('#hero-photo-preview').src = photo ? photo.preview : `../${state.content.hero.image}`;
  }

  function renderCmsHero() {
    const hero = state.content.hero;
    $('#hero-fields').innerHTML = heroFields.map(([key, label, max]) => {
      const attrs = `id="hero-${key}" data-hf="${key}" maxlength="${max}"`;
      return `<div><label for="hero-${key}">${label}</label>${max === 300
        ? `<textarea ${attrs} rows="3">${esc(hero[key])}</textarea>`
        : `<input ${attrs} value="${esc(hero[key])}" />`}</div>`;
    }).join('');
    setHeroPhoto(null);
  }

  $('#hero-photo-input').addEventListener('change', (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    withBusyButton($('#save-cms-btn'), async () => {
      setHeroPhoto(await preparePhoto(file));
      showToast('Photo ready. Click Save Website Changes to publish.');
    }, 'Preparing photo…');
  });

  $('#hero-photo-reset').addEventListener('click', () => {
    state.content.hero.image = originalHeroPhoto;
    setHeroPhoto(null);
  });

  // ---------- Website CMS ----------
  $$('.cms-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.activeCmsTab = tab.dataset.cmsTab;
      $$('.cms-tab').forEach((t) => t.classList.toggle('active', t === tab));
      $$('.cms-pane').forEach((p) => { p.hidden = p.id !== `cms-tab-${state.activeCmsTab}`; });
    });
  });

  function renderCms() {
    const c = state.content;
    if (!c) return;

    // General & Contact
    $('#cms-ann-enabled').checked = c.announcement?.enabled !== false;
    $('#cms-ann-text').value = c.announcement?.text || '';
    $('#cms-ann-cta').value = c.announcement?.cta_label || '';
    $('#cms-phone1').value = c.contact?.phone_primary || '';
    $('#cms-phone2').value = c.contact?.phone_secondary || '';
    $('#cms-phone3').value = c.contact?.phone_tertiary || '';
    $('#cms-whatsapp').value = c.contact?.whatsapp_number || '';
    $('#cms-email').value = c.contact?.email || '';
    $('#cms-address').value = c.contact?.address || '';

    renderCmsHero();
    renderCmsCourses();
    renderCmsFaculty();
    renderCmsFaqs();
    renderAddedCourseOptions();
  }

  // The five built-in classes are always listed; courses added here have their own keys and can be removed.
  const builtInCourses = ['8', '9', '10', '11', '12'];
  const addedCourseKeys = () => Object.keys(state.content?.courses || {}).filter((k) => !builtInCourses.includes(k));

  function renderCmsCourses() {
    const c = state.content;
    const labels = { '8': 'Class 8', '9': 'Class 9', '10': 'Class 10 / SSLC', '11': '1st PUC', '12': '2nd PUC' };
    $('#cms-courses-list').innerHTML = [...builtInCourses, ...addedCourseKeys()].map((k) => {
      const added = !builtInCourses.includes(k);
      const item = c.courses?.[k] || { tag: '', title: '', description: '', points: [] };
      return `
        <div class="panel" data-course-key="${esc(k)}">
          <div class="item-card-head">
            <strong>${esc(added ? item.name || 'New course' : labels[k])}</strong>
            ${added ? `<button type="button" class="btn btn-danger btn-sm" data-remove-course="${esc(k)}">Remove</button>` : ''}
          </div>
          <div class="form-grid two-col">
            ${added ? `
            <div><label>Course Name *</label><input data-cf="name" value="${esc(item.name)}" placeholder="e.g. Class 7" /></div>
            <div><label>Short Line (under the name)</label><input data-cf="subtitle" value="${esc(item.subtitle)}" placeholder="e.g. Build the basics" /></div>` : ''}
            <div><label>Tag Line</label><input data-cf="tag" value="${esc(item.tag)}" /></div>
            <div><label>Headline</label><input data-cf="title" value="${esc(item.title)}" /></div>
          </div>
          <div style="margin-top:10px;"><label>Description</label><textarea data-cf="description" rows="2">${esc(item.description)}</textarea></div>
          <div style="margin-top:10px;"><label>Highlights (comma separated)</label><input data-cf="points" value="${esc((item.points || []).join(', '))}" /></div>
        </div>
      `;
    }).join('');
  }

  // Offer added courses in the "Add New Enquiry" form too.
  function renderAddedCourseOptions() {
    const select = $('#add-course');
    select.querySelectorAll('[data-added]').forEach((o) => o.remove());
    addedCourseKeys().forEach((k) => {
      const name = state.content.courses[k].name;
      if (!name) return;
      const option = new Option(name, name);
      option.dataset.added = '';
      select.add(option);
    });
  }

  function renderCmsFaculty() {
    const list = state.content.faculty || [];
    $('#cms-faculty-list').innerHTML = list.map((f, idx) => `
      <div class="panel" data-faculty-idx="${idx}">
        <div class="item-card-head">
          <strong>${esc(f.name || `Faculty #${idx + 1}`)}</strong>
          <button type="button" class="btn btn-danger btn-sm" data-remove-faculty="${idx}">Remove</button>
        </div>
        <div class="form-grid two-col">
          <div><label>Name</label><input data-ff="name" value="${esc(f.name)}" /></div>
          <div><label>Designation</label><input data-ff="designation" value="${esc(f.designation)}" /></div>
          <div><label>Qualification</label><input data-ff="qualification" value="${esc(f.qualification)}" /></div>
          <div><label>Experience</label><input data-ff="experience" value="${esc(f.experience)}" /></div>
          <div><label>Subjects</label><input data-ff="subjects" value="${esc(f.subjects)}" /></div>
          <div><label>Image Path</label><input data-ff="image" value="${esc(f.image)}" /></div>
        </div>
        <div style="margin-top:10px;"><label>Bio</label><textarea data-ff="bio" rows="2">${esc(f.bio)}</textarea></div>
      </div>
    `).join('');
  }

  function renderCmsFaqs() {
    const list = state.content.faqs || [];
    $('#cms-faqs-list').innerHTML = list.map((f, idx) => `
      <div class="panel" data-faq-idx="${idx}">
        <div class="item-card-head">
          <strong>FAQ #${idx + 1}</strong>
          <button type="button" class="btn btn-danger btn-sm" data-remove-faq="${idx}">Remove</button>
        </div>
        <div><label>Question</label><input data-qf="q" value="${esc(f.q)}" /></div>
        <div style="margin-top:10px;"><label>Answer</label><textarea data-qf="a" rows="2">${esc(f.a)}</textarea></div>
      </div>
    `).join('');
  }

  // Blank faculty and FAQ rows are kept while editing (so positions stay correct) and dropped on save.
  function collectCmsFromDom({ dropBlank = false } = {}) {
    const c = state.content;
    c.announcement = {
      enabled: $('#cms-ann-enabled').checked,
      text: $('#cms-ann-text').value.trim(),
      cta_label: $('#cms-ann-cta').value.trim() || 'Book a free demo',
      cta_href: 'contact.html',
    };
    c.contact = {
      phone_primary: $('#cms-phone1').value.trim(),
      phone_secondary: $('#cms-phone2').value.trim(),
      phone_tertiary: $('#cms-phone3').value.trim(),
      whatsapp_number: $('#cms-whatsapp').value.replace(/\D/g, ''),
      email: $('#cms-email').value.trim(),
      address: $('#cms-address').value.trim(),
    };
    $$('[data-hf]').forEach((input) => { c.hero[input.dataset.hf] = input.value.trim(); });
    $$('[data-course-key]').forEach((card) => {
      const k = card.dataset.courseKey;
      const added = card.querySelector('[data-cf="name"]');
      c.courses[k] = {
        ...(added ? { name: added.value.trim(), subtitle: card.querySelector('[data-cf="subtitle"]').value.trim() } : {}),
        tag: card.querySelector('[data-cf="tag"]').value.trim(),
        title: card.querySelector('[data-cf="title"]').value.trim(),
        description: card.querySelector('[data-cf="description"]').value.trim(),
        points: card.querySelector('[data-cf="points"]').value.split(',').map((s) => s.trim()).filter(Boolean),
      };
    });
    c.faculty = $$('[data-faculty-idx]').map((card, i) => {
      const prev = c.faculty[i] || {};
      const name = card.querySelector('[data-ff="name"]').value.trim();
      return {
        name,
        designation: card.querySelector('[data-ff="designation"]').value.trim(),
        qualification: card.querySelector('[data-ff="qualification"]').value.trim(),
        experience: card.querySelector('[data-ff="experience"]').value.trim(),
        subjects: card.querySelector('[data-ff="subjects"]').value.trim(),
        image: card.querySelector('[data-ff="image"]').value.trim() || 'assets/logo.png',
        width: prev.width || 800,
        height: prev.height || 900,
        alt: `${name}, faculty at Pranamya Tutorials`,
        bio: card.querySelector('[data-ff="bio"]').value.trim(),
      };
    }).filter((f) => !dropBlank || f.name);

    c.faqs = $$('[data-faq-idx]').map((card) => ({
      q: card.querySelector('[data-qf="q"]').value.trim(),
      a: card.querySelector('[data-qf="a"]').value.trim(),
    })).filter((f) => !dropBlank || (f.q && f.a));
    return c;
  }

  $('#add-course-btn').addEventListener('click', () => {
    collectCmsFromDom();
    const key = `c${Date.now()}`;
    state.content.courses[key] = { name: '', subtitle: '', tag: '', title: '', description: '', points: [] };
    renderCmsCourses();
    const card = $(`[data-course-key="${key}"]`);
    card.scrollIntoView({ block: 'center' });
    card.querySelector('[data-cf="name"]').focus({ preventScroll: true });
  });

  $('#cms-courses-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-course]');
    if (!btn) return;
    collectCmsFromDom();
    delete state.content.courses[btn.dataset.removeCourse];
    renderCmsCourses();
  });

  $('#add-faculty-btn').addEventListener('click', () => {
    collectCmsFromDom();
    state.content.faculty.push({ name: '', designation: 'Professor', qualification: '', experience: '', subjects: '', image: 'assets/logo.png', bio: '' });
    renderCmsFaculty();
  });

  $('#cms-faculty-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-faculty]');
    if (!btn) return;
    collectCmsFromDom();
    state.content.faculty.splice(Number(btn.dataset.removeFaculty), 1);
    renderCmsFaculty();
  });

  $('#add-faq-btn').addEventListener('click', () => {
    collectCmsFromDom();
    state.content.faqs.push({ q: '', a: '' });
    renderCmsFaqs();
  });

  $('#cms-faqs-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-faq]');
    if (!btn) return;
    collectCmsFromDom();
    state.content.faqs.splice(Number(btn.dataset.removeFaq), 1);
    renderCmsFaqs();
  });

  $('#save-cms-btn').addEventListener('click', (e) => withBusyButton(e.currentTarget, async () => {
    const unnamed = $$('#cms-courses-list [data-cf="name"]').find((input) => !input.value.trim());
    if (unnamed) {
      $('[data-cms-tab="courses"]').click();
      unnamed.focus();
      showToast('Enter a name for the new course, or remove it.');
      return;
    }
    if (state.heroPhoto) {
      state.content.hero.image = (await uploadPhoto(state.heroPhoto.blob)).image;
      setHeroPhoto(null);
    }
    // The gallery has its own Save button.
    const { gallery, ...updated } = collectCmsFromDom({ dropBlank: true });
    const { ok, data } = await api('save_content', { site_content: updated });
    if (!ok) throw new Error(data.message || 'Could not save website changes.');
    state.content = data.site_content;
    renderCms();
    showToast('Website content saved and live!');
  }));

  // ---------- Change Password ----------
  $('#password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const current_password = $('#pw-current').value;
    const new_password = $('#pw-new').value;
    const confirm = $('#pw-confirm').value;
    if (new_password !== confirm) {
      showToast('New passwords do not match.');
      return;
    }
    const { ok, data } = await api('change_password', { current_password, new_password });
    if (!ok) {
      showToast(data.message || 'Password update failed.');
      return;
    }
    e.target.reset();
    showToast('Admin password updated.');
  });

  // ---------- Custom Sleek Dropdown Enhancement ----------
  function closeAllSelects(except = null) {
    $$('.pt-select.open').forEach((wrap) => {
      if (wrap !== except) {
        wrap.classList.remove('open', 'open-up');
        const btn = wrap.querySelector('.pt-select-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function buildCustomSelect(select) {
    if (!select) return;
    let wrap = select.parentElement && select.parentElement.classList.contains('pt-select')
      ? select.parentElement
      : null;

    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'pt-select' + (select.classList.contains('status-select') ? ' pt-select-compact' : '');
      select.parentNode.insertBefore(wrap, select);
      wrap.appendChild(select);
      select.classList.add('pt-select-native');
      select.tabIndex = -1;
    }

    // Clear previous custom UI if rebuilding after dynamic option changes
    wrap.querySelectorAll('.pt-select-trigger, .pt-select-menu').forEach((el) => el.remove());

    const opts = [...select.options];
    const selectedOpt = select.options[select.selectedIndex] || opts[0];
    if (select.classList.contains('status-select')) {
      wrap.dataset.val = selectedOpt ? selectedOpt.value : '';
    }

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'pt-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = `
      <span class="pt-select-label">${esc(selectedOpt ? selectedOpt.textContent : 'Select…')}</span>
      <svg class="pt-select-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7.5L10 12.5L15 7.5"/></svg>
    `;

    const menu = document.createElement('div');
    menu.className = 'pt-select-menu';
    menu.setAttribute('role', 'listbox');

    opts.forEach((opt) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'pt-select-option' + (opt.value === select.value ? ' selected' : '');
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(opt.value === select.value));
      item.innerHTML = `<span>${esc(opt.textContent)}</span>${opt.value === select.value ? '<span class="pt-select-check">✓</span>' : ''}`;
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        select.value = opt.value;
        trigger.querySelector('.pt-select-label').textContent = opt.textContent;
        if (select.classList.contains('status-select')) wrap.dataset.val = opt.value;
        menu.querySelectorAll('.pt-select-option').forEach((o) => {
          o.classList.remove('selected');
          o.setAttribute('aria-selected', 'false');
          const chk = o.querySelector('.pt-select-check');
          if (chk) chk.remove();
        });
        item.classList.add('selected');
        item.setAttribute('aria-selected', 'true');
        item.insertAdjacentHTML('beforeend', '<span class="pt-select-check">✓</span>');
        closeAllSelects();
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
      menu.appendChild(item);
    });

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains('open');
      closeAllSelects(wrap);
      if (willOpen) {
        const rect = trigger.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        wrap.classList.toggle('open-up', spaceBelow < 250 && rect.top > spaceBelow);
        wrap.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      } else {
        wrap.classList.remove('open', 'open-up');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });

    wrap.appendChild(trigger);
    wrap.appendChild(menu);
  }

  function enhanceAllSelects(rootSelector = null) {
    const root = rootSelector ? $(rootSelector) : document;
    if (!root) return;
    root.querySelectorAll('select').forEach(buildCustomSelect);
  }

  document.addEventListener('click', () => closeAllSelects());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllSelects();
  });

  boot();
})();
