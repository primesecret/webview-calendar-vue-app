// src/store/index.js
import { reactive, ref } from 'vue';

/**
 * 예약(reservation) 객체 구조
 * {
 *   id: Number,
 *   title: String,
 *   date: 'YYYY-MM-DD',
 *   time: 'HH:mm',
 *   content: String
 * }
 */
export const reservations = ref([]);

/**
 * 사용자(user) 객체 구조 (Setting 화면에서 CRUD)
 * {
 *   id: Number,
 *   username: String,
 *   email: String,
 *   password: String
 * }
 */
export const users = ref([]);

// 간단한 ID 자동 증가용
let reservationIdCounter = 1;
let userIdCounter = 1;

export function addReservation(res) {
  res.id = reservationIdCounter++;
  reservations.value.push({ ...res });
}

export function updateReservation(updated) {
  const idx = reservations.value.findIndex(r => r.id === updated.id);
  if (idx !== -1) reservations.value.splice(idx, 1, { ...updated });
}

export function deleteReservation(id) {
  const idx = reservations.value.findIndex(r => r.id === id);
  if (idx !== -1) reservations.value.splice(idx, 1);
}

export function addUser(user) {
  user.id = userIdCounter++;
  users.value.push({ ...user });
}

export function updateUser(updated) {
  const idx = users.value.findIndex(u => u.id === updated.id);
  if (idx !== -1) users.value.splice(idx, 1, { ...updated });
}

export function deleteUser(id) {
  const idx = users.value.findIndex(u => u.id === id);
  if (idx !== -1) users.value.splice(idx, 1);
}
