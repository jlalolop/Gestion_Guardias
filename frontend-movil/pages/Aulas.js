import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    Alert,
    StyleSheet,
    ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";
import MenuButton from "../components/menuButton";
import ToggleForm from "../components/toggleForm";

function Aulas() {
    const navigation = useNavigation();

    const [aulas, setAulas] = useState([]);
    const [curso, setCurso] = useState("");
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
            fetchAulas();
        }
    };

    const fetchAulas = async () => {
        try {
            const res = await API.get("/api/aulas");
            setAulas(res.data);
        } catch (error) {
            console.log("Error cargando aulas:", error);
        }
    };

    const accederAModificarAula = async (idAula) => {
        await AsyncStorage.setItem("idAula", JSON.stringify(idAula));
        navigation.navigate("ModificarAula");
    };

    const eliminarAula = async (idAula) => {
        try {
            const res = await API.delete(`/api/aulas/${idAula}`);
            Alert.alert("Mensaje", res.data.message);
            fetchAulas();
        } catch (error) {
            console.log(error);
        }
    };

    const createAula = async () => {
        try {
            const res = await API.post("/api/aulas", {
                curso,
            });

            Alert.alert(
                "Éxito",
                `${res.data.message} Id: ${res.data.id}`
            );

            setCurso("");
            fetchAulas();
        } catch (error) {
            Alert.alert(
                "Error",
                error.response?.data?.error || "Error inesperado"
            );
        }
    };

    const renderItemAdmin = ({ item }) => (
        <View style={styles.row}>
            <Text style={styles.cell}>{item.id_aula}</Text>
            <Text style={styles.cell}>{item.curso}</Text>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.button}
                    onPress={() => eliminarAula(item.id_aula)}
                >
                    <Text style={styles.buttonText}>Eliminar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.button}
                    onPress={() =>
                        accederAModificarAula(item.id_aula)
                    }
                >
                    <Text style={styles.buttonText}>Modificar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderItemDirector = ({ item }) => (
        <View style={styles.row}>
            <Text style={styles.cell}>{item.id_aula}</Text>
            <Text style={styles.cell}>{item.curso}</Text>
        </View>
    );

    if (user?.rol === "ADMIN") {
        return (
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.container}>
                    <Text style={styles.title}>Aulas</Text>

                    <FlatList
                        data={aulas}
                        keyExtractor={(item) =>
                            item.id_aula.toString()
                        }
                        renderItem={renderItemAdmin}
                        scrollEnabled={false}
                    />

                    <ToggleForm
                        visible={mostrarForm}
                        setVisible={setMostrarForm}
                        textoAbrir="Añadir Aula"
                        textoCerrar="Cerrar Formulario"
                    />

                    {mostrarForm && (
                        <View style={styles.form}>
                            <Text style={styles.subtitle}>
                                Añadir Aula
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Curso"
                                value={curso}
                                onChangeText={setCurso}
                            />

                            <TouchableOpacity
                                style={styles.button}
                                onPress={createAula}
                            >
                                <Text style={styles.buttonText}>
                                    Añadir Aula
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    <LogoutButton />
                    <MenuButton texto="Volver al Menú" />
                </ScrollView>
            </SafeAreaView>
        );
    }

    if (profesor?.ocupacion === "DIRECTOR") {
        return (
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.container}>
                    <Text style={styles.title}>Aulas</Text>

                    <FlatList
                        data={aulas}
                        keyExtractor={(item) =>
                            item.id_aula.toString()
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

export default Aulas;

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