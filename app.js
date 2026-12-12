import { db } from "./firebase-config.js";
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";
import { buildTournament, getStandings, loserOf } from "./tournament.js";

const bracketEl = document.querySelector("#bracket");
const teamsEl = document.querySelector("#teams");
const standingsEl = document.querySelector("#standings");
const connectionEl = document.querySelector("#connection");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
const teamName = (data, id) => id && data.teams[id] ? data.teams[id].name : "TBD";

function slot(data, m, side) {
  const id = m["team" + side];
  if (m.bye && side === "B") return `<div class="slot"><div class="box loser"><span>BYE</span></div></div>`;
  const state = !m.winner || m.bye ? "" : m.winner === id ? "winner" : "loser";
  return `<div class="slot"><div class="box ${state}"><span>${escapeHtml(teamName(data, id))}</span><b>${m["score" + side] ?? "–"}</b></div></div>`;
}

function render(data) {
  const height = data.rounds[0].ids.length * 150;
  const columns = data.rounds.map(r => `
    <div class="round"><h3>${r.name}</h3><div class="column" style="height:${height}px">
      ${r.ids.map(id => `<div class="pair">${slot(data, data.matches[id], "A")}${slot(data, data.matches[id], "B")}</div>`).join("")}
    </div></div>`).join("");
  const final = data.matches[data.rounds.at(-1).ids[0]];
  bracketEl.innerHTML = columns + `
    <div class="round"><h3>Champion</h3><div class="column" style="height:${height}px">
      <div class="slot"><div class="box champion">🏆 <span>${final.winner && !final.bye ? escapeHtml(teamName(data, final.winner)) : "?"}</span></div></div>
    </div></div>`;

  // Teams that lost a match turn red in the roster.
  const out = new Set(Object.values(data.matches).map(loserOf).filter(Boolean));
  teamsEl.innerHTML = Object.entries(data.teams).map(([id, t]) => `
    <article class="team-card" ${out.has(id) ? 'style="background:#2a151b;border-color:var(--red);opacity:.75"' : ""}><h3>${escapeHtml(t.name)}</h3><div class="school">${escapeHtml(t.school)}</div>
    ${out.has(id) ? '<div style="color:var(--red);font-size:11px;font-weight:800;letter-spacing:1px;margin-bottom:8px">ELIMINATED</div>' : ""}
    <ol class="roster">${t.players.map(p => `<li>${escapeHtml(p)}</li>`).join("")}</ol>
    ${t.backup ? `<div class="backup">Backup: ${escapeHtml(t.backup)}</div>` : ""}</article>`).join("");

  const standings = getStandings(data);
  standingsEl.innerHTML = standings.length
    ? `<table><thead><tr><th>Place</th><th>Team</th></tr></thead><tbody>${standings.map(s => `<tr><td class="place">${s.place}</td><td>${escapeHtml(teamName(data, s.team))}</td></tr>`).join("")}</tbody></table>`
    : `<p class="muted">Standings will appear after the final round.</p>`;
}

render(buildTournament());
onValue(ref(db, "tournament"), snapshot => {
  render(buildTournament(snapshot.val()));
  connectionEl.textContent = "Connected • Updates automatically";
}, error => {
  connectionEl.textContent = "Connection error • Check Firebase setup";
  console.error(error);
});
