import { useNavigate } from "react-router-dom";
import LogoutButton from "../components/Logout";
import GuardiasButton from "../components/guardiasButton";
import MenuButton from "../components/menuButton";
import styles from "../components/styles.module.css";

function MenuGuardiaDirector(){
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));

    if (!user) {
        navigate("/");
    }
    

    if (profesorRegistrado?.ocupacion === "DIRECTOR") {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Menú Guardias</h1>

                    

                    <div className={styles.buttons}>
                        <GuardiasButton texto="Calendario" />
                        <button className={styles.button} onClick={() => navigate('/guardiasProfesor')}>Guardias por Profesor</button>
                        <button className={styles.button} onClick={() => navigate('/guardiasAula')}>Guardias por Aula</button>
                        <button className={styles.button} onClick={() => navigate('/guardiasEspacio')}>Guardias por Espacio</button>
                        <button className={styles.button} onClick={() => navigate('/guardiasIncidencias')}>Guardias con Incidencias</button>
                        
                        
                    </div>
                </div>

                <div className={styles.buttons}>
                    <LogoutButton />
                    <MenuButton texto='Volver al Menú'/>
                </div>
            </div>
        );
    } else{
        navigate('/menu');
    }
}

export default MenuGuardiaDirector;