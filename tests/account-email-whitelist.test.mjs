import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const profileService = read("src/service/dashboard/profile.js");
const emailDialog = read("src/views/dashboard/notice/email_dialog.vue");
const registerView = read("src/views/account/Register.vue");

assert.match(
    profileService,
    /function checkEmailAvailable\(email\)[\s\S]*\$cms\(\{ mute: true \}\)\.get\("\/api\/cms\/user\/account\/email\/valid"/,
    "checkEmailAvailable should mute global $cms error toasts"
);
assert.match(
    profileService,
    /function sendBindEmail\(data\)[\s\S]*\$cms\(\{ mute: true \}\)\.post\("\/api\/cms\/user\/account\/email\/bind"/,
    "sendBindEmail should mute global $cms error toasts"
);
assert.match(
    profileService,
    /function sendVerifyEmail\(code\)[\s\S]*\$cms\(\{ mute: true \}\)\.put\(\s*"\/api\/cms\/user\/account\/email\/verify"/,
    "sendVerifyEmail should mute global $cms error toasts"
);
assert.match(
    profileService,
    /function sendUnbindEmailCode\(\)[\s\S]*\$cms\(\{ mute: true \}\)\.post\("\/api\/cms\/user\/account\/email\/unbind"/,
    "sendUnbindEmailCode should mute global $cms error toasts"
);
assert.match(
    profileService,
    /function unbindEmail\(data\)[\s\S]*\$cms\(\{ mute: true \}\)\.delete\("\/api\/cms\/user\/account\/email\/unbind"/,
    "unbindEmail should mute global $cms error toasts"
);

assert.match(
    emailDialog,
    /sendDisabled\(\)\s*\{\s*return !this\.form\.email \|\| this\.sendLoading \|\| this\.emailCheckStatus !== "valid";\s*\}/,
    "email_dialog should disable sending unless emailCheckStatus is valid"
);
assert.match(
    emailDialog,
    /:disabled="sendDisabled"/,
    "email_dialog send button should bind to sendDisabled"
);
assert.match(
    emailDialog,
    /if \(data\.allowed === false\)\s*\{\s*this\.emailCheckStatus = "invalid";\s*return callback\(new Error\(this\.\$t\("dashboard\.email\.providerUnsupported"\)\)\);/,
    "email_dialog should reject non-whitelisted email domains during validation"
);
assert.match(
    emailDialog,
    /if \(!\(isSameEmail && !this\.verified\) && data\.isExist\)/,
    "email_dialog should allow checking current unverified email without short-circuiting whitelist check"
);
assert.match(
    emailDialog,
    /const payload = error\?\.data \?\? error\?\.response\?\.data \?\? null;/,
    "email_dialog should read both axios response rejections and HTTP error payloads"
);
assert.match(
    emailDialog,
    /code === 20057 \|\| code === 99999/,
    "email_dialog should handle error code 20057 (and legacy 99999) with friendly copy"
);

assert.match(
    registerView,
    /if \(data\.allowed === false\)\s*\{\s*this\.emailAvailable = false;\s*callback\(new Error\(this\.\$t\("account\.register\.emailProviderUnsupported"\)\)\);\s*return;\s*\}/,
    "Register.vue should reject non-whitelisted email domains during validation"
);
assert.match(
    registerView,
    /res\?\.data\?\.code === 20057 \|\| res\?\.data\?\.code === 99999/,
    "Register.vue should handle error code 20057 (and legacy 99999) with friendly copy"
);

console.log("account email whitelist contract tests passed");
