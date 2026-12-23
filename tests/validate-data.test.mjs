import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateDataset } from "../scripts/validate-data.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gaif-validator-"));
  fs.cpSync(root, dir, { recursive: true, filter: source => !source.includes("node_modules") && !source.includes(".git") });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function write(dir, collection, value) {
  fs.writeFileSync(path.join(dir, "data", collection + ".json"), JSON.stringify(value, null, 2));
}
const now = "2026-12-23T00:00:00Z";
const source = {source_id:"SRC-1",title:"Primary source",publisher:"Publisher",url:"https://example.org/report",source_type:"GOVERNMENT",captured_at:now};
const entity = {entity_id:"ENT-1",canonical_name:"Example Org",entity_type:"ORGANIZATION",geography_ids:["USA"],domain_ids:["GOV_POLICY"],claim_refs:[],created_at:now,updated_at:now};
const claim = {claim_id:"CLM-1",statement:"Example organization announced a research program.",subject_entity_id:"ENT-1",related_entity_ids:["ENT-2"],evidence_status:"VERIFIED",evidence:[{source_ref:"SRC-1",locator:"page 2",excerpt:"The organization announced the program.",relationship:"SUPPORTS",snapshot_sha256:"a".repeat(64)}],created_at:now,observed_at:now,reviewed_at:now,reviewer:"Human reviewer"};

test("empty starter registries pass", t => {
  assert.deepEqual(validateDataset(fixture(t)), []);
});
test("malformed null rows return errors instead of crashing", t => {
  const dir=fixture(t); write(dir,"claims",[null]);
  assert.ok(validateDataset(dir).some(e=>e.includes("expected a JSON object")));
});
test("VERIFIED claims require reviewer and review timestamp", t => {
  const dir=fixture(t); write(dir,"sources",[source]); write(dir,"entities",[entity]);
  write(dir,"claims",[{...claim,reviewer:null,reviewed_at:null,related_entity_ids:[]}]);
  assert.ok(validateDataset(dir).some(e=>e.includes("VERIFIED requires evidence, reviewer and reviewed_at")));
});
test("unknown geography and unsafe source URL are rejected", t => {
  const dir=fixture(t); write(dir,"sources",[{...source,url:"javascript:alert(1)"}]);
  write(dir,"entities",[{...entity,geography_ids:["XXX"]}]);
  const errors=validateDataset(dir);
  assert.ok(errors.some(e=>e.includes("unknown geography XXX")));
  assert.ok(errors.some(e=>e.includes("URL must use http or https")));
});
test("relationship evidence must identify both endpoints and be VERIFIED", t => {
  const dir=fixture(t); write(dir,"sources",[source]);
  write(dir,"entities",[entity,{...entity,entity_id:"ENT-2",canonical_name:"Other Org"}]);
  write(dir,"claims",[{...claim,related_entity_ids:[],evidence_status:"UNVERIFIED"}]);
  write(dir,"relationships",[{relationship_id:"REL-1",source_entity_id:"ENT-1",target_entity_id:"ENT-2",relationship_type:"PARTNERED_WITH",claim_refs:["CLM-1"],evidence_status:"VERIFIED",created_at:now}]);
  const errors=validateDataset(dir);
  assert.ok(errors.some(e=>e.includes("does not identify both endpoints")));
  assert.ok(errors.some(e=>e.includes("VERIFIED supporting claims")));
});
test("invalid relationship dates, duplicate entities and missing merge targets fail", t => {
  const dir=fixture(t);
  write(dir,"entities",[{...entity,record_status:"MERGED"},{...entity,entity_id:"ENT-2"}]);
  write(dir,"relationships",[{relationship_id:"REL-1",source_entity_id:"ENT-1",target_entity_id:"ENT-2",relationship_type:"PARTNERED_WITH",claim_refs:[],evidence_status:"UNVERIFIED",valid_from:"2026-12-31",valid_to:"2026-01-01",created_at:now}]);
  const errors=validateDataset(dir);
  assert.ok(errors.some(e=>e.includes("duplicate canonical name")));
  assert.ok(errors.some(e=>e.includes("MERGED requires merged_into_entity_id")));
  assert.ok(errors.some(e=>e.includes("valid_to precedes valid_from")));
});
