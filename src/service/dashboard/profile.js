import { $cms, $_https, $next } from "@jx3box/jx3box-common/js/api.js";

import { encryptPassword } from "@/utils/pwd_encrypt";

// 1.资料
// -------------------------------
function getProfile() {
    return $cms().get("/api/cms/user/my/profile");
}
function updateProfile(data) {
    return $cms().put("/api/cms/user/my/profile", data);
}

// 2.头像
// -------------------------------
function updateAvatar(data) {
    return $cms().put("/api/cms/user/my/avatar", data);
}
function uploadAvatar(data) {
    return $cms().post("/api/cms/upload/avatar", data);
}
function getFrames() {
    return $cms()
        .get("/api/cms/config/avatar")
        .then((res) => {
            res.data = res.data?.data || {};
            return res;
        });
}
function getUserOverview(uid) {
    return $cms().get(`/api/cms/user/${uid}/info`, {
        params: {
            __no_cache: 1,
        },
    });
}

// 3.密码
// -------------------------------
function getPasswordStatus() {
    return $cms().get("/api/cms/user/my/password/status");
}

function getAccountStatus() {
    return $cms().get("/api/cms/user/my/account/status");
}

// 发送验证码
function sendVerifyCode(data) {
    return $cms().post("/api/cms/user/account/email/forgot-password", data, {
        app: "jx3box",
    });
}
// 重设密码
async function updatePassword(data = {}) {
    const encryptedPassword = await encryptPassword(data.password || "");
    const params = {};

    if (encryptedPassword.encrypted) {
        params.encrypt = encryptedPassword.version;
    }

    return $cms().put(
        "/api/cms/user/my/password",
        {
            ...data,
            password: encryptedPassword.value,
        },
        { params }
    );
}

// 4.邮箱
// -------------------------------
function checkEmailAvailable(email) {
    return $cms({ mute: true }).get("/api/cms/user/account/email/valid", {
        params: {
            email,
        },
    });
}

function sendBindEmail(data) {
    return $cms({ mute: true }).post("/api/cms/user/account/email/bind", data);
}

function sendVerifyEmail(code) {
    return $cms({ mute: true }).put(
        "/api/cms/user/account/email/verify",
        {
            code,
        },
        { app: "jx3box" }
    );
}

function sendUnbindEmailCode() {
    return $cms({ mute: true }).post("/api/cms/user/account/email/unbind", null, {
        app: "jx3box",
    });
}

function unbindEmail(data) {
    return $cms({ mute: true }).delete("/api/cms/user/account/email/unbind", { data });
}

// 5.互联
function checkOAuth() {
    return $cms().get("/api/cms/account/oauth/status");
}

function unbindOAuth(type) {
    return $cms({
        popType: "alert",
    }).delete(`/api/cms/account/oauth/unbind/${type}`);
}

function getQQbotToken() {
    return $next().get("/api/next2/qqbot/bind-token");
}

function unbindQQbot() {
    return $next().delete("/api/next2/qqbot/bind-token");
}

// 6.微信
// 获取微信二维码
function getWechatQrcode() {
    return $cms().get(`/api/cms/wechat/mp/bind`);
}

// 解除绑定
function unbindWechat() {
    return $cms().get(`/api/cms/wechat/mp/unbind`);
}

// 7.手机
// -------------------------------
function sendPhoneCode(data) {
    return $cms().post("/api/cms/account/oauth/phone/bind", data, {
        app: "jx3box",
    });
}

function verifyPhone(data) {
    return $cms().put("/api/cms/account/oauth/phone/verify", data, {
        app: "jx3box",
    });
}

function checkPhone(params) {
    return $cms().get("/api/cms/account/oauth/phone/check", {
        params,
    });
}

function sendUnbindPhoneCode() {
    return $cms().post("/api/cms/account/oauth/phone/unbind", null, {
        app: "jx3box",
    });
}

function unbindPhone(data) {
    return $cms().delete("/api/cms/account/oauth/phone/unbind", { data });
}

export {
    updateProfile,
    getProfile,
    updateAvatar,
    updatePassword,
    getPasswordStatus,
    getAccountStatus,
    sendVerifyEmail,
    sendUnbindEmailCode,
    unbindEmail,
    checkEmailAvailable,
    sendBindEmail,
    unbindOAuth,
    checkOAuth,
    uploadAvatar,
    getFrames,
    getUserOverview,
    getWechatQrcode,
    unbindWechat,
    sendVerifyCode,
    sendPhoneCode,
    verifyPhone,
    checkPhone,
    sendUnbindPhoneCode,
    unbindPhone,
    getQQbotToken,
    unbindQQbot,
};
