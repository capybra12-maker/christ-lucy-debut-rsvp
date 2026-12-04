const http = require('http');
const fs = require('fs');
const path = require('path');
const { EVENT_INFO, INITIAL_GUESTS } = require('./public/guests-data');

const PORT = Number(process.env.PORT) || 3000;
const HOST_PASSCODE = process.env.HOST_PASSCODE || 'lucy2027';
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'rsvps.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = {
      event: EVENT_INFO,
      guests: INITIAL_GUESTS
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readStore() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeStore(store) {
  ensureDataFile();
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function computeSummary(guests) {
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
      // Unused seats from a partial confirmation remain declined/released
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

  return {
    totalCapacity: EVENT_INFO.totalCapacity,
    totalReserved,
    totalConfirmed,
    totalDeclined,
    totalPending,
    remainingSeats: Math.max(0, EVENT_INFO.totalCapacity - totalConfirmed),
    confirmedParties,
    declinedParties,
    pendingParties,
    totalParties: guests.length
  };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function csvEscape(val) {
  const s = val == null ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function buildCsv(guests) {
  const lines = [];
  lines.push('GUEST LIST,,,,,,,,,');
  lines.push('NO.,GUEST,NO. OF SEATS RESERVED,FAMILY/GROUP,INVITATION SENT,RSVP STATUS,COMPANIONS,NO. OF RSVP\'ED SEATS,TABLE NO.,REMARKS');

  const family = guests.filter((g) => g.group === 'FAMILY');
  const invited = guests.filter((g) => g.group !== 'FAMILY');

  for (const g of family) {
    lines.push([
      g.rowNo,
      g.guest,
      'FAMILY',
      'FAMILY',
      g.invitationSent ? 'YES' : '',
      g.rsvpStatus === 'Pending' ? '' : g.rsvpStatus.toUpperCase(),
      (g.companions || []).join('; '),
      g.rsvpStatus === 'Confirmed' ? g.attendingSeats : (g.rsvpStatus === 'Declined' ? 0 : ''),
      g.tableNo || '',
      g.remarks || ''
    ].map(csvEscape).join(','));
  }

  lines.push(',,,,,,,,,');

  let runningRow = 1;
  for (const g of invited) {
    const seats = Number(g.reservedSeats) || 1;
    const rowStart = g.rowNo || runningRow;
    lines.push([
      rowStart,
      g.guest,
      seats,
      g.group === 'GUEST' ? '' : g.group,
      g.invitationSent ? 'YES' : '',
      g.rsvpStatus === 'Pending' ? '' : g.rsvpStatus.toUpperCase(),
      (g.companions || []).join('; '),
      g.rsvpStatus === 'Confirmed' ? g.attendingSeats : (g.rsvpStatus === 'Declined' ? 0 : ''),
      g.tableNo || '',
      g.remarks || ''
    ].map(csvEscape).join(','));

    for (let i = 1; i < seats; i++) {
      const companionName = (g.companions && g.companions[i - 1]) ? g.companions[i - 1] : '';
      lines.push([
        rowStart + i,
        '',
        '',
        '',
        '',
        '',
        companionName,
        '',
        '',
        ''
      ].map(csvEscape).join(','));
    }
    runningRow = rowStart + seats;
  }

  return lines.join('\r\n');
}

function isAuthorized(req) {
  const token = req.headers['x-host-passcode'];
  return token === HOST_PASSCODE;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (pathname === '/api/state' && req.method === 'GET') {
      const store = readStore();
      return sendJson(res, 200, {
        event: store.event,
        guests: store.guests,
        summary: computeSummary(store.guests)
      });
    }

    if (pathname === '/api/rsvp' && req.method === 'POST') {
      const body = await parseBody(req);
      const { guestId, rsvpStatus, attendingSeats, companions, remarks } = body;

      if (!guestId || !['Confirmed', 'Declined'].includes(rsvpStatus)) {
        return sendJson(res, 400, { error: 'Please select a valid guest and RSVP status.' });
      }

      const store = readStore();
      const idx = store.guests.findIndex((g) => g.id === guestId);
      if (idx === -1) {
        return sendJson(res, 404, { error: 'Guest invitation not found.' });
      }

      const guest = store.guests[idx];
      const maxSeats = Number(guest.reservedSeats) || 1;

      if (rsvpStatus === 'Confirmed') {
        const requestedSeats = Number(attendingSeats);
        if (!Number.isInteger(requestedSeats) || requestedSeats < 1 || requestedSeats > maxSeats) {
          return sendJson(res, 400, {
            error: `Seat limit exceeded: "${guest.guest}" is strictly reserved for 1 to ${maxSeats} seat${maxSeats > 1 ? 's' : ''}.`
          });
        }

        const cleanCompanions = Array.isArray(companions)
          ? companions
              .slice(0, Math.max(0, requestedSeats - 1))
              .map((c) => String(c || '').trim().slice(0, 80))
              .filter(Boolean)
          : [];

        guest.rsvpStatus = 'Confirmed';
        guest.attendingSeats = requestedSeats;
        guest.companions = cleanCompanions;
      } else {
        guest.rsvpStatus = 'Declined';
        guest.attendingSeats = 0;
        guest.companions = [];
      }

      guest.remarks = String(remarks || '').trim().slice(0, 300);
      guest.updatedAt = new Date().toISOString();

      writeStore(store);
      return sendJson(res, 200, {
        guest,
        summary: computeSummary(store.guests)
      });
    }

    if (pathname === '/api/admin/auth' && req.method === 'POST') {
      const body = await parseBody(req);
      if (body.passcode === HOST_PASSCODE) {
        return sendJson(res, 200, { ok: true });
      }
      return sendJson(res, 401, { error: 'Invalid host passcode.' });
    }

    if (pathname === '/api/admin/guest' && req.method === 'POST') {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: 'Host authorization required.' });
      }
      const body = await parseBody(req);
      const store = readStore();

      if (body.id) {
        const guest = store.guests.find((g) => g.id === body.id);
        if (!guest) {
          return sendJson(res, 404, { error: 'Guest not found.' });
        }
        if (typeof body.guest === 'string' && body.guest.trim()) {
          guest.guest = body.guest.trim().slice(0, 120);
        }
        if (body.reservedSeats !== undefined) {
          const newSeats = Number(body.reservedSeats);
          if (!Number.isInteger(newSeats) || newSeats < 1 || newSeats > 30) {
            return sendJson(res, 400, { error: 'Reserved seats must be between 1 and 30.' });
          }
          guest.reservedSeats = newSeats;
          if (guest.attendingSeats > newSeats) {
            guest.attendingSeats = newSeats;
          }
        }
        if (body.group && ['FAMILY', 'GUEST'].includes(body.group)) {
          guest.group = body.group;
        }
        if (body.invitationSent !== undefined) {
          guest.invitationSent = Boolean(body.invitationSent);
        }
        if (body.tableNo !== undefined) {
          guest.tableNo = String(body.tableNo || '').trim().slice(0, 30);
        }
        if (body.remarks !== undefined) {
          guest.remarks = String(body.remarks || '').trim().slice(0, 300);
        }
        if (body.rsvpStatus && ['Pending', 'Confirmed', 'Declined'].includes(body.rsvpStatus)) {
          guest.rsvpStatus = body.rsvpStatus;
          if (body.rsvpStatus === 'Pending' || body.rsvpStatus === 'Declined') {
            guest.attendingSeats = 0;
            guest.companions = [];
          } else if (body.attendingSeats !== undefined) {
            const seats = Number(body.attendingSeats);
            if (!Number.isInteger(seats) || seats < 1 || seats > guest.reservedSeats) {
              return sendJson(res, 400, { error: `Attending seats cannot exceed reserved limit (${guest.reservedSeats}).` });
            }
            guest.attendingSeats = seats;
          } else if (guest.attendingSeats === 0) {
            guest.attendingSeats = guest.reservedSeats;
          }
        }
        if (Array.isArray(body.companions)) {
          guest.companions = body.companions
            .slice(0, Math.max(0, guest.reservedSeats - 1))
            .map((c) => String(c || '').trim().slice(0, 80))
            .filter(Boolean);
        }
        guest.updatedAt = new Date().toISOString();
        writeStore(store);
        return sendJson(res, 200, { guest, guests: store.guests, summary: computeSummary(store.guests) });
      } else {
        const name = String(body.guest || '').trim();
        const seats = Number(body.reservedSeats) || 1;
        const group = body.group === 'FAMILY' ? 'FAMILY' : 'GUEST';
        if (!name) {
          return sendJson(res, 400, { error: 'Guest name is required.' });
        }
        if (!Number.isInteger(seats) || seats < 1 || seats > 30) {
          return sendJson(res, 400, { error: 'Reserved seats must be between 1 and 30.' });
        }
        const sameGroup = store.guests.filter((g) => g.group === group);
        const last = sameGroup[sameGroup.length - 1];
        const nextRow = last ? (Number(last.rowNo) + Number(last.reservedSeats || 1)) : 1;
        const newGuest = {
          id: `${group.toLowerCase()}-${Date.now()}`,
          rowNo: nextRow,
          guest: name.slice(0, 120),
          reservedSeats: seats,
          group,
          invitationSent: Boolean(body.invitationSent),
          rsvpStatus: 'Pending',
          companions: [],
          attendingSeats: 0,
          tableNo: String(body.tableNo || '').trim().slice(0, 30),
          remarks: String(body.remarks || '').trim().slice(0, 300),
          updatedAt: new Date().toISOString()
        };
        store.guests.push(newGuest);
        writeStore(store);
        return sendJson(res, 201, { guest: newGuest, guests: store.guests, summary: computeSummary(store.guests) });
      }
    }

    if (pathname.startsWith('/api/admin/guest/') && req.method === 'DELETE') {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: 'Host authorization required.' });
      }
      const id = decodeURIComponent(pathname.slice('/api/admin/guest/'.length));
      const store = readStore();
      const before = store.guests.length;
      store.guests = store.guests.filter((g) => g.id !== id);
      if (store.guests.length === before) {
        return sendJson(res, 404, { error: 'Guest not found.' });
      }
      writeStore(store);
      return sendJson(res, 200, { guests: store.guests, summary: computeSummary(store.guests) });
    }

    if (pathname === '/api/admin/export-csv' && req.method === 'GET') {
      const store = readStore();
      const csv = buildCsv(store.guests);
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="Christ-Lucy-Debut-RSVP-List.csv"',
        'Cache-Control': 'no-store'
      });
      res.end(csv);
      return;
    }

    // Serve static files from public/
    const relPath = pathname === '/' ? '/index.html' : pathname;
    const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(PUBLIC_DIR, safePath);

    if (!fullPath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

ensureDataFile();
server.listen(PORT, () => {
  console.log(`Christ Lucy Debut RSVP running at http://localhost:${PORT}`);
});
