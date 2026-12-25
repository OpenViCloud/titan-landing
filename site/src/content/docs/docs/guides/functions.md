---
title: Use functions
description: Run your code on a URL or on a schedule without a VM - create a function from a zip, add variables and secrets, deploy a version, go back to an older one, read the logs, and the limits.
---

A function runs your code when its URL is called, or on a schedule, without a VM to manage. Each call runs in its own small virtual machine. Everything is under **Functions** in the left sidebar. The sidebar shows **Functions** only where OpenViCloud runs them; see [known limitations](/docs/known-limitations/).

## Write the function

A function is one zip file. What goes in it depends on the runtime:

| Runtime | The zip holds | Handler |
|---|---|---|
| Python | `main.py` and the libraries it needs, at the root of the zip (`pip install --target .`, built for Linux x86-64) | `main.handler`: the function `handler(event, context)` in `main.py`, not `async` |
| Node.js | `index.mjs` (or `.js`, `.cjs`) and the `node_modules` it needs | `index.handler`: the exported `handler(event, context)`, `async` or not |
| Go | one static Linux x86-64 executable named `bootstrap` (`CGO_ENABLED=0 GOOS=linux GOARCH=amd64`) that calls `function.Start` of [github.com/OpenViCloud/titan-function-runtimes/function](https://github.com/OpenViCloud/titan-function-runtimes) | none |

When the URL is called, the function gets an `event` with `method`, `path`, `query`, `headers` (lower-case names) and `body`, and returns `{statusCode, headers, body}`, or a plain string (sent as `200`, `text/plain`). An error your function throws is answered `500 Internal Server Error`; the error itself goes to the [logs](#read-the-logs), never to the caller. A request body over 6 MiB is answered `413` without calling the function. The full contract is in the [runtimes repository](https://github.com/OpenViCloud/titan-function-runtimes).

A Python example:

```python
def handler(event, context):
    return {"statusCode": 200, "headers": {"content-type": "text/plain"}, "body": "hello " + event["path"]}
```

The zip is read-only when the function runs: write files under `/tmp` only. For Python, add the compiled files to the zip (`python -m compileall .` before zipping): Python cannot write them at run time, so it compiles them again at each start otherwise.

## Create a function

1. Click **Create function**.
2. Fill in **Name**: letters, digits, `-` and `_`, starting with a letter or a digit, at most 100 characters.
3. Choose a **Runtime**. The list only has runtimes that still take new versions.
4. Fill in **Handler**, for example `main.handler` (not asked for Go).
5. Choose **Memory**, from 128 MiB to 2048 MiB, and **Timeout (seconds)**, from 1 to 300.
6. Optionally add **Environment variables** and **Secrets** (see [below](#variables-and-secrets)), and a **Schedule (cron, UTC)**.
7. Choose the zip under **Code (zip)**: at most 50 MiB, at most 250 MiB and 20,000 files once unzipped.
8. Click **Create and deploy**.

The portal creates the function, uploads the zip as its first version, and deploys it. The function shows **Deploying**, then **Active**: its URL then answers. The first deploy of a function takes up to about a minute. If the upload or the deploy fails after the function was created, the function is kept: fix what the message says and click **Create and deploy** again, it uploads to the same function.

The URL of a function is for testing. Every function URL is under the same domain, so a cookie that one function sets for the whole domain also reaches the functions of other customers, and a browser treats a request from one function's page to another function as coming from the same site. Do not use cookies on a function URL to sign users in. The function page in the portal says this under the URL.

A function with no calls for about a minute has no instance running. The next call starts one, which takes a few seconds; calls that follow are answered at once. A function runs at most 10 instances, each answering one request at a time.

## Run on a schedule

Fill in **Schedule (cron, UTC)** with five fields: minute, hour, day of month, month, day of week (`0` to `6`, Sunday is `0`). Each field is `*`, numbers, ranges (`1-5`) and steps (`*/5`); names like `MON` and macros like `@daily` are not accepted. The most often a function can run is once a minute. For example, `0 9 * * 1-5` runs at 09:00 UTC on weekdays.

A scheduled run gets an `event` with `trigger: "cron"`, `schedule` and `scheduledTime`. A run starts a few seconds after its time. A run that is still going when the next one is due makes the next one wait or be skipped: there is never more than one run of a function at a time. A run longer than its timeout is stopped, and the logs say so. A function with a schedule keeps its URL.

## Variables and secrets

**Environment variables** belong to one version. The function reads them as environment variables, and the **Versions** tab shows them as written. Names are letters, digits and `_`, not starting with a digit, at most 128 characters. Names starting with `TITAN_`, and `PORT`, `K_SERVICE`, `K_REVISION`, `K_CONFIGURATION`, are set by the platform and refused.

**Secrets** are for passwords and keys. Create them under **Function secrets**: click **Create secret**, fill in **Name** and **Value**, click **Create secret**. A value is stored encrypted and is never shown again, by the portal or the API. In a function, add a secret under **Secrets**: a variable name, the secret, and **Latest** or a version number. **Latest** is fixed to the newest version when the version is uploaded.

To change a secret's value, click **New value** on its row and click **Save**: this adds a version of the secret. A running function keeps the value it was deployed with. To use the new value, upload a new version of the function (the same zip is fine) and deploy it. The **Used by** column shows which version of which function reads which version of the secret.

A secret that a running or deploying function reads cannot be deleted: the message names the functions (code `FUNCTION_SECRET_IN_USE`). An older version of a function that reads a deleted secret can no longer be deployed.

All variables and secrets of a version are at most 8 KiB together. A secret value is at most 4096 bytes. An account has at most 50 secrets.

## Versions and going back

Each upload makes a new version, numbered 1, 2, 3 and so on. A version never changes: to change the code, the memory, the timeout, the variables, the secrets or the schedule, upload a new version. On the function's page, click **Upload new version**: the form starts from the newest version, with each secret at **Latest**; choose the zip, then click **Upload and deploy**.

The **Versions** tab lists the versions kept, newest first: the five newest, plus the one running and the one being deployed. To go back, click **Deploy** on an older version. Going back to a version that ran before takes a few seconds. Calls keep being answered while a new version is deployed.

## Read the logs

The **Logs** tab shows what your function writes to standard output and standard error, newest first, with the time, the stream (`stdout`, `stderr`, or `titan` for a line the platform writes, such as a run stopped at its timeout) and the version. Choose a **Time range** up to 7 days and click **Refresh**. A line shows up a few seconds after your function writes it. Logs are kept for 7 days.

## Use your own domain

A function can also answer on a hostname of your own, such as `api.example.com`.

1. On the function's page, open the **Domains** tab. The function takes a hostname once a deploy of it has succeeded.
2. Type the hostname and click **Add**.
3. At your DNS provider, add a CNAME record from the hostname to the name in the **CNAME target** column. On Cloudflare, set the record to **DNS only**.
4. The status is **WaitingForDns** until the record is seen, then **WaitingForCertificate** while the certificate is issued, then **Active**: the function answers on `https://` and your hostname. The list refreshes by itself.

A hostname that is not Active within 7 days is removed. Use a name under your domain, such as `api.example.com`: many DNS providers refuse a CNAME record on the domain itself. An account has at most 5 hostnames over all its functions (`FUNCTION_HOSTNAME_QUOTA_EXCEEDED`), and a hostname is on one function only (`FUNCTION_HOSTNAME_TAKEN`).

To remove a hostname, click the delete icon on its row, then **Confirm**. Your CNAME record stays at your DNS provider: remove it there. The CLI (`openvicloud function hostname add`, `list`, `delete`) and Terraform (`openvicloud_function_hostname`) do the same.

## Delete a function

Click the delete icon on its row, or on its page, then click **Confirm**. Its URL and its own hostnames stop answering, and its schedule stops. A function cannot be deleted while a deploy is going on.

## Limits

| What | Limit |
|---|---|
| Functions per account | 20 (`FUNCTION_QUOTA_EXCEEDED`) |
| Secrets per account | 50 (`FUNCTION_SECRET_QUOTA_EXCEEDED`) |
| Memory | 128 to 2048 MiB, in steps of 128 MiB |
| Timeout | 1 to 300 seconds, for calls and for scheduled runs |
| Zip | 50 MiB; 250 MiB and 20,000 files unzipped |
| Variables and secrets of a version | 8 KiB together; a secret value 4096 bytes |
| Instances of a function | 10, each answering one request at a time |
| Request body | 6 MiB |
| Logs | kept 7 days |
| Hostnames of your own domains | 5 per account, over all functions (`FUNCTION_HOSTNAME_QUOTA_EXCEEDED`) |

The error codes are on the [error codes](/docs/concepts/error-codes/#functions) page.
