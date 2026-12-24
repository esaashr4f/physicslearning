/* ---------- Rich text: ^(…) and _{…} in any string become superscripts and subscripts ---------- */
const RICH = /\^\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)|\^\{([^{}]*)\}|_\{([^{}]*)\}|(?<![A-Za-z0-9])([A-Za-zΑ-Ωα-ωε])_([A-Za-z0-9]{1,6})(?![A-Za-z0-9_])/g;
const PLAIN_TAGS = new Set(["option", "title", "textarea", "script", "style"]);
function rich(s) {
  if (s.indexOf("^") < 0 && s.indexOf("_") < 0) return s;
  const out = []; let last = 0, m; RICH.lastIndex = 0;
  while ((m = RICH.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1] != null || m[2] != null) out.push(React.createElement("sup", null, rich(m[1] ?? m[2])));
    else if (m[3] != null) out.push(React.createElement("sub", null, m[3]));
    else out.push(m[4], React.createElement("sub", null, m[5]));
    last = m.index + m[0].length;
  }
  if (!out.length) return s;
  if (last < s.length) out.push(s.slice(last));
  return React.createElement(React.Fragment, null, ...out);
}
const plain = s => String(s ?? "").replace(/\*\*/g, "");
const createEl = (type, props, ...ch) => React.createElement(type, props, ...(typeof type === "string" && PLAIN_TAGS.has(type) ? ch : ch.map(c => typeof c === "string" ? rich(c) : c)));
const html = htm.bind(createEl);
