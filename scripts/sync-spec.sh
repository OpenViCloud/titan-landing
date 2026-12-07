#!/bin/bash
# Copies the public API contract api/openapi-v1.json from one commit of OpenViCloud/titan-control-plane and records that
# commit in api/SOURCE, then regenerates the shapes of the API reference. The site's label and reference checks read it
# (site/src/scripts/labels.test.js, api-reference.test.js); CI never fetches the contract.
# Usage: scripts/sync-spec.sh <titan-control-plane commit, tag or branch>
set -euo pipefail
ref=${1:?usage: scripts/sync-spec.sh <titan-control-plane commit, tag or branch>}
cd "$(dirname "$0")/.."
sha=$(gh api "repos/OpenViCloud/titan-control-plane/commits/$ref" --jq .sha)
gh api "repos/OpenViCloud/titan-control-plane/contents/api/openapi-v1.json?ref=$sha" \
  -H "Accept: application/vnd.github.raw" > api/openapi-v1.json
echo "$sha" > api/SOURCE
node site/scripts/api-shapes.mjs
echo "api/openapi-v1.json synced from OpenViCloud/titan-control-plane@$sha; mention it in the pull request"
