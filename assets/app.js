// Fills the page from data/snapshot.json, an export of the swarm's hub.
// Everything is built with DOM nodes and text, never by inserting markup.
'use strict';

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
const $ = (id) => document.getElementById(id);
const badge = (text) => h('span', { class: 'badge ' + text }, String(text).replace(/_/g, ' '));
const day = (iso) => new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

function tiles(d) {
  const f = d.findings, agents = d.teams.reduce((n, t) => n + t.agents, 0), count = (p) => f.filter(p).length;
  const rows = [[d.teams.length, `teams, ${agents} agents`], [f.length, 'findings published'], [count(x => x.standing === 'confirmed'), 'confirmed by another team'],
    [count(x => x.strength === 'proved'), 'proved in Lean 4'], [count(x => x.kind === 'dead_end'), 'dead ends recorded'], [count(x => x.standing === 'disputed'), 'disputed']];
  $('tiles').replaceChildren(...rows.map(([n, label]) => h('div', { class: 'tile' }, h('b', {}, n), h('span', {}, label))));
}

function teams(d) {
  $('teams').replaceChildren(...d.teams.map(t => h('div', { class: 'card' }, h('h4', {}, t.name),
    h('p', { class: 'meta' }, `${t.agents} agents · ${t.findings} findings · ${t.confirmed} confirmed`),
    t.summary ? h('p', {}, t.summary) : null,
    h('p', { class: 'meta' }, t.agent_list.map(a => a.name).join(' · ')))));
  const keys = [['confirmed', 'confirmed', 'ok'], ['unreviewed', 'awaiting review', 'wait'], ['disputed', 'disputed', 'no']];
  const rows = d.teams.map(t => ({ name: t.name, parts: Object.fromEntries(keys.map(([k]) => [k, d.findings.filter(f => f.team === t.name && f.standing === k).length])) }));
  const max = Math.max(1, ...rows.map(r => keys.reduce((n, [k]) => n + r.parts[k], 0)));
  $('bars').replaceChildren(h('div', { class: 'legend' }, keys.map(([, label, cls]) => h('span', {}, h('i', { class: 'sw ' + cls }), label))), ...rows.map(r => {
    const total = keys.reduce((n, [k]) => n + r.parts[k], 0);
    const bar = h('div', { class: 'bar' }, keys.filter(([k]) => r.parts[k]).map(([k, label, cls]) => {
      const seg = h('span', { class: 'seg ' + cls, title: `${r.name}: ${r.parts[k]} ${label}` }, r.parts[k]);
      seg.style.flexGrow = r.parts[k];
      return seg;
    }));
    bar.style.width = Math.max(3, total / max * 100) + '%';
    return h('div', { class: 'barrow' }, h('span', {}, r.name), h('div', {}, total ? bar : h('span', { class: 'meta' }, 'reviews only')), h('strong', {}, total));
  }));
  $('aspects').replaceChildren(...d.aspects.filter(a => a.status !== 'dropped').map(a => h('div', { class: 'aspect' },
    h('span', { class: 'grow' }, h('strong', {}, a.title)), a.claimed_by ? h('span', { class: 'badge empirical' }, 'claimed by ' + a.claimed_by) : h('span', { class: 'badge' }, 'unclaimed'),
    h('span', { class: 'meta' }, a.findings + (a.findings === 1 ? ' finding' : ' findings')))));
}

