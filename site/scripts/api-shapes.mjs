// Writes src/api-reference/shapes.json: for each operation of the public contract, the names, types and required fields
// the API reference shows (titan-ops features/public-site/design.md#api-reference). The site's image is built from
// site/ alone, so the page cannot read ../api/ itself. scripts/sync-spec.sh runs this after copying a new contract.
// Usage: node scripts/api-shapes.mjs
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const methods = ['get', 'post', 'put', 'patch', 'delete'];
const formats = { guid: 'uuid', 'date-time': 'date-time' };

function resolve(spec, schema) {
  if (schema.$ref !== undefined) return resolve(spec, spec.components.schemas[schema.$ref.split('/').pop()]);
  if (schema.allOf !== undefined && schema.allOf.length === 1) return resolve(spec, schema.allOf[0]);
  if (schema.oneOf !== undefined && schema.oneOf.length === 1) return resolve(spec, schema.oneOf[0]);
  return schema;
}

function typeName(spec, schema) {
  const found = resolve(spec, schema);
  if (found.type === 'array') return `${typeName(spec, found.items)}[]`;
  if (found.type === 'string') return formats[found.format] ?? 'string';
  return found.type ?? 'object';
}

// Nested objects follow their parent: `points[].at`.
function fieldsOf(spec, schema, prefix) {
  const object = resolve(spec, schema);
  const required = object.required ?? [];
  const fields = [];
  for (const [name, property] of Object.entries(object.properties ?? {})) {
    const found = resolve(spec, property);
    const field = {
      name: `${prefix}${name}`,
      type: typeName(spec, property),
      required: required.includes(name),
      nullable: property.nullable === true || found.nullable === true,
    };
    if (found.enum !== undefined) field.values = found.enum;
    fields.push(field);
    if (found.type === 'array') {
      const item = resolve(spec, found.items);
      if (item.properties !== undefined) fields.push(...fieldsOf(spec, item, `${field.name}[].`));
    } else if (found.properties !== undefined) {
      fields.push(...fieldsOf(spec, found, `${field.name}.`));
    }
  }
  return fields;
}

function shapeOf(spec, operation) {
  const params = (operation.parameters ?? []).map((param) => ({
    name: param.name,
    in: param.in,
    type: typeName(spec, param.schema),
    required: param.required === true,
  }));

  let body = null;
  const content = operation.requestBody?.content;
  if (content !== undefined) {
    const media = Object.values(content)[0];
    body = fieldsOf(spec, media.schema, '');
  }

  const status = Object.keys(operation.responses).find((code) => code.startsWith('2'));
  let response = null;
  const answer = operation.responses[status]?.content?.['application/json'];
  if (answer !== undefined) {
    const schema = resolve(spec, answer.schema);
    const array = schema.type === 'array';
    response = { array, fields: fieldsOf(spec, array ? schema.items : schema, '') };
  }
  return { params, body, status, response };
}

export function shapesFromSpec(spec) {
  const shapes = {};
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of methods) {
      if (item[method] !== undefined) shapes[`${method.toUpperCase()} ${path}`] = shapeOf(spec, item[method]);
    }
  }
  return shapes;
}

function main() {
  const spec = JSON.parse(readFileSync(new URL('../../api/openapi-v1.json', import.meta.url), 'utf8'));
  const target = fileURLToPath(new URL('../src/api-reference/shapes.json', import.meta.url));
  writeFileSync(target, `${JSON.stringify(shapesFromSpec(spec), null, 1)}\n`);
  console.log(`api-shapes: ${Object.keys(shapesFromSpec(spec)).length} operations written to ${target}`);
}

if (process.argv[1] !== undefined && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) main();
