import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import AulasButton from "../components/aulasButton";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

function ModificarAula() {
    const [mostrarForm, setMostrarForm] = useState(false);
    const [curso, setCurso] = useState("");
    const [aula, setAula] = useState({});

    const idAula = JSON.parse(localStorage.getItem("idAula"));
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));



    const fetchAula = async () => {
        try {
            const res = await API.get(`/api/aulas/${idAula}`);
            setAula(res.data);
        } catch (error) {
            console.error("Error cargando aula:", error);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        } else if (user.rol !== "ADMIN") {
            navigate("/menu");
        } else {
            fetchAula();
        }
    }, []);

    const updateAula = async (e) => {
        e.preventDefault();

        try {
            const resUpdate = await API.put(`/api/aulas/${idAula}`, {
                curso: curso,
            });

            Swal.fire({
                icon: "success",
                title: "Aula actualizada",
                text: "El aula se ha actualizado correctamente"
            });
            fetchAula();
            setMostrarForm(false);
            setCurso("");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };
    return (
        <div className={styles.body}>
            <div className={styles.table}>
                <h1 className={styles.title}>Modificar Aula</h1>

                <table className={styles.tableElement}>
                    <thead className={styles.thead}>
                        <tr>
                            <th className={styles.cell}>Id</th>
                            <th className={styles.cell}>Curso</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr className={styles.rowHover}>
                            <td className={styles.cell}>{aula.id_aula}</td>
                            <td className={styles.cell}>{aula.curso}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <ToggleForm
                visible={mostrarForm}
                setVisible={setMostrarForm}
                textoAbrir="Modificar Aula"
                textoCerrar="Cerrar Formulario"
            />

            {mostrarForm && (
                <div className={styles.createForm}>
                    <h2 className={styles.subtitle}>Modificar Aula</h2>

                    <form onSubmit={updateAula}>
                        <input
                            className={styles.input}
                            type="text"
                            placeholder="Curso"
                            value={curso}
                            onChange={(e) => setCurso(e.target.value)}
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
                <AulasButton texto="Volver al Menu de Aulas" />
                <LogoutButton />
            </div>
        </div>
    );

}

export default ModificarAula;