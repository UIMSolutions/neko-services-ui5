const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const manifest = require("../webapp/manifest.json");
const router = require("../cf/xs-app.json");
const read = file => fs.readFileSync("webapp/" + file, "utf8");

test("serve the UI5 runtime locally with authenticated routes", () => {
  assert.match(read("index.html"), /src="resources\/sap-ui-core.js"/);
  assert.ok(read("index.html").includes(manifest["sap.app"].id));
  assert.equal(router.authenticationMethod, "route");
  for (const route of router.routes) {
    assert.equal(route.authenticationType, "xsuaa");
    if (route.destination) assert.equal(route.csrfProtection, true);
  }
  assert.equal(router.routes.at(-1).localDir, "dist");
  assert.ok(!router.routes.filter(r => r.destination).some(r => new RegExp(r.source).test("/admin")));
});

function moduleFrom(path, deps, globals = {}) {
  let exported;
  const sap = {ui: {define: (_, factory) => { exported = factory(...deps); }}};
  vm.runInNewContext(read(path), {sap, ...globals});
  return exported;
}

test("display queue lifecycle and byte counts", () => {
  const f = moduleFrom("model/formatter.js", []);
  assert.equal(f.statusState("deadLettered"), "Error");
  assert.equal(f.statusState("active"), "Success");
  assert.equal(f.statusState("unknown"), "None");
  assert.equal(f.bytes("1536"), "1.5 KB");
});

test("OData metadata and batch use the intended destination", () => {
  const source = manifest["sap.app"].dataSources.mainService;
  assert.equal(source.settings.odataVersion, "4.0");
  assert.match(read(source.settings.localUri), /EntityContainer/);
  const path = new URL(source.uri, "https://example.org/").pathname;
  assert.equal(path, "/odata/v4/event-mesh/");
  for (const suffix of ["$metadata", "$batch"]) {
    assert.equal(router.routes.find(r => new RegExp(r.source).test(path + suffix)).destination, "neko-services");
  }
});
