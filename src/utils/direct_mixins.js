import { normalizeRedirectUrl } from "@/utils/account/redirect.js";

export const directMixins = {
    data() {
        return {
            redirect: "",
            redirect_button: "",
            homepage: "/",
            isAlternate: false,
        };
    },
    mounted() {
        // 其它页面带redirect跳转过来时
        let search = new URLSearchParams(location.search);
        let redirect = normalizeRedirectUrl(search.get("redirect"));
        if (redirect) {
            sessionStorage.setItem("redirect", redirect);
        }

        this.checkDirect();
    },
    methods: {
        checkDirect: function () {
            // 读取sessionStorage中的redirect
            const redirect = normalizeRedirectUrl(sessionStorage.getItem("redirect"));
            if (redirect) {
                this.redirect = redirect;
                this.redirect_button = this.$t("account.common.redirectingSoon");
            } else {
                this.redirect = this.homepage;
                this.redirect_button = this.$t("account.common.backHome");
            }

            this.isAlternate = sessionStorage.getItem("alternate") == 1;
        },
        skip: function () {
            if (this.redirect) {
                setTimeout(() => {
                    location.href = this.redirect;
                }, 1200);
            }
        }
    },
};
