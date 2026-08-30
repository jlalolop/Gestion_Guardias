import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import MenuButton from "../components/menuButton";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

function Espacios() {
    const [espacios, setEspacios] = useState([]);
    const [nombre, setNombre] = useState("");
    const navigate = useNavigate();
    const [mostrarForm, setMostrarForm] = useState(false);

    const user = JSON.parse(localStorage.getItem("user"));
    const profesor = JSON.parse(localStorage.getItem("profesor"));


    const fetchEspacios = async () => {
        try {
            const res = await API.get("/api/espacios");
            setEspacios(res.data);
        } catch (error) {
            console.error("Error cargando espacios:", error);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        } else {
            fetchEspacios();
        }
    }, []);

    const accederAModificarEspacio = (idEspacio) => {
        localStorage.setItem("idEspacio", JSON.stringify(idEspacio));
        navigate("/modificarEspacio");
    };

    const eliminarEspacio = async (idEspacio) => {
        try {
            const resDelete = await API.delete(`/api/espacios/${idEspacio}`);
            Swal.fire({
                icon: "success",
                title: "Espacio eliminado",
                text: "El espacio se ha eliminado correctamente."
            });
            fetchEspacios();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    const createEspacio = async (e) => {
        e.preventDefault();

        try {
            const resCreate = await API.post("/api/espacios", {
                nombre: nombre,
            });

            Swal.fire({
                icon: "success",
                title: "Espacio creado",
                text: "El espacio se ha creado correctamente."
            });
            setNombre("");
            fetchEspacios();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    if (user?.rol === "ADMIN") {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Espacios</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Id</th>
                                <th className={styles.cell}>Nombre</th>
                                <th className={styles.cell}>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {espacios.map((espacio, index) => (
                                <tr
                                    key={espacio.id_espacio}
                                    className={`${index % 2 === 0 ? styles.rowEven : ""} ${styles.rowHover}`}
                                >
                                    <td className={styles.cell}>{espacio.id_espacio}</td>
                                    <td className={styles.cell}>{espacio.nombre}</td>
                                    <td className={styles.cell}>
                                        <button
                                            className={styles.button}
                                            onClick={() =>
                                                eliminarEspacio(espacio.id_espacio)
                                            }
                                        >
                                            Eliminar
                                        </button>

                                        <button
                                            className={styles.button}
                                            onClick={() =>
                                                accederAModificarEspacio(
                                                    espacio.id_espacio
                                                )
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
                    textoAbrir="Añadir Espacio"
                    textoCerrar="Cerrar Formulario"
                />

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Añadir Espacio</h2>

                        <form onSubmit={createEspacio}>
                            <input
                                className={styles.input}
                                type="text"
                                placeholder="Nombre"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                            />

                            <button
                                className={styles.button}
                                type="submit"
                            >
                                Añadir Espacio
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
                    <h1 className={styles.title}>Espacios</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Id</th>
                                <th className={styles.cell}>Nombre</th>
                            </tr>
                        </thead>

                        <tbody>
                            {espacios.map((espacio, index) => (
                                <tr
                                    key={espacio.id_espacio}
                                    className={`${index % 2 === 0 ? styles.rowEven : ""} ${styles.rowHover}`}
                                >
                                    <td className={styles.cell}>{espacio.id_espacio}</td>
                                    <td className={styles.cell}>{espacio.nombre}</td>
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

export default Espacios;