import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shapesFromSpec } from '../../scripts/api-shapes.mjs';
import { sections, excluded, pending, operations } from '../api-reference/index.js';
import { buildPage } from '../api-reference/render.js';

// The API reference is written by hand in src/api-reference/; names, types and required fields come from the public
// contract (titan-ops features/public-site/design.md#api-reference). These checks cannot tell whether a sentence is true.

const read = (path) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const spec = JSON.parse(read('../../../api/openapi-v1.json'));
const shapes = JSON.parse(read('../api-reference/shapes.json'));
const codePages = {
  en: read('../content/docs/docs/concepts/error-codes.md'),
  vi: read('../content/docs/vi/docs/concepts/error-codes.md'),
};
const languages = ['en', 'vi'];

const keyOf = (op) => `${op.method} ${op.path}`;
const callable = operations.filter((op) => op.method !== undefined);

test('the shape generator reads formats, enums, required fields and nested arrays', () => {
  const tiny = {
    paths: {
      '/v1/things/{thingId}': {
        post: {
          parameters: [{ name: 'thingId', in: 'path', required: true, schema: { type: 'string', format: 'guid' } }],
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/Body' } } } },
          responses: { 401: {}, 202: { content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Thing' } } } } } },
        },
      },
    },
    components: {
      schemas: {
        Body: { type: 'object', required: ['name'], properties: { name: { type: 'string' }, size: { type: 'integer', nullable: true } } },
        Colour: { type: 'string', enum: ['Red', 'Blue'] },
        Part: { type: 'object', properties: { at: { type: 'string', format: 'date-time' } } },
        Thing: {
          type: 'object',
          properties: { colour: { $ref: '#/components/schemas/Colour' }, ids: { type: 'array', items: { type: 'string', format: 'guid' } }, parts: { type: 'array', items: { $ref: '#/components/schemas/Part' } } },
        },
      },
    },
  };
  assert.deepEqual(shapesFromSpec(tiny), {
    'POST /v1/things/{thingId}': {
      params: [{ name: 'thingId', in: 'path', type: 'uuid', required: true }],
      body: [
        { name: 'name', type: 'string', required: true, nullable: false },
        { name: 'size', type: 'integer', required: false, nullable: true },
      ],
      status: '202',
      response: {
        array: true,
        fields: [
          { name: 'colour', type: 'string', required: false, nullable: false, values: ['Red', 'Blue'] },
          { name: 'ids', type: 'uuid[]', required: false, nullable: false },
          { name: 'parts', type: 'object[]', required: false, nullable: false },
          { name: 'parts[].at', type: 'date-time', required: false, nullable: false },
        ],
      },
    },
  });
});

test('shapes.json is what the contract generates today (run node scripts/api-shapes.mjs)', () => {
  assert.deepEqual(shapes, shapesFromSpec(spec));
});

test('every operation of the contract is written, left out with a reason, or still to be written', () => {
  const written = callable.map(keyOf);
  const left = Object.keys(excluded);
  const listed = [...written, ...left, ...pending];
  assert.deepEqual(listed.filter((key, index) => listed.indexOf(key) !== index), [], 'listed twice');
  assert.deepEqual(listed.sort(), Object.keys(shapes).sort());
});

test('only functions and top-ups are left out', () => {
  const wrong = Object.keys(excluded).filter((key) => !/\/(functions|function-secrets|function-clusters|function-runtimes|function-sizes|topups)\b/.test(key));
  assert.deepEqual(wrong, []);
  assert.equal(Object.keys(excluded).length, 19);
});

test('section ids are unique', () => {
  const ids = operations.map((op) => op.id);
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
});

// The shape whose response fields an object section describes, or whose fields an operation adds notes to.
const shapeOf = (op) => shapes[op.method === undefined ? op.object : keyOf(op)];

function unknownNotes(op) {
  const shape = shapeOf(op);
  const known = {
    params: shape.params.filter((param) => param.in !== 'header').map((param) => param.name),
    body: shape.body === null ? [] : shape.body.map((field) => field.name),
    fields: shape.response === null ? [] : shape.response.fields.map((field) => field.name),
  };
  return ['params', 'body', 'fields'].flatMap((part) => Object.keys(op[part] ?? {}).filter((name) => !known[part].includes(name)).map((name) => `${op.id} ${part}.${name}`));
}

test('the note check finds a field the contract does not have (the check can fail)', () => {
  const op = { id: 'x', method: 'POST', path: '/v1/tenant/vms', body: { nmae: {} }, fields: { vmId: {} } };
  assert.deepEqual(unknownNotes(op), ['x body.nmae']);
});

test('every note names a field the operation has', () => {
  const documented = operations.filter((op) => op.method !== undefined || op.object !== undefined);
  assert.deepEqual(documented.flatMap(unknownNotes), []);
});

test('every request body field has a note', () => {
  const missing = callable.flatMap((op) => (shapeOf(op).body ?? []).filter((field) => op.body?.[field.name] === undefined).map((field) => `${op.id} ${field.name}`));
  assert.deepEqual(missing, []);
});

test('the note of a status field names every value the contract has, in both languages', () => {
  const missing = [];
  for (const op of operations) {
    if (op.fields === undefined) continue;
    for (const field of shapeOf(op).response.fields) {
      if (field.values === undefined) continue;
      for (const lang of languages) {
        for (const value of field.values) {
          if (!op.fields[field.name]?.[lang]?.includes(`<code>${value}</code>`)) missing.push(`${op.id} ${field.name} ${lang} ${value}`);
        }
      }
    }
  }
  assert.deepEqual(missing, []);
});

export function unknownCodes(codes, page) {
  return codes.filter((code) => code !== null && !page.includes(`\`${code}\``));
}

const pageErrors = (lang) => buildPage(sections, shapes, lang).flatMap((group) => group.ops).flatMap((op) => op.errors);

test('the code check finds a code the error page does not list (the check can fail)', () => {
  assert.deepEqual(unknownCodes(['VM_NOT_FOUND', 'VM_NOT_FOUNDED', null], 'a `VM_NOT_FOUND` b'), ['VM_NOT_FOUNDED']);
});

test('every error code the reference names is on the error codes page of both languages', () => {
  for (const lang of languages) {
    const codes = [...new Set(pageErrors(lang).map(([, code]) => code))];
    assert.ok(codes.length > 15, `${lang}: ${codes.length}`);
    assert.deepEqual(unknownCodes(codes, codePages[lang]), [], lang);
  }
});

const topLevel = (fields, prefix) => fields.filter((field) => field.name.startsWith(prefix) && !field.name.slice(prefix.length).includes('.')).map((field) => ({ ...field, short: field.name.slice(prefix.length) }));

// Every key of an example object must be a field, and every field must be in the example.
function shapeProblems(value, fields, prefix) {
  if (Array.isArray(value)) return value.flatMap((item) => shapeProblems(item, fields, prefix));
  const expected = topLevel(fields, prefix);
  const problems = [];
  const keys = Object.keys(value).sort();
  const names = expected.map((field) => field.short).sort();
  if (keys.join() !== names.join()) problems.push(`${prefix || '(root)'}: example has ${keys} contract has ${names}`);
  for (const field of expected) {
    if (field.type === 'object[]' && value[field.short] !== undefined) problems.push(...shapeProblems(value[field.short], fields, `${field.name}[].`));
  }
  return problems;
}

test('the example check finds a missing and an extra key (the check can fail)', () => {
  const fields = [{ name: 'a', type: 'string' }, { name: 'p', type: 'object[]' }, { name: 'p[].at', type: 'string' }];
  assert.deepEqual(shapeProblems({ a: '1', p: [{ at: '2' }] }, fields, ''), []);
  assert.equal(shapeProblems({ a: '1', p: [{ att: '2' }] }, fields, '').length, 1);
  assert.equal(shapeProblems({ p: [] }, fields, '').length, 1);
});

test('response examples carry exactly the fields of the contract', () => {
  const problems = [];
  for (const op of operations) {
    const examples = op.method === undefined ? [['200', op.example]] : op.responses ?? [];
    if (op.method === undefined && op.object === undefined) continue;
    const shape = shapeOf(op);
    for (const [label, value] of examples) {
      if (!label.startsWith('2') || value === null) continue;
      if (shape.response === null) problems.push(`${op.id} ${label}: the contract has no response body`);
      else {
        const asList = op.method !== undefined && shape.response.array;
        if (asList !== Array.isArray(value)) problems.push(`${op.id} ${label}: array=${shape.response.array}`);
        problems.push(...shapeProblems(value, shape.response.fields, '').map((problem) => `${op.id} ${label} ${problem}`));
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('each operation shows its success status, and an error example is one of its errors', () => {
  const problems = [];
  const built = new Map(buildPage(sections, shapes, 'en').flatMap((group) => group.ops).map((op) => [op.id, op]));
  for (const op of callable) {
    const labels = (op.responses ?? []).map(([label]) => label);
    if (!labels.some((label) => label.startsWith(shapeOf(op).status))) problems.push(`${op.id}: no ${shapeOf(op).status} example`);
    for (const [label, value] of op.responses ?? []) {
      if (label.startsWith('2')) continue;
      const listed = built.get(op.id).errors.some(([status, code]) => status === value.status && code === value.code);
      if (!listed || String(value.status) !== label) problems.push(`${op.id}: ${label} ${value.code} is not in its errors`);
    }
  }
  assert.deepEqual(problems, []);
});

test('request examples use only fields and query parameters the operation has', () => {
  const problems = [];
  for (const op of callable) {
    const shape = shapeOf(op);
    const body = op.request?.body;
    if (shape.body !== null && body === undefined && op.request?.curl === undefined) problems.push(`${op.id}: no example body`);
    if (body !== undefined) {
      const names = (shape.body ?? []).map((field) => field.name);
      problems.push(...Object.keys(body).filter((name) => !names.includes(name)).map((name) => `${op.id}: body ${name}`));
      problems.push(...(shape.body ?? []).filter((field) => field.required && body[field.name] === undefined).map((field) => `${op.id}: body lacks ${field.name}`));
    }
    const query = [...shape.params.filter((param) => param.in === 'query').map((param) => param.name), ...Object.keys(op.extraQuery ?? {})];
    problems.push(...Object.keys(op.request?.query ?? {}).filter((name) => !query.includes(name)).map((name) => `${op.id}: query ${name}`));
  }
  assert.deepEqual(problems, []);
});

// Query parameters the endpoints read but the contract does not list (titan-ops features/public-api/design.md#public-api-debt).
test('a query parameter outside the contract is one of the known four', () => {
  const known = ['GET /v1/tenant/vms/{vmId}/cost month', 'GET /v1/tenant/billing/summary month', 'GET /v1/tenant/activity limit', 'GET /v1/legal/document lang'];
  const used = callable.flatMap((op) => Object.keys(op.extraQuery ?? {}).map((name) => `${keyOf(op)} ${name}`));
  assert.deepEqual(used.filter((entry) => !known.includes(entry)), []);
});

function textProblems(value, path) {
  if (value === null || typeof value !== 'object') return [];
  if (value.en !== undefined) return languages.filter((lang) => typeof value[lang] !== 'string' || value[lang].trim() === '').map((lang) => `${path}.${lang}`);
  return Object.entries(value).flatMap(([key, child]) => textProblems(child, `${path}.${key}`));
}

test('every sentence exists in English and in Vietnamese', () => {
  assert.deepEqual(textProblems({ en: 'a' }, 'x'), ['x.vi']);
  assert.deepEqual(textProblems(sections, 'sections'), []);
});

test('an operation that needs an Idempotency-Key says so and lists its three errors', () => {
  const create = buildPage(sections, shapes, 'en').flatMap((group) => group.ops).find((op) => op.id === 'create-vm');
  assert.equal(create.params[0].name, 'Idempotency-Key');
  for (const code of ['IDEMPOTENCY_KEY_REQUIRED', 'IDEMPOTENCY_IN_PROGRESS', 'IDEMPOTENCY_KEY_REUSED']) {
    assert.ok(create.errors.some(([, listed]) => listed === code), code);
  }
  assert.match(create.curl, /^curl -X POST "https:\/\/api\.openvicloud\.com\/v1\/tenant\/vms"/);
  assert.match(create.curl, /-H "Idempotency-Key: \$\(uuidgen\)"/);
});

test('every curl command calls its operation, with no placeholder left', () => {
  for (const lang of languages) {
    for (const op of buildPage(sections, shapes, lang).flatMap((group) => group.ops)) {
      if (op.method === undefined) continue;
      const path = op.path.replace(/\{[^}]+\}/g, '[0-9a-z-]+');
      assert.match(op.curl, new RegExp(`https://api\\.openvicloud\\.com${path}`), op.id);
      assert.doesNotMatch(op.curl, /\{[A-Za-z]+Id\}/, op.id);
    }
  }
});

test('both languages show the same operations and the same code', () => {
  const code = (lang) => buildPage(sections, shapes, lang).flatMap((group) => group.ops).map((op) => [op.id, op.curl, op.responses]);
  assert.deepEqual(code('vi'), code('en'));
});
