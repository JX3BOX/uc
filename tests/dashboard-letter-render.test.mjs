import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import test from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { transformSync } = require("@babel/core");
const transformModulesCommonjs = require("@babel/plugin-transform-modules-commonjs");
const { parse } = require("@vue/compiler-sfc");

const filePath = path.resolve("src/components/dashboard/letter/list.vue");
const source = readFileSync(filePath, "utf8");
const descriptor = parse(source, { filename: filePath }).descriptor;

const compiled = transformSync(descriptor.script.content, {
    babelrc: false,
    configFile: false,
    plugins: [transformModulesCommonjs],
}).code;

let getLetterListImpl = async () => ({ data: { data: {} } });

const moduleMocks = {
    "@/service/dashboard/letter": {
        getLetterList: (...args) => getLetterListImpl(...args),
        sendLetter: async () => ({}),
        getLetterListBefore: async () => ({ data: { data: {} } }),
    },
    dompurify: {
        sanitize: (html) => String(html).replace(/<script[\s\S]*?<\/script>/gi, ""),
    },
    "@jx3box/jx3box-common/js/user": { getInfo: () => ({ uid: 1 }) },
    "@/utils/emotion": {
        formatContent: async (val) => val.replace(/#欢喜/g, '<img class="u-emotion" src="happy.png">'),
    },
    "@jx3box/jx3box-common/js/utils": {
        showAvatar: (v) => v,
        authorLink: (id) => `/author/${id}`,
        resolveImagePath: (v) => v,
    },
    lodash: { uniqBy: (arr) => arr },
    "@/components/dashboard/letter/send_box.vue": {},
};

const mod = { exports: {} };
vm.runInNewContext(compiled, {
    module: mod,
    exports: mod.exports,
    require: (id) => {
        if (Object.prototype.hasOwnProperty.call(moduleMocks, id)) return moduleMocks[id];
        return require(id);
    },
    console,
});

const component = mod.exports.default;

test("letter template looks up rendered HTML via getLetterKey instead of raw item.content (#5263)", () => {
    assert.match(descriptor.template.content, /v-html="lettersTrans\[getLetterKey\(item\)\]"/);
    assert.doesNotMatch(descriptor.template.content, /v-html="lettersTrans\[item\.content\]"/);
});

test("letter formatContent preserves JX3 macro operators (<, >, &) and renders emotions safely (#5263)", async () => {
    const ctx = {
        lettersTrans: {},
        getLetterKey: component.methods.getLetterKey,
        nl2br: component.methods.nl2br,
    };

    const macroItem = {
        id: 10086,
        content_type: 0,
        content: "/cast [nobuff:物化天行&bufftime:振翅图南<2&mana>0.5] 振翅图南\n#欢喜 <script>alert(1)</script>",
    };

    component.methods.formatContent.call(ctx, macroItem);
    await new Promise((resolve) => setTimeout(resolve, 10));

    const key = ctx.getLetterKey(macroItem);
    assert.strictEqual(key, "10086");
    const rendered = ctx.lettersTrans[key];
    assert.ok(rendered, "rendered HTML must not be empty");
    assert.match(rendered, /nobuff:物化天行&amp;bufftime:振翅图南&lt;2&amp;mana&gt;0\.5/);
    assert.match(rendered, /<br>/);
    assert.match(rendered, /<img class="u-emotion" src="happy\.png">/);
    assert.match(rendered, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(rendered, /<script>/i);
});

test("initial loadLetter formats messages, exits loading state, and scrolls chat list to bottom", async () => {
    const sampleLetters = [
        { id: 1, content_type: 0, content: "第一条消息" },
        { id: 2, content_type: 0, content: "最新消息 #欢喜" },
    ];
    getLetterListImpl = async () => ({
        data: {
            data: {
                letters: sampleLetters,
                peoples: {},
            },
        },
    });

    const pendingImgListeners = {};
    const pendingImg = {
        complete: false,
        dataset: {},
        addEventListener(event, handler) {
            pendingImgListeners[event] = handler;
        },
    };
    const listEl = {
        scrollTop: 0,
        scrollHeight: 640,
        querySelectorAll: () => [pendingImg],
    };

    const nextTickStates = [];
    const ctx = {
        hasData: true,
        isInit: true,
        loading: false,
        autoStickBottom: false,
        requestToken: 1,
        formatPromises: {},
        letters: [],
        lettersTrans: {},
        peoples: {},
        firstId: 0,
        lastId: 0,
        limit: 10,
        hasHistory: true,
        contact: {
            sender_info: { id: 1 },
            receiver_info: { id: 2 },
        },
        $refs: { letterList: listEl },
        $nextTick(cb) {
            return Promise.resolve().then(() => {
                nextTickStates.push({
                    loading: ctx.loading,
                    isInit: ctx.isInit,
                    formattedReady: Boolean(ctx.lettersTrans["2"]),
                });
                cb();
            });
        },
        ...component.methods,
    };

    await component.methods.loadLetter.call(ctx);
    await new Promise((resolve) => setTimeout(resolve, 10));

    assert.strictEqual(ctx.isInit, false);
    assert.strictEqual(ctx.loading, false);
    assert.strictEqual(nextTickStates.length, 1);
    assert.deepStrictEqual(nextTickStates[0], {
        loading: false,
        isInit: false,
        formattedReady: true,
    });
    assert.strictEqual(listEl.scrollTop, 640);

    // Image finishes loading later while user hasn't scrolled away -> stays pinned to bottom
    listEl.scrollHeight = 820;
    pendingImgListeners.load();
    assert.strictEqual(listEl.scrollTop, 820);

    // User manually scrolls up -> subsequent image load should not force-scroll back down
    component.methods.disableAutoStickBottom.call(ctx);
    listEl.scrollTop = 120;
    listEl.scrollHeight = 960;
    component.methods.onMediaLoad.call(ctx);
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.strictEqual(listEl.scrollTop, 120);
});
