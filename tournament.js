import { initialData } from "./data.js";

export const MAX_TEAMS = 32;

export function loserOf(m) {
  if (!m.winner || m.bye) return null;
  return m.winner === m.teamA ? m.teamB : m.teamA;
}

// Builds a bracket that fits however many teams there are.
export function buildTournament(raw) {
  // Teams saved from the admin tab win over the ones in data.js.
  const source = { ...initialData.teams, ...(raw?.teams || {}) };
  const order = (raw?.order || Object.keys(initialData.teams)).filter(id => source[id]);
  const teams = {};
  for (const id of order) {
    const t = source[id];
    teams[id] = { name: t.name, school: t.school || "", players: t.players || [], backup: t.backup || "" };
  }

  const matches = {};
  const rounds = [];
  let size = 2;
  while (size < order.length) size *= 2;

  // Opening round. When the number isn't 2, 4, 8, 16..., some teams get a "bye".
  let byes = size - order.length;
  let next = 0;
  let previous = [];
  for (let i = 0; i < size / 2; i++) {
    const bye = byes-- > 0;
    const teamA = order[next++] || null;
    const teamB = bye ? null : order[next++] || null;
    previous.push({ teamA, teamB, bye });
  }

  for (let r = 0; previous.length; r++) {
    const ids = previous.map((start, i) => {
      const id = `r${r}m${i}`;
      const m = { ...start, scoreA: null, scoreB: null, winner: null };
      const saved = raw?.matches?.[id];
      if (m.bye) {
        m.winner = m.teamA;
      } else if (saved && m.teamA && m.teamB && saved.teamA === m.teamA && saved.teamB === m.teamB) {
        // Only keep a saved result if the same two teams are still playing.
        m.scoreA = saved.scoreA ?? null;
        m.scoreB = saved.scoreB ?? null;
        m.winner = saved.winner ?? null;
      }
      matches[id] = m;
      return id;
    });
    rounds.push({ ids });
    previous = [];
    for (let i = 0; i + 1 < ids.length; i += 2) {
      previous.push({ teamA: matches[ids[i]].winner, teamB: matches[ids[i + 1]].winner, bye: false });
    }
  }

  rounds.forEach((round, r) => {
    round.name = r === rounds.length - 1 ? "Final Round" : r === 0 ? "Opening Matches" : `Round ${r + 1}`;
    round.ids.forEach((id, i) => matches[id].title = round.ids.length > 1 ? `${round.name} – Match ${i + 1}` : round.name);
  });

  return { teams, order, matches, rounds };
}

export function getStandings({ matches, rounds }) {
  const final = matches[rounds.at(-1).ids[0]];
  if (!final.winner || final.bye) return [];
  const semis = rounds.at(-2)?.ids || [];
  return [
    { place: "1st", team: final.winner },
    { place: "2nd", team: loserOf(final) },
    ...semis.map(id => ({ place: "3rd–4th", team: loserOf(matches[id]) })).filter(s => s.team)
  ];
}
