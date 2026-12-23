import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const collections = {
  sources: ["source", "source_id"],
  claims: ["claim", "claim_id"],
  entities: ["entity", "entity_id"],
  relationships: ["relationship", "relationship_id"],
  signals: ["signal", "signal_id"],
  impacts: ["impact", "impact_id"],
  reviews: ["review", "review_id"],
  conflicts: ["conflict", "conflict_id"]
};

function readJson(file, errors) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) {
    errors.push(`${file}: cannot read valid JSON (${error.message})`);
    return null;
  }
}

export function validateDataset(rootDir = process.cwd()) {
  const errors = [];
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  const data = {};
  const ids = {};

  for (const [collection, [schemaName, idField]] of Object.entries(collections)) {
    const schemaPath = path.join(rootDir, "schemas", `${schemaName}.schema.json`);
    const dataPath = path.join(rootDir, "data", `${collection}.json`);
    const schema = readJson(schemaPath, errors);
    const rows = readJson(dataPath, errors);
    if (!schema || rows === null) continue;
    let validate;
    try { validate = ajv.compile(schema); }
    catch (error) { errors.push(`${schemaPath}: schema compilation failed (${error.message})`); continue; }
    if (!Array.isArray(rows)) {
      errors.push(`data/${collection}.json: expected an array`);
      continue;
    }
    data[collection] = rows;
    ids[collection] = new Set();
    rows.forEach((row, index) => {
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        errors.push(`${collection}[${index}]: expected a JSON object`);
        return;
      }
      if (!validate(row)) errors.push(...(validate.errors ?? []).map(e =>
        `${collection}[${index}] ${e.instancePath || "/"}: ${e.message}`));
      const id = row[idField];
      if (typeof id === "string" && id.length) {
        if (ids[collection].has(id)) errors.push(`${collection}[${index}]: duplicate ${idField} ${id}`);
        ids[collection].add(id);
      }
    });
  }

  const has = (collection, id) => ids[collection]?.has(id) ?? false;
  const claimById = new Map((data.claims ?? []).filter(x => x && typeof x.claim_id === "string").map(x => [x.claim_id, x]));
  const entityById = new Map((data.entities ?? []).filter(x => x && typeof x.entity_id === "string").map(x => [x.entity_id, x]));
  const sourceById = new Map((data.sources ?? []).filter(x => x && typeof x.source_id === "string").map(x => [x.source_id, x]));

  const checkRefs = (owner, field, target, label) => {
    for (const id of Array.isArray(owner?.[field]) ? owner[field] : []) {
      if (!has(target, id)) errors.push(`${label}: missing ${target} reference ${String(id)}`);
    }
  };

  for (const c of data.claims ?? []) {
    if (!c || typeof c !== "object") continue;
    if (!has("entities", c.subject_entity_id)) errors.push(`claim ${c.claim_id}: missing subject entity ${String(c.subject_entity_id)}`);
    checkRefs(c, "related_entity_ids", "entities", `claim ${c.claim_id}`);
    for (const ev of Array.isArray(c.evidence) ? c.evidence : []) {
      if (ev && typeof ev === "object" && !has("sources", ev.source_ref)) errors.push(`claim ${c.claim_id}: missing evidence source ${String(ev.source_ref)}`);
    }
    if (c.evidence_status === "VERIFIED" && (!c.reviewed_at || !c.reviewer || !(c.evidence?.length))) {
      errors.push(`claim ${c.claim_id}: VERIFIED requires evidence, reviewer and reviewed_at`);
    }
  }
  for (const e of data.entities ?? []) {
    if (!e || typeof e !== "object") continue;
    checkRefs(e, "claim_refs", "claims", `entity ${e.entity_id}`);
    if (e.record_status === "MERGED" && !e.merged_into_entity_id) errors.push(`entity ${e.entity_id}: MERGED requires merged_into_entity_id`);
    if (e.merged_into_entity_id && !has("entities", e.merged_into_entity_id)) errors.push(`entity ${e.entity_id}: merge target does not exist`);
  }
  for (const r of data.relationships ?? []) {
    if (!r || typeof r !== "object") continue;
    checkRefs(r, "claim_refs", "claims", `relationship ${r.relationship_id}`);
    for (const id of [r.source_entity_id, r.target_entity_id]) if (!has("entities", id)) errors.push(`relationship ${r.relationship_id}: missing entity ${String(id)}`);
    if (r.source_entity_id === r.target_entity_id) errors.push(`relationship ${r.relationship_id}: self-edge is not allowed`);
    if (r.valid_from && r.valid_to && r.valid_to < r.valid_from) errors.push(`relationship ${r.relationship_id}: valid_to precedes valid_from`);
    const supporting = (r.claim_refs ?? []).map(id => claimById.get(id)).filter(Boolean);
    if (r.evidence_status === "VERIFIED" && (!supporting.length || supporting.some(c => c.evidence_status !== "VERIFIED"))) {
      errors.push(`relationship ${r.relationship_id}: VERIFIED requires only VERIFIED supporting claims`);
    }
    for (const c of supporting) {
      const endpoints = new Set([c.subject_entity_id, ...(c.related_entity_ids ?? [])]);
      if (!endpoints.has(r.source_entity_id) || !endpoints.has(r.target_entity_id)) {
        errors.push(`relationship ${r.relationship_id}: claim ${c.claim_id} does not identify both endpoints`);
      }
    }
  }
  for (const s of data.signals ?? []) {
    if (!s || typeof s !== "object") continue;
    checkRefs(s, "claim_refs", "claims", `signal ${s.signal_id}`);
    checkRefs(s, "entity_refs", "entities", `signal ${s.signal_id}`);
    for (const id of s.claim_refs ?? []) {
      const c = claimById.get(id);
      if (c && ["HYPOTHESIS", "UNVERIFIED"].includes(c.evidence_status)) errors.push(`signal ${s.signal_id}: cannot rely on ${c.evidence_status} claim ${id}`);
    }
  }
  for (const i of data.impacts ?? []) {
    if (!i || typeof i !== "object") continue;
    checkRefs(i, "claim_refs", "claims", `impact ${i.impact_id}`);
  }
  for (const r of data.reviews ?? []) {
    if (!r || typeof r !== "object") continue;
    if (r.record_type === "CLAIM" && !has("claims", r.record_ref)) errors.push(`review ${r.review_id}: missing claim ${r.record_ref}`);
    if (r.record_type === "ENTITY" && !has("entities", r.record_ref)) errors.push(`review ${r.review_id}: missing entity ${r.record_ref}`);
    if (r.record_type === "RELATIONSHIP" && !has("relationships", r.record_ref)) errors.push(`review ${r.review_id}: missing relationship ${r.record_ref}`);
  }
  for (const c of data.conflicts ?? []) {
    if (!c || typeof c !== "object") continue;
    checkRefs(c, "claim_refs", "claims", `conflict ${c.conflict_id}`);
  }

  const geographies = readJson(path.join(rootDir, "config", "geographies.json"), errors);
  const domains = readJson(path.join(rootDir, "config", "research-domains.json"), errors);
  const geographyIds = new Set((geographies?.geographies ?? []).map(x => x.id));
  const domainIds = new Set((domains?.domains ?? []).map(x => x.id));
  for (const e of data.entities ?? []) {
    if (!e || typeof e !== "object") continue;
    for (const id of e.geography_ids ?? []) if (!geographyIds.has(id)) errors.push(`entity ${e.entity_id}: unknown geography ${id}`);
    for (const id of e.domain_ids ?? []) if (!domainIds.has(id)) errors.push(`entity ${e.entity_id}: unknown domain ${id}`);
  }
  for (const s of data.signals ?? []) {
    if (!s || typeof s !== "object") continue;
    for (const id of s.geography_ids ?? []) if (!geographyIds.has(id)) errors.push(`signal ${s.signal_id}: unknown geography ${id}`);
  }
  for (const [id, source] of sourceById) {
    if (typeof source.url === "string" && !/^https?:\/\//i.test(source.url)) errors.push(`source ${id}: URL must use http or https`);
  }
  const edgeKeys = new Set();
  for (const r of data.relationships ?? []) {
    if (!r || typeof r !== "object") continue;
    const key = [r.source_entity_id, r.relationship_type, r.target_entity_id, r.valid_from ?? "", r.valid_to ?? ""].join("|");
    const symmetricTypes = new Set(["PARTNERED_WITH", "RESEARCH_COLLABORATION_WITH", "COMPETES_WITH"]);
    const reverse = [r.target_entity_id, r.relationship_type, r.source_entity_id, r.valid_from ?? "", r.valid_to ?? ""].join("|");
    if (edgeKeys.has(key) || (symmetricTypes.has(r.relationship_type) && edgeKeys.has(reverse))) errors.push(`relationship ${r.relationship_id}: duplicate or reversed duplicate edge`);
    edgeKeys.add(key);
  }
  const canonicalNames = new Map();
  for (const e of data.entities ?? []) {
    if (!e || typeof e.canonical_name !== "string") continue;
    const key = e.canonical_name.trim().toLocaleLowerCase();
    if (canonicalNames.has(key)) errors.push(`entity ${e.entity_id}: duplicate canonical name also used by ${canonicalNames.get(key)}`);
    else canonicalNames.set(key, e.entity_id);
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const errors = validateDataset(process.cwd());
  if (errors.length) {
    for (const error of errors) console.error(`FAIL ${error}`);
    console.error(`Validation failed: ${errors.length} issue(s)`);
    process.exit(1);
  }
  console.log("Validation passed: JSON schemas, referential integrity, evidence rules and controlled vocabularies are valid.");
}
