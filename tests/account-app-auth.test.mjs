import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

function readSource(relativePath) {
    return fs.readFileSync(path.resolve(projectRoot, relativePath), "utf8");
}

async function importEsmSource(relativePath) {
    const source = readSource(relativePath);
    return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
}

const VALID_CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
const VALID_REDIRECT_URI = "http://127.0.0.1:54321/auth/callback";

test("parseAppAuthParams accepts valid RFC 8252 PKCE query parameters", async () => {
    const { parseAppAuthParams, buildAppAuthSuccessUrl, buildAppAuthCancelUrl } = await importEsmSource(
        "src/utils/account/app_auth.js"
    );

    const search =
        `?client_id=jx3box-assistant` +
        `&redirect_uri=${encodeURIComponent(VALID_REDIRECT_URI)}` +
        `&state=${encodeURIComponent("state_abc+123=xyz")}` +
        `&code_challenge=${VALID_CHALLENGE}` +
        `&code_challenge_method=S256`;

    const result = parseAppAuthParams(search);
    assert.equal(result.valid, true);
    assert.equal(result.errorCode, "");
    assert.equal(result.client.clientId, "jx3box-assistant");
    assert.equal(result.client.fallbackName, "魔盒助手");
    assert.deepEqual(result.params, {
        client_id: "jx3box-assistant",
        redirect_uri: VALID_REDIRECT_URI,
        state: "state_abc+123=xyz",
        code_challenge: VALID_CHALLENGE,
        code_challenge_method: "S256",
    });

    assert.equal(
        buildAppAuthSuccessUrl({
            redirect_uri: result.params.redirect_uri,
            code: "code_123+/",
            state: result.params.state,
        }),
        "http://127.0.0.1:54321/auth/callback?code=code_123%2B%2F&state=state_abc%2B123%3Dxyz"
    );

    assert.equal(
        buildAppAuthCancelUrl({
            redirect_uri: result.params.redirect_uri,
            state: result.params.state,
        }),
        "http://127.0.0.1:54321/auth/callback?error=access_denied&state=state_abc%2B123%3Dxyz"
    );
});

test("parseAppAuthParams enforces strict client_id, loopback redirect_uri, state, and PKCE S256 rules", async () => {
    const {
        parseAppAuthParams,
        isValidAppAuthRedirectUri,
        buildAppAuthSuccessUrl,
        buildAppAuthCancelUrl,
    } = await importEsmSource("src/utils/account/app_auth.js");

    const base = {
        client_id: "jx3box-assistant",
        redirect_uri: VALID_REDIRECT_URI,
        state: "valid-state-token",
        code_challenge: VALID_CHALLENGE,
        code_challenge_method: "S256",
    };

    // Boundary ports and challenge lengths
    assert.equal(isValidAppAuthRedirectUri("http://127.0.0.1:1024/auth/callback"), true);
    assert.equal(isValidAppAuthRedirectUri("http://127.0.0.1:65535/auth/callback"), true);
    assert.equal(parseAppAuthParams({ ...base, code_challenge: "a".repeat(43) }).valid, true);
    assert.equal(parseAppAuthParams({ ...base, code_challenge: "A".repeat(128) }).valid, true);

    // Invalid client_id (including prototype keys and duplicates)
    assert.equal(parseAppAuthParams({ ...base, client_id: "" }).errorCode, "invalid_client_id");
    assert.equal(parseAppAuthParams({ ...base, client_id: "unknown-app" }).errorCode, "invalid_client_id");
    assert.equal(parseAppAuthParams({ ...base, client_id: "toString" }).errorCode, "invalid_client_id");
    assert.equal(parseAppAuthParams({ ...base, client_id: "__proto__" }).errorCode, "invalid_client_id");
    assert.equal(
        parseAppAuthParams(
            `?client_id=jx3box-assistant&client_id=evil&redirect_uri=${encodeURIComponent(VALID_REDIRECT_URI)}&state=s&code_challenge=${VALID_CHALLENGE}&code_challenge_method=S256`
        ).errorCode,
        "invalid_client_id"
    );

    // Invalid redirect_uri
    const badRedirects = [
        "",
        "https://127.0.0.1:54321/auth/callback",
        "http://localhost:54321/auth/callback",
        "http://127.0.0.1:80/auth/callback",
        "http://127.0.0.1:1023/auth/callback",
        "http://127.0.0.1:0000/auth/callback",
        "http://127.0.0.1:65536/auth/callback",
        "http://127.0.0.1:99999/auth/callback",
        "http://127.0.0.1:54321/auth/callback?extra=1",
        "http://127.0.0.1:54321/auth/callback#frag",
        "http://127.0.0.1:54321/callback",
        "https://evil.example/auth/callback",
        "javascript:alert(1)",
    ];
    for (const badUri of badRedirects) {
        assert.equal(isValidAppAuthRedirectUri(badUri), false, `expected rejected redirect_uri: ${badUri}`);
        assert.equal(parseAppAuthParams({ ...base, redirect_uri: badUri }).errorCode, "invalid_redirect_uri");
        assert.throws(() => buildAppAuthSuccessUrl({ redirect_uri: badUri, code: "abc", state: "s" }));
        assert.throws(() => buildAppAuthCancelUrl({ redirect_uri: badUri, state: "s" }));
    }

    // Invalid state
    assert.equal(parseAppAuthParams({ ...base, state: "" }).errorCode, "invalid_state");
    assert.equal(parseAppAuthParams({ ...base, state: "   " }).errorCode, "invalid_state");

    // Invalid code_challenge_method
    assert.equal(parseAppAuthParams({ ...base, code_challenge_method: "plain" }).errorCode, "invalid_code_challenge_method");
    assert.equal(parseAppAuthParams({ ...base, code_challenge_method: "s256" }).errorCode, "invalid_code_challenge_method");
    assert.equal(parseAppAuthParams({ ...base, code_challenge_method: "" }).errorCode, "invalid_code_challenge_method");

    // Invalid code_challenge
    assert.equal(parseAppAuthParams({ ...base, code_challenge: "a".repeat(42) }).errorCode, "invalid_code_challenge");
    assert.equal(parseAppAuthParams({ ...base, code_challenge: "a".repeat(129) }).errorCode, "invalid_code_challenge");
    assert.equal(parseAppAuthParams({ ...base, code_challenge: `${"a".repeat(42)}=` }).errorCode, "invalid_code_challenge");
    assert.equal(parseAppAuthParams({ ...base, code_challenge: `${"a".repeat(42)}+` }).errorCode, "invalid_code_challenge");
});

