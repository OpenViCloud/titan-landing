---
title: Use the API
description: Call the OpenViCloud API directly with curl and an API token — create a network and a VM, retry a create safely, wait for the VM, delete it, and read errors.
---

The CLI and the Terraform provider call the same public API that you can call yourself. This page walks through it with `curl`: it creates a network and a VM, waits for the VM to run, then deletes both.

## Before you start

- The base URL is `https://api.openvicloud.com`. Routes for the resources of your account start with `/v1/tenant/`.
- You need an API token. Create one on the [API tokens](/docs/guides/api-tokens/) page; it starts with `ovc_`.
- The OpenAPI spec at [https://api.openvicloud.com/swagger/v1/swagger.json](https://api.openvicloud.com/swagger/v1/swagger.json) describes the routes with the fields of their requests and answers. Of the error answers it lists only `401`: the errors that carry a `code` are not in it yet (see [Errors](#errors) below), nor are a few query parameters. You can open it in any OpenAPI tool or generate a client from it.

Set the token and the base URL once in your shell:

```bash
export OPENVICLOUD_TOKEN=ovc_...
API=https://api.openvicloud.com
```

The ids, addresses and dates in the answers below come from a test account. Yours will be different: wherever a command sets an id, put the id your own request returned.

## Pick a cluster, a size and a template

The list of clusters and the list of sizes need no token:

```bash
curl -s "$API/v1/clusters"
```

```text
[{"id":"singapore01","name":"Singapore 01"}]
```

```bash
curl -s "$API/v1/vm-offerings"
```

```text
[{"id":"s","name":"Small","vcpu":1,"memoryMb":2048,"pricePerHour":170},{"id":"m","name":"Medium","vcpu":2,"memoryMb":4096,"pricePerHour":320},{"id":"l","name":"Large","vcpu":4,"memoryMb":8192,"pricePerHour":640},{"id":"xl","name":"Extra Large","vcpu":8,"memoryMb":16384,"pricePerHour":1280}]
```

`pricePerHour` is in VND. The templates of a cluster need your token:

```bash
curl -s "$API/v1/templates?clusterId=singapore01" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text
[{"id":"0a5e0000-0000-4000-8000-000000000002","name":"Ubuntu-22.04-Standard","description":"Ubuntu 22.04 LTS general purpose","os":"ubuntu/22.04","diskGb":25}]
```

## Create a network

```bash
KEY=$(uuidgen)
curl -s -w '\nHTTP %{http_code}\n' -X POST "$API/v1/tenant/networks" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \
  -H "Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "api-demo", "clusterId": "singapore01"}'
```

```text
{"networkId":"980fdcdc-1893-4ff6-8d1d-afcac0434dae"}
HTTP 202
```

A request that creates something must carry an `Idempotency-Key` header with a new value for each new resource; `uuidgen` makes one. The answer is `202` with the id of the new resource only: the network is created in the background. Read it again every 15 to 30 seconds until its `status` is `Created`: a VM can only be created in a `Created` network. After `Creating`, the network can show `Pending` or `Unknown` for a while as the infrastructure finishes. If `requestFailureReason` is not `null`, the create gave up and it says why. In any state other than `Created` the network cannot be used:

```bash
NETWORK_ID=980fdcdc-1893-4ff6-8d1d-afcac0434dae
curl -s "$API/v1/tenant/networks/$NETWORK_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text
{"id":"980fdcdc-1893-4ff6-8d1d-afcac0434dae","name":"api-demo","clusterId":"singapore01","cidr":"10.251.28.0/24","gateway":"10.251.28.1","externalId":"net-980fdcdc-1893-4ff6-8d1d-afcac0434dae","status":"Created","requestFailureReason":null,"requestFailedAt":null,"defaultIngressPolicy":"Deny","defaultEgressPolicy":"Allow","createdAt":"2026-12-05T10:16:30.120477+00:00","publicIpv6Subnet":null}
```

## Create a VM

```bash
TEMPLATE_ID=0a5e0000-0000-4000-8000-000000000002
KEY=$(uuidgen)
curl -s -w '\nHTTP %{http_code}\n' -X POST "$API/v1/tenant/vms" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \
  -H "Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d "{\"name\": \"api-demo\", \"networkId\": \"$NETWORK_ID\", \"vmOfferingId\": \"s\", \"templateId\": \"$TEMPLATE_ID\"}"
```

```text
{"vmId":"bb2f02a8-2d66-413f-accf-d4210af26bf7"}
HTTP 202
```

### Retry a create safely

If the connection drops before you get the answer, send exactly the same request again, with the same `KEY`, within 24 hours. You get the first answer back and no second VM is created. Here the command above is sent a second time:

```bash
curl -s -w '\nHTTP %{http_code}\n' -X POST "$API/v1/tenant/vms" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \
  -H "Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d "{\"name\": \"api-demo\", \"networkId\": \"$NETWORK_ID\", \"vmOfferingId\": \"s\", \"templateId\": \"$TEMPLATE_ID\"}"
```

```text
{"vmId":"bb2f02a8-2d66-413f-accf-d4210af26bf7"}
HTTP 202
```

The same key with a different body is refused with `422` and the code `IDEMPOTENCY_KEY_REUSED`.

## Wait for the VM

```bash
VM_ID=bb2f02a8-2d66-413f-accf-d4210af26bf7
curl -s "$API/v1/tenant/vms/$VM_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text
{"id":"bb2f02a8-2d66-413f-accf-d4210af26bf7","name":"api-demo","status":"Running","ipAddress":"10.251.28.2","networkId":"980fdcdc-1893-4ff6-8d1d-afcac0434dae","vmOfferingId":"s","templateId":"0a5e0000-0000-4000-8000-000000000002","clusterId":"singapore01","diskSizeGb":0,"userData":null,"createdAt":"2026-12-05T10:16:33.301866+00:00","publicIpv6Address":null,"requestFailureReason":null,"requestFailedAt":null,"stopTimeoutSeconds":120,"restoredFromBackup":false}
```

Read the VM again every 15 to 30 seconds while its `status` is `Creating`. `Running` or `Ready` means the VM is up. If the create gave up, `requestFailureReason` is not `null` and says why; the `status` is then `Failed`, or another state when the VM had already been made on the cluster. Every state is explained on [VM states](/docs/concepts/vm-states/).

A network and a VM can be read one at a time by id. Volumes, volume snapshots, VM snapshots and firewall rules cannot: read the list (`/v1/tenant/volumes`, `/v1/tenant/volumes/{volumeId}/snapshots`, `/v1/tenant/vms/{vmId}/snapshots`, `/v1/tenant/networks/{networkId}/firewall-rules`) and find the id in it.

## Delete the VM and the network

```bash
curl -s -w '\nHTTP %{http_code}\n' -X DELETE "$API/v1/tenant/vms/$VM_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text

HTTP 202
```

The VM shows `Deleting`, then `Deleted`. Once it is `Deleted`, delete the network:

```bash
curl -s -w '\nHTTP %{http_code}\n' -X DELETE "$API/v1/tenant/networks/$NETWORK_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text

HTTP 202
```

## Errors

An error answer carries a `code`. Tell errors apart by the `code`, not by the sentence beside it (`title`, or `message` for the two account states below). For example:

```json
{"status":422,"title":"Idempotency-Key already used with a different request body.","code":"IDEMPOTENCY_KEY_REUSED"}
```

The ones you meet first when calling the API directly:

| HTTP | Code | Meaning |
|---|---|---|
| 401 | — | The token is missing, mistyped, expired or deleted. The answer has no body. |
| 400 | `IDEMPOTENCY_KEY_REQUIRED` | A create request has no `Idempotency-Key` header. |
| 422 | `IDEMPOTENCY_KEY_REUSED` | The key was already used for a request with a different body. Use a new key. |
| 409 | `IDEMPOTENCY_IN_PROGRESS` | The first request with this key is still running. Wait a moment, then send the same request with the same key. |
| 403 | `TENANT_PENDING_APPROVAL` | Your account is waiting for approval: you can read but not create or change anything yet. |
| 403 | `TENANT_SUSPENDED` | Your account is suspended: you can read but not change anything. |

More codes, by resource, are on [Error codes](/docs/concepts/error-codes/).
