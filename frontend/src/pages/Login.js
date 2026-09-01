import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    setCargando(true);

    try {
      const res = await API.post("/api/login", {
        correo,
        password
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/menu");

    } catch (error) {
      setCargando(false);

      Swal.fire({
        icon: "error",
        title: "ERROR!!!",
        text: error.response?.data?.message
      });
    }
  };

  return (
    <>
    {cargando && ( 
      <div className={styles.loadingOverlay}> 
      <div className={styles.spinner}></div> 
      <p>Iniciando sesión...</p> 
      </div> )}

    <div className={styles.body}>
      <h1 className={styles.titleLogin}>Gestión Guardias</h1>
      <h2 className={styles.title}>Login</h2>

      <form onSubmit={handleLogin} className={styles.createForm}>
        <div>
          <input
            type="text"
            placeholder="Usuario o Correo"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className={styles.input}
            disabled={cargando}
          />
        </div>

        <div>
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
            disabled={cargando}
          />
        </div>

        <button 
        type="submit" 
        className={styles.button}
        disabled={cargando}
        >
          {cargando ? "Iniciando sesión..." : "Entrar"}
        </button>
      </form>
    </div>
    </>
  );
}

export default Login;