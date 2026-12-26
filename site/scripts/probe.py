"""Probe a running site: the checks only a served image can answer
(titan-ops features/public-site/user-stories.md#us-site-02 AC-1, AC-2, AC-4, AC-6; titan-ops features/cli/user-stories.md#us-cli-14;
titan-ops features/public-site/design.md#chat-assistant).

Usage: python3 probe.py <base-url>   e.g. http://localhost:8080, https://openvicloud.com
Prints one line per check and a final PROBE_RESULT=PASS|FAIL line; exit code 1 on any failure.
"""
import base64
import hashlib
import re
import sys
import urllib.error
import urllib.request


# Headers stay an HTTPMessage: its get() ignores case. Cloudflare answers with lower-case names over HTTP/2, so a
# plain dict would miss "x-robots-tag" and report a header that is there as absent.
def fetch_bytes(url):
    request = urllib.request.Request(url, headers={"User-Agent": "titan-site-probe"})
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return response.status, response.headers, response.read()
    except urllib.error.HTTPError as error:
        return error.code, error.headers, error.read()


def fetch(url):
    status, headers, body = fetch_bytes(url)
    return status, headers, body.decode("utf-8", "replace")


# The CLI is not served by the site: the install script and the CLI guide take it from the latest release of
# OpenViCloud/titan-cli (titan-ops features/cli/design.md#cli-download).
CLI_RELEASE = "https://github.com/OpenViCloud/titan-cli/releases/latest/download"


def cli_download_checks(base):
    status, _, _ = fetch_bytes(base + "/downloads/cli/SHA256SUMS")
    return [("site serves no CLI download", status == 404, f"/downloads/cli/SHA256SUMS status={status}")]


def install_script_checks(base):
    # The same script on every site: it names the CLI's release, not the site it came from
    # (titan-ops features/cli/design.md#install-script).
    status, headers, script = fetch(base + "/install.sh")
    results = [("install.sh 200", status == 200, f"status={status}")]
    expected = f"release='{CLI_RELEASE}'"
    results.append(("install.sh downloads from the CLI release", expected in script, f"{expected} present={expected in script}"))
    results.append(("install.sh not cached", headers.get("Cache-Control") == "no-cache", f"Cache-Control={headers.get('Cache-Control')}"))
    results.append(("install.sh indexable", headers.get("X-Robots-Tag") is None, f"X-Robots-Tag={headers.get('X-Robots-Tag')}"))
    return results


# titan-ops features/public-site/design.md#landing-spec
def beta_label_checks(base):
    results = []
    for path in ("/", "/vi/"):
        status, _, page = fetch(base + path)
        start = page.find('class="brand"')
        brand = page[start:page.find("</a>", start)] if start != -1 else ""
        shown = '<span class="brand-beta">Beta</span>' in brand
        results.append((f"{path} brand carries the Beta label", status == 200 and shown, f"status={status} label in brand link={shown}"))
    return results


# The chat box is on every page of the site, its data notice, in the page's language, before the input where a
# question is typed (titan-ops features/public-site/design.md#chat-assistant).
CHAT_NOTICE = {"en": "Your questions are stored by OpenViCloud", "vi": "Câu hỏi của bạn được OpenViCloud"}
CHAT_PAGES = {"/": "en", "/vi/": "vi", "/docs/": "en", "/vi/docs/": "vi", "/docs/guides/vm/": "en", "/vi/docs/guides/vm/": "vi",
              "/api-reference/": "en", "/vi/api-reference/": "vi"}


def chat_box_found(page, lang):
    opener = "data-chat-open" in page
    at_notice, at_input = page.find(CHAT_NOTICE[lang]), page.find("data-chat-input")
    ordered = at_notice != -1 and at_input != -1 and at_notice < at_input
    return opener and ordered, f"opener={opener} notice at={at_notice} input at={at_input}"


def chat_box_checks(base):
    results = []
    for path, lang in CHAT_PAGES.items():
        status, _, page = fetch(base + path)
        found, detail = chat_box_found(page, lang)
        results.append((f"{path} has the chat box, notice before the input", status == 200 and found, f"status={status} {detail}"))
    status, _, page = fetch(base + "/missing-page-" + "y" * 8)
    found, detail = chat_box_found(page, "en")
    results.append(("missing page has the chat box, notice before the input", status == 404 and found, f"status={status} {detail}"))
    return results


# One icon on every page, the files served as PNG (titan-ops features/public-site/design.md#brand-icon).
ICON_FILES = ("/favicon.png", "/apple-touch-icon.png")
ICON_PAGES = ("/", "/vi/", "/docs/", "/vi/docs/", "/api-reference/", "/vi/api-reference/")


def icon_checks(base):
    results = []
    for path in ICON_FILES:
        status, headers, body = fetch_bytes(base + path)
        is_png = headers.get("Content-Type") == "image/png" and body.startswith(b"\x89PNG")
        results.append((f"{path} is a PNG", status == 200 and is_png, f"status={status} Content-Type={headers.get('Content-Type')}"))
    pages = [(path, 200) for path in ICON_PAGES] + [("/missing-page-" + "z" * 8, 404)]
    for path, expected in pages:
        status, _, page = fetch(base + path)
        linked = [href for href in ICON_FILES if f'href="{href}"' in page]
        results.append((f"{path} links both icons", status == expected and len(linked) == len(ICON_FILES), f"status={status} linked={linked}"))
    return results


