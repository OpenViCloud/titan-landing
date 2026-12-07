// Joins the written sentences with the shapes of the contract into what the page shows in one language
// (titan-ops features/public-site/design.md#api-reference).
import { API, idempotencyErrors, idempotencyKey, ids, pathNotes } from './words.js';

const IDEMPOTENCY_HEADER = 'Idempotency-Key';

const needsKey = (shape) => shape.params.some((param) => param.name === IDEMPOTENCY_HEADER);

const pretty = (value) => (typeof value === 'string' ? value : JSON.stringify(value, null, 2));

function curlOf(op, shape) {
  if (op.request?.curl !== undefined) return op.request.curl;
  const path = op.path.replace(/\{(\w+)\}/g, (placeholder, name) => ids[name] ?? placeholder);
  const query = new URLSearchParams(op.request?.query ?? {}).toString();
  const method = op.method === 'GET' ? '' : `-X ${op.method} `;
  const lines = [`curl ${method}"${API}${path}${query === '' ? '' : `?${query}`}"`];
  if (op.anonymous !== true) lines.push('-H "Authorization: Bearer $OPENVICLOUD_TOKEN"');
  if (needsKey(shape)) lines.push(`-H "${IDEMPOTENCY_HEADER}: $(uuidgen)"`);
  if (op.request?.body !== undefined) {
    lines.push('-H "Content-Type: application/json"');
    lines.push(`-d '${JSON.stringify(op.request.body, null, 2)}'`);
  }
  return lines.join(' \\\n  ');
}

function paramsOf(op, shape, lang) {
  const params = shape.params.map((param) => {
    let note = op.params?.[param.name] ?? pathNotes[param.name];
    if (param.name === IDEMPOTENCY_HEADER) note = idempotencyKey;
    return { name: param.name, type: param.type, in: param.in, required: param.required, note: note?.[lang] ?? '' };
  });
  for (const [name, extra] of Object.entries(op.extraQuery ?? {})) {
    params.push({ name, type: extra.type, in: 'query', required: false, note: extra.note[lang] });
  }
  // The header first: it is the one a reader of a create must not miss.
  return [...params.filter((param) => param.in === 'header'), ...params.filter((param) => param.in !== 'header')];
}

function bodyOf(op, shape, lang) {
  return (shape.body ?? []).map((field) => ({
    name: field.name,
    type: field.type,
    required: field.required || (op.alsoRequired ?? []).includes(field.name),
    nullable: false,
    note: op.body?.[field.name]?.[lang] ?? '',
  }));
}

function fieldsOf(op, shape, lang) {
  if (op.fields === undefined) return [];
  return shape.response.fields.map((field) => ({
    name: field.name,
    type: field.type,
    required: false,
    nullable: field.nullable,
    note: op.fields[field.name]?.[lang] ?? '',
  }));
}

function sectionOf(op, shapes, lang) {
  const shown = {
    id: op.id,
    title: op.title[lang],
    hero: op.hero === true,
    intro: op.intro[lang],
    method: op.method,
    path: op.path,
    params: [],
    body: [],
    fields: [],
    errors: (op.errors ?? []).map(([status, code, note]) => [status, code, note[lang]]),
    curl: undefined,
    responses: [],
    samples: op.samples ?? [],
  };
  if (op.object !== undefined) {
    shown.fields = fieldsOf(op, shapes[op.object], lang);
    shown.samples = [['JSON', pretty(op.example)]];
  }
  if (op.method === undefined) return shown;

  const shape = shapes[`${op.method} ${op.path}`];
  shown.params = paramsOf(op, shape, lang);
  shown.body = bodyOf(op, shape, lang);
  shown.fields = fieldsOf(op, shape, lang);
  if (needsKey(shape)) {
    const shared = idempotencyErrors.map(([status, code, note]) => [status, code, note[lang]]);
    shown.errors = [...shown.errors, ...shared].sort((a, b) => a[0] - b[0]);
  }
  shown.curl = curlOf(op, shape);
  shown.responses = (op.responses ?? []).map(([label, value]) => [label, value === null ? null : pretty(value)]);
  return shown;
}

export function buildPage(sections, shapes, lang) {
  return sections.map((section) => ({
    id: section.id,
    title: section.title[lang],
    ops: section.ops.map((op) => sectionOf(op, shapes, lang)),
  }));
}
