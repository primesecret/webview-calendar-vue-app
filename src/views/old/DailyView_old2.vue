<!-- src/views/DailyView.vue -->
<template>
  <div class="view-wrapper d-flex flex-column">

    <!-- DailyView.vue -->
    <div class="p-3 border-bottom d-flex justify-content-center align-items-baseline gap-2">
      <button class="btn btn-outline-secondary btn-sm" style="vertical-align: middle;" @click="goToPreviousDay">←</button>
      <SmallCalendar v-model="selectedDate" />
      <button class="btn btn-outline-secondary btn-sm" style="vertical-align: middle;" @click="goToNextDay">→</button>
    </div>

    <!-- 일간 테이블 -->
    <div class="day-container flex-grow-1 p-3">
      <div class="table-wrapper" style="height: 100%;">
        <table class="table table-bordered text-center" style="table-layout: fixed; width: 100%;">
          <thead>
            <tr class="table-light">
              <th style="width: 60px;">시간</th>
              <th>
                {{ displayDate.getMonth() + 1 }}월 {{ displayDate.getDate() }}일
                <br />
                ({{ ['일', '월', '화', '수', '목', '금', '토'][displayDate.getDay()] }}요일)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="hour in hoursList" :key="hour">
              <td class="align-middle">{{ hour }}:00</td>
              <td
                @click="openModal(hour)"
                style="vertical-align: top; cursor: pointer; padding: 4px;"
              >
                <div class="reservation-list d-flex flex-column align-items-start">
                  <small
                    v-for="res in getReservationsByTime(hour)"
                    :key="res.id"
                    class="badge bg-warning mb-1 text-truncate"
                    style="max-width: 100%; cursor: pointer;"
                    @click.stop="editReservation(res)"
                  >
                    {{ res.title }}
                  </small>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 예약 Modal -->
    <ReservationModal
      :modelValue="showModal"
      :reservation="editingReservation"
      :isEdit="isEditMode"
      @update:modelValue="showModal = $event"
      @save="onSave"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SmallCalendar from '@/components/SmallCalendar.vue';
import ReservationModal from '@/components/ReservationModal.vue';
import { reservations, addReservation, updateReservation } from '@/store';

const route = useRoute();
const router = useRouter();
const selectedDate = ref('');

// 초기 selectedDate 설정
onMounted(() => {
  if (route.query.date) {
    selectedDate.value = route.query.date;
  } else {
    const today = new Date();
    selectedDate.value = today.toISOString().substring(0, 10);
    router.replace({ name: 'Daily', query: { date: selectedDate.value } });
  }
});

// selectedDate가 바뀔 때 route 갱신
watch(selectedDate, (newDate) => {
  if (newDate && newDate !== route.query.date) {
    router.replace({ name: 'Daily', query: { date: newDate } });
  }
});



// function goToPreviousDay() {
//   const [y, m, d] = selectedDate.value.split('-').map(Number);
//   const current = new Date(y, m - 1, d);
//   current.setDate(current.getDate() - 1);
//   selectedDate.value = current.toISOString().substring(0, 10);
// }

function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function goToPreviousDay() {
  // selectedDate.value가 없을 때 대비해서 오늘을 기본값으로
  const base = selectedDate?.value || formatDateLocal(new Date());
  const [y, m, d] = base.split('-').map(Number);

  const current = new Date(y, m - 1, d);
  current.setDate(current.getDate() - 1);

  // ❌ current.toISOString().substring(0, 10)
  // ✅ 로컬 기준 포맷
  const prevDateStr = formatDateLocal(current);

  selectedDate.value = prevDateStr;
  router.replace({ name: 'Daily', query: { date: prevDateStr } });
}

function formatDateToLocalYMD(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}


function goToNextDay() {
  const [y, m, d] = (route.query.date || selectedDate.value).split('-').map(Number);
  const current = new Date(y, m - 1, d);
  current.setDate(current.getDate() + 1);
  const nextDateStr = formatDateToLocalYMD(current);
  console.log('nextDateStr:', nextDateStr);
  selectedDate.value = nextDateStr;
  router.replace({ name: 'Daily', query: { date: nextDateStr } });
}



// 시간 목록: 09:00 ~ 20:00
const hoursList = Array.from({ length: 12 }, (_, i) => i + 9);

// displayDate는 route.query.date 기준으로 계산
const displayDate = computed(() => {
  const dateStr = route.query.date || selectedDate.value;
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
});

// Modal 상태
const showModal = ref(false);
const isEditMode = ref(false);
const editingReservation = ref({ id: null, title: '', date: '', time: '', content: '' });

// 새 예약 열기
function openModal(hour) {
  const y = displayDate.value.getFullYear();
  const m = String(displayDate.value.getMonth() + 1).padStart(2, '0');
  const d = String(displayDate.value.getDate()).padStart(2, '0');
  const dateStr = `${y}-${m}-${d}`;
  const timeStr = String(hour).padStart(2, '0') + ':00';

  editingReservation.value = {
    id: null,
    title: '',
    date: dateStr,
    time: timeStr,
    content: ''
  };
  isEditMode.value = false;
  showModal.value = true;
}

// 시간대별 예약 조회
function getReservationsByTime(hour) {
  const y = displayDate.value.getFullYear();
  const m = String(displayDate.value.getMonth() + 1).padStart(2, '0');
  const d = String(displayDate.value.getDate()).padStart(2, '0');
  const dateStr = `${y}-${m}-${d}`;
  const timeStr = String(hour).padStart(2, '0') + ':00';

  return reservations.value
    .filter(r => r.date === dateStr && r.time.startsWith(String(hour).padStart(2, '0') + ':'))
    .sort((a, b) => {
      const [ah, am] = a.time.split(':').map(Number);
      const [bh, bm] = b.time.split(':').map(Number);
      return ah * 60 + am - (bh * 60 + bm);
    });
}

// 예약 수정
function editReservation(res) {
  editingReservation.value = { ...res };
  isEditMode.value = true;
  showModal.value = true;
}

// 예약 저장
function onSave(resvData) {
  if (isEditMode.value && resvData.id !== null) {
    updateReservation(resvData);
  } else {
    addReservation(resvData);
  }
  showModal.value = false;
}
</script>

<style scoped>
.view-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.day-container {
  flex: 1;
}

.table-wrapper {
  height: 100%;
  overflow: hidden;
}

table.table {
  table-layout: fixed;
  width: 100%;
}

td {
  padding: 4px;
}

.reservation-list {
  display: flex;
  flex-direction: column;
}

.reservation-list .badge {
  margin-bottom: 4px;
}

.reservation-list .badge:last-child {
  margin-bottom: 0;
}
</style>
