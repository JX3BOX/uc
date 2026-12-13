<template>
    <div class="m-add-feedback">
        <div class="type-box">
            <el-form inline class="m-type-form">
                <el-form-item :label="$t('dashboard.feedback.source')">
                    <el-select
                        v-model="form.type"
                        :placeholder="$t('dashboard.feedback.sourcePlaceholder')"
                        style="width: 200px"
                    >
                        <el-option v-for="(value, key) in types" :key="key" :value="key" :label="value"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item :label="$t('dashboard.feedback.category')">
                    <el-select
                        v-model="form.subtype"
                        :placeholder="$t('dashboard.feedback.categoryPlaceholder')"
                        style="width: 200px"
                    >
                        <el-option v-for="(value, key) in subtypes" :key="key" :value="key" :label="value"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
        </div>
        <div class="m-content">
            <el-input
                v-model="form.content"
                type="textarea"
                :rows="10"
                :placeholder="$t('dashboard.feedback.contentPlaceholder')"
                @paste="handlePaste"
            ></el-input>
        </div>
        <div class="m-feedback-actions">
            <div class="m-feedback-attachment">
                <div class="u-attachment-tip">{{ $t("dashboard.feedback.attachmentTip", { max }) }}</div>
                <el-upload
                    ref="upload"
                    v-model:file-list="files"
                    class="u-upload avatar-uploader"
                    :action="url"
                    list-type="picture-card"
                    :on-preview="handlePictureCardPreview"
                    :auto-upload="false"
                    :on-change="change"
                    :on-exceed="exceed"
                    :limit="max"
                    :title="$t('dashboard.feedback.uploadMedia')"
                    with-credentials
                    accept="image/jpg, image/jpeg, image/gif, image/png, image/bmp, video/mp4, video/quicktime, video/webm, video/ogg, video/x-m4v"
                    multiple
                >
                    <template #file="{ file }">
                        <div class="u-upload-item" @click.stop="handlePictureCardPreview(file)">
                            <img
                                v-if="!isVideoFile(file)"
                                class="el-upload-list__item-thumbnail"
                                :src="file.url"
                                alt=""
                            />
                            <div v-else class="u-upload-video">
                                <video class="u-upload-video__player" :src="file.url" muted preload="metadata"></video>
                                <i class="el-icon-video-play u-upload-video__icon"></i>
                            </div>
                            <button
                                type="button"
                                class="u-upload-remove"
                                :aria-label="$t('dashboard.common.remove')"
                                :title="$t('dashboard.common.remove')"
                                @click.stop="$refs.upload.handleRemove(file)"
                            >
                                <span aria-hidden="true">×</span>
                            </button>
                        </div>
                    </template>
                    <i class="el-icon-plus avatar-uploader-icon"></i>
                </el-upload>
                <el-dialog v-model="dialogVisible" class="m-media-preview">
                    <video
                        v-if="dialogFileType === 'video'"
                        class="u-preview-video"
                        :src="dialogImageUrl"
                        controls
                        :autoplay="false"
                    ></video>
                    <img v-else width="100%" :src="dialogImageUrl" alt="" />
                </el-dialog>
            </div>
            <div class="m-feedback-visible">
                <span class="u-label">{{ $t("dashboard.feedback.public") }}：</span>
                <el-checkbox class="u-checkbox" :true-value="1" :false-value="0" v-model="form.public"></el-checkbox>
                <!-- <el-tooltip v-show="!canSubmit" content="必须先填写类型，子类和内容">
                    <i class="el-icon-question"></i>
                </el-tooltip> -->
            </div>
            <div class="m-feedback-btn">
                <el-button
                    class="u-submit"
                    icon="Promotion"
                    type="primary"
                    :disabled="!canSubmit"
                    @click="submit"
                    :loading="loading"
                    size="large"
                    >{{ $t("dashboard.common.submit") }}</el-button
                >
            </div>
        </div>
    </div>
</template>

<script>
import axios from "axios";
import feedbackData from "@/assets/data/dashboard/feedback.json";
import { __cms } from "@/utils/config";
const API_Root = __cms;
const API = API_Root + "api/cms/upload";

import { feedback } from "@/service/dashboard/feedback";

