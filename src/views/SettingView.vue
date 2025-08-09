<!-- src/views/SettingView.vue -->
<template>
    <div class="view-wrapper d-flex flex-column">
      <!-- 상단: 페이지 타이틀 (다른 화면과 같은 크기) -->
      <div class="p-3 border-bottom">
        <h4 class="mb-0">사용자 관리 (CRUD)</h4>
      </div>
  
      <!-- 콘텐츠 영역: Main/Daily 등과 동일하게 flex-grow, overflow-auto -->
      <div class="setting-container flex-grow-1 overflow-auto p-3">
        <!-- 사용자 목록 테이블: 테이블 너비를 콘텐츠 영역에 맞춰 고정 -->
        <div class="table-responsive mb-4">
          <table
            class="table table-striped text-center"
            style="table-layout: fixed; width: 100%; min-width: 600px;"
          >
            <thead>
              <tr>
                <th style="width: 60px;">ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Password</th>
                <th style="width: 100px;">액션</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in usersList" :key="user.id">
                <td>{{ user.id }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.email }}</td>
                <td>{{ user.password }}</td>
                <td>
                  <button
                    class="btn btn-sm btn-warning me-1"
                    @click="onEdit(user)"
                  >
                    수정
                  </button>
                  <button
                    class="btn btn-sm btn-danger"
                    @click="onDelete(user.id)"
                  >
                    삭제
                  </button>
                </td>
              </tr>
              <tr v-if="usersList.length === 0">
                <td colspan="5" class="text-center">등록된 사용자가 없습니다.</td>
              </tr>
            </tbody>
          </table>
        </div>
  
        <hr />
  
        <!-- 사용자 생성/수정 폼: 테이블과 같은 콘텐츠 폭에 맞춰 배치 -->
        <div class="form-container">
          <h5 class="mb-3">{{ isEditMode ? '사용자 정보 수정' : '새 사용자 등록' }}</h5>
          <form @submit.prevent="onSubmit">
            <!-- Username -->
            <div class="row mb-3 align-items-center">
              <label class="col-form-label col-sm-2">Username</label>
              <div class="col-sm-10">
                <input
                  type="text"
                  class="form-control"
                  v-model="form.username"
                  required
                />
              </div>
            </div>
  
            <!-- Email -->
            <div class="row mb-3 align-items-center">
              <label class="col-form-label col-sm-2">Email</label>
              <div class="col-sm-10">
                <input
                  type="email"
                  class="form-control"
                  v-model="form.email"
                  required
                />
              </div>
            </div>
  
            <!-- Password -->
            <div class="row mb-3 align-items-center">
              <label class="col-form-label col-sm-2">Password</label>
              <div class="col-sm-10">
                <input
                  type="password"
                  class="form-control"
                  v-model="form.password"
                  required
                />
              </div>
            </div>
  
            <button type="submit" class="btn btn-primary me-2">
              {{ isEditMode ? '수정 저장' : '등록' }}
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              @click="onClear"
              v-if="isEditMode"
            >
              취소
            </button>
          </form>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, computed } from 'vue';
  import { users, addUser, updateUser, deleteUser } from '@/store';
  
  const isEditMode = ref(false);
  const form = reactive({
    id: null,
    username: '',
    email: '',
    password: '',
  });
  
  const usersList = computed(() => users.value);
  
  function onSubmit() {
    if (isEditMode.value) {
      updateUser({ ...form });
    } else {
      addUser({
        username: form.username,
        email: form.email,
        password: form.password,
      });
    }
    onClear();
  }
  
  function onEdit(user) {
    isEditMode.value = true;
    form.id = user.id;
    form.username = user.username;
    form.email = user.email;
    form.password = user.password;
  }
  
  function onDelete(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
      deleteUser(id);
      if (isEditMode.value && form.id === id) {
        onClear();
      }
    }
  }
  
  function onClear() {
    isEditMode.value = false;
    form.id = null;
    form.username = '';
    form.email = '';
    form.password = '';
  }
  </script>
  
  <style scoped>
  .view-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .setting-container {
    flex: 1;
    overflow: auto;
  }
  
  /* 모바일 폭이 좁아질 때 테이블과 폼은 너비 100% */
  @media (max-width: 767.98px) {
    .table-responsive table {
      min-width: 100% !important;
    }
  }
  </style>
  