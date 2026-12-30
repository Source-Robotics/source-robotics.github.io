/* Evaluate only what the manual actually states. A documented version isn't a bench result. */
(function () {
  "use strict";
  function compare(a, b) {
    const x = a.split(".").map(Number), y = b.split(".").map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const diff = (x[i] || 0) - (y[i] || 0);
      if (diff) return diff;
    }
    return 0;
  }
  function software(rule, value) {
    const valid = /^\d{1,4}(?:\.\d{1,4}){1,2}$/.test(value);
    if (!valid) return "Unverified";
    if (rule.partial && compare(value, rule.partial) === 0) return "Partial";
    if (compare(value, rule.min) < 0 || (rule.max && compare(value, rule.max) > 0)) return "Unverified";
    return "Supported";
  }
  function evaluate(p, r, fields) {
    const rows = [];
    function add(label, status, note) { rows.push({label, status, note}); }
    const listed = r.boards.includes(fields.board);
    const untested = /not (?:run|tested)/i.test(r.hardware);
    add(p.driver && p.driver !== p.key ? "Gripper" : "Control board",
      listed && !untested ? "Supported" : "Unverified",
      untested ? "The manual lists " + r.boards.join(" and ") + " but records no gripper test on V" + r.version + "."
        : "The manual lists " + r.hardware + ".");
    if (r.bootloader) {
      const required = r.bootloader.startsWith("required");
      const status = !required ? "Unverified" : fields.boot === "no" ? "Incompatible" :
        fields.boot === "yes" ? "Supported" : "Unverified";
      add("Bootloader", status, required ? "Firmware V" + r.version + " requires the bootloader." : r.bootloader);
    }
    function check(label, rule, value) {
      const status = software(rule, value);
      const range = rule.max ? rule.min + " to " + rule.max : rule.min + " or newer";
      const feature = rule.note.match(/\((.+)\)$/);
      let note = (status === "Partial" ? "For all features, use " : "Documented range: ") + range + ".";
      if (feature) note += " " + feature[1].split("; ").map(s => s[0].toUpperCase() + s.slice(1)).join(". ") + ".";
      add(label, status, note);
    }
    check(p.driver ? "Python library" : "Python API", r.python, fields.py);
    if (r.gui) check("Motor GUI", r.gui, fields.gui);
    if (!p.driver) {
      add("Board firmware", "Reference", r.firmware);
      add("Commander", "Reference", r.commander);
      add("Gripper options", "Reference", r.grippers);
    }
    return rows;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = {evaluate, software};
  else window.srCompatibility = evaluate;
})();
