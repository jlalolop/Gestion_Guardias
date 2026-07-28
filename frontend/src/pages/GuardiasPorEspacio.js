import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import GuardiasButton from "../components/guardiasButton";
import styles from "../components/styles.module.css";

function GuardiasPorEspacio() {
    const navigate = useNavigate();
    const [guardias, setGuardias] = useState([]);
    const [espacioBusqueda, setEspacioBusqueda] = useState(0);
    const [espacios, setEspacios] = useState([]);
    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));

    if (!user) {
        navigate("/");
    }

    const formatearFecha = (fecha) => {
        const d = new Date(fecha);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const formatearHora = (hora) => hora?.slice(0, 5);

    const fetchGuardias = async () => {
        try {
            const res = await API.get('/api/guardias');
            setGuardias(res.data.filter(guardia => guardia.id_espacio === espacioBusqueda));
        } catch (error) {
            console.error("Error cargando guardias:", error);
        }
    };

    const fetchEspacios = async () => {
        try {
            const res = await API.get("/api/espacios");
            setEspacios(res.data);
        } catch (error) {
            console.error("Error al cargar los Espacios");
        }
    };

    useEffect(() => {
        fetchEspacios();
    }, []);

    useEffect(() => {
        fetchGuardias();
        console.log(espacioBusqueda);
        console.log(guardias);
    }, [espacioBusqueda]);

    if (profesorRegistrado?.ocupacion === 'DIRECTOR') {
        return (
            <div className={styles.body}>
                <select
                    className={styles.input}
                    value={espacioBusqueda}
                    onChange={(e) =>
                        setEspacioBusqueda(Number(e.target.value))
                    }
                >
                    <option value="0">Seleccione espacio</option>
                    {espacios.map((espacio) => (
                        <option
                            key={espacio.id_espacio}
                            value={espacio.id_espacio}
                        >
                            {espacio.nombre}
                        </option>
                    ))}
                </select>
                <div className={styles.table}>
                    <h1 className={styles.title}>Guardias en Espacio</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Fecha</th>
                                <th className={styles.cell}>Hora Inicio</th>
                                <th className={styles.cell}>Hora Fin</th>
                                <th className={styles.cell}>Profesor</th>
                                <th className={styles.cell}>Aula</th>
                                <th className={styles.cell}>Espacio</th>
                            </tr>
                        </thead>

                        <tbody>
                            {guardias.map((guardia, index) => (
                                <tr
                                    key={guardia.id_guardia}
                                    className={`${index % 2 === 0 ? styles.rowEven : ""} ${styles.rowHover}`}
                                >
                                    <td className={styles.cell}>{formatearFecha(guardia.fecha)}</td>
                                    <td className={styles.cell}>{formatearHora(guardia.hora_inicio)}</td>
                                    <td className={styles.cell}>{formatearHora(guardia.hora_fin)}</td>
                                    <td className={styles.cell}>{guardia.profesor}</td>
                                    <td className={styles.cell}>{guardia.aula ? guardia.aula : "-"}</td>
                                    <td className={styles.cell}>{guardia.espacio ? guardia.espacio : "-"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className={styles.buttons}>
                    <button className={styles.button} onClick={() => navigate('/menuGuardiasDirector')}>Volver al Menu Guardias</button>
                    <LogoutButton/>
                </div>
            </div>
        );
    }
}
export default GuardiasPorEspacio;