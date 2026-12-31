<template>
    <component :is="isTicket ? 'div' : 'AppLayout'">
        <div class="m-main m-index-popup" :class="{ 'is-anniversary-ticket': isTicket }">
            <component v-if="ready" :is="event_component" :data="component_data" @close="close" />
            <div v-else class="m-card-state">
                <span v-if="loading">{{ $t("card.common.loading") }}</span>
                <template v-else>
                    <span>{{ errorMessage || $t("card.common.loadFailed") }}</span>
                    <el-button v-if="isTicket" @click="close">{{ $t("card.common.close") }}</el-button>
                    <el-button type="primary" @click="load">{{ $t("card.common.retry") }}</el-button>
                </template>
            </div>
        </div>
    </component>
</template>

<script>
import { __cdn } from "@/utils/config";
import cardType from "@/assets/data/author/card.json";
import { getHolidayCard } from "@/service/author/card";
import { isCardOwnedBy, leaveCardPage } from "@/utils/card-page";
import AppLayout from "@/layouts/author/AppLayout.vue";
import DefaultTemplate from "@/components/card/holiday/DefaultTemplate.vue";
import CardChildren from "@/components/card/holiday/CardChildren.vue";
import CardSpring from "@/components/card/holiday/CardSpring.vue";
import CardSpringTwo from "@/components/card/holiday/CardSpringTwo.vue";
import CardNewYear from "@/components/card/holiday/CardNewYear.vue";
import CardChristmas from "@/components/card/holiday/CardChristmas.vue";
import CardQixi from "@/components/card/holiday/CardQixi.vue";
import CardDragonBoat from "@/components/card/holiday/CardDragonBoat.vue";
import CardLantern from "@/components/card/holiday/CardLantern.vue";
import CardAutumn from "@/components/card/holiday/CardAutumn.vue";
import DoubleScreen from "@/components/card/holiday/DoubleScreen.vue";
import OneScreen from "@/components/card/holiday/OneScreen.vue";
import Anniversary from "@/components/card/holiday/CardAnniversary.vue";
import CardAnniversary7 from "@/components/card/holiday/CardAnniversary7.vue";
import User from "@jx3box/jx3box-common/js/user";