test("normalizeRedirectUrl preserves authorize query params without double-decoding and blocks unsafe schemes", async () => {
    const { normalizeRedirectUrl, buildLoginRedirectUrl } = await importEsmSource("src/utils/account/redirect.js");

    const authorizeUrl =
        `https://www.jx3box.com/account/authorize?client_id=jx3box-assistant` +
        `&redirect_uri=${encodeURIComponent(VALID_REDIRECT_URI)}` +
        `&state=${encodeURIComponent("st+1&2=3")}` +
        `&code_challenge=${VALID_CHALLENGE}&code_challenge_method=S256`;

    // Roundtrip via login?redirect=...
    const loginUrl = buildLoginRedirectUrl(authorizeUrl);
    assert.ok(loginUrl.startsWith("/account/login?redirect="));
    const parsedRedirect = new URLSearchParams(loginUrl.split("?")[1]).get("redirect");
    assert.equal(normalizeRedirectUrl(parsedRedirect), authorizeUrl);

    // Legacy double-encoded redirect still works
    assert.equal(
        normalizeRedirectUrl(encodeURIComponent("https://www.jx3box.com/bbs?tab=1")),
        "https://www.jx3box.com/bbs?tab=1"
    );

    // Relative same-origin path works
    const relativeAuthorize = "/account/authorize?client_id=jx3box-assistant&state=abc";
    assert.equal(normalizeRedirectUrl(relativeAuthorize), relativeAuthorize);
    assert.equal(normalizeRedirectUrl(encodeURIComponent(relativeAuthorize)), relativeAuthorize);

    // Dangerous schemes and protocol-relative URLs are rejected
    assert.equal(normalizeRedirectUrl("javascript:alert(1)"), "");
    assert.equal(normalizeRedirectUrl("data:text/html,<script>"), "");
    assert.equal(normalizeRedirectUrl("//evil.example/account/authorize"), "");
    assert.equal(normalizeRedirectUrl("/\\evil.example"), "");
});

test("account app-auth service, router, Authorize view, and login redirect flows match contract", () => {
    const appAuthService = readSource("src/service/account/app_auth.js");
    const accountRouter = readSource("src/pages/account/router.js");
    const authorizeView = readSource("src/views/account/Authorize.vue");
    const loginView = readSource("src/views/account/Login.vue");
    const directMixins = readSource("src/utils/direct_mixins.js");
    const thirdPartyCallback = readSource("src/views/account/ThirdPartyLoginCallback.vue");

    // Service contract
    assert.match(appAuthService, /import \{ \$cms \} from "\.\/axios";/);
    assert.match(
        appAuthService,
        /\$cms\(\)\.post\("\/api\/cms\/user\/account\/app-auth\/code",\s*\{\s*client_id,\s*redirect_uri,\s*code_challenge,\s*code_challenge_method,?\s*\}\)/
    );

    // Router registration
    assert.match(accountRouter, /name:\s*"account_authorize"[\s\S]*path:\s*"\/authorize"[\s\S]*component:\s*Authorize/);
    assert.match(accountRouter, /pages\.account\.authorize\.title/);

    // Authorize view: no silent auto-authorize on mount; requires explicit click
    assert.match(authorizeView, /@click="confirmAuthorize"/);
    assert.match(authorizeView, /@click="cancelAuthorize"/);
    assert.match(authorizeView, /@click="switchAccount"/);
    assert.match(authorizeView, /if \(!User\.isLogin\(\)\)/);
    assert.doesNotMatch(authorizeView, /mounted[\s\S]*confirmAuthorize/);

    // Login & third-party redirect fixes: no double decodeURIComponent on skip
    assert.doesNotMatch(loginView, /decodeURIComponent\(this\.redirect\)/);
    assert.match(loginView, /encodeURIComponent\(this\.redirect\)/);
    assert.doesNotMatch(directMixins, /decodeURIComponent\(this\.redirect\)/);
    assert.match(thirdPartyCallback, /sessionStorage\.removeItem\("redirect"\)/);
});
