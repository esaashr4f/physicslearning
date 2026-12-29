const SECTIONS = AL ? [
  { id: "today", label: "Today", icon: "home", items: [["home", "Today"]] },
  { id: "questions", label: "Questions", icon: "questions", items: [["questions", "Past papers"], ["topicqs", "By topic"], ["practice", "Practice set"], ["papers", "Whole papers"]] },
  { id: "mock", label: "Mocks", icon: "mock", items: [["mock", "Sit a mock"], ["progress", "My results"]] },
  { id: "topics", label: "Topics", icon: "concepts", items: [["concepts", "Topics"], ["definitions", "Definitions"], ["knowledge", "Checklist"], ["skills", "Skills"], ["spec", "Specification"]] },
  { id: "lab", label: "Lab", icon: "flask", items: [["lab", "Practical lab"]] },
  { id: "exam", label: "Exam skills", icon: "strategy", items: [["guide", "Question types"], ["techniques", "Techniques"], ["strategy", "Strategy"], ["analysis", "Paper analysis"], ["givens", "The Givens"], ["traps", "Traps"], ["words", "Words explained"]] },
] : [
  { id: "today", label: "Plan", icon: "home", items: [["home", "Study plan"]] },
  { id: "questions", label: "Questions", icon: "questions", items: [["questions", "Past papers"], ["topicqs", "By topic"], ["practice", "Practice set"], ["papers", "Whole papers"]] },
  { id: "mock", label: "Mocks", icon: "mock", items: [["mock", "Sit a mock"], ["progress", "My results"]] },
  { id: "topics", label: "Topics", icon: "concepts", items: [["concepts", "Topics"], ["definitions", "Definitions"], ["knowledge", "Checklist"], ["skills", "Skills"], ["gaps", "Gap check"], ["cheatsheet", "Cheat sheet"], ["spec", "Specification"], ["textbook", "Textbook"]] },
  { id: "lab", label: "Lab", icon: "flask", items: [["lab", "Practical lab"]] },
  { id: "exam", label: "Exam skills", icon: "strategy", items: [["guide", "Question types"], ["techniques", "Techniques"], ["strategy", "Strategy"], ["analysis", "Paper analysis"], ["givens", "The Givens"], ["traps", "Traps"], ["words", "Words explained"]] },
];
const NAV = SECTIONS.map(s => ({ group: s.label, items: s.items }));
const PAGE = Object.fromEntries(SECTIONS.flatMap(s => s.items.map(([id, label]) => [id, { id, label, group: s.label, sec: s.id }])));
const LEGACY = { "#paper": "papers", "#playbook": "strategy", "#insights": "analysis", "#practise": "mock" };
function parseHash(h) {
  if (LEGACY[h]) return { page: LEGACY[h], item: null };
  const s = decodeURIComponent((h || "").replace(/^#/, ""));
  for (const id of Object.keys(PAGE)) { if (s === id) return { page: id, item: null }; if (s.startsWith(id + "-")) return { page: id, item: s.slice(id.length + 1) }; }
  return { page: "home", item: null };
}
const parseQ = it => { const m = String(it || "").match(/^p(\d)-(.+?)-q(\d+.*)$/); if (!m || !SLABEL[m[2]]) return null; return { paper: +m[1], slug: m[2], q: m[3].replace(/^(\d+)([a-z])(i*v?i*)$/, (_, a, b, c) => `${a}(${b})${c ? `(${c})` : ""}`) }; };
