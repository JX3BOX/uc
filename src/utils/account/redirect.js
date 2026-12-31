const ENCODED_PREFIX_REGEX = /^(?:https?%3a%2f%2f|%2f)/i;
const SAFE_RELATIVE_PATH_REGEX = /^\/(?![/\\])/;

function normalizeRedirectUrl(rawRedirect) {
    if (typeof rawRedirect !== "string") return "";

    let value = rawRedirect.trim();
    if (!value) return "";

    if (ENCODED_PREFIX_REGEX.test(value)) {
        try {
            value = decodeURIComponent(value);
        } catch (err) {
            return "";
        }
    }

    // 浏览器解析 URL 时会移除换行和制表符，不能让它们改变路径的含义。
    if (/[\t\r\n]/.test(value)) return "";
    if (SAFE_RELATIVE_PATH_REGEX.test(value)) return value;

    try {
        const url = new URL(value);
        if (url.protocol !== "https:" || url.username || url.password || url.port) return "";
        if (url.hostname !== "jx3box.com" && !url.hostname.endsWith(".jx3box.com")) return "";
        return url.href;
    } catch {
        return "";
    }
}

function buildLoginRedirectUrl(targetUrl) {
    const normalized = normalizeRedirectUrl(targetUrl);
    if (!normalized) {
        return "/account/login";
    }
    return `/account/login?redirect=${encodeURIComponent(normalized)}`;
}

export { normalizeRedirectUrl, buildLoginRedirectUrl };
