import { db, auth } from "./firebase-config.js";
import { ref, onValue, set } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { buildTournament, rounds } from "./tournament.js";

const loginForm = document.querySelector("#login-form");
const logoutButton = document.querySelector("#logout");
const authStatus = document.querySelector("#auth-status");
const matchesEl = document.querySelector("#admin-matches");
let currentData = buildTournament();
let signedIn = false;
// Only this account can use the admin tab. It is the UID in your database rules.
const ADMIN_UID = "UGyKbsE6z3WcPWP8vcEaRh7LfkR2";
const adminOnly = document.querySelector("#admin-only");
const teamsEl = document.querySelector("#admin-teams");
let shownTeams = "";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const name = id => id && currentData.teams[id] ? currentData.teams[id].name : "Waiting for previous match";

loginForm.addEventListener("submit", async e => {
  e.preventDefault();
  try {
    await signInWithEmailAndPassword(auth, document.querySelector("#email").value.trim(), document.querySelector("#password").value);
  } catch (err) {
    authStatus.textContent = "Sign-in failed: " + err.message;
  }
});
logoutButton.addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, user => {
  signedIn = user?.uid === ADMIN_UID;
  authStatus.textContent = !user ? "Not signed in"
    : signedIn ? `Signed in as ${user.email}` : "This account is not an administrator.";
  if (adminOnly) adminOnly.hidden = !signedIn;
  logoutButton.hidden = !user;
  loginForm.hidden = !!user;
  renderAdmin();
  renderTeams();
});

onValue(ref(db, "tournament"), snap => {
  currentData = buildTournament(snap.val());
  renderAdmin();
  // Only redraw the team forms if teams changed, so typing isn't wiped.
  if (JSON.stringify(currentData.teams) !== shownTeams) renderTeams();
}, err => {
  authStatus.textContent = "Database error: " + err.message;
});

function renderAdmin() {
  matchesEl.innerHTML = rounds.flatMap(r => r.ids).map(id => {
    const m = currentData.matches[id];
    const ready = !!(m.teamA && m.teamB);
    const off = !signedIn || !ready ? "disabled" : "";
    const options = [m.teamA, m.teamB].filter(Boolean).map(t =>
      `<option value="${esc(t)}" ${m.winner === t ? "selected" : ""}>${esc(name(t))}</option>`).join("");
    return `<article class="admin-match">
      <h3>${esc(m.title)}</h3>
      <div class="muted">${esc(name(m.teamA))} vs ${esc(name(m.teamB))}</div>
      <div class="admin-grid" style="margin-top:12px">
        <input id="${id}-a" type="number" min="0" step="1" placeholder="Team A score" value="${m.scoreA ?? ""}" ${off}>
        <input id="${id}-b" type="number" min="0" step="1" placeholder="Team B score" value="${m.scoreB ?? ""}" ${off}>
        <select id="${id}-winner" ${off}><option value="">Select winner</option>${options}</select>
        <button data-save="${id}" ${off}>Save result</button>
      </div>
    </article>`;
  }).join("");

  matchesEl.querySelectorAll("[data-save]").forEach(button => {
    button.addEventListener("click", () => saveMatch(button.dataset.save));
  });
}

async function saveMatch(id) {
  if (!signedIn) return alert("Please sign in first.");
  const m = currentData.matches[id];
  const a = document.querySelector(`#${id}-a`).value;
  const b = document.querySelector(`#${id}-b`).value;
  const winner = document.querySelector(`#${id}-winner`).value;
  if (a === "" || b === "" || !winner) return alert("Enter both scores and select the winner.");
  if (Number(a) === Number(b)) return alert("A match cannot be saved as a tie.");
  if (winner !== (Number(a) > Number(b) ? m.teamA : m.teamB)) return alert("The selected winner must have the higher score.");

  const updated = structuredClone(currentData);
  Object.assign(updated.matches[id], { scoreA: Number(a), scoreB: Number(b), winner });
  try {
    await set(ref(db, "tournament"), { teams: updated.teams, matches: buildTournament(updated).matches, updatedAt: Date.now() });
    alert(`${m.title} result saved.`);
  } catch (err) {
    alert("Could not save: " + err.message);
  }
}

function renderTeams() {
  shownTeams = JSON.stringify(currentData.teams);
  const off = signedIn ? "" : "disabled";
  teamsEl.innerHTML = Object.entries(currentData.teams).map(([id, t]) => `
    <form class="team-card team-form" data-team="${esc(id)}">
      <label>Team name<input name="name" required value="${esc(t.name)}" ${off}></label>
      <label>Section<input name="school" value="${esc(t.school)}" ${off}></label>
      <label>Players (one per line)<textarea name="players" rows="5" ${off}>${esc(t.players.join("\n"))}</textarea></label>
      <label>Backup<input name="backup" value="${esc(t.backup)}" ${off}></label>
      <button type="submit" ${off}>Save team</button>
    </form>`).join("");

  teamsEl.querySelectorAll("form").forEach(form => form.addEventListener("submit", saveTeam));
}

async function saveTeam(e) {
  e.preventDefault();
  if (!signedIn) return alert("Please sign in first.");
  const form = e.target;
  const text = field => form.elements[field].value.trim();
  const team = {
    name: text("name"),
    school: text("school"),
    players: text("players").split("\n").map(p => p.trim()).filter(Boolean),
    backup: text("backup")
  };
  if (!team.name) return alert("Enter a team name.");
  try {
    await set(ref(db, `tournament/teams/${form.dataset.team}`), team);
    alert(`${team.name} saved.`);
  } catch (err) {
    alert("Could not save: " + err.message);
  }
}
