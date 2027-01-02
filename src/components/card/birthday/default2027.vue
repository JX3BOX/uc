<template>
    <div class="p-birthday b27-page" :class="{ 'b27-stage-on': showStage, 'b27-locked': isLocked, 'b27-mobile': isMobile }">
        <template v-if="errorKey">
            <span role="status">{{ $t(errorKey) }}</span>
            <el-button type="primary" @click="loadData">{{ $t("card.common.retry") }}</el-button>
        </template>
        <span v-else-if="!data">{{ $t("card.common.loading") }}</span>
        <template v-else-if="birthday">
            <div :key="stageKey" ref="viewport" class="b27-viewport">
                <div ref="stage" class="b27-stage">
                    <!-- 新页面：围圆选牌（在旧页面后面，扫掠时旧页面往里弯 / 被彩色光波扫掉，它从后面露出来，全程实时运行） -->
                    <div ref="pageNew" class="b27-page-new">
                        <img class="b27-bg" :src="imgPath + 'bg.jpg'" alt="" />
                        <canvas ref="stars2" class="b27-stars" width="3840" height="2160" aria-hidden="true"></canvas>
                        <div ref="zone" class="b27-zone">
                            <div ref="ringWrap" class="b27-ring-wrap">
                                <div ref="ring" class="b27-ring"></div>
                            </div>
                        </div>
                        <div ref="chooseTip" class="b27-tip b27-choose-tip">
                            <img :src="imgPath + 'choose-tip.png'" alt="" />
                            <span class="b27-tip-txt">{{ isLocked ? "请侠士生日当天再来试试吧~" : "请选择你的心选卡牌" }}</span>
                        </div>
                    </div>
                    <!-- 旧页面 + 星空背景：整层朝波源凹进去，再被圆形波前扫掉 -->
                    <div ref="world" class="b27-world">
                        <img class="b27-bg" :src="imgPath + 'bg.jpg'" alt="" />
                        <canvas ref="stars" class="b27-stars" width="3840" height="2160" aria-hidden="true"></canvas>
                        <div ref="openText" class="b27-open-text">
                            <img :src="imgPath + 'open-text.png'" alt="" />
                            <span>星轨流转，生辰将至，愿星光为你送上祝福。</span>
                        </div>
                        <svg ref="logo1" class="b27-logo1" viewBox="0 0 240 240" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g fill="none"><g>
    <path d="M107.5,201.18l-25.45-14.7a40.18,40.18,0,0,1-8.71,2.42,83.87,83.87,0,0,1-8.65.9c-1.28.09-2.49.17-3.7.28a5.92,5.92,0,0,1-.7,0A6.38,6.38,0,0,1,53.85,183a.62.62,0,0,1,0-.13c0-.84.1-1.68.14-2.52.17-3.13.37-6.36.83-9.62l-1.39-.8a20,20,0,0,1-10-17.32V130.91l-.46-.26a6.19,6.19,0,0,1,.46-11.5V90.22a5,5,0,0,0-2.5-4.33L27.5,78.13A5,5,0,0,0,20,82.46v83.72A20,20,0,0,0,30,183.5l72.5,41.86A5,5,0,0,0,110,221V205.51A5,5,0,0,0,107.5,201.18Z"/>
    <path d="M212.5,78.13l-13.43,7.76a5,5,0,0,0-2.5,4.33v62.43a20,20,0,0,1-10,17.32L132.5,201.18a5,5,0,0,0-2.5,4.33V221a5,5,0,0,0,7.5,4.33L210,183.5a20,20,0,0,0,10-17.32V82.46C220,77.7,216.63,75.75,212.5,78.13Z"/>
    <path d="M37.5,60.81l13.44,7.76a5,5,0,0,0,5,0L110,37.36a20,20,0,0,1,20,0l36.57,21.11a19.2,19.2,0,0,1,.45-2,7.27,7.27,0,0,1,7-5.66,8,8,0,0,1,4.12,1.2,23.13,23.13,0,0,1,3.79,2.9,80.27,80.27,0,0,1,7.82,7.9A12.88,12.88,0,0,1,191,64.48a8.11,8.11,0,0,1,1,2.42l10.53-6.09a5,5,0,0,0,0-8.66L130,10.3a20,20,0,0,0-20,0L37.5,52.15A5,5,0,0,0,37.5,60.81Z"/>
    <path d="M94.93,169a42.39,42.39,0,0,0,5.63.94c.92.09,1.84.16,2.77.19h1.1l.8,0c.32,0,.64,0,1,0,.48,0,1-.06,1.44-.09l.89-.08c.52-.05,1-.12,1.57-.19l.74-.1c.76-.11,1.52-.24,2.29-.38h0l.37-.07a31.23,31.23,0,0,0,4.76-1.31,25.05,25.05,0,0,0,5.16-2.62,24.22,24.22,0,0,0,2.4-1.8c.79-.67,1.54-1.37,2.28-2.09.36-.35.7-.74,1-1.11a40.46,40.46,0,0,0,3-3.43c.61-.81,1.2-1.64,1.75-2.5.26-.4.51-.8.75-1.21.08-.13.15-.26.22-.39.16-.28.32-.56.47-.84s.16-.32.24-.47.27-.52.4-.78l.23-.53c.11-.25.23-.5.33-.75s.14-.38.21-.57.19-.49.28-.74.11-.4.17-.6.16-.5.22-.75.09-.42.14-.63.11-.5.16-.75.06-.44.09-.66.08-.5.1-.76c0,0,0-.08,0-.12a5.79,5.79,0,0,0,0-.72,9.69,9.69,0,0,0-1.26-4.66,12.49,12.49,0,0,0-1.12-1.89l-.05-.06a.92.92,0,0,0-.22-.18,0,0,0,0,1,0,0,.63.63,0,0,0-.26-.07.44.44,0,0,0-.16,0h-.09l-.26.12h0c-.45.26-.9.51-1.36.74a20.11,20.11,0,0,1-3.27,1.31c-.35.11-.71.22-1.08.3h0c-.4.1-.81.18-1.21.25l-.4.07-.81.12-.47.05-.74.06-.49,0-.71,0h-.46c-.32,0-.65,0-1,0h-.34c-.43,0-.86-.08-1.28-.14l-.26,0q-.51-.07-1-.18l-.4-.09-.91-.23-.38-.11c-.41-.12-.82-.25-1.23-.4l-.07,0c-.39-.14-.77-.3-1.16-.47l-.37-.17q-.44-.19-.87-.42l-.38-.19c-.34-.18-.67-.37-1-.57l-.19-.11c-.35-.21-.7-.43-1-.66-.15-.1-.28-.22-.43-.32s-.59-.43-.88-.65-.43-.35-.64-.53c-.41-.34-.81-.69-1.19-1.05l0,0a24.5,24.5,0,0,1-5.42-8c-.06-.15-.13-.28-.18-.42-.12-.31-.23-.63-.34-.94s-.23-.6-.32-.91l-.12-.41-.15-.52-.15-.56c-.06-.22-.11-.45-.16-.67l-.12-.56-.12-.68c0-.19-.07-.37-.09-.56s-.06-.46-.09-.69l-.06-.55c0-.24,0-.48,0-.71l0-.54c0-.25,0-.5,0-.75s0-.25,0-.38h0v-.11c0-.28,0-.56.07-.83s0-.29,0-.43c0-.3.08-.61.13-.91,0-.12,0-.24.06-.35a20.93,20.93,0,0,1,1-3.78c.31-.8.66-1.59,1.05-2.36a25.26,25.26,0,0,1,1.27-2.27c.22-.37.46-.74.7-1.1.35-.52.71-1,1.08-1.52a33,33,0,0,1,5.87-5.94,38.47,38.47,0,0,1,3.7-2.61c.92-.57,1.86-1.11,2.81-1.6h0l.6-.29a28.78,28.78,0,0,1,5.23-2A25.64,25.64,0,0,1,128,88.3a1,1,0,0,0,.24,0l.1-.07a.27.27,0,0,0,.07-.12h0l-1.51-.55-.41-.13c-.45-.15-.89-.29-1.34-.42l-.23-.07c-.51-.15-1-.27-1.53-.39l-.39-.08c-.42-.09-.84-.16-1.25-.22h0l-.34,0q-.78-.11-1.56-.15h-.34l-.73,0-.64,0h-.28c-.52,0-1,.08-1.57.16l-.33,0c-.55.09-1.09.2-1.65.34a12.92,12.92,0,0,1,1.1-.91l1.11-.87c1-.79,2.1-1.54,3.18-2.24l.19-.11c.3-.19.59-.38.9-.56l.71-.41c.75-.43,1.52-.84,2.3-1.21l.35-.17.6-.27.55-.24.43-.17.75-.3c.66-.25,1.33-.47,2-.67l.38-.12.46-.12.77-.2.57-.13.68-.14c.22,0,.43-.08.65-.11l.63-.11.41,0,.88-.11H134l.37,0,.86-.07a1.39,1.39,0,0,0,1-.53,0,0,0,0,1,0,0c.18-.24.38-.46.58-.69l.14-.16v0c.12-.14.23-.29.36-.43q.59-.61,1.23-1.17l.17-.14a.2.2,0,0,0,.07-.2h0s0,0,0-.06a.27.27,0,0,0-.2-.11h-.13l-1.51-.31-1.44-.29h0a45.58,45.58,0,0,0-9.53-.88h-.11c-.53,0-1.06,0-1.58.07l-.65,0-1.08.09c-.32,0-.65.07-1,.12s-.59.07-.89.12l-.53.07-.5.09-.84.16-.83.17-.9.2-.8.2-.89.23-.79.23-.87.27-.78.25-.85.31-.76.28-.84.33-.74.31-.83.37-.72.34-.82.4-.71.36-.8.44-.68.38-.31.18h0c-.17.09-.33.19-.49.29l-.66.4-.79.51-.65.43c-.26.17-.52.36-.78.55l-.62.43-.79.6-.58.44-.82.67-.53.43-.88.77-.44.38q-.65.59-1.29,1.2A78.83,78.83,0,0,0,87.8,93.8c.72-1.54,1.4-3.1,2.18-4.62a59.56,59.56,0,0,1,3.19-5.47c.77-1.17,1.57-2.31,2.42-3.43.43-.56.86-1.11,1.3-1.66.89-1.09,1.82-2.15,2.78-3.19.56-.6,1.14-1.19,1.71-1.78l.44-.46c2.16-2.2,4.38-4.34,6.53-6.56l0,0,.05,0a18.32,18.32,0,0,0,2.36-2.85,10.9,10.9,0,0,0,.6-1.12,12.26,12.26,0,0,0,1-5.12c0-.1,0-.2,0-.3,0-.55,0-1.1-.1-1.65s-.12-1.11-.2-1.67a.33.33,0,0,0-.16-.24h-.06a.14.14,0,0,0-.12.06l0,0a.83.83,0,0,0-.07.13,6.63,6.63,0,0,1-.81,1.22c-.32.43-.65.84-1,1.24a22,22,0,0,1-2.22,2.2,28.12,28.12,0,0,1-2.45,1.9,39.8,39.8,0,0,1-4,2.42c-1.67.88-3.38,1.68-5.1,2.46s-3.43,1.57-5.1,2.44a45,45,0,0,0-5.82,3.56,43.3,43.3,0,0,0-3.51,2.82,42.11,42.11,0,0,0-3.22,3.19c-.52.56-1,1.13-1.51,1.72l-1.93,2.38c-.09-.45-.18-.87-.27-1.28s-.11-.58-.18-.86a22.54,22.54,0,0,0-2.53-6.7,15.11,15.11,0,0,0-2.74-3.39,2,2,0,0,1-.18-.21l-.13-.15-.07-.07-.11-.08-.07,0-.06,0-.09,0a.35.35,0,0,0-.09.07c-.11.14,0,.35.07.56a1.19,1.19,0,0,1,.07.23c.1.74.17,1.47.22,2.2,0,.55.07,1.1.08,1.65,0,1.1,0,2.2-.06,3.3q0,.83-.12,1.65c-.2,2.22-.49,4.43-.89,6.61-.2,1.1-.42,2.18-.68,3.27s-.55,2.15-.88,3.22c-.23.77-.49,1.54-.77,2.29-.83,2.26-1.82,4.47-2.74,6.7A40.54,40.54,0,0,0,61,105.53c-.3,1.17-.56,2.35-.76,3.54-.15.89-.28,1.79-.37,2.7s-.17,1.81-.21,2.73a43.72,43.72,0,0,0,.75,11.13c.13.64.28,1.28.46,1.92a.24.24,0,0,1,0,.12h0a.17.17,0,0,1-.11.11l-.25-.15c-.51-.36-1-.69-1.58-1a21.28,21.28,0,0,0-2.18-1.11c-.47-.21-.94-.4-1.42-.56a18.47,18.47,0,0,0-3.43-.83,13.26,13.26,0,0,0-1.39-.12h-.6a10,10,0,0,0-1.1,0h-.14c-.42,0-.83.11-1.24.19l-.35.08a13.71,13.71,0,0,0-1.35.39h0a2.5,2.5,0,0,0-.25.09.16.16,0,0,0-.09.07.22.22,0,0,0-.05.12c0,.15.13.2.25.25a.33.33,0,0,1,.12,0l1.09.61c.36.2.72.41,1.06.64a29,29,0,0,1,2.33,1.76c.75.62,1.46,1.27,2.15,1.94a45.74,45.74,0,0,1,3.87,4.34c.89,1.13,1.73,2.29,2.56,3.46.62.88,1.24,1.76,1.84,2.65.47.69.93,1.39,1.39,2.08.68,1,1.36,2,2.06,3,1.41,2,2.87,3.92,4.43,5.78h0c.77.93,1.58,1.83,2.4,2.71A56,56,0,0,0,82.66,164c.63.38,1.27.74,1.92,1.09.24.14.49.25.74.38,1,.52,2,1,3,1.43.51.22,1,.42,1.53.62,1,.36,1.92.67,2.9,1C93.5,168.66,94.21,168.86,94.93,169Z"/>
    <path d="M140.61,179.05c1.25-.42,2.49-.9,3.71-1.42a44.16,44.16,0,0,0,5.43-2.8c.57-.36,1.14-.73,1.69-1.11s.89-.62,1.32-.95,1-.76,1.45-1.16.72-.61,1.07-.93.73-.69,1.09-1.05l1.07-1.08a15.15,15.15,0,0,1-.71,1.39c-.76,1.35-1.65,2.64-2.5,4h0l.22,0,.1,0a4,4,0,0,0,.45-.25c.56-.33,1.1-.68,1.64-1a52.3,52.3,0,0,0,4.66-3.44,59.75,59.75,0,0,0,5.62-5.3A62.52,62.52,0,0,0,171,159c.88-1.16,1.7-2.36,2.49-3.58a52.61,52.61,0,0,0,5.12-10.13c.38-1,.72-2,1-3q.57-1.84,1-3.72c.13-.62.25-1.24.35-1.87a37.18,37.18,0,0,0,.47-5.67,35.23,35.23,0,0,0-.2-3.83,36.84,36.84,0,0,0-1-5.56c-.16-.6-.34-1.2-.53-1.79a34.69,34.69,0,0,0-1.34-3.51c-.52-1.14-1.09-2.27-1.73-3.37a.47.47,0,0,0-.06-.09l0-.09a.28.28,0,0,1,0-.09.25.25,0,0,1,.07-.12c.63.55,1.23,1.11,1.8,1.71s1.11,1.21,1.63,1.85a29.29,29.29,0,0,1,2.78,4.19h0a1.55,1.55,0,0,1,0-.15.9.9,0,0,0,0-.16.08.08,0,0,0,0,0c-.06-2.3-.13-4.6-.42-6.89a56.68,56.68,0,0,0-2.05-9.68c-.32-1.06-.68-2.1-1.07-3.14-.54-1.43-1.15-2.84-1.82-4.2s-1.39-2.7-2.18-4q-.94-1.56-2-3.06c-.32-.45-.66-.9-1-1.35h0l-.09-.13c-.15-.19-.26-.27-.37-.27a.26.26,0,0,0-.1,0,.75.75,0,0,0-.25.19q-1.8,1.92-3.61,3.81a.72.72,0,0,0-.21.36.5.5,0,0,0,.22.36c2.1,1.83,4,3.85,6,5.81l1.27,1.24a.63.63,0,0,1,.22.35.42.42,0,0,1,0,.18,1,1,0,0,1-.15.2c-.3.33-.58.68-.86,1-.08.1-.16.18-.23.28l-.64.75c-.81,1-1.62,2-2.45,2.91s-1.67,1.9-2.55,2.82a6.18,6.18,0,0,1-2.52,1.68,4.92,4.92,0,0,1-1,.22c-.66.07-1.33.11-2,.13h-.47q-1,0-2,0c-.52,0-1,0-1.57,0l-1.56,0h-.22a.31.31,0,0,0-.1,0l-.06,0a.61.61,0,0,0-.07.1s0,0,0,0a.7.7,0,0,0-.06.23,5.39,5.39,0,0,1-.16.8,5.61,5.61,0,0,1-.39,1.06,6.22,6.22,0,0,1-.77,1.17c-.11.14-.21.28-.34.42a1.81,1.81,0,0,0-.18.23,1.65,1.65,0,0,0-.2.81c0,.32,0,.64,0,1a17.84,17.84,0,0,1-.12,2.92,9.62,9.62,0,0,1-1,3.34,6.93,6.93,0,0,1-3.18,3,8.91,8.91,0,0,1-1.17.47c-.5.16-1,.34-1.48.52l-.93.38a16.75,16.75,0,0,0-1.76.85,17.87,17.87,0,0,0-2.44,1.63,28.37,28.37,0,0,0-2.18,1.93c-.42.4-.83.82-1.23,1.24l-.15.14c-.17.18-.19.3-.14.41a.79.79,0,0,0,.12.15l.17.15h0a16.11,16.11,0,0,1,1.26,1.36,13.35,13.35,0,0,1,2.33,4.45c.05.16.11.3.16.46.1.36.19.73.26,1.1a13.67,13.67,0,0,1,.25,2.1.41.41,0,0,1,0,.11,18.54,18.54,0,0,1-.61,5.47q-.28,1.06-.63,2.1a30.08,30.08,0,0,1-1.69,3.95,34.84,34.84,0,0,1-2.19,3.67c-.4.59-.82,1.17-1.25,1.74-.87,1.15-1.8,2.26-2.77,3.34-.1.1-.22.19-.32.3a1.15,1.15,0,0,0-.22.38s0,.06,0,.11l1.24-.52h0l2.34-1,1.43-.61a.44.44,0,0,1,0,.15.38.38,0,0,1-.1.2l-.07.09c-.14.2-.3.39-.45.59a26.39,26.39,0,0,1-1.71,2.09,37.33,37.33,0,0,1-3.14,3c-.94.8-1.92,1.55-2.93,2.26a45.42,45.42,0,0,1-4.17,2.59c-1.26.69-2.56,1.32-3.9,1.91s-2.84,1.18-4.29,1.69A74.39,74.39,0,0,1,104.66,179a5.74,5.74,0,0,1-.6,0,1.57,1.57,0,0,0-.62.13.41.41,0,0,0,.27.24.61.61,0,0,0,.18.05h0l3.85.91c.94.22,1.89.41,2.83.58.72.13,1.43.24,2.14.34,2.15.3,4.31.49,6.47.6h0c.88.05,1.76.07,2.64.07h.62c.86,0,1.73,0,2.6-.08l.85,0c1-.07,2.07-.15,3.1-.26,1.33-.14,2.64-.33,3.93-.56A51.33,51.33,0,0,0,140.61,179.05Z"/>
    <path d="M162.11,89.37c2.59-2.6,5.2-5.19,7.78-7.8,2.9-2.91,5.77-5.85,8.58-8.84a5.88,5.88,0,0,1,.65-.59,5.37,5.37,0,0,1,2.32-1,21.91,21.91,0,0,0,2.76-.6,7.26,7.26,0,0,0,.88-.34,2.71,2.71,0,0,0,.38-.22,1.83,1.83,0,0,0,.53-.55,2.29,2.29,0,0,0,.1-.23,1.65,1.65,0,0,0,.1-.44,1.83,1.83,0,0,0-.07-.56,2.72,2.72,0,0,0-.27-.58,7.85,7.85,0,0,0-.67-.93c-.56-.66-1.13-1.3-1.71-1.93s-1.18-1.24-1.79-1.85-1.23-1.19-1.85-1.78-1.26-1.17-1.9-1.74a22.63,22.63,0,0,0-2.07-1.71c-.24-.17-.49-.33-.75-.49a3.82,3.82,0,0,0-.51-.24l-.14,0a1.06,1.06,0,0,0-.34-.06l-.08,0h0a.91.91,0,0,0-.37.08l0,0a1,1,0,0,0-.28.2l-.08.1a1.85,1.85,0,0,0-.19.27s-.05.08-.07.13a4.36,4.36,0,0,0-.2.52,15.3,15.3,0,0,0-.36,1.63c-.09.54-.18,1.09-.31,1.63,0,.07,0,.14-.05.21-.05.28-.1.56-.16.84s-.07.3-.11.44a2.46,2.46,0,0,1-.72,1.18c-1.06,1-2,2-3,3-2.13,2.09-4.29,4.15-6.41,6.24l0,0c-.72.72-1.43,1.44-2.15,2.15q-2.56,2.55-5.12,5.11h0l-2.16,2.14a1,1,0,0,1-.2.18l-.06,0-.14.06-.12,0h-.06a.66.66,0,0,1-.2-.16h0c-.24-.26-.49-.5-.74-.75l-.73-.76c-.32-.32-.63-.65-.95-1l-4.45-4.59-.38-.4,0,0-.14-.12-.06,0a.28.28,0,0,0-.12,0h-.16a.89.89,0,0,0-.18.14l-.22.22-.41.42c-.85.87-1.69,1.73-2.56,2.58a3.23,3.23,0,0,0-.38.45l0,0a3.75,3.75,0,0,0-.24.44s0,.09-.07.14-.05.18-.08.28a2.6,2.6,0,0,0-.1.4s0,0,0,.08a3.88,3.88,0,0,0,0,.48c0,.36,0,.72,0,1.08,0,.95,0,1.91,0,2.86l.06,4.5h0c0,.64,0,1.29,0,1.94h0a1.69,1.69,0,0,1,0,.35.29.29,0,0,1,0,.08.61.61,0,0,1-.09.16l-.09,0A.31.31,0,0,1,139,92a.32.32,0,0,1-.14,0l-.24,0-1.24,0H135a6.78,6.78,0,0,1-.77.05h-.11c-.67.1-.8.43-1.14,1.58h0a1.13,1.13,0,0,1-.08.22h0a.53.53,0,0,1-.11.14l0,0-.11.06h-.27c-.63,0-1.26-.06-1.88-.06h-.72q-.72,0-1.44,0l-2.25.07h-.17a3.87,3.87,0,0,0-.48,0,2.64,2.64,0,0,0-1.17.43,2.05,2.05,0,0,0-.73.94s0,0,0,0a.45.45,0,0,0,0,.11,1.9,1.9,0,0,0-.12.36c0,.23-.17.44-.24.66s-.16.42-.23.63c-.25.68-.51,1.34-.81,2-.19.43-.39.85-.6,1.27a27.26,27.26,0,0,1-1.78,3c-.38.56-.78,1.1-1.2,1.63s-.81,1-1.24,1.49c-.59.65-1.2,1.29-1.84,1.91h0l-.17.17q-4,3.75-7.92,7.47h0l-.28.27h0a1.23,1.23,0,0,0-.36,1.2c.08.27.14.54.2.81.09.42.19.83.31,1.24.2.71.43,1.41.69,2.09a20.33,20.33,0,0,0,4.39,7.08,18.5,18.5,0,0,0,5.25,3.73,15.19,15.19,0,0,0,1.59.65l.52.16c.35.11.71.22,1.06.3s.43.07.64.11.64.12,1,.16l.69,0c.3,0,.6,0,.9,0s.63,0,.94-.06.47,0,.7-.05.66-.11,1-.17l.65-.12c.37-.09.73-.21,1.09-.32l.55-.16c.53-.19,1.06-.4,1.6-.65h0a8.8,8.8,0,0,0,2.73-2.14h0l.05-.06h0l.75-.85.45-.5a29.29,29.29,0,0,1,6.87-5.88,31.75,31.75,0,0,1,3.18-1.63c1.09-.49,2.19-.93,3.31-1.36a2.33,2.33,0,0,0,1-.73,2,2,0,0,0,.4-1.19c0-.54.05-1.08.07-1.62,0-1.07.07-2.15,0-3.22,0-.54,0-1.08,0-1.62h0s0-.09,0-.13a2.16,2.16,0,0,1,0-.36.86.86,0,0,1,.13-.37.7.7,0,0,1,.16-.19,1,1,0,0,1,.23-.14,1.26,1.26,0,0,1,.33-.13,1.57,1.57,0,0,0,1.23-1.87c0-.36,0-.73-.05-1.1h0c0-.82,0-1.65-.07-2.47h0a.68.68,0,0,1,.7-.73h5.74c1.08.08,2.26,0,3.45.06.39,0,.79,0,1.19,0,.12,0,.24,0,.36,0a3.49,3.49,0,0,0,.74-.09l.11,0a3,3,0,0,0,.67-.26h0a4.89,4.89,0,0,0,.6-.41l.08-.07a5.3,5.3,0,0,0,.53-.53l.21-.24a32.51,32.51,0,0,1,2.32-2.52l.12-.14.09-.11a.56.56,0,0,0,0-.12s0-.06,0-.09a.35.35,0,0,0,0-.13.64.64,0,0,1,0-.07,1.28,1.28,0,0,0-.2-.22q-3-2.82-5.89-5.66l-1.58-1.52a1.72,1.72,0,0,1-.4-.46c-.09-.2,0-.35.38-.71Z"/>
    <path d="M90.06,173l-.37-.07-.17-.05A54.6,54.6,0,0,1,82.89,170q-2.13-1.11-4.15-2.41c-1.35-.86-2.66-1.79-3.94-2.77-.64-.5-1.27-1-1.89-1.53s-1-.88-1.55-1.33-1-.92-1.5-1.39-1-1-1.43-1.45-.91-1-1.35-1.55a.89.89,0,0,0-.18-.17.07.07,0,0,0-.06,0,.12.12,0,0,0-.1,0,.16.16,0,0,0-.11,0s0,0,0,0a.77.77,0,0,0-.16.19h0c-.09.13-.17.26-.27.39h0a32.63,32.63,0,0,0-2.58,4.36c-.25.5-.48,1-.7,1.52a30.05,30.05,0,0,0-1.19,3.38,29.32,29.32,0,0,0-.79,3.54c-.16,1-.29,2.06-.4,3.09a.71.71,0,0,0,0,.14c-.31,3.06-.43,6.14-.62,9.26,0,0,0,0,0,0a.57.57,0,0,1,0,.12s0,.08,0,.13a.11.11,0,0,1,0,0v.15a.22.22,0,0,0,0,.08.43.43,0,0,0,0,0l0,.07,0,0,.06,0,.06,0,.1,0h.31c2-.18,4-.29,6-.44,1-.08,2-.16,3-.27s2-.24,3-.41l1.29-.24,1.43-.31,1.1-.28,1.25-.36c.7-.23,1.4-.48,2.09-.76l.71-.29c.67-.29,1.34-.6,2-1a41.35,41.35,0,0,0,7.58-5.51l.23-.16.25-.17c.27-.16.49-.34.45-.59h0a.31.31,0,0,0,0-.12.52.52,0,0,0-.24-.15Z"/>
    <path d="M131.27,66.24c.63-.32,1.27-.61,1.91-.87.49-.2,1-.38,1.47-.56a39.41,39.41,0,0,1,4.52-1.28c.45-.11.9-.19,1.35-.28l1.35-.26.23,0a.4.4,0,0,0,.2-.07.2.2,0,0,0,.06-.11.25.25,0,0,0,0-.13.32.32,0,0,0-.2-.1l-.21-.07h0l-.07,0-.93-.26c-.7-.18-1.39-.36-2.09-.51a45.52,45.52,0,0,0-6.15-.87c-1-.08-2.07-.12-3.12-.13H129l-.68,0h-.82l-.94.05-.8,0-1,.08-.78.08q-.48,0-1,.12l-.77.09-1,.16-.73.12-1,.2-.69.14-1,.23h0l-.09,0-.58.14c-.56.13-1.13.28-1.69.44a1,1,0,0,0-.72.72c-.06.2-.14.39-.22.59s-.11.35-.18.51-.18.39-.27.58-.15.33-.24.48a6.59,6.59,0,0,1-.34.57c-.09.14-.17.29-.27.44s-.33.45-.5.67-.14.18-.21.27c-.37.44-.75.85-1.14,1.26a46.51,46.51,0,0,1-3.76,3.4,1.78,1.78,0,0,0-.26.22.31.31,0,0,0-.09.18.58.58,0,0,0,0,.24h0q.54-.3,1.08-.54c1.08-.49,2.19-.85,3.28-1.25a43.42,43.42,0,0,1,10.44-2.33c.59-.06,1.19-.1,1.78-.14s1.2-.06,1.8-.07c.44,0,.88,0,1.32,0l.76,0c.31,0,.61,0,.91,0l.76,0,.91.07.75.07.92.11.73.09.93.14.71.11,1,.18.65.13c.36.07.72.16,1.07.24l.56.12,1.57.4h0l.49.13h.07l.22,0,.25,0h.09l.16,0h.12l.11,0,.06,0,.11,0,.18-.11.09-.06a2.09,2.09,0,0,0,.25-.26.54.54,0,0,1,.23-.15c.09-.05.19-.08.27-.13a.93.93,0,0,1,.2-.1.41.41,0,0,0,.11-.07s0,0,0,0a.19.19,0,0,0,0-.15c0-.17-.27-.17-.43-.21l-.9-.21c-.68-.17-1.36-.34-2-.48a64.32,64.32,0,0,0-9.05-1.13,5.39,5.39,0,0,1,1.13-.77Z"/>
    <path d="M114.26,99.8a29.17,29.17,0,0,0-3,3.06,27.94,27.94,0,0,0-3,4.28,28.52,28.52,0,0,0-1.56,3.13h.12a.25.25,0,0,0,.15,0l0,0a.39.39,0,0,0,.1-.08l2.12-2q1.47-1.38,2.91-2.79a23.5,23.5,0,0,0,4.47-5.61l.16-.29a11.77,11.77,0,0,0,1-2.3c-.68.46-1.33.93-2,1.43S114.75,99.37,114.26,99.8Z"/>
    <path d="M134.46,81.81a1.15,1.15,0,0,0,0-.21.08.08,0,0,0,0,0,.19.19,0,0,0,0-.09l0,0a.23.23,0,0,0-.1,0h0l-.22,0h0l-.68.14c-1,.2-2,.38-3,.65q-.41.1-.81.24a11.7,11.7,0,0,0-2.39,1c1,.22,1.94.71,2.91,1a26.83,26.83,0,0,1,2.91,1.11l.43.17.54.2.15,0,0,0h.22a.21.21,0,0,0,.11-.08v0a.32.32,0,0,0,0-.23,14.79,14.79,0,0,1,0-2.4C134.42,82.8,134.45,82.3,134.46,81.81Z"/>
    <path d="M148,71.84c.72.7,1.43,1.4,2.19,2.06.43.37.88.73,1.35,1.07a.75.75,0,0,0,.2.1h0a.22.22,0,0,0,.11,0l.12,0,.06,0a.7.7,0,0,0,.17-.14h0c.43-.44.86-.88,1.33-1.28.24-.21.27-.35.13-.47l-.21-.13-.08,0q-.78-.37-1.56-.72c-1.1-.5-2.22-1-3.38-1.36l-.39-.12-.25-.08c-.37-.12-.73-.25-1.11-.35a.38.38,0,0,0,.11.41c.33.29.64.59,1,.89Z"/>
  </g></g></svg>
                        <div ref="pageOld" class="b27-page-old">
                            <div ref="introWrap" class="b27-intro-wrap">
                                <div ref="ripples" class="b27-ripples" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
                                <img ref="introCard" class="b27-intro-card" :src="imgPath + 'result/card_b.jpg'" alt="" />
                            </div>
                            <div ref="clickTip" class="b27-tip b27-click-tip">
                                <img :src="imgPath + 'click-tip.png'" alt="" />
                                <span class="b27-tip-txt">请点击卡牌</span>
                            </div>
                        </div>
                    </div>
                    <canvas ref="sweepCanvas" class="b27-sweep-canvas" width="1920" height="1080" aria-hidden="true"></canvas>
                    <div ref="cardFlyer" class="b27-card-flyer" aria-hidden="true">
                        <img :src="imgPath + 'result/card_b.jpg'" alt="" />
                    </div>
                    <div ref="flashGlow" class="b27-flash-glow" aria-hidden="true"></div>
                    <div ref="flashScene" class="b27-flash-scene">
                        <div ref="flashInner" class="b27-flash-inner">
                            <div ref="flashFront" class="b27-flash-face b27-flash-front">
                                <img v-if="!isLocked" ref="flashImg" :src="flashImgSrc" alt="" @error="onResultImageError" />
                                <canvas ref="pearlTone" class="b27-fx b27-pearl-tone" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="pearlGrain" class="b27-fx b27-pearl-grain" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="foilGold" class="b27-fx b27-foil-gold" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="foilHolo" class="b27-fx b27-foil-holo" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="foilShine" class="b27-fx b27-foil-shine" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="foilGlitter" class="b27-fx b27-foil-glitter" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="foilUv" class="b27-fx b27-foil-uv" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="cardHolo" class="b27-fx b27-card-holo" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="cardGlare" class="b27-fx b27-card-glare" width="352" height="604" aria-hidden="true"></canvas>
                                <canvas ref="gloss" class="b27-fx b27-gloss" width="352" height="604" aria-hidden="true"></canvas>
                            </div>
                            <div class="b27-flash-face b27-flash-back">
                                <img :src="imgPath + 'result/card_b.jpg'" alt="" />
                            </div>
                        </div>
                    </div>
                    <img ref="birthday" class="b27-birthday" :src="imgPath + 'birthday.png'" alt="" />
                    <img ref="happy" class="b27-happy" :src="imgPath + 'happy.png'" alt="" />
                    <div ref="zodiacText" class="b27-zodiac-text">
                        <div class="b27-z-glyph" aria-hidden="true"><img v-if="!isLocked" :src="zodiacLogo" alt="" /></div>
                        <div class="b27-z-title">
                            <span ref="zTitle">亲爱的{{ titleName }}</span>
                        </div>
                        <div ref="zSub" class="b27-z-sub">生日快乐</div>
                        <div ref="zSign" class="b27-z-sign"><template v-if="!isLocked">· {{ zodiac.name }}：{{ zodiac.date }} ·</template></div>
                        <div ref="zWish" class="b27-z-wish"><template v-if="!isLocked">{{ zodiac.wish }}</template></div>
                    </div>
                    <!-- 底部轮播条（阶段回溯）：细线 + 菱形节点，只能点击回到已到达过的阶段 -->
                    <div ref="timeline" class="b27-timeline" aria-hidden="true">
                        <div class="b27-tl-line"><i class="b27-tl-fill"></i></div>
                        <div class="b27-tl-node" data-step="0"></div>
                        <div class="b27-tl-node" data-step="1"></div>
                        <div class="b27-tl-node" data-step="2"></div>
                        <div class="b27-tl-node" data-step="3"></div>
                        <div class="b27-tl-node" data-step="4"></div>
                    </div>
                </div>
            </div>
            <audio ref="bgm" loop preload="auto">
                <source :src="imgPath + 'bgm.ogg'" type="audio/ogg" />
                <source :src="imgPath + 'bgm.mp3'" type="audio/mpeg" />
            </audio>
            <button ref="musicBtn" class="b27-music-btn off hidden" type="button" aria-label="背景音乐开关" title="背景音乐">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 9v6h4l5 4V5L8 9H4z" />
                    <path class="b27-wave" d="M16.5 8.2a5 5 0 0 1 0 7.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                    <path class="b27-wave" d="M19 5.7a8.4 8.4 0 0 1 0 12.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                    <path class="b27-mute-line" d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                </svg>
            </button>
        </template>
    </div>
