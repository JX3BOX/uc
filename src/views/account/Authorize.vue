<template>
    <div class="m-card m-authorize">
        <el-card class="box-card">
            <CardHeader />

            <!-- 参数不合法：拒绝授权且绝不跳转 -->
            <main v-if="status === 'invalid'" class="m-main">
                <el-alert
                    class="u-authorize-alert"
                    :title="$t('account.authorize.invalidTitle')"
                    type="error"
                    :description="invalidDescription"
                    show-icon
                    :closable="false"
                />
                <p class="u-authorize-tip">{{ $t("account.authorize.invalidSecurityTip") }}</p>
                <a class="u-skip u-submit el-button u-button el-button--primary el-button--large" :href="homepage">
                    {{ $t("account.common.backHome") }}
                </a>
            </main>

            <!-- 未登录：自动跳转至登录页 -->
            <main v-else-if="status === 'redirecting_login'" class="m-main">
                <el-alert
                    class="u-authorize-alert"
                    :title="$t('account.authorize.redirectingToLoginTitle')"
                    type="info"
                    :description="$t('account.authorize.redirectingToLoginDescription')"
                    show-icon
                    :closable="false"
                />
                <a class="u-skip u-submit el-button u-button el-button--primary el-button--large" :href="loginUrl">
                    {{ $t("account.authorize.goToLoginNow") }}
                </a>
            </main>

            <!-- 授权成功，正在跳回本机应用回调 -->
            <main v-else-if="status === 'redirecting_callback'" class="m-main">
                <el-alert
                    class="u-authorize-alert"
                    :title="$t('account.authorize.redirectingCallbackTitle')"
                    type="success"
                    :description="$t('account.authorize.redirectingCallbackDescription', { appName: clientName })"
                    show-icon
                    :closable="false"
                />
            </main>

            <!-- 已登录：显式授权确认卡片（严禁自动授权） -->
            <main v-else class="m-main">
                <div class="m-authorize-head">
                    <h1 class="u-authorize-title">
                        {{ $t("account.authorize.requestTitle", { appName: clientName }) }}
                    </h1>
                    <p class="u-authorize-subtitle">{{ $t("account.authorize.requestSubtitle") }}</p>
                </div>

                <div class="m-authorize-account">
                    <el-avatar class="u-account-avatar" :size="44" :src="userAvatar" />
                    <div class="u-account-meta">
                        <div class="u-account-name">{{ displayName }}</div>
                        <div class="u-account-sub">
                            <span>{{ $t("account.authorize.currentAccount") }}</span>
                            <span v-if="userInfo.uid">UID {{ userInfo.uid }}</span>
                        </div>
                    </div>
                </div>

                <div class="m-authorize-scopes">
                    <p class="u-scopes-title">
                        {{ $t("account.authorize.scopeTitle", { appName: clientName }) }}
                    </p>
                    <ul class="u-scopes-list">
                        <li v-for="scopeKey in scopeKeys" :key="scopeKey" class="u-scope-item">
                            <i class="el-icon-check" aria-hidden="true"></i>
                            <span>{{ $t(scopeKey) }}</span>
                        </li>
                    </ul>
                </div>

                <el-alert
                    v-if="authorizeError"
                    class="u-authorize-alert"
                    :title="$t('account.common.operationFailed')"
                    type="error"
                    :description="authorizeError"
                    show-icon
                    :closable="false"
                />

                <div class="m-authorize-actions">
                    <el-button
                        v-if="sessionExpired"
                        class="u-confirm-btn"
                        type="primary"
                        size="large"
                        @click="goToLogin"
                    >
                        {{ $t("account.authorize.relogin") }}
                    </el-button>
                    <el-button
                        v-else
                        class="u-confirm-btn"
                        type="primary"
                        size="large"
                        :loading="submitting"
                        :disabled="submitting || switchingAccount"
                        @click="confirmAuthorize"
                    >
                        {{ $t("account.authorize.confirm") }}
                    </el-button>

                    <div class="m-authorize-sub-actions">
                        <el-button
                            size="large"
                            :disabled="submitting || switchingAccount"
                            @click="cancelAuthorize"
                        >
                            {{ $t("account.authorize.cancel") }}
                        </el-button>
                        <el-button
                            size="large"
                            :loading="switchingAccount"
                            :disabled="submitting || switchingAccount"
                            @click="switchAccount"
                        >
                            {{ $t("account.authorize.switchAccount") }}
                        </el-button>
                    </div>
                </div>
            </main>
        </el-card>
        <CommonBottom />
    </div>
