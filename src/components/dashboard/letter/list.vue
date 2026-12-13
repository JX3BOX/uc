<template>
    <div v-if="contact" class="m-letter-box">
        <div class="u-chat-name" v-if="hasData">{{ contact.receiver_info.display_name }}</div>
        <div
            class="m-letter-list"
            ref="letterList"
            @wheel="disableAutoStickBottom"
            @touchstart="disableAutoStickBottom"
            @mousedown="disableAutoStickBottom"
        >
            <ContentSkeleton v-if="loading" variant="list" :rows="6" compact />
            <template v-else>
            <div class="u-letter-more">
                <span class="u-load-more" v-show="hasHistory" @click.stop="getHistory"
                    ><i class="el-icon-d-arrow-right u-more-icon"></i>{{ $t("dashboard.message.viewHistory") }}</span
                >
                <span class="u-no-more" v-show="historyFetched && !hasHistory">{{ $t("dashboard.message.noMore") }}</span>
                <span class="u-loading" v-show="historyFetching"><i class="el-icon-loading"></i></span>
                <span class="u-error" v-show="historyError">
                    {{ $t("dashboard.message.loadFailed") }}，<span class="u-error__btn" @click.stop="getHistory">{{ $t("dashboard.message.reload") }}</span>
                </span>
            </div>
            <div class="m-letter-list-content" v-for="(item, index) in letters" :key="item.id">
                <div class="u-time" v-if="showTime(item, index)">{{ item.created_at }}</div>
                <div class="m-letter-item" :class="letterItemClass(item)">
                    <a :href="link(item)" class="u-avatar" target="_blank">
                        <img :src="letterBelong(item)" class="u-img" :alt="item.id" />
                    </a>
                    <div class="u-letter-content">
                        <div
                            class="u-letter-text"
                            v-if="Number(item.content_type) === 0"
                            v-html="lettersTrans[getLetterKey(item)]"
                        ></div>
                        <div class="u-letter-image" v-if="item.content_type == 1" :title="$t('dashboard.message.viewLargeImage')">
                            <el-image
                                :src="resolveImagePath(item.content)"
                                :preview-src-list="[item.content]"
                                :preview-teleported="true"
                                :hide-on-click-modal="true"
                                @load="onMediaLoad"
                                @error="onMediaLoad"
                            ></el-image>
                        </div>
                    </div>
                </div>
            </div>
            </template>
        </div>
        <div class="u-letter-new" v-show="newMessage">
            <div class="u-text" @click="toBottom">{{ $t("dashboard.message.newMessage") }}</div>
        </div>
        <send-box @send="send" ref="sendBox" :disabled="!canOp" />
    </div>
</template>

