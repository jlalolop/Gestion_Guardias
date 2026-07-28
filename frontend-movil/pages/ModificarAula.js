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
import AulasButton from "../components/aulasButton";

function ModificarAula() {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [curso, setCurso] = useState("");
  const [aula, setAula] = useState({});

  const navigation = useNavigation();

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const userStorage = await AsyncStorage.getItem("user");
      const idAulaStorage = await AsyncStorage.getItem("idAula");

      if (!userStorage) {
        navigation.replace("Login");
        return;
      }

      const user = JSON.parse(userStorage);

      if (user.rol !== "ADMIN") {
        navigation.replace("Menu");
        return;
      }

      if (!idAulaStorage) return;

      const idAula = JSON.parse(idAulaStorage);

      fetchAula(idAula);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAula = async (idAula) => {
    try {
      const res = await API.get(`/api/aulas/${idAula}`);
      setAula(res.data);
    } catch (error) {
      console.log("Error cargando aula");
    }
  };

  const updateAula = async () => {
    try {
      const idAulaStorage = await AsyncStorage.getItem("idAula");
      const idAula = JSON.parse(idAulaStorage);

      const res = await API.put(`/api/aulas/${idAula}`, {
        curso: curso,
      });

      Alert.alert("Mensaje", res.data.message);

      setCurso("");
      setMostrarForm(false);

      fetchAula(idAula);
    } catch (error) {
      Alert.alert("Error", error.response?.data?.error || "Error");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1}}>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Modificar Aula</Text>

        <View style={styles.row}>
          <Text style={styles.cell}>ID: {aula.id_aula}</Text>
          <Text style={styles.cell}>Curso: {aula.curso}</Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => setMostrarForm(!mostrarForm)}
        >
          <Text style={styles.buttonText}>
            {mostrarForm ? "Cerrar Formulario" : "Modificar Aula"}
          </Text>
        </TouchableOpacity>

        {mostrarForm && (
          <View style={styles.form}>
            <Text style={styles.subtitle}>Modificar Aula</Text>

            <TextInput
              style={styles.input}
              placeholder="Curso"
              value={curso}
              onChangeText={setCurso}
            />

            <TouchableOpacity style={styles.button} onPress={updateAula}>
              <Text style={styles.buttonText}>Guardar Cambios</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ marginTop: 20 }}>
          <AulasButton texto="Volver al Menu de Aulas" />
          <LogoutButton />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ModificarAula;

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