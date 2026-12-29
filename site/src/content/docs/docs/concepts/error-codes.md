---
title: Error codes
description: The error codes you may see when using the OpenViCloud portal or API, what they mean and what to do.
---

When a request is refused, OpenViCloud returns a JSON body with a `code` field, for example `VM_QUOTA_EXCEEDED`. A console connection refused after it has opened closes instead, with close code 4000 + the HTTP status (for example 4422) and the code as the close reason. The tables below list the codes you may see, grouped by topic.

## Account and requests

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `VALIDATION_ERROR` | 400 | The data you sent is not valid, for example a name is too long, a required field is missing, or a text holds [something we refuse](#text-we-refuse). | Read the `title` field to see which field is wrong, fix it and send again. |
| `REQUEST_TOO_LARGE` | 413 | The body of the request is larger than the API accepts. | Send less data in one request. |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | An API request that creates a resource is missing the `Idempotency-Key` header. | Add the `Idempotency-Key` header with a new value for each create. |
| `IDEMPOTENCY_KEY_REUSED` | 422 | You reused an old `Idempotency-Key` for a request with different content. | Use a new key. |
| `IDEMPOTENCY_IN_PROGRESS` | 409 | A request with the same `Idempotency-Key` is being processed. | Wait a moment, then send exactly that request again, with the same key. |
| `REQUEST_IN_PROGRESS` | 409 | Two identical writes reached the platform at the same moment. No request you send returns it today: a request repeated while the first one still waits (a double click on **Delete**, for example) is answered like the first request. | Nothing to do. Reload the page to see the result. |
| `TENANT_PENDING_APPROVAL` | 403 | Your account is waiting for approval. You cannot create or change anything yet. | Wait for OpenViCloud to approve it. |
| `TENANT_SUSPENDED` | 403 | Your account is suspended. You cannot change anything. | — |
| `TENANT_NAME_TAKEN` | 409 | The name a new account gets (your username, or your email when there is none) already belongs to another account, so no account was made for you. | — |
| `NOT_A_MEMBER` | 403 | You do not belong to any account. | Sign in with an account that has one, or [sign up](/docs/guides/sign-up/). |
| `INTERNAL_ERROR` | 500 | A system error. | Try again in a few minutes. If it keeps failing, contact us and quote the code in `title`. |

These two account states (`TENANT_PENDING_APPROVAL`, `TENANT_SUSPENDED`) are returned with a body of `code` and `message`; unlike the other codes on this page, there is no `title` field to read.

## Text we refuse

To keep dangerous text out of the platform, a name or any other text you send is refused with `VALIDATION_ERROR` when it holds one of these. The `title` names the field, unless the refused text is the name of a field or a query parameter itself.

- One of the characters `<` `>` `'` `"` `;` `\` `$` `{` `}` `|` `&` `=` or a backtick, two hyphens in a row (`--`), or `/*`.
- A tab, a line break or another control character.
- One of these words standing on its own, in upper or lower case: `select`, `insert`, `update`, `delete`, `drop`, `alter`, `create`, `truncate`, `union`, `exec`, `execute`, `grant`, `revoke`. `update server` is refused; `update-server` is not.

Letters with accents, spaces, dots, hyphens and underscores pass, unless the field has a stricter rule of its own. These are not held to this list: a VM's cloud-init document, a console password, an SSH public key, an API token or a function key you generate yourself, a console ticket, and the values of a function's secrets and environment variables (their names are held to it). They still may not hold a NUL character, and the limits of each field still apply. An `Idempotency-Key` is held to the list, and holds at most 255 characters.

## Clusters, sizes and templates

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `CLUSTER_NOT_FOUND` | 404 | The cluster you chose does not exist. | Choose a cluster from the list. |
| `CLUSTER_UNREACHABLE` | 503 | The cluster could not be reached. | Try again later. |
| `CLUSTER_ERROR` | 503 | The cluster answered with an error. | Try again later. |
| `CLUSTER_UNTRUSTED` | 503 | The cluster refused the connection of OpenViCloud. This is a fault on our side. | Try again later. |
| `CLUSTER_FINGERPRINT_MISMATCH` | 503 | The certificate of the cluster is not the expected one. This is a fault on our side. | Try again later. |
| `VM_OFFERING_NOT_FOUND` | 404 | The VM size you chose does not exist. | Choose another size. |
| `TEMPLATE_NOT_FOUND` | 404 | The template you chose does not exist. | Choose another template. |
| `TEMPLATE_NOT_SYNCED` | 422 | The template is not in the VM's cluster yet. | Choose another template from that cluster's list. |
| `TEMPLATE_UNAVAILABLE` | 422 | The template cannot be used in this cluster for now. | Choose another template, or try again later. |

A console connection that cannot reach the cluster closes with close code `4503` and one of the `503` codes above as the close reason.

## VMs, VM snapshots, SSH and console sessions

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `VM_QUOTA_EXCEEDED` | 422 | You have used up the number of VMs allowed. | Delete some VMs, see [quotas](/docs/concepts/quotas/). |
| `VM_NAME_TAKEN` | 409 | You already have another VM with the same name. | Choose another name. |
| `VM_NOT_FOUND` | 404 | The VM does not exist, or does not belong to your account. | Reload the VM list. |
| `VM_INVALID_STATUS` | 422 | The VM is in a state that does not allow this action. This also happens when you try to open an SSH or console session to a VM that is not Running or Ready, or that has a stop, delete or snapshot waiting, and when you start, stop, delete, snapshot or revert a VM, or attach a volume to it, while a snapshot of it is being created or reverted, and when you change the name or stop timeout of a deleted VM, or add an SSH key to a VM that is not Running, or while another key addition on it is still in progress. | See [VM states](/docs/concepts/vm-states/), and wait for the VM to reach a suitable state. |
| `VM_AGENT_NOT_READY` | 422 | You opened an SSH or console session while the VM is still starting, or while its guest agent is not running; for a console, also while the VM has no user `ubuntu` yet or is too busy to answer in time. | Wait a minute and try again. If it keeps happening on a VM that has been running for a while, check its guest agent over SSH. |
| `VM_SSH_NOT_READY` | 422 | You opened an SSH session while the VM is running but no SSH server is listening on port 22 yet: the VM is still booting, or its SSH server is stopped. | Wait a minute or two and try again. If it keeps happening, check that the SSH server inside the VM is running. |
| `VM_SESSION_LIMIT_REACHED` | 422 | Your account already has 5 SSH or console sessions open. | Close one, then try again. |
| `WEBSOCKET_REQUIRED` | 400 | An SSH or console session route was called as a plain request, not as a websocket. | Open the session from the portal, or with `openvicloud vm ssh`. |
| `CONSOLE_TICKET_INVALID` | 401 | A console connection came with a ticket that is missing, malformed, never issued, already used, older than 30 seconds, for another VM, or got by someone no longer in your account. The portal shows this as "The session could not open." | Connect again: each connection gets a new ticket. |
| `VM_IS_LOAD_BALANCER_BACKEND` | 422 | You tried to delete a VM that a load balancer not yet deleted still sends traffic to. | Remove the VM from the load balancer first. |
| `VM_SNAPSHOT_QUOTA_EXCEEDED` | 422 | The VM already has the maximum number of snapshots. | Delete some of that VM's snapshots. |
| `VM_SNAPSHOT_NOT_FOUND` | 404 | The snapshot does not exist, or does not belong to this VM. | Reload the snapshot list. |
| `VM_SNAPSHOT_INVALID_STATE` | 422 | The snapshot is not ready to be reverted or deleted. | Wait for the action running on the snapshot to finish, then try again. |

## Networks, firewall and IPv6

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `NETWORK_QUOTA_EXCEEDED` | 422 | You have used up the number of networks allowed. | Delete some networks, see [quotas](/docs/concepts/quotas/). |
| `NETWORK_NAME_TAKEN` | 409 | You already have another network with the same name. | Choose another name. |
| `NETWORK_CIDR_OVERLAP` | 422 | The CIDR range you entered overlaps a network you already have. | Choose another CIDR range. |
| `NETWORK_NOT_FOUND` | 404 | The network does not exist, or does not belong to your account. | Reload the network list. |
| `NETWORK_NOT_ACTIVE` | 422 | The network is not created yet, so a VM cannot be attached to it. | Wait for the network to be created, then create the VM. |
| `NETWORK_CLUSTER_MISMATCH` | 422 | The network is in a different cluster from the VM. | Choose a network in the same [cluster](/docs/concepts/cluster/). |
| `NETWORK_NOT_EMPTY` | 422 | The network still has VMs, or still has load balancers that are not deleted, so it cannot be deleted. | Delete the VMs and load balancers on the network first. |
| `NETWORK_INVALID_STATE` | 422 | The network is in a state that does not allow this action, for example it is not created yet. | Wait for the network to be created, then try again. |
| `FIREWALL_QUOTA_EXCEEDED` | 422 | The network already has the maximum number of firewall rules. | Delete some rules on that network. |
| `FIREWALL_NETWORK_NOT_READY` | 422 | The network is not created yet, so firewall rules cannot be added. | Wait for the network to be created, then add the rule. |
| `FIREWALL_RULE_NOT_READY` | 422 | The rule is still being created, so it cannot be deleted. | Wait for the rule to be created, then delete it. |
| `FIREWALL_RULE_INVALID_STATE` | 422 | The rule is in a state where it cannot be deleted. | Reload the page to see the rule's new state. |
| `FIREWALL_RULE_NOT_FOUND` | 404 | The rule does not exist, or belongs to another network. | Reload the rule list. |
| `IPV6_QUOTA_EXCEEDED` | 422 | You have used up the number of networks with public IPv6 enabled. | Delete a network that has public IPv6, or create this network without it. |
| `IPV6_NOT_AVAILABLE` | 422 | The cluster has no public IPv6 available, or no free address range is left in that cluster. | Choose another cluster, or create the network without public IPv6. |

## Volumes and volume snapshots

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `VOLUME_OFFERING_NOT_FOUND` | 404 | The volume type you chose does not exist. | Choose a volume type from the list. |
| `VOLUME_QUOTA_EXCEEDED` | 422 | You have used up the number of volumes allowed. | Delete some volumes, see [quotas](/docs/concepts/quotas/). |
| `VOLUME_NOT_FOUND` | 404 | The volume does not exist, or does not belong to your account. | Reload the volume list. |
| `VOLUME_INVALID_STATE` | 422 | The volume is in a state that does not allow this action, for example deleting a volume still attached to a VM, or attaching, detaching or deleting a volume that a machine outside the portal is using. | Wait for the volume to finish its current action, or detach the volume from the VM first. |
| `VOLUME_HAS_SNAPSHOTS` | 422 | The volume still has snapshots, so it cannot be deleted. | Delete the volume's snapshots first. |
| `VOLUME_CLUSTER_MISMATCH` | 422 | The volume and the VM are in two different clusters. | Choose a VM in the same [cluster](/docs/concepts/cluster/) as the volume. |
| `VOLUME_SNAPSHOT_QUOTA_EXCEEDED` | 422 | The volume already has the maximum number of snapshots. | Delete some of that volume's snapshots. |
| `VOLUME_SNAPSHOT_NOT_FOUND` | 404 | The snapshot does not exist, or does not belong to this volume. | Reload the snapshot list. |
| `VOLUME_SNAPSHOT_INVALID_STATE` | 422 | The snapshot is not ready to be restored or deleted. | Wait for the snapshot to be created, then try again. |

## SSH keys

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `SSH_KEY_EXISTS` | 409 | You already saved this exact key. | Use the key you already have, or generate a new one. |
| `SSH_KEY_NAME_TAKEN` | 409 | You already have another SSH key with this name. | Choose another name. |
| `SSH_KEY_NOT_FOUND` | 404 | The key does not exist, or does not belong to your account. This also happens when you create a VM that refers to an SSH key id like this. | Reload the SSH keys list, see [SSH keys](/docs/guides/ssh-keys/). |
| `SSH_KEY_QUOTA_EXCEEDED` | 422 | You have used up the number of SSH keys allowed. | Delete a key you no longer need, see [quotas](/docs/concepts/quotas/). |
| `VM_KEY_ADDITION_NOT_FOUND` | 404 | The key addition does not exist, or does not belong to that VM or your account. | Reload the VM page, see [add an SSH key to a running VM](/docs/guides/vm/#add-an-ssh-key-to-a-running-vm). |

## API tokens

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `API_TOKEN_NAME_TAKEN` | 409 | You already have another API token with this name. | Choose another name. |
| `API_TOKEN_EXISTS` | 409 | This token value is already registered. | Generate a new token value. |
| `API_TOKEN_NOT_FOUND` | 404 | The token does not exist, or does not belong to your account. Deleting a token twice also gives this. | Reload the API tokens list, see [API tokens](/docs/guides/api-tokens/). |
| `API_TOKEN_QUOTA_EXCEEDED` | 422 | You already have 20 API tokens; expired ones count until deleted. | Delete a token you no longer need. |

## Load balancers

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `LOAD_BALANCER_NOT_FOUND` | 404 | The load balancer does not exist, or does not belong to your account. | Reload the load balancers list. |
| `LOAD_BALANCER_NAME_TAKEN` | 409 | You already have another load balancer with the same name. | Choose another name. |
| `LOAD_BALANCER_QUOTA_EXCEEDED` | 422 | You have used up the number of load balancers allowed. | Delete a load balancer you no longer need, see [quotas](/docs/concepts/quotas/). |
| `LOAD_BALANCER_NEEDS_PUBLIC_IPV6` | 422 | The network you chose does not have public IPv6 enabled. | Choose a network with public IPv6, see [public IPv6](/docs/guides/public-ipv6/). |
| `LOAD_BALANCER_BACKEND_INVALID` | 422 | One of the VMs you chose as a backend is not one of your VMs on that network, or is `Creating`, `Deleting`, `Deleted`, `Failed`, `NotFound` or `Unknown`. | Choose a VM of yours on the same network that is in none of those states. |
| `LOAD_BALANCER_INVALID_STATE` | 422 | The load balancer is in a state that does not allow this action, or the network has no free address left for a new load balancer. | Reload the page to see its current state. |
| `LOAD_BALANCER_VIP_CONFLICT` | 409 | Two load balancers on the same network requested an address at the same instant and were given the same one. | Try again. |

## Functions

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `FUNCTION_NOT_FOUND` | 404 | The function does not exist, does not belong to your account, or was deleted. | Reload the functions list. |
| `INVALID_STATUS` | 422 | The function, or one of its hostnames, is not in a state that allows this now: a deploy or a delete is still running, a hostname is still being added or deleted, the function was deleted, has never been deployed, or is no longer on its cluster. The `title` says what is refused. | Read the function again. If an action is running, wait for it to end, then try again. If the function has never been deployed or is no longer on its cluster, deploy it first. |
| `FUNCTION_VERSION_NOT_FOUND` | 404 | The version does not exist, belongs to another function, or is no longer kept (only the five newest, the running one and the one being deployed are). | Deploy a version from the **Versions** tab, or upload a new one. |
| `FUNCTION_QUOTA_EXCEEDED` | 422 | Your account already has 20 functions. | Delete a function you no longer need. |
| `FUNCTION_INSTANCE_QUOTA_EXCEEDED` | 422 | Deploying this version would make your functions keep more than 10 instances running together. A version keeps instances running with no request through its `minInstances`; the total counts each function's running or deploying version, with this version in place of the running one. The `title` gives the total. | Deploy a version that keeps fewer instances (a lower `minInstances`), or first deploy a version that keeps fewer instances of another function. |
| `FUNCTION_RUNTIME_NOT_USABLE` | 422 | The runtime does not exist, no longer takes new versions, or is not ready where the function runs. | Choose a runtime from the list, or try the deploy again later. |
| `FUNCTION_CODE_INVALID` | 422 | The zip was refused: it cannot be read, has a link, a path outside it or a duplicate path, is over 250 MiB or 20,000 files unzipped, misses the handler's file, or a Go `bootstrap` is not a Linux x86-64 executable. The `title` says which. | Fix the zip and upload again. |
| `FUNCTION_CODE_TOO_LARGE` | 413 | The zip is over 50 MiB. | Make the zip smaller, for example by leaving out files the function does not need. |
| `FUNCTION_ARTIFACT_UNAVAILABLE` | 503 | The store for function code did not answer during the upload or the deploy, or the zip of the version a new version is made from is missing or no longer matches what was uploaded. | Try again in a few minutes. If the zip of an earlier version is the cause, upload the zip again. |
| `FUNCTION_SECRET_NOT_FOUND` | 404 or 422 | `404`: no secret of that name in your account. `422`: a version refers to a secret, or a version of a secret, that does not exist. | Create the secret, or upload a version that refers to an existing one. |
| `FUNCTION_SECRET_EXISTS` | 409 | You already have a secret with this name. | Choose another name, or set a **New value** on the existing one. |
| `FUNCTION_SECRET_IN_USE` | 409 | A running or deploying function reads this secret. The `title` names the functions. | Deploy versions of those functions that do not read it, then delete it. |
| `FUNCTION_SECRET_QUOTA_EXCEEDED` | 422 | Your account already has 50 secrets. | Delete a secret you no longer need. |
| `FUNCTION_LOGS_UNAVAILABLE` | 503 | The log store did not answer. | Try again in a few minutes. Your functions keep running. |
| `FUNCTION_KEY_UNSUPPORTED` | 422 | You asked to lock a function's URL with a key while the runtime of the running version does not check keys, or to deploy a version with such a runtime on a function that has a key. Go does not. | Use a Python or Node.js runtime for a function with a key, or remove the key first. |
| `FUNCTION_KEY_LIMIT` | 422 | The key of this function has been changed the most times it allows (999; failed attempts and removing the key count too). | Create a new function and move your callers to it. |
| `INVALID_FUNCTION_HOSTNAME` | 422 | The hostname is not one you can add: each label is 1 to 63 letters, digits or `-`, and does not start or end with `-`; the name has at least two labels and at most 253 characters, its last label is not only digits, and it is ASCII only (write a name with other letters in its `xn--` form). A wildcard (`*`), `ovc-run.com`, `openvicloud.com` and names under these two are refused too. Upper-case letters and a trailing dot are fine: the hostname is kept in lower case, without the dot. | Use a hostname of your own domain, for example `api.example.com`. |
| `FUNCTION_HOSTNAME_QUOTA_EXCEEDED` | 422 | Your account already has 5 hostnames over all its functions. | Delete a hostname you no longer need. |
| `FUNCTION_HOSTNAME_TAKEN` | 409 | A function, of your account or of another, already has this hostname. | If it is on one of your functions, delete it there and wait until it is gone from the list. Otherwise use another hostname. |
| `FUNCTION_HOSTNAME_NOT_FOUND` | 404 | No hostname with this id is on this function. | Reload the function's hostnames. |

## Invoices

| Code | HTTP | Meaning | What to do |
|----|------|---------|----------------|
| `INVOICE_NOT_FOUND` | 404 | The invoice does not exist, or does not belong to your account. | Reload the invoice list. |
| `INVOICE_INVALID_STATE` | 422 | The invoice has already been paid, so it can no longer be paid from the wallet. | Nothing to do. |
| `INVOICE_WALLET_INSUFFICIENT` | 422 | Your wallet balance is not enough to pay the whole invoice. Nothing was taken. The `title` field says how much is missing. | — |
| `INVOICE_PAYMENT_CONFLICT` | 409 | This payment could not start, or another payment is already being processed. This click did not take any money. | Reload the invoice to see its new state before you click again. |
| `USAGE_PERIOD_EXPIRED` | 422 | You asked for the cost of a month whose first day is more than 90 days ago. Detailed usage is kept for 90 days. | Read that month's invoice instead. |
