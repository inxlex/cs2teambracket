import { initialData } from "./data.js";

export const rounds = [
  { name: "Opening Matches", ids: ["q1","q2","q3","q4"] },
  { name: "2nd Round", ids: ["s1","s2"] },
  { name: "Final Round", ids: ["f"] }
];

export function loserOf(m) {
  if (!m.winner) return null;
  return m.winner === m.teamA ? m.teamB : m.teamA;
}

export function buildTournament(raw) {
  const data = structuredClone(initialData);
  // Team changes saved from the admin page replace the ones in data.js.
  // (Firebase leaves out empty text and lists, so fill those back in.)
  for (const [id, t] of Object.entries(raw?.teams || {})) {
    data.teams[id] = { name: t.name, school: t.school || "", players: t.players || [], backup: t.backup || "" };
  }

  // Order matters: earlier rounds are worked out first.
  for (const id of rounds.flatMap(r => r.ids)) {
    const m = data.matches[id];
    if (m.from) [m.teamA, m.teamB] = m.from.map(prev => data.matches[prev].winner);
    m.scoreA = m.scoreB = m.winner = null;

    const saved = raw?.matches?.[id];
    // Only keep a saved result if the same two teams are still playing.
    if (saved && m.teamA && m.teamB && saved.teamA === m.teamA && saved.teamB === m.teamB) {
      m.scoreA = saved.scoreA ?? null;
      m.scoreB = saved.scoreB ?? null;
      m.winner = saved.winner ?? null;
    }
  }
  return data;
}

export function getStandings(data) {
  const final = data.matches.f;
  if (!final.winner) return [];
  return [
    { place: "1st", team: final.winner },
    { place: "2nd", team: loserOf(final) },
    ...["s1","s2"].map(id => ({ place: "3rd–4th", team: loserOf(data.matches[id]) })).filter(s => s.team)
  ];
}