# The same headers on every nginx location, one file of /_astro/ included; the page policy names the hash of every inline
# script the page has (titan-ops architecture/security-headers.md#security-headers).
HEADER_PATHS = ("/", "/vi/", "/docs/", "/docs/guides/vm/", "/api-reference/", "/install.sh", "/config.json", "/favicon.png",
                "/missing-page-" + "h" * 8)
SECURITY_HEADERS = {
    "Strict-Transport-Security": "max-age=31536000",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
}


def inline_script_hashes(page):
    hashes = []
    for attributes, body in re.findall(r"<script\b([^>]*)>(.*?)</script\b[^>]*>", page, re.S | re.I):
        if "src=" not in attributes:
            digest = hashlib.sha256(body.encode()).digest()
            hashes.append(f"'sha256-{base64.b64encode(digest).decode()}'")
    return hashes


def security_header_checks(base):
    results = []
    built = re.search(r'/_astro/[^"]+\.(?:css|js)', fetch(base + "/")[2])
    results.append(("/ names a file of /_astro/", built is not None, f"found={built is not None}"))
    for path in HEADER_PATHS + ((built.group(0),) if built else ()):
        _, headers, body = fetch(base + path)
        wrong = [f"{name}={headers.get(name)}" for name, value in SECURITY_HEADERS.items() if headers.get(name) != value]
        policy = headers.get("Content-Security-Policy") or ""
        scripts = policy.partition("script-src ")[2].partition(";")[0].split()
        unlisted = [value for value in inline_script_hashes(body) if value not in scripts]
        listed = {"'self'", "https://static.cloudflareinsights.com"} <= set(scripts)
        strict = listed and "'unsafe-inline'" not in scripts and "frame-ancestors 'none'" in policy
        rendered = "@" not in policy and "connect-src 'self' http" in policy
        ok = not wrong and strict and rendered and not unlisted
        results.append((f"{path} security headers", ok, f"wrong={wrong} strict={strict} API named={rendered} inline scripts not listed={unlisted}"))
    return results


def main():
    base = sys.argv[1].rstrip("/")
    results = []

    status, headers, home = fetch(base + "/")
    results.append(("home 200", status == 200, f"status={status}"))
    is_landing = "OpenViCloud" in home and 'id="pricing"' in home and '<html lang="en"' in home
    results.append(("home is the English landing", is_landing, f"title, pricing anchor and lang=en present={is_landing}"))
    results.append(("home indexable", headers.get("X-Robots-Tag") is None and 'name="robots"' not in home, f"X-Robots-Tag={headers.get('X-Robots-Tag')}"))

    status, headers, docs = fetch(base + "/docs/")
    results.append(("docs 200", status == 200, f"status={status}"))
    results.append(("docs indexable", headers.get("X-Robots-Tag") is None and 'name="robots"' not in docs, f"X-Robots-Tag={headers.get('X-Robots-Tag')}"))

    status, headers, home_vi = fetch(base + "/vi/")
    is_landing_vi = 'id="pricing"' in home_vi and '<html lang="vi"' in home_vi
    results.append(("Vietnamese landing 200", status == 200 and is_landing_vi, f"status={status} pricing anchor and lang=vi present={is_landing_vi}"))

    status, headers, docs_vi = fetch(base + "/vi/docs/")
    results.append(("Vietnamese docs 200", status == 200 and 'lang="vi"' in docs_vi, f"status={status}"))

    status, headers, missing = fetch(base + "/missing-page-" + "x" * 8)
    results.append(("missing page 404", status == 404, f"status={status}"))
    landing_anchor = 'id="pricing"' in missing
    results.append(("missing page is not the landing", not landing_anchor, f"landing pricing anchor present={landing_anchor}"))
    results.append(("404 not cached", headers.get("Cache-Control") == "no-cache", f"Cache-Control={headers.get('Cache-Control')}"))

    status, _, robots = fetch(base + "/robots.txt")
    results.append(("robots allows all", status == 200 and "Allow: /" in robots and "Disallow: /" not in robots, f"status={status}"))

    status, headers, config = fetch(base + "/config.json")
    results.append(("config.json served", status == 200 and "apiBaseUrl" in config, f"status={status}"))
    results.append(("config.json not cached", headers.get("Cache-Control") == "no-store", f"Cache-Control={headers.get('Cache-Control')}"))

    results.extend(beta_label_checks(base))
    results.extend(icon_checks(base))
    results.extend(chat_box_checks(base))
    results.extend(cli_download_checks(base))
    results.extend(install_script_checks(base))
    results.extend(security_header_checks(base))

    failed = 0
    for name, ok, detail in results:
        print(f"{'PASS' if ok else 'FAIL'}  {name}  ({detail})")
        if not ok:
            failed += 1
    print(f"PROBE_RESULT={'PASS' if failed == 0 else 'FAIL'} checks={len(results)} failed={failed}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
