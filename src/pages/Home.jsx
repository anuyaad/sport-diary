import "../styles/home.css";
import { Link } from "react-router-dom";

/**
 * Компонент главной страницы приложения
 * Отображает меню с выбором типа тренировки
 */
export default function Home() {
  return (
    <div className="home">
      <h2>Выберите тренировку</h2>
      <div className="menu">
        <Link to="/pushups">Отжимания</Link>
        <Link to="/squats">Приседания</Link>
        <Link to="/run">Бег</Link>
      </div>
    </div>
  );
}