<script>
// api
import { getLetterList, sendLetter, getLetterListBefore } from "@/service/dashboard/letter";
// utils
import DOMPurify from "dompurify";
import User from "@jx3box/jx3box-common/js/user";
import { formatContent } from "@/utils/emotion";
import { showAvatar, authorLink, resolveImagePath } from "@jx3box/jx3box-common/js/utils";
import { uniqBy } from "lodash";
// components
import sendBox from "@/components/dashboard/letter/send_box.vue";

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export default {
    name: "letterList",
    components: {
        sendBox,
    },
    props: {
        contact: {
            type: Object,
            default: () => ({}),
        },
        canOp: {
            type: Boolean,
            default: false,
        },
    },
    emits: ["update:contact"],
    data() {
        return {
            lettersTrans: {},
            letters: [],
            peoples: {},
            user: User.getInfo(),
            loading: false,
            isInit: true, // 是否初始化
            autoStickBottom: true, // 初始化或发送消息后，媒体加载完成时保持滚动到底部
            requestToken: 0, // 切换联系人时递增，防止过期请求回写
            formatPromises: {},

            firstId: 0, // 第一条数据的id
            lastId: 0, // 最后一条数据的id
            limit: 10, // 每次获取的数据条数
            timer: null, // 循环获取数据的定时器
            hasHistory: true, // 是否有历史消息
            historyFetched: false, // 是否已经获取过历史消息
            historyFetching: false, // 是否正在获取历史消息
            historyError: false, // 历史消息获取失败

            newMessage: false, // 是否有新消息
        };
    },
    computed: {
        hasData() {
            return !!this.contact?.receiver_info?.id;
        },
        letterList() {
            return this.$refs.letterList;
        },
    },
    watch: {
        contact: {
            deep: true,
            immediate: true,
            handler(val, oldVal) {
                if (val?.receiver_info?.id !== oldVal?.receiver_info?.id) {
                    this.requestToken += 1;
                    this.letters = [];
                    this.lettersTrans = {};
                    this.formatPromises = {};
                    this.peoples = {};
                    this.firstId = 0;
                    this.lastId = 0;
                    this.hasHistory = true;
                    this.historyFetched = false;
                    this.historyFetching = false;
                    this.historyError = false;
                    this.newMessage = false;
                }
                this.isInit = true;
                this.autoStickBottom = true;
                this.loadLetter();
                clearInterval(this.timer);
                this.cycleLoad();
            },
        },
        letters: {
            deep: true,
            handler(val) {
                if (Array.isArray(val) && val.length > 0) {
                    val.filter((item) => Number(item?.content_type) === 0).forEach((item) => {
                        this.formatContent(item);
                    });
                }
            },
        },
    },
    beforeUnmount() {
        clearInterval(this.timer);
    },
    methods: {
        resolveImagePath,
        getLetterKey(item) {
            return String(item?.id ?? item?.content ?? "");
        },
        formatContent(item) {
            const target = typeof item === "object" && item !== null ? item : { content: item };
            const key = this.getLetterKey(target);
            if (!key) return Promise.resolve("");
            if (Object.prototype.hasOwnProperty.call(this.lettersTrans ?? {}, key)) {
                return Promise.resolve(this.lettersTrans[key]);
            }
            if (this.formatPromises?.[key]) {
                return this.formatPromises[key];
            }
            const escapedHtml = this.nl2br(escapeHtml(target?.content ?? ""));
            const task = formatContent(escapedHtml)
                .then((res) => {
                    const sanitized = DOMPurify.sanitize(res);
                    this.lettersTrans[key] = sanitized;
                    return sanitized;
                })
                .catch((err) => {
                    console.error("[letter] formatContent failed", err);
                    const sanitized = DOMPurify.sanitize(escapedHtml);
                    this.lettersTrans[key] = sanitized;
                    return sanitized;
                })
                .finally(() => {
                    if (this.formatPromises && this.formatPromises[key] === task) {
                        delete this.formatPromises[key];
                    }
                });
            if (this.formatPromises) {
                this.formatPromises[key] = task;
            }
            return task;
        },
        nl2br(str) {
            return String(str ?? "").replace(/\r?\n/g, "<br>");
        },
        getLetterListEl() {
            return this.$refs?.letterList ?? this.letterList ?? null;
        },
        disableAutoStickBottom() {
            this.autoStickBottom = false;
        },
        applyScrollToBottom() {
            const letterList = this.getLetterListEl();
            if (!letterList) return;
            letterList.scrollTop = letterList.scrollHeight;
        },
        bindPendingMediaScroll() {
            const letterList = this.getLetterListEl();
            if (!letterList || typeof letterList.querySelectorAll !== "function") return;
            const imgs = letterList.querySelectorAll("img");
            imgs.forEach((img) => {
                if (img?.complete) return;
                if (img?.dataset?.letterScrollBound === "1") return;
                if (img?.dataset) {
                    img.dataset.letterScrollBound = "1";
                }
                const onDone = () => {
                    if (!this.autoStickBottom) return;
                    this.applyScrollToBottom();
                };
                img?.addEventListener?.("load", onDone, { once: true });
                img?.addEventListener?.("error", onDone, { once: true });
            });
        },
        onMediaLoad() {
            if (!this.autoStickBottom) return;
            this.$nextTick(() => {
                if (!this.autoStickBottom) return;
                this.applyScrollToBottom();
            });
        },
        scrollToBottom() {
            this.$nextTick(() => {
                this.applyScrollToBottom();
                this.bindPendingMediaScroll();
                if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
                    window.requestAnimationFrame(() => {
                        if (!this.autoStickBottom) return;
                        this.applyScrollToBottom();
                        this.bindPendingMediaScroll();
                    });
                }
            });
        },
        toBottom() {
            this.newMessage = false;
            this.autoStickBottom = true;
            this.scrollToBottom();
        },
        loadLetter(mute = true) {
            if (!this.hasData) return Promise.resolve();
            const shouldScrollToBottom = this.isInit;
            const requestToken = this.requestToken;
            if (shouldScrollToBottom) {
                this.loading = true;
                this.autoStickBottom = true;
            }
            const params = {
                begin: this.lastId,
                limit: this.limit,
            };
            return getLetterList(this.contact?.sender_info?.id, this.contact?.receiver_info?.id, params)
                .then(async (res) => {
                    if (requestToken !== this.requestToken) return;
                    const letters = res?.data?.data?.letters ?? [];
                    this.letters = uniqBy(this.letters.concat(letters), "id");
                    this.peoples = res?.data?.data?.peoples ?? {};
                    this.lastId = this.letters[this.letters.length - 1]?.id ?? this.lastId;
                    this.firstId = this.letters[0]?.id ?? this.firstId;
                    // 首次拉取不足一页时，说明没有更早的历史消息。
                    if (shouldScrollToBottom) {
                        this.hasHistory = letters.length >= this.limit;
                    }

                    const textLetters = letters.filter((item) => Number(item?.content_type) === 0);
                    if (textLetters.length > 0) {
                        await Promise.all(textLetters.map((item) => this.formatContent(item)));
                    }
                    if (requestToken !== this.requestToken) return;

                    this.isInit = false;
                    this.loading = false;

                    if (shouldScrollToBottom) {
                        this.scrollToBottom();
                    }

                    // 如果有新消息，并且滚动条没有到底，设置newMessage为true
                    /* if (res.data.data?.letters?.length > 0 && this.lastId && mute) { // lastId为0说明是第一次加载
                    const letterList = this.letterList;
                    if (letterList && letterList.scrollTop < letterList.scrollHeight - letterList.clientHeight) {
                        this.newMessage = true;
                    }
                } */
                })
                .catch((err) => {
                    console.error("[letter] loadLetter failed", err);
                    if (requestToken === this.requestToken) {
                        this.loading = false;
                    }
                });
        },
        // 循环获取最新的数据
        cycleLoad() {
            this.timer = setInterval(() => {
                this.loadLetter();
                this.$emit("update:contact");
            }, 15000);
        },
        getHistory() {
            this.autoStickBottom = false;
            this.historyFetching = true;
            this.hasHistory = false;
            const params = {
                begin: this.firstId,
                limit: this.limit,
            };
            getLetterListBefore(this.contact?.sender_info?.id, this.contact?.receiver_info?.id, params)
                .then((res) => {
                    this.letters = uniqBy([...(res?.data?.data?.letters ?? []), ...this.letters], "id");
                    this.hasHistory = !((res?.data?.data?.letters?.length ?? 0) < this.limit);
                    this.firstId = this.letters[0]?.id ?? this.firstId;

                    this.historyFetched = true;
                    this.historyFetching = false;
                    this.historyError = false;
                })
                .catch((err) => {
                    console.error("[letter] getHistory failed", err);
                    this.historyFetched = true;
                    this.historyFetching = false;
                    this.historyError = true;
                });
        },
        letterItemClass(item) {
            if (item.sender == this.user.uid) {
                return "me";
            } else {
                return "not-me";
            }
        },
        letterBelong(letter) {
            const id = letter.sender == this.user.uid ? this.user.uid : letter.sender;
            return showAvatar(this.peoples[id]?.avatar);
        },
        link(letter) {
            const id = letter.sender == this.user.uid ? this.user.uid : letter.sender;
            return authorLink(this.peoples[id]?.id);
        },
        showTime(item, index) {
            if (index == 0) {
                return true;
            }
            const last = this.letters[index - 1];
            const lastTime = new Date(last.created_at).getTime();
            const thisTime = new Date(item.created_at).getTime();
            return thisTime - lastTime > 1000 * 60 * 3; // 间隔时间小于3分钟不显示时间
        },
        send(data) {
            sendLetter(this.contact.sender_info.id, this.contact.receiver_info.id, data).then((res) => {
                this.loadLetter(false).then((res) => {
                    this.$refs.sendBox?.clear();
                    this.$emit("update:contact");

                    clearInterval(this.timer);
                    this.cycleLoad();

                    // 新消息直接滑到底部
                    this.toBottom();
                });
            });
        },
    },
};
</script>
