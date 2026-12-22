const PUBLIC_REVIEWS_LIMIT = 60;
const TIMEOUT_MS = 5000;

async function request(query, { method = 'GET', body } = {}) {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    throw new Error('SUPABASE_URL / SUPABASE_SECRET_KEY is not set');
  }
  const res = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/reviews?${query}`, {
    method,
    headers: {
      apikey: SUPABASE_SECRET_KEY,
      Authorization: `Bearer ${SUPABASE_SECRET_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res.json();
}

function toPublicReview(row) {
  return {
    id: row.id,
    author: row.author,
    date: row.created_at.slice(0, 10),
    rating: row.rating,
    text: row.text,
    service: row.service,
    isSample: row.is_sample,
  };
}

async function listApproved() {
  const rows = await request(
    `status=eq.approved&order=is_sample.asc,created_at.desc&limit=${PUBLIC_REVIEWS_LIMIT}`,
  );
  return rows.map(toPublicReview);
}

async function findById(id) {
  const [row] = await request(`id=eq.${encodeURIComponent(id)}`);
  return row ?? null;
}

async function createPending({ author, rating, text, service }) {
  const [row] = await request('', { method: 'POST', body: { author, rating, text, service } });
  return row;
}

async function setStatus(id, status) {
  const [row] = await request(`id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { status } });
  return row ?? null;
}

module.exports = { listApproved, findById, createPending, setStatus };
