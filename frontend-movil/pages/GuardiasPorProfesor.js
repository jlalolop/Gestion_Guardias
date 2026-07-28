import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";

import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";

function GuardiasPorProfesor() {
    const navigation = useNavigation();

    const [guardias, setGuardias] = useState([]);
    const [profesores, setProfesores] = useState([]);
    const [profesorBusqueda, setProfesorBusqueda] = useState("");

    const [loading, setLoading] = useState(true);

    const [user, setUser] = useState(null);
    const [profesorRegistrado, setProfesorRegistrado] = useState(null);

    const formatearFecha = (fecha) => {
        const d = new Date(fecha);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    const formatearHora = (hora) => hora?.slice(0, 5);

    const init = async () => {
        try {
            const userStorage = await AsyncStorage.getItem("user");
            const profesorStorage = await AsyncStorage.getItem("profesor");

            const userParsed = userStorage ? JSON.parse(userStorage) : null;
            const profesorParsed = profesorStorage ? JSON.parse(profesorStorage) : null;

            if (!userParsed) {
                navigation.replace("Login");
                return;
            }

            setUser(userParsed);
            setProfesorRegistrado(profesorParsed);

            await fetchProfesores();
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        init();
    }, []);

    const fetchProfesores = async () => {
        try {
            const res = await API.get("/api/profesores");
            setProfesores(
                res.data.filter((p) => p.ocupacion !== "DIRECTOR")
            );
        } catch (error) {
            console.error("Error al cargar profesores");
        }
    };

    const fetchGuardias = async (dni) => {
        try {
            const res = await API.get("/api/guardias");

            const filtradas = res.data.filter((g) => g.dni === dni);

            setGuardias(filtradas);
        } catch (error) {
            console.error("Error cargando guardias:", error);
        }
    };


    useEffect(() => {
        if (profesorBusqueda) {
            fetchGuardias(profesorBusqueda);
        } else {
            setGuardias([]);
        }
    }, [profesorBusqueda]);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (profesorRegistrado?.ocupacion !== "DIRECTOR") {
        return null;
    }

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.container}>
                <Text style={styles.title}>Guardias de Profesor</Text>

                <Picker
                    selectedValue={profesorBusqueda}
                    onValueChange={(value) => setProfesorBusqueda(value)}
                >
                    <Picker.Item label="Seleccione profesor" value="" />
                    {profesores.map((prof) => (
                        <Picker.Item
                            key={prof.dni}
                            label={prof.nombre}
                            value={prof.dni}
                        />
                    ))}
                </Picker>

                <FlatList
                    data={guardias}
                    keyExtractor={(item) => item.id_guardia.toString()}
                    renderItem={({ item }) => (
                        <View style={styles.row}>
                            <Text>Fecha: {formatearFecha(item.fecha)}</Text>
                            <Text>Inicio: {formatearHora(item.hora_inicio)}</Text>
                            <Text>Fin: {formatearHora(item.hora_fin)}</Text>
                            <Text>Profesor: {item.profesor}</Text>
                            <Text>Aula: {item.aula || "-"}</Text>
                            <Text>Espacio: {item.espacio || "-"}</Text>
                        </View>
                    )}
                />

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.buttonMenu}
                        onPress={() =>
                            navigation.navigate("MenuGuardiasDirector")
                        }
                    >
                        <Text style={styles.buttonText}>Volver al menú</Text>
                    </TouchableOpacity>

                    <LogoutButton />
                </View>
            </View>
        </SafeAreaView>
    );
}

export default GuardiasPorProfesor;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#fff",
    },

    title: {
        fontSize: 28,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 20,
    },

    row: {
        backgroundColor: "#f2f2f2",
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
    },

    cell: {
        fontSize: 16,
        marginBottom: 3,
    },

    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 15,
        gap: 10,
    },

    button: {
        backgroundColor: "#28a745",
        padding: 10,
        borderRadius: 8,
        flex: 1,
    },

    buttonText: {
        color: "#fff",
        textAlign: "center",
        fontWeight: "bold",
    },
    buttonMenu: {
        backgroundColor: "#007bff",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginVertical: 5,
    },
});