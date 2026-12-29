const test = require("node:test");
const assert = require("node:assert/strict");
const search = require("../docs/javascripts/search-core.js");
const data = search.prepare({title: "STEPFOC"}, {}, [
  ["reference/can/limits/", "Limits", ""],
  ["reference/can/limits/#send_limits", "Send_Limits", "ID 20 · host → driver · 8 bytes"],
  ["reference/can/limits/#other", "Other command", "Send_Limits"],
  ["reference/can/parameters/", "Parameters", "PARAM_VEL_ANTI_WINDUP (105)"],
  ["support/troubleshooting/#calibration", "Calibration", "failed"],
  ["appendix/firmware-release-notes/", "Calibration", "old versions"],
  ["setup/calibration/", "Motor parameters and calibration", "find the encoder offset"],
  ["setup/tuning/#anti-windup", "Anti-windup", ""],
  ["setup/current/", "Iq", "the current"],
  ["reference/uart/#iq", "#Iq", ""],
]);
const lookup = q => search.find([data], q);
test("exact technical terms, no substring or fuzzy match on a number or command", () => {
  for (const q of ["Send_Limits", "send_limits", "0x14"]) {
    assert.equal(lookup(q).rows[0].title, "Send_Limits");
    assert.equal(lookup(q).rows.length, 1);
  }
  assert.equal(lookup("PARAM_VEL_ANTI_WINDUP").rows[0].title,"Parameters");
  assert.equal(lookup("#Iq").rows[0].title, "#Iq");
  assert.equal(lookup("Iq").rows[0].title, "Iq");
  for (const q of ["send_limts", "0x15", "10", "0x1", "I", "###", ""]) assert.deepEqual(lookup(q).rows, []);
});
test("prefer current setup pages and tolerate an ordinary word transposition", () => {
  assert.equal(lookup("calibration").rows[0].path, "setup/calibration/");
  assert.equal(lookup("calibraiton").correction, "calibration");
  assert.equal(lookup("antiwindup").rows[0].title, "Anti-windup");
});
test("keep exact parameter matches separate from other releases", () => {
  const p = {id: 105, symbol: "PARAM_VEL_ANTI_WINDUP", title: "Speed loop anti-windup"};
  for (const term of ["Parameter 105","param 105",p.symbol,p.title]) {
    assert.deepEqual(search.lookup({parameters:[p]},term),p);
  }
  assert.equal(search.lookup(null,"Parameter 105"), null);
  assert.equal(search.lookup({parameters:[p]},"Parameter 10"),null);
  const enc = {symbol:"PARAM_ENCAL_TAKE", python:"PARAM_ENCODER_TABLE_TAKE", id:102, title:"Encoder table"};
  assert.equal(search.lookup({parameters:[enc]}, enc.python).id, 102);
});
test("take the parameter table above a passing mention on the same page", () => {
  const rows = [["parameters/#79","What is in force","parameter 105"],
    ["parameters/#speed","Speed loop","PARAM_VEL_ANTI_WINDUP"]];
  const parameters = [{id:105, title:"Anti-windup", symbol:"PARAM_VEL_ANTI_WINDUP",location:"parameters/#speed"}];
  const index = search.prepare({title:"STEPFOC"}, {}, rows, {parameters});
  assert.equal(search.find([index], "parameter 105").rows[0].loc, "parameters/#speed");
});
