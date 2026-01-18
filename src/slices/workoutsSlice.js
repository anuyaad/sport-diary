import { createSlice, createEntityAdapter, nanoid } from "@reduxjs/toolkit";

/**
 * Entity Adapter для управления тренировками
 * Используется для оптимизации работы с коллекцией сущностей в Redux
 */
const workoutsAdapter = createEntityAdapter();

/**
 * Redux slice для управления тренировками
 * Использует Entity Adapter для эффективной работы с коллекцией записей
 * Поддерживает три типа тренировок: pushups, squats, run
 */
const workoutsSlice = createSlice({
  name: "workouts",
  initialState: workoutsAdapter.getInitialState(),
  reducers: {
    /**
     * Добавление новой тренировки
     * Использует prepare для генерации уникального ID
     * @param {object} action.payload - данные тренировки { type, date, amount }
     */
    addWorkout: {
      reducer(state, action) {
        workoutsAdapter.addOne(state, action.payload);
      },
      prepare({ type, date, amount }) {
        return {
          payload: {
            id: nanoid(),
            type,
            date,
            amount,
          },
        };
      },
    },
    /**
     * Обновление существующей тренировки
     * @param {object} action.payload - { id, changes }
     */
    updateWorkout(state, action) {
      const { id, changes } = action.payload;
      workoutsAdapter.updateOne(state, { id, changes });
    },
    /**
     * Удаление тренировки
     * @param {string} action.payload - ID тренировки для удаления
     */
    removeWorkout(state, action) {
      workoutsAdapter.removeOne(state, action.payload);
    },
    /**
     * Установка всех тренировок (используется при загрузке с сервера)
     * @param {Array} action.payload - массив тренировок
     */
    setWorkouts(state, action) {
      workoutsAdapter.setAll(state, action.payload);
    },
  },
});

export const {
  addWorkout,
  updateWorkout,
  removeWorkout,
  setWorkouts,
} = workoutsSlice.actions;

/**
 * Селекторы для работы с тренировками через Entity Adapter
 */
export const workoutsSelectors = workoutsAdapter.getSelectors(
  (state) => state.workouts
);

export default workoutsSlice.reducer;
