import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";
import EspaciosButton from "../components/espaciosButton";

function ModificarEspacio() {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [nombre, setNombre] = useState("");
  const [espacio, setEspacio] = useState({});

  const navigation = useNavigation();

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const userStorage = await AsyncStorage.getItem("user");
      const idEspacioStorage = await AsyncStorage.getItem("idEspacio");

      if (!userStorage) {
        navigation.replace("Login");
        return;
      }

      const user = JSON.parse(userStorage);

      if (user.rol !== "ADMIN") {
        navigation.replace("Menu");
        return;
      }

      if (!idEspacioStorage) return;

      const idEspacio = JSON.parse(idEspacioStorage);

      fetchEspacio(idEspacio);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchEspacio = async (idEspacio) => {
    try {
      const res = await API.get(`/api/espacios/${idEspacio}`);
      setEspacio(res.data);
    } catch (error) {
      console.log("Error cargando espacio");
    }
  };

  const updateEspacio = async () => {
    try {
      const idEspacioStorage = await AsyncStorage.getItem("idEspacio");
      const idEspacio = JSON.parse(idEspacioStorage);

      const res = await API.put(`/api/espacios/${idEspacio}`, {
        nombre: nombre,
      });

      Alert.alert("Mensaje", res.data.message);

      setNombre("");
      setMostrarForm(false);

      fetchEspacio(idEspacio);
    } catch (error) {
      Alert.alert("Error", error.response?.data?.error || "Error");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1}}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Modificar Espacio</Text>

        <View style={styles.row}>
          <Text style={styles.cell}>ID: {espacio.id_espacio}</Text>
          <Text style={styles.cell}>Nombre: {espacio.nombre}</Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => setMostrarForm(!mostrarForm)}
        >
          <Text style={styles.buttonText}>
            {mostrarForm ? "Cerrar Formulario" : "Modificar Espacio"}
          </Text>
        </TouchableOpacity>

        {mostrarForm && (
          <View style={styles.form}>
            <Text style={styles.subtitle}>Modificar Espacio</Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre"
              value={nombre}
              onChangeText={setNombre}
            />

            <TouchableOpacity style={styles.button} onPress={updateEspacio}>
              <Text style={styles.buttonText}>Guardar Cambios</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ marginTop: 20 }}>
          <EspaciosButton texto="Volver al Menu de Espacios" />
          <LogoutButton />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ModificarEspacio;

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