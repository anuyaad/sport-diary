import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import workoutsReducer from "./workoutsSlice";

/**
 * Ключ для сохранения состояния в localStorage
 */
const STORAGE_KEY = "sport-diary-state";

/**
 * Загружает сохраненное состояние из localStorage
 * @returns {object|undefined} - сохраненное состояние или undefined
 */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const state = JSON.parse(raw);
    
    // Проверяем и восстанавливаем правильный формат для Entity Adapter
    if (state && state.workouts) {
      // Если workouts не в формате Entity Adapter, преобразуем
      if (!state.workouts.entities || !state.workouts.ids) {
        // Если это массив, преобразуем в формат Entity Adapter
        if (Array.isArray(state.workouts)) {
          const entities = {};
          const ids = [];
          state.workouts.forEach((workout) => {
            if (workout && workout.id) {
              entities[workout.id] = workout;
              ids.push(workout.id);
            }
          });
          state.workouts = { entities, ids };
        } else {
          // Если формат неправильный, возвращаем пустое состояние
          state.workouts = { entities: {}, ids: [] };
        }
      }
    }
    
    return state;
  } catch (err) {
    console.error("Ошибка загрузки из localStorage:", err);
    return undefined;
  }
}

/**
 * Сохраняет состояние в localStorage
 * @param {object} state - текущее состояние Redux store
 */
function saveState(state) {
  try {
    const toSave = {
      auth: state.auth,
      workouts: state.workouts,
    };
    // Проверяем, что данные workouts в правильном формате Entity Adapter
    if (state.workouts && typeof state.workouts === 'object') {
      // Entity Adapter хранит данные в формате { entities: {}, ids: [] }
      // Убеждаемся, что структура правильная
      if (!state.workouts.entities || !state.workouts.ids) {
        console.warn("Неправильный формат workouts в state");
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (err) {
    // Игнорируем ошибки сохранения, но логируем для отладки
    console.error("Ошибка сохранения в localStorage:", err);
  }
}

/**
 * Загружаем сохраненное состояние при инициализации
 */
const preloadedState = loadState();

/**
 * Redux store приложения
 * Объединяет reducers для авторизации и тренировок
 * Автоматически сохраняет состояние в localStorage при изменениях
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    workouts: workoutsReducer,
  },
  preloadedState,
});

/**
 * Debounce функция для оптимизации сохранения
 */
let saveTimeout = null;

/**
 * Подписка на изменения store для автоматического сохранения в localStorage
 * Использует debounce для оптимизации частоты сохранения
 */
store.subscribe(() => {
  // Очищаем предыдущий таймер
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }
  
  // Сохраняем через 100ms после последнего изменения
  saveTimeout = setTimeout(() => {
    saveState(store.getState());
  }, 100);
});
