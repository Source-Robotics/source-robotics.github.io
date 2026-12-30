/* Both views use the same release and URL state. No browser calls to GitHub. */
(function () {
  "use strict";
  const host = document.querySelector("#release-center");
  if (!host) return;
  const items = JSON.parse(document.getElementById("rc-data").textContent);
  if (!items.length) return;
  const checking = host.dataset.page === "compatibility";
  const base = new URL("../", document.currentScript.src);
  const github = "https://github.com/Source-Robotics/";
  const types = ["All files", "Firmware", "Software", "CAD & models", "Manuals"];
  const query = new URLSearchParams(location.search);
  const product = key => items.find(d => d.key === key);
  let p = product(query.get("for")) || items[0];
  let r = p.releases.find(d => d.version === query.get("fw")) || p.releases[0];
  let filter = types.find(t => t.split(" ")[0].toLowerCase() === query.get("type")) || types[0];
  const icons = {
    download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
    copy: "M9 8h11v13H9zM5 16H4V3h11v1",
    link: "M10 14 14 10m-5 1-3 3a4 4 0 0 0 6 6l3-3m0-4 3-3a4 4 0 0 0-6-6L9 7",
    open: "M6 18 18 6M7 6h11v11",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    Firmware: "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
    Software: "M7 6 2 12l5 6M17 6l5 6-5 6M14 4l-4 16",
    "CAD & models": "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10",
    Manuals: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"
  };
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function icon(key) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", icons[key]);
    svg.append(path);
    return svg;
  }
  function link(text, href, glyph, cls) {
    const a = el("a", cls, text);
    a.href = href;
    if (glyph) a.append(icon(glyph));
    return a;
  }
  function button(text, cls, action) {
    const b = el("button", cls, text);
    b.type = "button";
    b.onclick = action;
    return b;
  }
  function copy(text, value, glyph = "copy") {
    const b = button(text, "rc-copy", async () => {
      const content = value();
      try {
        await navigator.clipboard.writeText(content);
        b.textContent = "Copied";
        setTimeout(() => { b.replaceChildren(icon(glyph), text); }, 1600);
      } catch (_) {
        window.prompt("Copy this text", content);
      }
    });
    b.prepend(icon(glyph));
    return b;
  }
  function url(page) {
    const loc = new URL(page + (location.pathname.endsWith(".html") ? ".html" : "/"), base);
    loc.searchParams.set("for", p.key);
    loc.searchParams.set("fw", r.version);
    return loc;
  }
  const controls = new Map();
  let configuration = {};
  function field(key, label, values, active, onChange) {
    const wrapper = el("label", "rc-field", label);
    const input = el("select");
    input.name = key;
    for (const [val, name] of values) input.add(new Option(name, val));
    if (values.some(([val]) => val === active)) input.value = active;
    input.onchange = onChange;
    controls.set(key, input);
    wrapper.append(input);
    return wrapper;
  }
  function state() {
    return Object.fromEntries([...controls].map(([key, control]) => [key, control.value]));
  }
  function save() {
    const out = new URL(location.href);
    for (const k of ["for","fw","type","board","py","gui","boot"]) out.searchParams.delete(k);
    out.searchParams.set("for", p.key);
    out.searchParams.set("fw", r.version);
    const other = url(checking ? "downloads" : "compatibility");
    if (checking) configuration = state();
    for (const k of ["board","py","gui","boot"]) {
      if (Object.hasOwn(configuration, k)) {
        out.searchParams.set(k, configuration[k]);
        other.searchParams.set(k, configuration[k]);
      }
    }
    content.querySelector(".rc-switch").href = other;
    if (!checking && filter !== types[0]) out.searchParams.set("type", filter.split(" ")[0].toLowerCase());
    try { history.replaceState(history.state, "", out); } catch (_) { /* local file */ }
  }
  const selector = el("div", "rc-products");
  selector.setAttribute("role", "group");
  selector.setAttribute("aria-label", "Product");
  const content = el("div", "rc-content");
  for (const item of items) {
    const b = button(item.title, "rc-product", () => {
      if (p === item) return;
      p = item;
      configuration = {};
      r = p.releases[0];
      filter = types[0];
      render();
    });
    const img = el("img");
    img.alt = "";
    img.src = new URL("assets/products/" + item.key + ".webp", base);
    b.prepend(img);
    selector.append(b);
  }
  function releaseField() {
    return field("fw", p.driver ? "Firmware" : "Robot release",
      p.releases.map((row, i) => [row.version, "V" + row.version + (i ? "" : " · Current")]),
      r.version, () => {
        const previous = state();
        r = p.releases.find(entry => entry.version === previous.fw);
        render(previous);
        controls.get("fw").focus({preventScroll: true});
      });
  }
  function menu() {
    const top = el("div", "rc-menu");
    const title = el("div", "rc-title", checking ? "Your configuration" : p.title);
    if (!checking) {
      title.append(el("small", "", (p.driver !== p.key && p.driver ? product(p.driver).title + " · " : "") +
        (p.driver ? "Firmware " : "Robot release ") + "V" + r.version + " · " +
        new Date(r.date + "T12:00Z").toLocaleDateString("en-GB", {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})));
    }
    top.append(title);
    if (!checking) top.append(releaseField());
    top.append(copy("Copy link", () => location.href, "link"));
    top.append(link(checking ? "View downloads" : "Check compatibility",
      url(checking ? "downloads" : "compatibility"), "arrow", "rc-switch"));
    content.append(top);
  }

  function records() {
    const files = [];
    const push = (type, name, note, action, href, more = {}) =>
      files.push({type: types[type], name, note, action, href, ...more});
    const v = r.version, tag = "V" + v, rel = p.source + "/releases/tag/" + tag;
    const grip = p.driver && p.driver !== p.key;
    const manual = p.manual + (grip ? p.docs : v) + "/";
    const cad = p.repo + "/tree/main/";
    if (p.driver) {
      const driver = product(p.driver), fw = driver.title + " " + tag;
      const bin = r.binary;
      const guide = driver.manual + v + "/";
      push(1, fw, bin ? "BIN · " + bin.size.toLocaleString("en-US") + " bytes" : "Firmware and manifest",
        bin ? "Download BIN" : "View release", bin ? bin.url : rel,
        {bin, notes: rel, guide: grip && v === p.releases[0].version ? manual+"08-firmware/" : guide+"07-firmware/update/"});
      push(1, "Bootloader", "V" + p.boot + " · Binary and host tools", "View files",
        github + "stm32f103c-bootloader/tree/V" + p.boot, {guide: guide+"07-firmware/bootloader/"});
      push(2, "Spectral-BLDC Python library", "v" + p.python + " · " + p.title, "View source",
        github + "Spectral-BLDC-Python/tree/v" + p.python, {pip: "pip install Spectral-BLDC==" + p.python});
      push(2, "Motor GUI", "Browser application · Current version", "Open app", "https://motorgui.com/",
        {guide: "https://docs.source-robotics.com/motor-gui/"});
      const gripperBus = grip && v === p.releases[0].version;
      const protocol = (gripperBus ? manual : guide) + "assets/can/protocol-" + tag;
      push(2, gripperBus ? "Gripper CAN definitions" : "Driver CAN definitions",
        fw + " · JSON and DBC", "JSON", protocol + ".json", {protocol, modes:gripperBus ? ["gripper"] : ["current","position","velocity"]});
      push(3, "STEP files", "CAD · Main branch", "View files", cad+"STEP%20files");
      if (grip) {
        push(3, "Printable parts", (p.key === "msg" ? "3MF" : "STL") + " · Main branch", "View files", cad+"Print%20files");
        push(3, "Robot models", "URDF and MuJoCo", "View models",
          p.key === "msg" ? cad+"msg_description" : github+"robot_descriptions/releases/tag/v"+p.models);
      }
      if (grip) push(4, driver.title + " driver manual", tag, "Read", guide);
    } else {
      push(1,"Control board firmware", "PlatformIO source · Robot " + tag, "View source",
        p.repo+"/tree/"+tag+"/PAROL6%20control%20board%20main%20software", {notes:rel,guide:manual+"board/08-firmware/"});
      push(2,"PAROL6 Python API", "v"+p.python, "Installation", manual+"programming/02-python-api/installation/");
      push(2,"Commander", "Desktop application · Main branch", "View source", github+"PAROL-commander-software",
        {guide:manual+"gui/commander/installation/"});
      push(3,"Printable parts", "STL · Main branch", "View files",cad+"STL");
      push(3,"Mounting plates", "STEP · Main branch", "View files",cad+"STL/mounting%20plates");
      push(3,"Robot models","URDF and MuJoCo · v"+p.models,"View models",
        github+"robot_descriptions/blob/v"+p.models+"/guides/parol6.md");
      push(4,"Assembly instructions","PDF · Main branch","View files",cad+"Building%20instructions");
    }
    push(4, p.title+" manual", (grip ? "Gripper V" + p.docs : tag), "Read", manual);
    push(4, "All releases", "Release history and older files", "Browse", p.source+"/releases");
    return files;
  }
  function fileRow(file) {
    const row = el("li", "rc-file");
    const badge = el("span", "rc-glyph");
    badge.append(icon(file.type));
    const label = el("div", "rc-name", file.name);
    label.append(el("small", "", file.note));
    const actions = el("div", "rc-actions");
    if (file.guide) actions.append(link("Guide",file.guide));
    if (file.notes) actions.append(link("Release notes",file.notes));
    if (file.pip) {
      const pip = copy("Copy install command",() => file.pip);
      pip.title = file.pip;
      actions.append(pip);
      label.append(el("code","",file.pip));
    }
    if (file.bin) {
      const details = el("details");
      const sha = el("code","",file.bin.sha256);
      details.append(el("summary","","SHA-256"), sha, link("firmware.json",file.bin.manifest));
      label.append(details);
    }
    if (file.modes) {
      for (const mode of file.modes) actions.append(link("DBC · "+mode,file.protocol+"-"+mode+".dbc"));
    }
    actions.append(link(file.action,file.href,file.bin ? "download" : "open", file.bin ? "rc-main" : "rc-action"));
    row.append(badge,label,actions);
    return row;
  }

  function downloads() {
    const files = records();
    const filters = el("div","rc-filters");
    filters.setAttribute("role","group");
    filters.setAttribute("aria-label","File type");
    const list = el("ul","rc-list");
    const count = el("span","rc-count");
    count.setAttribute("role","status");
    const narrow = el("select","rc-type");
    narrow.setAttribute("aria-label","File type");
    for (const t of types) narrow.add(new Option(t,t));
    narrow.onchange = () => { filter = narrow.value; refresh(); };
    function refresh() {
      narrow.value = filter;
      [...filters.querySelectorAll("button")].forEach((b,i) => b.setAttribute("aria-pressed",types[i] === filter));
      const rows = files.filter(f => filter === types[0] || filter === f.type);
      list.replaceChildren(...rows.map(fileRow));
      count.textContent = rows.length + (rows.length === 1 ? " item" : " items");
      save();
    }
    for (const t of types) filters.append(button(t,"",() => {filter = t; refresh();}));
    filters.append(narrow,count);
    content.append(filters);
    if (configuration.boot === "no" && r.bootloader?.startsWith("required"))
      content.append(el("div","rc-notice","This release requires a bootloader. Your configuration says it is missing. See the bootloader guide."));
    if (/not (run|tested)/i.test(r.hardware))
      content.append(el("div","rc-notice",p.title + " has no recorded gripper test on V" + r.version + ". Review compatibility before updating."));
    content.append(list);
    refresh();
  }

  function compatibility(initial) {
    const split = el("div","rc-split");
    const controlsPanel = el("div","rc-config");
    const result = el("div","rc-results");
    result.setAttribute("aria-live","polite");
    function refresh() {
      save();
      const rows = window.srCompatibility(p,r,state());
      result.replaceChildren();
      for (const row of rows) {
        const part = el("div","rc-result");
        const tag = el("span","rc-status",row.status);
        tag.dataset.status = row.status;
        part.append(tag,el("strong","",row.label),el("p","",row.note));
        result.append(part);
      }
    }
    function select(key,label,values,defaultValue) {
      const choice = initial[key] ?? defaultValue;
      controlsPanel.append(field(key,label, [["","Not sure"], ...values.map(x=>[x,x])],choice,refresh));
    }
    const driver = product(p.driver);
    const grip = driver && driver !== p;
    controlsPanel.append(releaseField());
    select("board",grip ? "Gripper revision" : "Board revision",r.boards,r.boards[0]);
    if (driver) controlsPanel.append(field("boot","Bootloader installed",
      [["","Not sure"],["yes","Yes"],["no","No"]],initial.boot || "",refresh));
    const allRules = driver ? driver.releases.concat(p.releases) : p.releases;
    function choices(key) {
      return Array.from(new Set(allRules.flatMap(a => [a[key]?.max, a[key]?.min, a[key]?.partial]).filter(Boolean)));
    }
    if (driver) select("py","Python library",choices("python"),p.python);
    else {
      const box = el("label","rc-field","Python API");
      const input = el("input");
      input.name = "py";
      input.type = "text";
      input.placeholder = "e.g. 0.9.1";
      input.maxLength = 14;
      input.value = /^[\d.]{0,14}$/.test(initial.py) ? initial.py : p.python;
      input.oninput = refresh;
      controls.set("py",input);
      box.append(input);
      controlsPanel.append(box);
    }
    if (r.gui) select("gui","Motor GUI",choices("gui"),p.releases[0].gui.min);
    controlsPanel.append(link("Full compatibility table",p.manual+p.docs+"/appendix/compatibility/","open"));
    if (driver) controlsPanel.append(el("small","","Earlier firmware versions are listed in the full table."));
    split.append(controlsPanel,result);
    content.append(split,el("p","rc-foot","Supported means the combination is documented. Unverified means the manual does not establish support or a test is missing."));
    refresh();
  }
  function render(initial = {}) {
    controls.clear();
    [...selector.children].forEach((b,i) => b.setAttribute("aria-pressed",items[i] === p));
    content.replaceChildren();
    menu();
    if (checking) compatibility(initial);
    else downloads();
  }
  host.replaceChildren(selector,content);
  if ((query.has("for") && query.get("for") !== p.key) || (query.has("fw") && query.get("fw") !== r.version)) {
    const warning = el("div","rc-notice","This product or release isn't listed. Choose a product above to view its current release.");
    content.append(warning);
    for (const b of selector.children) b.addEventListener("click",() => {
      if (content.contains(warning)) render();
    },{once:true});
    return;
  }
  configuration = Object.fromEntries(query);
  render(configuration);
})();
