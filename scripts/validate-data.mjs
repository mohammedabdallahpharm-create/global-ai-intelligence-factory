import fs from "node:fs";
import Ajv from "ajv";
import addFormats from "ajv-formats";

const ajv = new Ajv({allErrors:true,strict:false});
addFormats(ajv);
const collections = {
  sources:["source","source_id"],
  claims:["claim","claim_id"],
  entities:["entity","entity_id"],
  relationships:["relationship","relationship_id"],
  signals:["signal","signal_id"],
  impacts:["impact","impact_id"]
};
const data = {};
const ids = {};
let errors = 0;
for (const [collection,[schemaName,idField]] of Object.entries(collections)) {
  const schema = JSON.parse(fs.readFileSync(`schemas/${schemaName}.schema.json`,"utf8"));
  const validate = ajv.compile(schema);
  const rows = JSON.parse(fs.readFileSync(`data/${collection}.json`,"utf8"));
  if (!Array.isArray(rows)) { console.error(`FAIL ${collection} must be an array`); errors++; continue; }
  data[collection] = rows;
  ids[collection] = new Set();
  rows.forEach((row,i)=>{
    if (!validate(row)) { console.error(`FAIL ${collection}[${i}]`,validate.errors); errors++; }
    if (ids[collection].has(row[idField])) { console.error(`FAIL duplicate ${idField}: ${row[idField]}`); errors++; }
    ids[collection].add(row[idField]);
  });
}
const has=(collection,id)=>ids[collection]?.has(id)??false;
for (const c of data.claims??[]) {
  if (!has("entities",c.subject_entity_id)) { console.error(`FAIL claim ${c.claim_id}: missing subject entity`); errors++; }
  for (const id of c.source_refs??[]) if (!has("sources",id)) { console.error(`FAIL claim ${c.claim_id}: missing source ${id}`); errors++; }
}
for (const e of data.entities??[]) for (const id of e.claim_refs??[]) if (!has("claims",id)) { console.error(`FAIL entity ${e.entity_id}: missing claim ${id}`); errors++; }
for (const r of data.relationships??[]) {
  for (const id of [r.source_entity_id,r.target_entity_id]) if (!has("entities",id)) { console.error(`FAIL relationship ${r.relationship_id}: missing entity ${id}`); errors++; }
  if (r.source_entity_id===r.target_entity_id) { console.error(`FAIL relationship ${r.relationship_id}: self-edge`); errors++; }
  for (const id of r.claim_refs??[]) if (!has("claims",id)) { console.error(`FAIL relationship ${r.relationship_id}: missing claim ${id}`); errors++; }
}
for (const s of data.signals??[]) {
  for (const id of s.claim_refs??[]) if (!has("claims",id)) { console.error(`FAIL signal ${s.signal_id}: missing claim ${id}`); errors++; }
  for (const id of s.entity_refs??[]) if (!has("entities",id)) { console.error(`FAIL signal ${s.signal_id}: missing entity ${id}`); errors++; }
}
for (const i of data.impacts??[]) for (const id of i.claim_refs??[]) if (!has("claims",id)) { console.error(`FAIL impact ${i.impact_id}: missing claim ${id}`); errors++; }
if(errors){console.error(`Validation failed: ${errors} issue(s)`);process.exit(1);}
console.log("Validation passed: schemas, unique IDs and cross-references are valid.");
