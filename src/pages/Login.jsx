import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../slices/authSlice";
import { history } from "../components/App";
import api from "../api";
import "../styles/auth.css";

/**
 * Компонент страницы входа
 * Позволяет пользователю войти в систему с логином и паролем
 */
export default function Login() {
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  /**
   * Обработчик отправки формы входа
   * Валидирует данные и отправляет запрос на сервер
   * @param {Event} e - событие формы
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Валидация формы
    if (!loginName.trim() || !password.trim()) {
      setError("Заполните логин и пароль");
      return;
    }

    setLoading(true);
    try {
      // Отправка данных в API
      const response = await api.login(loginName, password);
      
      // Сохранение токена и данных пользователя в Redux
      dispatch(login({ 
        token: response.token || "mock-token", 
        login: loginName 
      }));
      
      // Использование history объекта для навигации и navigate для синхронизации с Router
      history.push("/");
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Ошибка входа. Проверьте логин и пароль.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <h2>Вход</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Логин"
          type="text"
          value={loginName}
          onChange={(e) => setLoginName(e.target.value)}
          disabled={loading}
        />
        <input
          placeholder="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
        {error && <p className="error">{error}</p>}
        <div className="auth-actions">
          <button type="submit" disabled={loading}>
            {loading ? "Загрузка..." : "Войти"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => navigate("/register")}
            disabled={loading}
          >
            Регистрация
          </button>
        </div>
      </form>
    </div>
  );
}
