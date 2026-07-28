import { useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

function LogoutButton() {
  const navigate = useNavigate();

  const logout = () => {
    
    localStorage.clear();
    navigate("/");
  };

  return (
    <button onClick={logout} className={styles.button}>
      Cerrar Sesión
    </button>
  );
}

export default LogoutButton;