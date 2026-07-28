import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import ToggleForm from "../components/toggleForm";
import GuardiasButton from "../components/guardiasButton";
import styles from "../components/styles.module.css";

function ModificarGuardia() {
    const [guardia, setGuardia] = useState({});
    const [aulas, setAulas] = useState([]);
    const [espacios, setEspacios] = useState([]);
    const [profesores, setProfesores] = useState([]);
    const [incidencias, setIncidencias] = useState([]);
    const [mostrarForm, setMostrarForm] = useState(false);
    const [hora, setHora] = useState("");
    const [incidencia, setIncidencia] = useState("");
    const [mostrarFormIncidencia, setMostrarFormIncidencia] = useState(false);
    const [opcion, setOpcion] = useState("");
    const [profesorSeleccionado, setProfesorSeleccionado] = useState("");
    const [aulaSeleccionada, setAulaSeleccionada] = useState("");
    const [espacioSeleccionado, setEspacioSeleccionado] = useState("");

    const idGuardia = JSON.parse(localStorage.getItem("idGuardia"));
    const navigate = useNavigate();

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

    const fetchGuardia = async () => {
        try {
            const res = await API.get(`/api/guardias/${idGuardia}`);
            setGuardia(res.data);
        } catch (error) {
            console.error("Error cargando la guardia", error);
        }
    };

    const fetchAulas = async () => {
        try {
            const res = await API.get("/api/aulas");
            setAulas(res.data);
        } catch (error) {
            console.error("Error al cargar aulas");
        }
    };

    const fetchEspacios = async () => {
        try {
            const res = await API.get("/api/espacios");
            setEspacios(res.data);
        } catch (error) {
            console.error("Error al cargar espacios");
        }
    };

    const fetchProfesores = async () => {
        try {
            const res = await API.get("/api/profesores");
            setProfesores(res.data.filter(profesor => profesor.ocupacion !== 'DIRECTOR'));
        } catch (error) {
            console.error("Error al cargar profesores");
        }
    };

    const fetchIncidencias = async () => {
        try {
            const res = await API.get(`/api/incidencias/${idGuardia}`);
            setIncidencias(res.data);
        } catch (error) {
            console.error("Error al cargar incidencias");
        }
    };

    const updateGuardia = async (e) => {
        e.preventDefault();

        try {
            const res = await API.put(`/api/guardias/${idGuardia}`, {
                dni: profesorSeleccionado,
                id_aula: opcion === "aulas" ? aulaSeleccionada : null,
                id_espacio: opcion === "espacios" ? espacioSeleccionado : null,
            });

            alert(res.data.message);
            fetchGuardia();
        } catch (error) {
            alert("ERROR!!! " + error.response?.data?.message);
        }
    };

    const createIncidencia = async (e) => {
        e.preventDefault();

        try {
            const res = await API.post("/api/incidencias", {
                hora,
                id_guardia: idGuardia,
                incidencia,
            });

            alert(res.data.message);
            setHora("");
            setIncidencia("");
            setMostrarFormIncidencia(false);
            fetchIncidencias();
        } catch (error) {
            alert("ERROR!!! " + error.response?.data?.message);
        }
    };

    const accederAModificarIncidencia = (idIncidencia) => {
        localStorage.setItem("idIncidencia", JSON.stringify(idIncidencia));
        navigate("/modificarIncidencia");
    };

    const deleteIncidencia = async (idIncidencia) => {
        try {
            const res = await API.delete(`/api/incidencias/${idIncidencia}`);
            alert(res.data.message);
            fetchIncidencias();
        } catch (error) {
            alert("ERROR!!! " + error.response?.data?.message);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
        if(!idGuardia){
            navigate('/menu');
        }
        if (user?.rol === 'ADMIN') {
            fetchGuardia();
            fetchAulas();
            fetchEspacios();
            fetchProfesores();
        } else {
            if (profesorRegistrado?.ocupacion === 'PROFESOR') {
                setProfesorSeleccionado(profesorRegistrado?.dni);
            }
            fetchGuardia();
            fetchAulas();
            fetchEspacios();
            fetchProfesores();
            fetchIncidencias();
        }

    }, []);

    useEffect(() => {
        if (guardia) {
            setProfesorSeleccionado(guardia.dni || "");
            setAulaSeleccionada(guardia.id_aula || "");
            setEspacioSeleccionado(guardia.id_espacio || "");
            setHora(formatearHora(guardia.hora_inicio));
            setOpcion(guardia.id_aula ? "aulas" : "espacios");
        }
    }, [guardia]);
    if (user?.rol === 'ADMIN') {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Modificar Guardia</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Fecha</th>
                                <th className={styles.cell}>Inicio</th>
                                <th className={styles.cell}>Fin</th>
                                <th className={styles.cell}>Profesor</th>
                                <th className={styles.cell}>Aula</th>
                                <th className={styles.cell}>Espacio</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{formatearFecha(guardia?.fecha)}</td>
                                <td className={styles.cell}>{formatearHora(guardia?.hora_inicio)}</td>
                                <td className={styles.cell}>{formatearHora(guardia?.hora_fin)}</td>
                                <td className={styles.cell}>{guardia?.profesor}</td>
                                <td className={styles.cell}>{guardia?.aula || "-"}</td>
                                <td className={styles.cell}>{guardia?.espacio || "-"}</td>
                            </tr>
                        </tbody>
                    </table>

                    <ToggleForm
                        visible={mostrarForm}
                        setVisible={setMostrarForm}
                        textoAbrir="Modificar Guardia"
                        textoCerrar="Cerrar Formulario"
                    />
                </div>

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Editar Guardia</h2>

                        <form onSubmit={updateGuardia}>
                            <select
                                className={styles.input}
                                value={profesorSeleccionado}
                                onChange={(e) =>
                                    setProfesorSeleccionado(e.target.value)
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

                            <label>
                                <input
                                    type="radio"
                                    value="aulas"
                                    checked={opcion === "aulas"}
                                    onChange={(e) => setOpcion(e.target.value)}
                                />
                                Aulas
                            </label>

                            <label>
                                <input
                                    type="radio"
                                    value="espacios"
                                    checked={opcion === "espacios"}
                                    onChange={(e) => setOpcion(e.target.value)}
                                />
                                Espacios
                            </label>

                            {opcion === "aulas" && (
                                <select
                                    className={styles.input}
                                    value={aulaSeleccionada}
                                    onChange={(e) => {
                                        setAulaSeleccionada(e.target.value);
                                        setEspacioSeleccionado("");
                                    }}
                                >
                                    <option value="">Selecciona aula</option>
                                    {aulas.map((aula) => (
                                        <option
                                            key={aula.id_aula}
                                            value={aula.id_aula}
                                        >
                                            {aula.curso}
                                        </option>
                                    ))}
                                </select>
                            )}

                            {opcion === "espacios" && (
                                <select
                                    className={styles.input}
                                    value={espacioSeleccionado}
                                    onChange={(e) => {
                                        setEspacioSeleccionado(e.target.value);
                                        setAulaSeleccionada("");
                                    }}
                                >
                                    <option value="">Selecciona espacio</option>
                                    {espacios.map((espacio) => (
                                        <option
                                            key={espacio.id_espacio}
                                            value={espacio.id_espacio}
                                        >
                                            {espacio.nombre}
                                        </option>
                                    ))}
                                </select>
                            )}

                            <button className={styles.button} type="submit">
                                Guardar Cambios
                            </button>
                        </form>
                    </div>
                )}

                <div className={styles.buttons}>
                    <LogoutButton />
                    <GuardiasButton texto="Volver al Menu de Guardia" />
                </div>
            </div>
        );
    } else if (profesorRegistrado?.ocupacion === 'PROFESOR') {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Modificar Guardia</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Fecha</th>
                                <th className={styles.cell}>Inicio</th>
                                <th className={styles.cell}>Fin</th>
                                <th className={styles.cell}>Profesor</th>
                                <th className={styles.cell}>Aula</th>
                                <th className={styles.cell}>Espacio</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{formatearFecha(guardia?.fecha)}</td>
                                <td className={styles.cell}>{formatearHora(guardia?.hora_inicio)}</td>
                                <td className={styles.cell}>{formatearHora(guardia?.hora_fin)}</td>
                                <td className={styles.cell}>{guardia?.profesor}</td>
                                <td className={styles.cell}>{guardia?.aula || "-"}</td>
                                <td className={styles.cell}>{guardia?.espacio || "-"}</td>
                            </tr>
                        </tbody>
                    </table>

                    <ToggleForm
                        visible={mostrarForm}
                        setVisible={setMostrarForm}
                        textoAbrir="Modificar Guardia"
                        textoCerrar="Cerrar Formulario"
                    />
                </div>

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Editar Guardia</h2>

                        <form onSubmit={updateGuardia}>
                            <select
                                className={styles.input}
                                value={profesorSeleccionado}
                                onChange={(e) =>
                                    setProfesorSeleccionado(e.target.value)
                                }
                                disabled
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

                            <label>
                                <input
                                    type="radio"
                                    value="aulas"
                                    checked={opcion === "aulas"}
                                    onChange={(e) => setOpcion(e.target.value)}
                                />
                                Aulas
                            </label>

                            <label>
                                <input
                                    type="radio"
                                    value="espacios"
                                    checked={opcion === "espacios"}
                                    onChange={(e) => setOpcion(e.target.value)}
                                />
                                Espacios
                            </label>

                            {opcion === "aulas" && (
                                <select
                                    className={styles.input}
                                    value={aulaSeleccionada}
                                    onChange={(e) => {
                                        setAulaSeleccionada(e.target.value);
                                        setEspacioSeleccionado("");
                                    }}
                                >
                                    <option value="">Selecciona aula</option>
                                    {aulas.map((aula) => (
                                        <option
                                            key={aula.id_aula}
                                            value={aula.id_aula}
                                        >
                                            {aula.curso}
                                        </option>
                                    ))}
                                </select>
                            )}

                            {opcion === "espacios" && (
                                <select
                                    className={styles.input}
                                    value={espacioSeleccionado}
                                    onChange={(e) => {
                                        setEspacioSeleccionado(e.target.value);
                                        setAulaSeleccionada("");
                                    }}
                                >
                                    <option value="">Selecciona espacio</option>
                                    {espacios.map((espacio) => (
                                        <option
                                            key={espacio.id_espacio}
                                            value={espacio.id_espacio}
                                        >
                                            {espacio.nombre}
                                        </option>
                                    ))}
                                </select>
                            )}

                            <button className={styles.button} type="submit">
                                Guardar Cambios
                            </button>
                        </form>
                    </div>
                )}

                <div className={styles.table}>
                    <h2 className={styles.subtitle}>Incidencias</h2>

                    {incidencias.length > 0 && (
                        <table className={styles.tableElement}>
                            <thead className={styles.thead}>
                                <tr>
                                    <th className={styles.cell}>Hora</th>
                                    <th className={styles.cell}>Incidencia</th>
                                    <th className={styles.cell}>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {incidencias.map((item) => (
                                    <tr
                                        key={item.id_incidencias}
                                        className={styles.rowHover}
                                    >
                                        <td className={styles.cell}>{formatearHora(item.hora)}</td>
                                        <td className={styles.cell}>
                                            {item.incidencia}
                                        </td>
                                        <td className={styles.cell}>
                                            <button
                                                className={styles.button}
                                                onClick={() =>
                                                    accederAModificarIncidencia(
                                                        item.id_incidencias
                                                    )
                                                }
                                            >
                                                Modificar
                                            </button>

                                            <button
                                                className={styles.button}
                                                onClick={() =>
                                                    deleteIncidencia(
                                                        item.id_incidencias
                                                    )
                                                }
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    <ToggleForm
                        visible={mostrarFormIncidencia}
                        setVisible={setMostrarFormIncidencia}
                        textoAbrir="Añadir Incidencia"
                        textoCerrar="Cerrar Formulario"
                    />
                </div>

                {mostrarFormIncidencia && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Nueva Incidencia</h2>

                        <form onSubmit={createIncidencia}>
                            <input
                                className={styles.input}
                                type="time"
                                value={hora}
                                onChange={(e) => setHora(e.target.value)}
                                min={formatearHora(guardia?.hora_inicio)}
                                max={formatearHora(guardia?.hora_fin)}
                                required
                            />

                            <textarea
                                className={styles.input}
                                placeholder="Escribe la incidencia..."
                                value={incidencia}
                                onChange={(e) => setIncidencia(e.target.value)}
                                rows={4}
                                required
                            />

                            <button className={styles.button} type="submit">
                                Añadir Incidencia
                            </button>
                        </form>
                    </div>
                )}

                <div className={styles.buttons}>
                    <LogoutButton />
                    <GuardiasButton texto="Volver al Menu de Guardia" />
                </div>
            </div>
        );
    }
    else if (profesorRegistrado?.ocupacion === 'DIRECTOR') {
        return (
            <div className={styles.body}>
                <div className={styles.table}>
                    <h1 className={styles.title}>Modificar Guardia</h1>

                    <table className={styles.tableElement}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.cell}>Fecha</th>
                                <th className={styles.cell}>Inicio</th>
                                <th className={styles.cell}>Fin</th>
                                <th className={styles.cell}>Profesor</th>
                                <th className={styles.cell}>Aula</th>
                                <th className={styles.cell}>Espacio</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{formatearFecha(guardia?.fecha)}</td>
                                <td className={styles.cell}>{formatearHora(guardia?.hora_inicio)}</td>
                                <td className={styles.cell}>{formatearHora(guardia?.hora_fin)}</td>
                                <td className={styles.cell}>{guardia?.profesor}</td>
                                <td className={styles.cell}>{guardia?.aula || "-"}</td>
                                <td className={styles.cell}>{guardia?.espacio || "-"}</td>
                            </tr>
                        </tbody>
                    </table>

                    <ToggleForm
                        visible={mostrarForm}
                        setVisible={setMostrarForm}
                        textoAbrir="Modificar Guardia"
                        textoCerrar="Cerrar Formulario"
                    />
                </div>

                {mostrarForm && (
                    <div className={styles.createForm}>
                        <h2 className={styles.subtitle}>Editar Guardia</h2>

                        <form onSubmit={updateGuardia}>
                            <select
                                className={styles.input}
                                value={profesorSeleccionado}
                                onChange={(e) =>
                                    setProfesorSeleccionado(e.target.value)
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

                            <label>
                                <input
                                    type="radio"
                                    value="aulas"
                                    checked={opcion === "aulas"}
                                    onChange={(e) => setOpcion(e.target.value)}
                                />
                                Aulas
                            </label>

                            <label>
                                <input
                                    type="radio"
                                    value="espacios"
                                    checked={opcion === "espacios"}
                                    onChange={(e) => setOpcion(e.target.value)}
                                />
                                Espacios
                            </label>

                            {opcion === "aulas" && (
                                <select
                                    className={styles.input}
                                    value={aulaSeleccionada}
                                    onChange={(e) => {
                                        setAulaSeleccionada(e.target.value);
                                        setEspacioSeleccionado("");
                                    }}
                                >
                                    <option value="">Selecciona aula</option>
                                    {aulas.map((aula) => (
                                        <option
                                            key={aula.id_aula}
                                            value={aula.id_aula}
                                        >
                                            {aula.curso}
                                        </option>
                                    ))}
                                </select>
                            )}

                            {opcion === "espacios" && (
                                <select
                                    className={styles.input}
                                    value={espacioSeleccionado}
                                    onChange={(e) => {
                                        setEspacioSeleccionado(e.target.value);
                                        setAulaSeleccionada("");
                                    }}
                                >
                                    <option value="">Selecciona espacio</option>
                                    {espacios.map((espacio) => (
                                        <option
                                            key={espacio.id_espacio}
                                            value={espacio.id_espacio}
                                        >
                                            {espacio.nombre}
                                        </option>
                                    ))}
                                </select>
                            )}

                            <button className={styles.button} type="submit">
                                Guardar Cambios
                            </button>
                        </form>
                    </div>
                )}
                {incidencias.length > 0 && (
                    <div className={styles.table}>
                        <h2 className={styles.subtitle}>Incidencias</h2>


                        <table className={styles.tableElement}>
                            <thead className={styles.thead}>
                                <tr>
                                    <th className={styles.cell}>Hora</th>
                                    <th className={styles.cell}>Incidencia</th>
                                </tr>
                            </thead>

                            <tbody>
                                {incidencias.map((item) => (
                                    <tr
                                        key={item.id_incidencias}
                                        className={styles.rowHover}
                                    >
                                        <td className={styles.cell}>{formatearHora(item.hora)}</td>
                                        <td className={styles.cell}>
                                            {item.incidencia}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                    </div>
                )}


                <div className={styles.buttons}>
                    <LogoutButton />
                    <GuardiasButton texto="Volver al Menu de Guardia" />
                </div>
            </div>
        );
    }

}

export default ModificarGuardia;