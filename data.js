(function () {
  const STORAGE_KEY = "au_sems_portal_v2";

  const DEFAULT_AVATAR =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
        '<rect width="120" height="120" fill="#d9e4ec"/>' +
        '<circle cx="60" cy="44" r="22" fill="#3c8dbc"/>' +
        '<path d="M22 110c0-21 17-36 38-36s38 15 38 36" fill="#3c8dbc"/>' +
      "</svg>"
    );

  const ADMIN_CREDENTIALS = {
    id: "nano12",
    password: "nano@123",
    name: "SEMS ADMINISTRATOR"
  };

  const DEFAULT_SESSIONS = [
    "Jul 2025 - Nov 2025",
    "Jan 2026 - Apr 2026",
    "Jul 2026 - Nov 2026"
  ];

  const INITIAL_STUDENTS = [
    {
      rollNo: "2025103535",
      name: "NAVEENKUMAR N",
      email: "naveenkumar.n@annauniv.edu",
      password: "naveen@123",
      semester: "3",
      regulation: "2023",
      branch: "B.E COMPUTER SCIENCE AND ENGINEERING",
      campus: "COLLEGE OF ENGINEERING GUINDY",
      photo: DEFAULT_AVATAR,
      sessions: {
        "Jul 2025 - Nov 2025": {
          semester: "1",
          courses: [
            { code: "CS23101", name: "COMPUTATIONAL THINKING", att1: "17", att2: "21", att3: "", attPct: "86", assess1: "71", assess2: "71", assess3: "-", iAssess: "35", grade: "A+", status: "published" },
            { code: "CS23C04", name: "PROGRAMMING IN C", att1: "38", att2: "65", att3: "", attPct: "94", assess1: "61", assess2: "67", assess3: "-", iAssess: "32", grade: "C", status: "published" },
            { code: "EE23C02", name: "FUNDAMENTALS OF ELECTRICAL AND ELECTRONICS ENGINEERING", att1: "24", att2: "22", att3: "", attPct: "92", assess1: "57", assess2: "25", assess3: "-", iAssess: "16", grade: "B+", status: "published" },
            { code: "EN23C01", name: "FOUNDATION ENGLISH", att1: "34", att2: "23", att3: "", attPct: "93", assess1: "47", assess2: "72", assess3: "-", iAssess: "30", grade: "B", status: "published" },
            { code: "MA23C01", name: "MATRICES & CALCULUS", att1: "30", att2: "40", att3: "", attPct: "95", assess1: "57", assess2: "74", assess3: "-", iAssess: "26", grade: "A", status: "published" },
            { code: "PH23C01", name: "ENGINEERING PHYSICS", att1: "32", att2: "38", att3: "", attPct: "93", assess1: "67", assess2: "54", assess3: "-", iAssess: "30", grade: "B", status: "published" },
            { code: "UC23H01", name: "HERITAGE OF TAMILS", att1: "8", att2: "8", att3: "", attPct: "100", assess1: "87", assess2: "80", assess3: "-", iAssess: "33", grade: "A+", status: "published" }
          ]
        },
        "Jan 2026 - Apr 2026": {
          semester: "2",
          courses: [
            { code: "MA23C02", name: "DISCRETE MATHEMATICS", att1: "28", att2: "32", att3: "", attPct: "91", assess1: "68", assess2: "74", assess3: "-", iAssess: "34", grade: "A", status: "published" },
            { code: "CS23201", name: "OBJECT ORIENTED PROGRAMMING", att1: "30", att2: "34", att3: "", attPct: "94", assess1: "75", assess2: "79", assess3: "-", iAssess: "36", grade: "A+", status: "published" }
          ]
        },
        "Jul 2026 - Nov 2026": {
          semester: "3",
          courses: [
            { code: "CS23301", name: "SOFTWARE ENGINEERING", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "CS23302", name: "DATA STRUCTURES", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "CS23303", name: "DIGITAL SYSTEM DESIGN", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "CS23304", name: "JAVA PROGRAMMING", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "CS23U01", name: "STANDARDS - COMPUTER SCIENCE & ENGG.", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "MA23C05", name: "PROBABILITY AND STATISTICS", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "SD23C05", name: "AI & DIGITAL SKILLS", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "UC23A01", name: "CYBER LAW", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" },
            { code: "UC23U01", name: "UNIVERSAL HUMAN VALUES", att1: "", att2: "", att3: "", attPct: "-", assess1: "-", assess2: "-", assess3: "-", iAssess: "-", grade: "", status: "not_published" }
          ]
        }
      },
      timetable: {
        "Jul 2026 - Nov 2026": [
          { code: "UC23U01", name: "UNIVERSAL HUMAN VALUES", type: "UNIVERSITY COURSE", staff: "V.Mary Anita Rajam", slot: "-1", credit: "2" },
          { code: "CS23301", name: "SOFTWARE ENGINEERING", type: "THEORY", staff: "Dr.S.Bose", slot: "1", credit: "3" },
          { code: "MA23C05", name: "PROBABILITY AND STATISTICS", type: "THEORY", staff: "Dr.D.Amudainambi", slot: "1", credit: "4" },
          { code: "SD23C05", name: "AI & DIGITAL SKILLS", type: "SKILL DEVELOPMENT COURSE", staff: "Dr.G.S.Mahalakshmi", slot: "-1", credit: "2" },
          { code: "CS23U01", name: "STANDARDS - COMPUTER SCIENCE & ENGG.", type: "STANDARDS COURSE", staff: "KIRTHICA S", slot: "1", credit: "1" },
          { code: "CS23302", name: "DATA STRUCTURES", type: "TLAB", staff: "Dr.P.Geetha", slot: "1", credit: "5" },
          { code: "CS23303", name: "DIGITAL SYSTEM DESIGN", type: "TLAB", staff: "Angelin Gladston", slot: "1", credit: "5" },
          { code: "CS23304", name: "JAVA PROGRAMMING", type: "TLAB", staff: "S.Sudha", slot: "-1", credit: "5" },
          { code: "UC23A01", name: "CYBER LAW", type: "AUDIT COURSE", staff: "SRINIVASAN S", slot: "-1", credit: "0" }
        ]
      }
    }
  ];

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students)) {
          // Back-fill timetable if missing
          parsed.students.forEach((s, i) => {
            if (!s.timetable && INITIAL_STUDENTS[i] && INITIAL_STUDENTS[i].rollNo === s.rollNo) {
              s.timetable = JSON.parse(JSON.stringify(INITIAL_STUDENTS[i].timetable || {}));
            } else if (!s.timetable) {
              s.timetable = {};
            }
          });
          return parsed;
        }
      }
    } catch (e) {}
    const initial = { students: JSON.parse(JSON.stringify(INITIAL_STUDENTS)) };
    saveStore(initial);
    return initial;
  }

  function saveStore(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  window.SEMS_DATA = {
    DEFAULT_AVATAR,
    ADMIN_CREDENTIALS,
    DEFAULT_SESSIONS,
    loadStore,
    saveStore
  };
})();
