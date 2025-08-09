<!-- src/App.vue -->
<template>
  <!-- ① 모바일용 네비 (md 미만에서만 보임) -->
  <nav class="navbar navbar-light bg-light d-md-none">
    <div class="container-fluid">
      <button
        class="btn btn-outline-primary"
        type="button"
        data-bs-toggle="offcanvas"
        data-bs-target="#offcanvasSidebar"
        aria-controls="offcanvasSidebar"
      >
        ☰ 메뉴
      </button>
      <span class="navbar-brand mb-0 h1">예약 시스템</span>
    </div>
  </nav>

  <div class="app-container d-flex">
    <!-- ② Sidebar: PC에서는 고정, 모바일에서는 offcanvas가 대신 -->
    <Sidebar class="sidebar flex-shrink-0" />

    <!-- ③ 메인 콘텐츠 -->
    <div class="content d-flex flex-column">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import Sidebar from '@/components/Sidebar.vue';
</script>

<style>
.app-container {
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 200px;
  background-color: #f8f9fa;
  flex-shrink: 0;
  height: 100vh;
  overflow-y: auto;
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
