const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lab = t => $$("h3").find(h => h.textContent.includes(t))?.closest("div.border-b")?.parentElement;
const swap = (el, on, cls) => cls.split(" ").forEach(c => el.classList.toggle(c, on));

// Theme
const themeBtn = $('[aria-label="Toggle dark and light theme"]');
const label = () => $("span", themeBtn).textContent = document.documentElement.classList.contains("dark") ? "Light" : "Dark";
themeBtn.onclick = () => { const d = document.documentElement.classList.toggle("dark"); store.set("portfolio-theme", d ? "dark" : "light"); label(); };
label();

// Mobile menu
const menuBtn = $('[aria-label="Toggle navigation"]');
menuBtn.onclick = () => {
  const open = menuBtn.getAttribute("aria-expanded") !== "true", m = $("#mobile-menu");
  menuBtn.setAttribute("aria-expanded", open);
  m.style.gridTemplateRows = open ? "1fr" : "0fr";
  m.firstElementChild.style.visibility = open ? "visible" : "hidden";
};

// Scroll bar, reveal, tilt
const bar = $(".fixed") || document.body.appendChild(document.createElement("div"));
bar.style.cssText = "position:fixed;top:0;left:0;height:3px;width:100%;z-index:60;background:var(--primary);transform-origin:left;transform:scaleX(0)";
addEventListener("scroll", () => bar.style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight || 1)})`, { passive: true });
if (!calm) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); setTimeout(() => e.target.classList.remove("io", "in"), 900); } }));
  $$("[data-reveal],[data-clip],[data-split],[data-hero-item],[data-hero-image],[data-stagger]>*").forEach(el => { el.classList.add("io"); io.observe(el); });
  $$(".tilt-glare").forEach(g => {
    const c = g.parentElement;
    c.onpointermove = e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
      c.style.transform = `perspective(900px) rotateY(${(x - .5) * 12}deg) rotateX(${(.5 - y) * 12}deg) translateY(-6px)`;
    };
    c.onpointerleave = () => c.style.transform = "";
  });
}

// Copy buttons
$$("button").filter(b => b.textContent.trim() === "Copy").forEach(b => b.onclick = () => {
  navigator.clipboard?.writeText($("pre", b.parentElement.parentElement).textContent);
  b.lastChild.textContent = "Copied"; setTimeout(() => b.lastChild.textContent = "Copy", 1500);
});

// HTML: tag inspector and validated form
let L = lab("Semantic Tag");
if (L) {
  const info = { header: "Represents introductory content or navigational aids at the top of a page or section (logo, title, search).", nav: "Defines a major navigation block containing links to sections of the current page or other pages.", main: "Wraps the dominant, unique content of the document body. There should only be one visible <main> per page.", article: "Represents a self-contained composition (like a blog post, card, or news story) that makes sense on its own.", section: "Groups thematically related content together, usually with its own heading (<h2> to <h6>).", footer: "Contains closing information for its nearest section or the entire page, such as copyright, author info, or links." };
  const bs = $$("[aria-pressed]", L), out = $("[aria-live]", L);
  bs.forEach(b => b.onclick = () => {
    bs.forEach(x => { x.setAttribute("aria-pressed", x === b); swap(x, x === b, "bg-topic text-background"); });
    out.firstElementChild.textContent = b.textContent.trim(); $("p", out).textContent = info[b.textContent.trim().slice(1, -1)];
  });
}
L = lab("Validated Form");
if (L) $("form", L).onsubmit = e => {
  e.preventDefault(); const f = e.target, ok = f.checkValidity(), s = $("[role=status]", f);
  $$("input", f).forEach(i => { const v = i.checkValidity(); i.style.borderColor = v ? "var(--success)" : "var(--destructive)"; i.nextElementSibling.style.display = v ? "none" : "block"; });
  s.textContent = ok ? `Valid HTML submission for "${f.elements.name.value.trim()}"!` : "Please fix the highlighted fields.";
  s.style.color = ok ? "var(--success)" : "var(--destructive)";
};

// CSS: box model and flexbox
L = lab("Box Model");
if (L) {
  const r = $$("input[type=range]", L), box = $(".border-solid", L);
  r.forEach(i => i.oninput = () => {
    const [p, b, m] = r.map(x => x.value);
    Object.assign(box.style, { padding: p + "px", borderWidth: b + "px", margin: m + "px" });
    r.forEach(x => x.previousElementSibling.textContent = x.previousElementSibling.textContent.split(":")[0] + `: ${x.value}px`);
    $("pre code", L).textContent = `.card-box {\n  padding: ${p}px;\n  border: ${b}px solid #0dcaf0;\n  margin: ${m}px;\n  box-sizing: border-box;\n}`;
  });
}
L = lab("Flexbox Playground");
if (L) {
  const j = $("#flexJustify"), a = $("#flexAlign"), box = $(".border-dashed", L);
  j.value = a.value = "center";
  j.onchange = a.onchange = () => { box.style.justifyContent = j.value; box.style.alignItems = a.value; $("pre code", L).textContent = `.container {\n  display: flex;\n  justify-content: ${j.value};\n  align-items: ${a.value};\n  gap: 0.75rem;\n}`; };
}