export default {
    name: "holidayCard",
    components: {
        AppLayout,
        DefaultTemplate,
        CardChildren,
        CardSpring,
        CardSpringTwo,
        CardNewYear,
        CardChristmas,
        CardQixi,
        CardDragonBoat,
        CardLantern,
        CardAutumn,
        DoubleScreen,
        OneScreen,
        Anniversary,
        CardAnniversary7,
    },
    data: function () {
        return {
            cardType,
            list: [],
            data: {},
            loading: true,
            ready: false,
            errorMessage: "",
        };
    },
    computed: {
        // 用户id
        user_id() {
            return this.$route.query.uid;
        },
        // 打开的卡号id
        my_card_id() {
            return this.$route.query.id;
        },
        // 当前活动的信息
        active_event() {
            return this.list.find((item) => item.id == this.my_card_id);
        },
        // 当前卡号对应的活动id
        event_id() {
            return this.$route.query.event_id;
        },
        // 活动id对应的活动key
        event_key() {
            return this.cardType[this.event_id]?.key;
        },
        // 活动对应的图片地址
        imgLink() {
            return __cdn + `design/card/festival/${this.event_key}/`;
        },
        // 活动对应的图片列表
        imgList() {
            return this.cardType[this.event_id]?.imgList || [];
        },
        // 活动抽中的数量
        fontCount() {
            return this.active_event?.event_reward_count;
        },
        // 当前组件
        event_component() {
            return this.cardType[this.event_id]?.component;
        },
        isTicket() {
            return this.event_component === "CardAnniversary7";
        },
        // 组件数据
        component_data() {
            const _data = {
                anniversary: this.anniversary_data,
                anniversary7: { count: this.fontCount },
                default: this.default_data,
                children: this.children_data,
                spring: this.spring_data,
                spring_two: this.spring_two_data,
                newyear: this.newyear_data,
                christmas: this.christmas_data,
                qixi: this.qixi_data,
                dragon: this.dragon_data,
                lantern: this.newyear_data,
                autumn: this.newyear_data,
                double: this.double_data,
                one: this.one_data,
            };
            return _data[this.cardType[this.event_id]?.type];
        },
        // 默认数据
        default_data() {
            const bg = this.cardType[this.event_id]?.bg;
            const count = this.cardType[this.event_id]?.count;
            const countImgList = String(this.fontCount)
                .split("")
                .map((item) => `${this.imgLink}${item}.png`);
            const size = this.cardType[this.event_id]?.size;
            const percentage = this.cardType[this.event_id]?.percentage;
            const imgList = this.imgList.map((item) => {
                if (Array.isArray(item)) {
                    return item.map((e) => `${this.imgLink}${e}`);
                } else {
                    return `${this.imgLink}${item}`;
                }
            });
            const data = {
                imgList,
                fontCount: this.fontCount,
                countImg: `${this.imgLink}${this.fontCount}.png`,
                countImgList,
                count,
                size,
                percentage,
            };
            if (bg) data.countBg = `${this.imgLink}${bg}`;

            return data;
        },
        // 周年庆-2025
        anniversary_data() {
            const imgList = this.imgList.map((item) => {
                if (Array.isArray(item)) { 
                    return item.map((e) => `${this.imgLink}${e}`);
                } else {
                    return `${this.imgLink}${item}`;
                }
            });
            return {
                count: this.cardType[this.event_id]?.count,
                oneImg: imgList[0],
                bg1: imgList[1],
                bg2: imgList[2],
                imgList: imgList[3],
                txtList: this.cardType[this.event_id]?.txtList,
            };
        },
        // 儿童节
        children_data() {
            return {
                bgImg: `${this.imgLink}bg.png`,
                buttonImg: `${this.imgLink}button.png`,
                bg2Img: `${this.imgLink}bg2.png`,
                countImg: `${this.imgLink}${this.fontCount}.png`,
            };
        },
        // 春节
        spring_data() {
            const hasYear = this.cardType[this.event_id]?.year;
            const _default = {
                letter: `${this.imgLink}letter.png`,
                cover: `${this.imgLink}cover.png`,
                countImg: `${this.imgLink}${this.fontCount}.png`,
            };
            const _year = {
                year: true,
                bg: `${this.imgLink}BG.jpg`,
                cover: `${this.imgLink}cover.png`,
                button: `${this.imgLink}button.png`,
                countImg: `${this.imgLink}${this.fontCount}.png`,
            };
            return hasYear ? _year : _default;
        },
        // 春节双红包
        spring_two_data() {
            return {
                cover: `${this.imgLink}cover.jpg`,
                count: this.fontCount || 30,
                titleList: this.imgList.map((item) => `${this.imgLink}${item}`),
                imgLink: this.imgLink,
            };
        },
        // 元旦
        newyear_data() {
            return {
                fontCount: this.fontCount,
                imgList: this.imgList.map((item) => `${this.imgLink}${item}`),
            };
        },
        // 圣诞
        christmas_data() {
            return {
                countImg: `${this.imgLink}${this.fontCount}.png`,
                imgList: this.imgList.map((item) => `${this.imgLink}${item}`),
            };
        },
        // 七夕
        qixi_data() {
            return {
                fontCount: this.fontCount,
                countImg: `${this.imgLink}${this.fontCount}.png`,
                imgList: this.imgList.map((item) => `${this.imgLink}${item}`),
            };
        },
        // 端午
        dragon_data() {
            return {
                countImg: `${this.imgLink}${this.fontCount}.svg`,
                imgList: this.imgList.map((item) => `${this.imgLink}${item}`),
            };
        },
        double_data() {
            return {
                fontCount: this.fontCount,
                countImg: `${this.imgLink}${this.fontCount}.png`,
                imgList: this.imgList.map((item) => `${this.imgLink}${item}`),
                vImg: `${this.imgLink}v${this.fontCount}.png`,
                bgImg: `${this.imgLink}bg.png`,
            };
        },
        one_data() {
            const key = this.event_key;
            const text = this.cardType[this.event_id]?.text;
            const data = {
                fontCount: this.fontCount,
                imgLink: __cdn + `design/card/festival/${key}.png`,
            };
            if (text) data.text = this.$t("card.holiday.happyDragonBoat");
            return data;
        },
    },
    watch: {
        // 首页 iframe 自带白底和阴影。同源嵌入时让票券浮在首页原有遮罩上。
        isTicket: {
            immediate: true,
            handler(active, previous, onCleanup) {
                const frame = window.frameElement;
                if (!active || !frame?.classList.contains("m-holiday-iframe")) return;
                const { backgroundColor, boxShadow } = frame.style;
                Object.assign(frame.style, { backgroundColor: "transparent", boxShadow: "none" });
                onCleanup(() => Object.assign(frame.style, { backgroundColor, boxShadow }));
            },
        },
        my_card_id: {
            handler: function (id) {
                if (!id) return this.goBack();
                id && this.load();
            },
            immediate: true,
        },
    },
    methods: {
        close() {
            this.goBack();
        },
        goBack() {
            leaveCardPage(this.$router, this.user_id);
        },
        async load() {
            this.loading = true;
            this.ready = false;
            this.errorMessage = "";
            this.list = [];

            if (!User.isLogin()) {
                this.loading = false;
                this.errorMessage = this.$t("card.common.loginRequired");
                return;
            }

            try {
                const res = await getHolidayCard({ _no_page: 1 });
                this.list = res.data.data?.list || [];
                if (!this.checkMatch(this.list)) {
                    this.errorMessage = this.$t("card.common.notFound");
                    return;
                }
                this.ready = Boolean(this.event_component && this.active_event) && (!this.isTicket || this.fontCount > 0);
                if (!this.ready) {
                    this.errorMessage = this.$t("card.common.notFound");
                }
            } catch (error) {
                this.errorMessage = error?.response?.data?.msg || this.$t("card.common.loadFailed");
            } finally {
                this.loading = false;
            }
        },
        checkMatch(list) {
            if (!list || !Array.isArray(list)) return false;
            const cardId = parseInt(this.my_card_id);
            const eventId = parseInt(this.event_id);

            // 验证卡号和活动ID是否有效
            if (isNaN(cardId) || isNaN(eventId)) return false;

            return list.some(
                (item) => item.id == cardId && item.event_id == eventId && isCardOwnedBy(item, this.user_id)
            );
        },
    },
};
</script>

<style lang="less">
.m-main.m-index-popup {
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    background-color: #24292e;
}
.m-main.m-index-popup.is-anniversary-ticket {
    min-height: 0;
    min-width: 0;
    background: transparent;
    .m-card-state {
        background: rgba(28, 24, 55, 0.7);
    }
}
.m-card-state {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    padding: 24px;
    color: #ffffff;
    text-align: center;

    .el-button {
        margin-top: 16px;
    }
}
@import "~@/assets/css/author/pop.less";
</style>
