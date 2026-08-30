import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import GuardiasButton from "../components/guardiasButton";
import styles from "../components/styles.module.css";

function GuardiasPorProfesor() {
    const navigate = useNavigate();
    const [guardias, setGuardias] = useState([]);
    const [profesorBusqueda, setProfesorBusqueda] = useState("");
    const [profesores, setProfesores] = useState([]);
    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));

    const tramosHorario = {
        '08:15': 'Primera Hora',
        '09:15': 'Segunda Hora',
        '10:15': 'Tercera Hora',
        '11:15': 'Recreo',
        '11:45': 'Cuarta Hora',
        '12:45': 'Quinta Hora',
        '13:45': 'Sexta Hora'
    };



    const formatearFecha = (fecha) => {
        const d = new Date(fecha);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${day}/${month}/${year}`;
    };

    const formatearHora = (hora) => hora?.slice(0, 5);

    const fetchGuardias = async () => {
        try {
            const res = await API.get('/api/guardias');
            setGuardias(res.data.filter(guardia => guardia.dni === profesorBusqueda));
        } catch (error) {
            console.error("Error cargando guardias:", error);
        }
    };

    const fetchProfesores = async () => {
        try {
            const res = await API.get("/api/profesores");
            setProfesores(res.data.filter(profesor => profesor.ocupacion !== 'DIRECTOR'));
        } catch (error) {
            console.error("Error al cargar los profesores");
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
        fetchProfesores();
    }, []);

    useEffect(() => {
        fetchGuardias();
    }, [profesorBusqueda]);

    if (profesorRegistrado?.ocupacion === 'DIRECTOR') {
        return (
            <div className={styles.body}>
                <select
                    className={styles.input}
                    value={profesorBusqueda}
                    onChange={(e) =>
                        setProfesorBusqueda(e.target.value)
                    }
                >
                    <option value="">Seleccione profesor</option>
                    {profesores.map((profesor) => (
                        <option
                            key={profesor.dni}
                            value={profesor.dni}
                        >
                            {profesor.nombre}
                        </option>
                    ))}
                </select>
                <div className={styles.table}>
                    <h1 className={styles.title}>Guardias de Profesor</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Fecha</th>
                                <th className={styles.cell}>Hora</th>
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
                                    <td className={styles.cell}>{tramosHorario[formatearHora(guardia.hora_inicio)]}</td>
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
export default GuardiasPorProfesor;