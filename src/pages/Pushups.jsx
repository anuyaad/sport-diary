import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  addWorkout,
  updateWorkout,
  removeWorkout,
  setWorkouts,
  workoutsSelectors,
} from "../slices/workoutsSlice";
import { useSelector as useAuthSelector } from "react-redux";
import api from "../api";
import "../styles/workout.css";

/**
 * Компонент страницы отжиманий
 * Позволяет добавлять, редактировать и удалять записи об отжиманиях
 */
export default function Pushups() {
  const dispatch = useDispatch();
  const allWorkouts = useSelector(workoutsSelectors.selectAll);
  const items = allWorkouts.filter((w) => w.type === "pushups");
  const token = useSelector((state) => state.auth.token);

  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);

  /**
   * Загружает тренировки с сервера при монтировании компонента
   * Загружает только один раз при наличии токена, не перезаписывает существующие данные
   */
  useEffect(() => {
    if (!token) {
      setLoadingList(false);
      return;
    }
    
    // Загружаем с сервера только если данных нет в Redux
    // Данные из localStorage уже загружены при инициализации store
    if (allWorkouts.length === 0) {
      setLoadingList(true);
      const loadWorkouts = async () => {
        try {
          const workouts = await api.getWorkouts(token);
          // Загружаем только если получили данные с сервера
          if (workouts && Array.isArray(workouts) && workouts.length > 0) {
            dispatch(setWorkouts(workouts));
          }
        } catch (err) {
          // Если API недоступен, используем локальное хранилище из Redux
          console.warn("API недоступен, используются локальные данные");
        } finally {
          setLoadingList(false);
        }
      };
      loadWorkouts();
    } else {
      setLoadingList(false);
    }
  }, [token]); // Загружаем только при изменении токена

  /**
   * Обработчик отправки формы
   * Валидирует данные и отправляет запрос на сервер
   * @param {Event} e - событие формы
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Валидация формы
    if (!date || !amount) {
      setError("Укажите дату и количество");
      return;
    }
    const parsed = Number(amount);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setError("Количество должно быть положительным числом");
      return;
    }

    setLoading(true);
    try {
      const workoutData = { type: "pushups", date, amount: parsed };
      
      if (editingId) {
        // Обновление существующей тренировки через API
        try {
          if (token) {
            await api.updateWorkout(editingId, { date, amount: parsed }, token);
          }
        } catch (apiErr) {
          // Игнорируем ошибки API, сохраняем локально
          console.warn("Ошибка обновления через API, сохраняем локально:", apiErr);
        }
        dispatch(updateWorkout({ id: editingId, changes: { date, amount: parsed } }));
      } else {
        // Создание новой тренировки через API
        let newWorkout = null;
        try {
          if (token) {
            newWorkout = await api.createWorkout(workoutData, token);
          }
        } catch (apiErr) {
          // Игнорируем ошибки API, сохраняем локально
          console.warn("Ошибка создания через API, сохраняем локально:", apiErr);
        }
        
        // Сохраняем в Redux - используем ответ API если есть, иначе создаем локально
        if (newWorkout && newWorkout.id) {
          dispatch(addWorkout(newWorkout));
        } else {
          dispatch(addWorkout(workoutData));
        }
      }

      setDate("");
      setAmount("");
      setEditingId(null);
      setError("");
    } catch (err) {
      setError(err.message || "Ошибка сохранения. Попробуйте еще раз.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Обработчик редактирования записи
   * @param {object} item - объект тренировки
   */
  const handleEdit = (item) => {
    setEditingId(item.id);
    setDate(item.date);
    setAmount(String(item.amount));
  };

  /**
   * Обработчик удаления записи
   * @param {string} id - ID тренировки
   */
  const handleDelete = async (id) => {
    setLoading(true);
    try {
      // Удаление через API
      if (token) {
        await api.deleteWorkout(id, token);
      }
      dispatch(removeWorkout(id));
      if (editingId === id) {
        setEditingId(null);
        setDate("");
        setAmount("");
      }
    } catch (err) {
      setError(err.message || "Ошибка удаления. Попробуйте еще раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="workout">
      <h2>Отжимания</h2>

      <form className="form" onSubmit={handleSubmit}>
        <input 
          type="date" 
          value={date} 
          onChange={(e) => setDate(e.target.value)}
          disabled={loading}
        />
        <input
          placeholder="Количество"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Загрузка..." : editingId ? "Сохранить" : "Добавить"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {loadingList ? (
        <p>Загрузка записей...</p>
      ) : (
        <ul>
          {items.length === 0 ? (
            <li>Нет записей</li>
          ) : (
            items.map((item) => (
              <li key={item.id}>
                {item.date} — {item.amount}
                <button 
                  type="button" 
                  onClick={() => handleEdit(item)}
                  disabled={loading}
                >
                  Редактировать
                </button>
                <button 
                  type="button" 
                  onClick={() => handleDelete(item.id)}
                  disabled={loading}
                >
                  Удалить
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
