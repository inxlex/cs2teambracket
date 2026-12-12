// Change the team names and players here.
const team = (name, school = "", players = [], backup = "") => ({ name, school, players, backup });

export const initialData = {
  teams: {
    gaymers: team("GAYmers", "G9 STE Galileo", ["John Karl O. Suson","Enrique Juan Dela Cerna","Flint Darvey P. Orpilla","Andrei Michiko Q. Edma","Elijah Miguel Luna"], "Matt Jayden Nalupa"),
    buddy: team("The Buddy Boys", "G8 STE Curie", ["Mark Eugene B Navarrete","Iyana Aiyesha L. Bongaos","Arger B. Quinlog","Mackenzie Jorge C. Monzor","James Mark B. Carabio"]),
    vanta: team("Vanta Blacks", "G9 Gregorio Zara", ["Isaiah Blitz B. Cañete","Sean Wayne I. Alegarbes","John Urie D. Relosa","Tyron Pierce Visto","Monsour Haste A. Abatayo"], "Vaughn Lawrence M. Trazo"),
    team4: team("Team 4"),
    team5: team("Team 5"),
    team6: team("Team 6"),
    team7: team("Team 7"),
    team8: team("Team 8")
  },
  // teamA and teamB here set who plays who in the opening matches.
  matches: {
    q1: { title: "Opening 1", teamA: "gaymers", teamB: "buddy" },
    q2: { title: "Opening 2", teamA: "vanta", teamB: "team4" },
    q3: { title: "Opening 3", teamA: "team5", teamB: "team6" },
    q4: { title: "Opening 4", teamA: "team7", teamB: "team8" },
    s1: { title: "2nd Round 1", from: ["q1", "q2"] },
    s2: { title: "2nd Round 2", from: ["q3", "q4"] },
    f:  { title: "Final Round", from: ["s1", "s2"] }
  }
};
