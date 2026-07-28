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

function Espacios() {
  const navigation = useNavigation();

  const [espacios, setEspacios] = useState([]);
  const [nombre, setNombre] = useState("");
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
      fetchEspacios();
    }
  };

  const fetchEspacios = async () => {
    try {
      const res = await API.get("/api/espacios");
      setEspacios(res.data);
    } catch (error) {
      console.log("Error cargando espacios:", error);
    }
  };

  const accederAModificarEspacio = async (idEspacio) => {
    await AsyncStorage.setItem(
      "idEspacio",
      JSON.stringify(idEspacio)
    );

    navigation.navigate("ModificarEspacio");
  };

  const eliminarEspacio = async (idEspacio) => {
    try {
      const res = await API.delete(
        `/api/espacios/${idEspacio}`
      );

      Alert.alert("Mensaje", res.data.message);
      fetchEspacios();
    } catch (error) {
      console.log(error);
    }
  };

  const createEspacio = async () => {
    try {
      const res = await API.post("/api/espacios", {
        nombre,
      });

      Alert.alert(
        "Éxito",
        `${res.data.message} Id: ${res.data.id}`
      );

      setNombre("");
      fetchEspacios();
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.error || "Error inesperado"
      );
    }
  };

  const renderAdmin = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>
        ID: {item.id_espacio}
      </Text>

      <Text style={styles.cell}>
        Nombre: {item.nombre}
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            eliminarEspacio(item.id_espacio)
          }
        >
          <Text style={styles.buttonText}>
            Eliminar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            accederAModificarEspacio(
              item.id_espacio
            )
          }
        >
          <Text style={styles.buttonText}>
            Modificar
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDirector = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>
        ID: {item.id_espacio}
      </Text>

      <Text style={styles.cell}>
        Nombre: {item.nombre}
      </Text>
    </View>
  );

  if (user?.rol === "ADMIN") {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>
            Espacios
          </Text>

          <FlatList
            data={espacios}
            keyExtractor={(item) =>
              item.id_espacio.toString()
            }
            renderItem={renderAdmin}
            scrollEnabled={false}
          />

          <ToggleForm
            visible={mostrarForm}
            setVisible={setMostrarForm}
            textoAbrir="Añadir Espacio"
            textoCerrar="Cerrar Formulario"
          />

          {mostrarForm && (
            <View style={styles.form}>
              <Text style={styles.subtitle}>
                Añadir Espacio
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Nombre"
                value={nombre}
                onChangeText={setNombre}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={createEspacio}
              >
                <Text style={styles.buttonText}>
                  Añadir Espacio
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
          <Text style={styles.title}>
            Espacios
          </Text>

          <FlatList
            data={espacios}
            keyExtractor={(item) =>
              item.id_espacio.toString()
            }
            renderItem={renderDirector}
            scrollEnabled={false}
          />
          <MenuButton texto="Volver al Menú" />
          <LogoutButton />
        </ScrollView>
      </SafeAreaView>
    );
  }

}

export default Espacios;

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