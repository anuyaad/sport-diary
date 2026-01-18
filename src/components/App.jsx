import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { createBrowserHistory } from "history";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Pushups from "../pages/Pushups";
import Squats from "../pages/Squats";
import Run from "../pages/Run";
import { logout } from "../slices/authSlice";
import "../App.css";

/**
 * Создаем объект history для использования в приложении
 * Это позволяет использовать history объект напрямую, как требуется в задании
 */
export const history = createBrowserHistory();

/**
 * Компонент защищенного маршрута
 * Проверяет авторизацию пользователя перед отображением содержимого
 * @param {object} props - свойства компонента
 * @param {React.ReactNode} props.children - дочерние элементы для отображения
 */
function PrivateRoute({ children }) {
  const isAuth = useSelector((state) => state.auth.isAuth);
  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

/**
 * Главный компонент приложения
 * Содержит роутинг и навигацию между страницами
 * Использует React Router для маршрутизации и Redux для управления состоянием
 */
export default function App() {
  const isAuth = useSelector((state) => state.auth.isAuth);
  const dispatch = useDispatch();

  /**
   * Обработчик выхода из системы
   * Очищает состояние авторизации и перенаправляет на страницу входа
   */
  const handleLogout = () => {
    dispatch(logout());
    // Использование history объекта для навигации
    history.push("/login");
  };

  return (
    <BrowserRouter>
      <div className="app">
        <header>
          <h1>Спортивный дневник</h1>
          {isAuth && (
            <nav>
              <Link to="/">Главная</Link>
              <button type="button" onClick={handleLogout}>
                Выйти
              </button>
            </nav>
          )}
        </header>

        <main>
          <Routes>
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/pushups"
              element={
                <PrivateRoute>
                  <Pushups />
                </PrivateRoute>
              }
            />
            <Route
              path="/squats"
              element={
                <PrivateRoute>
                  <Squats />
                </PrivateRoute>
              }
            />
            <Route
              path="/run"
              element={
                <PrivateRoute>
                  <Run />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
