<!-- src/views/WeeklyView.vue -->
<template>
    <div class="view-wrapper d-flex flex-column">
      <!-- 상단: 작은 달력 + 이전/다음 주 이동 버튼 -->
      <div class="p-3 border-bottom d-flex justify-content-center align-items-baseline gap-2">
        <button class="btn btn-outline-secondary btn-sm" style="vertical-align: middle;" @click="goToPreviousDay">←</button>
        <SmallCalendar v-model="selectedDate" />
        <button class="btn btn-outline-secondary btn-sm" style="vertical-align: middle;" @click="goToNextDay">→</button>
      </div>

      <!-- 주간 테이블: 내부 스크롤 없음 / 높이 자동 -->
      <div class="week-container flex-grow-1 p-3">
        <div class="table-wrapper" style="height: 100%;">
          <table class="table table-bordered text-center" style="table-layout: fixed; width: 100%;">
            <thead>
              <tr class="table-light">
                <th style="width: 80px;">시간</th>
                <th
                  v-for="(day, idx) in weekDays"
                  :key="idx"
                  class="align-middle"
                  style="cursor: pointer; width: calc((100% - 80px) / 7);"
                >
                  <router-link
                    :to="{ name: 'Daily', query: { date: formatDate(day) } }"
                    class="text-decoration-none text-dark d-block"
                  >
                    {{ day.getMonth() + 1 }}월 {{ day.getDate() }}일
                    <br />
                    ({{ ['일', '월', '화', '수', '목', '금', '토'][day.getDay()] }}요일)
                  </router-link>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="hour in hoursList" :key="hour">
                <td class="align-middle">{{ hour }}:00</td>
                <td
                  v-for="(day, dIdx) in weekDays"
                  :key="dIdx"
                  @click="openModal(day, hour)"
                  style="vertical-align: top; cursor: pointer; padding: 4px;"
                >
                  <!-- reservation-list 안에서는 badge를 여러 줄로 보여주도록 flex column -->
                  <div class="reservation-list d-flex flex-column align-items-start">
                    <small
                      v-for="res in getReservationsByDateTime(day, hour)"
                      :key="res.id"
                      class="badge bg-success mb-1 text-truncate"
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
  import { ref, computed } from 'vue';
  import SmallCalendar from '@/components/SmallCalendar.vue';
  import ReservationModal from '@/components/ReservationModal.vue';
  import { reservations, addReservation, updateReservation } from '@/store';
  
  function goToPreviousWeek() {
    const base = (selectedDate?.value || formatDate(new Date()));
    const [y, m, d] = base.split('-').map(Number);
    const current = new Date(y, m - 1, d);
    // 타임존 경계 안전지대
    current.setHours(12, 0, 0, 0);
    current.setDate(current.getDate() - 7);
    const newDate = formatDate(current);
    if (selectedDate.value !== newDate) {
      selectedDate.value = newDate;
    }
  }

  function goToNextWeek() {
    const base = (selectedDate?.value || formatDate(new Date()));
    const [y, m, d] = base.split('-').map(Number);
    const current = new Date(y, m - 1, d);
    current.setHours(12, 0, 0, 0);
    current.setDate(current.getDate() + 7);
    const newDate = formatDate(current);
    if (selectedDate.value !== newDate) {
      selectedDate.value = newDate;
    }
  }

  // --- (A) 기준 날짜 / 시간 리스트 ---
  const selectedDate = ref('');
  const hoursList = Array.from({ length: 12 }, (_, i) => i + 9);
  
  // --- (B) 해당 주 계산 ---
  const weekDays = computed(() => {
    if (!selectedDate.value) return [];
    const [y, m, d] = selectedDate.value.split('-').map(Number);
    const base = new Date(y, m - 1, d);
    const dayOfWeek = base.getDay();
    const sunday = new Date(base);
    sunday.setDate(base.getDate() - dayOfWeek);
  
    const arr = [];
    for (let i = 0; i < 7; i++) {
      const dateObj = new Date(sunday);
      dateObj.setDate(sunday.getDate() + i);
      arr.push(dateObj);
    }
    return arr;
  });
  
  // --- (C) Date 객체 → 'YYYY-MM-DD' 문자열 변환 헬퍼 ---
  function formatDate(dateObj) {
    const yy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  }
  
  // --- (D) Modal 제어용 상태 ---
  const showModal = ref(false);
  const isEditMode = ref(false);
  const editingReservation = ref({ id: null, title: '', date: '', time: '', content: '' });
  
  // --- (E) 셀 클릭 → 새 예약 모드 ---
  function openModal(day, hour) {
    const dateStr = formatDate(day);
    const timeStr = String(hour).padStart(2, '0') + ':00';
    editingReservation.value = { id: null, title: '', date: dateStr, time: timeStr, content: '' };
    isEditMode.value = false;
    showModal.value = true;
  }
  
  // --- (F) 해당 날짜·시간에 있는 예약 목록 ---
  function getReservationsByDateTime(day, hour) {
    const dateStr = formatDate(day);
    const timeStr = String(hour).padStart(2, '0') + ':00';
    return reservations.value
      .filter(r => r.date === dateStr && r.time.startsWith(String(hour).padStart(2, '0') + ':'))
      .sort((a, b) => {
        const [ah, am] = a.time.split(':').map(Number);
        const [bh, bm] = b.time.split(':').map(Number);
        return ah * 60 + am - (bh * 60 + bm);
      });
  }
  
  // --- (G) 뱃지 클릭 → 수정 모드 ---
  function editReservation(res) {
    editingReservation.value = { ...res };
    isEditMode.value = true;
    showModal.value = true;
  }
  
  // --- (H) Modal 저장 시 ---
  function onSave(resvData) {
    if (isEditMode.value && resvData.id !== null) {
      updateReservation(resvData);
    } else {
      addReservation(resvData);
    }
    showModal.value = false;
  }
  
  // --- (I) 초기 selectedDate를 오늘로 세팅 ---
  if (!selectedDate.value) {
    const today = new Date();
    selectedDate.value = today.toISOString().substring(0, 10);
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

  