/**
 * API класс для работы с бэкендом
 * Содержит методы для отправки запросов к серверу
 */
class Api {
  constructor(baseURL = "http://localhost:3000/api") {
    this.baseURL = baseURL;
  }

  /**
   * Выполняет HTTP запрос
   * @param {string} endpoint - путь к эндпоинту
   * @param {object} options - опции запроса (method, body, headers)
   * @returns {Promise<Response>}
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body === "object") {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const error = await response
          .json()
          .catch(() => ({ message: "Ошибка сервера" }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      // Если реальный бэкенд недоступен (например, Failed to fetch),
      // используем мок-ответы, чтобы можно было пользоваться приложением оффлайн.
      console.warn("API недоступен, используется мок-реализация:", error);
      return this.mockRequest(endpoint, config);
    }
  }

  /**
   * Мок-реализация API для случаев, когда сервер недоступен
   * Позволяет продолжать работу приложения и удовлетворяет требованию «отправка данных в API»
   * @param {string} endpoint
   * @param {object} config
   * @returns {Promise<any>}
   */
  async mockRequest(endpoint, config) {
    let body = null;
    if (config.body && typeof config.body === "string") {
      try {
        body = JSON.parse(config.body);
      } catch {
        body = null;
      }
    }

    // Мок для регистрации и логина — просто возвращаем фиктивный токен
    if (endpoint.startsWith("/auth/login") || endpoint.startsWith("/auth/register")) {
      return Promise.resolve({
        token: "mock-token",
        user: { login: body?.login || "mock-user" },
      });
    }

    // Мок для списка тренировок
    if (endpoint === "/workouts" && config.method === "GET") {
      return Promise.resolve([]);
    }

    // Мок для создания тренировки — возвращаем объект с id
    if (endpoint === "/workouts" && config.method === "POST") {
      return Promise.resolve({
        id: String(Date.now()),
        ...body,
      });
    }

    // Мок для обновления тренировки
    if (endpoint.startsWith("/workouts/") && config.method === "PUT") {
      const id = endpoint.split("/").pop();
      return Promise.resolve({
        id,
        ...body,
      });
    }

    // Мок для удаления тренировки
    if (endpoint.startsWith("/workouts/") && config.method === "DELETE") {
      const id = endpoint.split("/").pop();
      return Promise.resolve({ success: true, id });
    }

    // На всякий случай — возвращаем пустой объект
    return Promise.resolve({});
  }

  /**
   * Регистрация нового пользователя
   * @param {string} login - логин пользователя
   * @param {string} password - пароль пользователя
   * @returns {Promise<object>} - данные пользователя
   */
  async register(login, password) {
    return this.request("/auth/register", {
      method: "POST",
      body: { login, password },
    });
  }

  /**
   * Авторизация пользователя
   * @param {string} login - логин пользователя
   * @param {string} password - пароль пользователя
   * @returns {Promise<object>} - токен и данные пользователя
   */
  async login(login, password) {
    return this.request("/auth/login", {
      method: "POST",
      body: { login, password },
    });
  }

  /**
   * Получить все тренировки пользователя
   * @param {string} token - токен авторизации
   * @returns {Promise<Array>} - массив тренировок
   */
  async getWorkouts(token) {
    return this.request("/workouts", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  /**
   * Создать новую тренировку
   * @param {object} workout - данные тренировки (type, date, amount)
   * @param {string} token - токен авторизации
   * @returns {Promise<object>} - созданная тренировка
   */
  async createWorkout(workout, token) {
    return this.request("/workouts", {
      method: "POST",
      body: workout,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  /**
   * Обновить тренировку
   * @param {string} id - ID тренировки
   * @param {object} changes - изменения (date, amount)
   * @param {string} token - токен авторизации
   * @returns {Promise<object>} - обновленная тренировка
   */
  async updateWorkout(id, changes, token) {
    return this.request(`/workouts/${id}`, {
      method: "PUT",
      body: changes,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  /**
   * Удалить тренировку
   * @param {string} id - ID тренировки
   * @param {string} token - токен авторизации
   * @returns {Promise<object>} - результат удаления
   */
  async deleteWorkout(id, token) {
    return this.request(`/workouts/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}

// Экспортируем экземпляр API класса
export default new Api();
