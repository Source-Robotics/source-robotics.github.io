/* Same ranker in the browser and the offline regression tests. No HTML or network operations. */
(function () {
  "use strict";
  const terms = text => text.toLowerCase().match(/#?[\p{L}\d_]+/gu) || [];
  const fold = text => terms(text).join(" ");
  const synonyms = new Map([
    ["estop", "emergency stop"], ["e stop", "emergency stop"], ["emergency stop", "e stop"],
    ["bom", "bill of materials"], ["zeroing", "homing"], ["pid tuning", "tuning"],
    ["antiwindup", "anti windup"], ["ssg48", "ssg 48"], ["serial", "uart"]
  ]);

  function prepare(product, pack, rows, info = null) {
    const parents = new Map(), titles = new Set();
    for (const [loc, title] of rows) {
      if (!loc.includes("#")) parents.set(loc, title);
      for (const word of terms(title)) if (/^[a-z]{5,32}$/.test(word)) titles.add(word);
    }
    const records = rows.map(([loc, title, text]) => {
      const path = loc.split("#")[0], page = parents.get(path) || title;
      const heading = fold(title);
      const parent = fold(page);
      const can = loc.startsWith("reference/can/") && text.match(/^ID (\d+)(?:host|driver|\s)/);
      const code = can ? " 0x" + Number(can[1]).toString(16).padStart(2, "0") : "";
      const region = fold(text) + code;
      return {product, pack, loc, path, title, page, text, heading, parent, region,
        words: new Set(terms(heading + " " + parent + " " + region + " " + product.title))};
    });
    return {records, titles, info};
  }

  // At most one edit or adjacent transposition. Never "correct" a command, ID or numeric value.
  function near(a, b) {
    if (a.length > b.length) return near(b, a);
    if (b.length - a.length > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
    return a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }

  function score(r, phrase, tokens) {
    if (!tokens.every(w => r.words.has(w))) return 0;
    let n = r.heading === phrase ? 430 : 1;
    const contains = (str, s) => (" " + str + " ").includes(" " + s + " ");
    if (contains(r.heading, phrase)) n += 180;
    if (contains(r.parent, phrase)) n += 35;
    if (contains(r.region, phrase)) n += 45;
    if (r.heading === phrase && !r.loc.includes("#")) n += 125;
    if (fold(r.product.title) === phrase && r.heading === phrase) n += 200;
    if (r.path.endsWith("/" + phrase + "/")) n += 620;
    if (r.loc.includes("troubleshooting") && !phrase.includes("troubleshoot")) n *= .52;
    for (const term of tokens) {
      if (contains(r.heading, term)) n += 50;
      if (contains(r.parent, term)) n += 10;
      if (contains(fold(r.product.title), term)) n += 15;
    }
    if (r.loc.includes("release-notes")) n *= .25;
    if (r.loc.startsWith("reference/") && /[_#]|0x[\da-f]/.test(phrase)) n += 22;
    return n;
  }

  function find(indexes, input) {
    const query = fold(input).replace(/^0x([\da-f])$/, "0x0$1");
    if (!query) return {rows: [], terms: [], correction: ""};
    const best = new Map();
    function collect(phrase, weight) {
      const tokens = terms(phrase);
      for (const index of indexes) {
        const answer = lookup(index.info, phrase);
        for (const row of index.records) {
          const points = answer?.location === row.loc ? 2000 : score(row, phrase, tokens) * weight;
          if (!points) continue;
          const key = row.product.key + "/" + row.path;
          if (!best.has(key) || best.get(key).points < points) {
            const hit = answer?.location === row.loc ? {...row, answer} : row;
            best.set(key, {row: hit, points});
          }
        }
      }
    }
    collect(query, 1);
    const alias = synonyms.get(query);
    if (alias) collect(alias, .75);
    let correction = "";
    if (!best.size && /^[a-z]{5,32}$/.test(query)) {
      outer: for (const {titles} of indexes) {
        for (const word of titles) {
          if (near(query, word)) {
            correction = word;
            collect(word, .8);
            break outer;
          }
        }
      }
    }
    const rows = [...best.values()].sort((a, b) => b.points - a.points ||
      a.row.title.length - b.row.title.length).map(x => x.row);
    return {rows, terms: [...new Set(terms([query, alias, correction].join(" ")))], correction};
  }

  function lookup(facts, query) {
    const name = fold(query);
    if (!facts || !name) return null;
    return facts.parameters.find(p => [p.symbol.toLowerCase(), p.python?.toLowerCase(), "parameter " + p.id,
      "param " + p.id, fold(p.title)].includes(name)) || null;
  }

  const api = {prepare, find, lookup};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.srSearch = api;
})();
