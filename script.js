(() => {
  const S = window.SITE;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = url => url.startsWith("#") ? "" : ' target="_blank" rel="noopener"';

  /* ---------- Static content ---------- */
  $("brand").textContent = S.name;
  $("name").textContent = S.name;
  $("role").textContent = S.role;
  $("bio").textContent = S.bio;
  $("lab").innerHTML = `<i class="ti ti-building-community"></i> Member of <a href="${S.lab.url}" target="_blank" rel="noopener">${esc(S.lab.name)}</a>`;
  $("mainProfiles").innerHTML = S.mainProfiles.map(p =>
    `<a class="pill" href="${p.url}"${ext(p.url)}><i class="ti ${p.icon}"></i>${esc(p.label)}</a>`).join("");
  $("otherProfiles").innerHTML = S.otherProfiles.map(p =>
    `<a href="${p.url}"${ext(p.url)}>${p.icon ? `<i class="ti ${p.icon}"></i>` : ""}${esc(p.label)}</a>`).join("");
  $("crTitle").textContent = S.currentResearch.title;
  $("crKw").textContent = S.currentResearch.keywords.join(" · ");
  $("themes").innerHTML = S.themes.map((t, i) =>
    `<div class="theme"><p class="num">${String(i + 1).padStart(2, "0")}</p><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div>`).join("");
  $("timeline").innerHTML = S.career.map(c =>
    `<li class="${c.current ? "current" : ""}"><span class="yr">${esc(c.year)}</span><span class="dot"></span><span class="tt">${esc(c.title)}</span><span class="pl">${esc(c.place)}</span></li>`).join("");
  $("edu").innerHTML = S.education.map(e =>
    `<div class="card ${e.current ? "current" : ""}"><p class="yrs">${esc(e.years)}</p><h3>${esc(e.degree)}</h3><p class="pl">${esc(e.place)}</p></div>`).join("");
  $("training").innerHTML = "Training: " + S.training.map(t => `${esc(t.title)} — ${esc(t.place)} (${esc(t.year)})`).join(" · ");
  $("teach").innerHTML = S.teaching.map(t => `<li>${esc(t)}</li>`).join("");
  $("legend").innerHTML = S.places.map(p => `<span><i class="${p.current ? "cur" : ""}"></i>${esc(p.country)} · ${esc(p.note)}</span>`).join("");
  $("loc").innerHTML = `<i class="ti ti-map-pin"></i> ${esc(S.contact.location)}`;
  $("contactLinks").innerHTML =
    S.contact.emails.map(e => `<a href="mailto:${e}"><i class="ti ti-mail"></i>${esc(e)}</a>`).join("") +
    `<a href="${S.contact.linkedin}" target="_blank" rel="noopener"><i class="ti ti-brand-linkedin"></i>LinkedIn</a>` +
    `<a href="${S.contact.github}" target="_blank" rel="noopener"><i class="ti ti-brand-github"></i>GitHub</a>`;
  const now = new Date();
  $("copy").textContent = `© ${now.getFullYear()} ${S.name}`;
  $("updated").textContent = "Last updated " + new Date(document.lastModified).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  /* ---------- Photo carousel ---------- */
  const box = $("photos"), dots = $("dots");
  S.photos.forEach((src, i) => {
    const img = new Image(); img.src = src; img.alt = i === 0 ? S.name : ""; if (i === 0) img.className = "show"; box.appendChild(img);
    if (S.photos.length > 1) { const b = document.createElement("button"); b.setAttribute("aria-label", "Photo " + (i + 1)); if (i === 0) b.className = "on"; b.onclick = () => show(i, true); dots.appendChild(b); }
  });
  let cur = 0, timer;
  function show(i, user) {
    box.children[cur].classList.remove("show"); dots.children[cur]?.classList.remove("on");
    cur = i; box.children[cur].classList.add("show"); dots.children[cur]?.classList.add("on");
    if (user) { clearInterval(timer); start(); }
  }
  const start = () => { if (S.photos.length > 1) timer = setInterval(() => show((cur + 1) % S.photos.length), 5000); };
  start();

  /* ---------- Navigation ---------- */
  const menu = $("menu");
  $("menuBtn").onclick = () => menu.classList.toggle("open");
  menu.querySelectorAll("a").forEach(a => a.onclick = () => menu.classList.remove("open"));
  const navLinks = [...menu.querySelectorAll("a")];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  navLinks.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });

  const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); } }), { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach(el => reveal.observe(el));

  const toTop = $("toTop");
  addEventListener("scroll", () => toTop.classList.toggle("show", scrollY > 500), { passive: true });
  toTop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

  /* ---------- World map ---------- */
  if (window.d3 && window.topojson) {
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then(r => r.json()).then(w => {
      const svg = d3.select("#map");
      const feats = topojson.feature(w, w.objects.countries).features;
      const proj = d3.geoNaturalEarth1().center([72, 22]).scale(280).translate([340, 150]);
      const path = d3.geoPath(proj);
      const hl = {}; S.places.forEach(p => hl[p.id] = p.current ? "#ffffff" : "#8FB3D9");
      svg.append("g").selectAll("path").data(feats).join("path").attr("d", path)
        .attr("fill", d => hl[+d.id] || "#22384F").attr("stroke", "#14263A").attr("stroke-width", .5);
      const pts = S.places.map(p => proj(p.coord));
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const arc = svg.append("path").attr("fill", "none").attr("stroke", "#8FB3D9").attr("stroke-width", 1.6)
          .attr("d", `M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${Math.min(a[1], b[1]) - 55} ${b[0]},${b[1]}`).attr("stroke-dasharray", "5 4");
      }
      pts.forEach((q, i) => svg.append("circle").attr("cx", q[0]).attr("cy", q[1]).attr("r", S.places[i].current ? 6 : 4.5)
        .attr("fill", S.places[i].current ? "#fff" : "#8FB3D9").attr("stroke", "#14263A").attr("stroke-width", 1.5));
    }).catch(() => {});
  }

  /* ---------- BibTeX ---------- */
  function parseBib(text) {
    const out = [], seen = new Set();
    const re = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g; let m;
    while ((m = re.exec(text))) {
      let i = re.lastIndex, depth = 1;
      while (i < text.length && depth > 0) { if (text[i] === "{") depth++; else if (text[i] === "}") depth--; i++; }
      const body = text.slice(re.lastIndex, i - 1), raw = text.slice(m.index, i);
      re.lastIndex = i;
      const key = m[2]; if (seen.has(key)) continue; seen.add(key);
      const f = { type: m[1].toLowerCase(), key, raw: raw.trim() };
      const fr = /(\w+)\s*=\s*/g; let g;
      while ((g = fr.exec(body))) {
        let j = fr.lastIndex, val = "";
        if (body[j] === "{") { let d = 0, k = j; do { if (body[k] === "{") d++; else if (body[k] === "}") d--; k++; } while (d > 0 && k < body.length); val = body.slice(j + 1, k - 1); fr.lastIndex = k; }
        else if (body[j] === '"') { const k = body.indexOf('"', j + 1); val = body.slice(j + 1, k); fr.lastIndex = k + 1; }
        else { const k = body.slice(j).search(/[,\n]/); val = body.slice(j, k < 0 ? undefined : j + k).trim(); fr.lastIndex = j + (k < 0 ? body.length : k); }
        f[g[1].toLowerCase()] = clean(val);
      }
      out.push(f);
    }
    return out;
  }
  function clean(s) {
    const acc = { "'": "́", "`": "̀", "^": "̂", '"': "̈", "~": "̃", "c": "̧" };
    return s.replace(/\\([`'^"~c])\s*\{?\\?([a-zA-Z])\}?/g, (_, a, ch) => (ch === "i" ? "i" : ch) + acc[a])
      .replace(/\\&/g, "&").replace(/[{}]/g, "").replace(/\s+/g, " ").trim().normalize("NFC");
  }
  function authors(s) {
    return (s || "").split(/\s+and\s+/).map(a => {
      let last, first;
      if (a.includes(",")) [last, first] = a.split(",").map(x => x.trim());
      else { const p = a.trim().split(" "); last = p.pop(); first = p.join(" "); }
      const ini = (first || "").split(/[\s-]+/).filter(Boolean).map(x => x[0] + ".").join(" ");
      const n = esc((ini ? ini + " " : "") + last);
      return last === S.myLastName ? `<b>${n}</b>` : n;
    }).join(", ");
  }
  const typeOf = t => t === "article" ? "Journal" : (t === "inproceedings" || t === "conference") ? "Conference" : t === "book" || t === "inbook" ? "Book" : "Other";
  const cap = s => s.replace(/^./, c => c.toUpperCase());

  let pubs = [], filter = "All", query = "";
  fetch("publications.bib").then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => {
    pubs = parseBib(t).map(p => ({ ...p, kind: typeOf(p.type), yearN: +p.year || 0 })).sort((a, b) => b.yearN - a.yearN);
    const count = k => pubs.filter(p => p.kind === k).length;
    const kinds = ["Journal", "Conference", "Book", "Other"].filter(count);
    $("stats").innerHTML = [["" + pubs.length, "publications"], ...kinds.filter(k => k !== "Other").map(k => [count(k), k.toLowerCase()])]
      .map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
    $("filters").innerHTML = [["All", pubs.length], ...kinds.map(k => [k, count(k)])]
      .map(([k, n]) => `<button data-k="${k}" class="${k === "All" ? "on" : ""}">${k} ${n}</button>`).join("");
    $("filters").onclick = e => { const b = e.target.closest("button"); if (!b) return; filter = b.dataset.k; [...$("filters").children].forEach(x => x.classList.toggle("on", x === b)); render(); };
    $("search").oninput = e => { query = e.target.value.toLowerCase(); render(); };
    render();
  }).catch(() => { $("pubs").innerHTML = `<p class="muted pad">Publications could not be loaded. If you opened the file directly, run a local server (see README).</p>`; });

  function render() {
    const list = pubs.filter(p => (filter === "All" || p.kind === filter) &&
      (!query || [p.title, p.author, p.journal, p.booktitle, p.publisher].join(" ").toLowerCase().includes(query)));
    const head = `<div class="pub-row head"><span>Year</span><span>Title · authors · venue</span><span>Type</span><span>Links</span></div>`;
    $("pubs").innerHTML = head + (list.length ? list.map(p => {
      const venue = p.journal || p.booktitle || p.publisher || "";
      const vol = p.volume ? `, vol. ${esc(p.volume)}${p.number ? "(" + esc(p.number) + ")" : ""}` : "";
      const pages = p.pages ? `, pp. ${esc(p.pages.replace(/-+/, "–"))}` : "";
      const link = p.doi ? `https://doi.org/${p.doi}` : p.url || `https://scholar.google.com/scholar?q=${encodeURIComponent('"' + p.title + '"')}`;
      return `<div class="pub-row">
        <span class="pub-year">${esc(p.year)}</span>
        <div><p class="pub-title">${esc(cap(p.title || ""))}</p><p class="pub-auth">${authors(p.author)}</p>${venue ? `<p class="pub-venue">${esc(venue)}${vol}${pages}</p>` : ""}</div>
        <span><span class="badge">${p.kind}</span></span>
        <span class="pub-links"><a href="${esc(link)}" target="_blank" rel="noopener">${p.doi ? "DOI" : "Find"}</a><button data-key="${esc(p.key)}">BibTeX</button></span>
      </div>`;
    }).join("") : `<p class="muted pad">No publications match your search.</p>`);
  }

  const dlg = $("bibDialog");
  $("pubs").addEventListener("click", e => {
    const b = e.target.closest("button[data-key]"); if (!b) return;
    $("bibText").textContent = pubs.find(p => p.key === b.dataset.key).raw; $("copyBib").textContent = "Copy"; dlg.showModal();
  });
  $("closeBib").onclick = () => dlg.close();
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  $("copyBib").onclick = () => navigator.clipboard.writeText($("bibText").textContent).then(() => $("copyBib").textContent = "Copied");
})();
