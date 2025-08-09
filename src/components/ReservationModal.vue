 <!-- src/components/ReservationModal.vue -->
<template>
    <div
      class="modal fade"
      tabindex="-1"
      ref="modalEl"
      aria-labelledby="reservationModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <form @submit.prevent="onSubmit">
            <div class="modal-header">
              <h5 class="modal-title" id="reservationModalLabel">
                {{ isEditProp ? '예약 수정' : '새 예약' }}
              </h5>
              <button
                type="button"
                class="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div class="modal-body">
              <!-- Title: 한 줄에 label + input -->
              <div class="row mb-3 align-items-center">
                <label class="col-form-label col-sm-3" for="resvTitle">
                  제목
                </label>
                <div class="col-sm-9">
                  <input
                    type="text"
                    id="resvTitle"
                    class="form-control"
                    v-model="localData.title"
                    required
                  />
                </div>
              </div>
  
              <!-- Date: 한 줄에 label + input -->
              <div class="row mb-3 align-items-center">
                <label class="col-form-label col-sm-3" for="resvDate">
                  날짜
                </label>
                <div class="col-sm-9">
                  <input
                    type="date"
                    id="resvDate"
                    class="form-control"
                    v-model="localData.date"
                    required
                  />
                </div>
              </div>
  
              <!-- Time: 한 줄에 label + input -->
              <div class="row mb-3 align-items-center">
                <label class="col-form-label col-sm-3" for="resvTime">
                  시간
                </label>
                <div class="col-sm-9">
                  <input
                    type="time"
                    id="resvTime"
                    class="form-control"
                    v-model="localData.time"
                    required
                    min="09:00"
                    max="20:00"
                  />
                </div>
              </div>
  
              <!-- Content: 한 줄에 label + textarea -->
              <div class="row mb-3 align-items-start">
                <label class="col-form-label col-sm-3" for="resvContent">
                  내용
                </label>
                <div class="col-sm-9">
                  <textarea
                    id="resvContent"
                    class="form-control"
                    v-model="localData.content"
                    rows="3"
                  ></textarea>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                취소
              </button>
              <button type="submit" class="btn btn-primary">
                {{ isEditProp ? '수정 저장' : '예약 등록' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, watch, reactive, onMounted, toRefs } from 'vue';
  import { Offcanvas, Modal } from 'bootstrap';
  
  const props = defineProps({
    modelValue: Boolean,
    reservation: {
      type: Object,
      default: null,
    },
    isEdit: {
      type: Boolean,
      default: false,
    },
  });
  
  const { modelValue, reservation: reservationProp, isEdit: isEditProp } =
    toRefs(props);
  
  const emit = defineEmits(['update:modelValue', 'save']);
  
  const localData = reactive({
    id: null,
    title: '',
    date: '',
    time: '',
    content: '',
  });
  
  const modalEl = ref(null);
  let bsModal = null;
  
  onMounted(() => {
    bsModal =
      Modal.getInstance(modalEl.value) || new Modal(modalEl.value, {
        backdrop: 'static',
        keyboard: false,
      });
  });
  
  watch(
    modelValue,
    val => {
      if (val) {
        if (reservationProp.value) {
          localData.id = reservationProp.value.id;
          localData.title = reservationProp.value.title;
          localData.date = reservationProp.value.date;
          localData.time = reservationProp.value.time;
          localData.content = reservationProp.value.content;
        } else {
          const today = new Date();
          const y = today.getFullYear();
          const m = String(today.getMonth() + 1).padStart(2, '0');
          const d = String(today.getDate()).padStart(2, '0');
          localData.id = null;
          localData.date = `${y}-${m}-${d}`;
          localData.time = '09:00';
          localData.title = '';
          localData.content = '';
        }
        bsModal.show();
      } else {
        bsModal.hide();
      }
    }
  );
  
  onMounted(() => {
    modalEl.value.addEventListener('hidden.bs.modal', () => {
      emit('update:modelValue', false);
    });
  });
  
  function onSubmit() {
    emit('save', { ...localData });
    bsModal.hide();
  }
  </script>
  
  <style scoped>
  /* 필요 시 추가 스타일 */
  </style>
  