</template>

<script>
import { getBirthdayCard } from "@/service/dashboard/treasure";
import { getBirthdayDetail } from "@/service/author/birthday";
import { getUserInfo } from "@/service/author/cms";
import { getProfile } from "@/service/dashboard/profile";
import { isCardOwnedBy, leaveCardPage } from "@/utils/card-page";
import dayjs from "dayjs";
import { __cdn } from "@/utils/config";

/* ---------- 星座判定与结局文字（迁移自原项目 sucai/zodiac-text.js） ---------- */
/* 各星座起始日期（1/1~1/19 与 12/22~12/31 都算摩羯，默认值） */
const ZODIAC_RANGES = [
    [120, "aquarius"],
    [219, "pisces"],
    [321, "aries"],
    [420, "taurus"],
    [521, "gemini"],
    [622, "cancer"],
    [723, "leo"],
    [823, "virgo"],
    [923, "libra"],
    [1024, "scorpio"],
    [1123, "sagittarius"],
    [1222, "capricorn"],
];
function zodiacByBirthday(md) {
    if (!md) return "";
    const parts = String(md).split("-");
    const m = parseInt(parts[0], 10);
    const d = parseInt(parts[1], 10);
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return "";
    const v = m * 100 + d;
    let key = "capricorn"; /* 1/1~1/19 与 12/22~12/31 都属摩羯 */
    for (let i = ZODIAC_RANGES.length - 1; i >= 0; i--) {
        if (v >= ZODIAC_RANGES[i][0]) {
            key = ZODIAC_RANGES[i][1];
            break;
        }
    }
    return key;
}
function normalizeBirthday(value) {
    if (!value) return "";
    const raw = String(value).split(/[T ]/)[0];
    if (raw === "0000-00-00" || raw === "1970-01-01") return "";
    const parsed = dayjs(raw);
    if (!parsed.isValid()) return "";
    const iso = parsed.format("YYYY-MM-DD");
    return raw === iso ? iso : "";
}
const ZODIAC_SIGNS = {
    capricorn: { name: "摩羯座", symbol: "♑", date: "12月22日 ~ 1月19日", wish: "坚守向上，万事高升" },
    aquarius: { name: "水瓶座", symbol: "♒", date: "1月20日 ~ 2月18日", wish: "独特浪漫，理想发光" },
    pisces: { name: "双鱼座", symbol: "♓", date: "2月19日 ~ 3月20日", wish: "温柔常驻，美梦成真" },
    aries: { name: "白羊座", symbol: "♈", date: "3月21日 ~ 4月19日", wish: "星火加冕，热烈奔赴" },
    taurus: { name: "金牛座", symbol: "♉", date: "4月20日 ~ 5月20日", wish: "安稳有福，岁岁丰盈" },
    gemini: { name: "双子座", symbol: "♊", date: "5月21日 ~ 6月21日", wish: "风携新意，奇遇常伴" },
    cancer: { name: "巨蟹座", symbol: "♋", date: "6月22日 ~ 7月22日", wish: "月光护你，爱意相随" },
    leo: { name: "狮子座", symbol: "♌", date: "7月23日 ~ 8月22日", wish: "自带光芒，闪耀新岁" },
    virgo: { name: "处女座", symbol: "♍", date: "8月23日 ~ 9月22日", wish: "稳步前行，所得皆满" },
    libra: { name: "天秤座", symbol: "♎", date: "9月23日 ~ 10月23日", wish: "美好相伴，诸事和顺" },
    scorpio: { name: "天蝎座", symbol: "♏", date: "10月24日 ~ 11月22日", wish: "破茧新生，掌控人生" },
    sagittarius: { name: "射手座", symbol: "♐", date: "11月23日 ~ 12月21日", wish: "奔赴山海，一路惊喜" },
};
/* 星座 logo 文件名（logo/，与 01~12 编号一致，按时间顺序从摩羯座开始） */
const ZODIAC_LOGO = {
    capricorn: "01_capricorn", aquarius: "02_aquarius", pisces: "03_pisces", aries: "04_aries",
    taurus: "05_taurus", gemini: "06_gemini", cancer: "07_cancer", leo: "08_leo",
    virgo: "09_virgo", libra: "10_libra", scorpio: "11_scorpio", sagittarius: "12_sagittarius",
};
/* 结果牌编号（result/01~12.jpg，按时间顺序从摩羯座开始） */
const ZODIAC_NUM = {
    capricorn: "01", aquarius: "02", pisces: "03", aries: "04", taurus: "05", gemini: "06",
    cancer: "07", leo: "08", virgo: "09", libra: "10", scorpio: "11", sagittarius: "12",
};

