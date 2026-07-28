import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import styles from "../components/styles.module.css";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/api/login", {
        correo,
        password
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/menu");

    } catch (error) {
      alert("ERROR!!! " + error.response?.data?.message);
    }
  };

  return (
    <div className={styles.body}>
      <h2 className={styles.title}>Login</h2>

      <form onSubmit={handleLogin} className={styles.createForm}>
        <div>
          <input
            type="email"
            placeholder="Correo"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className={styles.input}
          />
        </div>

        <div>
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
          />
        </div>

        <button type="submit" className={styles.button}>Entrar</button>
      </form>
    </div>
  );
}

export default Login;