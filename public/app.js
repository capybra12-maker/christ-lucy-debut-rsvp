(function () {
  const LOCAL_STORAGE_KEY = 'christ_lucy_debut_rsvp_v5';
  const DEFAULT_PASSCODE_HASH = '7853b69103b4d93883778ca1e0deb656710e3e075e74d2950698e9a1e9775fe6';

  const state = {
    event: (window.DEBUT_DATA && window.DEBUT_DATA.EVENT_INFO) || {},
    guests: [],
    summary: null,
    selectedGuest: null,
    backendMode: 'local', // 'server' | 'supabase' | 'local'
    hostPasscode: ''
  };

  // DOM References
  const capacitySummaryText = document.getElementById('capacity-summary-text');
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  const searchStage = document.getElementById('search-stage');
  const searchInput = document.getElementById('guest-search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const searchResults = document.getElementById('search-results');

  const rsvpFormCard = document.getElementById('rsvp-form-card');
  const selectedGroupBadge = document.getElementById('selected-group-badge');
  const selectedGuestName = document.getElementById('selected-guest-name');
  const selectedGuestMeta = document.getElementById('selected-guest-meta');
  const limitNum = document.getElementById('limit-num');
  const limitLabel = document.getElementById('limit-label');
  const seatPolicyText = document.getElementById('seat-policy-text');

  const rsvpForm = document.getElementById('rsvp-form');
  const attendingDetails = document.getElementById('attending-details');
  const limitInline = document.getElementById('limit-inline');
  const seatPillsContainer = document.getElementById('seat-pills-container');
  const attendingSeatsValue = document.getElementById('attending-seats-value');
  const seatCapNote = document.getElementById('seat-cap-note');
  const companionsGroup = document.getElementById('companions-group');
  const companionsInputs = document.getElementById('companions-inputs');
  const rsvpRemarks = document.getElementById('rsvp-remarks');
  const rsvpFormError = document.getElementById('rsvp-form-error');
  const changeGuestBtn = document.getElementById('change-guest-btn');
  const submitRsvpBtn = document.getElementById('submit-rsvp-btn');

  const keepsakeCard = document.getElementById('keepsake-card');
  const keepsakeKicker = document.getElementById('keepsake-kicker');
  const keepsakeGuest = document.getElementById('keepsake-guest');
  const keepsakeMessage = document.getElementById('keepsake-message');
  const keepsakeStatus = document.getElementById('keepsake-status');
  const keepsakeSeats = document.getElementById('keepsake-seats');
  const keepsakeCompanions = document.getElementById('keepsake-companions');
  const keepsakeCompanionsList = document.getElementById('keepsake-companions-list');
  const keepsakeIcsBtn = document.getElementById('keepsake-ics-btn');
  const keepsakeEditBtn = document.getElementById('keepsake-edit-btn');
  const keepsakeAnotherBtn = document.getElementById('keepsake-another-btn');
  const downloadIcsHeroBtn = document.getElementById('download-ics-hero-btn');

  // Host Modal Refs
  const hostModal = document.getElementById('host-modal');
  const openHostBtn = document.getElementById('open-host-btn');
  const footerHostBtn = document.getElementById('footer-host-btn');
  const closeHostBtn = document.getElementById('close-host-btn');
  const hostAuthBox = document.getElementById('host-auth-box');
  const hostAuthForm = document.getElementById('host-auth-form');
  const hostPasscodeInput = document.getElementById('host-passcode-input');
  const hostAuthError = document.getElementById('host-auth-error');
  const hostDashboard = document.getElementById('host-dashboard');

  const statCapacity = document.getElementById('stat-capacity');
  const statConfirmed = document.getElementById('stat-confirmed');
  const statConfirmedParties = document.getElementById('stat-confirmed-parties');
  const statPending = document.getElementById('stat-pending');
  const statPendingParties = document.getElementById('stat-pending-parties');
  const statDeclined = document.getElementById('stat-declined');
  const statDeclinedParties = document.getElementById('stat-declined-parties');

  const hostFilterSearch = document.getElementById('host-filter-search');
  const hostFilterStatus = document.getElementById('host-filter-status');
  const refreshHostBtn = document.getElementById('refresh-host-btn');
  const toggleAddGuestBtn = document.getElementById('toggle-add-guest-btn');
  const addGuestForm = document.getElementById('add-guest-form');
  const newGuestName = document.getElementById('new-guest-name');
  const newGuestSeats = document.getElementById('new-guest-seats');
  const newGuestGroup = document.getElementById('new-guest-group');
  const newGuestTable = document.getElementById('new-guest-table');
  const exportCsvBtn = document.getElementById('export-csv-btn');
  const lockHostBtn = document.getElementById('lock-host-btn');
  const hostTableBody = document.getElementById('host-table-body');
  const hostSyncBanner = document.getElementById('host-sync-banner');
  const hostSyncText = document.getElementById('host-sync-text');

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(String(text || ''));
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function getSupabaseConfig() {
    const cfg = window.SUPABASE_CONFIG || {};
    const url = String(cfg.url || '').trim().replace(/\/+$/, '');
    const anonKey = String(cfg.anonKey || '').trim();
    return url && anonKey ? { url, anonKey } : null;
  }

  function supabaseHeaders(anonKey) {
    const headers = {
      'Content-Type': 'application/json',
      apikey: anonKey
    };
    if (anonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${anonKey}`;
    }
    return headers;
  }

  function mapSupabaseRow(row) {
    return {
      id: row.id,
      rowNo: row.row_no,
      guest: row.guest,
      reservedSeats: Number(row.reserved_seats) || 1,
      group: row.group_name || 'GUEST',
      hideCompanions: Boolean(row.hide_companions),
      invitationSent: Boolean(row.invitation_sent),
      rsvpStatus: row.rsvp_status || 'Pending',
      companions: Array.isArray(row.companions) ? row.companions : [],
      attendingSeats: Number(row.attending_seats) || 0,
      tableNo: row.table_no || '',
      remarks: row.remarks || '',
      updatedAt: row.updated_at || null
    };
  }

  async function supabaseRpc(fnName, args) {
    const cfg = getSupabaseConfig();
    if (!cfg) throw new Error('Supabase is not configured.');
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: supabaseHeaders(cfg.anonKey),
      body: JSON.stringify(args || {})
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!res.ok) {
      throw new Error((data && (data.message || data.error || data.hint)) || 'Supabase request failed.');
    }
    return data;
  }

  function updateSyncBanner() {
    if (!hostSyncText || !hostSyncBanner) return;
    if (state.backendMode === 'supabase') {
      hostSyncText.textContent = 'Live Cloud Sync Active (Supabase) — RSVPs from all guests appear here automatically.';
      hostSyncBanner.style.borderColor = 'rgba(112, 240, 189, 0.45)';
      hostSyncBanner.style.color = '#b8ffe3';
    } else if (state.backendMode === 'server') {
      hostSyncText.textContent = 'Connected to Local Server Database (data/rsvps.json).';
      hostSyncBanner.style.borderColor = 'rgba(112, 240, 189, 0.45)';
      hostSyncBanner.style.color = '#b8ffe3';
    } else {
      hostSyncText.textContent =
        'Browser-Only Preview Mode: Add your Supabase URL & anon key in public/supabase-config.js (after running setup/supabase-setup.sql) so guest RSVPs sync across all devices.';
      hostSyncBanner.style.borderColor = 'rgba(255, 215, 128, 0.45)';
      hostSyncBanner.style.color = '#ffe8b2';
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function computeSummaryLocal(guests) {
    let totalReserved = 0;
    let totalConfirmed = 0;
    let totalDeclined = 0;
    let totalPending = 0;
    let confirmedParties = 0;
    let declinedParties = 0;
    let pendingParties = 0;

    for (const g of guests) {
      const seats = Number(g.reservedSeats) || 1;
      totalReserved += seats;
      if (g.rsvpStatus === 'Confirmed') {
        const attending = Math.min(Math.max(Number(g.attendingSeats) || 0, 0), seats);
        totalConfirmed += attending;
        totalDeclined += Math.max(0, seats - attending);
        confirmedParties += 1;
      } else if (g.rsvpStatus === 'Declined') {
        totalDeclined += seats;
        declinedParties += 1;
      } else {
        totalPending += seats;
        pendingParties += 1;
      }
    }

    const totalCapacity = state.event.totalCapacity || 156;
    return {
      totalCapacity,
      totalReserved,
      totalConfirmed,
      totalDeclined,
      totalPending,
      remainingSeats: Math.max(0, totalCapacity - totalConfirmed),
      confirmedParties,
      declinedParties,
      pendingParties,
      totalParties: guests.length
    };
  }

  function saveLocalStore() {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state.guests));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadLocalStore() {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback to initial guests
    }
    return JSON.parse(JSON.stringify((window.DEBUT_DATA && window.DEBUT_DATA.INITIAL_GUESTS) || []));
  }

  async function fetchState() {
    let loaded = false;

    // 1. Try local Node server (/api/state)
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        state.event = data.event || state.event;
        state.guests = data.guests || [];
        state.summary = data.summary || computeSummaryLocal(state.guests);
        state.backendMode = 'server';
        loaded = true;
      }
    } catch {
      // Static hosting (GitHub Pages)
    }

    // 2. Try Supabase live database if configured
    if (!loaded) {
      const cfg = getSupabaseConfig();
      if (cfg) {
        try {
          const res = await fetch(`${cfg.url}/rest/v1/debut_guests?select=*&order=row_no.asc`, {
            headers: supabaseHeaders(cfg.anonKey),
            cache: 'no-store'
          });
          if (res.ok) {
            const rows = await res.json();
            if (Array.isArray(rows) && rows.length > 0) {
              state.guests = rows.map(mapSupabaseRow);
              state.summary = computeSummaryLocal(state.guests);
              state.backendMode = 'supabase';
              loaded = true;
            }
          }
        } catch (err) {
          console.warn('Supabase fetch failed, falling back to local storage:', err);
        }
      }
    }

    // 3. Local browser storage fallback
    if (!loaded) {
      state.backendMode = 'local';
      state.guests = loadLocalStore();
      state.summary = computeSummaryLocal(state.guests);
    }

    renderSummary();
    updateSyncBanner();
    renderSearchResults();
    if (!hostDashboard.hidden) {
      renderHostDashboard();
    }
  }

  function renderSummary() {
    if (!state.summary) return;
    const { totalConfirmed, totalCapacity, totalPending } = state.summary;
    capacitySummaryText.textContent = `${totalConfirmed} / ${totalCapacity} Seats Confirmed · ${totalPending} Awaiting RSVP`;
  }

  // Countdown Timer to 8-Jan-27 4:30 PM (+08:00)
  function updateCountdown() {
    const target = new Date('2027-01-08T16:30:00+08:00').getTime();
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    cdDays.textContent = String(days).padStart(2, '0');
    cdHours.textContent = String(hours).padStart(2, '0');
    cdMins.textContent = String(mins).padStart(2, '0');
    cdSecs.textContent = String(secs).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Calendar .ics download
  function downloadCalendarIcs() {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Christ Lucy Debut RSVP//EN',
      'BEGIN:VEVENT',
      'UID:christ-lucy-debut-20270108@thebellaplaza',
      'DTSTAMP:20261204T000000Z',
      'DTSTART;TZID=Asia/Manila:20270108T163000',
      'DTEND;TZID=Asia/Manila:20270108T220000',
      'SUMMARY:Eighteenth Debut of Christ Lucy Madayag De Guzman',
      'LOCATION:The Bella Plaza',
      'DESCRIPTION:Join us for the fairytale eighteenth debut celebration of Christ Lucy Madayag De Guzman at The Bella Plaza.',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Christ-Lucy-Debut-Jan-8-2027.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  downloadIcsHeroBtn.addEventListener('click', downloadCalendarIcs);
  keepsakeIcsBtn.addEventListener('click', downloadCalendarIcs);

  // Guest Search
  function matchScore(guest, query) {
    if (!query) return 0;
    const name = guest.guest.toLowerCase();
    const q = query.toLowerCase().trim();
    if (!q) return 0;
    if (name === q) return 100;
    if (name.startsWith(q)) return 80;
    const tokens = q.split(/\s+/).filter(Boolean);
    const allMatch = tokens.every((t) => name.includes(t));
    if (!allMatch) return -1;
    if (name.includes(q)) return 60;
    return 40;
  }

  function renderSearchResults() {
    const raw = searchInput.value.trim();
    clearSearchBtn.hidden = raw.length === 0;
    searchResults.innerHTML = '';

    if (!raw) {
      return;
    }

    const matches = state.guests
      .map((g) => ({ guest: g, score: matchScore(g, raw) }))
      .filter((item) => item.score >= 0)
      .sort((a, b) => b.score - a.score || a.guest.rowNo - b.guest.rowNo)
      .slice(0, 14);

    if (matches.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-search-state';
      li.innerHTML =
        'No matching invitation found for <strong>' +
        escapeHtml(raw) +
        '</strong>. Please try your surname or contact the host if you believe you are on the guest list.';
      searchResults.appendChild(li);
      return;
    }

    for (const { guest } of matches) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-btn';
      const maxSeats = Number(guest.reservedSeats) || 1;
      const seatWord = maxSeats === 1 ? '1 Seat Limit' : `${maxSeats} Seats Limit`;
      const groupLabel = guest.group === 'FAMILY' ? 'Immediate Family' : `Guest Row #${guest.rowNo}`;
      const statusText =
        guest.rsvpStatus === 'Confirmed'
          ? `Confirmed (${guest.attendingSeats}/${maxSeats})`
          : guest.rsvpStatus;

      btn.innerHTML = `
        <div>
          <span class="result-name">${escapeHtml(guest.guest)}</span>
          <span class="result-sub">${escapeHtml(groupLabel)}${guest.tableNo ? ` · Table ${escapeHtml(guest.tableNo)}` : ''}</span>
        </div>
        <div class="result-badges">
          <span class="seat-chip">${escapeHtml(seatWord)}</span>
          <span class="status-chip status-${escapeHtml(guest.rsvpStatus)}">${escapeHtml(statusText)}</span>
        </div>
      `;
      btn.addEventListener('click', () => selectGuest(guest));
      li.appendChild(btn);
      searchResults.appendChild(li);
    }
  }

  searchInput.addEventListener('input', renderSearchResults);
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    renderSearchResults();
    searchInput.focus();
  });

  function renderSeatSelector(maxSeats, activeSeats) {
    seatPillsContainer.innerHTML = '';
    const clamped = Math.min(Math.max(activeSeats || maxSeats, 1), maxSeats);
    attendingSeatsValue.value = String(clamped);

    for (let i = 1; i <= maxSeats; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `seat-option-btn${i === clamped ? ' active' : ''}`;
      btn.textContent = String(i);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', i === clamped ? 'true' : 'false');
      btn.addEventListener('click', () => {
        attendingSeatsValue.value = String(i);
        Array.from(seatPillsContainer.children).forEach((child, idx) => {
          const selected = idx + 1 === i;
          child.classList.toggle('active', selected);
          child.setAttribute('aria-checked', selected ? 'true' : 'false');
        });
        renderCompanionInputs(i, state.selectedGuest ? state.selectedGuest.companions : []);
      });
      seatPillsContainer.appendChild(btn);
    }

    if (maxSeats === 1) {
      seatCapNote.textContent = 'This invitation is strictly reserved for 1 guest only.';
    } else {
      seatCapNote.textContent = `You may confirm between 1 and ${maxSeats} seats (maximum limit: ${maxSeats}).`;
    }

    renderCompanionInputs(clamped, state.selectedGuest ? state.selectedGuest.companions : []);
  }

  function renderCompanionInputs(attendingCount, existingCompanions) {
    const needed = Math.max(0, Number(attendingCount) - 1);
    const currentValues = Array.from(companionsInputs.querySelectorAll('input')).map((el) => el.value);
    companionsInputs.innerHTML = '';

    if (needed === 0 || (state.selectedGuest && state.selectedGuest.hideCompanions)) {
      companionsGroup.hidden = true;
      return;
    }

    companionsGroup.hidden = false;
    for (let i = 0; i < needed; i++) {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'royal-input companion-name-input';
      input.maxLength = 80;
      input.placeholder = `Companion / +1 #${i + 1} Full Name`;
      input.value = currentValues[i] !== undefined ? currentValues[i] : (existingCompanions && existingCompanions[i]) || '';
      companionsInputs.appendChild(input);
    }
  }

  function syncAttendanceVisibility() {
    const checked = rsvpForm.querySelector('input[name="rsvpStatus"]:checked');
    attendingDetails.hidden = !checked || checked.value !== 'Confirmed';
  }

  rsvpForm.querySelectorAll('input[name="rsvpStatus"]').forEach((radio) => {
    radio.addEventListener('change', syncAttendanceVisibility);
  });

  function selectGuest(guest) {
    state.selectedGuest = guest;
    const maxSeats = Number(guest.reservedSeats) || 1;

    searchStage.hidden = true;
    keepsakeCard.hidden = true;
    rsvpFormCard.hidden = false;
    rsvpFormError.hidden = true;

    selectedGroupBadge.textContent = guest.group === 'FAMILY' ? 'IMMEDIATE FAMILY' : 'INVITED GUEST';
    selectedGuestName.textContent = guest.guest;
    selectedGuestMeta.textContent =
      (guest.group === 'FAMILY' ? `Family Seat #${guest.rowNo}` : `Guest List #${guest.rowNo}`) +
      (guest.tableNo ? ` · Assigned Table ${guest.tableNo}` : '');

    limitNum.textContent = String(maxSeats);
    limitLabel.textContent = maxSeats === 1 ? 'Max Seat' : 'Max Seats';
    limitInline.textContent = `(Max ${maxSeats})`;
    seatPolicyText.textContent =
      maxSeats === 1
        ? `Seat Limitation: "${guest.guest}" is reserved strictly for 1 seat.`
        : `Seat Limitation: "${guest.guest}" may reserve up to ${maxSeats} seats maximum.`;

    rsvpForm.reset();
    const defaultStatus = guest.rsvpStatus === 'Declined' ? 'Declined' : 'Confirmed';
    const radio = rsvpForm.querySelector(`input[name="rsvpStatus"][value="${defaultStatus}"]`);
    if (radio) radio.checked = true;

    const initialAttending = guest.rsvpStatus === 'Confirmed' ? guest.attendingSeats || maxSeats : maxSeats;
    renderSeatSelector(maxSeats, initialAttending);
    rsvpRemarks.value = guest.remarks || '';
    syncAttendanceVisibility();

    rsvpFormCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function resetToSearch() {
    state.selectedGuest = null;
    rsvpFormCard.hidden = true;
    keepsakeCard.hidden = true;
    searchStage.hidden = false;
    searchInput.focus();
  }

  changeGuestBtn.addEventListener('click', resetToSearch);
  keepsakeAnotherBtn.addEventListener('click', () => {
    searchInput.value = '';
    renderSearchResults();
    resetToSearch();
  });
  keepsakeEditBtn.addEventListener('click', () => {
    if (state.selectedGuest) {
      selectGuest(state.selectedGuest);
    }
  });

  function showKeepsake(guest) {
    state.selectedGuest = guest;
    const maxSeats = Number(guest.reservedSeats) || 1;
    searchStage.hidden = true;
    rsvpFormCard.hidden = true;
    keepsakeCard.hidden = false;

    keepsakeGuest.textContent = guest.guest;
    if (guest.rsvpStatus === 'Confirmed') {
      keepsakeKicker.textContent = 'ROYAL RESERVATION CONFIRMED';
      keepsakeStatus.textContent = 'Joyfully Attending';
      keepsakeSeats.textContent = `${guest.attendingSeats} / ${maxSeats} Seat${maxSeats > 1 ? 's' : ''}`;
      keepsakeMessage.textContent =
        'Your seats are officially reserved for Christ Lucy Madayag De Guzman’s Eighteenth Debut. We cannot wait to celebrate this magical evening with you!';

      const partyNames = [guest.guest, ...(guest.companions || [])].filter(Boolean);
      if (guest.companions && guest.companions.length > 0) {
        keepsakeCompanions.hidden = false;
        keepsakeCompanionsList.textContent = partyNames.join(' · ');
      } else {
        keepsakeCompanions.hidden = true;
      }
    } else {
      keepsakeKicker.textContent = 'RESPONSE RECORDED';
      keepsakeStatus.textContent = 'Regretfully Declined';
      keepsakeSeats.textContent = `0 / ${maxSeats} Released`;
      keepsakeMessage.textContent =
        'Thank you for letting us know promptly. You will be warmly missed at The Bella Plaza.';
      keepsakeCompanions.hidden = true;
    }
  }

  rsvpForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.selectedGuest) return;
    rsvpFormError.hidden = true;

    const checked = rsvpForm.querySelector('input[name="rsvpStatus"]:checked');
    if (!checked) {
      rsvpFormError.textContent = 'Please choose whether you are accepting or declining the invitation.';
      rsvpFormError.hidden = false;
      return;
    }

    const rsvpStatus = checked.value;
    const maxSeats = Number(state.selectedGuest.reservedSeats) || 1;
    const attendingSeats = rsvpStatus === 'Confirmed' ? Number(attendingSeatsValue.value) : 0;

    if (rsvpStatus === 'Confirmed' && (!Number.isInteger(attendingSeats) || attendingSeats < 1 || attendingSeats > maxSeats)) {
      rsvpFormError.textContent = `Seat limit exceeded: Maximum allowed seats for your invitation is ${maxSeats}.`;
      rsvpFormError.hidden = false;
      return;
    }

    const companions =
      rsvpStatus === 'Confirmed'
        ? Array.from(companionsInputs.querySelectorAll('input'))
            .slice(0, Math.max(0, attendingSeats - 1))
            .map((el) => el.value.trim())
            .filter(Boolean)
        : [];

    const remarks = rsvpRemarks.value.trim();

    submitRsvpBtn.disabled = true;
    submitRsvpBtn.textContent = 'Saving…';

    try {
      let updatedGuest;
      if (state.backendMode === 'server') {
        const res = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            guestId: state.selectedGuest.id,
            rsvpStatus,
            attendingSeats,
            companions,
            remarks
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not save RSVP.');
        updatedGuest = data.guest;
        state.summary = data.summary;
        const idx = state.guests.findIndex((g) => g.id === updatedGuest.id);
        if (idx !== -1) state.guests[idx] = updatedGuest;
      } else if (state.backendMode === 'supabase') {
        const row = await supabaseRpc('submit_debut_rsvp', {
          p_id: state.selectedGuest.id,
          p_status: rsvpStatus,
          p_attending_seats: attendingSeats,
          p_companions: companions,
          p_remarks: remarks
        });
        updatedGuest = mapSupabaseRow(row);
        const idx = state.guests.findIndex((g) => g.id === updatedGuest.id);
        if (idx !== -1) state.guests[idx] = updatedGuest;
        state.summary = computeSummaryLocal(state.guests);
      } else {
        const idx = state.guests.findIndex((g) => g.id === state.selectedGuest.id);
        updatedGuest = state.guests[idx];
        updatedGuest.rsvpStatus = rsvpStatus;
        updatedGuest.attendingSeats = attendingSeats;
        updatedGuest.companions = companions;
        updatedGuest.remarks = remarks;
        updatedGuest.updatedAt = new Date().toISOString();
        saveLocalStore();
        state.summary = computeSummaryLocal(state.guests);
      }

      renderSummary();
      renderSearchResults();
      showKeepsake(updatedGuest);
    } catch (err) {
      rsvpFormError.textContent = err.message || 'Unable to submit RSVP right now.';
      rsvpFormError.hidden = false;
    } finally {
      submitRsvpBtn.disabled = false;
      submitRsvpBtn.textContent = 'Confirm Seat Reservation';
    }
  });

  // ---------------- Host Portal ----------------
  function lockHostPortal() {
    state.hostPasscode = '';
    hostPasscodeInput.value = '';
    hostTableBody.innerHTML = '';
    hostDashboard.hidden = true;
    hostAuthBox.hidden = false;
    hostAuthError.hidden = true;
  }

  async function openHostModal() {
    lockHostPortal();
    hostModal.hidden = false;
    hostPasscodeInput.focus();
    await fetchState();
  }

  function closeHostModal() {
    lockHostPortal();
    hostModal.hidden = true;
  }

  openHostBtn.addEventListener('click', openHostModal);
  footerHostBtn.addEventListener('click', openHostModal);
  closeHostBtn.addEventListener('click', closeHostModal);
  if (lockHostBtn) {
    lockHostBtn.addEventListener('click', () => {
      lockHostPortal();
      hostPasscodeInput.focus();
    });
  }
  hostModal.addEventListener('click', (e) => {
    if (e.target === hostModal) closeHostModal();
  });

  hostAuthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hostAuthError.hidden = true;
    const passcode = hostPasscodeInput.value.trim();

    try {
      if (state.backendMode === 'server') {
        const res = await fetch('/api/admin/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode })
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Invalid password');
        }
      } else if (state.backendMode === 'supabase') {
        const ok = await supabaseRpc('verify_debut_host', { p_passcode: passcode });
        if (!ok) throw new Error('Invalid host password.');
      } else {
        const enteredHash = await sha256Hex(passcode);
        if (enteredHash !== DEFAULT_PASSCODE_HASH) {
          throw new Error('Invalid host password.');
        }
      }

      state.hostPasscode = passcode;
      hostAuthBox.hidden = true;
      hostDashboard.hidden = false;
      await fetchState();
      renderHostDashboard();
    } catch (err) {
      hostAuthError.textContent = err.message;
      hostAuthError.hidden = false;
    }
  });

  async function adminSaveGuest(payload) {
    if (state.backendMode === 'server') {
      const res = await fetch('/api/admin/guest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-host-passcode': state.hostPasscode
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      state.guests = data.guests;
      state.summary = data.summary;
    } else if (state.backendMode === 'supabase') {
      const row = await supabaseRpc('admin_upsert_debut_guest', {
        p_passcode: state.hostPasscode,
        p_id: payload.id || null,
        p_guest: payload.guest !== undefined ? payload.guest : null,
        p_reserved_seats: payload.reservedSeats !== undefined ? Number(payload.reservedSeats) : null,
        p_group_name: payload.group !== undefined ? payload.group : null,
        p_invitation_sent: payload.invitationSent !== undefined ? Boolean(payload.invitationSent) : null,
        p_rsvp_status: payload.rsvpStatus !== undefined ? payload.rsvpStatus : null,
        p_attending_seats: payload.attendingSeats !== undefined ? Number(payload.attendingSeats) : null,
        p_table_no: payload.tableNo !== undefined ? payload.tableNo : null,
        p_remarks: payload.remarks !== undefined ? payload.remarks : null
      });
      const mapped = mapSupabaseRow(row);
      const idx = state.guests.findIndex((item) => item.id === mapped.id);
      if (idx !== -1) {
        state.guests[idx] = mapped;
      } else {
        state.guests.push(mapped);
      }
      state.summary = computeSummaryLocal(state.guests);
    } else {
      if (payload.id) {
        const g = state.guests.find((item) => item.id === payload.id);
        if (g) Object.assign(g, payload, { updatedAt: new Date().toISOString() });
      } else {
        state.guests.push({
          id: `guest-${Date.now()}`,
          rowNo: state.guests.length + 1,
          guest: payload.guest,
          reservedSeats: Number(payload.reservedSeats) || 1,
          group: payload.group || 'GUEST',
          invitationSent: false,
          rsvpStatus: 'Pending',
          companions: [],
          attendingSeats: 0,
          tableNo: payload.tableNo || '',
          remarks: '',
          updatedAt: new Date().toISOString()
        });
      }
      saveLocalStore();
      state.summary = computeSummaryLocal(state.guests);
    }
    renderSummary();
    renderSearchResults();
    renderHostDashboard();
  }

  async function adminDeleteGuest(id) {
    if (state.backendMode === 'server') {
      const res = await fetch(`/api/admin/guest/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'x-host-passcode': state.hostPasscode }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      state.guests = data.guests;
      state.summary = data.summary;
    } else if (state.backendMode === 'supabase') {
      await supabaseRpc('admin_delete_debut_guest', {
        p_passcode: state.hostPasscode,
        p_id: id
      });
      state.guests = state.guests.filter((g) => g.id !== id);
      state.summary = computeSummaryLocal(state.guests);
    } else {
      state.guests = state.guests.filter((g) => g.id !== id);
      saveLocalStore();
      state.summary = computeSummaryLocal(state.guests);
    }
    renderSummary();
    renderSearchResults();
    renderHostDashboard();
  }

  function renderHostDashboard() {
    const s = state.summary || computeSummaryLocal(state.guests);
    statCapacity.textContent = String(s.totalCapacity);
    statConfirmed.textContent = String(s.totalConfirmed);
    statConfirmedParties.textContent = `${s.confirmedParties} parties (${s.remainingSeats} left)`;
    statPending.textContent = String(s.totalPending);
    statPendingParties.textContent = `${s.pendingParties} parties`;
    statDeclined.textContent = String(s.totalDeclined);
    statDeclinedParties.textContent = `${s.declinedParties} parties`;

    const query = hostFilterSearch.value.trim().toLowerCase();
    const filterStatus = hostFilterStatus.value;

    const filtered = state.guests.filter((g) => {
      if (filterStatus === 'FAMILY' && g.group !== 'FAMILY') return false;
      if (['Confirmed', 'Pending', 'Declined'].includes(filterStatus) && g.rsvpStatus !== filterStatus) return false;
      if (query) {
        const hay = `${g.guest} ${g.tableNo || ''} ${(g.companions || []).join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    hostTableBody.innerHTML = '';
    for (const g of filtered) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(g.rowNo)}</td>
        <td><strong>${escapeHtml(g.guest)}</strong></td>
        <td>${escapeHtml(g.group)}</td>
        <td><input type="number" class="mini-input mini-num js-seat-limit" min="1" max="30" value="${Number(g.reservedSeats)}" /></td>
        <td>
          <select class="mini-select js-status">
            <option value="Pending"${g.rsvpStatus === 'Pending' ? ' selected' : ''}>Pending</option>
            <option value="Confirmed"${g.rsvpStatus === 'Confirmed' ? ' selected' : ''}>Going (Confirmed)</option>
            <option value="Declined"${g.rsvpStatus === 'Declined' ? ' selected' : ''}>Not Going (Declined)</option>
          </select>
        </td>
        <td><input type="number" class="mini-input mini-num js-attending" min="0" max="${Number(g.reservedSeats)}" value="${Number(g.attendingSeats || 0)}" /></td>
        <td>${escapeHtml((g.companions || []).join(', ') || '—')}</td>
        <td><input type="text" class="mini-input mini-table js-table" value="${escapeHtml(g.tableNo || '')}" placeholder="—" /></td>
        <td><input type="checkbox" class="js-sent"${g.invitationSent ? ' checked' : ''} aria-label="Invitation sent" /></td>
        <td>${escapeHtml(g.remarks || '—')}</td>
        <td><button type="button" class="mini-btn js-delete">Remove</button></td>
      `;

      const seatLimitEl = tr.querySelector('.js-seat-limit');
      const statusEl = tr.querySelector('.js-status');
      const attendingEl = tr.querySelector('.js-attending');
      const tableEl = tr.querySelector('.js-table');
      const sentEl = tr.querySelector('.js-sent');
      const deleteEl = tr.querySelector('.js-delete');

      seatLimitEl.addEventListener('change', () => {
        adminSaveGuest({ id: g.id, reservedSeats: Number(seatLimitEl.value) }).catch((err) => alert(err.message));
      });
      statusEl.addEventListener('change', () => {
        const nextStatus = statusEl.value;
        const nextAttending =
          nextStatus === 'Confirmed' ? Math.max(1, Number(attendingEl.value) || Number(g.reservedSeats)) : 0;
        adminSaveGuest({ id: g.id, rsvpStatus: nextStatus, attendingSeats: nextAttending }).catch((err) => alert(err.message));
      });
      attendingEl.addEventListener('change', () => {
        const val = Number(attendingEl.value);
        adminSaveGuest({
          id: g.id,
          rsvpStatus: val > 0 ? 'Confirmed' : 'Declined',
          attendingSeats: val
        }).catch((err) => alert(err.message));
      });
      tableEl.addEventListener('change', () => {
        adminSaveGuest({ id: g.id, tableNo: tableEl.value }).catch((err) => alert(err.message));
      });
      sentEl.addEventListener('change', () => {
        adminSaveGuest({ id: g.id, invitationSent: sentEl.checked }).catch((err) => alert(err.message));
      });
      deleteEl.addEventListener('click', () => {
        if (confirm(`Remove "${g.guest}" from the guest list?`)) {
          adminDeleteGuest(g.id).catch((err) => alert(err.message));
        }
      });

      hostTableBody.appendChild(tr);
    }
  }

  hostFilterSearch.addEventListener('input', renderHostDashboard);
  hostFilterStatus.addEventListener('change', renderHostDashboard);
  if (refreshHostBtn) {
    refreshHostBtn.addEventListener('click', async () => {
      refreshHostBtn.disabled = true;
      refreshHostBtn.textContent = 'Refreshing…';
      try {
        await fetchState();
      } finally {
        refreshHostBtn.disabled = false;
        refreshHostBtn.textContent = '↻ Refresh';
      }
    });
  }
  toggleAddGuestBtn.addEventListener('click', () => {
    addGuestForm.hidden = !addGuestForm.hidden;
  });

  addGuestForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await adminSaveGuest({
        guest: newGuestName.value.trim(),
        reservedSeats: Number(newGuestSeats.value),
        group: newGuestGroup.value,
        tableNo: newGuestTable.value.trim()
      });
      addGuestForm.reset();
      newGuestSeats.value = '1';
      addGuestForm.hidden = true;
    } catch (err) {
      alert(err.message);
    }
  });

  exportCsvBtn.addEventListener('click', () => {
    if (state.backendMode === 'server') {
      window.location.href = '/api/admin/export-csv';
      return;
    }
    const header = 'NO.,GUEST,NO. OF SEATS RESERVED,FAMILY/GROUP,INVITATION SENT,RSVP STATUS,COMPANIONS,NO. OF RSVP\'ED SEATS,TABLE NO.,REMARKS';
    const rows = state.guests.map((g) =>
      [
        g.rowNo,
        `"${String(g.guest).replace(/"/g, '""')}"`,
        g.group === 'FAMILY' ? 'FAMILY' : g.reservedSeats,
        g.group === 'FAMILY' ? 'FAMILY' : '',
        g.invitationSent ? 'YES' : '',
        g.rsvpStatus === 'Pending' ? '' : g.rsvpStatus.toUpperCase(),
        `"${(g.companions || []).join('; ').replace(/"/g, '""')}"`,
        g.rsvpStatus === 'Confirmed' ? g.attendingSeats : g.rsvpStatus === 'Declined' ? 0 : '',
        `"${String(g.tableNo || '').replace(/"/g, '""')}"`,
        `"${String(g.remarks || '').replace(/"/g, '""')}"`
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Christ-Lucy-Debut-RSVP-List.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  fetchState();
})();
