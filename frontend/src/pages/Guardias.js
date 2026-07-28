import { useEffect, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import ToggleForm from "../components/toggleForm";
import MenuButton from "../components/menuButton";
import LogoutButton from "../components/Logout";
import styles from "../components/guardias.module.css";
import "../components/guardias.css";


function Guardias() {
  const [eventos, setEventos] = useState([]);
  const navigate = useNavigate();
  const calendarRef = useRef(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mostrarFormAsignar, setMostrarFormAsignar] = useState(false);
  const [opcion, setOpcion] = useState("");
  const [profesorSeleccionado, setProfesorSeleccionado] = useState("");
  const [aulaSeleccionada, setAulaSeleccionada] = useState("");
  const [espacioSeleccionado, setEspacioSeleccionado] = useState("");
  const [aulas, setAulas] = useState([]);
  const [espacios, setEspacios] = useState([]);
  const [profesores, setProfesores] = useState([]);
  const [fecha, setFecha] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [fechaAsignar, setFechaAsignar] = useState("");
  const [horaAsignar, setHoraAsignar] = useState("");
  const [curso, setCurso] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const profesor = JSON.parse(localStorage.getItem("profesor"));


  const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatearHora = (hora) => hora?.slice(0, 5);

  const formatearNombre = (nombreCompleto) => {
    if (!nombreCompleto) return { nombre: "", apellidos: "" };

    const partes = nombreCompleto.trim().split(" ");

    if (partes.length <= 2) {
      return {
        nombre: partes[0] || "",
        apellidos: partes[1] || "",
      };
    }

    const nombre = partes.slice(0, partes.length - 2).join(" ");
    const apellidos = partes.slice(-2).join(" ");

    return { nombre, apellidos };
  };

  const fetchGuardias = async () => {
    try {
      const res = await API.get("/api/guardias");

      const eventosFormateados = res.data.map((g) => ({
        id: g.id_guardia,
        title: "",
        start: `${formatearFecha(g.fecha)}T${g.hora_inicio}`,
        end: `${formatearFecha(g.fecha)}T${g.hora_fin}`,
        extendedProps: {
          profesor: g.profesor,
          lugar: g.aula || g.espacio,
          hora: `${formatearHora(g.hora_inicio)} - ${formatearHora(
            g.hora_fin
          )}`,
          dni: g.dni
        },
      }));

      setEventos(eventosFormateados);
    } catch (error) {
      console.error("Error cargando guardias:", error);
    }
  };

  const fetchAulas = async () => {
    try {
      const resAulas = await API.get("/api/aulas");
      setAulas(resAulas.data);
    } catch (error) {
      console.error("Error al cargar las aulas");
    }
  };

  const fetchEspacios = async () => {
    try {
      const res = await API.get("/api/espacios");
      setEspacios(res.data);
    } catch (error) {
      console.error("Error al cargar los espacios");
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
    } else {
      fetchGuardias();
      fetchAulas();
      fetchEspacios();
      fetchProfesores();
    }
  }, []);

  const irAFecha = (fecha) => {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.gotoDate(fecha);
  };

  const createGuardia = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/api/guardias", {
        fecha: fecha,
        hora_inicio: horaInicio,
        dni: profesorSeleccionado,
        id_aula: opcion === "aulas" ? aulaSeleccionada : null,
        id_espacio: opcion === "espacios" ? espacioSeleccionado : null,
        curso: curso
      });

      alert(res.data.message);
      setFecha("");
      setHoraInicio("");
      setProfesorSeleccionado("");
      setAulaSeleccionada("");
      setEspacioSeleccionado("");
      setOpcion("");
      setCurso("");
      setMostrarForm(false);
      fetchGuardias();
    } catch (error) {
      alert("ERROR!!! " + error.response?.data?.message);
    }
  };

  const deleteGuardia = async (idGuardia) => {
    try {
      const res = await API.delete(`/api/guardias/${idGuardia}`);
      alert(res.data.message);
      fetchGuardias();
    } catch (error) {
      alert("ERROR!!! " + error.response?.data?.message);
    }
  };

  const asignarGuardia = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put('/api/asignacion-automatica', {
        fecha: fechaAsignar,
        hora_inicio: horaAsignar,
        curso: curso
      });
      alert(res.data.message);
      setFechaAsignar("");
      setHoraAsignar("");
      setCurso("");
      fetchGuardias();
    } catch (error) {
      alert("ERROR!!! " + error.response?.data?.message)
    }
  }

  const espacio = espacios.find(
    e => e.id_espacio.toString() === espacioSeleccionado
  );

  const deshabilitarCurso = espacio && (
    espacio.nombre === "SALA PROFESORES" ||
    espacio.nombre === "PASILLOS" ||
    espacio.nombre === "PATIO"
  )


  return (
    <div className={styles.body}>
      <div className="calendario">
        <input
          className={styles.inputDate}
          type="date"
          onChange={(e) => irAFecha(e.target.value)}
          style={{ marginBottom: "10px" }}
        />

        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridDay"
          weekends={false}
          slotMinTime="08:15:00"
          slotMaxTime="15:00:00"
          slotDuration="00:05:00"
          slotEventOverlap={false}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={eventos}
          eventContent={(info) => {
            const { profesor, lugar, hora } = info.event.extendedProps;
            const { nombre, apellidos } = formatearNombre(profesor);

            return (
              <div style={{ fontSize: "11px" }}>
                <div>
                  <b>{lugar}</b>
                </div>
                <div>{nombre}</div>
                <div>{apellidos}</div>
                <div>{hora}</div>
              </div>
            );
          }}
          eventTimeFormat={{
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }}
          eventClick={(info) => {
            const id = info.event.id;
            const dniEvento = info.event.extendedProps.dni;

            const esAdmin = user?.rol === 'ADMIN';
            const esDirector = profesor?.ocupacion === 'DIRECTOR';
            const esSuya = profesor?.dni === dniEvento;

            if (!esAdmin && !esDirector && !esSuya) {
              alert('Solo puedes acceder a tus guardias');
              return;
            }

            if (esAdmin) {
              const confirmarEditar = window.confirm(
                "Aceptar = Modificar\nCancelar = Eliminar"
              );

              if (confirmarEditar) {
                localStorage.setItem("idGuardia", JSON.stringify(id));
                navigate("/modificarGuardia");
              } else {
                const borrar = window.confirm("¿Eliminar guardia?");
                if (borrar) deleteGuardia(id);
              }
              return;
            }

            localStorage.setItem("idGuardia", JSON.stringify(id));
            navigate("/modificarGuardia");

          }}
          eventDidMount={(info) => {
            const dniEvento = info.event.extendedProps.dni;

            const esAdmin = user?.rol === 'ADMIN';
            const esDirector = profesor?.ocupacion === 'DIRECTOR';
            const esSuya = profesor?.dni === dniEvento;

            if (!esAdmin && !esDirector && !esSuya) {
              info.el.classList.add("bloqueado");
            } else {
              info.el.classList.add("no-bloqueado");
            }
          }}
        />


      </div>
      {profesor?.ocupacion === 'DIRECTOR' &&
        <div className={styles.formDiv}>
          <ToggleForm
            visible={mostrarFormAsignar}
            setVisible={setMostrarFormAsignar}
            textoAbrir="Asignar Curso"
            textoCerrar="Cerrar Formulario"
          />

          {mostrarFormAsignar && (
            <div className={styles.createForm}>

              <form onSubmit={asignarGuardia}>

                <input
                  className={styles.input}
                  type="date"
                  value={fechaAsignar}
                  onChange={(e) => setFechaAsignar(e.target.value)}
                  required
                />

                <select
                  className={styles.input}
                  value={horaAsignar}
                  onChange={(e) => setHoraAsignar(e.target.value)}
                  required
                >
                  <option value="">Seleccione una hora de inicio</option>
                  <option value="08:15">08:15</option>
                  <option value="09:15">09:15</option>
                  <option value="10:15">10:15</option>
                  <option value="11:45">11:45</option>
                  <option value="12:45">12:45</option>
                  <option value="13:45">13:45</option>
                </select>

                <select
                  className={styles.input}
                  value={curso}
                  onChange={(e) => {
                    setCurso(e.target.value);
                  }}
                >
                  <option value="">Selecciona un curso</option>
                  {aulas.map((aula) => (
                    <option key={aula.curso} value={aula.curso}>
                      {aula.curso}
                    </option>
                  ))}
                </select>
                <button className={styles.button} type="submit">
                  Asignar Curso
                </button>
              </form>
            </div>
          )}
        </div>
      }
      {user?.rol === 'ADMIN' &&
        <div className={styles.formDiv}>
          <ToggleForm
            visible={mostrarForm}
            setVisible={setMostrarForm}
            textoAbrir="Crear Guardia"
            textoCerrar="Cerrar Formulario"
          />

          <ToggleForm
            visible={mostrarFormAsignar}
            setVisible={setMostrarFormAsignar}
            textoAbrir="Asignar Curso"
            textoCerrar="Cerrar Formulario"
          />

          {mostrarFormAsignar && (
            <div className={styles.createForm}>

              <form onSubmit={asignarGuardia}>

                <input
                  className={styles.input}
                  type="date"
                  value={fechaAsignar}
                  onChange={(e) => setFechaAsignar(e.target.value)}
                  required
                />

                <select
                  className={styles.input}
                  value={horaAsignar}
                  onChange={(e) => setHoraAsignar(e.target.value)}
                  required
                >
                  <option value="">Seleccione una hora de inicio</option>
                  <option value="08:15">08:15</option>
                  <option value="09:15">09:15</option>
                  <option value="10:15">10:15</option>
                  <option value="11:45">11:45</option>
                  <option value="12:45">12:45</option>
                  <option value="13:45">13:45</option>
                </select>

                <select
                  className={styles.input}
                  value={curso}
                  onChange={(e) => {
                    setCurso(e.target.value);
                  }}
                >
                  <option value="">Selecciona un curso</option>
                  {aulas.map((aula) => (
                    <option key={aula.curso} value={aula.curso}>
                      {aula.curso}
                    </option>
                  ))}
                </select>
                <button className={styles.button} type="submit">
                  Asignar Curso
                </button>
              </form>
            </div>
          )}




          {mostrarForm && (
            <div className={styles.createForm}>
              <form onSubmit={createGuardia}>
                <input
                  className={styles.input}
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  required
                />

                <select
                  className={styles.input}
                  value={horaInicio}
                  onChange={(e) => setHoraInicio(e.target.value)}
                  required
                >
                  <option value="">Seleccione una hora de inicio</option>
                  <option value="08:15">08:15</option>
                  <option value="09:15">09:15</option>
                  <option value="10:15">10:15</option>
                  <option value="11:15">11:15</option>
                  <option value="11:45">11:45</option>
                  <option value="12:45">12:45</option>
                  <option value="13:45">13:45</option>
                </select>

                <select
                  className={styles.input}
                  value={profesorSeleccionado}
                  onChange={(e) => setProfesorSeleccionado(e.target.value)}
                  required
                >
                  <option value="">Seleccione un profesor</option>
                  {profesores.map((profesor) => (
                    <option key={profesor.dni} value={profesor.dni}>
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
                      setAulaSeleccionada(idAula);
                      setEspacioSeleccionado("");

                      const aula = aulas.find(a => a.id_aula.toString() === idAula);

                      if (aula) {
                        setCurso(aula.curso);
                      } else {
                        setCurso("");
                      }
                    }}
                  >
                    <option value="">Selecciona un aula</option>
                    {aulas.map((aula) => (
                      <option key={aula.id_aula} value={aula.id_aula}>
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
                      const idEspacio = e.target.value;

                      setEspacioSeleccionado(idEspacio);
                      setAulaSeleccionada("");

                      const espacio = espacios.find(
                        esp => esp.id_espacio.toString() === idEspacio
                      );

                      if (espacio?.nombre === "SALA PROFESORES" || espacio?.nombre === "PATIO" || espacio?.nombre === "PASILLOS") {
                        setCurso("");
                      }
                    }}
                  >
                    <option value="">Selecciona un espacio</option>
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
                <br />
                <select
                  className={styles.input}
                  value={curso}
                  onChange={(e) => {
                    setCurso(e.target.value);
                  }}
                  disabled={deshabilitarCurso}
                >
                  <option value="">Selecciona un curso</option>
                  {aulas.map((aula) => (
                    <option key={aula.curso} value={aula.curso}>
                      {aula.curso}
                    </option>
                  ))}
                </select>
                <button className={styles.button} type="submit">
                  Crear Guardia
                </button>
              </form>
            </div>
          )}
        </div>
      }

      <div className={styles.buttons}>
        <MenuButton texto="Volver al Menu" />
        <LogoutButton />
      </div>

    </div>
  );
}

export default Guardias;