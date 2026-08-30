import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import MenuButton from "../components/menuButton";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

function Profesores() {
    const [profesores, setProfesores] = useState([]);
    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [dni, setDni] = useState("");
    const [correo, setCorreo] = useState("");
    const [ocupacion, setOcupacion] = useState("");
    const navigate = useNavigate();
    const [mostrarForm, setMostrarForm] = useState(false);
    const [mostrarFormArchivo, setMostrarFormArchivo] = useState(false);
    const [archivo, setArchivo] = useState(null);
    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));
    const inputArchivoRef = useRef(null);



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
            Swal.fire({
                icon: "success",
                title: "Profesor eliminado",
                text: "El profesor se ha eliminado correctamente"
            });
            fetchProfesores();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    const createProfesor = async (e) => {
        e.preventDefault();

        try {
            console.log({
                nombre: nombre + "" + apellido,
                dni: dni,
                correo: correo,
                ocupacion: ocupacion,
                usuario: generarUsuario(nombre, apellido, dni)
            });
            const res = await API.post("/api/profesor", {
                nombre: nombre + " " + apellido,
                dni: dni,
                correo: correo,
                ocupacion: ocupacion,
                usuario: generarUsuario(nombre, apellido, dni)
            });

            Swal.fire({
                icon: "success",
                title: "Profesor creado",
                text: "El profesor se ha creado correctamente"
            });
            fetchProfesores();
        } catch (error) {
            console.error("ERROR COMPLETO:", error);
            console.error("STATUS:", error.response?.status);
            console.error("DATA:", error.response?.data);
            console.error("HEADERS:", error.response?.headers);
            console.error("MESSAGE:", error.message);
            console.log("REQUEST:", error.config?.data);
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    const generarUsuario = (nombre, apellido, dni) => {
        const limpiarTexto = (texto) => {
            return texto
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/ñ/g, "n")
                .replace(/Ñ/g, "n");
        };

        nombre = limpiarTexto(nombre);

        const partesApellidos = apellido.trim().split(/\s+/);

        const apellido1 = limpiarTexto(partesApellidos[0]);
        const apellido2 = limpiarTexto(partesApellidos[partesApellidos.length - 1]);

        const inicialNombre = nombre.charAt(0);

        const primerasApellido1 = apellido1.substring(0, 3);
        const primerasApellido2 = apellido2.substring(0, 3);

        const ultimosNumeros = dni
            .replace(/\D/g, "")
            .slice(-3);

        return `${inicialNombre}${primerasApellido1}${primerasApellido2}${ultimosNumeros}`
            .toLowerCase();
    }

    const importarProfesores = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();

            formData.append("archivo", archivo);

            const res = await API.post(
                "/api/profesores/importar",
                formData
            );
            Swal.fire({
                icon: "success",
                title: "Profesores importados",
                text: "Los profesores han sido importados correctamente"
            });
            fetchProfesores();
            setArchivo(null);
            if (inputArchivoRef.current) {
                inputArchivoRef.current.value = "";
            }
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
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
                                <th className={styles.cell}>Usuario</th>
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
                                    <td className={styles.cell}>{profesor.usuario}</td>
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
                                ref={inputArchivoRef}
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
                                placeholder="Nombre"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                required
                            />

                            <input
                                className={styles.input}
                                type="text"
                                placeholder="Apellido"
                                value={apellido}
                                onChange={(e) => setApellido(e.target.value)}
                                required
                            />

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
                                <th className={styles.cell}>Usuario</th>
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
                                    <td className={styles.cell}>{profesor.usuario}</td>
                                    <td className={styles.cell}>{profesor.ocupacion}</td>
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

export default Profesores;