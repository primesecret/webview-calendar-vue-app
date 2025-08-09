// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router';
import MainView from '@/views/MainView.vue';
import WeeklyView from '@/views/WeeklyView.vue';
import DailyView from '@/views/DailyView.vue';
import SettingView from '@/views/SettingView.vue';

const routes = [
  { path: '/', name: 'Main', component: MainView },
  { path: '/weekly', name: 'Weekly', component: WeeklyView },
  { path: '/daily', name: 'Daily', component: DailyView },
  { path: '/setting', name: 'Setting', component: SettingView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