// JavaScript: study tracker and async simulator
L = lab("Study Tracker");
if (L) {
  const sample = ["Review Full Stack Request-Response cycle", "Practice Semantic HTML tags & forms", "Build responsive layout with CSS Flexbox & Bootstrap"].map((text, i) => ({ id: i + 1, text, done: !i }));
  const ul = $("ul", L), tpl = $("li", ul).cloneNode(true), count = $(".bg-muted.rounded-full", L);
  let tasks; try { tasks = JSON.parse(store.get("portfolio-study-tasks")); } catch {} tasks ||= structuredClone(sample);
  const draw = () => {
    ul.replaceChildren(...tasks.map(t => {
      const li = tpl.cloneNode(true), c = $("input", li), s = $("span", li);
      c.checked = t.done; s.textContent = t.text; swap(s, t.done, "text-muted-foreground line-through");
      c.onchange = () => { t.done = c.checked; draw(); };
      $("button", li).onclick = () => { tasks = tasks.filter(x => x !== t); draw(); };
      return li;
    }));
    if (!tasks.length) ul.textContent = "No tasks yet. Add a study item above!";
    count.textContent = `${tasks.length} total (${tasks.filter(t => !t.done).length} pending)`;
    store.set("portfolio-study-tasks", JSON.stringify(tasks));
  };
  $("form", L).onsubmit = e => { e.preventDefault(); const i = $("input", e.target), text = i.value.trim(); if (text) tasks.push({ id: Date.now(), text, done: false }); i.value = ""; draw(); };
  $$("button", L).find(b => b.textContent.includes("Reset")).onclick = () => { tasks = structuredClone(sample); draw(); };
  draw();
}
L = lab("Simulator");
if (L) $$("button", L).filter(b => b.textContent.includes("Simulate")).forEach(b => b.onclick = async () => {
  const fail = b.textContent.includes("500"), s = $("[role=status]", L), out = $("pre code", L);
  s.textContent = "Loading (await)..."; out.textContent = "// Awaiting Promise resolution from server...";
  await new Promise(r => setTimeout(r, 650));
  s.textContent = fail ? "500 Error" : "200 OK"; s.style.color = fail ? "var(--destructive)" : "var(--success)";
  out.textContent = JSON.stringify(fail ? { ok: false, handledBy: "try / catch block", message: "HTTP 500: Database connection timeout" } : { status: 200, endpoint: "/api/module-topics", timestamp: new Date().toISOString(), topics: ["Full Stack", "HTML", "CSS", "Bootstrap 5", "JavaScript"] }, null, 2);
});

