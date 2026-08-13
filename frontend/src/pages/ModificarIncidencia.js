import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

function ModificarIncidencia() {
    const navigate = useNavigate();

    const [incidenciaForm, setIncidenciaForm] = useState("");
    const [mostrarFormIncidencia, setMostrarFormIncidencia] = useState(false);
    const [incidencia, setIncidencia] = useState({});

    const idIncidencia = JSON.parse(localStorage.getItem("idIncidencia"));
    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));



    const fetchIncidencia = async () => {
        try {
            const res = await API.get(`/api/incidencia/${idIncidencia}`);
            setIncidencia(res.data);
        } catch (error) {
            console.error("Error cargando incidencia", error);
        }
    };

    const updateIncidencia = async (e) => {
        e.preventDefault();

        try {
            const res = await API.put(`/api/incidencias/${idIncidencia}`, {
                incidencia: incidenciaForm,
            });

            Swal.fire({
                icon: "success",
                title: "Incidencia actualizada",
                text: "La incidencia se ha actualizado correctamente"
            });
            fetchIncidencia();
            setMostrarFormIncidencia(false);
            setIncidenciaForm("");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    const formatearFecha = (fecha) => {
        const d = new Date(fecha);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const formatearHora = (hora) => hora?.slice(0, 5);

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
        if (!idIncidencia) {
            navigate('/menu');
        }
        fetchIncidencia();
    }, []);
    if (profesorRegistrado?.ocupacion === 'PROFESOR') {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Modificar Incidencia</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Fecha</th>
                                <th className={styles.cell}>Hora</th>
                                <th className={styles.cell}>Incidencia</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>
                                    {formatearFecha(incidencia?.fecha)}
                                </td>

                                <td className={styles.cell}>
                                    {formatearHora(incidencia?.hora)}
                                </td>

                                <td className={styles.cell}>
                                    {incidencia?.incidencia}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <ToggleForm
                        visible={mostrarFormIncidencia}
                        setVisible={setMostrarFormIncidencia}
                        textoAbrir="Modificar Incidencia"
                        textoCerrar="Cerrar Formulario"
                    />
                </div>

                {mostrarFormIncidencia && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>
                            Editar Incidencia
                        </h2>

                        <form onSubmit={updateIncidencia}>
                            <textarea
                                className={styles.input}
                                placeholder="Escribe la incidencia..."
                                value={incidenciaForm}
                                onChange={(e) =>
                                    setIncidenciaForm(e.target.value)
                                }
                                rows={4}
                                required
                            />

                            <button
                                className={styles.button}
                                type="submit"
                            >
                                Guardar Cambios
                            </button>
                        </form>
                    </div>
                )}

                <div className={styles.buttons}>
                    <button
                        className={styles.button}
                        onClick={() => navigate("/modificarGuardia")}
                    >
                        Volver a la Guardia
                    </button>

                    <LogoutButton />
                </div>
            </div>
        );
    } else {
        navigate('/menu');
    }

}

export default ModificarIncidencia;
