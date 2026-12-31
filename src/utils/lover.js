function parseTimestamp(value) {
    if (value === null || value === undefined) {
        return Number.NaN;
    }
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : Number.NaN;
    }
    if (typeof value !== "string") {
        return Number.NaN;
    }
    const trimmed = value.trim();
    if (!trimmed) {
        return Number.NaN;
    }
    const normalized = trimmed.replace(
        /^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2}(?:\.\d+)?)$/,
        "$1T$2"
    );
    const parsed = Date.parse(normalized);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function resolveLoverBoundTime(list = [], fallbackMember = null) {
    const members = Array.isArray(list) ? list : [];
    let latestTime = "";
    let latestTimestamp = Number.NEGATIVE_INFINITY;

    for (const item of members) {
        if (Number(item?.status) !== 1) {
            continue;
        }
        const candidate = item?.updated_at;
        const timestamp = parseTimestamp(candidate);
        if (Number.isFinite(timestamp) && timestamp > latestTimestamp) {
            latestTimestamp = timestamp;
            latestTime = candidate;
        }
    }

    if (latestTimestamp !== Number.NEGATIVE_INFINITY) {
        return latestTime;
    }

    return fallbackMember?.updated_at ?? "";
}
