import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import ToggleForm from "../components/toggleForm";
import GuardiasButton from "../components/guardiasButton";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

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
    const [curso, setCurso] = useState("");
    const fechaInicioCurso = new Date('2025-09-15');
    const fechaFinPrimerTrimestre = new Date('2025-12-19');
    const fechaInicioSegundoTrimestre = new Date('2026-01-08');
    const fechaFinSegundoTrimestre = new Date('2026-03-27');
    const fechaInicioTercerTrimestre = new Date('2026-04-06');
    const fechaFinCurso = new Date('2026-06-22');
    const fechasVacaciones = [new Date('2025-10-13'), new Date('2025-12-08'), new Date('2026-03-02'), new Date('2026-05-01')];


    const tramosHorario = {
        '08:15': 'Primera Hora',
        '09:15': 'Segunda Hora',
        '10:15': 'Tercera Hora',
        '11:15': 'Recreo',
        '11:45': 'Cuarta Hora',
        '12:45': 'Quinta Hora',
        '13:45': 'Sexta Hora'
    };

    const idGuardia = JSON.parse(localStorage.getItem("idGuardia"));
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));
    const profesorRegistrado = JSON.parse(localStorage.getItem("profesor"));



    const formatearFecha = (fecha) => {
        const d = new Date(fecha);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${day}/${month}/${year}`;
    };

    const formatearFechaBD = (fecha) => {
        const d = new Date(fecha);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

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
            const confirmarActualizacionTodasSemanas = await Swal.fire({
                title: "Cambiar Guardias hasta fin de Curso",
                text: "¿Quieres las guardias de esta hora y este dia hasta fin de curso?",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Sí",
                cancelButtonText: "No",
                confirmButtonColor: "#d33",
                cancelButtonColor: "#3085d6"
            });

            if (confirmarActualizacionTodasSemanas.isConfirmed) {
                let fechaUpdate = new Date(guardia?.fecha);
                console.log(fechaUpdate.toString());
                const dniAuto = guardia?.dni;
                fechaUpdate.setHours(0, 0, 0, 0);
                fechaFinCurso.setHours(0, 0, 0, 0);
                while (fechaUpdate < fechaFinCurso) {
                    const mismaFecha = (f1, f2) => f1.getFullYear() === f2.getFullYear() &&
                        f1.getMonth() === f2.getMonth() &&
                        f1.getDate() === f2.getDate();

                    const esVacaciones = fechasVacaciones.some(f => mismaFecha(f, fechaUpdate));
                    const enPrimerTrimestre = fechaUpdate >= fechaInicioCurso && fechaUpdate <= fechaFinPrimerTrimestre;
                    const enSegundoTrimestre = fechaUpdate >= fechaInicioSegundoTrimestre && fechaUpdate <= fechaFinSegundoTrimestre;
                    const enTercerTrimestre = fechaUpdate >= fechaInicioTercerTrimestre && fechaUpdate <= fechaFinCurso;
                    const esLectivo = enPrimerTrimestre || enSegundoTrimestre || enTercerTrimestre;

                    if (!esLectivo || esVacaciones) {
                        fechaUpdate.setDate(fechaUpdate.getDate() + 7);
                        continue;
                    }


                    const fechaString =
                        `${fechaUpdate.getFullYear()}-${String(fechaUpdate.getMonth() + 1).padStart(2, "0")}-${String(fechaUpdate.getDate()).padStart(2, "0")}`;
                    console.log(fechaString);
                    const idGuardiaAuto = await API.get('/api/guardia/autocompletar', {
                        params: {
                            fecha: fechaString,
                            horaInicio: guardia?.hora_inicio,
                            dni: dniAuto
                        }
                    });

                    console.log(idGuardiaAuto);

                    const res = await API.put(`/api/guardias/${idGuardiaAuto.data.id_guardia}`, {
                        dni: profesorSeleccionado,
                        id_aula: opcion === "aulas" ? aulaSeleccionada : null,
                        id_espacio: opcion === "espacios" ? espacioSeleccionado : null,
                        curso: opcion === "aulas" ? curso : null
                    });
                    fechaUpdate.setDate(fechaUpdate.getDate() + 7);
                }

                await Swal.fire({
                    icon: "success",
                    title: "Guardias actualizada",
                    text: "Las guardias hasta fin de curso se han actualizado correctamente"
                });
                await fetchGuardia();
            } else {
                const res = await API.put(`/api/guardias/${idGuardia}`, {
                    dni: profesorSeleccionado,
                    id_aula: opcion === "aulas" ? aulaSeleccionada : null,
                    id_espacio: opcion === "espacios" ? espacioSeleccionado : null,
                    curso: opcion === "aulas" ? curso : null
                });

                await Swal.fire({
                    icon: "success",
                    title: "Guardia actualizada",
                    text: "La guardia se ha actualizado correctamente"
                });
                fetchGuardia();
            }
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    const consultarPuntuacion = async (e) => {
        e.preventDefault();
        try {

            const res = await API.get("/api/puntuacion", {
                params: {
                    fecha: formatearFechaBD(guardia?.fecha),
                    horaInicio: guardia?.hora_inicio
                }
            });

            const profesores = res.data;

            const contenido = profesores.map((profesor, index) => `
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 10px;
                border-bottom: 1px solid #ddd;
            ">
                <span>
                    <strong>${index + 1}. ${profesor.nombre}</strong>
                </span>

                <span>
                    ${profesor.puntos} puntos
                </span>
            </div>
        `).join("");

            Swal.fire({
                title: "Puntuación de profesores",
                html: `
                <div style="text-align: left;">
                    ${contenido}
                </div>
            `,
                icon: "info",
                confirmButtonText: "Cerrar",
                width: "500px"
            });



        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    }

    const createIncidencia = async (e) => {
        e.preventDefault();

        try {
            const res = await API.post("/api/incidencias", {
                id_guardia: idGuardia,
                incidencia,
            });

            Swal.fire({
                icon: "success",
                title: "Incidencia creada",
                text: "La incidencia se ha creado correctamente"
            });
            setHora("");
            setIncidencia("");
            setMostrarFormIncidencia(false);
            fetchIncidencias();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    const accederAModificarIncidencia = (idIncidencia) => {
        localStorage.setItem("idIncidencia", JSON.stringify(idIncidencia));
        navigate("/modificarIncidencia");
    };

    const deleteIncidencia = async (idIncidencia) => {
        try {
            const res = await API.delete(`/api/incidencias/${idIncidencia}`);
            Swal.fire({
                icon: "success",
                title: "Incidencia eliminada",
                text: "La incidencia se ha eliminado correctamente"
            });
            fetchIncidencias();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
        if (!idGuardia) {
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
            setCurso(guardia.curso || "");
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
                                <th className={styles.cell}>Hora</th>
                                <th className={styles.cell}>Profesor</th>
                                <th className={styles.cell}>Aula</th>
                                <th className={styles.cell}>Espacio</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{formatearFecha(guardia?.fecha)}</td>
                                <td className={styles.cell}>{tramosHorario[formatearHora(guardia?.hora_inicio)]}</td>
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
                    <button
                        className={styles.button}
                        onClick={consultarPuntuacion}
                    >
                        Consultar Puntuacion
                    </button>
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
                                        const idAula = e.target.value;
                                        setAulaSeleccionada(e.target.value);
                                        setEspacioSeleccionado("");
                                        const aula = aulas.find(a => a.id_aula.toString() === idAula);

                                        if (aula) {
                                            setCurso(aula.curso);
                                        } else {
                                            setCurso("");
                                        }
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
                    <GuardiasButton texto="Volver al Menu de Guardia" />
                    <LogoutButton />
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
                                <th className={styles.cell}>Hora</th>
                                <th className={styles.cell}>Profesor</th>
                                <th className={styles.cell}>Aula</th>
                                <th className={styles.cell}>Espacio</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{formatearFecha(guardia?.fecha)}</td>
                                <td className={styles.cell}>{tramosHorario[formatearHora(guardia?.hora_inicio)]}</td>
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
                    <button
                        className={styles.button}
                        onClick={consultarPuntuacion}
                    >
                        Consultar Puntuacion
                    </button>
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
                                        const idAula = e.target.value;
                                        setAulaSeleccionada(e.target.value);
                                        setEspacioSeleccionado("");
                                        const aula = aulas.find(a => a.id_aula.toString() === idAula);

                                        if (aula) {
                                            setCurso(aula.curso);
                                        } else {
                                            setCurso("");
                                        }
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
                    <GuardiasButton texto="Volver al Menu de Guardia" />
                    <LogoutButton />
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
                                <th className={styles.cell}>Hora</th>
                                <th className={styles.cell}>Profesor</th>
                                <th className={styles.cell}>Aula</th>
                                <th className={styles.cell}>Espacio</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className={styles.rowHover}>
                                <td className={styles.cell}>{formatearFecha(guardia?.fecha)}</td>
                                <td className={styles.cell}>{tramosHorario[formatearHora(guardia?.hora_inicio)]}</td>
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
                    <button
                        className={styles.button}
                        onClick={consultarPuntuacion}
                    >
                        Consultar Puntuacion
                    </button>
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
                                        const idAula = e.target.value;
                                        setAulaSeleccionada(e.target.value);
                                        setEspacioSeleccionado("");

                                        const aula = aulas.find(a => a.id_aula.toString() === idAula);

                                        if (aula) {
                                            setCurso(aula.curso);
                                        } else {
                                            setCurso("");
                                        }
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
                                    <th className={styles.cell}>Incidencia</th>
                                </tr>
                            </thead>

                            <tbody>
                                {incidencias.map((item) => (
                                    <tr
                                        key={item.id_incidencias}
                                        className={styles.rowHover}
                                    >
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
                    <GuardiasButton texto="Volver al Menu de Guardia" />
                    <LogoutButton />
                </div>
            </div>
        );
    }

}

export default ModificarGuardia;