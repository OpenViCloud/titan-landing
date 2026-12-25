// The operations of the contract the reference does not write (titan-ops features/public-site/design.md#api-reference).

// Production does not run these yet, and the site describes only what works today
// (titan-ops features/public-site/design.md#docs-scope).
export const excluded = {
  'GET /v1/tenant/topups': 'top-up',
  'POST /v1/tenant/topups': 'top-up',
  'POST /v1/tenant/function-secrets/{name}/versions': 'function',
  'GET /v1/tenant/function-secrets': 'function',
  'POST /v1/tenant/function-secrets': 'function',
  'DELETE /v1/tenant/function-secrets/{name}': 'function',
  'GET /v1/tenant/functions': 'function',
  'POST /v1/tenant/functions': 'function',
  'GET /v1/tenant/functions/{functionId}': 'function',
  'DELETE /v1/tenant/functions/{functionId}': 'function',
  'POST /v1/tenant/functions/{functionId}/deploy': 'function',
  'GET /v1/tenant/functions/{functionId}/logs': 'function',
  'GET /v1/tenant/functions/{functionId}/versions': 'function',
  'POST /v1/tenant/functions/{functionId}/versions': 'function',
  'POST /v1/tenant/functions/{functionId}/key': 'function',
  'DELETE /v1/tenant/functions/{functionId}/key': 'function',
  'GET /v1/tenant/functions/{functionId}/hostnames': 'function',
  'POST /v1/tenant/functions/{functionId}/hostnames': 'function',
  'DELETE /v1/tenant/functions/{functionId}/hostnames/{hostnameId}': 'function',
  'GET /v1/function-clusters': 'function',
  'GET /v1/function-runtimes': 'function',
  'GET /v1/function-sizes': 'function',
};