export default {
    name: "Default2027",
    data: function () {
        return {
            data: null,
            errorKey: "",
            profile: {},
            accountProfile: {},
            // 页面素材统一使用 CDN 目录（设计与开发已上传至 design/card/birthday/2027/）
            imgPath: __cdn + "design/card/birthday/2027/",
            resultFallback: false,
            stageKey: 0,
            today: dayjs().format("YYYY-MM-DD"),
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
            // 优先读取当前登录账号资料里的生日；账号资料不可用时回退到已校验贺卡详情中的生日
            return normalizeBirthday(this.accountProfile?.birthday) || normalizeBirthday(this.data?.birthday);
        },
        date() {
            return this.birthday.replace(/-/g, ".");
        },
        cardKey() {
            return JSON.stringify([this.id, this.uid]);
        },
        showStage() {
            return !this.errorKey && !!this.data && !!this.birthday;
        },
        isBeforeBirthday() {
            if (!this.birthday) return false;
            /* 以贺卡年份的生日为激活日：生日前锁定，生日当天及之后长期可查看 */
            const year = this.eventYear;
            const today = this.simulatedDate || this.today;
            if (!year) return today.slice(5) < this.birthday.slice(5);
            const target = dayjs(`${year}-${this.birthday.slice(5)}`);
            if (!target.isValid()) return false;
            return today < target.format("YYYY-MM-DD");
        },
        simulatedDate() {
            /* 隐藏调试参数：仅开发/预览环境生效，__preview_date=YYYY-MM-DD 模拟当天日期 */
            if (process.env.NODE_ENV === "production") return "";
            const raw = String(this.$route?.query?.__preview_date || "").trim();
            const matched = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
            if (!matched) return "";
            const normalized = matched[1] + "-" + matched[2].padStart(2, "0") + "-" + matched[3].padStart(2, "0");
            const parsed = dayjs(normalized);
            if (!parsed.isValid()) return "";
            if (Number(matched[2]) !== parsed.month() + 1 || Number(matched[3]) !== parsed.date()) return "";
            return normalized;
        },
        isLocked() {
            return !!this.birthday && this.isBeforeBirthday;
        },
        eventYear() {
            const skin = String(this.$route?.query?.skin || this.data?.skin || "");
            const matched = skin.match(/default(\d{4})/);
            return matched ? Number(matched[1]) : 0;
        },
        isMobile() {
            if (typeof window === "undefined") return false;
            const ua = navigator.userAgent || "";
            const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|HarmonyOS/i.test(ua);
            const coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
            return mobileUA || coarse;
        },
        displayName() {
            return this.name || "一个优秀的 ID";
        },
        titleName() {
            const raw = this.displayName;
            return /侠士$/.test(raw) ? raw : raw + " 侠士";
        },
        zodiacKey() {
            const md = this.birthday ? this.birthday.slice(5) : "";
            return zodiacByBirthday(md) || "capricorn";
        },
        zodiac() {
            return ZODIAC_SIGNS[this.zodiacKey] || ZODIAC_SIGNS.capricorn;
        },
        zodiacLogo() {
            return this.imgPath + "logo/" + (ZODIAC_LOGO[this.zodiacKey] || ZODIAC_LOGO.capricorn) + ".png";
        },
        resultCard() {
            const no = ZODIAC_NUM[this.zodiacKey] || "01";
            return {
                no,
                file: this.imgPath + "result/" + no + ".jpg",
                mask: this.imgPath + "result/" + no + "_a.jpg",
            };
        },
        flashImgSrc() {
            return this.resultFallback ? this.imgPath + "result/card_b.jpg" : this.resultCard.file;
        },
    },
    watch: {
        isLocked(locked) {
            if (!this._disposeStage) return;
            if (locked) this.replayStage();
            else this.$nextTick(() => this._syncLock?.());
        },
        cardKey: { immediate: true, handler: "loadData" },
        showStage: {
            immediate: true,
            handler(val) {
                if (val) {
                    this.$nextTick(() => {
                        if (this.showStage) this.initStage();
                    });
                } else {
                    this.destroyStage();
                }
            },
        },
    },
    mounted() {
        this.refreshDate();
        document.addEventListener("visibilitychange", this.refreshDate);
        window.addEventListener("pageshow", this.refreshDate);
        if (this.showStage) {
            this.$nextTick(() => {
                if (this.showStage) this.initStage();
            });
        }
    },
    beforeUnmount() {
        clearTimeout(this._dateTimer);
        document.removeEventListener("visibilitychange", this.refreshDate);
        window.removeEventListener("pageshow", this.refreshDate);
        this.destroyStage();
    },
    methods: {
        refreshDate() {
            clearTimeout(this._dateTimer);
            const now = dayjs();
            this.today = now.format("YYYY-MM-DD");
            this._dateTimer = setTimeout(this.refreshDate, now.add(1, "day").startOf("day").diff(now) + 50);
        },
        replayStage() {
            this.destroyStage(true);
            this.stageKey++;
            this.$nextTick(() => {
                if (this.showStage) this.initStage();
            });
        },
        onResultImageError() {
            if (this.resultFallback) return;
            this.resultFallback = true;
            this._disableFx?.();
        },
        destroyStage(keepMusic = false) {
            this._syncLock = null;
            this._disableFx = null;
            const dispose = this._disposeStage;
            this._disposeStage = null;
            if (typeof dispose === "function") {
                try {
                    dispose(keepMusic);
                } catch (e) {
                    /* 忽略销毁阶段异常 */
                }
            }
        },

        initStage() {
            if (this._disposeStage) return;
            const refs = this.$refs;
            const viewport = refs.viewport;
            const stage = refs.stage;
            if (!viewport || !stage) return;
            const openText = refs.openText;
            const logo1 = refs.logo1;
            const intro = refs.introCard;
            const introWrap = refs.introWrap;
            const ripples = refs.ripples;
            const clickTip = refs.clickTip;
            const world = refs.world;
            const pageOld = refs.pageOld;
            const pageNew = refs.pageNew;
            const sweepCv = refs.sweepCanvas;
            const zone = refs.zone;
            const ring = refs.ring;
            const chooseTip = refs.chooseTip;
            const flashScene = refs.flashScene;
            const flyer = refs.cardFlyer;
            const flashInner = refs.flashInner;
            const foilGold = refs.foilGold;
            const foilHolo = refs.foilHolo;
            const foilShine = refs.foilShine;
            const foilGlitter = refs.foilGlitter;
            const flashFront = refs.flashFront;
            const gloss = refs.gloss;
            const birthday = refs.birthday;
            const happy = refs.happy;
            const zodiacText = refs.zodiacText;
            const zTitle = zodiacText ? zodiacText.querySelector(".b27-z-title") : null;
            const zSub = refs.zSub;
            const zSign = refs.zSign;
            const zWish = refs.zWish;
            const starCv = refs.stars;
            const starCv2 = refs.stars2;
            const mobile = this.isMobile;
            /* 移动端优化：星空画布降分辨率 + 降帧，降低主线程与合成压力 */
            const starScale = mobile ? 0.35 : 1;
            if (starScale !== 1) {
                starCv.width = Math.round(3840 * starScale);
                starCv.height = Math.round(2160 * starScale);
                starCv2.width = Math.round(3840 * starScale);
                starCv2.height = Math.round(2160 * starScale);
            }
            const starCtx = starCv.getContext("2d");
            const starCtx2 = starCv2.getContext("2d");
            const flashImg = refs.flashImg;
            const timelineEl = refs.timeline;
            const tlNodes = timelineEl ? timelineEl.querySelectorAll(".b27-tl-node") : [];
            const tlFill = timelineEl ? timelineEl.querySelector(".b27-tl-fill") : null;
            const bgm = refs.bgm;
            const musicBtn = refs.musicBtn;
            const imgPath = this.imgPath;
            /* 结果牌背面统一为 card_b.jpg */
            const RESULT_BACK = imgPath + "result/card_b.jpg";
            const RESULT_MASK_URL = this.resultFallback ? "" : this.resultCard.mask;

            /* 生日之前锁定第 4、5 阶段（闪卡/结局）；生日当天及生日之后可正常进入 */
            const vm = this;
            let ensureFxAssets = null;
            this._syncLock = () => {
                tlNodes.forEach((node, i) => node.classList.toggle("locked", this.isLocked && i >= 3));
                layoutCropAnchors();
                ensureFxAssets?.();
            };

            /* ---------- 生命周期工具：定时器 / 事件监听 / 帧循环 ---------- */
            let disposed = false;
            let rafId = 0;
            let resizeObserver = null;
            const timers = new Set();
            const listeners = [];
            const setT = function (fn, ms) {
                const id = window.setTimeout(function () {
                    timers.delete(id);
                    if (!disposed) fn();
                }, ms);
                timers.add(id);
                return id;
            };
            const addWin = function (type, fn, opts) {
                window.addEventListener(type, fn, opts);
                listeners.push([type, fn, opts]);
            };

            /* ---------- 底部轮播条（阶段回溯）状态 ---------- */
            var tlStep = 0, stageGen = 0;
            function tlWidths() {
                return { W: portrait ? 860 : 1100, inset: portrait ? 46 : 30 };
            }
            function layoutTimeline() {
                if (!timelineEl || !tlNodes || !tlNodes.length) return;
                /* 贴住真实视口底部：窗口比 16:9 更宽时舞台上下会被裁切，这里补偿掉裁切量 */
                var vh = viewport.clientHeight;
                var cropCss = portrait ? 0 : Math.max(0, (2160 * stageS - vh) / 2);
                timelineEl.style.bottom = portrait ? "" : (56 + cropCss / (stageS || 1)) + "px";
                var t = tlWidths();
                timelineEl.style.width = t.W + "px";
                for (var i = 0; i < tlNodes.length; i++) {
                    tlNodes[i].style.left = (t.inset + i * (t.W - 2 * t.inset) / (tlNodes.length - 1)) + "px";
                }
                updateTimeline();
            }
            /* 宽屏/带鱼屏：舞台按 cover 缩放会被上下裁切，提示文字跟随可视区域边缘调整，避免消失在裁切区 */
            function layoutCropAnchors() {
                if (!zodiacText || !zTitle || !zSub || !zSign || !zWish) return;
                if (portrait) {
                    clickTip.style.top = "";
                    chooseTip.style.top = "";
                    zTitle.style.top = "";
                    zSub.style.top = Math.max(322, 200 + zTitle.offsetHeight + 12) + "px";
                    zSign.style.top = "";
                    zWish.style.top = "";
                    return;
                }
                var vh = viewport.clientHeight;
                var crop = Math.max(0, (2160 * stageS - vh) / 2 / (stageS || 1));
                var timelineTop = 2160 - (56 + crop) - 56;
                var zTop = zodiacText.offsetTop || 194;
                var clickH = clickTip.offsetHeight || 47;
                var clickBase = 1824;
                var clickTop = Math.min(clickBase, timelineTop - 48 - clickH);
                clickTip.style.top = clickTop === clickBase ? "" : clickTop + "px";
                var chooseH = chooseTip.offsetHeight || 46;
                var chooseBase = vm.isLocked ? 1740 : 1824;
                var chooseTop = Math.min(chooseBase, timelineTop - 48 - chooseH);
                chooseTip.style.top = chooseTop === chooseBase ? "" : chooseTop + "px";
                var titleBase = 132, subBase = 250;
                var shiftDown = Math.max(0, crop + 24 - (zTop + titleBase));
                zTitle.style.top = shiftDown > 0.5 ? (titleBase + shiftDown) + "px" : "";
                zSub.style.top = (Math.max(subBase, titleBase + zTitle.offsetHeight + 12) + shiftDown) + "px";
                var signBase = 1492, wishBase = 1560;
                var wishH = zWish.offsetHeight || 32;
                var wishBottomStage = zTop + wishBase + wishH;
                var shiftUp = Math.max(0, wishBottomStage - (timelineTop - 120));
                zSign.style.top = shiftUp > 0.5 ? (signBase - shiftUp) + "px" : "";
                zWish.style.top = shiftUp > 0.5 ? (wishBase - shiftUp) + "px" : "";
            }
            function updateTimeline() {
                if (!timelineEl || !tlNodes || !tlNodes.length) return;
                var t = tlWidths();
                tlFill.style.width = (tlStep * (t.W - 2 * t.inset) / (tlNodes.length - 1)) + "px";
                for (var i = 0; i < tlNodes.length; i++) {
                    tlNodes[i].classList.toggle("done", i <= tlStep);
                    tlNodes[i].classList.toggle("current", i === tlStep);
                }
            }
            function setStep(n) {
                tlStep = Math.max(0, Math.min(tlNodes.length - 1, n));
                updateTimeline();
            }

            /* ---------- 自适应缩放：桌面/横屏铺满（cover）；竖屏手机按高度铺满，并切换为竖屏排版（12 张卡排成 4×3 网格） ---------- */
            var stageS = 1, stageRot = false, portrait = false, gridPos = [], gridCardW = 220;
            let ringDirty = true;
            let focusMaxScale = 1.85;
            function fit() {
                ringDirty = true;
                var vw = viewport.clientWidth, vh = viewport.clientHeight;
                if (!vw || !vh) return;
                portrait = vh > vw * 1.05; /* 竖屏 */
                stageRot = false;
                viewport.classList.toggle("is-portrait", portrait);
                if (portrait) {
                    stageS = vh / 2160; /* 按高度铺满，横向取中心可视区 */
                } else {
                    stageS = Math.max(vw / 3840, vh / 2160);
                }
                stage.style.transform = "scale(" + stageS + ")";
                var visW = vw / stageS;
                var visH = vh / stageS;
                var cardW = flashScene.offsetWidth || (portrait ? 526 : 470);
                var cardH = flashScene.offsetHeight || (portrait ? 903 : 806);
                focusMaxScale = Math.max(1, Math.min(1.85, (visW * 0.88) / cardW, (visH * 0.86) / cardH));
                layoutPortraitGrid();
                layoutTimeline();
                layoutCropAnchors();
            }
            addWin("resize", fit);
            addWin("orientationchange", function () { setT(fit, 120); });
            if (typeof ResizeObserver !== "undefined") {
                resizeObserver = new ResizeObserver(function () { if (!disposed) fit(); });
                resizeObserver.observe(viewport);
            }
            fit();
            this._syncLock();
            /* 竖屏排版：12 张卡排成 4×3 网格（水平居中、适配竖屏可视宽度） */
            function layoutPortraitGrid() {
                if (!cards || !cards.length) return;
                if (!portrait) {
                    gridPos = [];
                    for (var k = 0; k < cards.length; k++) {
                        var f0 = cards[k].face;
                        f0.style.width = ""; f0.style.height = ""; f0.style.left = ""; f0.style.top = "";
                    }
                    return;
                }
                var Wv = viewport.clientWidth / stageS; /* 竖屏可见的舞台宽度 */
                var gap = 18, cols = 4;
                var cw = Math.min(300, (Wv - 94 - (cols - 1) * gap) / cols, 273);
                cw = Math.max(150, cw);
                var ch = cw / .5836;
                gridCardW = cw; gridPos = [];
                for (var j = 0; j < cards.length; j++) {
                    var col = j % cols, row = Math.floor(j / cols);
                    gridPos.push({ x: (col - (cols - 1) / 2) * (cw + gap), y: (row - 1) * (ch + gap) });
                    var fc = cards[j].face;
                    fc.style.width = cw.toFixed(1) + "px";
                    fc.style.height = ch.toFixed(1) + "px";
                    fc.style.left = (-cw / 2).toFixed(1) + "px";
                    fc.style.top = (-ch / 2).toFixed(1) + "px";
                    cards[j].scl = 1; cards[j].rad = R; cards[j].dep = 0;
                }
            }
            /* 客户端坐标 → 舞台坐标（0..3840 / 0..2160），扣除 Header / Footer 等视口偏移 */
            function toStage(clientX, clientY) {
                var vr = viewport.getBoundingClientRect();
                return {
                    x: (clientX - (vr.left + vr.width / 2)) / stageS + 1920,
                    y: (clientY - (vr.top + vr.height / 2)) / stageS + 1080,
                };
            }
            /* 客户端像素位移 → 舞台像素位移 */
            function deltaToStage(dx, dy) {
                return { x: dx / stageS, y: dy / stageS };
            }
            /* 客户端矩形 → 舞台坐标中心/宽高 */
            function rectToStage(r) {
                var c = toStage(r.left + r.width / 2, r.top + r.height / 2);
                return { cx: c.x, cy: c.y, w: r.width / stageS, h: r.height / stageS };
            }

            var R = 840, N = 12, STEP = 30;
            var cards = [], lastPick = -1, state = 0, hoverIdx = -1;
            var ringAngle = 0, spinVel = 0, SPEED = 15; /* deg/s */
            var dragging = null, dragSuppressUntil = 0; /* 彩蛋：拖拽卡牌 */
            var flyerActive = false, flyerHold = false, flyerT0 = 0, flyerDur = 980, flyerFrom = null; /* 点击的卡牌飞入圆环第一张 */
            var ringPhase = "hidden", phaseT0 = 0;
            var flashState = 0, flashT0 = 0, FLASH_DUR = 1200;
            var focusOn = 0, focusCur = 0; /* 结局聚焦：点击结果牌后放大 + 虚化其余画面 */
            var flipCur = 0, flipTarget = 0; /* 小图阶段：鼠标靠近屏幕左右两侧 → 翻到背面；回到中间 → 正面 */
            var finaleK = 0; /* 结局阶段背景轮转卡牌的景深/压暗强度（0→1 平滑） */
            var INTRO_ENTER = 900, introEnterT0 = 0, rippleShown = false;
            var TAKEOFF_DUR = 900, TAKEOFF_DIST = 2400, takeoffA = 0;
            var DEG = Math.PI / 180;

            function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
            /* 锁定阶段的卡牌翻转：只旋转背面图案，不会露出正面 */
            function lockFlipAngle(c, now) {
                if (!c.flipStart) return 0;
                var p = clamp01((now - c.flipStart) / (c.flipDur || 760));
                if (p >= 1) { c.flipStart = 0; return 0; }
                return 360 * (p * p * (3 - 2 * p));
            }
            function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
            function smooth(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
            /* 同原入场 cubic-bezier(.22,1.25,.36,1) 的缓动，改由主循环逐帧驱动，避免 CSS 过渡与悬浮衔接时跳位 */
            var introEase = (function () {
                var x1 = .22, y1 = 1.25, x2 = .36, y2 = 1;
                function bx(u) { var m = 1 - u; return 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u; }
                function by(u) { var m = 1 - u; return 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u; }
                return function (t) {
                    if (t <= 0) return 0;
                    if (t >= 1) return 1;
                    var lo = 0, hi = 1, u;
                    for (var i = 0; i < 20; i++) { u = (lo + hi) * .5; if (bx(u) < t) lo = u; else hi = u; }
                    return by(u);
                };
            })();

            /* ---------- 星空闪烁：整个星空背景若隐若现的星点 ---------- */
            var stars = [], starSprites = [];
            var starRot = 0, STAR_ROT_SPEED = 0.005 / 3; /* 背景星星绕屏幕中心顺时针旋转：0.005/3 度/秒（可调，约 60 小时一圈） */
            (function initStars() {
                var STAR_COLORS = [[212, 224, 255], [255, 245, 224], [208, 196, 255]];
                var seed = 20270118;
                function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
                for (var ci = 0; ci < STAR_COLORS.length; ci++) {
                    var col = STAR_COLORS[ci];
                    var rgb = col[0] + "," + col[1] + "," + col[2];
                    var cv = document.createElement("canvas");
                    cv.width = cv.height = 64;
                    var g = cv.getContext("2d");
                    var grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
                    grd.addColorStop(0, "rgba(255,255,255,1)");
                    grd.addColorStop(.13, "rgba(" + rgb + ",.95)");
                    grd.addColorStop(.3, "rgba(" + rgb + ",.42)");
                    grd.addColorStop(.6, "rgba(" + rgb + ",.1)");
                    grd.addColorStop(1, "rgba(" + rgb + ",0)");
                    g.fillStyle = grd;
                    g.fillRect(0, 0, 64, 64);
                    starSprites.push(cv);
                }
                /* 星星在「以屏幕中心为圆心、半径 2350」的圆盘内均匀分布：这样旋转时任何角度都能铺满画面 */
                for (var i = 0; i < 360; i++) {
                    var big = i < 50;
                    var c = rnd();
                    var sAng = rnd() * Math.PI * 2, sRad = Math.sqrt(rnd()) * 2350;
                    stars.push({
                        x: 1920 + Math.cos(sAng) * sRad, y: 1080 + Math.sin(sAng) * sRad,
                        r: big ? 2.1 + rnd() * 1.5 : .75 + rnd() * 1.2,
                        col: c < .5 ? 0 : (c < .8 ? 1 : 2),
                        base: big ? .62 + rnd() * .28 : .26 + rnd() * .34,
                        sp: .32 + rnd() * 1.05,
                        ph: rnd() * Math.PI * 2,
                        sharp: rnd() < .5,
                        glint: big && rnd() < .85,
                        glintL: 12 + rnd() * 22,
                    });
                }
            })();

            if (mobile) {
                /* 移动端保留主要亮星，降低星空绘制数量 */
                stars = stars.filter(function (s, i) { return i < 50 || i % 3 === 0; });
            }

            function drawStarsTo(ctx, t, rot) {
                var i, s, w, breath, a;
                if (starScale !== 1) ctx.setTransform(starScale, 0, 0, starScale, 0, 0);
                ctx.clearRect(0, 0, 3840, 2160);
                ctx.globalCompositeOperation = "lighter";
                /* 环绕屏幕中心旋转的是「位置」：只把每颗星的中心按角度转到新位置，星点贴图与十字星芒本身不参与旋转 */
                var cs = Math.cos(rot || 0), sn = Math.sin(rot || 0);
                for (i = 0; i < stars.length; i++) {
                    s = stars[i];
                    w = Math.sin(t * s.sp + s.ph);
                    if (s.sharp) {
                        w = w > 0 ? w : 0;
                        breath = w * w * w;
                    } else {
                        breath = .5 + .5 * w;
                    }
                    a = s.base * (.1 + .9 * breath);
                    if (a < .015) continue;
                    var dx = s.x - 1920, dy = s.y - 1080;
                    var x = 1920 + dx * cs - dy * sn;
                    var y = 1080 + dx * sn + dy * cs;
                    if (x < -90 || x > 3930 || y < -90 || y > 2250) continue;
                    var size = s.r * (10.5 + 5 * breath);
                    ctx.globalAlpha = a < 1 ? a : 1;
                    ctx.drawImage(starSprites[s.col], x - size * .5, y - size * .5, size, size);
                    if (s.glint) {
                        var ga = (breath - .5) * 2;
                        if (ga > 0) {
                            var L = s.glintL * (.35 + .65 * ga);
                            ctx.globalAlpha = a * 1.1 < 1 ? a * 1.1 : 1;
                            ctx.strokeStyle = "rgba(236,240,255,.85)";
                            ctx.lineWidth = 1.2;
                            ctx.beginPath();
                            ctx.moveTo(x - L, y); ctx.lineTo(x + L, y);
                            ctx.moveTo(x, y - L); ctx.lineTo(x, y + L);
                            ctx.stroke();
                        }
                    }
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = "source-over";
            }

            /* 生成 12 张围圆卡（卡面始终朝观众） */
            for (var i = 0; i < N; i++) {
                var pos = document.createElement("div");
                pos.className = "b27-ring-pos";
                var c = document.createElement("img");
                c.className = "b27-ring-card pickable";
                c.src = RESULT_BACK;
                c.style.cursor = 'url("' + imgPath + 'cursor.png") 38 35, pointer';
                c.style.opacity = "0";
                pos.appendChild(c);
                ring.appendChild(pos);
                cards.push({ pos: pos, face: c, rad: 0, scl: .6, dep: 0, shown: false, hov: 0, filt: "", gone: false, dragX: 0, dragY: 0, dragVX: 0, dragVY: 0, dragUp: 0, flipStart: 0, flipDur: 760 });
                (function (idx) {
                    c.dataset.idx = idx;
                    c.addEventListener("click", function () {
                        if (state !== 1) return;
                        if (performance.now() < dragSuppressUntil) return; /* 拖拽松手后不触发选牌 */
                        startDraw(idx);
                    });
                    /* 彩蛋：按下拖动可把卡牌强行拖走，松手弹簧回位（鼠标 + 触摸） */
                    var beginRingDrag = function (clientX, clientY) {
                        var cd = cards[idx];
                        var scNow = cd.scl * (1 + .12 * cd.hov) * (1 - .07 * finaleK);
                        var rr = c.getBoundingClientRect();
                        var wStage = (stageRot ? rr.height : rr.width) / stageS;
                        var baseW = portrait ? gridCardW : 320;
                        var k0 = wStage / Math.max(1, baseW * scNow);
                        if (!(k0 > .3 && k0 < 5)) k0 = 1.4;
                        dragging = { kind: "ring", idx: idx, lastX: clientX, lastY: clientY, moved: 0, k: k0 };
                        cd.dragVX = 0; cd.dragVY = 0;
                    };
                    c.addEventListener("mousedown", function (ev) {
                        if (state !== 1 || ev.button !== 0) return;
                        ev.preventDefault();
                        beginRingDrag(ev.clientX, ev.clientY);
                    });
                    c.addEventListener("touchstart", function (ev) {
                        if (state !== 1 || !ev.touches || ev.touches.length !== 1) return;
                        beginRingDrag(ev.touches[0].clientX, ev.touches[0].clientY);
                        touchDrag = true;
                    }, { passive: true });
                })(i);
            }
            layoutPortraitGrid(); /* 若当前是竖屏，立即把 12 张卡排成 4×3 网格 */

            /* ---------- 阶段1：开场文字渐显 2 秒左右后渐隐 ---------- */
            setT(function () {
                openText.style.transition = "opacity .8s ease";
                openText.style.opacity = "1";
            }, 200);
            setT(function () {
                openText.style.transition = "opacity .7s ease";
                openText.style.opacity = "0";
            }, 1900);

            /* ---------- 阶段2：jx3box_logo.svg 路径修剪入场（沿路径描边画出），卡片涟漪出现后淡出消失 ---------- */
            var logoPaths = [], logoLens = [];
            (function () {
                if (!logo1) return;
                var ps = logo1.querySelectorAll("path");
                for (var i = 0; i < ps.length; i++) {
                    var len = 0;
                    try { len = ps[i].getTotalLength(); } catch (e) { len = 800; }
                    logoLens.push(len); logoPaths.push(ps[i]);
                    ps[i].style.strokeDasharray = len.toFixed(1);
                    ps[i].style.strokeDashoffset = len.toFixed(1);
                }
            })();
            setT(function () {
                if (mobile) {
                    /* 移动端改用稳定淡入，避免逐帧描边在部分手机上出现 SVG 重绘闪烁 */
                    for (var ml = 0; ml < logoPaths.length; ml++) logoPaths[ml].style.strokeDashoffset = "0";
                    logo1.classList.add("drawn");
                    logo1.style.opacity = "1";
                    return;
                }
                logo1.style.opacity = "1";
                var t0 = performance.now(), dur = 1700;
                function draw(now) {
                    if (disposed) return;
                    var p = clamp01((now - t0) / dur);
                    var e = 1 - Math.pow(1 - p, 2);
                    for (var k = 0; k < logoPaths.length; k++) logoPaths[k].style.strokeDashoffset = (logoLens[k] * (1 - e)).toFixed(1);
                    if (p < 1) requestAnimationFrame(draw); else logo1.classList.add("drawn");
                }
                requestAnimationFrame(draw);
            }, 2200);

            /* ---------- 阶段3：卡牌1 从底下飞出到中心 + 提示（入场 + 悬浮全程由主循环驱动，衔接不跳位） ---------- */
            setT(function () {
                state = 0.5;
                setStep(1);
                introEnterT0 = performance.now();
                rippleShown = false;
                introWrap.style.transition = "opacity .6s ease";
                introWrap.style.transform = "perspective(2600px) translate3d(0,2200px,0) scale(.9)";
                introWrap.style.opacity = "0";
                requestAnimationFrame(function () {
                    if (disposed) return;
                    introWrap.style.opacity = "1";
                });
                const generation = stageGen;
                setT(function () {
                    if (state !== 0.5 || generation !== stageGen) return;
                    clickTip.style.transition = "opacity .6s";
                    clickTip.style.opacity = "1";
                }, 700);
            }, 4800);

            /* 旧页面快照贴图：与 CDN 目录保持同构的 sweep/ 缩略图（避免跨域污染 WebGL 纹理） */
            var SWEEP_TEX = {
                bg: "data:image/jpeg;base64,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BE20lBlNNIgzUaqaBEa0yAAIgE17RUqLUEAAEVKAAAAAACy6345mkAAAC3dtoAC741wuWWWUxmV3MZqfib3/AO039tmpvflRFk3/AP13+pn086f086E606v8e+t/JrXdu67deta8vOWYACBZpZjbjcvU1Khu61vgA1W5nLhlM8JldSY3eu3n/f8AtjYAAE4vHkAA3da9C63ugjXUwy6edwzmspxYyAAAAuNuOUs8wEN6G+pnjlOnMOnMLjjrKy291+VGFm7ZP+anrQgAAAAAAsCAAALFSKAQWRVF0LoCKRQTTURVBUWAKuhQkXQALBQRdEVQU0CiignIpANLoFBYigAAAoIKgAAIKgGksUQZOVARFQCppSiM6FQERplA0lipQRGk0DIukQSppqoCMtsoJpGkBkNADLTKIAAJVSgLlZdamuEAC/gAAABZbL/sgAALLrwgAAAAAB68f2AtlnmaQKCybpri34QUBq44zp45TPG5W2XCS7x1rm+uf/TPrXpAssurxVyy3MZqTU1+0AAAAAGs+3c7N61N7+fbK343sEktup5AAAAAABZLd6luvIILjrundvXvSAAAsCAALoCKKoLCAqw0aVQiki6BI1pFUUFAWGgBdCgKmligsCbFUNACiqJpZBdAaNC6BF/o0oACgBsUAEEUBL+k0ppBNC6QE0mlARGkBEqmkGdC6AZFqaETSNJUGaKaBkKgFjLSAiNWMoIjSaBnQqVBEWoIgqICVUoAAAAAAF3bu3d/J6AG+nOnZ1P5MssbMft1N7vxfhgFFysuVuM1Pje0BAGsMZlbLlMeLef+GQa6eeXTzmeGVxynMs9MgAG+NegAXHt1lve9cftAAAFyxuOVmUuNnqzSLbcrvK235tUMcrjd42y/MQnnkQXO43K3CWY+pbvX9os1zubQC8UAAAAABbbfNtNcW8cIAAAstm9WzfF0gAAAACxSAAKoRSRRRYLFCKALAi6UIsFAWJpQF0KoBFBNNJpVUWCwANLoAFAFNKGjQoJpYAKAAAAAAACJpQE0aVNAhV0nIIKiCCpoERQGammk0CCpURKi0Bk0qaQSst1kERrSUESqIMCgMpWkqDIqaEGa0lQQABcprKzcuvcQAGssu6YzUmpriMgAACy69S/tAC3d3QBZzxJuoAAAALhJcpMsu2Xzdb0CEuruC5Xd3JJ+ICem5088uln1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",
                logo: "data:image/webp;base64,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",
                card: "data:image/webp;base64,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",
                tip: "data:image/webp;base64,UklGRtoIAABXRUJQVlA4WAoAAAAQAAAAWgEALgAAQUxQSC4EAAABkFXbVpBdpwIVqECFU8EKVDgVrEAFK1CBClSgwnr4FBH8vfcxIiZA3t6p/OPbNirvFsNqCpT0FkrJu71D3s3CYiGbbb4vZNv8AKXoGKC+QgrvAXV7B6DFRdSdKVBCXwSo7pYYJDdIlv+R1/yRlwRUFgXqfpblZgI2LwMLFPfQFv8fJD+ogMnQAJRnQmN/C7d9Pvnt0AsHh1xG6xID7AlXgezeIWPv4T5BruZ+lOouNjhcj2tQRMTxaPFvYEB6i9jiS4TslmJwDR2yAyIi0XoB64+yiHXv/B7uFUIDewVXaWGtZKeAnaafrSdA+ukHZPmfkW17A1cA0hscQItLqZwCcqqQpT9E94RLbiVZNTFnWub+9mpDew5q+HvUbifA7usyye66N3Md2gnoaQKIf85ABeQlAZVFlwjNrgrD9f/DER+y8wrJnQW9BrQ3yH8HhfBMpvM46wVk+Xvbv4D9JqgVWsiMPbkEonsoJTeLZn0gkdx3cdPctAzJTgE7TQNkYN8Oxc8C2a4TYJ0HUPxXiSXMIjczqJwCcqqDnPYDemkALUzzcAuv4t4jQNuWa894Hm5uGhkOJJU3ccXewjcAW0ohPyP6sJc3UHmVBId7qjJ1WmmD46Hh3snEf4oBFP9QtJE/1YbqSjvYBDXec6Vtf0xh6uafGQuUTdZ8ooKfAKrdzcD+t2w2NAE2VpZQWS7Z1dAnBuc/ZbAC8pKvYJD9WTIzq5DsPD0kdxUw/9+gt20nKiIBqlwq2GQy71dKUf0qdv5jIrmYiLgCQfJuMYg4dfJ9KDnZEyHvFsMyuQElRb+AnAPSmSCKADXK/a8CNT6hQIvLqGyJ37r7F0gQ5URG3rK7ab5HZ5PuMbLoiYiLld+si7lMU5ln6GQ2/GuISKz87m4lrSQnd9wTclfnk+EfRCQ2gOLmyXd8Iqucd1h271UeaMl9DnE7wL6KtqRyfbVBDSPsBbwFGR9k7r9CRBswSbgTVDftBVRVtwa0cCuU9AIqt32Huo8ivlAnUbCuxKP+hpHkxO6mufBnR7zYS7gwkv8m4tSt4fUmoJ1eurSS5GzoPAE9i8QzKdiZRNjdJ5nXQLtuAzISSJDkQu7qVHblaeFMIZ1JhLZ9PJnO8ZvkFcqVNPKZJEhnEoH9wx2U6dzxk+QVNjoy6JkH7EwSkL5bxaZLAElewTVwFzukM0nQ/JkUwL6aAz+da5DkFVyBIpcG9cID+4VvgH60jSzTiXHIIDVTVZsmNiB2cSEZ6oUYkGdwCbDuBFh3+oMSuoCrfpSPqfHbZggFoMgYA66kAG4CY8q/pmVZQJyMEhFXfo4ZKkALfcdVgNqxATqBaKV5eVL/nogu0X9LAlD9DA0oQTpDa+FKUosdUmluBhHb5FvkXbqarZAPvSHliDJlsD3KpGoqbxjyoavkI8qS0XWpDCTHPlZQOCCGBAAAsBcAnQEqWwEvAD5RIItEI6IMnFM2HAKCWNu4MAD+QMAA/QD+AIeHkulU3eih5Z7l9H2r3Q3nm/03qe/u3qAf3by0fUl/Xv+Z6gP2J9YD/fepv+yb5p6DHl3eyn/lekA///BLeAP4B+AH6Afn73+Fk3/o+KHv/4vJ1shM9I4s82jvsa5bkFVsmGHyVUWB9CRE/bCuk/66AhNl0cQ4ezS6BS8YRTNMu1evgvoxXKDgDzjFu+WrEOAQT0FtKYARZFADDOosS61YAP3kGRYUdYe0g3YZujVLTsLQZJEtYMNRRzi02YT8KtcDfcrPuNm/zrHTkUub4MwzUkx2TGBCa5/5h0xcgZJgCrtiwnw3L/Lx0HkHCc1PnBlcM6Cx6dNxthji4ATbD6MdNZ5nznnyjDmf4QE6Ay8Mzu2LpLhSdEr//+/pNgLegCCJ1BV+/QfAFz7EdIXXaxdqssrs4l2LHt2Uv/Mz05pk2MFu3N9Ge8Ql0AFMQfQ1SKTy5LtVXVjm9KBtbB+K6R8GyNnWfhBuClzGzLiwwoRCWWaUU5sDUfiUX7BaX2Of85JzO+gY7RWJYCLN/926WVIjk76Mcu9ozAWKyLF0OqqVfdiy9B76XAEKVjl9OqVTvOPc2wYnmr1kPEePz7e2DSiib199ZIHwd7I46RIvelNovv+Zxh/FPxuHNmYwTTlDG+n8Hx4VMwcQWYNB3+KC4CaFIxW2fGErbDoyfLcYKJb6pNmQnD5NYaAVp+e4Ee446OU2QRMm4SxfiviqBo735EfwBrpHWiw1E1jRJZbw+Fa5+lrZ1HIdt9r95eeALdBFKhFZD1/9hJwoDJ7r8ArXVdN34yNS+1UTp0T4aLvBManR+k1Ax1A6OXwI4T72i53lq7OsFbRs+xF2HFdKsMtYTRLkh95XJqd333dcLfHisn5XjuJfZXwrxD7HYpcBcmgjT2+TzbOqgXobKIBTqsiFORFXK5anTU4053//+/q+OczSnOxxneVql0R45U6v4sVRNVSzzmV3jYBWpYLLfv7moAmMfcooHFaS63/+YRj2IH6X3RNAB5lkhjIZ1v2PYQpShjR4TQNdwAijioyQmkBwyt3t/5dNDbJE1u9cT5eS1mEecusJ5wXbvR50FSUZzzP/5wbwrAPgVd6JNmKa22PHxpiL+lyT9E5/5/5Tu/84BIrlxWdP8Vn2uKbwgmGCX+IBmt+okMVken/gKJ3gOG72Gi8NLv+TZurBIgCTtm2IQBm1CqQuCLnkGY9ReCOudtP9AEt7EfbO6kaNp/+9PrhF1CtQJ3UTjjvl6IEjf8t+76dqzDwDyuyqD0YaDqjwFRGrsBoID6tZUs8i9rpcoOYuULaVESY+Ry3kYJwAZYhcPc6FvT+G/Y1PZJWt+V62VGqDO4Vo/z2CBNbt922MExT2wujckAXHL5cfS1GN7lP2M6VhBij9YDVEsBROCglctplwcD6gAkl6SKha71/MbH1DUXfS5hIutew+eta+xju0+aC4xojrzsXmHiSWZ/+K1v//7+ixQ3jLf7x6Mv6n8hW0l4AA",
            };
            var sweepTexImg = { bg: null, logo: null, card: null, tip: null };
            (function () {
                var keys = ["bg", "logo", "card", "tip"];
                for (var i = 0; i < keys.length; i++) {
                    var im = new Image();
                    im.crossOrigin = "anonymous";
                    im.src = SWEEP_TEX[keys[i]];
                    sweepTexImg[keys[i]] = im;
                }
            })();

            /* ---------- 点击卡牌1：GlassSweep 风格光学折射水波转场 ----------
                （折射水波取自 Jakub Antalik 的 Distortion Waves，做法对齐 SENFJ/liquid-glass-uni 的 GlassSweep） */
            var SWEEP_LEAN = .3, SWEEP_WAVE_START = .18, SWEEP_TRAVEL = 1.95, SWEEP_TOTAL = 2.12;
            var sweeping = false, sweepT0 = 0, sweepX = 1920, sweepY = 1083, sweepRMax = 1500;
            var stars2On = false, sweepUseGL = false, sweepGL = null;

            var SWEEP_VS = [
                "#version 300 es",
                "in vec2 aPos; out vec2 vUv;",
                "void main() { vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0.0, 1.0); }",
            ].join("\n");
            var SWEEP_FS = [
                "#version 300 es",
                "precision highp float;",
                "in vec2 vUv; out vec4 outColor;",
                "uniform vec2 uRes; uniform vec2 uOrigin;",
                "uniform float uTime; uniform float uR; uniform float uLean; uniform float uWave; uniform float uFade;",
                "uniform sampler2D uTex;",
                "const float TAU = 6.2831853;",
                "vec3 kit(float t) {",
                "  vec3 a = vec3(0.3868, 0.4775, 0.9051);",
                "  vec3 b = vec3(0.3987, 0.2431, 0.0931);",
                "  vec3 c = vec3(0.5, 0.5, 0.5);",
                "  vec3 d = vec3(0.4333, 0.0268, 0.7671);",
                "  return clamp(a + b * cos(TAU * (c * t + d)), 0.0, 1.0);",
                "}",
                "vec3 violet(float t) { /* 紫色系水波：蓝紫 <-> 紫罗兰 <-> 浅紫，不再用纯蓝 */",
                "  float u = 0.5 + 0.5 * sin(TAU * t);",
                "  return mix(vec3(0.50, 0.36, 1.0), vec3(0.92, 0.60, 1.0), u);",
                "}",
                "void main() {",
                "  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);",
                "  vec2 v = p - uOrigin;",
                "  float r = length(v);",
                "  vec2 dir = r > 1e-4 ? v / r : vec2(1.0, 0.0);",
                "  float d = r - uR;",
                "  float ang = atan(v.y, v.x);",
                "  float sc = 1.0 / (1.0 - 0.16 * uLean);",
                "  vec2 q = uOrigin + (p - uOrigin) * sc;",
                "  /* GlassSweep 预设参数按桌面系数 k=2.2 放大：lensWidth 90→198，amplitude 20.4→45，swell 13.2→29，blur 10.8→24 */",
                "  float lens = exp(-(d * d) / 72200.0) * uWave;",
                "  float wob = sin(ang * 9.0 + uTime * 4.0) * 0.3 + sin(ang * 17.0 - uTime * 2.6) * 0.16;",
                "  float bend = 48.0 * (1.0 + wob) * lens;",
                "  float ab = 9.0 * lens;",
                "  float rr = r + bend;",
                "  vec2 pp = uOrigin + dir * rr;",
                "  vec2 uvG = pp / uRes;",
                "  vec2 uvR = clamp((uOrigin + dir * (rr + ab)) / uRes, 0.0, 1.0);",
                "  vec2 uvB = clamp((uOrigin + dir * (rr - ab)) / uRes, 0.0, 1.0);",
                "  /* 渐进模糊：波前外侧 54→119px、内侧 144→317px */",
                "  float bf = d >= 0.0 ? exp(-(d * d) / 16200.0) : exp(-(d * d) / 115200.0);",
                "  float lod = bf * uWave * 4.4;",
                "  float inQ = step(0.0, uvG.x) * step(uvG.x, 1.0) * step(0.0, uvG.y) * step(uvG.y, 1.0);",
                "  vec3 col = vec3(textureLod(uTex, uvR, lod).r, textureLod(uTex, clamp(uvG, 0.0, 1.0), lod).g, textureLod(uTex, uvB, lod).b);",
                "  float oldA = smoothstep(-26.0, 3.0, d) * inQ;",
                "  float hz = (d - 80.0) / 160.0;",
                "  col *= 1.0 - 0.2 * exp(-hz * hz) * uWave;",
                "  /* 彩色水波带：前缘 lead 78→172px，尾迹 tail 180→396px */",
                "  float tt = fract(ang / TAU + 0.18 - uTime * 0.05) * 7.0;",
                "  float i0 = floor(tt);",
                "  vec3 rainbow = mix(violet(i0 / 7.0), violet(mod(i0 + 1.0, 7.0) / 7.0), fract(tt)); /* 紫色水波带 */",
                "  float lead = 172.0, tail = 396.0;",
                "  float wk = clamp(-d / tail, 0.0, 1.0);",
                "  float wakeA = d < 0.0 ? pow(1.0 - wk, 1.5) : 0.0;",
                "  float aheadA = d > 0.0 ? pow(1.0 - clamp(d / lead, 0.0, 1.0), 2.2) : 0.0;",
                "  float bd = (d + 24.0) / 42.0;",
                "  float bandA = exp(-bd * bd);",
                "  vec3 wakeCol = mix(rainbow, rainbow * 0.45 + vec3(0.06, 0.03, 0.14), wk);",
                "  float line = exp(-(d * d) / 8.0) * 0.95;",
                "  float aheadPale = exp(-(d * d) / 4232.0);",
                "  /* 尾迹里的光点 */",
                "  vec2 g = vec2(ang / TAU * 130.0, r / 34.0);",
                "  vec2 id = floor(g); vec2 f = fract(g) - 0.5;",
                "  float h1 = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453);",
                "  float h2 = fract(sin(dot(id, vec2(269.5, 183.3))) * 43758.5453);",
                "  vec2 off = (vec2(h1, h2) - 0.5) * 0.66;",
                "  float speck = smoothstep(0.075, 0.0, length(f - off)) * step(0.85, h1) * (d < 0.0 ? 1.0 : 0.0) * (1.0 - wk) * (0.55 + 0.45 * sin(uTime * 11.0 + h2 * 40.0));",
                "  float S = 0.78;",
                "  float ringA = clamp(wakeA * 0.44 * S + aheadA * 0.26 * S + bandA * 0.66 * S + line * 0.95 + aheadPale * 0.15 * S + speck * 0.85, 0.0, 1.0) * uWave * uFade;",
                "  vec3 ringC = (wakeCol * wakeA * 0.44 * S + mix(rainbow, vec3(0.84, 0.66, 1.0), 0.5) * aheadA * 0.26 * S + rainbow * bandA * 0.66 * S + vec3(0.98, 0.95, 1.0) * line * 0.95 + vec3(0.80, 0.70, 1.0) * aheadPale * 0.15 * S + vec3(1.0) * speck * 0.85) * uWave * uFade;",
                "  float oa = oldA * uFade;",
                "  float a = oa + ringA * (1.0 - oa);",
                "  vec3 c = col * oa + ringC * (1.0 - oa);",
                "  outColor = vec4(c, a);",
                "}",
            ].join("\n");

            function initSweepGL() {
                if (sweepGL !== null) return !!sweepGL;
                sweepGL = false; /* 先置失败态：任何一步异常都不会让 sweepGL 停在 null */
                try {
                    var gl = null;
                    try { gl = sweepCv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false }); } catch (e) { gl = null; }
                    if (!gl) return false;
                    function sh(type, src) {
                        var s = gl.createShader(type);
                        gl.shaderSource(s, src); gl.compileShader(s);
                        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { try { console.warn("sweep shader:", gl.getShaderInfoLog(s)); } catch (e) {} return null; }
                        return s;
                    }
                    var vs = sh(gl.VERTEX_SHADER, SWEEP_VS), fs = sh(gl.FRAGMENT_SHADER, SWEEP_FS);
                    if (!vs || !fs) return false;
                    var pr = gl.createProgram();
                    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
                    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
                    gl.useProgram(pr);
                    var buf = gl.createBuffer();
                    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
                    var loc = gl.getAttribLocation(pr, "aPos");
                    gl.enableVertexAttribArray(loc);
                    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
                    var tex = gl.createTexture();
                    gl.bindTexture(gl.TEXTURE_2D, tex);
                    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
                    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                    gl.uniform1i(gl.getUniformLocation(pr, "uTex"), 0);
                    gl.viewport(0, 0, 1920, 1080);
                    gl.disable(gl.DEPTH_TEST);
                    gl.disable(gl.BLEND);
                    sweepGL = {
                        gl: gl, pr: pr, tex: tex,
                        uRes: gl.getUniformLocation(pr, "uRes"), uOrigin: gl.getUniformLocation(pr, "uOrigin"),
                        uTime: gl.getUniformLocation(pr, "uTime"), uR: gl.getUniformLocation(pr, "uR"),
                        uLean: gl.getUniformLocation(pr, "uLean"), uWave: gl.getUniformLocation(pr, "uWave"),
                        uFade: gl.getUniformLocation(pr, "uFade"),
                    };
                    return true;
                } catch (e) {
                    sweepGL = false;
                    return false;
                }
            }

            /* 把当前旧页面拍成 1920×1080 快照（供水波透镜折射） */
            function snapshotOldPage() {
                var c = document.createElement("canvas");
                c.width = 1920; c.height = 1080;
                var g = c.getContext("2d");
                var T = sweepTexImg;
                g.scale(.5, .5);
                if (T.bg && T.bg.complete && T.bg.naturalWidth) g.drawImage(T.bg, 0, 0, 3840, 2160);
                g.drawImage(starCv, 0, 0, 3840, 2160);
                /* 卡牌本身不画进旧页面快照：点击后由 #cardFlyer 接管飞入圆环，避免出现两张卡 */
                g.save();
                g.globalAlpha = 1;
                if (portrait) {
                    /* 竖屏旧页提示是顶部文字，快照里同样画在顶部，避免转场时跳回底部 */
                    g.font = "600 44px \"STSong\", \"SimSun\", \"Songti SC\", serif";
                    g.textAlign = "center";
                    g.textBaseline = "middle";
                    g.shadowColor = "rgba(7,8,20,.95)";
                    g.shadowBlur = 12;
                    g.shadowOffsetY = 2;
                    g.fillStyle = "#ecdfc2";
                    g.fillText("请点击卡牌", 1920, 223);
                } else if (T.tip && T.tip.complete && T.tip.naturalWidth) {
                    var tipTop = parseFloat(clickTip.style.top) || 1824;
                    g.drawImage(T.tip, 1746, tipTop, 347, 47);
                }
                g.restore();
                return c;
            }

            function updateSweep(now) {
                if (!sweeping) return;
                var t = (now - sweepT0) / 1000;
                var lp = clamp01(t / SWEEP_LEAN);
                var le = easeOutCubic(lp);
                var wp = clamp01((t - SWEEP_WAVE_START) / SWEEP_TRAVEL);
                var we = 1 - Math.pow(1 - wp, 2.4);
                var R = sweepRMax * we;
                var back = smooth(clamp01((wp - .42) / .58));
                var dent = le * (1 - back);
                var wave = clamp01(wp / .06) * (1 - smooth(clamp01((wp - .86) / .14)));
                var fade = 1 - smooth(clamp01((wp - .9) / .1));
                if (sweepUseGL) {
                    try {
                        var gl = sweepGL.gl;
                        gl.useProgram(sweepGL.pr);
                        gl.bindTexture(gl.TEXTURE_2D, sweepGL.tex);
                        gl.uniform2f(sweepGL.uRes, 1920, 1080);
                        gl.uniform2f(sweepGL.uOrigin, sweepX * .5, sweepY * .5);
                        gl.uniform1f(sweepGL.uTime, t);
                        gl.uniform1f(sweepGL.uR, R);
                        gl.uniform1f(sweepGL.uLean, dent);
                        gl.uniform1f(sweepGL.uWave, wave);
                        gl.uniform1f(sweepGL.uFade, fade);
                        gl.clearColor(0, 0, 0, 0);
                        gl.clear(gl.COLOR_BUFFER_BIT);
                        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
                    } catch (e) {
                        sweepUseGL = false;
                        sweepCv.style.display = "none";
                        world.style.visibility = "";
                    }
                }
                if (!sweepUseGL) {
                    var z = -200 * dent, sc = 1 - .06 * dent;
                    world.style.transform = "perspective(3000px) translate3d(0,0," + z.toFixed(1) + "px) scale(" + sc.toFixed(4) + ")";
                    pageOld.style.filter = "blur(" + (2.5 * lp * (1 - .3 * wp)).toFixed(2) + "px) brightness(" + (1 - .25 * dent).toFixed(3) + ")";
                    if (wp <= 0 || wp >= 1) {
                        world.style.webkitMaskImage = world.style.maskImage = "none";
                    } else {
                        var gs = "radial-gradient(circle at " + sweepX.toFixed(1) + "px " + sweepY.toFixed(1) + "px, transparent " + Math.max(0, R * 2 - 40).toFixed(1) + "px, #000 " + (R * 2 + 10).toFixed(1) + "px)";
                        world.style.webkitMaskImage = gs;
                        world.style.maskImage = gs;
                    }
                }
                if (t >= SWEEP_TOTAL) finishSweep();
            }

            function finishSweep() {
                sweeping = false;
                state = 1;
                world.style.transform = "";
                world.style.webkitMaskImage = world.style.maskImage = "none";
                world.style.visibility = "hidden";
                pageOld.style.filter = "";
                pageNew.style.filter = "";
                sweepCv.style.display = "none";
                zone.classList.add("active");
                chooseTip.style.transition = "opacity .5s ease";
                chooseTip.style.opacity = "1";
                setStep(2);
            }

            /* 彩蛋：开头的卡牌也可以按住拖走，松手后靠弹簧/引力回到原位（鼠标 + 触摸），可拖到全屏任意位置 */
            var introVX = 0, introVY = 0, introOX = 0, introOY = 0;
            function beginIntroDrag(clientX, clientY) {
                if (state !== 0.5) return;
                dragging = { kind: "intro", lastX: clientX, lastY: clientY, moved: 0 };
                introVX = 0; introVY = 0;
            }
            introWrap.addEventListener("mousedown", function (ev) {
                if (state !== 0.5 || ev.button !== 0) return;
                ev.preventDefault();
                beginIntroDrag(ev.clientX, ev.clientY);
            });
            introWrap.addEventListener("touchstart", function (ev) {
                if (state !== 0.5 || !ev.touches || ev.touches.length !== 1) return;
                beginIntroDrag(ev.touches[0].clientX, ev.touches[0].clientY);
                touchDrag = true;
            }, { passive: true });
            intro.addEventListener("click", function (e) {
                if (state !== 0.5) return;
                if (performance.now() < dragSuppressUntil) return;
                var useGL = false;
                try {
                    if (initSweepGL()) {
                        var gl = sweepGL.gl;
                        gl.bindTexture(gl.TEXTURE_2D, sweepGL.tex);
                        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
                        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snapshotOldPage());
                        gl.generateMipmap(gl.TEXTURE_2D);
                        useGL = true;
                    }
                } catch (err) {
                    useGL = false; sweepGL = false;
                    try { console.warn("sweep: WebGL fallback -", err); } catch (e2) {}
                }
                state = 0.6;
                zone.classList.add("active");
                sweeping = true;
                sweepT0 = performance.now();
                var sp = toStage(e.clientX, e.clientY);
                var ox = sp.x, oy = sp.y;
                if (!(ox >= 0 && ox <= 3840 && oy >= 0 && oy <= 2160)) { ox = 1920; oy = 1083; }
                sweepX = ox; sweepY = oy;
                var dx = Math.max(sweepX, 3840 - sweepX), dy = Math.max(sweepY, 2160 - sweepY);
                sweepRMax = (Math.sqrt(dx * dx + dy * dy) + 1400) * .5;
                stars2On = true;
                sweepUseGL = useGL;
                if (useGL) {
                    sweepCv.style.display = "block";
                    world.style.visibility = "hidden";
                } else {
                    sweepCv.style.display = "none";
                    world.style.visibility = "";
                    world.style.transform = "";
                    world.style.webkitMaskImage = world.style.maskImage = "none";
                    pageOld.style.filter = "";
                    pageNew.style.filter = "";
                }
                ringAngle = 0;
                ringPhase = "in";
                phaseT0 = sweepT0;
                startCardFlyer();
                try { updateSweep(sweepT0); } catch (e3) { finishSweep(); }
            });

            /* ---------- 竖屏选牌：4×3 静态网格（不旋转；点选 / 拖拽彩蛋都照常可用） ---------- */
            function updateRingPortrait(now, dt) {
                if (ringPhase === "hidden" || !gridPos.length) return;
                var i, c, p;
                if (ringPhase === "in") {
                    var allIn = true;
                    for (i = 0; i < N; i++) {
                        c = cards[i];
                        p = clamp01((now - phaseT0 - i * 34) / 720);
                        c.rad = easeOutCubic(p);
                        if (!c.shown) {
                            c.shown = true;
                            c.face.style.opacity = (flyerHold && i === 0) ? "0" : "1";
                        }
                        if (p < 1) allIn = false;
                    }
                    if (allIn && (now - phaseT0) > 720 + (N - 1) * 34 + 80) {
                        ringPhase = "run"; phaseT0 = now;
                        for (i = 0; i < N; i++) cards[i].rad = 1;
                    }
                }
                if (ringPhase === "takeoff") {
                    p = clamp01((now - phaseT0) / TAKEOFF_DUR);
                    if (p >= 1) {
                        cards[lastPick].gone = true;
                        cards[lastPick].face.style.opacity = "0";
                        ringPhase = "run";
                        phaseT0 = now;
                        beginFlash(now);
                    }
                }
                var tkP = ringPhase === "takeoff" ? clamp01((now - phaseT0) / TAKEOFF_DUR) : 0;
                var tkE = tkP * tkP * tkP;
                var fin = finaleK;
                for (i = 0; i < N; i++) {
                    c = cards[i];
                    if (!c.shown) {
                        c.shown = true;
                        c.face.style.opacity = (flyerHold && i === 0) ? "0" : "1";
                    }
                    if (c.gone) continue;
                    var flying = ringPhase === "takeoff" && i === lastPick;
                    var isDrag = dragging && dragging.kind === "ring" && dragging.idx === i;
                    var hovT = (state === 1 || (state === 0.6 && sweeping)) ? (hoverIdx === i ? 1 : 0)
                        : ((state === 2 && ringPhase === "takeoff" && i === lastPick) ? 1 : 0);
                    if (!isDrag) c.hov += (hovT - c.hov) * Math.min(1, dt / 110);
                    var hv = c.hov;
                    c.dragUp += ((isDrag ? 1 : 0) - c.dragUp) * Math.min(1, dt / 90);
                    if (!isDrag && (c.dragX !== 0 || c.dragY !== 0 || c.dragVX !== 0 || c.dragVY !== 0)) {
                        var dts2 = Math.min(.04, dt / 1000);
                        c.dragVX += (-52 * c.dragX - 9 * c.dragVX) * dts2;
                        c.dragVY += (-52 * c.dragY - 9 * c.dragVY) * dts2;
                        c.dragX += c.dragVX * dts2; c.dragY += c.dragVY * dts2;
                        if (Math.abs(c.dragX) < .06 && Math.abs(c.dragVX) < .06) { c.dragX = 0; c.dragVX = 0; }
                        if (Math.abs(c.dragY) < .06 && Math.abs(c.dragVY) < .06) { c.dragY = 0; c.dragVY = 0; }
                    }
                    var filt = "none";
                    if (fin > .001) {
                        filt = "brightness(" + (1 - .6 * fin).toFixed(2) + ") saturate(" + (1 - .35 * fin).toFixed(2) + ")";
                        if (!mobile) filt += " blur(" + (6 * fin).toFixed(1) + "px)";
                    }
                    if (flying) filt = "brightness(1.1) drop-shadow(0 0 24px rgba(255,236,190,.5))";
                    if (c.filt !== filt) { c.filt = filt; c.face.style.filter = filt; }
                    var g = gridPos[i];
                    var eIn = (ringPhase === "in") ? clamp01(c.rad) : 1;
                    var tx = g.x * eIn + c.dragX, ty = g.y * eIn + c.dragY;
                    var sc = (0.34 + .66 * eIn) * (1 + .06 * hv) * (1 - .05 * fin) * (1 + .05 * c.dragUp);
                    var rotZ = 0;
                    if (flying) { ty -= TAKEOFF_DIST * tkE; sc *= 1 + .16 * tkE; rotZ = -5 * tkE; }
                    c.pos.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) rotateZ(" + rotZ.toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")";
                    var flipA = lockFlipAngle(c, now);
                    c.face.style.transform = flipA ? "rotateY(" + flipA.toFixed(2) + "deg)" : "";
                }
            }

            /* ---------- 统一逐帧驱动：围圆 / 悬停 / 抽牌起飞（无 CSS 过渡冲突，避免卡顿） ---------- */
            function updateRing(now, dt) {
                if (ringPhase === "hidden") return;
                if (portrait) { updateRingPortrait(now, dt); return; }
                var i, c, p, e;
                var airK = 0;
                if (ringPhase === "in") {
                    var allIn = true;
                    for (i = 0; i < N; i++) {
                        c = cards[i];
                        p = clamp01((now - phaseT0 - i * 45) / 720);
                        e = easeOutCubic(p);
                        c.rad = R * e;
                        c.scl = .6 + .4 * e;
                        c.dep = 0;
                        if (p > 0 && !c.shown) { c.shown = true; c.face.style.opacity = (flyerHold && i === 0) ? "0" : "1"; }
                        if (p < 1) allIn = false;
                    }
                    spinVel += (SPEED - spinVel) * Math.min(1, dt / 400);
                    airK = clamp01((now - phaseT0 - 300) / 700);
                    if (allIn && (now - phaseT0) > 720 + (N - 1) * 45 + 120) { ringPhase = "run"; phaseT0 = now; }
                } else if (ringPhase === "run") {
                    airK = 1;
                    spinVel += (SPEED - spinVel) * Math.min(1, dt / 300);
                    for (i = 0; i < N; i++) { cards[i].rad = R; cards[i].scl = 1; cards[i].dep = 0; }
                } else if (ringPhase === "takeoff") {
                    airK = 1;
                    spinVel += (SPEED - spinVel) * Math.min(1, dt / 300);
                    p = clamp01((now - phaseT0) / TAKEOFF_DUR);
                    if (p >= 1) {
                        cards[lastPick].gone = true;
                        cards[lastPick].face.style.opacity = "0";
                        ringPhase = "run";
                        phaseT0 = now;
                        beginFlash(now);
                    }
                }

                if (!(dragging && dragging.kind === "ring")) {
                    ringAngle += spinVel * dt / 1000;
                    if (ringAngle >= 360) ringAngle -= 360;
                }

                var tkP = ringPhase === "takeoff" ? clamp01((now - phaseT0) / TAKEOFF_DUR) : 0;
                var tkE = tkP * tkP * tkP;

                for (i = 0; i < N; i++) {
                    c = cards[i];
                    if (!c.shown || c.gone) continue;
                    var flying = ringPhase === "takeoff" && i === lastPick;
                    var a = flying ? takeoffA : ringAngle + i * STEP;
                    var near = Math.cos(a * DEG);
                    var far = (1 - near) * .5;
                    var isDrag = dragging && dragging.kind === "ring" && dragging.idx === i;
                    var hovT = (state === 1 || (state === 0.6 && sweeping)) ? (hoverIdx === i ? 1 : 0)
                        : ((state === 2 && ringPhase === "takeoff" && i === lastPick) ? 1 : 0);
                    if (!isDrag) c.hov += (hovT - c.hov) * Math.min(1, dt / 110);
                    var hv = c.hov;
                    var k = far * airK * (1 - .6 * hv);
                    var fin = finaleK;
                    var br = Math.round((1 - .34 * k) * (1 - .55 * fin) * 50) / 50;
                    var sa = Math.round((1 - .2 * k) * (1 - .32 * fin) * 50) / 50;
                    var bl = mobile ? 0 : Math.round((2.8 * k + 8.5 * fin) * 5) / 5;
                    var filt = mobile
                        ? (br < .95 ? "brightness(" + br.toFixed(2) + ") saturate(" + sa.toFixed(2) + ")" : "none")
                        : (bl > 0 || br < .95)
                        ? "brightness(" + br.toFixed(2) + ") saturate(" + sa.toFixed(2) + ") blur(" + bl.toFixed(1) + "px)"
                        : "none";
                    if (flying) filt = "brightness(1.1) drop-shadow(0 0 24px rgba(255,236,190,.5))";
                    if (c.filt !== filt) { c.filt = filt; c.face.style.filter = filt; }
                    c.dragUp += ((isDrag ? 1 : 0) - c.dragUp) * Math.min(1, dt / 90);
                    if (!isDrag && (c.dragX !== 0 || c.dragY !== 0 || c.dragVX !== 0 || c.dragVY !== 0)) {
                        var dts2 = Math.min(.04, dt / 1000);
                        c.dragVX += (-52 * c.dragX - 9 * c.dragVX) * dts2;
                        c.dragVY += (-52 * c.dragY - 9 * c.dragVY) * dts2;
                        c.dragX += c.dragVX * dts2; c.dragY += c.dragVY * dts2;
                        if (Math.abs(c.dragX) < .06 && Math.abs(c.dragVX) < .06) { c.dragX = 0; c.dragVX = 0; }
                        if (Math.abs(c.dragY) < .06 && Math.abs(c.dragVY) < .06) { c.dragY = 0; c.dragVY = 0; }
                    }
                    var tx = pmxS * (14 + 14 * near) + c.dragX;
                    var ty = pmyS * (9 + 8 * near) - 48 * hv + c.dragY;
                    var tz = 110 * hv;
                    var dep = c.dep - 280 * fin;
                    var sc = c.scl * (1 + .12 * hv) * (1 - .07 * fin);
                    var rotZ = 0;
                    if (flying) {
                        ty -= TAKEOFF_DIST * tkE;
                        sc *= 1 + .16 * tkE;
                        rotZ = -5 * tkE;
                    }
                    c.pos.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px," + tz.toFixed(1) + "px) rotateY(" + a.toFixed(2) + "deg) translateZ(" +
                        c.rad.toFixed(1) + "px) translateZ(" + dep.toFixed(1) + "px) rotateZ(" + rotZ.toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")";
                    var flipA = lockFlipAngle(c, now);
                    c.face.style.transform = "rotateY(" + (-a + flipA).toFixed(2) + "deg)";
                }
            }

            /* ---------- 阶段5：正面卡从屏幕底部旋转上升到位 ---------- */
            // 显式同步正反面，避免 WebKit 把背面合成到正面上方。
            function rotateFlash(ry, rx) {
                const back = Math.cos(ry * DEG) * Math.cos(rx * DEG) < 0;
                flashInner.classList.toggle("is-back", back);
                flashInner.style.transform = "rotateY(" + ry.toFixed(2) + "deg) rotateX(" + rx.toFixed(2) + "deg)";
            }
            function beginFlash(now) {
                flashState = 1;
                flashT0 = now;
                setStep(3);
                flashScene.style.transition = "opacity .3s ease";
                flashScene.classList.add("show");
                flashScene.style.opacity = "1";
                flashScene.style.transform = "translate3d(0,1650px,0) scale(.78)";
                rotateFlash(0, 0);
            }
            function updateFlash(now) {
                if (flashState !== 1) return;
                var p = clamp01((now - flashT0) / FLASH_DUR);
                var e = easeOutCubic(p);
                var back = 1 + .05 * Math.sin(Math.PI * p);
                flashScene.style.transform = "translate3d(0," + (1650 * (1 - e)).toFixed(1) + "px,0) scale(" + ((.78 + .22 * e) * back).toFixed(4) + ")";
                var ry = -720 * (1 - e);
                rotateFlash(ry, 0);
                updateFoil(ry, 0, now);
                if (p >= 1) {
                    flashState = 2;
                    flashScene.style.transform = "translate3d(0,0,0) scale(1)";
                    rotateFlash(0, 0);
                    cRY = tRY = cRX = tRX = 0;
                    startBirthdayFly();
                }
            }

            /* 金色闪卡 + 打光（canvas 分层）：由当前 Y/X 旋转角度驱动，重绘各材质 canvas */
            function updateFoil(ry, rx, now) {
                if (!flashFront) return;
                var px = 50 + ry * .9 + Math.sin(now * .0012) * 5;
                var py = 50 + rx * 2.2 + Math.cos(now * .001) * 4;
                px = Math.max(0, Math.min(100, px));
                py = Math.max(0, Math.min(100, py));
                var lit = .2 + .8 * Math.min(1, Math.abs(ry) / 34 + Math.abs(rx) / 18) + .04 * Math.sin(now * .0016);
                flashFront.style.setProperty("--lit", Math.max(0, Math.min(1, lit)).toFixed(3));
                var hx = Math.max(0, Math.min(100, 50 + ry * 1.25 + Math.sin(now * .0011) * 7));
                var hy = Math.max(0, Math.min(100, 50 + rx * 2.8 + Math.cos(now * .0013) * 5));
                flashFront.style.setProperty("--holo-hue", ((ry * 12 + rx * 22) % 360).toFixed(1) + "deg");
                FXC.angle = 112 + ry * 1.1;
                FXC.glareX = Math.max(4, Math.min(96, 50 - ry * 1.05));
                FXC.glareY = Math.max(4, Math.min(96, 38 - rx * 1.9));
                FXC.glossX = 50 - ry * .62;
                FXC.glossY = 30 - rx * 1.15;
                fxRender(px, py, hx, hy, ry, rx, now);
            }

            /* ========== 闪卡 canvas 分层渲染器 ========== */
            var FXC = {
                W: 352, H: 604, ready: false, maskUrl: "", lastKey: "", pending: null, angle: 112,
                glareX: 50, glareY: 38, glossX: 50, glossY: 30,
                whiteA: null, blackA: null, noiseTile: null,
                gold: foilGold, holo: foilHolo,
                shine: foilShine, glitter: foilGlitter,
                uv: refs.foilUv, uvA: null, readyUV: false,
                cardHolo: refs.cardHolo, cardGlare: refs.cardGlare,
                glossCv: gloss,
                pearlTone: refs.pearlTone, pearlGrain: refs.pearlGrain,
            };
            function fxLin(g, angleDeg, lenFactor, shift, stops) {
                var W = FXC.W, H = FXC.H, D = Math.sqrt(W * W + H * H), L = D * lenFactor;
                var a = (angleDeg - 90) * Math.PI / 180;
                var dx = Math.cos(a), dy = Math.sin(a);
                var cx = W / 2 + dx * shift * L, cy = H / 2 + dy * shift * L;
                var gr = g.createLinearGradient(cx - dx * L / 2, cy - dy * L / 2, cx + dx * L / 2, cy + dy * L / 2);
                for (var i = 0; i < stops.length; i++) gr.addColorStop(Math.max(0, Math.min(1, stops[i][0])), stops[i][1]);
                return gr;
            }
            function fxLayer(cv, mask, draw) {
                if (!cv || !mask) return;
                var g = cv.getContext("2d");
                g.setTransform(1, 0, 0, 1, 0, 0);
                g.globalCompositeOperation = "source-over";
                g.globalAlpha = 1;
                g.clearRect(0, 0, FXC.W, FXC.H);
                g.save(); draw(g); g.restore();
                g.globalCompositeOperation = "destination-in";
                g.drawImage(mask, 0, 0, FXC.W, FXC.H);
                g.globalCompositeOperation = "source-over";
            }
            function fxNoiseFill(g, tilePx, ox, oy) {
                if (!FXC.noiseTile) { g.fillStyle = "#808080"; g.fillRect(0, 0, FXC.W, FXC.H); return; }
                var pat = g.createPattern(FXC.noiseTile, "repeat");
                if (pat.setTransform) {
                    var m = new DOMMatrix();
                    pat.setTransform(m.translate(ox, oy).scale(tilePx / 140));
                }
                g.fillStyle = pat;
                g.fillRect(0, 0, FXC.W, FXC.H);
            }
            function fxStatic() {
                fxLayer(FXC.pearlTone, FXC.blackA, function (g) { g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(0, 0, FXC.W, FXC.H); });
                fxLayer(FXC.pearlGrain, FXC.blackA, function (g) { fxNoiseFill(g, 105 / 470 * FXC.W, 0, 0); });
            }
            function fxRender(px, py, hx, hy, ry, rx, now) {
                if (!FXC.ready) { FXC.pending = { px: px, py: py, hx: hx, hy: hy, now: now || 0 }; return; }
                var key = [Math.round(px), Math.round(py), Math.round(hx), Math.round(hy), Math.round(FXC.angle),
                    Math.round(FXC.glareX), Math.round(FXC.glareY), Math.round(FXC.glossX), Math.round(FXC.glossY),
                    Math.round((ry * .8 + rx * .5) * 2)].join("_");
                if (key === FXC.lastKey) return;
                FXC.lastKey = key;
                var W = FXC.W, H = FXC.H;
                fxLayer(FXC.gold, FXC.whiteA, function (g) {
                    g.fillStyle = fxLin(g, 112, 2.6, (px - 50) / 100 * .8, [[0, "#3a2207"], [.12, "#d9a43a"], [.24, "#7a4a0c"], [.36, "#ffe2a0"], [.48, "#b87a1c"], [.58, "#ff9e3c"], [.68, "#ffeec2"], [.8, "#c88622"], [.92, "#ffd35c"], [1, "#3a2207"]]);
                    g.fillRect(0, 0, W, H);
                });
                fxLayer(FXC.holo, FXC.whiteA, function (g) {
                    g.fillStyle = fxLin(g, 62, 2.0, (50 - px) / 100 * .8, [[0, "#ff6fa8"], [.16, "#ffd36e"], [.32, "#8dffbe"], [.48, "#67d8ff"], [.64, "#a98cff"], [.82, "#ff7ad6"], [1, "#ff6fa8"]]);
                    g.fillRect(0, 0, W, H);
                });
                fxLayer(FXC.shine, FXC.whiteA, function (g) {
                    g.fillStyle = fxLin(g, 115, 2.6, (px - 50) / 100, [[0, "rgba(255,255,255,0)"], [.34, "rgba(255,255,255,0)"], [.46, "rgba(255,255,255,.95)"], [.52, "rgba(255,246,214,.55)"], [.64, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]]);
                    g.fillRect(0, 0, W, H);
                });
                fxLayer(FXC.glitter, FXC.whiteA, function (g) {
                    fxNoiseFill(g, 150 / 470 * W, px * 1.9 / 470 * W, py * 1.9 / 470 * W);
                });
                fxDrawUV(ry || 0, rx || 0);
                fxLayer(FXC.cardHolo, FXC.whiteA, function (g) {
                    var cols = ["hsla(283,85%,66%,.7)", "hsla(336,92%,64%,.7)", "hsla(26,96%,60%,.7)", "hsla(56,96%,60%,.7)", "hsla(120,82%,54%,.7)", "hsla(186,90%,56%,.7)", "hsla(228,92%,68%,.7)"];
                    var stops = [];
                    for (var c = 0; c < 3; c++) for (var i = 0; i < 7; i++) stops.push([(c + i / 7) / 3, cols[i]]);
                    stops.push([1, cols[0]]);
                    g.fillStyle = fxLin(g, FXC.angle, 2.4, (hx - 50) / 100 * .8, stops);
                    g.fillRect(0, 0, W, H);
                });
                fxLayer(FXC.cardGlare, FXC.whiteA, function (g) {
                    var cx = FXC.glareX / 100 * W, cy = FXC.glareY / 100 * H, R = Math.max(W, H) * .8;
                    var gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
                    gr.addColorStop(0, "rgba(255,255,255,.85)");
                    gr.addColorStop(.23, "rgba(255,243,206,.5)");
                    gr.addColorStop(.5, "rgba(255,230,170,.1)");
                    gr.addColorStop(1, "rgba(30,20,44,.34)");
                    g.fillStyle = gr; g.fillRect(0, 0, W, H);
                });
                fxLayer(FXC.glossCv, FXC.whiteA, function (g) {
                    var cx = FXC.glossX / 100 * W, cy = FXC.glossY / 100 * H, R = W * .66;
                    var gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
                    gr.addColorStop(0, "rgba(255,255,255,.95)");
                    gr.addColorStop(.38, "rgba(255,246,225,.42)");
                    gr.addColorStop(.74, "rgba(255,255,255,0)");
                    gr.addColorStop(1, "rgba(255,255,255,0)");
                    g.fillStyle = gr; g.fillRect(0, 0, W, H);
                });
            }
            this._disableFx = () => {
                FXC.ready = FXC.readyUV = false;
                flashFront.querySelectorAll("canvas").forEach((canvas) => {
                    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
                });
            };
            // JPEG 没有透明通道。只在加载时转换，避免依赖 Canvas 对 SVG 滤镜的支持。
            function alphaMask(image, inverse = false) {
                const canvas = document.createElement("canvas");
                canvas.width = FXC.W;
                canvas.height = FXC.H;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = pixels.data;
                for (let i = 0; i < data.length; i += 4) {
                    const gray = Math.round((data[i] + data[i + 1] + data[i + 2]) / 3);
                    data[i + 3] = inverse ? 255 - gray : gray;
                }
                ctx.putImageData(pixels, 0, 0);
                return canvas;
            }
            function fxLoadMask(url) {
                if (!url || !FXC.gold) return;
                FXC.maskUrl = url; FXC.ready = false;
                var im = new Image();
                im.crossOrigin = "anonymous";
                im.onload = function () {
                    if (disposed) return;
                    if (vm.resultFallback) return;
                    try {
                        FXC.whiteA = alphaMask(im);
                        FXC.blackA = alphaMask(im, true);
                    } catch (e) { return; }
                    FXC.ready = true; FXC.lastKey = "";
                    fxStatic();
                    var pd = FXC.pending || { px: 50, py: 50, hx: 50, hy: 50, now: performance.now() };
                    fxRender(pd.px, pd.py, pd.hx, pd.hy, 0, 0, pd.now);
                };
                im.onerror = function () { FXC.ready = false; };
                im.src = url;
            }
            /* ---------- UV 局部光油层：所有星座共用 result/uv.jpg（白=UV 区域），特定角度反白光 ---------- */
            function fxDrawUV(ry, rx) {
                if (!FXC.readyUV || !FXC.uv || !FXC.uvA) return;
                var L = ry * .8 + rx * .5;
                var hump = Math.max(Math.exp(-Math.pow((L - 30) / 19, 2)), Math.exp(-Math.pow((L + 30) / 19, 2)));
                var vis = Math.min(1, .07 + .93 * hump);
                fxLayer(FXC.uv, FXC.uvA, function (g) {
                    g.globalAlpha = vis;
                    var W = FXC.W, H = FXC.H;
                    var shift = Math.max(-.7, Math.min(.7, L / 70));
                    g.fillStyle = fxLin(g, 112, 2.2, shift, [[0, "rgba(255,255,255,0)"], [.1, "rgba(255,255,255,0)"], [.32, "rgba(255,255,255,.7)"], [.5, "rgba(255,255,255,1)"], [.68, "rgba(255,255,255,.7)"], [.9, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]]);
                    g.fillRect(0, 0, W, H);
                    g.globalCompositeOperation = "lighter";
                    g.fillStyle = fxLin(g, 112, 2.2, shift + .015, [[0, "rgba(255,255,255,0)"], [.42, "rgba(255,255,255,0)"], [.5, "rgba(255,255,255,1)"], [.58, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]]);
                    g.fillRect(0, 0, W, H);
                    g.fillRect(0, 0, W, H);
                    g.globalCompositeOperation = "source-over";
                    if (hump > .15) {
                        g.globalAlpha = Math.min(1, vis * .8 * ((hump - .15) / .85));
                        g.fillStyle = "#ffffff";
                        g.fillRect(0, 0, W, H);
                    }
                });
            }
            function fxLoadUV() {
                if (!FXC.uv) return;
                var im = new Image();
                im.crossOrigin = "anonymous";
                im.onload = function () {
                    if (disposed) return;
                    if (vm.resultFallback) return;
                    try { FXC.uvA = alphaMask(im); } catch (e) { return; }
                    FXC.readyUV = true; FXC.lastKey = "";
                    if (FXC.ready) { var pd = FXC.pending || { px: 50, py: 50, hx: 50, hy: 50, now: 0 }; fxRender(pd.px, pd.py, pd.hx, pd.hy, 0, 0, pd.now); }
                };
                im.onerror = function () { FXC.readyUV = false; };
                im.src = imgPath + "result/uv.jpg";
            }
            /* 噪声贴图（SVG feTurbulence → data URL → tile canvas） */
            (function fxNoiseInit() {
                var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='discrete' tableValues='0 1'/></feComponentTransfer></filter><rect width='140' height='140' filter='url(#n)'/></svg>";
                var im = new Image();
                im.onload = function () {
                    if (disposed) return;
                    var c = document.createElement("canvas"); c.width = 140; c.height = 140;
                    c.getContext("2d").drawImage(im, 0, 0);
                    FXC.noiseTile = c; FXC.lastKey = "";
                    if (FXC.ready) { fxStatic(); var pd = FXC.pending || { px: 50, py: 50, hx: 50, hy: 50, now: 0 }; fxRender(pd.px, pd.py, pd.hx, pd.hy, 0, 0, pd.now); }
                };
                im.src = "data:image/svg+xml," + encodeURIComponent(svg);
            })();
            let fxAssetsLoaded = false;
            ensureFxAssets = () => {
                if (fxAssetsLoaded || vm.isLocked || vm.resultFallback || !RESULT_MASK_URL) return;
                fxAssetsLoaded = true;
                fxLoadMask(RESULT_MASK_URL);
                fxLoadUV();
            };
            ensureFxAssets();

            /* 结局聚焦：点击结果牌切换 放大 / 还原 */
            flashScene.addEventListener("click", function () {
                if (state !== 3) return;
                if (performance.now() < dragSuppressUntil) return;
                focusOn = focusOn ? 0 : 1;
                stage.classList.toggle("focus", focusOn === 1);
                flashScene.classList.toggle("focused", focusOn === 1);
                flipTarget = 0;
            });

            /* ---------- 点击的卡牌飞入圆环第一张卡 ---------- */
            function startCardFlyer() {
                if (!flyer || !cards.length || state !== 0.6) return;
                var rs = rectToStage(intro.getBoundingClientRect());
                var rz = 0;
                try {
                    var mm = new DOMMatrix(getComputedStyle(introWrap).transform);
                    rz = Math.atan2(mm.b, mm.a) * 180 / Math.PI;
                } catch (e) { rz = 0; }
                flyerFrom = {
                    cx: rs.cx,
                    cy: rs.cy,
                    w: rs.w * (585 / 666),
                    h: rs.h,
                    rz: isFinite(rz) ? rz : 0,
                };
                flyerActive = true; flyerHold = true; flyerT0 = performance.now(); flyerDur = 900;
                flyer.style.transition = "none";
                flyer.style.opacity = "1";
                flyer.style.transform = "translate3d(" + (flyerFrom.cx - 292.5).toFixed(1) + "px," + (flyerFrom.cy - 501.5).toFixed(1) + "px,0) rotate(" + flyerFrom.rz.toFixed(2) + "deg) scale(" + (flyerFrom.w / 585).toFixed(3) + "," + (flyerFrom.h / 1003).toFixed(3) + ")";
                introWrap.style.visibility = "hidden";
            }
            function updateFlyer(now) {
                if (!flyerActive || !flyer) return;
                var p = clamp01((now - flyerT0) / flyerDur);
                var e = 1 - Math.pow(1 - p, 3);
                var c0 = cards[0];
                var ts = rectToStage(c0.face.getBoundingClientRect());
                var tx = ts.cx, ty = ts.cy, tw = ts.w, th = ts.h;
                var cx = flyerFrom.cx + (tx - flyerFrom.cx) * e;
                var cy = flyerFrom.cy + (ty - flyerFrom.cy) * e;
                var fw = flyerFrom.w + (tw - flyerFrom.w) * e;
                var fh = flyerFrom.h + (th - flyerFrom.h) * e;
                var rz = flyerFrom.rz * (1 - e);
                flyer.style.transform = "translate3d(" + (cx - 292.5).toFixed(1) + "px," + (cy - 501.5).toFixed(1) + "px,0) rotate(" + rz.toFixed(2) + "deg) scale(" + (fw / 585).toFixed(3) + "," + (fh / 1003).toFixed(3) + ")";
                if (p >= 1) {
                    flyerActive = false; flyerHold = false;
                    flyer.style.opacity = "0";
                    c0.face.style.transition = "none";
                    c0.face.style.opacity = "1";
                    setT(function () { c0.face.style.transition = ""; }, 80);
                }
            }

            function startDraw(pick) {
                if (state !== 1) return;
                if (vm.isLocked) {
                    var lockedCard = cards[pick];
                    if (lockedCard) { lockedCard.flipStart = performance.now(); lockedCard.flipDur = 760; }
                    chooseTip.style.opacity = "1";
                    return;
                }
                state = 2;
                lastPick = pick;
                hoverIdx = pick;
                dragging = null;
                for (var jd = 0; jd < N; jd++) { cards[jd].dragX = cards[jd].dragY = cards[jd].dragVX = cards[jd].dragVY = 0; cards[jd].dragUp = 0; }
                takeoffA = ringAngle + pick * STEP;
                zone.classList.remove("active");
                chooseTip.style.opacity = "0";
                ringPhase = "takeoff";
                phaseT0 = performance.now();
                for (var j = 0; j < N; j++) {
                    cards[j].face.style.transition = "opacity .4s ease";
                    cards[j].face.style.opacity = (j === pick) ? "1" : ".3";
                }
                setT(function () {
                    cards.forEach(function (cc) { cc.face.style.transition = ""; });
                }, 520);
            }

            /* ---------- 生日 / 快乐 从左右飞入，顿一下再原路飞出 ---------- */
            function startBirthdayFly() {
                var g = stageGen;
                birthday.style.transition = "none";
                happy.style.transition = "none";
                birthday.style.transform = "translateX(-1800px)";
                happy.style.transform = "translateX(1800px)";
                birthday.style.opacity = "0";
                happy.style.opacity = "0";
                requestAnimationFrame(function () {
                    if (g !== stageGen || disposed) return;
                    requestAnimationFrame(function () {
                        if (g !== stageGen || disposed) return;
                        birthday.style.transition = "transform .9s cubic-bezier(.22,1,.36,1), opacity .5s";
                        happy.style.transition = "transform .9s cubic-bezier(.22,1,.36,1), opacity .5s";
                        birthday.style.transform = "translateX(0)";
                        happy.style.transform = "translateX(0)";
                        birthday.style.opacity = "1";
                        happy.style.opacity = "1";
                    });
                });
                setT(function () {
                    if (g !== stageGen) return;
                    birthday.style.transition = "transform .8s cubic-bezier(.4,0,.2,1), opacity .45s";
                    happy.style.transition = "transform .8s cubic-bezier(.4,0,.2,1), opacity .45s";
                    birthday.style.transform = "translateX(-1800px)";
                    happy.style.transform = "translateX(1800px)";
                    birthday.style.opacity = "0";
                    happy.style.opacity = "0";
                }, 1400);
                setT(function () {
                    if (g !== stageGen) return;
                    zodiacText.style.transition = "opacity 1.5s ease";
                    zodiacText.style.opacity = "1";
                    state = 3;
                    setStep(4);
                    flashScene.classList.add("focusable");
                    gyroBase = gyroRaw ? { g: gyroRaw.g, b: gyroRaw.b } : null;
                    gyroRY = 0; gyroRX = 0; swipeRY = 0; swipeRX = 0; swipeHold = false;
                    flipCur = 0; flipTarget = 0;
                    for (var jj = 0; jj < N; jj++) {
                        if (cards[jj].gone) continue;
                        cards[jj].face.style.transition = "opacity 1.2s ease";
                        cards[jj].face.style.opacity = ".12";
                    }
                }, 1900);
            }

            /* ---------- 鼠标归一化位置（-1..1）：开场卡 / 围圆卡 / 正面卡共用 ---------- */
            var tRY = 0, cRY = 0, tRX = 0, cRX = 0, mouseOn = false;
            var pmx = 0, pmy = 0, pmxS = 0, pmyS = 0, mouseCX = 0, mouseCY = 0;
            var msx = 0, msy = 0;
            function pointerMove(clientX, clientY) {
                mouseCX = clientX; mouseCY = clientY;
                var sp = toStage(clientX, clientY);
                var dx = (sp.x - 1920) / 1920;
                var dy = (sp.y - 1080) / 1080;
                pmx = Math.max(-1, Math.min(1, dx));
                pmy = Math.max(-1, Math.min(1, dy));
                msx = sp.x; msy = sp.y;
                mouseOn = true;
                if (dragging) {
                    var d = deltaToStage(clientX - dragging.lastX, clientY - dragging.lastY);
                    dragging.lastX = clientX; dragging.lastY = clientY;
                    dragging.moved += Math.abs(d.x) + Math.abs(d.y);
                    if (dragging.kind === "intro") {
                        introOX = Math.max(-1650, Math.min(1650, introOX + d.x));
                        introOY = Math.max(-880, Math.min(880, introOY + d.y));
                        introVX = 0; introVY = 0;
                    } else {
                        var drc = cards[dragging.idx];
                        drc.dragX += d.x / (dragging.k || 1.4);
                        drc.dragY += d.y / ((dragging.k || 1.4) * (portrait ? 1 : .97));
                    }
                }
                if (state === 3) { tRY = pmx * 45; tRX = -pmy * 22; }
            }
            addWin("mousemove", function (e) {
                if (!(e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) usingTouch = false;
                pointerMove(e.clientX, e.clientY);
            });
            addWin("mouseout", function () { mouseOn = false; });
            addWin("mouseup", function () {
                if (!dragging) return;
                if (dragging.moved > 26) dragSuppressUntil = performance.now() + 140;
                dragging = null;
            });

            /* ---------- 移动端触摸：拖动 / 结束 ---------- */
            var touchDrag = false;
            /* ---------- 移动端结局：陀螺仪倾斜 / 手指滑动让结果卡转动 ---------- */
            var usingTouch = false, swipeHold = false, swipeLX = 0, swipeLY = 0, swipeMoved = 0;
            var swipeRY = 0, swipeRX = 0, gyroRY = 0, gyroRX = 0, gyroRaw = null, gyroBase = null, gyroAsked = false;
            function enableGyro() {
                if (gyroAsked) return; gyroAsked = true;
                try {
                    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
                        DeviceOrientationEvent.requestPermission().then(function (r) {
                            if (r !== "granted") gyroAsked = false;
                        }).catch(function () { gyroAsked = false; });
                    }
                } catch (e) { gyroAsked = false; }
            }
            addWin("deviceorientation", function (e) {
                if (e.gamma == null && e.beta == null) return;
                gyroRaw = { g: e.gamma || 0, b: e.beta || 0 };
                if (gyroBase === null) gyroBase = { g: gyroRaw.g, b: gyroRaw.b };
            });
            addWin("pointerdown", enableGyro);
            addWin("touchstart", enableGyro, { passive: true });
            addWin("touchstart", function (ev) {
                if (!viewport.contains(ev.target) || timelineEl?.contains(ev.target)) return;
                usingTouch = true;
                if (state === 3 && ev.touches && ev.touches.length === 1) {
                    swipeHold = true; swipeMoved = 0;
                    swipeLX = ev.touches[0].clientX; swipeLY = ev.touches[0].clientY;
                }
            }, { passive: true });
            addWin("touchmove", function (ev) {
                if (!ev.touches || !ev.touches.length) return;
                var t = ev.touches[0];
                if (state === 3 && swipeHold) {
                    if (ev.cancelable) ev.preventDefault();
                    var dsw = deltaToStage(t.clientX - swipeLX, t.clientY - swipeLY);
                    swipeLX = t.clientX; swipeLY = t.clientY;
                    swipeMoved += Math.abs(dsw.x) + Math.abs(dsw.y);
                    swipeRY = Math.max(-62, Math.min(62, swipeRY + dsw.x * .16));
                    swipeRX = Math.max(-38, Math.min(38, swipeRX - dsw.y * .14));
                    return;
                }
                if (!dragging) return;
                if (ev.cancelable) ev.preventDefault();
                pointerMove(t.clientX, t.clientY);
            }, { passive: false });
            function endTouchDrag() {
                if (swipeHold) {
                    swipeHold = false;
                    if (swipeMoved > 22) dragSuppressUntil = performance.now() + 420;
                }
                if (!dragging) { touchDrag = false; return; }
                if (dragging.moved > 26) dragSuppressUntil = performance.now() + 420;
                dragging = null; touchDrag = false;
            }
            addWin("touchend", endTouchDrag, { passive: true });
            addWin("touchcancel", endTouchDrag, { passive: true });

            /* ---------- 背景音乐：首次点击后自动播放（绕过自动播放限制），带淡入与开关 ---------- */
            var bgmVol = bgm?.paused ? 0 : bgm?.volume, BGM_TARGET = .55;
            if (bgm) {
                const isBgmUnavailable = () => !!bgm.error || bgm.networkState === 3 || bgm.dataset.failed === "1";
                const syncMusic = () => {
                    musicBtn.classList.toggle("hidden", isBgmUnavailable());
                    musicBtn.classList.toggle("off", bgm.paused);
                    musicBtn.setAttribute("aria-pressed", String(!bgm.paused));
                };
                const playMusic = () => {
                    if (!bgmVol) bgm.volume = 0;
                    bgm.play()?.catch(syncMusic);
                };
                const tryStartBgm = (event) => {
                    if (isBgmUnavailable() || bgm.dataset.started || musicBtn.contains(event?.target)) return;
                    playMusic();
                };
                bgm.oncanplay = () => {
                    delete bgm.dataset.failed;
                    syncMusic();
                };
                bgm.onplaying = () => {
                    delete bgm.dataset.failed;
                    bgm.dataset.started = "1";
                    syncMusic();
                };
                bgm.onpause = bgm.onerror = syncMusic;
                const lastSource = bgm.querySelector("source:last-of-type");
                if (lastSource) {
                    lastSource.onerror = () => {
                        bgm.dataset.failed = "1";
                        syncMusic();
                    };
                }
                musicBtn.onclick = (event) => {
                    event.stopPropagation();
                    bgm.dataset.started = "1";
                    if (bgm.paused) playMusic();
                    else bgm.pause();
                };
                syncMusic();
                addWin("pointerdown", tryStartBgm);
                addWin("keydown", tryStartBgm);
                tryStartBgm();
            }

            /* ---------- 阶段3：卡牌1 从底部飞入 -> 缓慢空中悬浮 + 鼠标轻微干扰，涟漪跟随牌底 ---------- */
            function updateIntro(now, dt) {
                if (state !== 0.5) return;
                var ep = clamp01((now - introEnterT0) / INTRO_ENTER);
                var ee = introEase(ep);
                var baseY = 2200 * (1 - ee);
                var baseS = .9 + .1 * ee;
                var ft = (now - introEnterT0 - INTRO_ENTER) / 1000;
                var fl = ft > 0 ? smooth(clamp01(ft / .8)) : 0;
                var fy = (Math.sin(ft * .82) * 22 + (Math.sin(ft * 1.55 + 1.1) - Math.sin(1.1)) * 6) * fl;
                var fx = ((Math.sin(ft * .56 + .6) - Math.sin(.6)) * 11) * fl;
                var fr = ((Math.sin(ft * .5 + .25) - Math.sin(.25)) * 1.25) * fl;
                var fs = baseS * (1 + ((Math.sin(ft * .7 + .35) - Math.sin(.35)) * .008) * fl);
                if (portrait) fs *= 1.12;
                var dts = Math.min(.05, dt / 1000);
                var introDragging = dragging && dragging.kind === "intro";
                if (introDragging) {
                    introVX = 0; introVY = 0;
                } else {
                    var bcx = 1588 + 333, bcy = 582 + 501.5;
                    var pullX = 0, pullY = 0;
                    if (mouseOn) {
                        var ddx = msx - (bcx + introOX), ddy = msy - (bcy + baseY + introOY);
                        var dd = Math.sqrt(ddx * ddx + ddy * ddy);
                        var pull = 1350 / (1 + (dd / 420) * (dd / 420));
                        if (dd > 1) { pullX = ddx / dd * pull; pullY = ddy / dd * pull; }
                    }
                    var K = 16, D = 5.2;
                    introVX += (pullX * fl - K * introOX - D * introVX) * dts;
                    introVY += (pullY * fl - K * introOY - D * introVY) * dts;
                    introOX += introVX * dts; introOY += introVY * dts;
                    introOX = Math.max(-1650, Math.min(1650, introOX));
                    introOY = Math.max(-880, Math.min(880, introOY));
                }
                var ix = fx + introOX;
                var iy = baseY + fy + introOY;
                introWrap.style.transform = "perspective(2600px) translate3d(" + ix.toFixed(2) + "px," + iy.toFixed(2) + "px,0) rotateY(" +
                    (-pmxS * 5.5 * fl).toFixed(2) + "deg) rotateX(" + (pmyS * 4 * fl).toFixed(2) + "deg) rotateZ(" + (fr - introOX * .012).toFixed(2) + "deg) scale(" + fs.toFixed(4) + ")";
                if (!rippleShown && ep >= 1) {
                    rippleShown = true;
                    ripples.style.transition = "opacity 1.4s ease";
                    ripples.style.opacity = "1";
                    if (logo1) { logo1.style.transition = "opacity 1.1s ease"; logo1.style.opacity = "0"; }
                }
            }

            /* 预热水波 WebGL（编译着色器、建纹理），避免首次点击时卡顿 */
            try { initSweepGL(); } catch (e) {}

            var lastNow = performance.now();
            var starFrameAt = 0, foilFrameAt = 0;
            function frame(now) {
                if (disposed) return;
                var dt = Math.min(50, now - lastNow);
                lastNow = now;
                if (bgm && !bgm.paused) {
                    bgmVol += (BGM_TARGET - bgmVol) * Math.min(1, dt / 180);
                    bgm.volume = Math.max(0, Math.min(1, bgmVol));
                }
                starRot += dt * (Math.PI / 180) * STAR_ROT_SPEED;
                if (starRot > Math.PI * 2) starRot -= Math.PI * 2;
                if (!mobile) {
                    drawStarsTo(starCtx, now * .001, starRot);
                    if (stars2On) drawStarsTo(starCtx2, now * .001, starRot);
                } else if (now - starFrameAt >= 33) {
                    /* 移动端：星空约 30fps，且只绘制当前可见的画布 */
                    if (!stars2On || sweeping) drawStarsTo(starCtx, now * .001, starRot);
                    if (stars2On) drawStarsTo(starCtx2, now * .001, starRot);
                    starFrameAt = now;
                }
                if (!mouseOn) { pmx *= .9; pmy *= .9; }
                pmxS += (pmx - pmxS) * Math.min(1, dt / 130);
                pmyS += (pmy - pmyS) * Math.min(1, dt / 130);
                if (dragging && dragging.kind === "ring") {
                    hoverIdx = dragging.idx;
                } else if (usingTouch) {
                    hoverIdx = -1;
                } else if (state === 1 || (state === 0.6 && sweeping)) {
                    if (mouseOn) {
                        var hel = document.elementFromPoint(mouseCX, mouseCY);
                        hoverIdx = (hel && hel.classList && hel.classList.contains("b27-ring-card")) ? parseInt(hel.dataset.idx, 10) : -1;
                    } else {
                        hoverIdx = -1;
                    }
                }
                finaleK += ((state === 3 ? 1 : 0) - finaleK) * Math.min(1, dt / 450);
                /* 移动端结局稳定后冻结背景围圆卡，避免持续合成 12 张 3D 卡牌 */
                if (ringDirty || !(mobile && state === 3 && finaleK > 0.995)) {
                    updateRing(now, dt);
                    ringDirty = false;
                }
                updateIntro(now, dt);
                try { updateSweep(now); } catch (e4) { if (sweeping) finishSweep(); }
                updateFlyer(now);
                updateFlash(now);
                if (state === 3) {
                    if (usingTouch) {
                        if (!swipeHold) {
                            swipeRY += (0 - swipeRY) * Math.min(1, dt / (mobile ? 110 : 220));
                            swipeRX += (0 - swipeRX) * Math.min(1, dt / (mobile ? 110 : 220));
                        }
                        var gTargetY = 0, gTargetX = 0;
                        if (gyroBase && gyroRaw) {
                            gTargetY = Math.max(-55, Math.min(55, (gyroRaw.g - gyroBase.g) * .8));
                            gTargetX = Math.max(-34, Math.min(34, -(gyroRaw.b - gyroBase.b) * .5));
                        }
                        gyroRY += (gTargetY - gyroRY) * Math.min(1, dt / (mobile ? 45 : 150));
                        gyroRX += (gTargetX - gyroRX) * Math.min(1, dt / (mobile ? 45 : 150));
                        tRY = gyroRY + swipeRY;
                        tRX = gyroRX + swipeRX;
                    } else if (!mouseOn) { tRY *= .9; tRX *= .9; }
                }
                if (mobile) {
                    var followK = Math.min(1, dt / 45);
                    cRY += (tRY - cRY) * followK;
                    cRX += (tRX - cRX) * followK;
                } else {
                    cRY += (tRY - cRY) * .12;
                    cRX += (tRX - cRX) * .12;
                }
                if (state === 3 && !focusOn && !usingTouch) {
                    var edgeT = Math.max(0, Math.min(1, (Math.abs(pmxS) - 0.35) / 0.25));
                    flipTarget = (pmxS < 0 ? -1 : 1) * edgeT * 180;
                }
                flipCur += (flipTarget - flipCur) * Math.min(1, dt / 170);
                if (flashState === 2 && (!mobile || now - foilFrameAt >= 40)) {
                    updateFoil(cRY + flipCur, cRX, now);
                    foilFrameAt = now;
                }
                if (state === 3) {
                    rotateFlash(cRY + flipCur, cRX);
                    focusCur += (focusOn - focusCur) * Math.min(1, dt / 110);
                    flashScene.style.transform = "translate3d(0,0,0) scale(" + (1 + (focusMaxScale - 1) * focusCur).toFixed(4) + ")";
                    var mag = Math.min(1, Math.abs(cRY) / 45 + Math.abs(cRX) / 22);
                    var gx = 50 - cRY * .62;
                    var gy = 30 - cRX * 1.15;
                    var sx = Math.max(0, Math.min(100, 32 - cRY));
                    gloss.style.setProperty("--gx", gx.toFixed(1) + "%");
                    gloss.style.setProperty("--gy", gy.toFixed(1) + "%");
                    gloss.style.setProperty("--sx", sx.toFixed(1) + "%");
                    gloss.style.setProperty("--go", (.07 + .22 * mag).toFixed(3));
                }
                rafId = requestAnimationFrame(frame);
            }
            rafId = requestAnimationFrame(frame);

            /* ================= 底部轮播条（阶段回溯：只能回退，不能快进） ================= */
            for (var tli = 0; tli < tlNodes.length; tli++) {
                (function (idx) {
                    tlNodes[idx].addEventListener("click", function (ev) {
                        ev.stopPropagation();
                        if (idx > tlStep) return;
                        if (vm.isLocked && idx >= 3) return;
                        jumpStage(idx);
                    });
                })(tli);
            }
            /* 跳转到第 n 个阶段（0 开场 / 1 请点击卡牌 / 2 选择卡牌 / 3 闪卡 / 4 结局） */
            function jumpStage(n) {
                if (n > tlStep) return;
                if (vm.isLocked && n >= 3) return;
                if (n === 0) { vm.replayStage(); return; }
                stageGen++;
                var now = performance.now();
                sweeping = false;
                sweepCv.style.display = "none";
                world.style.transform = "";
                world.style.webkitMaskImage = world.style.maskImage = "none";
                world.style.visibility = (n === 1) ? "" : "hidden";
                pageOld.style.filter = "";
                pageNew.style.filter = "";
                flyerActive = false; flyerHold = false;
                if (flyer) flyer.style.opacity = "0";
                introWrap.style.visibility = "";
                dragging = null;
                zone.classList.remove("active");
                chooseTip.style.opacity = "0";
                clickTip.style.opacity = "0";
                flashState = 0; flashT0 = now;
                flashScene.classList.remove("show", "focusable", "focused");
                flashScene.style.transition = "";
                flashScene.style.opacity = "";
                flashScene.style.transform = "";
                rotateFlash(0, 0);
                stage.classList.remove("focus");
                focusOn = 0; focusCur = 0;
                flipCur = 0; flipTarget = 0; cRY = tRY = 0; cRX = tRX = 0;
                birthday.style.transition = "none"; happy.style.transition = "none";
                birthday.style.opacity = "0"; happy.style.opacity = "0";
                birthday.style.transform = "translateX(-1800px)"; happy.style.transform = "translateX(1800px)";
                zodiacText.style.transition = "none"; zodiacText.style.opacity = "0";
                lastPick = -1; hoverIdx = -1;
                gyroRY = 0; gyroRX = 0; swipeRY = 0; swipeRX = 0; swipeHold = false;
                for (var i = 0; i < N; i++) {
                    var c = cards[i];
                    c.shown = false; c.gone = false; c.hov = 0;
                    c.rad = R; c.scl = 1; c.dep = 0;
                    c.dragX = c.dragY = c.dragVX = c.dragVY = 0; c.dragUp = 0;
                    c.filt = ""; c.face.style.filter = "";
                    c.face.style.transition = "";
                    c.face.style.opacity = "0";
                    if (portrait) c.face.style.transform = "";
                }
                if (n === 1) {
                    state = 0.5;
                    ringPhase = "hidden";
                    stars2On = false;
                    introWrap.style.transition = "none";
                    introWrap.style.transform = "perspective(2600px) translate3d(0,2200px,0) scale(.9)";
                    introWrap.style.opacity = "0";
                    introEnterT0 = now; rippleShown = false;
                    introOX = introOY = introVX = introVY = 0;
                    ripples.style.transition = "none";
                    ripples.style.opacity = "0";
                    logo1.style.opacity = "0";
                    openText.style.transition = "none";
                    openText.style.opacity = "0";
                    introWrap.style.transition = "opacity .5s ease";
                    requestAnimationFrame(function () { if (!disposed && state === 0.5) introWrap.style.opacity = "1"; });
                    (function (g) {
                        setT(function () {
                            if (g !== stageGen || state !== 0.5) return;
                            clickTip.style.transition = "opacity .6s";
                            clickTip.style.opacity = "1";
                        }, 700);
                    })(stageGen);
                } else if (n === 2) {
                    state = 1;
                    ringPhase = "run"; phaseT0 = now; ringAngle = 0; spinVel = SPEED;
                    stars2On = true;
                    for (var j = 0; j < N; j++) {
                        var cj = cards[j];
                        cj.shown = true;
                        cj.face.style.transition = "";
                        cj.face.style.opacity = "1";
                    }
                    zone.classList.add("active");
                    chooseTip.style.transition = "opacity .3s ease";
                    chooseTip.style.opacity = "1";
                } else {
                    state = (n === 4) ? 3 : 2;
                    ringPhase = "run"; phaseT0 = now; ringAngle = 0; spinVel = SPEED;
                    stars2On = true;
                    for (var k = 0; k < N; k++) {
                        var ck = cards[k];
                        ck.shown = true;
                        ck.face.style.transition = "opacity .6s ease";
                        ck.face.style.opacity = (n === 4) ? ".12" : ".3";
                    }
                    flashState = 2;
                    flashScene.style.transition = "opacity .3s ease";
                    flashScene.classList.add("show");
                    flashScene.style.opacity = "1";
                    flashScene.style.transform = "translate3d(0,0,0) scale(1)";
                    rotateFlash(0, 0);
                    if (n === 4) {
                        flashScene.classList.add("focusable");
                        zodiacText.style.transition = "opacity .4s ease";
                        zodiacText.style.opacity = "1";
                        gyroBase = gyroRaw ? { g: gyroRaw.g, b: gyroRaw.b } : null;
                    } else {
                        startBirthdayFly();
                    }
                }
                setStep(n);
            }
            layoutTimeline();
            layoutCropAnchors();

            /* ---------- 卸载清理 ---------- */
            this._disposeStage = function (keepMusic) {
                disposed = true;
                if (rafId) cancelAnimationFrame(rafId);
                timers.forEach(function (id) { clearTimeout(id); });
                timers.clear();
                listeners.forEach(function (item) {
                    window.removeEventListener(item[0], item[1], item[2]);
                });
                if (resizeObserver) {
                    resizeObserver.disconnect();
                    resizeObserver = null;
                }
                if (bgm && !keepMusic) bgm.pause();
            };
        },

        async loadData() {
            const key = this.cardKey;
            this.data = null;
            this.profile = {};
            this.accountProfile = {};
            this.errorKey = "";
            this.resultFallback = false;
            let { id, uid } = this;
            const hasCardIdentity = !!id || !!uid;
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
                const [detailRes, profileRes, accountRes] = await Promise.all([
                    getBirthdayDetail(id),
                    getUserInfo(uid).catch(() => null),
                    getProfile().catch(() => null),
                ]);
                if (key !== this.cardKey) return;
                const detail = detailRes?.data?.data;
                const preview = process.env.NODE_ENV === "development" && !hasCardIdentity;
                if (!detail || !isCardOwnedBy(detail, uid) || (!preview && detail.skin && detail.skin !== "default2027")) {
                    this.errorKey = "card.common.notFound";
                    return;
                }
                this.data = detail;
                this.profile = profileRes?.data?.data || {};
                this.accountProfile = accountRes?.data?.data || {};
                if (!this.birthday) this.errorKey = accountRes ? "card.birthday.missingDate" : "card.common.loadFailed";
            } catch (error) {
                if (key !== this.cardKey) return;
                const status = error?.data?.code || error?.response?.status || error?.status || error?.code;
                // 本地开发预览兜底：不带 uid/id 且未登录时，使用示例数据预览页面效果；线上与带身份参数的访问仍严格走真实接口与归属校验
                if (process.env.NODE_ENV === "development" && !hasCardIdentity && [401, 403].includes(Number(status))) {
                    this.applyPreviewData();
                    return;
                }
                this.errorKey = [401, 403].includes(Number(status)) ? "card.common.loginRequired" : "card.common.loadFailed";
            }
        },
        applyPreviewData() {
            const query = this.$route.query || {};
            const previewName = typeof query.__preview_name === "string" && query.__preview_name ? query.__preview_name : "稻香村侠士";
            const rawBirthday = typeof query.__preview_birthday === "string" ? query.__preview_birthday : "";
            const previewBirthday = /^\d{4}-\d{2}-\d{2}$/.test(rawBirthday) ? rawBirthday : "2000-05-20";
            this.errorKey = "";
            this.profile = { display_name: previewName, name: previewName };
            this.accountProfile = { birthday: previewBirthday };
            this.data = { id: "preview", user_id: 0, birthday: previewBirthday, skin: "default2027" };
        },
        goBack() {
            leaveCardPage(this.$router, this.uid);
        },
    },
};
</script>

<style lang="less">
@import "~@/assets/css/author/birthday2027.less";
</style>
