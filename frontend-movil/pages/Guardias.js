import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Alert,
    StyleSheet,
    ActivityIndicator,
    Modal,
    TextInput,
    ScrollView,
} from "react-native";

import { Calendar } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";
import MenuButton from "../components/menuButton";

function Guardias() {
    const navigation = useNavigation();

    const [loading, setLoading] = useState(true);

    const [user, setUser] = useState(null);
    const [profesor, setProfesor] = useState(null);

    const [guardias, setGuardias] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");

    const [modalVisible, setModalVisible] = useState(false);

    const [fecha, setFecha] = useState("");
    const [horaInicio, setHoraInicio] = useState("");
    const [profesorSeleccionado, setProfesorSeleccionado] =
        useState("");
    const [opcion, setOpcion] = useState("");
    const [aulaSeleccionada, setAulaSeleccionada] =
        useState("");
    const [espacioSeleccionado, setEspacioSeleccionado] =
        useState("");

    const [profesores, setProfesores] = useState([]);
    const [aulas, setAulas] = useState([]);
    const [espacios, setEspacios] = useState([]);

    useEffect(() => {
        cargarTodo();
    }, []);

    const cargarTodo = async () => {
        try {
            const userStorage =
                await AsyncStorage.getItem("user");
            const profesorStorage =
                await AsyncStorage.getItem("profesor");

            if (!userStorage) {
                navigation.replace("Login");
                return;
            }

            setUser(JSON.parse(userStorage));
            setProfesor(JSON.parse(profesorStorage));

            await Promise.all([
                fetchGuardias(),
                fetchProfesores(),
                fetchAulas(),
                fetchEspacios(),
            ]);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchGuardias = async () => {
        try {
            const res = await API.get("/api/guardias");
            setGuardias(res.data);
        } catch (error) {
            console.log("Error guardias");
        }
    };

    const fetchProfesores = async () => {
        try {
            const res = await API.get("/api/profesores");

            setProfesores(
                res.data.filter(
                    (p) => p.ocupacion !== "DIRECTOR"
                )
            );
        } catch (error) { }
    };

    const fetchAulas = async () => {
        try {
            const res = await API.get("/api/aulas");
            setAulas(res.data);
        } catch (error) { }
    };

    const fetchEspacios = async () => {
        try {
            const res = await API.get("/api/espacios");
            setEspacios(res.data);
        } catch (error) { }
    };

    const formatearFecha = (fechaUTC) => {
        const fecha = new Date(fechaUTC);

        const year = fecha.getFullYear();
        const month = String(fecha.getMonth() + 1).padStart(2, "0");
        const day = String(fecha.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const formatearHora = (hora) =>
        hora?.slice(0, 5);

    const guardiasDelDia = guardias
        .filter(
            (g) =>
                formatearFecha(g.fecha) === selectedDate
        )
        .sort((a, b) =>
            formatearHora(a.hora_inicio).localeCompare(
                formatearHora(b.hora_inicio)
            )
        );

    const markedDates = {};

    guardias.forEach((g) => {
        const fecha = formatearFecha(g.fecha);

        markedDates[fecha] = {
            marked: true,
            dotColor: "#007bff",
        };
    });

    if (selectedDate) {
        markedDates[selectedDate] = {
            ...(markedDates[selectedDate] || {}),
            selected: true,
            selectedColor: "#007bff",
        };
    }

    const eliminarGuardia = async (id) => {
        try {
            const res = await API.delete(
                `/api/guardias/${id}`
            );

            Alert.alert("OK", res.data.message);
            fetchGuardias();
        } catch (error) {
            Alert.alert("Error");
        }
    };

    const onPressGuardia = async (
        guardia
    ) => {
        const esAdmin = user?.rol === "ADMIN";
        const esDirector =
            profesor?.ocupacion === "DIRECTOR";
        const esSuya =
            profesor?.dni === guardia.dni;

        if (!esAdmin && !esDirector && !esSuya) {
            Alert.alert(
                "Solo puedes acceder a tus guardias"
            );
            return;
        }

        if (esAdmin) {
            Alert.alert(
                "Guardia",
                "¿Qué deseas hacer?",
                [
                    {
                        text: "Modificar",
                        onPress: async () => {
                            await AsyncStorage.setItem(
                                "idGuardia",
                                JSON.stringify(
                                    guardia.id_guardia
                                )
                            );

                            navigation.navigate(
                                "ModificarGuardia"
                            );
                        },
                    },
                    {
                        text: "Eliminar",
                        style: "destructive",
                        onPress: () =>
                            eliminarGuardia(
                                guardia.id_guardia
                            ),
                    },
                    {
                        text: "Cancelar",
                        style: "cancel",
                    },
                ]
            );

            return;
        }

        await AsyncStorage.setItem(
            "idGuardia",
            JSON.stringify(guardia.id_guardia)
        );

        navigation.navigate(
            "ModificarGuardia"
        );
    };

    const crearGuardia = async () => {
        try {
            const res = await API.post(
                "/api/guardias",
                {
                    fecha,
                    hora_inicio: horaInicio,
                    dni: profesorSeleccionado,
                    id_aula:
                        opcion === "aulas"
                            ? aulaSeleccionada
                            : null,
                    id_espacio:
                        opcion === "espacios"
                            ? espacioSeleccionado
                            : null,
                }
            );

            Alert.alert("OK", res.data.message);

            setModalVisible(false);

            setFecha("");
            setHoraInicio("");
            setProfesorSeleccionado("");
            setOpcion("");
            setAulaSeleccionada("");
            setEspacioSeleccionado("");

            fetchGuardias();
        } catch (error) {
            Alert.alert(
                "Error",
                error.response?.data?.message
            );
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.center}>
                <ActivityIndicator size="large" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>
                Guardias
            </Text>

            {user?.rol === "ADMIN" && (
                <TouchableOpacity
                    style={styles.fab}
                    onPress={() =>
                        setModalVisible(true)
                    }
                >
                    <Text style={styles.fabText}>
                        +
                    </Text>
                </TouchableOpacity>
            )}

            <Calendar
                markedDates={markedDates}
                onDayPress={(day) =>
                    setSelectedDate(
                        day.dateString
                    )
                }
            />

            <Text style={styles.subtitle}>
                {selectedDate
                    ? `Guardias del ${selectedDate}`
                    : "Selecciona un día"}
            </Text>

            <FlatList
                data={guardiasDelDia}
                keyExtractor={(item) =>
                    item.id_guardia.toString()
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() =>
                            onPressGuardia(item)
                        }
                    >
                        <Text style={styles.bold}>
                            {item.profesor}
                        </Text>

                        <Text>
                            {item.aula ||
                                item.espacio}
                        </Text>

                        <Text>
                            {formatearHora(
                                item.hora_inicio
                            )}{" "}
                            -{" "}
                            {formatearHora(
                                item.hora_fin
                            )}
                        </Text>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    selectedDate ? (
                        <Text style={styles.empty}>
                            No hay guardias
                        </Text>
                    ) : null
                }
            />



            <MenuButton texto="Volver al Menú" />
            <LogoutButton />

            <Modal
                visible={modalVisible}
                animationType="slide"
            >
                <SafeAreaView
                    style={styles.modal}
                >
                    <ScrollView>
                        <Text style={styles.title}>
                            Crear Guardia
                        </Text>

                        <TextInput
                            placeholder="Fecha YYYY-MM-DD"
                            style={styles.input}
                            value={fecha}
                            onChangeText={setFecha}
                        />

                        <Picker
                            selectedValue={
                                horaInicio
                            }
                            onValueChange={
                                setHoraInicio
                            }
                        >
                            <Picker.Item
                                label="Hora"
                                value=""
                            />
                            <Picker.Item
                                label="08:15"
                                value="08:15"
                            />
                            <Picker.Item
                                label="09:15"
                                value="09:15"
                            />
                            <Picker.Item
                                label="10:15"
                                value="10:15"
                            />
                            <Picker.Item
                                label="11:15"
                                value="11:15"
                            />
                            <Picker.Item
                                label="11:45"
                                value="11:45"
                            />
                            <Picker.Item
                                label="12:45"
                                value="12:45"
                            />
                            <Picker.Item
                                label="13:45"
                                value="13:45"
                            />
                        </Picker>

                        <Picker
                            selectedValue={
                                profesorSeleccionado
                            }
                            onValueChange={
                                setProfesorSeleccionado
                            }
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

                        {opcion ===
                            "aulas" && (
                                <Picker
                                    selectedValue={
                                        aulaSeleccionada
                                    }
                                    onValueChange={
                                        setAulaSeleccionada
                                    }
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

                        <TouchableOpacity
                            style={styles.button}
                            onPress={
                                crearGuardia
                            }
                        >
                            <Text
                                style={
                                    styles.buttonText
                                }
                            >
                                Crear Guardia
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={
                                styles.cancel
                            }
                            onPress={() =>
                                setModalVisible(
                                    false
                                )
                            }
                        >
                            <Text
                                style={
                                    styles.buttonText
                                }
                            >
                                Cancelar
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
}

export default Guardias;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor:
            "#fff",
    },

    center: {
        flex: 1,
        justifyContent:
            "center",
        alignItems:
            "center",
    },

    title: {
        fontSize: 28,
        fontWeight:
            "bold",
        textAlign:
            "center",
        marginBottom: 15,
    },

    subtitle: {
        textAlign:
            "center",
        marginVertical: 15,
        fontSize: 18,
    },

    card: {
        backgroundColor:
            "#f4f6f8",
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
    },

    bold: {
        fontWeight:
            "bold",
    },

    empty: {
        textAlign:
            "center",
        marginTop: 20,
    },

    fab: {
        position: "absolute",
        top: 0,
        right: 25,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: "#28a745",
        justifyContent: "center",
        alignItems: "center",
        elevation: 8,
        zIndex: 999, 
    },

    fabText: {
        color: "white",
        fontSize: 32,
        fontWeight:
            "bold",
    },

    modal: {
        flex: 1,
        padding: 20,
        backgroundColor:
            "#fff",
    },

    input: {
        borderWidth: 1,
        borderColor:
            "#ccc",
        padding: 12,
        borderRadius: 10,
        marginBottom: 10,
    },

    button: {
        backgroundColor:
            "#28a745",
        padding: 15,
        borderRadius: 10,
        marginTop: 15,
    },

    cancel: {
        backgroundColor:
            "red",
        padding: 15,
        borderRadius: 10,
        marginTop: 10,
    },

    buttonText: {
        color: "white",
        textAlign:
            "center",
        fontWeight:
            "bold",
    },
});