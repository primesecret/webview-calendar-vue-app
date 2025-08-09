<template>
    <!-- PC용 고정 사이드바 (md 이상에서 보임) -->
    <div class="d-none d-md-flex flex-column sidebar-inner">
      <h5 class="text-center my-3">메뉴</h5>
      <ul class="nav nav-pills flex-column mb-auto">
        <li class="nav-item">
          <router-link to="/" class="nav-link" exact active-class="active">
            Main
          </router-link>
        </li>
        <li class="nav-item">
          <router-link to="/weekly" class="nav-link" exact active-class="active">
            Weekly
          </router-link>
        </li>
        <li class="nav-item">
          <router-link to="/daily" class="nav-link" exact active-class="active">
            Daily
          </router-link>
        </li>
        <li class="nav-item">
          <router-link to="/setting" class="nav-link" exact active-class="active">
            Setting
          </router-link>
        </li>
      </ul>
    </div>
  
    <!-- 모바일용 Offcanvas 사이드바 (md 미만에서 보임) -->
    <div
      class="offcanvas offcanvas-start"
      tabindex="-1"
      id="offcanvasSidebar"
      aria-labelledby="offcanvasSidebarLabel"
      data-bs-backdrop="false"  
      data-bs-scroll="true"     
    >
      <div class="offcanvas-header">
        <h5 class="offcanvas-title" id="offcanvasSidebarLabel">메뉴</h5>
        <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas"></button>
      </div>
      <div class="offcanvas-body">
        <ul class="nav nav-pills flex-column mb-auto">
          <li class="nav-item">
            <router-link
              to="/"
              class="nav-link"
              exact
              active-class="active"
              @click="closeOffcanvas"
            >
              Main
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/weekly"
              class="nav-link"
              exact
              active-class="active"
              @click="closeOffcanvas"
            >
              Weekly
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/daily"
              class="nav-link"
              exact
              active-class="active"
              @click="closeOffcanvas"
            >
              Daily
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/setting"
              class="nav-link"
              exact
              active-class="active"
              @click="closeOffcanvas"
            >
              Setting
            </router-link>
          </li>
        </ul>
      </div>
    </div>
  </template>
  
  <script setup>
  import { onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import { Offcanvas } from 'bootstrap';
  
  const route = useRoute();
  
  // 링크에 active-class="active"와 exact를 사용했으므로
  // 별도의 isActive 함수는 필요 없습니다.
  
  function closeOffcanvas() {
    const offcanvasEl = document.getElementById('offcanvasSidebar');
    const bsOffcanvas = Offcanvas.getInstance(offcanvasEl);
    if (bsOffcanvas) bsOffcanvas.hide();
    
    // (옵션) 추가로 혹시 남아 있는 스타일을 강제로 초기화
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }
  
  onMounted(() => {
    const offcanvasEl = document.getElementById('offcanvasSidebar');
    // **옵션 객체 없이** 데이터 속성(data-bs-backdrop, data-bs-scroll)만으로 초기화
    Offcanvas.getOrCreateInstance(offcanvasEl);
    
    // 만약 offcanvas가 닫힌 뒤에도 남아 있는 body 스타일이 있다면 제거
    offcanvasEl.addEventListener('hidden.bs.offcanvas', () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    });
  });
  </script>
  
  <style scoped>
  .sidebar-inner {
    padding-top: 1rem;
  }
  
  .nav-link {
    margin: 0.25rem 0;
    color: #333;
  }
  
  .nav-link.active {
    background-color: transparent;
    color: #0d6efd;
    font-weight: 600;
  }

  /* 모바일 화면(max-width: 767.98px)에서만 Offcanvas 너비를 200px로 고정 */
    @media (max-width: 767.98px) {
        .offcanvas-start {
            width: 200px !important;
        }
    }
  </style>
  