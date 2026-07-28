import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Alert,
    ScrollView
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";
import GuardiasButton from "../components/guardiasButton";

function ModificarGuardia() {
    const navigation = useNavigation();

    const [guardia, setGuardia] = useState({});
    const [aulas, setAulas] = useState([]);
    const [espacios, setEspacios] = useState([]);
    const [profesores, setProfesores] = useState([]);
    const [incidencias, setIncidencias] = useState([]);

    const [mostrarForm, setMostrarForm] = useState(false);
    const [mostrarFormIncidencia, setMostrarFormIncidencia] = useState(false);

    const [hora, setHora] = useState("");
    const [incidencia, setIncidencia] = useState("");

    const [opcion, setOpcion] = useState("");
    const [profesorSeleccionado, setProfesorSeleccionado] = useState("");
    const [aulaSeleccionada, setAulaSeleccionada] = useState("");
    const [espacioSeleccionado, setEspacioSeleccionado] = useState("");

    const [user, setUser] = useState(null);
    const [profesorRegistrado, setProfesorRegistrado] = useState(null);
    const [idGuardia, setIdGuardia] = useState(null);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        const userStorage = await AsyncStorage.getItem("user");
        const profesorStorage = await AsyncStorage.getItem("profesor");
        const idGuardiaStorage = await AsyncStorage.getItem("idGuardia");

        if (!userStorage) {
            navigation.replace("Login");
            return;
        }

        const userParsed = JSON.parse(userStorage);
        const profesorParsed = JSON.parse(profesorStorage);
        const id = JSON.parse(idGuardiaStorage);

        setUser(userParsed);
        setProfesorRegistrado(profesorParsed);
        setIdGuardia(id);

        if (userParsed.rol === "ADMIN") {
            fetchGuardia(id);
            fetchAulas();
            fetchEspacios();
            fetchProfesores();
        } else {
            fetchGuardia(id);
            fetchAulas();
            fetchEspacios();
            fetchProfesores();
            fetchIncidencias(id);


        }



    };
    const esModificable = (f) => {
        const fechaGuardia = new Date(f).toLocaleDateString("sv-SE", {
            timeZone: "Europe/Madrid"
        });

        const hoy = new Date().toLocaleDateString("sv-SE", {
            timeZone: "Europe/Madrid"
        });

        return fechaGuardia >= hoy;
    };
    

    const formatearFecha = (f) =>
        new Date(f).toLocaleDateString();

    const formatearHora = (h) => h?.slice(0, 5);

    const fetchGuardia = async (id) => {
        const res = await API.get(`/api/guardias/${id}`);
        setGuardia(res.data);
    };

    const fetchAulas = async () => {
        const res = await API.get("/api/aulas");
        setAulas(res.data);
    };

    const fetchEspacios = async () => {
        const res = await API.get("/api/espacios");
        setEspacios(res.data);
    };

    const fetchProfesores = async () => {
        const res = await API.get("/api/profesores");
        setProfesores(
            res.data.filter(p => p.ocupacion !== "DIRECTOR")
        );
    };

    const fetchIncidencias = async (id) => {
        const res = await API.get(`/api/incidencias/${id}`);
        setIncidencias(res.data);
    };

    const updateGuardia = async () => {
        try {
            const res = await API.put(`/api/guardias/${idGuardia}`, {
                dni: profesorSeleccionado,
                id_aula: opcion === "aulas" ? aulaSeleccionada : null,
                id_espacio: opcion === "espacios" ? espacioSeleccionado : null,
            });

            Alert.alert("OK", res.data.message);
            fetchGuardia(idGuardia);
        } catch (e) {
            Alert.alert("Error", "No se pudo actualizar");
        }
    };

    const createIncidencia = async () => {
        try {
            const res = await API.post("/api/incidencias", {
                hora,
                id_guardia: idGuardia,
                incidencia,
            });

            Alert.alert("OK", res.data.message);
            setHora("");
            setIncidencia("");
            setMostrarFormIncidencia(false);
            fetchIncidencias(idGuardia);
        } catch {
            Alert.alert("Error", "No se pudo crear");
        }
    };

    const deleteIncidencia = async (id) => {
        await API.delete(`/api/incidencias/${id}`);
        fetchIncidencias(idGuardia);
    };

    const irModificarIncidencia = async (id) => {
        await AsyncStorage.setItem("idIncidencia", JSON.stringify(id));
        navigation.navigate("ModificarIncidencia");
    };
    useEffect(() => {
        if (guardia) {
            setProfesorSeleccionado(guardia.dni || "");
            setAulaSeleccionada(guardia.id_aula || "");
            setEspacioSeleccionado(guardia.id_espacio || "");
            setHora(formatearHora(guardia.hora_inicio));
            setOpcion(guardia.id_aula ? "aulas" : "espacios");
        }
    }, [guardia])

    if (!user) return null;


    if (profesorRegistrado?.ocupacion === "PROFESOR") {
        return (
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView style={styles.container}>

                    <Text style={styles.title}>Modificar Guardia</Text>

                    <View style={styles.row}>
                        <Text style={styles.cell}>Fecha: {formatearFecha(guardia.fecha)}</Text>
                        <Text style={styles.cell}>Inicio: {formatearHora(guardia.hora_inicio)}</Text>
                        <Text style={styles.cell}>Fin: {formatearHora(guardia.hora_fin)}</Text>
                        <Text style={styles.cell}>Profesor: {guardia.profesor}</Text>
                        <Text style={styles.cell}>Lugar: {guardia.aula || guardia.espacio}</Text>
                    </View>


                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => setMostrarForm(!mostrarForm)}
                    >
                        <Text style={styles.buttonText}>
                            {mostrarForm ? "Cerrar" : "Modificar"}
                        </Text>
                    </TouchableOpacity>


                    {mostrarForm && (
                        <View style={styles.form}>

                            <Text style={styles.subtitle}>Editar Guardia</Text>

                            <Picker
                                selectedValue={
                                    profesorSeleccionado
                                }
                                onValueChange={
                                    setProfesorSeleccionado
                                }
                                enabled={false}

                            >
                                <Picker.Item
                                    label="Profesor"
                                    value=""

                                />

                                {profesores.map(
                                    (p) => (
                                        <Picker.Item
                                            key={p.dni}
                                            label={
                                                p.nombre
                                            }
                                            value={
                                                p.dni
                                            }
                                        />
                                    )
                                )}

                            </Picker>


                            <Picker
                                selectedValue={
                                    opcion
                                }
                                onValueChange={
                                    setOpcion
                                }
                                enabled={esModificable(guardia.fecha)}
                            >
                                <Picker.Item
                                    label="Lugar"
                                    value=""
                                />
                                <Picker.Item
                                    label="Aulas"
                                    value="aulas"
                                />
                                <Picker.Item
                                    label="Espacios"
                                    value="espacios"
                                />
                                
                            </Picker>

                            {opcion === "aulas" && (
                                <Picker
                                    selectedValue={
                                        aulaSeleccionada
                                    }
                                    onValueChange={
                                        setAulaSeleccionada
                                    }
                                    enabled={esModificable(guardia.fecha)}
                                >
                                    <Picker.Item
                                        label="Aula"
                                        value=""
                                    />

                                    {aulas.map(
                                        (a) => (
                                            <Picker.Item
                                                key={
                                                    a.id_aula
                                                }
                                                label={
                                                    a.curso
                                                }
                                                value={
                                                    a.id_aula
                                                }
                                            />
                                        )
                                    )}
                                </Picker>
                            )}

                            {opcion ===
                                "espacios" && (
                                    <Picker
                                        selectedValue={
                                            espacioSeleccionado
                                        }
                                        onValueChange={
                                            setEspacioSeleccionado
                                        }
                                        enabled={esModificable(guardia.fecha)}
                                    >
                                        <Picker.Item
                                            label="Espacio"
                                            value=""
                                        />

                                        {espacios.map(
                                            (e) => (
                                                <Picker.Item
                                                    key={
                                                        e.id_espacio
                                                    }
                                                    label={
                                                        e.nombre
                                                    }
                                                    value={
                                                        e.id_espacio
                                                    }
                                                />
                                            )
                                        )}
                                    </Picker>
                                )}

                            <TouchableOpacity style={styles.button} onPress={updateGuardia} disabled={!esModificable(guardia.fecha)}>
                                <Text style={styles.buttonText}>Guardar</Text>
                            </TouchableOpacity>
                        </View>
                    )}



                    {incidencias.length > 0 && (
                        <>
                            <Text style={styles.subtitle}>Incidencias</Text>

                            {incidencias.map((item) => (
                                <View key={item.id_incidencias} style={styles.row}>
                                    <Text>{formatearHora(item.hora)}</Text>
                                    <Text>{item.incidencia}</Text>

                                    <View style={{ flexDirection: "row", gap: 10 }}>
                                        <TouchableOpacity onPress={() => irModificarIncidencia(item.id_incidencias)} disabled={!esModificable(guardia.fecha)}>
                                            <Text>Modificar</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity onPress={() => deleteIncidencia(item.id_incidencias)} disabled={!esModificable(guardia.fecha)}>
                                            <Text>Eliminar</Text>
                                        </TouchableOpacity>
                                    </View>

                                </View>
                            ))}
                        </>
                    )}
                    <>
                        <TouchableOpacity
                            style={styles.button}
                            onPress={() => setMostrarFormIncidencia(!mostrarFormIncidencia)}
                        >
                            <Text style={styles.buttonText}>
                                {mostrarFormIncidencia ? "Cerrar" : "Añadir incidencia"}
                            </Text>
                        </TouchableOpacity>

                        {mostrarFormIncidencia && (
                            <View style={styles.form}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Hora"
                                    value={hora}
                                    onChangeText={setHora}
                                    editable={esModificable(guardia.fecha)}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Incidencia"
                                    value={incidencia}
                                    onChangeText={setIncidencia}
                                    multiline
                                    editable={esModificable(guardia.fecha)}
                                />

                                <TouchableOpacity style={styles.button} onPress={createIncidencia} disabled={!esModificable(guardia.fecha)}>
                                    <Text style={styles.buttonText}>Crear</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </>

                    <GuardiasButton texto="Volver al Calendario" />
                    <LogoutButton />

                </ScrollView>
            </SafeAreaView>
        );

    } else {
        return (

            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView style={styles.container}>

                    <Text style={styles.title}>Modificar Guardia</Text>

                    <View style={styles.row}>
                        <Text style={styles.cell}>Fecha: {formatearFecha(guardia.fecha)}</Text>
                        <Text style={styles.cell}>Inicio: {formatearHora(guardia.hora_inicio)}</Text>
                        <Text style={styles.cell}>Fin: {formatearHora(guardia.hora_fin)}</Text>
                        <Text style={styles.cell}>Profesor: {guardia.profesor}</Text>
                        <Text style={styles.cell}>Lugar: {guardia.aula || guardia.espacio}</Text>
                    </View>


                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => setMostrarForm(!mostrarForm)}
                    >
                        <Text style={styles.buttonText}>
                            {mostrarForm ? "Cerrar" : "Modificar"}
                        </Text>
                    </TouchableOpacity>


                    {mostrarForm && (
                        <View style={styles.form}>

                            <Text style={styles.subtitle}>Editar Guardia</Text>

                            <Picker
                                selectedValue={
                                    profesorSeleccionado
                                }
                                onValueChange={
                                    setProfesorSeleccionado
                                }
                                enabled={esModificable(guardia.fecha)}
                            >
                                <Picker.Item
                                    label="Profesor"
                                    value=""

                                />

                                {profesores.map(
                                    (p) => (
                                        <Picker.Item
                                            key={p.dni}
                                            label={
                                                p.nombre
                                            }
                                            value={
                                                p.dni
                                            }
                                        />
                                    )
                                )}

                            </Picker>


                            <Picker
                                selectedValue={
                                    opcion
                                }
                                onValueChange={
                                    setOpcion
                                }
                                enabled={esModificable(guardia.fecha)}
                            >
                                <Picker.Item
                                    label="Lugar"
                                    value=""
                                />
                                <Picker.Item
                                    label="Aulas"
                                    value="aulas"
                                />
                                <Picker.Item
                                    label="Espacios"
                                    value="espacios"
                                />
                            </Picker>

                            {opcion === "aulas" && (
                                <Picker
                                    selectedValue={
                                        aulaSeleccionada
                                    }
                                    onValueChange={
                                        setAulaSeleccionada
                                    }
                                    enabled={esModificable(guardia.fecha)}
                                >
                                    <Picker.Item
                                        label="Aula"
                                        value=""
                                    />

                                    {aulas.map(
                                        (a) => (
                                            <Picker.Item
                                                key={
                                                    a.id_aula
                                                }
                                                label={
                                                    a.curso
                                                }
                                                value={
                                                    a.id_aula
                                                }
                                            />
                                        )
                                    )}
                                </Picker>
                            )}

                            {opcion ===
                                "espacios" && (
                                    <Picker
                                        selectedValue={
                                            espacioSeleccionado
                                        }
                                        onValueChange={
                                            setEspacioSeleccionado
                                        }
                                        enabled={esModificable(guardia.fecha)}
                                    >
                                        <Picker.Item
                                            label="Espacio"
                                            value=""
                                        />

                                        {espacios.map(
                                            (e) => (
                                                <Picker.Item
                                                    key={
                                                        e.id_espacio
                                                    }
                                                    label={
                                                        e.nombre
                                                    }
                                                    value={
                                                        e.id_espacio
                                                    }
                                                />
                                            )
                                        )}
                                    </Picker>
                                )}

                            <TouchableOpacity style={styles.button} onPress={updateGuardia} disabled={!esModificable(guardia.fecha)}>
                                <Text style={styles.buttonText}>Guardar</Text>
                            </TouchableOpacity>
                        </View>
                    )}



                    {profesorRegistrado?.ocupacion === "DIRECTOR" && incidencias.length > 0 && (
                        <>
                            <Text style={styles.subtitle}>Incidencias</Text>

                            {incidencias.map((item) => (
                                <View key={item.id_incidencias} style={styles.row}>
                                    <Text>{formatearHora(item.hora)}</Text>
                                    <Text>{item.incidencia}</Text>
                                </View>
                            ))}
                        </>
                    )}


                    <GuardiasButton texto="Volver al Calendario" />
                    <LogoutButton />

                </ScrollView>
            </SafeAreaView>
        );
    }

}

export default ModificarGuardia;

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: "#fff",
    },

    title: {
        fontSize: 28,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 20,
    },

    subtitle: {
        fontSize: 22,
        fontWeight: "bold",
        marginBottom: 15,
    },

    row: {
        backgroundColor: "#f2f2f2",
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
    },

    cell: {
        fontSize: 16,
        marginBottom: 5,
    },

    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 10,
        gap: 10,
    },

    form: {
        marginTop: 20,
        marginBottom: 20,
    },

    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
    },

    button: {
        backgroundColor: "#28a745",
        padding: 10,
        borderRadius: 8,
        marginTop: 5,
        flex: 1,
    },

    buttonText: {
        color: "#fff",
        textAlign: "center",
        fontWeight: "bold",
    },
});