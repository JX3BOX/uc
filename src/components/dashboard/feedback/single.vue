<template>
    <div class="m-feed-single">
        <ContentSkeleton v-if="loading" variant="form" :rows="8" />
        <template v-else-if="data">
        <div class="m-feed-content">
            <main class="m-single-content">
                <div class="m-type">
                    <div class="u-title">
                        <!-- <span class="u-status" :style="{ backgroundColor: statusColors[data.status] }">{{
                            statusMap[data.status]
                        }}</span> -->
                        <el-tag :type="statusTypes[data.status]">{{ statusMap[data.status] }}</el-tag>
                        <div class="u-type">
                            <span class="u-value">{{ types[data.type] }}</span>
                            <span class="u-value">{{ subtypes[data.subtype] }}</span>
                        </div>
                    </div>
                    <div class="m-actions" v-if="canCancelTicket || canUrgeTicket || (isTeammate && data.status < 12)">
                        <el-button
                            v-if="canCancelTicket"
                            class="u-action-btn is-cancel"
                            type="danger"
                            plain
                            icon="CircleClose"
                            :loading="closeTicketLoading"
                            :disabled="closeTicketLoading"
                            @click.stop="onCancelTicket"
                        >
                            {{ $t("dashboard.feedback.cancelTicket") }}
                        </el-button>
                        <el-button
                            v-if="canUrgeTicket"
                            class="u-action-btn is-urgent"
                            type="warning"
                            plain
                            icon="Bell"
                            :loading="urgeTicketLoading"
                            :disabled="urgeTicketLoading"
                            @click.stop="onUrgeTicket"
                        >
                            {{ $t("dashboard.feedback.urgeTicket") }}
                        </el-button>
                        <el-dropdown
                            v-if="isTeammate && data.status < 12"
                            split-button
                            trigger="click"
                            type="primary"
                            @click.stop="onDeal"
                        >
                            <i class="el-icon-s-tools u-dropdown-icon"></i>
                            {{ statusText(data.status) }}
                            <template #dropdown>
                                <el-dropdown-menu>
                                    <el-dropdown-item @click="handleEdit">
                                        <el-button class="u-btn" type="primary" icon="Edit">{{
                                            $t("dashboard.common.edit")
                                        }}</el-button>
                                    </el-dropdown-item>
                                    <el-dropdown-item @click="handleTransfer">
                                        <el-button class="u-btn" type="warning" icon="Right">{{
                                            $t("dashboard.feedback.transfer")
                                        }}</el-button>
                                    </el-dropdown-item>
                                    <template v-if="data.status === 2">
                                        <el-dropdown-item @click="handleCoordination">
                                            <el-button class="u-btn" type="success" icon="Help">{{
                                                $t("dashboard.feedback.coordinate")
                                            }}</el-button>
                                        </el-dropdown-item>

                                        <el-dropdown-item @click="handleClose">
                                            <el-button class="u-btn" type="info" icon="CircleClose"
                                                >{{ $t("dashboard.common.close") }}
                                            </el-button>
                                        </el-dropdown-item>
                                    </template>
                                </el-dropdown-menu>
                            </template>
                        </el-dropdown>
                    </div>
                </div>
                <div class="m-block m-user">
                    <div class="u-subblock">
                        <span class="u-label">{{ $t("dashboard.common.submitter") }}：</span>
                        <a class="u-item u-user" :href="authorLink(data.user.id)" target="_blank">
                            <img class="u-user-avatar" :src="showAvatar(data.user.avatar)" />
                            <span class="u-user-name">{{ data.user.display_name }}</span>
                        </a>
                    </div>
                    <div class="u-subblock">
                        <span class="u-label">{{ $t("dashboard.common.client") }}：</span>
                        <i class="u-client" :class="[data.client, `u-${data.client}`]">{{ client }}</i>
                    </div>
                    <div class="u-subblock">
                        <span class="u-label">{{ $t("dashboard.common.submittedAt") }}：</span>
                        <span>{{ formateTime(data.created_at) }}</span>
                    </div>
                    <div class="u-subblock" v-if="data.refer">
                        <span class="u-label">{{ $t("dashboard.feedback.source") }}：</span>
                        <a class="u-source-link" :href="data.refer" target="_blank">{{ data.refer }}</a>
                    </div>
                </div>
                <div class="m-block m-dev">
                    <div class="u-subblock">
                        <span class="u-label">{{ $t("dashboard.feedback.assignedTo") }}：</span>
                        <div class="u-list u-list-assign" v-if="data.assign_user && data.assign_user.length">
                            <a
                                class="u-item u-assign"
                                :href="authorLink(assign.id)"
                                target="_blank"
                                v-for="assign in data.assign_user"
                                :key="assign.id"
                            >
                                <img class="u-assign-avatar" :src="showAvatar(assign.avatar)" />
                                <span class="u-assign-name">{{ assign.display_name }}</span>
                            </a>
                        </div>
                        <div class="u-list u-list-assign" v-else>
                            <a class="u-item u-assign" :href="authorLink(1)" target="_blank">
                                <img
                                    class="u-assign-avatar"
                                    :src="showAvatar('https://oss.jx3box.com/upload/avatar/2021/3/18/6568744.png')"
                                />
                                <span class="u-assign-name">JX3BOX</span>
                            </a>
                        </div>
                    </div>
                    <div class="u-subblock" v-if="data.coordination_user?.length">
                        <span class="u-label">{{ $t("dashboard.feedback.coordinators") }}：</span>
                        <div class="u-list u-list-assign">
                            <a
                                class="u-item u-assign"
                                :href="authorLink(item.id)"
                                target="_blank"
                                v-for="item in data.coordination_user"
                                :key="item.id"
                            >
                                <img class="u-assign-avatar" :src="showAvatar(item.avatar)" />
                                <span class="u-assign-name">{{ item.display_name }}</span>
                            </a>
                        </div>
                    </div>
                    <div class="u-subblock">
                        <span class="u-label">{{ $t("dashboard.feedback.relatedRepository") }}：</span>
                        <div class="u-list u-list-repo">
                            <a
                                class="u-repo u-item"
                                :href="formateGithub(data.repository)"
                                v-if="data.repository"
                                target="_blank"
                            >
                                <img class="u-repo-icon" src="@/assets/img/dashboard/feedback/github.svg" alt="" />
                                <span class="u-repo-name">{{ data.repository }}</span>
                            </a>
                            <div class="u-null" v-else>-</div>
                        </div>
                    </div>
                </div>
                <el-steps class="m-steps" :active="currentStep" align-center finish-status="success">
                    <el-step :title="step.text" v-for="step in statusList" :key="step.value" />
                </el-steps>
                <div class="m-content m-textarea">
                    <el-divider content-position="left"
                        ><i class="el-icon-edit-outline"></i> {{ $t("dashboard.feedback.content") }}</el-divider
                    >
                    <div class="u-detail">
                        <span v-html="sanitizedHTML(feedbackContent.body)"></span>
                    </div>
                </div>
                <div v-if="feedbackContent.groups.length" class="m-device-info m-textarea">
                    <el-divider content-position="left">
                        <el-icon style="vertical-align: middle"><Cpu /></el-icon> {{ $t("dashboard.feedback.deviceInfo") }}
                    </el-divider>
                    <div class="u-device-grid">
                        <section v-for="(group, index) in feedbackContent.groups" :key="index" class="u-device-group">
                            <h4 v-if="group.title">{{ group.title }}</h4>
                            <dl>
                                <div v-for="(field, fieldIndex) in group.fields" :key="fieldIndex" class="u-device-field">
                                    <dt v-if="field.label">{{ field.label }}</dt>
                                    <dd>{{ field.value }}</dd>
                                </div>
                            </dl>
                        </section>
                    </div>
                </div>
                <div class="m-attachment m-textarea">
                    <el-divider content-position="left"
                        ><i class="el-icon-picture-outline-round"></i>
                        {{ $t("dashboard.feedback.attachments") }}</el-divider
                    >
                    <div v-if="attachments.length" class="u-detail">
                        <div class="u-attachment-summary">
                            {{ $t("dashboard.feedback.attachmentCount", { count: attachments.length }) }}
                            <span v-if="imageAttachments.length || videoAttachments.length">
                                <span v-if="imageAttachments.length"
                                    >，{{
                                        $t("dashboard.feedback.imageCount", { count: imageAttachments.length })
                                    }}</span
                                >
                                <span v-if="videoAttachments.length"
                                    >，{{
                                        $t("dashboard.feedback.videoCount", { count: videoAttachments.length })
                                    }}</span
                                >
                            </span>
                        </div>
                        <div class="u-media-grid">
                            <div
                                class="u-media-card is-image"
                                v-for="(img, index) in imageAttachments"
                                :key="`img-${index}`"
                            >
                                <el-image
                                    :src="img"
                                    fit="cover"
                                    lazy
                                    :preview-src-list="imageAttachments"
                                    :initial-index="index"
                                />
                                <div class="u-media-meta">
                                    {{ $t("dashboard.feedback.imageNumber", { number: index + 1 }) }}
                                </div>
                            </div>
                            <div
                                class="u-media-card is-video"
                                v-for="(video, index) in videoAttachments"
                                :key="`video-${index}`"
                            >
                                <video
                                    class="u-media-video"
                                    :src="video"
                                    controls
                                    preload="metadata"
                                    :autoplay="false"
                                ></video>
                                <div class="u-media-meta">
                                    {{ $t("dashboard.feedback.videoNumber", { number: index + 1 }) }}
                                </div>
                            </div>
                        </div>
                    </div>
                    <el-empty v-else :description="$t('dashboard.feedback.noAttachments')"></el-empty>
                </div>
                <div class="m-feedback-thx">
                    <el-divider content-position="left"
                        ><i class="el-icon-coin"></i> {{ $t("dashboard.feedback.reward") }}
                        <el-button v-if="isAdmin" class="u-thx-trigger" type="success" @click="onThx" size="small">{{
                            $t("dashboard.feedback.reviewReward")
                        }}</el-button></el-divider
                    >
                    <div class="u-thx-table">
                        <el-table stripe border :data="thxData">
                            <el-table-column
                                :label="$t('dashboard.feedback.rewardParticipants')"
                                prop="ext_operate_user_info"
                            >
                                <template #default="{ row }">
                                    <div class="m-user">
                                        <img class="u-gift" svg-inline :src="giftUrl" />
                                        <a
                                            class="u-item u-user"
                                            :href="authorLink(row.ext_operate_user_info.id)"
                                            target="_blank"
                                        >
                                            <img
                                                class="u-user-avatar"
                                                :src="showAvatar(row.ext_operate_user_info.avatar)"
                                            />
                                            <span class="u-user-name">{{
                                                row.ext_operate_user_info.display_name
                                            }}</span>
                                        </a>
                                    </div>
                                </template>
                            </el-table-column>
                            <el-table-column :label="$t('dashboard.common.boxcoin')" prop="count">
                                <template #default="{ row }">
                                    <span class="u-count">+{{ row.count }}</span>
                                </template>
                            </el-table-column>
                            <el-table-column :label="$t('dashboard.feedback.message')" prop="remark"></el-table-column>
                            <el-table-column :label="$t('dashboard.common.time')" prop="created_at">
                                <template #default="{ row, $index }">
                                    <time :datetime="row.created_at">{{ row.created_at }}</time>

                                    <span class="u-delete" v-if="isSuperAdmin" @click="recovery(row, $index)">
                                        <i class="el-icon-delete"></i>{{ $t("dashboard.common.revoke") }}
                                    </span>
                                </template>
                            </el-table-column>
                        </el-table>
                    </div>
                </div>
                <div class="m-reply" v-if="done">
                    <el-divider content-position="left"
                        ><i class="el-icon-chat-line-square"></i>
                        {{ $t("dashboard.feedback.replyHandling") }}</el-divider
                    >
                    <CommonComment :id="id" category="feedback" order="desc" :support-video="true" />
                </div>
            </main>

            <Homework
                v-model="showThx"
                :title="$t('dashboard.feedback.reward')"
                :postType="postType"
                :postId="id"
                client="std"
                :userId="data.user_id"
                :article-id="~~id"
                category="feedback"
                :placeholder="$t('dashboard.feedback.rewardPlaceholder')"
                @updateRecord="loadRecord"
            ></Homework>
        </div>
        <div class="m-feed-log">
            <el-divider content-position="left">
                <i class="el-icon-document"></i>{{ $t("dashboard.feedback.logs") }}
            </el-divider>

            <ContentSkeleton v-if="logLoading" variant="list" :rows="4" compact />
            <el-timeline v-else-if="logs.length" :reverse="false">
                <el-timeline-item v-for="(log, index) in logs" :key="index" :timestamp="log.created_at">
                    <div class="u-op">
                        <span class="u-label">{{ $t("dashboard.feedback.operator") }}:</span>
                        <a class="u-item u-user" :href="authorLink(log.operator.id)" target="_blank">
                            <img class="u-avatar" :src="showAvatar(log.operator.avatar)" />
                            <span class="u-name">{{ log.operator.display_name }}</span>
                        </a>
                    </div>
                    <div class="u-content" v-if="log.status === 1 || log.status === 4">
                        {{
                            $t(
                                log.status === 1
                                    ? "dashboard.feedback.logAssigned"
                                    : "dashboard.feedback.logTransferred"
                            )
                        }}
                        <a
                            class="u-item u-user"
                            v-for="(item, i) in log.assign_list"
                            :key="i"
                            :href="authorLink(log.operator.id)"
                            target="_blank"
                        >
                            <img class="u-avatar" :src="showAvatar(item.avatar)" />
                            <span class="u-name">{{ item.display_name }}</span>
                        </a>
                    </div>
                    <div class="u-content" v-else-if="log.status === 5">
                        {{ $t("dashboard.feedback.invited") }}
                        <a
                            class="u-item u-user"
                            v-for="(item, i) in log.coordination_list"
                            :key="i"
                            :href="authorLink(item.id)"
                            target="_blank"
                        >
                            <img class="u-avatar" :src="showAvatar(item.avatar)" />
                            <span class="u-name">{{ item.display_name }}</span>
                        </a>
                        {{ $t("dashboard.feedback.toCoordinate") }}
                    </div>
                    <div class="u-content" v-else>
                        {{ $t("dashboard.feedback.ticketAction", { action: logMap(log.status) }) }}
                    </div>
                    <div class="u-remark" v-if="log.remark">{{ log.remark || "-" }}</div>
                </el-timeline-item>
            </el-timeline>
            <el-empty v-else :description="$t('dashboard.feedback.noLogs')"></el-empty>
        </div>
        <assign
            v-if="assignVisible"
            :visible="assignVisible"
            :teams="teammates"
            :staged="data"
            :type="opType"
            @update="load"
            @close="assignVisible = false"
        ></assign>
        <edit
            v-if="editVisible"
            :visible="editVisible"
            :staged="data"
            @update="load"
            @close="editVisible = false"
        ></edit>
        <status
            v-if="statusVisible"
            :visible="statusVisible"
            :isClose="isClose"
            :staged="data"
            @update="load"
            @close="statusVisible = false"
        ></status>
        </template>
    </div>
