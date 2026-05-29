const BASE = '/api/ripd';

export async function listRipds() {
  const r = await fetch(BASE);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function getRipd(id) {
  const r = await fetch(`${BASE}/${id}`);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function createRipd(dados) {
  const r = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dados }),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function updateRipd(id, dados) {
  const r = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dados }),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function deleteRipd(id) {
  const r = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  if (!r.ok) throw new Error(await r.text());
}