export default {
    name: "AddFeedback",
    props: {
        max: {
            type: Number,
            default: 6,
        },
    },
    data() {
        return {
            form: {
                type: "",
                subtype: "",
                content: "",
                public: 0,
            },
            url: API,
            files: [],
            loading: false,
            dialogImageUrl: "",
            dialogFileType: "image",
            dialogVisible: false,
        };
    },
    computed: {
        types() {
            return this.localizeMap(feedbackData.types, "feedbackTypes");
        },
        subtypes() {
            return this.localizeMap(feedbackData.subtypes, "feedbackSubtypes");
        },
        canSubmit() {
            return this.form.type && this.form.subtype && this.form.content;
        },
        client() {
            return this.$store.state.client;
        },
        refer() {
            return this.$route.query?.refer ? decodeURIComponent(this.$route.query?.refer) : "";
        },
    },
    watch: {
        "$route.query.type": {
            immediate: true,
            handler(value) {
                this.form.type = typeof value === "string" && Object.hasOwn(feedbackData.types, value) ? value : "";
            },
        },
        "$route.query.subtype": {
            immediate: true,
            handler(value) {
                this.form.subtype = typeof value === "string" && Object.hasOwn(feedbackData.subtypes, value) ? value : "";
            },
        },
    },
    methods: {
        localizeMap(source, name) {
            return Object.keys(source).reduce((result, key) => {
                const path = `dashboard.dataLabels.${name}.${key}`;
                result[key] = this.$te(path) ? this.$t(path) : source[key];
                return result;
            }, {});
        },
        isVideoFile(file) {
            const type = file?.raw?.type || file?.type || "";
            if (type.startsWith("video/")) return true;
            return this.isVideoUrl(file?.url || file?.response?.data?.[0] || "");
        },
        isVideoUrl(url) {
            return /\.(mp4|mov|m4v|webm|ogg)(\?.*)?$/i.test(url || "");
        },
        validateFile(file) {
            const raw = file?.raw || file;
            const type = raw?.type || "";
            const size = raw?.size || 0;
            const isImage = type.startsWith("image/");
            const isVideo = type.startsWith("video/");

            if (!isImage && !isVideo) {
                this.$message.warning(this.$t("dashboard.feedback.mediaOnly"));
                return false;
            }

            if (size > 30 * 1024 * 1024) {
                this.$message.warning(this.$t("dashboard.feedback.fileTooLarge"));
                return false;
            }

            return true;
        },
        async change(file) {
            const attachment = this.files.find((item) => item.uid === file.uid);
            if (!attachment || attachment.status !== "ready") return;
            if (!this.validateFile(file)) {
                this.$refs.upload?.handleRemove(file);
                return;
            }
            attachment.status = "uploading";
            const fdata = new FormData();
            fdata.append("file", file.raw);
            const currentAttachment = () => this.files.find((item) => item.uid === file.uid);
            try {
                const { data } = await axios.post(API, fdata, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                    withCredentials: true,
                    auth: {
                        username: (localStorage && localStorage.getItem("token")) || "",
                        password: "cms common request",
                    },
                });
                // 已移除的附件即使上传完成，也不再加入提交列表。
                const current = currentAttachment();
                if (!current) return;
                if (data.code || !data.data?.[0]) {
                    current.status = "fail";
                    this.$message.error(
                        data.code ? `[${data.code}]${data.msg}` : this.$t("dashboard.feedback.uploadInvalidResponse")
                    );
                    return;
                }
                current.response = data;
                current.status = "success";
            } catch (err) {
                const current = currentAttachment();
                if (!current) return;
                current.status = "fail";
                const error = err?.response?.data;
                this.$message.error(
                    error?.code
                        ? `[${error.code}]${error.msg || error.message}`
                        : this.$t("dashboard.common.networkError")
                );
            }
        },
        // 附件上限
        exceed: function () {
            this.$message.warning(this.$t("dashboard.feedback.attachmentLimit", { max: this.max }));
        },
        handlePictureCardPreview: function (file) {
            this.dialogImageUrl = file.url;
            this.dialogFileType = this.isVideoFile(file) ? "video" : "image";
            this.dialogVisible = true;
        },
        async submit() {
            if (this.loading || !this.canSubmit) return;
            if (this.files.some((file) => file.status === "ready" || file.status === "uploading")) {
                this.$message.warning(this.$t("dashboard.feedback.attachmentsUploading"));
                return;
            }
            if (this.files.some((file) => file.status === "fail")) {
                this.$message.warning(this.$t("dashboard.feedback.attachmentsFailed"));
                return;
            }
            this.loading = true;
            const data = {
                ...this.form,
                images: this.files.map((file) => file.response.data[0]),
                client: this.client,
                refer: this.refer,
            };
            data.content = data.content.replace(/\n/g, "<br/>");
            try {
                await feedback(data);
                this.$message.success(this.$t("dashboard.common.submitSuccess"));
                for (const file of this.files) {
                    if (file.url?.startsWith("blob:")) URL.revokeObjectURL(file.url);
                }
                this.$refs.upload.clearFiles();
                this.resetForm();
            } finally {
                this.loading = false;
            }
        },
        resetForm() {
            this.form = this.$options.data().form;
        },
        handlePaste(event) {
            let remaining = this.max - this.files.length;
            for (const item of event.clipboardData?.items || []) {
                if (item.type.startsWith("image/")) {
                    const file = item.getAsFile();
                    if (!file) continue;
                    // 阻止默认粘贴图片的名字
                    event.preventDefault();
                    if (!this.validateFile(file)) continue;
                    if (remaining <= 0) {
                        this.exceed();
                        break;
                    }
                    const screenshot = new File([file], `${Date.now()}-${file.name}`, { type: file.type });
                    this.$refs.upload.handleStart(screenshot);
                    remaining--;
                }
            }
        },
    },
};
</script>

