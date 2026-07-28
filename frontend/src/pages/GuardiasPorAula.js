import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import GuardiasButton from "../components/guardiasButton";
import styles from "../components/styles.module.css";

function GuardiasPorAula() {
    const navigate = useNavigate();
    const [guardias, setGuardias] = useState([]);
    const [aulaBusqueda, setAulaBusqueda] = useState(0);
    const [aulas, setAulas] = useState([]);
    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));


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
            setGuardias(res.data.filter(guardia => guardia.id_aula === aulaBusqueda));
        } catch (error) {
            console.error("Error cargando guardias:", error);
        }
    };

    const fetchAulas = async () => {
        try {
            const res = await API.get("/api/aulas");
            setAulas(res.data);
        } catch (error) {
            console.error("Error al cargar las Aulas");
        }
    };

    useEffect(() => {

        if (!user) {
            navigate("/");
        }
        fetchAulas();
    }, []);

    useEffect(() => {
        fetchGuardias();
        console.log(aulaBusqueda);
        console.log(guardias);
    }, [aulaBusqueda]);

    if (profesorRegistrado?.ocupacion === 'DIRECTOR') {
        return (
            <div className={styles.body}>
                <select
                    className={styles.input}
                    value={aulaBusqueda}
                    onChange={(e) =>
                        setAulaBusqueda(Number(e.target.value))
                    }
                >
                    <option value="0">Seleccione aula</option>
                    {aulas.map((aula) => (
                        <option
                            key={aula.id_aula}
                            value={aula.id_aula}
                        >
                            {aula.curso}
                        </option>
                    ))}
                </select>
                <div className={styles.table}>
                    <h1 className={styles.title}>Guardias en Aula</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Fecha</th>
                                <th className={styles.cell}>Hora Inicio</th>
                                <th className={styles.cell}>Hora Fin</th>
                                <th className={styles.cell}>Aula</th>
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
                    <LogoutButton />
                </div>
            </div>
        );
    }
}
export default GuardiasPorAula;