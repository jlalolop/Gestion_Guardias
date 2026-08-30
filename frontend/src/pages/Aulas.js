import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import MenuButton from "../components/menuButton";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

function Aulas() {
    
    const [aulas, setAulas] = useState([]);
    const [curso, setCurso] = useState("");
    const navigate = useNavigate();
    const [mostrarForm, setMostrarForm] = useState(false);

    const user = JSON.parse(localStorage.getItem("user"));
    const profesor = JSON.parse(localStorage.getItem("profesor"));



    const fetchAulas = async () => {
        try {
            const res = await API.get("/api/aulas");
            setAulas(res.data);
        } catch (error) {
            console.error("Error cargando aulas:", error);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        } else {
            fetchAulas();
        }
    }, []);

    const accederAModificarAula = (idAula) => {
        localStorage.setItem("idAula", JSON.stringify(idAula));
        navigate("/modificarAula");
    };

    const eliminarAula = async (idAula) => {
        try {
            const resDelete = await API.delete(`/api/aulas/${idAula}`);
            Swal.fire({
                icon: "success",
                title: "Aula eliminada",
                text: "El aula se ha eliminado correctamente."
            });

            fetchAulas();

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    const createAula = async (e) => {
        e.preventDefault();

        try {
            const resCreate = await API.post("/api/aulas", {
                curso: curso,
            });

            setCurso("");
            Swal.fire({
                icon: "success",
                title: "Aula creada",
                text: "El aula se ha creado correctamente."
            });
            fetchAulas();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!!",
                text: error.response?.data?.message
            });
        }
    };

    if (user?.rol === "ADMIN") {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Aulas</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Id</th>
                                <th className={styles.cell}>Curso</th>
                                <th className={styles.cell}>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {aulas.map((aula, index) => (
                                <tr
                                    key={aula.id_aula}
                                    className={`${index % 2 === 0 ? styles.rowEven : ""} ${styles.rowHover}`}
                                >
                                    <td className={styles.cell}>{aula.id_aula}</td>
                                    <td className={styles.cell}>{aula.curso}</td>
                                    <td className={styles.cell}>
                                        <button
                                            className={styles.button}
                                            onClick={() => eliminarAula(aula.id_aula)}
                                        >
                                            Eliminar
                                        </button>

                                        <button
                                            className={styles.button}
                                            onClick={() =>
                                                accederAModificarAula(aula.id_aula)
                                            }
                                        >
                                            Modificar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <ToggleForm
                    visible={mostrarForm}
                    setVisible={setMostrarForm}
                    textoAbrir="Añadir Aula"
                    textoCerrar="Cerrar Formulario"
                />

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Añadir Aula</h2>

                        <form onSubmit={createAula}>
                            <input
                                className={styles.input}
                                type="text"
                                placeholder="Curso"
                                value={curso}
                                onChange={(e) => setCurso(e.target.value)}
                            />

                            <button
                                className={styles.button}
                                type="submit"
                            >
                                Añadir Aula
                            </button>
                        </form>
                    </div>
                )}

                <div className={styles.buttons}>
                    <LogoutButton />
                    <MenuButton texto="Volver al Menú" />
                </div>
            </div>
        );
    } else if (profesor?.ocupacion === "DIRECTOR") {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Aulas</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Id</th>
                                <th className={styles.cell}>Curso</th>
                            </tr>
                        </thead>

                        <tbody>
                            {aulas.map((aula, index) => (
                                <tr
                                    key={aula.id_aula}
                                    className={`${index % 2 === 0 ? styles.rowEven : ""} ${styles.rowHover}`}
                                >
                                    <td className={styles.cell}>{aula.id_aula}</td>
                                    <td className={styles.cell}>{aula.curso}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className={styles.buttons}>
                    <MenuButton texto="Volver al Menú" />
                    <LogoutButton />
                </div>
            </div>
        );
    } else {
        navigate("/menu");
    }
}

export default Aulas;