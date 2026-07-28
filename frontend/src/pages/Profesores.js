import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import MenuButton from "../components/menuButton";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";

function Profesores() {
    const [profesores, setProfesores] = useState([]);
    const [nombre, setNombre] = useState("");
    const [dni, setDni] = useState("");
    const [correo, setCorreo] = useState("");
    const [ocupacion, setOcupacion] = useState("");
    const navigate = useNavigate();
    const [mostrarForm, setMostrarForm] = useState(false);
    const [mostrarFormArchivo, setMostrarFormArchivo] = useState(false);
    const [archivo, setArchivo] = useState(null);
    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));



    const fetchProfesores = async () => {
        try {
            const res = await API.get("/api/profesores");
            setProfesores(res.data);
        } catch (error) {
            console.error("Error cargando profesores:", error);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
        fetchProfesores();
    }, []);

    const accederAModificarProfesor = (dni) => {
        localStorage.setItem("dni", JSON.stringify(dni));
        navigate("/modificarProfesor");
    };

    const eliminarProfesor = async (dni) => {
        try {
            const res = await API.delete(`/api/profesores/${dni}`);
            alert(res.data.message);
            fetchProfesores();
        } catch (error) {
            console.error(error);
        }
    };

    const createProfesor = async (e) => {
        e.preventDefault();

        try {
            const res = await API.post("/api/profesores", {
                nombre,
                dni,
                correo,
                ocupacion,
            });

            alert(res.data.message);
            fetchProfesores();
        } catch (error) {
            alert("ERROR!!! " + error.response?.data?.error);
        }
    };

    const importarProfesores = async () => {
        try {
            const formData = new FormData();

            formData.append("archivo", archivo);

            const res = await API.post(
                "/api/profesores/importar",
                formData
            );

            alert("Importados: " + res.data.insertados + "\nErrores: " + res.data.errores);
        } catch (error) {
            alert("ERROR!!! " + error.response?.data?.error);
        }


    }

    if (user?.rol === "ADMIN") {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Profesores</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Dni</th>
                                <th className={styles.cell}>Nombre</th>
                                <th className={styles.cell}>Correo</th>
                                <th className={styles.cell}>Ocupación</th>
                                <th className={styles.cell}>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {profesores.map((profesor, index) => (
                                <tr
                                    key={profesor.dni}
                                    className={`${index % 2 === 0 ? styles.rowEven : ""} ${styles.rowHover}`}
                                >
                                    <td className={styles.cell}>{profesor.dni}</td>
                                    <td className={styles.cell}>{profesor.nombre}</td>
                                    <td className={styles.cell}>{profesor.correo}</td>
                                    <td className={styles.cell}>{profesor.ocupacion}</td>
                                    <td className={styles.cell}>
                                        <button
                                            className={styles.button}
                                            onClick={() => eliminarProfesor(profesor.dni)}
                                        >
                                            Eliminar
                                        </button>

                                        <button
                                            className={styles.button}
                                            onClick={() =>
                                                accederAModificarProfesor(profesor.dni)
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
                    textoAbrir="Añadir Profesor"
                    textoCerrar="Cerrar Formulario"
                />
                <ToggleForm
                    visible={mostrarFormArchivo}
                    setVisible={setMostrarFormArchivo}
                    textoAbrir="Importar Profesores"
                    textoCerrar="Cerrar Formulario"
                />

                {mostrarFormArchivo && (
                    <div className={styles.createForm}>
                        <form onSubmit={importarProfesores}>
                            <input
                                type="file"
                                accept=".csv,.xls,.xlsx"
                                onChange={(e) => setArchivo(e.target.files[0])}
                            />
                            <button
                                className={styles.button}
                                type="submit"
                            >
                                Importar Profesores
                            </button>
                        </form>
                    </div>
                )}

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Añadir Profesor</h2>

                        <form onSubmit={createProfesor}>
                            <input
                                className={styles.input}
                                type="text"
                                placeholder="DNI"
                                value={dni}
                                onChange={(e) => setDni(e.target.value)}
                                required
                            />

                            <input
                                className={styles.input}
                                type="text"
                                placeholder="Nombre"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                required
                            />

                            <input
                                className={styles.input}
                                type="email"
                                placeholder="Correo"
                                value={correo}
                                onChange={(e) => setCorreo(e.target.value)}
                                required
                            />

                            <label>
                                <input
                                    type="radio"
                                    value="DIRECTOR"
                                    checked={ocupacion === "DIRECTOR"}
                                    onChange={(e) => setOcupacion(e.target.value)}
                                />
                                Director
                            </label>

                            <br />

                            <label>
                                <input
                                    type="radio"
                                    value="PROFESOR"
                                    checked={ocupacion === "PROFESOR"}
                                    onChange={(e) => setOcupacion(e.target.value)}
                                />
                                Profesor
                            </label>

                            <br />
                            <br />

                            <button
                                className={styles.button}
                                type="submit"
                            >
                                Añadir Profesor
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
    } else if (profesorRegistrado?.ocupacion === "DIRECTOR") {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Profesores</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Dni</th>
                                <th className={styles.cell}>Nombre</th>
                                <th className={styles.cell}>Correo</th>
                                <th className={styles.cell}>Ocupación</th>
                            </tr>
                        </thead>

                        <tbody>
                            {profesores.map((profesor, index) => (
                                <tr
                                    key={profesor.dni}
                                    className={`${index % 2 === 0 ? styles.rowEven : ""} ${styles.rowHover}`}
                                >
                                    <td className={styles.cell}>{profesor.dni}</td>
                                    <td className={styles.cell}>{profesor.nombre}</td>
                                    <td className={styles.cell}>{profesor.correo}</td>
                                    <td className={styles.cell}>{profesor.ocupacion}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className={styles.buttons}>
                    <LogoutButton />
                    <MenuButton texto="Volver al Menú" />
                </div>
            </div>
        );
    } else {
        navigate("/menu");
    }
}

export default Profesores;