</template>

<script>
import CardHeader from "@/components/account/CardHeader.vue";
import User from "@jx3box/jx3box-common/js/user";
import { showAvatar } from "@jx3box/jx3box-common/js/utils";
import { __Root, default_avatar } from "@/utils/config";
import { createAppAuthCode } from "@/service/account/app_auth.js";
import {
    parseAppAuthParams,
    buildAppAuthSuccessUrl,
    buildAppAuthCancelUrl,
} from "@/utils/account/app_auth.js";
import { buildLoginRedirectUrl } from "@/utils/account/redirect.js";

const INVALID_ERROR_KEYS = {
    invalid_client_id: "account.authorize.errors.invalidClientId",
    invalid_redirect_uri: "account.authorize.errors.invalidRedirectUri",
    invalid_state: "account.authorize.errors.invalidState",
    invalid_code_challenge_method: "account.authorize.errors.invalidCodeChallengeMethod",
    invalid_code_challenge: "account.authorize.errors.invalidCodeChallenge",
};

export default {
    name: "AccountAuthorize",
    components: {
        CardHeader,
    },
    data: function () {
        return {
            homepage: __Root,
            status: "ready",
            invalidErrorCode: "",
            clientMeta: null,
            authParams: null,
            userInfo: {
                uid: "",
                name: "",
                avatar: "",
            },
            submitting: false,
            switchingAccount: false,
            sessionExpired: false,
            authorizeError: "",
            scopeKeys: [
                "account.authorize.scopes.basicProfile",
                "account.authorize.scopes.dailySignIn",
                "account.authorize.scopes.boundRoles",
                "account.authorize.scopes.pluginConfig",
            ],
        };
    },
    computed: {
        clientName: function () {
            if (!this.clientMeta) {
                return this.$t("account.authorize.clients.jx3boxAssistant");
            }
            return this.$te(this.clientMeta.nameKey) ? this.$t(this.clientMeta.nameKey) : this.clientMeta.fallbackName;
        },
        invalidDescription: function () {
            const key = INVALID_ERROR_KEYS[this.invalidErrorCode] || "account.authorize.errors.invalidRequest";
            return this.$t(key);
        },
        displayName: function () {
            if (this.userInfo.name) return this.userInfo.name;
            if (this.userInfo.uid) return `UID ${this.userInfo.uid}`;
            return this.$t("account.authorize.anonymousUser");
        },
        userAvatar: function () {
            const rawAvatar = this.userInfo.avatar || "";
            if (rawAvatar && rawAvatar.includes("x-oss-process=")) {
                return rawAvatar;
            }
            return showAvatar(rawAvatar || default_avatar, 120);
        },
        loginUrl: function () {
            return buildLoginRedirectUrl(window.location.href);
        },
    },
    methods: {
        init: function () {
            this.authorizeError = "";
            this.sessionExpired = false;
            this.submitting = false;
            this.switchingAccount = false;

            const parsed = parseAppAuthParams(window.location.search);
            this.clientMeta = parsed.client;

            if (!parsed.valid) {
                this.status = "invalid";
                this.invalidErrorCode = parsed.errorCode;
                this.authParams = null;
                return;
            }

            this.invalidErrorCode = "";
            this.authParams = parsed.params;

            if (!User.isLogin()) {
                this.status = "redirecting_login";
                window.location.replace(this.loginUrl);
                return;
            }

            const info = User.getInfo() || {};
            this.userInfo = {
                uid: info.uid || "",
                name: info.name || "",
                avatar: info.avatar_origin || info.avatar || "",
            };
            this.status = "ready";
        },
        goToLogin: function () {
            window.location.href = this.loginUrl;
        },
        resolveApiError: function ({ status, apiCode, apiMsg } = {}) {
            if (status === 401 || apiCode === -1 || apiCode === -3) {
                this.sessionExpired = true;
                this.authorizeError = this.$t("account.authorize.errors.sessionExpired");
                User.destroy().catch(() => {});
                return;
            }

            if (status === 403 || apiCode === 40303) {
                this.authorizeError = apiMsg || this.$t("account.authorize.errors.accountRestricted");
                return;
            }

            if (status === 429 || apiCode === 42910) {
                this.authorizeError = apiMsg || this.$t("account.authorize.errors.tooManyRequests");
                return;
            }

            if ([40110, 40111, 40112, 40113].includes(apiCode)) {
                this.authorizeError = apiMsg || this.$t("account.authorize.errors.invalidRequest");
                return;
            }

            this.authorizeError = apiMsg || this.$t("account.common.networkRetryLater");
        },
        confirmAuthorize: async function () {
            if (this.submitting || this.switchingAccount || this.status !== "ready" || !this.authParams) {
                return;
            }

            this.submitting = true;
            this.authorizeError = "";
            this.sessionExpired = false;

            try {
                const res = await createAppAuthCode({
                    client_id: this.authParams.client_id,
                    redirect_uri: this.authParams.redirect_uri,
                    code_challenge: this.authParams.code_challenge,
                    code_challenge_method: this.authParams.code_challenge_method,
                });

                const payload = res?.data || {};
                if (payload.code !== 0) {
                    this.resolveApiError({
                        status: res?.status,
                        apiCode: payload.code,
                        apiMsg: typeof payload.msg === "string" ? payload.msg.trim() : "",
                    });
                    this.submitting = false;
                    return;
                }

                const authCode = payload.data?.code;
                if (typeof authCode !== "string" || !authCode.trim()) {
                    this.authorizeError = this.$t("account.authorize.errors.missingAuthCode");
                    this.submitting = false;
                    return;
                }

                const callbackUrl = buildAppAuthSuccessUrl({
                    redirect_uri: this.authParams.redirect_uri,
                    code: authCode,
                    state: this.authParams.state,
                });
                this.status = "redirecting_callback";
                window.location.href = callbackUrl;
            } catch (err) {
                const responseData = err?.response?.data || {};
                this.resolveApiError({
                    status: err?.response?.status,
                    apiCode: responseData.code,
                    apiMsg: typeof responseData.msg === "string" ? responseData.msg.trim() : "",
                });
                this.submitting = false;
            }
        },
        cancelAuthorize: function () {
            if (this.submitting || this.switchingAccount || !this.authParams) return;

            const cancelUrl = buildAppAuthCancelUrl({
                redirect_uri: this.authParams.redirect_uri,
                state: this.authParams.state,
            });
            window.location.href = cancelUrl;
        },
        switchAccount: function () {
            if (this.submitting || this.switchingAccount) return;

            this.switchingAccount = true;
            const target = this.loginUrl;
            User.destroy()
                .catch(() => {})
                .finally(() => {
                    window.location.href = target;
                });
        },
    },
    mounted: function () {
        this.init();
    },
    watch: {
        "$route.fullPath": function () {
            this.init();
        },
    },
};
</script>

<style lang="less">
@import "~@/assets/css/account/common.less";
@import "~@/assets/css/account/card.less";
@import "~@/assets/css/account/authorize.less";
</style>
