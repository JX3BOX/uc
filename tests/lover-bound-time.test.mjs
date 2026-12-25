import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const helperSource = read("src/utils/lover.js");
const loverPage = read("src/views/dashboard/lover.vue");
const { resolveLoverBoundTime } = await import(
    `data:text/javascript,${encodeURIComponent(helperSource)}`
);

test("lover.vue uses boundAt computed from resolveLoverBoundTime with isBound guard", () => {
    assert.match(
        loverPage,
        /import\s+{\s*resolveLoverBoundTime\s*}\s+from\s+"@\/utils\/lover\.js"/,
        "lover.vue should import resolveLoverBoundTime"
    );
    assert.match(
        loverPage,
        /boundAt\(\)\s*{\s*return\s+resolveLoverBoundTime\(this\.list,\s*this\.myLover\);\s*}/,
        "lover.vue should compute boundAt from list and myLover"
    );
    assert.match(
        loverPage,
        /<template\s+v-if="isBound">\{\{\s*\$t\("dashboard\.relationship\.boundAt",\s*{\s*time:\s*formatTime\(boundAt\)\s*}\)\s*\}\}<\/template>/,
        "lover.vue template should display formatTime(boundAt) under isBound"
    );
    assert.doesNotMatch(
        loverPage,
        /formatTime\(myLover\.updated_at\)/,
        "lover.vue should not display myLover.updated_at directly"
    );
});

test("initiator and invitee perspectives resolve the exact same bound time", () => {
    const initiator = { user_id: 1001, status: 1, updated_at: "2025-08-04 21:25:18" };
    const invitee = { user_id: 2002, status: 1, updated_at: "2026-12-24 23:56:34" };

    // Initiator view: fallbackMember is invitee
    assert.equal(
        resolveLoverBoundTime([initiator, invitee], invitee),
        "2026-12-24 23:56:34"
    );
    // Invitee view: fallbackMember is initiator
    assert.equal(
        resolveLoverBoundTime([initiator, invitee], initiator),
        "2026-12-24 23:56:34"
    );
    // Reversed list order produces identical result
    assert.equal(
        resolveLoverBoundTime([invitee, initiator], initiator),
        "2026-12-24 23:56:34"
    );
});

test("ignores pending members with status === 0 even with newer updated_at", () => {
    const boundOld = { user_id: 1001, status: 1, updated_at: "2025-08-04 21:25:18" };
    const boundNew = { user_id: 2002, status: "1", updated_at: "2026-12-24 23:56:34" };
    const pendingNewer = { user_id: 3003, status: 0, updated_at: "2027-01-01 00:00:00" };
    const pendingStringStatus = { user_id: 4004, status: "0", updated_at: "2028-01-01 00:00:00" };

    assert.equal(
        resolveLoverBoundTime([boundOld, pendingNewer, pendingStringStatus, boundNew], boundOld),
        "2026-12-24 23:56:34"
    );
    assert.equal(
        resolveLoverBoundTime([pendingNewer], pendingNewer),
        "2027-01-01 00:00:00"
    );
});

test("compares ISO timestamps by actual instant across timezones", () => {
    const earlierInstant = { user_id: 1001, status: 1, updated_at: "2026-12-24T23:56:34+08:00" };
    const laterInstant = { user_id: 2002, status: 1, updated_at: "2026-12-24T16:00:00Z" };

    assert.equal(
        resolveLoverBoundTime([earlierInstant, laterInstant], earlierInstant),
        "2026-12-24T16:00:00Z"
    );
});

test("handles single record, missing updated_at, invalid dates, and fallbacks", () => {
    const singleBound = { user_id: 1001, status: 1, updated_at: "2025-08-04 21:25:18" };
    assert.equal(resolveLoverBoundTime([singleBound], singleBound), "2025-08-04 21:25:18");

    const missingTime = { user_id: 1001, status: 1 };
    const invalidTime = { user_id: 2002, status: 1, updated_at: "not-a-valid-date" };
    const emptyTime = { user_id: 3003, status: 1, updated_at: "   " };
    const validTime = { user_id: 4004, status: 1, updated_at: "2026-06-01 12:00:00" };

    assert.equal(
        resolveLoverBoundTime([missingTime, invalidTime, emptyTime, validTime], missingTime),
        "2026-06-01 12:00:00"
    );

    // No valid bound time -> fallback to fallbackMember?.updated_at ?? ""
    assert.equal(
        resolveLoverBoundTime([missingTime, invalidTime], { updated_at: "2025-01-01 00:00:00" }),
        "2025-01-01 00:00:00"
    );
    assert.equal(resolveLoverBoundTime([missingTime, invalidTime], missingTime), "");
    assert.equal(resolveLoverBoundTime([invalidTime], invalidTime), "not-a-valid-date");
    assert.equal(resolveLoverBoundTime([], null), "");
    assert.equal(resolveLoverBoundTime(null, undefined), "");
});
