import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { Provider } from "react-redux";
import { store } from "./slices";
import App from "./components/App";

/**
 * Точка входа в приложение
 * Инициализирует React приложение с Redux Provider
 * Использует React.StrictMode для дополнительных проверок в режиме разработки
 */
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);