</template>

<script>
import DOMPurify from "dompurify";
import { closeMyFeedback, getFeedback, getFeedbackLog, urgeMyFeedback } from "@/service/dashboard/feedback";
import { getTeammates } from "@/service/dashboard/index";
import feedbackData from "@/assets/data/dashboard/feedback.json";
const { statusColors, statusTypes } = feedbackData;
import { showAvatar, authorLink } from "@jx3box/jx3box-common/js/utils";
import moment from "moment";
import CommonComment from "@jx3box/jx3box-ui/src/single/Comment.vue";
// 打赏相关
import { getPostBoxcoinRecords, recoveryBoxcoin } from "@/service/dashboard/thx.js";
import Homework from "@jx3box/jx3box-ui/src/interact/Homework.vue";
import User from "@jx3box/jx3box-common/js/user";
import AdminGift from "@jx3box/jx3box-ui/assets/img/widget/admin_gift.svg";
import assign from "./components/assign.vue";
import edit from "./components/edit.vue";
import status from "./components/status.vue";
import jx3boxData from "@jx3box/jx3box-common/data/jx3box.json";
const { __clients } = jx3boxData;
export default {
    name: "FeedbackSingle",
    components: {
        CommonComment,
        Homework,
        assign,
        edit,
        status,
    },
    data() {
        return {
            data: "",

            loading: false,

            statusColors,
            statusTypes,

            done: false,

            teammates: [],

            // 打赏相关
            thxData: [],
            showThx: false,
            postType: "feedback",
            giftUrl: AdminGift,

            logs: [],
            logLoading: false,

            assignVisible: false,
            editVisible: false,
            opType: "assign",
            statusVisible: false,
            isClose: false,
            closeTicketLoading: false,
            urgeTicketLoading: false,
        };
    },
    computed: {
        feedbackContent() {
            const content = this.data?.content || "";
            const marker = /=+\s*本机信息\s*=+/.exec(content);
            if (!marker) return { body: content, groups: [] };
            const element = document.createElement("div");
            element.innerHTML = DOMPurify.sanitize(
                content.slice(marker.index + marker[0].length).replace(/<br\s*\/?\s*>/gi, "\n").replace(/<\/p>/gi, "\n")
            );
            const groups = [];
            let group;
            for (const line of element.textContent.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)) {
                const heading = /^【(.+)】$/.exec(line);
                if (heading) {
                    group = { title: heading[1], fields: [] };
                    groups.push(group);
                    continue;
                }
                if (!group) {
                    group = { title: "", fields: [] };
                    groups.push(group);
                }
                const field = /^([^：:]+)[：:]\s*(.*)$/.exec(line);
                group.fields.push(field ? { label: field[1], value: field[2] } : { label: "", value: line });
            }
            return {
                body: content.slice(0, marker.index).replace(/(?:\s|<br\s*\/?\s*>)+$/gi, ""),
                groups,
            };
        },
        types() {
            return this.localizeMap(feedbackData.types, "feedbackTypes");
        },
        subtypes() {
            return this.localizeMap(feedbackData.subtypes, "feedbackSubtypes");
        },
        statusMap() {
            return this.localizeMap(feedbackData.statusMap, "feedbackStatuses");
        },
        id() {
            return this.$route.params.id;
        },
        isTeammate() {
            return this.$store.state.isTeammate;
        },
        isAdmin() {
            return User.isAdmin();
        },
        isSuperAdmin() {
            return User.isSuperAdmin();
        },
        statusList() {
            const _list = Object.entries(this.statusMap).map(([key, value]) => {
                return {
                    text: value,
                    value: ~~key,
                };
            });
            const filterStatus = this.data.status === 11 ? 10 : 11;
            const list = _list.filter((item) => item.value !== filterStatus);
            return list;
        },
        currentStep() {
            const index = this.statusList.findIndex((item) => item.value === this.data.status) + 1;
            return index;
        },
        client() {
            const path = `dashboard.dataLabels.clients.${this.data.client}`;
            return this.$te(path) ? this.$t(path) : __clients[this.data.client] || this.data.client;
        },
        attachments() {
            return Array.isArray(this.data?.images) ? this.data.images.filter(Boolean) : [];
        },
        imageAttachments() {
            return this.attachments.filter((item) => !this.isVideoUrl(item));
        },
        videoAttachments() {
            return this.attachments.filter((item) => this.isVideoUrl(item));
        },
        isTicketOwner() {
            const user = User.getInfo();
            const ownerId = Number(this.data?.user_id || this.data?.user?.id);
            return User.isLogin() && Number(user?.uid) === ownerId;
        },
        isTicketFinalStatus() {
            return [10, 11, 12].includes(Number(this.data?.status));
        },
        hasUrgedTicket() {
            return Boolean(this.data?.is_urgent);
        },
        canCancelTicket() {
            return this.isTicketOwner && !this.isTicketFinalStatus;
        },
        canUrgeTicket() {
            return this.isTicketOwner && ![0, 10, 11, 12].includes(Number(this.data?.status)) && !this.hasUrgedTicket;
        },
    },
    watch: {
        id: {
            immediate: true,
            handler(val) {
                if (val) {
                    this.load();
                }
            },
        },
    },
    mounted() {
        this.loadTeammates();

        this.loadRecord();
    },
    methods: {
        localizeMap(source, name) {
            return Object.keys(source).reduce((result, key) => {
                const path = `dashboard.dataLabels.${name}.${key}`;
                result[key] = this.$te(path) ? this.$t(path) : source[key];
                return result;
            }, {});
        },
        logMap(status) {
            let str = this.$t("dashboard.common.create");
            if (status === 2) {
                str = this.$t("dashboard.feedback.startProcessing");
            }
            if (status === 10) {
                str = this.$t("dashboard.feedback.processingComplete");
            }
            if (status === 11) {
                str = this.$t("dashboard.common.close");
            }
            if (status === 12) {
                str = this.$t("dashboard.feedback.finished");
            }
            return str;
        },
        statusText(status) {
            let str = this.$t("dashboard.feedback.process");
            if (status === 0) {
                str = this.$t("dashboard.feedback.assign");
            } else if (status === 1) {
                str = this.$t("dashboard.feedback.startProcessing");
            } else if (status === 2) {
                str = this.$t("dashboard.feedback.processingComplete");
            } else if (status === 10 || status === 11) {
                str = this.$t("dashboard.feedback.endTicket");
            }
            return str;
        },
        load() {
            this.getData();
            this.loadLogs();
        },
        onDeal() {
            if (this.data.status === 0) {
                // 待处理 指派
                this.handleAssign();
            }
            if (
                this.data.status === 1 ||
                this.data.status === 2 ||
                this.data.status === 10 ||
                this.data.status === 11
            ) {
                this.handleStatus();
            }
        },
        handleAssign() {
            this.opType = "assign";
            this.assignVisible = true;
        },
        handleTransfer() {
            this.opType = "transfer";
            this.assignVisible = true;
        },
        handleCoordination() {
            this.opType = "coordination";
            this.assignVisible = true;
        },
        handleStatus() {
            this.isClose = false;
            this.statusVisible = true;
        },
        handleEdit() {
            this.editVisible = true;
        },
        handleClose() {
            this.isClose = true;
            this.statusVisible = true;
        },
        async onCancelTicket() {
            if (!this.canCancelTicket || this.closeTicketLoading) return;

            try {
                const { value } = await this.$prompt(
                    this.$t("dashboard.feedback.cancelRemark"),
                    this.$t("dashboard.feedback.cancelTicket"),
                    {
                        confirmButtonText: this.$t("dashboard.common.confirm"),
                        cancelButtonText: this.$t("dashboard.common.cancel"),
                        inputPlaceholder: this.$t("dashboard.common.remarkPlaceholder"),
                        inputValidator: (value) => {
                            return !!String(value || "").trim() || this.$t("dashboard.common.remarkPlaceholder");
                        },
                    }
                );
                const remark = String(value || "").trim();
                this.closeTicketLoading = true;
                await closeMyFeedback(this.id, { remark });
                this.$message.success(this.$t("dashboard.common.cancelSuccess"));
                this.load();
            } catch (error) {
                if (error !== "cancel" && error !== "close") {
                    this.$message.error(error?.response?.data?.msg || this.$t("dashboard.common.cancelFailed"));
                }
            } finally {
                this.closeTicketLoading = false;
            }
        },
        async onUrgeTicket() {
            if (!this.canUrgeTicket || this.urgeTicketLoading) return;

            try {
                await this.$confirm(
                    this.$t("dashboard.feedback.urgeConfirm"),
                    this.$t("dashboard.feedback.urgeTicket"),
                    {
                        confirmButtonText: this.$t("dashboard.common.confirm"),
                        cancelButtonText: this.$t("dashboard.common.cancel"),
                        type: "warning",
                    }
                );
                this.urgeTicketLoading = true;
                await urgeMyFeedback(this.id);
                this.$message.success(this.$t("dashboard.feedback.urgeSuccess"));
                this.load();
            } catch (error) {
                if (error !== "cancel" && error !== "close") {
                    this.$message.error(error?.response?.data?.msg || this.$t("dashboard.feedback.urgeFailed"));
                }
            } finally {
                this.urgeTicketLoading = false;
            }
        },
        loadLogs() {
            this.logLoading = true;
            getFeedbackLog(this.id)
                .then((res) => {
                    this.logs = res.data.data;
                })
                .finally(() => {
                    this.logLoading = false;
                });
        },
        async getData() {
            try {
                this.loading = true;
                let res = await getFeedback(this.id);
                this.data = res.data.data;
                this.data.images = Array.isArray(this.data.images) ? this.data.images : [];
                this.data.content = this.data.content.replace(/\n/g, "<br>");
                this.done = true;
            } catch (e) {
                console.log(e);
            } finally {
                this.loading = false;
            }
        },
        async loadTeammates() {
            try {
                let res = await getTeammates();
                // this.teammates = res.data.data
                this.teammates = res.data.data.filter(
                    (item) => item.group && ["mp", "developer", "editor", "designer"].includes(item.group)
                );
            } catch (e) {
                console.log(e);
            }
        },
        back() {
            this.$router.go(-1);
        },
        authorLink,
        showAvatar,
        formateTime(time) {
            return moment(time).format("YYYY-MM-DD HH:mm:ss");
        },
        formateGithub(val) {
            return `https://github.com/JX3BOX/${val}`;
        },
        formateDuty(val) {
            return (
                (val &&
                    val.reduce((prev, curr) => {
                        return prev + " | " + curr;
                    })) ||
                ""
            );
        },

        sanitizedHTML(html) {
            return DOMPurify.sanitize(html);
        },
        isVideoUrl(url) {
            return /\.(mp4|mov|m4v|webm|ogg)(\?.*)?$/i.test(url || "");
        },

        // 打赏相关
        onThx() {
            this.showThx = true;
        },
        loadRecord() {
            getPostBoxcoinRecords(this.postType, this.id, { pageSize: 12, pageIndex: 1 }).then((res) => {
                this.thxData = res.data.data?.list || [];
            });
        },
        recovery: function (item, i) {
            this.$alert(this.$t("dashboard.feedback.revokeConfirm"), this.$t("dashboard.common.confirm"), {
                confirmButtonText: this.$t("dashboard.common.confirm"),
                callback: (action) => {
                    if (action == "confirm") {
                        recoveryBoxcoin(item.id).then(() => {
                            this.$message({
                                message: this.$t("dashboard.feedback.revokeSuccess"),
                                type: "success",
                            });
                            this.thxData.splice(i, 1);
                        });
                    }
                },
            });
        },
    },
};
</script>
<style lang="less">
@import "~@/assets/css/dashboard/feedback_single.less";
.m-device-info {
    .u-device-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
        gap: 16px;
    }
    .u-device-group {
        padding: 16px;
        border: 1px solid var(--el-border-color-light);
        border-radius: 6px;
        background: var(--el-fill-color-light);
        min-width: 0;
        h4 { margin: 0 0 12px; font-size: 14px; }
        dl { margin: 0; }
    }
    .u-device-field {
        display: flex;
        gap: 12px;
        padding: 4px 0;
        font-size: 13px;
        line-height: 1.6;
        dt { flex: 0 0 90px; color: var(--el-text-color-secondary); }
        dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
    }
}
</style>
