/* Search the released manuals. Build links and highlights with DOM nodes, never HTML from an index. */
(function () {
  "use strict";
  const manuals = window.srManuals, engine = window.srSearch;
  const header = document.querySelector(".md-header__inner");
  if (!header || !manuals || !engine) return;
  const root = new URL("../", document.currentScript.src);
  const home = new URL(root.protocol === "file:" ? "index.html" : "./", root);
  const paths = {
    search: "M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
    book: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14",
    right: "M4 12h16m-7-7 7 7-7 7",
    close: "m6 6 12 12M6 18 18 6",
  };
  function el(name, cls, text) {
    const node = document.createElement(name);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function icon(name) {
    const box = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    box.setAttribute("viewBox", "0 0 24 24");
    box.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(box.namespaceURI, "path");
    path.setAttribute("d", paths[name]);
    box.append(path);
    return box;
  }
  function button(cls, label, action) {
    const b = el("button", cls, label);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }
  function shortcut(e) {
    if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey) && !e.altKey) return true;
    return e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey &&
      !e.target.closest("input,textarea,select,[contenteditable]");
  }
  // Use one header control on the homepage, Develop and the Motor GUI guide.
  const dialog = el("dialog", "ms-dialog");
  dialog.setAttribute("aria-label", "Search all manuals");
  const host = el("div", "ms-panel");
  host.setAttribute("role", "search");
  host.setAttribute("aria-label", "All manuals");
  const trigger = button("ms-header", "", openSearch);
  trigger.setAttribute("aria-label", "Search all manuals");
  trigger.setAttribute("aria-keyshortcuts", "Control+k Meta+k");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.title = "Search all manuals";
  const hint = el("kbd", "ms-key", /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K");
  trigger.append(icon("search"), el("span", "", "Search all manuals"), hint);
  header.insertBefore(trigger, header.querySelector(".md-header__source"));

  const input = el("input", "ms-input");
  // Point incoming #manual-search links at the field so fragment navigation keeps focus.
  input.id = "manual-search";
  input.type = "search";
  input.maxLength = 100;
  input.placeholder = "Search all manuals";
  input.setAttribute("aria-label", "Search all manuals");
  input.autofocus = true;
  input.autocomplete = "off";
  input.spellcheck = false;
  const bar = el("div", "ms-bar");
  const clear = button("ms-clear", "Clear", () => reset(true));
  clear.setAttribute("aria-label", "Clear search");
  const close = button("ms-close", "", () => dialog.close());
  close.setAttribute("aria-label", "Close search");
  close.append(icon("close"));
  bar.append(icon("search"), input, clear, close);
  const tools = el("div", "ms-tools"), products = el("div", "ms-products");
  products.setAttribute("role", "group");
  products.setAttribute("aria-label", "Filter by product");
  const archive = el("label", "ms-archive"), versions = el("select");
  versions.setAttribute("aria-label", "Manual version");
  archive.append(icon("book"), versions);
  tools.append(products, archive);
  const starter = el("div", "ms-starter");
  starter.append(el("span", "", "Try"));
  for (const word of ["Calibration", "CAN ID", "Homing", "Parameter 105"]) {
    starter.append(button("ms-sample", word, () => {
      reset(false);
      input.value = word;
      request();
      input.focus();
    }));
  }
  const status = el("div", "ms-status");
  status.setAttribute("role", "status");
  const facts = el("div", "ms-facts");
  const list = el("div", "ms-hits");
  const more = button("ms-more", "Show more matches", () => renderNext(true));
  const results = el("div", "ms-results");
  results.append(status, facts, list, more);
  const body = el("div", "ms-body");
  body.append(tools, starter, results);
  host.append(bar, body);
  dialog.append(host);
  document.body.append(dialog);

  const cache = new Map(), filterButtons = new Map();
  const pageSize = 10;
  let active, selection, timer, tick = 0, result, shown;
  const asked = new URLSearchParams(location.search);
  function setProduct(product, version) {
    active = product;
    for (const [key, b] of filterButtons) b.setAttribute("aria-pressed", String(key === active));
    versions.replaceChildren();
    if (active) {
      active.packs.forEach((pack, i) => {
        versions.add(new Option((i ? "Version " : "Latest · ") + pack.version, pack.version));
      });
      if (active.packs.some(p => p.version === version)) versions.value = version;
    }
    archive.hidden = !active || active.packs.length < 2;
    selection = active ? active.packs[versions.selectedIndex] : null;
  }
  for (const product of [null, ...manuals]) {
    const b = button("ms-filter", product ? product.title : "All products", event => {
      setProduct(product);
      request();
      if (event.detail && !input.value) input.focus({preventScroll: true});
    });
    filterButtons.set(product, b);
    products.append(b);
  }
  versions.onchange = () => {
    selection = active.packs[versions.selectedIndex];
    request();
  };
  function reset(focus) {
    input.value = "";
    setProduct(null);
    request();
    if (focus) input.focus();
  }

  function openSearch() {
    if (!dialog.open) {
      if (document.querySelector("dialog[open]")) return;
      dialog.showModal();
      request();
    }
    input.focus({preventScroll: true});
    input.select();
  }
  dialog.addEventListener("click", e => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) reset(false);
  });

  function load(product, pack) {
    const file = pack.file;
    if (cache.has(file)) return cache.get(file);
    const promise = new Promise((resolve, reject) => {
      const tag = el("script");
      tag.src = new URL("assets/manual-search/" + file, root).href;
      tag.onload = () => {
        try {
          const [rows, info] = window.srManualPacks[file];
          resolve({product, info, index: engine.prepare(product, pack, rows, info)});
          delete window.srManualPacks[file];
        } catch (e) { reject(e); }
        tag.remove();
      };
      tag.onerror = () => { tag.remove(); reject(new Error("Missing index " + product.key)); };
      document.head.append(tag);
    });
    cache.set(file, promise);
    promise.catch(() => cache.delete(file));
    return promise;
  }

  function highlight(node, text, tokens, excerpt) {
    // The ranker only returns letters, digits, # and underscores. Limit alternatives for pasted queries.
    if (!tokens.length) { node.textContent = text; return; }
    const match = new RegExp("(?<![\\p{L}\\d_])(?:" + tokens.slice(0, 20).join("|") +
      ")(?![\\p{L}\\d_])", "giu");
    if (excerpt) {
      const position = text.toLowerCase().indexOf(input.value.trim().toLowerCase());
      const pos = position >= 0 ? position : tokens.length === 1 ? text.search(match) : 0;
      const start = pos > 64 ? text.lastIndexOf(" ", pos - 44) + 1 : 0;
      const end = start + 188;
      const cut = text.length > end ? Math.max(start + 143, text.lastIndexOf(" ", end)) : end;
      text = (start ? "… " : "") + text.slice(start, cut).trim() + (text.length > end ? "…" : "");
    }
    let previous = 0;
    for (const m of text.matchAll(match)) {
      node.append(text.slice(previous, m.index), el("mark", "", m[0]));
      previous = m.index + m[0].length;
    }
    node.append(text.slice(previous));
  }

  function address(product, pack, loc) {
    return product.base ? product.base + pack.version + "/" + loc : new URL(loc, home).href;
  }
  function card(row) {
    const link = el("a", "ms-hit");
    link.href = address(row.product, row.pack, row.loc);
    const info = el("div", "ms-info");
    info.append(el("strong", "", row.product.title));
    if (row.product.base) {
      const old = row.pack !== row.product.packs[0];
      info.append(el("span", old ? "ms-version ms-old" : "ms-version",
        (old ? "Archived · " : "") + "v" + row.pack.version));
    }
    if (row.page !== row.title) info.append(el("span", "ms-parent", row.page));
    const title = el("div", "ms-title"), body = el("div", "ms-copy");
    highlight(title, row.title, result.terms);
    if (row.answer) {
      const {id, symbol} = row.answer;
      const pos = row.text.indexOf(symbol);
      const start = row.text.lastIndexOf(" " + id + " ", pos);
      const excerpt = start >= 0 ? row.text.slice(start + 1, pos) : row.text.slice(Math.max(0, pos - 80));
      highlight(body, excerpt, result.terms, true);
    } else {
      highlight(body, row.text, result.terms, true);
    }
    link.append(info, title, body, icon("right"));
    return link;
  }
  function renderNext(focus) {
    const start = shown;
    for (const row of result.rows.slice(start, start + pageSize)) {
      list.append(card(row));
      shown++;
    }
    more.hidden = shown >= result.rows.length;
    if (focus) list.children[start]?.focus();
  }

  function showFacts(data, query) {
    const groups = new Map();
    for (const {info, product} of data) {
      const p = engine.lookup(info, query);
      if (!p) continue;
      const key = JSON.stringify([p.id, p.symbol, p.title, p.detail, p.python]);
      if (!groups.has(key)) {
        const panel = el("section", "ms-answer");
        const label = el("div", "ms-info");
        label.append(el("strong", "", "Parameter " + p.id), el("code", "", p.symbol));
        if (p.python) label.append(el("code", "", "Python · " + p.python));
        panel.append(label, el("div", "ms-title", p.title), el("div", "ms-copy", p.detail));
        const links = el("div", "ms-links");
        panel.append(links);
        facts.append(panel);
        groups.set(key, links);
      }
      const link = el("a", "", product.title + " · V" + info.version);
      link.href = address(product, product.packs[0], p.location);
      link.append(icon("right"));
      groups.get(key).append(link);
    }
  }

  function request(debounce = false) {
    const query = input.value.trim(), id = ++tick;
    clearTimeout(timer);
    const searching = !!query;
    clear.hidden = !searching && !active;
    starter.hidden = searching || !!active;
    results.hidden = !searching;
    body.scrollTop = 0;
    const url = new URL(location.href);
    if (!dialog.open && url.hash === "#manual-search") url.hash = "";
    for (const [k,v] of [["q",query], ["product",active?.key],
      ["version",active && selection !== active.packs[0] && selection.version]]) {
      if (v) url.searchParams.set(k, v); else url.searchParams.delete(k);
    }
    try { history.replaceState(history.state, "", url); } catch (_) { /* restricted file preview */ }
    list.replaceChildren();
    facts.replaceChildren();
    more.hidden = true;
    if (!searching) return;
    status.textContent = "Searching manuals…";
    timer = setTimeout(async () => {
      const choices = active ? [active] : manuals;
      const packs = await Promise.allSettled(choices.map(p => load(p, selection || p.packs[0])));
      if (id !== tick) return;
      const data = packs.filter(p => p.status === "fulfilled").map(p => p.value);
      const missing = choices.filter((_, i) => packs[i].status === "rejected");
      result = engine.find(data.map(d => d.index), query);
      shown = 0;
      const n = result.rows.length;
      status.textContent = !data.length ? "" : (result.correction ? "Showing “" + result.correction + "” · " : "") +
        (n ? n + (n === 1 ? " matching page" : " matching pages") : "No results. Try a command name or a shorter phrase.");
      if (active && !n) status.append(button("ms-sample", "Search all products", () => {
        setProduct(null); request();
      }));
      if (missing.length) {
        status.append(el("span", "", " Couldn’t load " + missing.map(p => p.title).join(", ") + ". "),
          button("ms-sample", "Retry", () => request()));
      }
      showFacts(data, query);
      renderNext(false);
    }, debounce ? 85 : 0);
  }

  input.addEventListener("input", () => request(true));
  document.addEventListener("keydown", e => {
    if (e.isComposing) return;
    if (shortcut(e)) {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape" && dialog.open) {
      e.preventDefault();
      dialog.close();
    } else if (e.target === input && e.key === "Enter") {
      (facts.querySelector("a") || list.firstElementChild)?.click();
    } else if (host.contains(e.target) && (e.key === "ArrowDown" || e.key === "ArrowUp") &&
               (e.target === input || e.target.closest(".ms-hit, .ms-links a"))) {
      e.preventDefault();
      const links = [input, ...host.querySelectorAll(".ms-links a, .ms-hit")];
      const next = links.indexOf(e.target) + (e.key === "ArrowUp" ? -1 : 1);
      links[Math.max(0, Math.min(links.length - 1, next))].focus();
    }
  });
  setProduct(manuals.find(p => p.key === asked.get("product")) || null, asked.get("version"));
  input.value = (asked.get("q") || "").slice(0, input.maxLength);
  if (location.hash === "#manual-search" || input.value || active) openSearch();
  window.addEventListener("hashchange", () => {
    if (location.hash === "#manual-search") openSearch();
  });
})();
