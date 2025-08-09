<!-- src/views/MainView.vue -->
<template>
    <div class="view-wrapper d-flex flex-column">
      <!-- (1) 상단: 이전/다음 버튼 + 연·월 표시 -->
      <div class="d-flex justify-content-between align-items-center p-3 border-bottom">
        <button class="btn btn-outline-primary" @click="prevMonth">
          &larr;
        </button>
        <h4>{{ currentYear }}년 {{ currentMonth + 1 }}월</h4>
        <button class="btn btn-outline-primary" @click="nextMonth">
          &rarr;
        </button>
      </div>
  
      <!-- (2) 달력 전체를 table-wrapper로 감싸고, table‐layout: fixed + width:100% 적용 -->
      <div class="calendar-container flex-grow-1 p-3">
        <div class="table-wrapper" style="height: 100%; overflow: hidden;">
          <table
            class="table table-bordered text-center"
            style="table-layout: fixed; width: 100%;"
          >
            <thead>
              <tr class="table-light">
                <th>일</th>
                <th>월</th>
                <th>화</th>
                <th>수</th>
                <th>목</th>
                <th>금</th>
                <th>토</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(week, wIdx) in calendarData" :key="wIdx">
                <td
                  v-for="(day, dIdx) in week"
                  :key="dIdx"
                  :class="day.current ? 'table-white' : 'text-muted table-light'"
                  style="vertical-align: top; padding: 4px; cursor: pointer;"
                  @click="openModal(day)"
                >
                  <div>{{ day.date.getDate() }}</div>
                  <div class="reservation-list d-flex flex-column align-items-start">
                    <small
                      v-for="res in getReservationsByDate(day)"
                      :key="res.id"
                      class="badge bg-info mb-1 text-truncate"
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
  
      <!-- (3) 예약 Modal -->
      <ReservationModal
        :modelValue="showModal"
        :reservation="editingReservation"
        :isEdit="isEditMode"
        @update:modelValue="showModal = $event"
        @save="onSaveReservation"
      />
    </div>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue';
  import ReservationModal from '@/components/ReservationModal.vue';
  import { reservations, addReservation, updateReservation } from '@/store';
  
  const today = new Date();
  const currentYear = ref(today.getFullYear());
  const currentMonth = ref(today.getMonth()); // 0 ~ 11
  
  const calendarData = computed(() => {
    const year = currentYear.value;
    const month = currentMonth.value;
    const firstOfMonth = new Date(year, month, 1);
    const startDay = firstOfMonth.getDay();
    const lastDateOfMonth = new Date(year, month + 1, 0).getDate();
    const lastDateOfPrevMonth = new Date(year, month, 0).getDate();
  
    const weeks = [];
    let week = [];
    let dayCounter = 1;
    let nextMonthDay = 1;
  
    // 첫 주(지난달 말 ~ 이번달 초)
    for (let i = 0; i < 7; i++) {
      if (i < startDay) {
        const date = new Date(year, month - 1, lastDateOfPrevMonth - (startDay - 1 - i));
        week.push({ date, current: false });
      } else {
        const date = new Date(year, month, dayCounter);
        week.push({ date, current: true });
        dayCounter++;
      }
    }
    weeks.push(week);
  
    // 이후 주
    while (dayCounter <= lastDateOfMonth) {
      week = [];
      for (let i = 0; i < 7; i++) {
        if (dayCounter > lastDateOfMonth) {
          const date = new Date(year, month + 1, nextMonthDay);
          week.push({ date, current: false });
          nextMonthDay++;
        } else {
          const date = new Date(year, month, dayCounter);
          week.push({ date, current: true });
          dayCounter++;
        }
      }
      weeks.push(week);
    }
  
    return weeks;
  });
  
  function prevMonth() {
    // 이전 달로 이동 (연도 변경 포함)
    if (currentMonth.value === 0) {
      currentYear.value--;
      currentMonth.value = 11;
    } else {
      currentMonth.value--;
    }
  } 
  
  function nextMonth() {
    // 다음 달로 이동 (연도 변경 포함)
    if (currentMonth.value === 11) {
      currentYear.value++;
      currentMonth.value = 0;
    } else {
      currentMonth.value++;
    }
  } 
  
  const showModal = ref(false);
  const isEditMode = ref(false);
  const editingReservation = ref(null);
  
  function openModal(day) {
    const y = day.date.getFullYear();
    const m = String(day.date.getMonth() + 1).padStart(2, '0');
    const d = String(day.date.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
  
    editingReservation.value = {
      id: null,
      title: '',
      date: dateStr,
      time: '09:00',
      content: '',
    };
    isEditMode.value = false;
    showModal.value = true;
  }
  
  function getReservationsByDate(day) {
    const y = day.date.getFullYear();
    const m = String(day.date.getMonth() + 1).padStart(2, '0');
    const d = String(day.date.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    return reservations.value.filter(r => r.date === dateStr);
  }
  
  function editReservation(res) {
    editingReservation.value = { ...res };
    isEditMode.value = true;
    showModal.value = true;
  }
  
  function onSaveReservation(resvData) {
    if (isEditMode.value && resvData.id !== null) {
      updateReservation(resvData);
    } else {
      addReservation(resvData);
    }
  }
  </script>
  
  <style scoped>
  .view-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .calendar-container {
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
    vertical-align: top;
    padding: 4px;
    cursor: pointer;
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
  