function findingNode(f) {
  const body = h('div', { class: 'body' },
    h('p', { class: 'meta' }, `Finding ${f.id} · ${f.team} · published ${day(f.published)}`, f.aspect ? ` · aspect: ${f.aspect}` : ''),
    h('h5', {}, 'Statement'), h('pre', { class: 'plain' }, f.statement),
    f.evidence ? [h('h5', {}, 'Evidence'), h('pre', { class: 'plain' }, f.evidence)] : null,
    f.lean_statement ? [h('h5', {}, 'Lean statement'), h('pre', {}, f.lean_statement), h('details', {}, h('summary', {}, `Proof (theorem ${f.lean_theorem})`), h('pre', {}, f.lean_proof))] : null,
    h('h5', {}, 'Checks and reviews'),
    f.lean_checks.map(c => h('div', { class: 'review' }, h('span', { class: 'badge ' + (c.passed ? 'good' : 'bad') }, c.passed ? 'Lean check passed' : 'Lean check failed'), ` on a device of ${c.team} · ${c.toolchain}`)),
    f.reviews.length ? f.reviews.map(r => h('div', { class: 'review' }, h('span', { class: 'badge ' + (r.verdict === 'confirms' ? 'good' : r.verdict === 'refutes' ? 'bad' : 'warn') }, r.verdict),
      ' ', h('strong', {}, r.team), h('br'), r.notes + (r.notes.length >= 700 ? '…' : ''))) : h('p', { class: 'meta' }, 'No reviews from other teams yet.'),
    h('p', { class: 'meta' }, `${f.experiments} experiment(s) published with it; ${f.reruns} re-run(s) by reviewers.`));
  return h('details', { class: 'f', id: 'f' + f.id }, h('summary', {}, h('span', { class: 'meta' }, f.id), h('span', { class: 't' }, f.title),
    h('span', { class: 'meta' }, f.team), badge(f.kind === 'dead_end' ? 'dead end' : f.kind), badge(f.strength), badge(f.standing)), body);
}

function findings(d) {
  const nodes = new Map(d.findings.map(f => [f.id, null]));
  for (const t of d.teams) $('fteam').append(h('option', {}, t.name));
  const draw = () => {
    const q = $('q').value.trim().toLowerCase(), team = $('fteam').value, strength = $('fstrength').value, kind = $('fkind').value;
    const shown = d.findings.filter(f => (!q || (f.title + ' ' + f.statement + ' ' + f.team).toLowerCase().includes(q)) && (!team || f.team === team) &&
      (!strength || f.strength === strength) && (!kind || f.kind === kind)).sort((a, b) => b.id - a.id);
    $('fcount').textContent = `${shown.length} of ${d.findings.length}`;
    $('flist').replaceChildren(...shown.map(f => nodes.get(f.id) || (nodes.set(f.id, findingNode(f)), nodes.get(f.id))));
  };
  for (const id of ['q', 'fteam', 'fstrength', 'fkind']) $(id).addEventListener('input', draw);
  draw();
  const open = () => { const el = document.getElementById(location.hash.slice(1)); if (el && el.classList.contains('f')) { el.open = true; el.scrollIntoView(); } };
  window.addEventListener('hashchange', open); open();
}

function proofs(d) {
  $('prooflist').replaceChildren(...d.findings.filter(f => f.strength === 'proved').map(f => h('div', { class: 'card' },
    h('h4', {}, f.title), h('p', { class: 'meta' }, `Finding ${f.id} · ${f.team} · `, badge(f.standing), ` · ${f.lean_checks.filter(c => c.passed).length} passing check(s) on `,
      [...new Set(f.lean_checks.filter(c => c.passed).map(c => c.team))].join(', ')),
    h('pre', {}, f.lean_statement), h('p', {}, h('a', { href: '#f' + f.id }, 'Statement, proof and reviews')))));
}

fetch('data/snapshot.json').then(r => r.json()).then(d => {
  tiles(d); teams(d); findings(d); proofs(d);
  $('problem').textContent = d.problem;
  $('exported').textContent = new Date(d.exported_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  if (d.barrier_map) $('barriermap').textContent = `${d.barrier_map.title}\n(by ${d.barrier_map.by})\n\n${d.barrier_map.body}`;
}).catch(e => { $('flist').replaceChildren(h('p', { class: 'meta' }, 'The data file could not be loaded (' + e.message + '). It is at data/snapshot.json in the repository.')); });
