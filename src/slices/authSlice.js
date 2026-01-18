import { createSlice } from "@reduxjs/toolkit";

/**
 * Redux slice для управления состоянием авторизации
 * Хранит информацию о том, авторизован ли пользователь и его токен
 */
const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAuth: false,
    token: null,
    login: null,
  },
  reducers: {
    /**
     * Устанавливает состояние авторизации после успешного входа
     * @param {object} state - текущее состояние
     * @param {object} action - action с payload { token, login }
     */
    login(state, action) {
      state.isAuth = true;
      state.token = action.payload?.token || null;
      state.login = action.payload?.login || null;
    },
    /**
     * Сбрасывает состояние авторизации при выходе
     * @param {object} state - текущее состояние
     */
    logout(state) {
      state.isAuth = false;
      state.token = null;
      state.login = null;
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
