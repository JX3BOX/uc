<template>
    <div class="p-birthday">
        <template v-if="errorKey">
            <span role="status">{{ $t(errorKey) }}</span>
            <el-button type="primary" @click="loadData">{{ $t("card.common.retry") }}</el-button>
        </template>
        <span v-else-if="!data">{{ $t("card.common.loading") }}</span>
        <template v-else>
            <span v-if="name">{{ $t("card.birthday.toName", { name }) }}</span>
            <time v-if="date" class="u-date" :datetime="birthday">{{ date }}</time>
        </template>
    </div>
</template>

<script>
import { getBirthdayCard } from "@/service/dashboard/treasure";
import { getBirthdayDetail } from "@/service/author/birthday";
import { getUserInfo } from "@/service/author/cms";
import { isCardOwnedBy, leaveCardPage } from "@/utils/card-page";
import dayjs from "dayjs";
import { __cdn } from "@/utils/config";
export default {
    name: "Default2027",
    data: function () {
        return {
            data: null,
            errorKey: "",
            profile: {},
            imgPath: __cdn + "design/card/birthday/2027/",
        };
    },
    computed: {
        id: function () {
            return this.$route.query.id;
        },
        uid: function () {
            return this.$route.query.uid || 0;
        },
        name: function () {
            return this.profile?.display_name || this.profile?.name || this.data?.display_name || "";
        },
        // 生日取自已校验的贺卡详情，调用示例见 docs/agents/birthday-card-2027.md
        birthday() {
            const value = this.data?.birthday;
            if (!value) return "";
            const raw = String(value).split(/[T ]/)[0];
            const parsed = dayjs(raw);
            if (!parsed.isValid()) return "";
            const iso = parsed.format("YYYY-MM-DD");
            return raw === iso ? iso : "";
        },
        date() {
            return this.birthday.replace(/-/g, ".");
        },
        cardKey() {
            return JSON.stringify([this.id, this.uid]);
        },
    },

    watch: {
        cardKey: { immediate: true, handler: "loadData" },
    },
    methods: {
        async loadData() {
            const key = this.cardKey;
            this.data = null;
            this.profile = {};
            this.errorKey = "";
            let { id, uid } = this;
            try {
                if (process.env.NODE_ENV === "development" && !id && !uid) {
                    const res = await getBirthdayCard({ pageIndex: 1, pageSize: 10 });
                    if (key !== this.cardKey) return;
                    const list = res?.data?.data?.list;
                    if (!Array.isArray(list)) {
                        this.errorKey = "card.common.loadFailed";
                        return;
                    }
                    const item = list.find((card) => card.skin === "default2027") || list[0];
                    if (!item?.id || !item.user_id) {
                        this.errorKey = "card.common.notFound";
                        return;
                    }
                    id = item.id;
                    uid = item.user_id;
                }
                if (!id || !uid) return this.goBack();
                const [detailRes, profileRes] = await Promise.all([
                    getBirthdayDetail(id),
                    getUserInfo(uid).catch(() => null),
                ]);
                if (key !== this.cardKey) return;
                const detail = detailRes?.data?.data;
                if (!detail || !isCardOwnedBy(detail, uid)) {
                    this.errorKey = "card.common.notFound";
                    return;
                }
                this.data = detail;
                this.profile = profileRes?.data?.data || {};
                if (!this.birthday) this.errorKey = "card.common.loadFailed";
            } catch (error) {
                if (key !== this.cardKey) return;
                const status = error?.data?.code || error?.response?.status || error?.status || error?.code;
                this.errorKey = [401, 403].includes(Number(status)) ? "card.common.loginRequired" : "card.common.loadFailed";
            }
        },
        goBack() {
            leaveCardPage(this.$router, this.uid);
        },
    },
};
</script>

<style lang="less" scoped>
@import "~@/assets/css/author/birthday2027.less";
</style>
