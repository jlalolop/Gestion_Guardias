import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    Alert,
    StyleSheet,
    ScrollView
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";
import MenuButton from "../components/menuButton";
import ToggleForm from "../components/toggleForm";

function Profesores() {
    const navigation = useNavigation();

    const [profesores, setProfesores] = useState([]);
    const [nombre, setNombre] = useState("");
    const [ocupacion, setOcupacion] = useState("");
    const [dni, setDni] = useState("");
    const [correo, setCorreo] = useState("");
    const [mostrarForm, setMostrarForm] = useState(false);

    const [user, setUser] = useState(null);
    const [profesor, setProfesor] = useState(null);

    useEffect(() => {
        cargarDatos();
    }, []);

    useEffect(() => {
        if (user && profesor) {
            if (user.rol !== "ADMIN" && profesor?.ocupacion !== "DIRECTOR") {
                navigation.replace("Menu");
            }
        }
    }, [user, profesor]);

    const cargarDatos = async () => {
        const userStorage = await AsyncStorage.getItem("user");
        const profesorStorage = await AsyncStorage.getItem("profesor");

        const userParsed = userStorage ? JSON.parse(userStorage) : null;
        const profesorParsed = profesorStorage
            ? JSON.parse(profesorStorage)
            : null;

        setUser(userParsed);
        setProfesor(profesorParsed);

        if (!userParsed) {
            navigation.navigate("Login");
        } else {
            fetchProfesores();
        }
    };

    const fetchProfesores = async () => {
        try {
            const res = await API.get("/api/profesores");
            setProfesores(res.data);
        } catch (error) {
            console.log("Error cargando profesores:", error);
        }
    };

    const accederAModificarProfesor = async (dni) => {
        await AsyncStorage.setItem("dni", JSON.stringify(dni));
        navigation.navigate("ModificarProfesor");
    };

    const eliminarProfesor = async (dni) => {
        try {
            const res = await API.delete(`/api/profesores/${dni}`);
            Alert.alert("Mensaje", res.data.message);
            fetchProfesores();
        } catch (error) {
            console.log(error);
        }
    };

    const createProfesor = async () => {
        try {
            const res = await API.post("/api/profesores", {
                nombre,
            });

            Alert.alert(
                "Éxito",
                `${res.data.message} Id: ${res.data.id}`
            );

            setNombre("");
            fetchProfesores();
        } catch (error) {
            Alert.alert(
                "Error",
                error.response?.data?.error || "Error inesperado"
            );
        }
    };

    const renderItemAdmin = ({ item }) => (
        <View style={styles.row}>
            <Text style={styles.cell}>{item.dni}</Text>
            <Text style={styles.cell}>{item.nombre}</Text>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.button}
                    onPress={() => eliminarProfesor(item.dni)}
                >
                    <Text style={styles.buttonText}>Eliminar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.button}
                    onPress={() =>
                        accederAModificarProfesor(item.dni)
                    }
                >
                    <Text style={styles.buttonText}>Modificar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderItemDirector = ({ item }) => (
        <View style={styles.row}>
            <Text style={styles.cell}>{item.dni}</Text>
            <Text style={styles.cell}>{item.nombre}</Text>
        </View>
    );

    if (user?.rol === "ADMIN") {
        return (
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.container}>
                    <Text style={styles.title}>Profesores</Text>

                    <FlatList
                        data={profesores}
                        keyExtractor={(item) =>
                            item.dni.toString()
                        }
                        renderItem={renderItemAdmin}
                        scrollEnabled={false}
                    />

                    <ToggleForm
                        visible={mostrarForm}
                        setVisible={setMostrarForm}
                        textoAbrir="Añadir Profesor"
                        textoCerrar="Cerrar Formulario"
                    />

                    {mostrarForm && (
                        <View style={styles.form}>
                            <Text style={styles.subtitle}>
                                Añadir Profesor
                            </Text>

                            
                            <TextInput
                                style={styles.input}
                                placeholder="DNI"
                                value={dni}
                                onChangeText={setDni}
                            />

                            
                            <TextInput
                                style={styles.input}
                                placeholder="Nombre"
                                value={nombre}
                                onChangeText={setNombre}
                            />

                            
                            <TextInput
                                style={styles.input}
                                placeholder="Correo"
                                value={correo}
                                onChangeText={setCorreo}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />

                        
                            <Text style={{ marginTop: 10, marginBottom: 5 }}>
                                Ocupación:
                            </Text>

                            <TouchableOpacity
                                style={styles.radioRow}
                                onPress={() => setOcupacion("DIRECTOR")}
                            >
                                <Text style={styles.radio}>
                                    {ocupacion === "DIRECTOR" ? "🔘" : "⚪"}
                                </Text>
                                <Text>Director</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.radioRow}
                                onPress={() => setOcupacion("PROFESOR")}
                            >
                                <Text style={styles.radio}>
                                    {ocupacion === "PROFESOR" ? "🔘" : "⚪"}
                                </Text>
                                <Text>Profesor</Text>
                            </TouchableOpacity>



                            <TouchableOpacity
                                style={styles.button}
                                onPress={createProfesor}
                            >
                                <Text style={styles.buttonText}>
                                    Añadir Profesor
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    <MenuButton texto="Volver al Menú" />
                    <LogoutButton />
                    
                </ScrollView>
            </SafeAreaView>
        );
    }

    if (profesor?.ocupacion === "DIRECTOR") {
        return (
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.container}>
                    <Text style={styles.title}>Profesores</Text>

                    <FlatList
                        data={profesores}
                        keyExtractor={(item) =>
                            item.dni.toString()
                        }
                        renderItem={renderItemDirector}
                        scrollEnabled={false}
                    />

                    <MenuButton texto="Volver al Menú" />
                    <LogoutButton />
                </ScrollView>
            </SafeAreaView>
        );
    }

}

export default Profesores;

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