<style lang="less" scoped>
.m-add-feedback {
    .type-box {
        .el-form-item {
            margin-bottom: 0;
        }
    }

    .m-content {
        margin-top: 20px;
    }
    .m-feedback-actions {
        // display: flex;
        align-items: flex-end;
        justify-content: space-between;
        // .clearfix;
        .mt(20px);
        // .mb(10px);
        .u-upload {
            .el-upload-list {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
            }
            .el-upload--picture-card,
            .el-upload-list__item {
                height: 72px;
                width: 72px;
                line-height: 72px;
            }
            .el-icon-plus {
                .fz(16px);
            }
        }
        .u-attachment-tip {
            color: #909399;
            .fz(12px, 1.6);
            .mb(8px);
        }
        .u-upload-item {
            position: relative;
            width: 100%;
            height: 100%;
            cursor: pointer;
            overflow: hidden;
            &:hover .u-upload-remove,
            &:focus-within .u-upload-remove {
                opacity: 1;
            }
        }
        .u-upload-remove {
            position: absolute;
            top: 4px;
            right: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            padding: 0;
            border: 0;
            border-radius: 50%;
            background: rgb(0 0 0 / 65%);
            color: #fff;
            font-size: 20px;
            line-height: 1;
            cursor: pointer;
            opacity: 0;
            transition: opacity 0.15s;
            &:hover {
                background: #f56c6c;
            }
            @media (hover: none) {
                opacity: 1;
            }
        }
        .u-upload-video {
            position: relative;
            width: 100%;
            height: 100%;
            background: #111;
            &__player {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            &__icon {
                position: absolute;
                top: 50%;
                left: 50%;
                color: #fff;
                .fz(20px);
                transform: translate(-50%, -50%);
                text-shadow: 0 2px 8px rgb(0 0 0 / 35%);
            }
        }
    }
    .m-public {
        .mb(10px);
        .fr;

        .u-label {
            margin-right: 5px;
        }

        .u-checkbox {
            margin-right: 10px;
        }

        .u-submit {
            margin-left: 10px;
        }
    }
}
.m-feedback-visible {
    .fz(13px);
    .flex(y);
    justify-content: flex-end;
}
.m-feedback-visible,
.m-feedback-btn {
    .x(right);
    .mt(10px);
}
.m-feedback-btn .el-button {
    padding-left: 40px;
    padding-right: 40px;
}
.m-media-preview {
    .u-preview-video {
        width: 100%;
        max-height: 70vh;
        background: #000;
    }
}

@media screen and (max-width: @phone) {
    .m-add-feedback {
        padding-bottom: 16px;

        .type-box {
            .el-form-item {
                display: block;
                width: 100%;
                margin-right: 0;
                margin-bottom: 16px;
            }
        }

        :deep(.el-form-item__label) {
            display: block;
            width: 100%;
            height: auto;
            padding: 0 0 6px;
            line-height: 24px;
            text-align: left;
        }

        :deep(.el-form-item__content) {
            display: block;
            margin-left: 0 !important;
            line-height: normal;
        }

        :deep(.el-select),
        :deep(.el-input),
        :deep(.el-textarea) {
            width: 100% !important;
        }

        :deep(.el-input__wrapper) {
            min-height: 42px;
        }

        :deep(.el-textarea__inner) {
            min-height: 220px !important;
            padding: 12px;
        }

        .m-feedback-actions {
            .u-upload {
                :deep(.el-upload-list--picture-card) {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 10px;
                    width: 100%;
                }

                :deep(.el-upload--picture-card) {
                    grid-column: 1 / -1;
                    width: 100%;
                    height: 116px;
                    line-height: 116px;
                }

                :deep(.el-upload-list__item) {
                    width: 100%;
                    height: auto;
                    margin: 0;
                    aspect-ratio: 1;
                }
            }
        }
    }

    .m-feedback-visible,
    .m-feedback-btn {
        justify-content: flex-start;
        margin-top: 12px;
    }

    .m-feedback-btn :deep(.el-button) {
        width: 100%;
        min-height: 44px;
        margin: 0;
    }
}
</style>
