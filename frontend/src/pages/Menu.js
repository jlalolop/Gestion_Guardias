import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import AulasButton from "../components/aulasButton";
import EspaciosButton from "../components/espaciosButton";
import GuardiasButton from "../components/guardiasButton";
import ProfesoresButton from "../components/profesoresButton";
import styles from "../components/styles.module.css";

function Menu() {
  const [profesor, setProfesor] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchProfesor = async () => {
    try {
      const res = await API.get(`/api/profesor/${user.id}`);
      setProfesor(res.data);
    } catch (error) {
      console.error("Error API:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if(!user){
      navigate('/');
    }

    fetchProfesor();
  }, []);

  if (loading) {
    return (
      <div className={styles.body}>
        <div className={styles.table}>
          <h2 className={styles.subtitle}>Cargando...</h2>
        </div>
      </div>
    );
  }

  localStorage.setItem("profesor", JSON.stringify(profesor));

  if (user?.rol === "ADMIN") {
    return (
      <div className={styles.body}>
        <div className={styles.table}>
          <h1 className={styles.title}>Menú Admin</h1>

          <p className={styles.subtitle}>
            Bienvenido: {profesor?.nombre || "Admin"}
          </p>

          <div className={styles.buttons}>
            <AulasButton texto="Menu Aulas" />
            <EspaciosButton texto="Menu Espacios" />
            <GuardiasButton texto="Menu Guardias" />
            <ProfesoresButton texto="Menu Profesores" />
          </div>
        </div>

        <div className={styles.buttons}>
          <LogoutButton />
        </div>
      </div>
    );
  }

  else if (profesor?.ocupacion === "PROFESOR") {
    return (
      <div className={styles.body}>
        <div className={styles.table}>
          <h1 className={styles.title}>Menú Profesor</h1>

          <p className={styles.subtitle}>
            Bienvenido: {profesor?.nombre}
          </p>
          <div className={styles.buttons}>
            <GuardiasButton texto='Guardias' />
            <button className={styles.button} onClick={() => {
              localStorage.setItem('dni', JSON.stringify(profesor?.dni));
              navigate('/modificarProfesor');
            }}>Modificar Perfil</button>

          </div>
        </div>


        <div className={styles.buttons}>
          <LogoutButton />
        </div>
      </div>
    );
  }

  else if (profesor?.ocupacion === "DIRECTOR") {
    return (
      <div className={styles.body}>
        <div className={styles.table}>
          <h1 className={styles.title}>Menú Director</h1>

          <p className={styles.subtitle}>
            Bienvenido: {profesor?.nombre}
          </p>

          <div className={styles.buttons}>
            <AulasButton texto="Lista Aulas" />
            <EspaciosButton texto="Lista Espacios" />
            <ProfesoresButton texto="Lista Profesores" />
            <button className={styles.button} onClick={() => navigate('/menuGuardiasDirector')}>Menu Guardias</button>
            <button className={styles.button} onClick={() => {
              localStorage.setItem('dni', JSON.stringify(profesor?.dni));
              navigate('/modificarProfesor');
            }}>Modificar Perfil</button>
          </div>
        </div>

        <div className={styles.buttons}>
          <LogoutButton />
        </div>
      </div>
    );
  }
}

export default Menu;