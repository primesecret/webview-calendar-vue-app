<!-- src/components/SmallCalendar.vue -->
<template>
    <div class="mb-3 d-flex justify-content-center">
      <input
        type="date"
        class="form-control w-auto text-center"
        v-model="selectedDate"
        @change="onDateChange"
      />
    </div>
  </template>
  
  <script setup>
  import { ref, watch, onMounted, toRefs } from 'vue';
  
  // 1) defineProps()를 props 변수에 할당
  const props = defineProps({
    modelValue: {
      type: String,
      default: '',
    },
  });
  
  // 2) toRefs()를 써서 props.modelValue를 반응형 ref로 변환
  const { modelValue } = toRefs(props);
  
  // 3) emit 정의
  const emit = defineEmits(['update:modelValue']);
  
  // 4) 내부에서 사용할 selectedDate(ref)
  const selectedDate = ref('');
  
  // 5) 컴포넌트가 처음 마운트될 때, 부모가 넘겨준 modelValue가 있으면 그 값을 쓰고,
  //    없으면 오늘 날짜를 찍어준 뒤 부모에게도 emit으로 알려준다.
  onMounted(() => {
    if (modelValue.value) {
      selectedDate.value = modelValue.value;
    } else {
      const today = new Date();
      const isoDate = today.toISOString().substring(0, 10);
      selectedDate.value = isoDate;
      emit('update:modelValue', isoDate);
    }
  });
  
  // 6) 부모가 v-model(=modelValue)을 바꿀 때 selectedDate를 동기화
  watch(
    modelValue,
    (newVal) => {
      if (newVal) {
        selectedDate.value = newVal;
      }
    }
  );
  
  // 7) 사용자가 <input type="date" />에서 날짜를 바꾸면
  //    이 함수를 통해 부모에게 update:modelValue 이벤트를 보낸다.
  function onDateChange() {
    emit('update:modelValue', selectedDate.value);
  }
  </script>
  
  <style scoped>
  /* 필요하다면 스타일 추가 */
  </style>
  