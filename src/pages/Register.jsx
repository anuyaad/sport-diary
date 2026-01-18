import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { history } from "../components/App";
import api from "../api";
import "../styles/auth.css";

/**
 * Компонент страницы регистрации
 * Позволяет создать новый аккаунт с логином и паролем
 */
export default function Register() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  /**
   * Обработчик отправки формы регистрации
   * Валидирует данные и отправляет запрос на сервер
   * @param {Event} e - событие формы
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Валидация формы
    if (!login.trim() || !password.trim() || !repeat.trim()) {
      setError("Заполните все поля");
      return;
    }

    if (password.length < 3) {
      setError("Пароль должен быть не менее 3 символов");
      return;
    }

    if (password !== repeat) {
      setError("Пароли не совпадают");
      return;
    }

    setLoading(true);
    try {
      // Отправка данных в API
      await api.register(login, password);
      
      // Использование history объекта для навигации и navigate для синхронизации с Router
      history.push("/login");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message || "Ошибка регистрации. Попробуйте другой логин.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <h2>Регистрация</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Логин (любое имя)"
          type="text"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          disabled={loading}
        />
        <input
          placeholder="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
        <input
          placeholder="Повторите пароль"
          type="password"
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
          disabled={loading}
        />
        {error && <p className="error">{error}</p>}
        <div className="auth-actions">
          <button type="submit" disabled={loading}>
            {loading ? "Загрузка..." : "Зарегистрироваться"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => navigate("/login")}
            disabled={loading}
          >
            Войти
          </button>
        </div>
      </form>
      <div className="auth-center-link">
        <Link to="/login">Вход</Link>
      </div>
    </div>
  );
}
