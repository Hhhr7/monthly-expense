<template>
  <div class="container">
    <!-- 顶部栏 -->
    <div class="topBox">
      <van-icon name="arrow-left" size="20" />
      <h1 class="title">消费查询</h1>
      <van-icon name="ellipsis" size="20" />
    </div>

    <!-- 平铺日历 -->
    <div class="calendarBox">
      <van-calendar
        :poppable="false"
        :show-confirm="false"
        :show-title="false"
        :show-subtitle="false"
        :min-date="minDate"
        :max-date="maxDate"
        :formatter="calendarFormatter"
        @select="handleSelectDay"
        @month-show="handlePanelChange"
      >
        <!-- 自定义月份标题 -->
        <template #month-title="{ date, text }">
          <div class="custom-month-title">
            {{ text }}
            <span class="month-total">￥{{ getMonthTotalDisplay(date) }}</span>
          </div>
        </template>
      </van-calendar>
    </div>

    <!-- 当日明细弹窗 -->
    <van-popup
      v-model:show="showDetail"
      position="center"
      round
      closeable
      :style="{ width: '80%', maxWidth: '400px', height: '40%' }"
    >
      <div class="detail-header">{{ activeDate }} 消费明细</div>
      <van-cell-group>
        <van-cell
          v-for="(it, idx) in activeList"
          :key="idx"
          :title="it.name"
          :value="`￥${it.amount}`"
          :label="it.time"
        />
        <van-cell v-if="!activeList.length" title="当日无消费" />
      </van-cell-group>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from "vue";
import { Calendar, type CalendarDayItem } from "vant";
import {
  amountMap,
  detailMap,
  type DetailItem,
  getMonthTotal,
} from "./amountData";

// 当前显示的年月范围
const currentDate = new Date();
const currentYear = ref(currentDate.getFullYear());
const currentMonth = ref(currentDate.getMonth() + 1);
const visibleMonthCount = 12;
const minDate = new Date(
  currentYear.value,
  currentMonth.value - visibleMonthCount,
  1
);
const maxDate = new Date(currentYear.value, currentMonth.value, 0);

// 月份标题显示
const getMonthTotalDisplay = (date: Date): string => {
  const total = getMonthTotal(date.getFullYear(), date.getMonth() + 1);
  return total === "0.00" ? "0.00" : total;
};

// 日历日期格式化
function calendarFormatter(day: CalendarDayItem): CalendarDayItem {
  if (!day.date) return day;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 禁用今天以后的日期
  if (day.date.getTime() > today.getTime()) {
    day.type = "disabled"; // 关键修改：设置类型为 disabled
    day.bottomInfo = "";
    return day;
  }

  const key = day.date.toISOString().slice(0, 10);
  const money = amountMap[key];
  day.bottomInfo = money != null ? `￥${money}` : "-";
  return day;
}

// 点击日期弹出明细
const showDetail = ref(false);
const activeDate = ref("");
const activeList = ref<DetailItem[]>([]);

function handleSelectDay(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const key = `${year}-${month}-${day}`;
  activeDate.value = key;
  activeList.value = (detailMap[key] || []).sort((a, b) =>
    b.time.localeCompare(a.time)
  );
  showDetail.value = true;
}

// 处理面板变化，更新当前年月
const handlePanelChange = ({ date }: { date: Date }) => {
  // 确保每次滚动都更新当前年月
  currentYear.value = date.getFullYear();
  currentMonth.value = date.getMonth() + 1;
};
</script>

<style scoped lang="scss">
.container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #f7f8fa;
}

.topBox {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);

  .title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  :deep(.van-icon) {
    color: #1989fa;
    padding: 8px;
  }
}

.detail-header {
  padding: 16px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
}

/* 自定义月份标题 */
.custom-month-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.month-total {
  color: #ee0a24;
  font-weight: bold;
}

:deep(.van-cell__label) {
  white-space: pre-line;
}

.custom-title-bar {
  padding: 12px 0;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  background: white;
  border-bottom: 1px solid #f5f5f5;
  z-index: 1;
}

.calendarBox {
  flex: 1;
  overflow: auto;
  position: relative;
  margin: 16px;
}

/* 添加 sticky 月份标题样式 */
:deep(.van-calendar__month) {
  position: relative;
}

:deep(.van-calendar__month-title) {
  position: sticky;
  top: 0;
  background: white;
  z-index: 2;
  border-bottom: 1px solid #f5f5f5;
}
</style>
