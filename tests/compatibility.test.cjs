const test = require("node:test");
const assert = require("node:assert/strict");
const {software, evaluate} = require("../docs/javascripts/compatibility.js");
const rule = {min: "1.24", partial: "1.23", note: "1.24 or newer"};
const driver = {key:"stepfoc", driver:"stepfoc"};
const row = {boards:["v1"], hardware:"v1", version:"112", bootloader:"required", python:rule,
  gui:{min:"0.9.0",partial:"0.8.0",note:"0.9.0 or newer"}};

test("Version comparisons are numeric, bounded and conservative", () => {
  const range = {min:"0.2.6",max:"0.9.1"};
  for (const v of ["0.2.6","0.9.1","0.8.11"]) assert.equal(software(range,v),"Supported");
  for (const v of ["0.10.0","0.2.5","", "1x24","0.9.1b"]) assert.equal(software(range,v),"Unverified");
  assert.equal(software(rule,"1.23"),"Partial");
  assert.equal(software(rule,"1.24"),"Supported");
  assert.equal(software(rule,"1.22"),"Unverified");
});

test("The V112 example distinguishes a missing bootloader from missing features", () => {
  const fields = {board:"v1",boot:"no",py:"1.23",gui:"0.8.0"};
  assert.deepEqual(evaluate(driver,row,fields).map(x=>x.status),["Supported","Incompatible","Partial","Partial"]);
  assert.deepEqual(evaluate(driver,row,{...fields,board:"",boot:"",gui:"0.10.0"}).map(x=>x.status),
    ["Unverified","Unverified","Partial","Supported"]);
});

test("Gripper firmware availability never substitutes for hardware evidence", () => {
  const hardware = "V1.2, V1.1 (not run on 112 yet)";
  const checks = evaluate({key:"msg",driver:"stepfoc"}, {...row,boards:["V1.2"], hardware,gui:null},
    {board:"V1.2",boot:"yes",py:"1.24"});
  assert.deepEqual(checks.map(x=>x.status),["Unverified","Supported","Supported"]);
});
