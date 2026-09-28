import { useEffect, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import esLocale from "@fullcalendar/core/locales/es";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import ToggleForm from "../components/toggleForm";
import MenuButton from "../components/menuButton";
import LogoutButton from "../components/Logout";
import styles from "../components/guardias.module.css";
import "../components/guardias.css";
import Swal from "sweetalert2";


function Guardias() {
  const [eventos, setEventos] = useState([]);
  const navigate = useNavigate();
  const calendarRef = useRef(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mostrarFormAsignar, setMostrarFormAsignar] = useState(false);
  const [mostrarFormInforme, setMostrarFormInforme] = useState(false);
  const [mostrarFormPuntuacion, setMostrarFormPuntuacion] = useState(false);
  const [fechaInformeDia, setFechaInformeDia] = useState("");
  const [opcion, setOpcion] = useState("");
  const [opcionInforme, setOpcionInforme] = useState("")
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
  const [intervaloFecha, setIntervaloFecha] = useState("");
  const [guardandoCurso, setGuardandoCurso] = useState(false);

  const [tramosPreview, setTramosPreview] = useState([]);
  const [mostrarPreview, setMostrarPreview] = useState(false);
  const [tramoSeleccionado, setTramoSeleccionado] = useState(null);
  const [busquedaProfesor, setBusquedaProfesor] = useState("");







  const fechaInicioCurso = new Date('2025-09-15');
  const fechaFinPrimerTrimestre = new Date('2025-12-19');
  const fechaInicioSegundoTrimestre = new Date('2026-01-08');
  const fechaFinSegundoTrimestre = new Date('2026-03-27');
  const fechaInicioTercerTrimestre = new Date('2026-04-06');
  const fechaFinCurso = new Date('2026-06-22');
  const fechasVacaciones = [new Date('2025-10-13'), new Date('2025-12-08'), new Date('2026-03-02'), new Date('2026-05-01')];
  const horasInicio = ['08:15', '09:15', '10:15', '11:15', '11:45', '12:45', '13:45'];
  const horasFin = {
    '08:15': '09:15',
    '09:15': '10:15',
    '10:15': '11:15',
    '11:15': '11:45',
    '11:45': '12:45',
    '12:45': '13:45',
    '13:45': '14:45'
  };
  const tramosHorario = {
    '08:15': 'Primera Hora',
    '09:15': 'Segunda Hora',
    '10:15': 'Tercera Hora',
    '11:15': 'Recreo',
    '11:45': 'Cuarta Hora',
    '12:45': 'Quinta Hora',
    '13:45': 'Sexta Hora'
  };

  const user = JSON.parse(localStorage.getItem("user"));
  const profesor = JSON.parse(localStorage.getItem("profesor"));





  const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    const anyo = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");

    return `${anyo}-${mes}-${dia}`;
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
          hora: `${formatearHora(g.hora_inicio)}`,
          dni: g.dni
        },
      }));

      setEventos(eventosFormateados);

    } catch (error) {
      console.error("Error cargando guardias:", error);
    }
  };

  const deshabilitarGenerarReparto = () => {
    return eventos.length > 0;
  }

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

      Swal.fire({
        icon: "success",
        title: "Guardia Creada",
        text: "La guardia se ha creado correctamente."
      });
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
      Swal.fire({
        icon: "error",
        title: "ERROR!!!",
        text: error.response?.data?.message
      });
    }
  };

  const crearOrganizacionInicial = () => {

    const fecha = new Date(fechaInicioCurso);

    const tramos = [];

    for (let dia = 0; dia < 5; dia++) {

      horasInicio.forEach(horaInicio => {

        tramos.push({
          fecha: new Date(fecha),
          hora_inicio: horaInicio,
          hora_fin: horasFin[horaInicio],
          profesores: []
        });

      });

      fecha.setDate(fecha.getDate() + 1);
    }

    return tramos;
  };

  const generarPreview = () => {

    const organizacion = crearOrganizacionInicial();

    setTramosPreview(organizacion);

    setMostrarPreview(true);
  };

  const profesorTieneOtraGuardiaEseDia = (
    dni,
    fecha,
    indiceTramo
  ) => {

    return tramosPreview.some((tramo, index) => {

      // No comprobamos el propio tramo
      if (index === indiceTramo) {
        return false;
      }

      const mismaFecha =
        new Date(tramo.fecha).toDateString() ===
        new Date(fecha).toDateString();

      return (
        mismaFecha &&
        tramo.profesores.includes(dni)
      );

    });
  };

  const añadirProfesor = (indiceTramo, dni) => {

    if (!dni) {
      return;
    }

    const tramo = tramosPreview[indiceTramo];

    const yaTieneGuardia =
      profesorTieneOtraGuardiaEseDia(
        dni,
        tramo.fecha,
        indiceTramo
      );

    if (yaTieneGuardia) {

      Swal.fire({
        icon: "warning",
        title: "Profesor ya asignado",
        text: "Este profesor ya tiene una guardia ese día."
      });

      return;
    }

    setTramosPreview(prev => {

      const copia = [...prev];

      const profesoresActuales =
        copia[indiceTramo].profesores;

      // Evitar duplicados
      if (profesoresActuales.includes(dni)) {
        return prev;
      }

      copia[indiceTramo] = {
        ...copia[indiceTramo],

        profesores: [
          ...profesoresActuales,
          dni
        ]
      };

      return copia;
    });
  };

  const eliminarProfesor = (indiceTramo, dni) => {

    setTramosPreview(prev => {

      const copia = [...prev];

      copia[indiceTramo] = {
        ...copia[indiceTramo],

        profesores:
          copia[indiceTramo].profesores.filter(
            profesorDni => profesorDni !== dni
          )
      };

      return copia;
    });
  };

  const cambiarPuntuación = async (e) => {
    e.preventDefault();
    Swal.fire({
        icon: "success",
        title: "Puntuación modificada",
        text: "La puntuación se ha modificado correctamente"
      });
  } 


  const deleteGuardia = async (idGuardia) => {
    try {
      const res = await API.delete(`/api/guardias/${idGuardia}`);
      Swal.fire({
        icon: "success",
        title: "Guardia eliminada",
        text: "La guardia se ha eliminado correctamente."
      });
      fetchGuardias();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "ERROR!!!",
        text: error.response?.data?.message
      });
    }
  };

  const generarInforme = async (e) => {
    e.preventDefault();
    try {
      if (opcionInforme === "Dia") {
        const res = await API.get("/api/informesDia", {
          params: {
            fecha: fechaInformeDia
          },
          responseType: "blob"
        });
        const blob = new Blob([res.data], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `informe-${fechaInformeDia}.pdf`;
        a.click();

        window.URL.revokeObjectURL(url);
        Swal.fire({
          icon: "success",
          title: "Informe de Guardias Generado",
          text: "El informe se ha generado correctamente"
        });
        setFechaInformeDia("")
      } else {
        const intervalo = JSON.parse(intervaloFecha);
        const res = await API.get("/api/informesIntervalo", {
          params: {
            fechaInicio: intervalo.fecha_inicio,
            fechaFin: intervalo.fecha_fin
          },
          responseType: "blob"
        });
        const blob = new Blob([res.data], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `informe-${intervalo.fecha_inicio}-${intervalo.fecha_fin}.pdf`;
        a.click();

        window.URL.revokeObjectURL(url);
        Swal.fire({
          icon: "success",
          title: "Informe de Guardias Generado",
          text: "El informe se ha generado correctamente"
        });
        setIntervaloFecha("");
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "ERROR!!!",
        text: error.response?.data?.message || "No se pudo generar el informe"
      });
    }
  }

  const asignarGuardia = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put('/api/asignacion-automatica', {
        fecha: fechaAsignar,
        hora_inicio: horaAsignar,
        curso: curso
      });
      Swal.fire({
        icon: "success",
        title: "Curso asignado",
        text: "El curso se ha asignado correctamente"
      });
      setFechaAsignar("");
      setHoraAsignar("");
      setCurso("");
      fetchGuardias();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "ERROR!!!",
        text: error.response?.data?.message
      });
    }
  }


  const esDiaLectivo = (fecha) => {

    const diaSemana = fecha.getDay();


    if (diaSemana === 0 || diaSemana === 6) {
      return false;
    }

    const esFestivo = fechasVacaciones.some(festivo =>
      festivo.getFullYear() === fecha.getFullYear() &&
      festivo.getMonth() === fecha.getMonth() &&
      festivo.getDate() === fecha.getDate()
    );

    if (esFestivo) {
      return false;
    }

    const dentroPrimerTrimestre =
      fecha >= fechaInicioCurso &&
      fecha <= fechaFinPrimerTrimestre;

    const dentroSegundoTrimestre =
      fecha >= fechaInicioSegundoTrimestre &&
      fecha <= fechaFinSegundoTrimestre;

    const dentroTercerTrimestre =
      fecha >= fechaInicioTercerTrimestre &&
      fecha <= fechaFinCurso;

    return (
      dentroPrimerTrimestre ||
      dentroSegundoTrimestre ||
      dentroTercerTrimestre
    );
  };




  const guardarCurso = async (tramos) => {

    console.log("TRAMOS RECIBIDOS:", tramos);
    console.log("¿Es array?", Array.isArray(tramos));

    setGuardandoCurso(true);

    try {

      // Copiamos los tramos para no modificar el estado de React
      let semana = tramos.map(tramo => ({
        ...tramo,
        fecha: new Date(tramo.fecha),
        profesores: [...tramo.profesores]
      }));

      const todasLasGuardias = [];

      while (
        semana.length > 0 &&
        semana[0].fecha < fechaFinCurso
      ) {

        // Recorrer cada tramo de la semana
        for (const tramo of semana) {

          // Comprobar que el día es lectivo
          if (!esDiaLectivo(tramo.fecha)) {
            continue;
          }

          // Crear una guardia por cada profesor seleccionado
          for (const dni of tramo.profesores) {

            todasLasGuardias.push({

              fecha: formatearFecha(tramo.fecha),

              hora_inicio: tramo.hora_inicio,

              hora_fin: tramo.hora_fin,

              dni: dni,

              id_aula: null,

              id_espacio: "4",

              curso: curso

            });
          }
        }

        // Pasar toda la semana 7 días hacia adelante
        semana = semana.map(tramo => ({

          ...tramo,

          fecha: new Date(
            tramo.fecha.getTime() +
            7 * 24 * 60 * 60 * 1000
          )

        }));
      }


      console.log(
        "Guardias que se van a guardar:",
        todasLasGuardias.length
      );

      console.log(
        todasLasGuardias
      );


      // Enviar todas las guardias al backend
      await API.post(
        "/api/curso",
        {
          guardias: todasLasGuardias
        }
      );


      // Actualizar calendario
      await fetchGuardias();


      // Cerrar preview
      setMostrarPreview(false);


      // Mensaje de éxito
      Swal.fire({
        icon: "success",
        title: "Curso guardado",
        text: `Se han guardado ${todasLasGuardias.length} guardias correctamente.`
      });


    } catch (error) {

      console.error(
        "Error al guardar el curso:",
        error
      );

      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.message ||
          "Ha ocurrido un error al guardar las guardias."
      });

    } finally {

      setGuardandoCurso(false);

    }
  };



  const cerrarPreview = () => {
    setMostrarPreview(false);
  };




  const cerrarTodos = () => {
    setMostrarForm(false);
    setMostrarFormAsignar(false);
    setMostrarFormInforme(false);
    setMostrarFormPuntuacion(false)
  }
  const abrirCrear = () => {
    if (!mostrarForm) {
      cerrarTodos();
      setMostrarForm(true);
    } else {
      cerrarTodos();
    }

  }

  const abrirPuntuacion = () => {
    if(!mostrarFormPuntuacion){
      cerrarTodos();
      setMostrarFormPuntuacion(true);
    }else{
      cerrarTodos();
    }
  }

  const abrirAsignar = () => {
    if (!mostrarFormAsignar) {
      cerrarTodos();
      setMostrarFormAsignar(true);
    } else {
      cerrarTodos();
    }

  }

  const abrirInformeDia = () => {
    if (!mostrarFormInforme) {
      cerrarTodos();
      setMostrarFormInforme(true);
    } else {
      cerrarTodos();
    }
  }


  useEffect(() => {
    if (horaInicio === "11:15") {
      setAulaSeleccionada("");
      setCurso("");
      setOpcion("espacios");
    }
  }, [horaInicio]);

  {
    guardandoCurso && (
      <div className="pantallaCarga">

        <div className="cajaCarga">

          <div className="spinner"></div>

          <h2>Guardando curso...</h2>

          <p>
            Se están generando las guardias de todas
            las semanas lectivas.
          </p>

          <p>
            No cierres esta ventana.
          </p>

        </div>

      </div>
    )
  }



  const PreviewReparto = ({
    tramos,
    profesores,
    añadirProfesor,
    eliminarProfesor,
    profesorTieneOtraGuardiaEseDia,
    onNuevoReparto,
    onGuardar,
    onCerrar
  }) => {



    return (

      <div className="modalFondo">

        <div className="modalPreview">

          <div className="modalHeader">

            <h2>
              Organización semanal
            </h2>

            <button
              className="cerrarModal"
              onClick={onCerrar}
            >
              Cerrar
            </button>

          </div>

          <div className="contenidoPreview">

            {tramos.map((tramo, index) => (

              <div
                className="tramoPreview"
                key={index}
              >

                <div className="tramoHeader">

                  <h3>
                    {tramo.fecha.toLocaleDateString()}
                  </h3>

                  <strong>
                    {tramosHorario[tramo.hora_inicio]}

                  </strong>

                </div>


                <div className="profesoresSeleccionados">

                  {tramo.profesores.map(dni => {

                    const profesor =
                      profesores.find(
                        p => p.dni === dni
                      );

                    return (

                      <div
                        className="profesorSeleccionado"
                        key={dni}
                      >

                        <span>
                          {profesor?.nombre || dni}
                        </span>

                        <button
                          onClick={() =>
                            eliminarProfesor(
                              index,
                              dni
                            )
                          }
                        >
                          ×
                        </button>

                      </div>

                    );

                  })}

                </div>


                <button
                  className="btnAñadirProfesor"
                  onClick={() => {

                    setTramoSeleccionado(index);

                    setBusquedaProfesor("");

                  }}
                >
                  + Añadir profesor
                </button>

              </div>

            ))}

          </div>


          <div className="modalFooter">

            <button
              className="btnNuevo"
              onClick={onNuevoReparto}
            >
              Nuevo reparto
            </button>

            <button
              className="btnGuardar"
              onClick={onGuardar}
            >
              Guardar curso completo
            </button>

          </div>




          {tramoSeleccionado !== null && (

            <div className="selectorFondo">

              <div className="selectorProfesores">

                <div className="selectorHeader">

                  <div>
                    <h3>
                      Seleccionar profesores
                    </h3>


                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setTramoSeleccionado(null)
                    }
                  >
                    ×
                  </button>

                </div>


                {/* BUSCADOR */}

                <input
                  type="text"
                  placeholder="Buscar profesor..."
                  value={busquedaProfesor}
                  onChange={e =>
                    setBusquedaProfesor(e.target.value)
                  }
                />


                {/* CONTADOR */}

                <div className="contadorProfesores">


                  {
                    tramos[
                      tramoSeleccionado
                    ].profesores.length
                  }

                  {" profesores seleccionados"}

                </div>


                {/* LISTA */}

                <div className="listaProfesores">

                  {profesores
                    .filter(profesor =>
                      `${profesor.nombre} ${profesor.dni}`
                        .toLowerCase()
                        .includes(
                          busquedaProfesor.toLowerCase()
                        )
                    )
                    .map(profesor => {

                      const tramo =
                        tramos[tramoSeleccionado];

                      const seleccionado =
                        tramo.profesores.includes(
                          profesor.dni
                        );

                      const tieneOtraGuardia =
                        profesorTieneOtraGuardiaEseDia(
                          profesor.dni,
                          tramo.fecha,
                          tramoSeleccionado
                        );


                      return (

                        <div
                          key={profesor.dni}

                          className={
                            `profesorOpcion ${tieneOtraGuardia
                              ? "profesorDeshabilitado"
                              : ""
                            } ${seleccionado
                              ? "profesorSeleccionadoOpcion"
                              : ""
                            }`
                          }

                          onClick={() => {

                            if (tieneOtraGuardia) {
                              return;
                            }

                            if (seleccionado) {

                              eliminarProfesor(
                                tramoSeleccionado,
                                profesor.dni
                              );

                            } else {

                              añadirProfesor(
                                tramoSeleccionado,
                                profesor.dni
                              );

                            }

                          }}
                        >

                          <input
                            type="checkbox"
                            checked={seleccionado}
                            disabled={tieneOtraGuardia}
                            readOnly
                          />

                          <span>
                            {profesor.nombre}
                          </span>


                          {tieneOtraGuardia && (

                            <small>
                              Ya tiene guardia ese día
                            </small>

                          )}

                        </div>

                      );

                    })}

                </div>


                {/* BOTÓN ACEPTAR */}

                <button
                  type="button"
                  className="btnAceptarProfesores"
                  onClick={() =>
                    setTramoSeleccionado(null)
                  }
                >
                  Aceptar selección
                </button>

              </div>

            </div>

          )}

        </div>

      </div>

    );
  };

  const agruparGuardiasPorDia = (guardias) => {

    const grupos = {};

    guardias.forEach(guardia => {

      const fecha =
        new Date(guardia.fecha)
          .toLocaleDateString("es-ES");

      if (!grupos[fecha]) {
        grupos[fecha] = [];
      }

      grupos[fecha].push(guardia);
    });

    return grupos;
  };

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
          initialView="timeGridWeek"
          initialDate={fechaInicioCurso}
          locale={esLocale}
          slotMinTime="08:15:00"
          slotMaxTime="15:00:00"
          slotDuration="00:05:00"
          weekends={false}
          slotLabelFormat={() => ""}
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
                <div>{tramosHorario[hora]}</div>
              </div>
            );
          }}
          eventClick={(info) => {
            const id = info.event.id;
            const dniEvento = info.event.extendedProps.dni;

            const esAdmin = user?.rol === 'ADMIN';
            const esDirector = profesor?.ocupacion === 'DIRECTOR';
            const esSuya = profesor?.dni === dniEvento;

            if (!esAdmin && !esDirector && !esSuya) {
              Swal.fire({
                icon: "warning",
                title: "Acceso denegado",
                text: "Solo puedes acceder a tus guardias"
              });
              return;
            }

            if (esAdmin) {

              Swal.fire({
                title: "¿Qué quieres hacer?",
                text: "Selecciona una opción para esta guardia",
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Modificar",
                cancelButtonText: "Eliminar",
                reverseButtons: true
              }).then((result) => {

                if (result.isConfirmed) {


                  localStorage.setItem("idGuardia", JSON.stringify(id));
                  navigate("/modificarGuardia");

                } else if (result.dismiss === Swal.DismissReason.cancel) {


                  Swal.fire({
                    title: "¿Eliminar guardia?",
                    text: "Esta acción no se puede deshacer.",
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonText: "Sí, eliminar",
                    cancelButtonText: "Cancelar",
                    confirmButtonColor: "#d33"
                  }).then((confirmacion) => {

                    if (confirmacion.isConfirmed) {
                      deleteGuardia(id);
                    }

                  });
                }
              });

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
            setVisible={abrirAsignar}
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
                  <option value="">Seleccione una hora</option>
                  <option value="08:15">{tramosHorario["08:15"]}</option>
                  <option value="09:15">{tramosHorario["09:15"]}</option>
                  <option value="10:15">{tramosHorario["10:15"]}</option>
                  <option value="11:45">{tramosHorario["11:45"]}</option>
                  <option value="12:45">{tramosHorario["12:45"]}</option>
                  <option value="13:45">{tramosHorario["13:45"]}</option>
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
            setVisible={abrirCrear}
            textoAbrir="Crear Guardia"
            textoCerrar="Cerrar Formulario"
          />

          <ToggleForm
            visible={mostrarFormAsignar}
            setVisible={abrirAsignar}
            textoAbrir="Asignar Curso"
            textoCerrar="Cerrar Formulario"
          />

          <ToggleForm
            visible={mostrarFormInforme}
            setVisible={abrirInformeDia}
            textoAbrir="Generar informe"
            textoCerrar="Cerrar Formulario"
          />

          <ToggleForm
            visible={mostrarFormPuntuacion}
            setVisible={abrirPuntuacion}
            textoAbrir="Cambiar puntuacion"
            textoCerrar="Cerrar Formulario"
          />

          <button
            className={styles.button}
            type="button"
            onClick={generarPreview}
            disabled={deshabilitarGenerarReparto()}
          >
            Organizacion Semanal Inicial
          </button>

          {mostrarFormPuntuacion && (
            <div className={styles.createForm}>
              <form onSubmit={cambiarPuntuación}>
                <label for="eso">ESO</label>
                <input
                  type="number"
                  id="eso"
                  className={styles.input}
                />
                <label for="bach">Bachillerato</label>
                <input
                  type="number"
                  id="bach"
                  className={styles.input}
                />
                <label for="fp">Ciclos Formativos</label>
                <input
                  type="number"
                  id="fp"
                  className={styles.input}
                />
                <button className={styles.button} type="submit">
                  Cambiar Puntuación
                </button>

              </form>

            </div>
          )}

          {mostrarPreview && (

            <PreviewReparto
              tramos={tramosPreview}
              profesores={profesores}

              añadirProfesor={añadirProfesor}
              eliminarProfesor={eliminarProfesor}

              profesorTieneOtraGuardiaEseDia={
                profesorTieneOtraGuardiaEseDia
              }

              onNuevoReparto={generarPreview}
              onGuardar={() => guardarCurso(tramosPreview)}
              onCerrar={cerrarPreview}
            />

          )}

          {guardandoCurso && (
            <div className="pantallaCarga">
              <div className="cajaCarga">
                <div className="spinner"></div>

                <h2>Guardando curso...</h2>

                <p>
                  Se están guardando las guardias.
                </p>
              </div>
            </div>
          )}

          {mostrarFormInforme && (
            <div className={styles.createForm}>
              <form onSubmit={generarInforme}>
                <label>
                  <input
                    type="radio"
                    value="Dia"
                    checked={opcionInforme === "Dia"}
                    onChange={(e) => setOpcionInforme(e.target.value)}
                  />
                  Dia
                </label>

                <label>
                  <input
                    type="radio"
                    value="Semana"
                    checked={opcionInforme === "Semana"}
                    onChange={(e) => setOpcionInforme(e.target.value)}
                  />
                  Semana
                </label>

                <label>
                  <input
                    type="radio"
                    value="Mes"
                    checked={opcionInforme === "Mes"}
                    onChange={(e) => setOpcionInforme(e.target.value)}
                  />
                  Mes
                </label>
                {opcionInforme === "Dia" && (
                  <input
                    className={styles.input}
                    type="date"
                    value={fechaInformeDia}
                    onChange={(e) => setFechaInformeDia(e.target.value)}
                    required
                  />
                )}
                {opcionInforme === "Semana" && (
                  <select
                    className={styles.input}
                    value={intervaloFecha}
                    onChange={(e) => setIntervaloFecha(e.target.value)}
                  >
                    <option value="">Seleccione una semana</option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-09-15",
                      fecha_fin: "2025-09-19"
                    })}>
                      Semana 1
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-09-22",
                      fecha_fin: "2025-09-26"
                    })}>
                      Semana 2
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-09-29",
                      fecha_fin: "2025-10-03"
                    })}>
                      Semana 3
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-10-06",
                      fecha_fin: "2025-10-10"
                    })}>
                      Semana 4
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-10-13",
                      fecha_fin: "2025-10-17"
                    })}>
                      Semana 5
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-10-20",
                      fecha_fin: "2025-10-24"
                    })}>
                      Semana 6
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-10-27",
                      fecha_fin: "2025-10-31"
                    })}>
                      Semana 7
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-11-03",
                      fecha_fin: "2025-11-07"
                    })}>
                      Semana 8
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-11-10",
                      fecha_fin: "2025-11-14"
                    })}>
                      Semana 9
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-11-17",
                      fecha_fin: "2025-11-21"
                    })}>
                      Semana 10
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-11-24",
                      fecha_fin: "2025-11-28"
                    })}>
                      Semana 11
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-12-01",
                      fecha_fin: "2025-12-05"
                    })}>
                      Semana 12
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-12-08",
                      fecha_fin: "2025-12-12"
                    })}>
                      Semana 13
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-12-15",
                      fecha_fin: "2025-12-19"
                    })}>
                      Semana 14
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-01-05",
                      fecha_fin: "2026-01-09"
                    })}>
                      Semana 15
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-01-12",
                      fecha_fin: "2026-01-16"
                    })}>
                      Semana 16
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-01-19",
                      fecha_fin: "2026-01-23"
                    })}>
                      Semana 17
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-01-26",
                      fecha_fin: "2026-01-30"
                    })}>
                      Semana 18
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-02-02",
                      fecha_fin: "2026-02-06"
                    })}>
                      Semana 19
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-02-09",
                      fecha_fin: "2026-02-13"
                    })}>
                      Semana 20
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-02-16",
                      fecha_fin: "2026-02-20"
                    })}>
                      Semana 21
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-02-23",
                      fecha_fin: "2026-02-27"
                    })}>
                      Semana 22
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-03-02",
                      fecha_fin: "2026-03-06"
                    })}>
                      Semana 23
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-03-09",
                      fecha_fin: "2026-03-13"
                    })}>
                      Semana 24
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-03-16",
                      fecha_fin: "2026-03-20"
                    })}>
                      Semana 25
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-03-23",
                      fecha_fin: "2026-03-27"
                    })}>
                      Semana 26
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-04-06",
                      fecha_fin: "2026-04-10"
                    })}>
                      Semana 27
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-04-13",
                      fecha_fin: "2026-04-17"
                    })}>
                      Semana 28
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-04-20",
                      fecha_fin: "2026-04-24"
                    })}>
                      Semana 29
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-04-27",
                      fecha_fin: "2026-05-01"
                    })}>
                      Semana 30
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-05-04",
                      fecha_fin: "2026-05-08"
                    })}>
                      Semana 31
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-05-11",
                      fecha_fin: "2026-05-15"
                    })}>
                      Semana 32
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-05-18",
                      fecha_fin: "2026-05-22"
                    })}>
                      Semana 33
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-05-25",
                      fecha_fin: "2026-05-29"
                    })}>
                      Semana 34
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-06-01",
                      fecha_fin: "2026-06-05"
                    })}>
                      Semana 35
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-06-08",
                      fecha_fin: "2026-06-12"
                    })}>
                      Semana 36
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-06-15",
                      fecha_fin: "2026-06-19"
                    })}>
                      Semana 37
                    </option>

                  </select>
                )}
                {opcionInforme === "Mes" && (
                  <select
                    className={styles.input}
                    value={intervaloFecha}
                    onChange={(e) => setIntervaloFecha(e.target.value)}
                  >
                    <option value="">Seleccione un Mes</option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-09-01",
                      fecha_fin: "2025-09-30"
                    })}>
                      Septiembre
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-10-01",
                      fecha_fin: "2025-10-31"
                    })}>
                      Octubre
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-11-01",
                      fecha_fin: "2025-11-30"
                    })}>
                      Noviembre
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2025-12-01",
                      fecha_fin: "2025-12-31"
                    })}>
                      Diciembre
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-01-01",
                      fecha_fin: "2026-01-31"
                    })}>
                      Enero
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-02-01",
                      fecha_fin: "2026-02-29"
                    })}>
                      Febrero
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-03-01",
                      fecha_fin: "2026-03-31"
                    })}>
                      Marzo
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-04-01",
                      fecha_fin: "2026-04-30"
                    })}>
                      Abril
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-05-01",
                      fecha_fin: "2026-05-31"
                    })}>
                      Mayo
                    </option>
                    <option value={JSON.stringify({
                      fecha_inicio: "2026-06-01",
                      fecha_fin: "2026-06-30"
                    })}>
                      Junio
                    </option>
                  </select>
                )}
                <button className={styles.button} type="submit">
                  Generar Informe {opcionInforme}
                </button>


              </form>
            </div>
          )}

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
                  <option value="">Seleccione una hora</option>
                  <option value="08:15">{tramosHorario["08:15"]}</option>
                  <option value="09:15">{tramosHorario["09:15"]}</option>
                  <option value="10:15">{tramosHorario["10:15"]}</option>
                  <option value="11:45">{tramosHorario["11:45"]}</option>
                  <option value="12:45">{tramosHorario["12:45"]}</option>
                  <option value="13:45">{tramosHorario["13:45"]}</option>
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
                  <option value="">Seleccione una hora</option>
                  <option value="08:15">{tramosHorario["08:15"]}</option>
                  <option value="09:15">{tramosHorario["09:15"]}</option>
                  <option value="10:15">{tramosHorario["10:15"]}</option>
                  <option value="11:15">{tramosHorario["11:15"]}</option>
                  <option value="11:45">{tramosHorario["11:45"]}</option>
                  <option value="12:45">{tramosHorario["12:45"]}</option>
                  <option value="13:45">{tramosHorario["13:45"]}</option>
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
                <button className={styles.button} type="submit">
                  Crear Guardia
                </button>
              </form>
            </div>
          )}
        </div>
      }

      <div className={styles.buttons}>
        <LogoutButton />
        {profesor?.ocupacion === "DIRECTOR" &&
          <button
            className={styles.button}
            onClick={() => navigate('/menuGuardiasDirector')}>
            Volver al Menu Guardias
          </button>
        }
        {(user?.rol === "ADMIN" || profesor?.ocupacion === "PROFESOR") &&
          <MenuButton texto="Volver al Menu" />
        }
        
      </div>

    </div >
  );
}

export default Guardias;
