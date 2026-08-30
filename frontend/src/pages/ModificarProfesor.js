import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import ProfesoresButton from "../components/profesoresButton";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";
import MenuButton from "../components/menuButton";
import Swal from "sweetalert2";

function ModificarProfesor() {
    const [mostrarForm, setMostrarForm] = useState(false);
    const navigate = useNavigate();
    const [password, setPassword] = useState("");
    const [correo, setCorreo] = useState("");
    const [ocupacion, setOcupacion] = useState("");
    const [verPassword, setVerPassword] = useState("");

    const dni = JSON.parse(localStorage.getItem("dni"));
    const [profesor, setProfesor] = useState({});
    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));



    const fetchProfesor = async () => {
        try {
            const res = await API.get(`/api/profesores/${dni}`);
            setProfesor(res.data);
            setCorreo(res.data.correo);
        } catch (error) {
            console.error("Error cargando profesor:", error);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
        if (!dni) {
            navigate('/menu')
        }
        if (profesorRegistrado?.ocupacion === 'DIRECTOR' || profesorRegistrado?.ocupacion === 'PROFESOR') {
            setOcupacion(profesorRegistrado.ocupacion);
        }
        fetchProfesor();
    }, []);

    const updateProfesor = async (e) => {
        e.preventDefault();

        try {
            const res = await API.put(`/api/profesores/${dni}`, {
                dni: dni,
                password: password,
                correo: correo,
                ocupacion: ocupacion,
            });

            Swal.fire({
                icon: "success",
                title: "Profesor actualizado",
                text: "El profesor se ha actualizado correctamente"
            });
            fetchProfesor();
            setMostrarForm(false);
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };
    if (user?.rol === 'ADMIN') {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Modificar Profesor</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>DNI</th>
                                <th className={styles.cell}>Nombre</th>
                                <th className={styles.cell}>Correo</th>
                                <th className={styles.cell}>Ocupación</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{profesor.dni}</td>
                                <td className={styles.cell}>{profesor.nombre}</td>
                                <td className={styles.cell}>{profesor.correo}</td>
                                <td className={styles.cell}>{profesor.ocupacion}</td>
                            </tr>
                        </tbody>
                    </table>

                    <ToggleForm
                        visible={mostrarForm}
                        setVisible={setMostrarForm}
                        textoAbrir="Modificar Profesor"
                        textoCerrar="Cerrar Formulario"
                    />
                </div>

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Editar Profesor</h2>

                        <form onSubmit={updateProfesor}>
                            <div className={styles.passwordWrapper}>
                                <input
                                    className={styles.passwordInput}
                                    type={verPassword ? "text" : "password"}
                                    placeholder="Nueva Contraseña"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />

                                <button
                                    type="button"
                                    className={styles.eyeButton}
                                    onClick={() => setVerPassword(!verPassword)}
                                >
                                    👁️
                                </button>
                            </div>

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
                                    onChange={(e) =>
                                        setOcupacion(e.target.value)
                                    }
                                />
                                Director
                            </label>

                            <label>
                                <input
                                    type="radio"
                                    value="PROFESOR"
                                    checked={ocupacion === "PROFESOR"}
                                    onChange={(e) =>
                                        setOcupacion(e.target.value)
                                    }
                                />
                                Profesor
                            </label>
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
                    <LogoutButton />
                    <ProfesoresButton texto="Volver al Menu de Profesores" />
                </div>
            </div>
        );
    } else if (profesorRegistrado?.ocupacion === 'DIRECTOR' || profesorRegistrado?.ocupacion === 'PROFESOR') {

        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Modificar Profesor</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>DNI</th>
                                <th className={styles.cell}>Nombre</th>
                                <th className={styles.cell}>Correo</th>
                                <th className={styles.cell}>Ocupación</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{profesor.dni}</td>
                                <td className={styles.cell}>{profesor.nombre}</td>
                                <td className={styles.cell}>{profesor.correo}</td>
                                <td className={styles.cell}>{profesor.ocupacion}</td>
                            </tr>
                        </tbody>
                    </table>

                    <ToggleForm
                        visible={mostrarForm}
                        setVisible={setMostrarForm}
                        textoAbrir="Modificar Perfil"
                        textoCerrar="Cerrar Formulario"
                    />
                </div>

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Editar Profesor</h2>

                        <form onSubmit={updateProfesor}>
                            <div className={styles.passwordWrapper}>
                                <input
                                    className={styles.passwordInput}
                                    type={verPassword ? "text" : "password"}
                                    placeholder="Nueva Contraseña"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />

                                <button
                                    type="button"
                                    className={styles.eyeButton}
                                    onClick={() => setVerPassword(!verPassword)}
                                >
                                    👁️
                                </button>
                            </div>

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
                                    onChange={(e) =>
                                        setOcupacion(e.target.value)
                                    }
                                    disabled
                                />
                                Director
                            </label>

                            <label>
                                <input
                                    type="radio"
                                    value="PROFESOR"
                                    checked={ocupacion === "PROFESOR"}
                                    onChange={(e) =>
                                        setOcupacion(e.target.value)
                                    }
                                    disabled
                                />
                                Profesor
                            </label>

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
                    <MenuButton texto="Volver al Menu" />
                    <LogoutButton />
                </div>
            </div>
        );
    }

}

export default ModificarProfesor;