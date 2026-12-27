const APP_AUTH_CLIENTS = Object.freeze({
    "jx3box-assistant": Object.freeze({
        clientId: "jx3box-assistant",
        nameKey: "account.authorize.clients.jx3boxAssistant",
        fallbackName: "魔盒助手",
    }),
});

const APP_AUTH_REDIRECT_URI_REGEX = /^http:\/\/127\.0\.0\.1:(\d{4,5})\/auth\/callback$/;
const APP_AUTH_CODE_CHALLENGE_REGEX = /^[A-Za-z0-9\-_]{43,128}$/;
const APP_AUTH_CHALLENGE_METHOD = "S256";
const APP_AUTH_MIN_PORT = 1024;
const APP_AUTH_MAX_PORT = 65535;

function getAppAuthClient(clientId) {
    if (typeof clientId !== "string" || !clientId) return null;
    if (!Object.prototype.hasOwnProperty.call(APP_AUTH_CLIENTS, clientId)) return null;
    return APP_AUTH_CLIENTS[clientId];
}

function isValidAppAuthRedirectUri(redirectUri) {
    if (typeof redirectUri !== "string") return false;
    const match = APP_AUTH_REDIRECT_URI_REGEX.exec(redirectUri);
    if (!match) return false;
    const port = Number(match[1]);
    return Number.isInteger(port) && port >= APP_AUTH_MIN_PORT && port <= APP_AUTH_MAX_PORT;
}

function isValidAppAuthState(state) {
    return typeof state === "string" && state.trim().length > 0;
}

function isValidAppAuthCodeChallenge(codeChallenge) {
    return typeof codeChallenge === "string" && APP_AUTH_CODE_CHALLENGE_REGEX.test(codeChallenge);
}

function getSingleParam(source, key) {
    if (source instanceof URLSearchParams) {
        const values = source.getAll(key);
        if (values.length !== 1) return "";
        return values[0];
    }
    const raw = source?.[key];
    if (Array.isArray(raw)) return "";
    return typeof raw === "string" ? raw : "";
}

function parseAppAuthParams(searchOrQuery) {
    const source =
        typeof searchOrQuery === "string"
            ? new URLSearchParams(searchOrQuery)
            : searchOrQuery instanceof URLSearchParams
            ? searchOrQuery
            : searchOrQuery || {};

    const client_id = getSingleParam(source, "client_id");
    const redirect_uri = getSingleParam(source, "redirect_uri");
    const state = getSingleParam(source, "state");
    const code_challenge = getSingleParam(source, "code_challenge");
    const code_challenge_method = getSingleParam(source, "code_challenge_method");

    const client = getAppAuthClient(client_id);
    if (!client) {
        return { valid: false, errorCode: "invalid_client_id", client: null, params: null };
    }

    if (!isValidAppAuthRedirectUri(redirect_uri)) {
        return { valid: false, errorCode: "invalid_redirect_uri", client, params: null };
    }

    if (!isValidAppAuthState(state)) {
        return { valid: false, errorCode: "invalid_state", client, params: null };
    }

    if (code_challenge_method !== APP_AUTH_CHALLENGE_METHOD) {
        return { valid: false, errorCode: "invalid_code_challenge_method", client, params: null };
    }

    if (!isValidAppAuthCodeChallenge(code_challenge)) {
        return { valid: false, errorCode: "invalid_code_challenge", client, params: null };
    }

    return {
        valid: true,
        errorCode: "",
        client,
        params: {
            client_id,
            redirect_uri,
            state,
            code_challenge,
            code_challenge_method,
        },
    };
}

function buildAppAuthSuccessUrl({ redirect_uri, code, state } = {}) {
    if (!isValidAppAuthRedirectUri(redirect_uri)) {
        throw new Error("Invalid redirect_uri");
    }
    if (typeof code !== "string" || !code.trim()) {
        throw new Error("Invalid authorization code");
    }
    if (!isValidAppAuthState(state)) {
        throw new Error("Invalid state");
    }
    return `${redirect_uri}?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;
}

function buildAppAuthCancelUrl({ redirect_uri, state } = {}) {
    if (!isValidAppAuthRedirectUri(redirect_uri)) {
        throw new Error("Invalid redirect_uri");
    }
    if (!isValidAppAuthState(state)) {
        throw new Error("Invalid state");
    }
    return `${redirect_uri}?error=access_denied&state=${encodeURIComponent(state)}`;
}

export {
    APP_AUTH_CLIENTS,
    APP_AUTH_REDIRECT_URI_REGEX,
    APP_AUTH_CODE_CHALLENGE_REGEX,
    APP_AUTH_CHALLENGE_METHOD,
    getAppAuthClient,
    isValidAppAuthRedirectUri,
    isValidAppAuthState,
    isValidAppAuthCodeChallenge,
    parseAppAuthParams,
    buildAppAuthSuccessUrl,
    buildAppAuthCancelUrl,
};