// Bootstrap: grid switcher, accordion, modal, toast
L = lab("Grid Switcher");
if (L) {
  const bs = $$("[aria-pressed]", L), grid = $(".grid-cols-12", L), tile = grid.firstElementChild.cloneNode();
  bs.forEach(b => b.onclick = () => {
    const cols = b.textContent.split("/").map(Number);
    bs.forEach(x => { x.setAttribute("aria-pressed", x === b); swap(x, x === b, "bg-primary text-primary-foreground"); });
    grid.replaceChildren(...cols.map(n => { const d = tile.cloneNode(); d.style.gridColumn = `span ${n} / span ${n}`; d.textContent = ".col-" + n; return d; }));
    $("pre code", L).textContent = ['<div class="row g-2">', ...cols.map((n, i) => `  <div class="col-${n}">Column ${i + 1}</div>`), "</div>"].join("\n");
  });
}
L = lab("Components");
if (L) {
  const item = (id, q, a, show) => `<div class="accordion-item" style="background:transparent;color:inherit"><h4><button class="w-full py-4 text-left text-sm font-medium" data-bs-toggle="collapse" data-bs-target="#${id}">${q}</button></h4><div id="${id}" class="accordion-collapse collapse ${show}" data-bs-parent="#acc"><p class="pb-4 text-sm text-muted-foreground">${a}</p></div></div>`;
  const acc = $(".rounded-xl.border.px-4", L); acc.id = "acc";
  acc.innerHTML = item("a1", "Why Mobile-First Breakpoints?", "Base styles target mobile devices first, then breakpoint classes like <code>col-md-6</code> and <code>col-lg-4</code> adapt layouts as viewport width grows.", "show") + item("a2", "Declarative vs. JS API Triggers", "Components can be triggered via HTML <code>data-bs-*</code> attributes (Accordion, Modal) or programmatically with <code>bootstrap.Toast</code> in JavaScript.", "");
  document.body.insertAdjacentHTML("beforeend", `<div class="modal fade" id="demoModal" tabindex="-1"><div class="modal-dialog modal-dialog-centered"><div class="modal-content p-4"><button class="btn-close ms-auto" data-bs-dismiss="modal" aria-label="Close"></button><h2 class="text-lg font-bold">Bootstrap 5 Modal Component</h2><p class="text-sm text-muted-foreground">In Bootstrap this dialog is the <code>.modal</code> component, with a built-in backdrop overlay, keyboard Escape support, and accessible focus management.</p></div></div></div><div class="toast-container position-fixed bottom-0 end-0 p-3"><div class="toast" id="demoToast"><div class="toast-body">Toast triggered via JavaScript!</div></div></div>`);
  const btn = t => $$("button", L).find(b => b.textContent.includes(t));
  btn("Launch Modal").onclick = () => bootstrap.Modal.getOrCreateInstance("#demoModal").show();
  btn("Toast").onclick = () => bootstrap.Toast.getOrCreateInstance("#demoToast").show();
}

// Full stack: architecture explorer
L = lab("Architecture Explorer");
if (L) {
  const data = [["Browser / Client Layer", "The user interacts with the UI rendered in the browser. HTML provides semantic structure, CSS/Bootstrap styles the layout, and JavaScript handles events and sends requests.", "Example: fetch('/api/courses', { method: 'GET' })"], ["HTTP & API Layer", "Acts as the messenger between front-end and back-end using HTTP methods (GET, POST, PUT, DELETE), headers, status codes (200, 201, 404), and JSON payloads.", "Example: GET /api/courses HTTP/1.1 -> Content-Type: application/json"], ["Server Logic Layer", "Processes incoming requests, verifies user authentication tokens, validates data, enforces business rules, and coordinates database operations.", "Example: app.get('/api/courses', verifyToken, async (req, res) => { ... })"], ["Database Storage Layer", "Safely stores and retrieves structured or document data (e.g., PostgreSQL tables or MongoDB collections) and returns query results back to the server.", "Example: SELECT id, title, module FROM courses ORDER BY id ASC;"]];
  const bs = $$("[aria-pressed]", L), out = $("[aria-live]", L);
  const show = n => { bs.forEach((x, i) => { x.setAttribute("aria-pressed", i === n); swap(x, i === n, "border-primary ring-4 ring-primary/15"); x.style.transform = i === n ? "scale(1.03)" : ""; }); ["h4", "p", "code"].forEach((s, i) => $(s, out).textContent = data[n][i]); };
  bs.forEach((b, i) => b.onclick = () => show(i));
  const run = $$("button", L).find(b => b.textContent.includes("Trace"));
  run.onclick = () => { run.disabled = true; [0, 1, 2, 3, 0].forEach((n, i) => setTimeout(() => { show(n); if (i === 4) run.disabled = false; }, i * 700)); };
}
