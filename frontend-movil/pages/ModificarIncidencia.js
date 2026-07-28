import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";

function ModificarIncidencia() {
  const navigation = useNavigation();

  const [incidenciaForm, setIncidenciaForm] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [incidencia, setIncidencia] = useState({});

  const [user, setUser] = useState(null);
  const [profesor, setProfesor] = useState(null);
  const [idIncidencia, setIdIncidencia] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const userStorage = await AsyncStorage.getItem("user");
    const profesorStorage = await AsyncStorage.getItem("profesor");
    const idStorage = await AsyncStorage.getItem("idIncidencia");

    if (!userStorage) {
      navigation.replace("Login");
      return;
    }

    if (!idStorage) {
      navigation.navigate("Menu");
      return;
    }

    const userParsed = JSON.parse(userStorage);
    const profesorParsed = JSON.parse(profesorStorage);
    const idParsed = JSON.parse(idStorage);

    setUser(userParsed);
    setProfesor(profesorParsed);
    setIdIncidencia(idParsed);

    fetchIncidencia(idParsed);
  };

  const fetchIncidencia = async (id) => {
    try {
      const res = await API.get(`/api/incidencia/${id}`);
      setIncidencia(res.data);
    } catch (error) {
      console.log("Error cargando incidencia");
    }
  };

  const updateIncidencia = async () => {
    try {
      const res = await API.put(`/api/incidencias/${idIncidencia}`, {
        incidencia: incidenciaForm,
      });

      Alert.alert("OK", res.data.message);
      fetchIncidencia(idIncidencia);
      setMostrarForm(false);
      setIncidenciaForm("");
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar");
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "";
    const d = new Date(fecha);
    return d.toLocaleDateString();
  };

  const formatearHora = (hora) => hora?.slice(0, 5);

  if (!user || !profesor) return null;

  if (profesor.ocupacion !== "PROFESOR") {
    navigation.navigate("Menu");
    return null;
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView style={styles.container}>

        <Text style={styles.title}>Modificar Incidencia</Text>

        {/* Datos */}
        <View style={styles.row}>
          <Text style={styles.cell}>
            Fecha: {formatearFecha(incidencia?.fecha)}
          </Text>

          <Text style={styles.cell}>
            Hora: {formatearHora(incidencia?.hora)}
          </Text>

          <Text style={styles.cell}>
            Incidencia: {incidencia?.incidencia}
          </Text>
        </View>

        {/* Botón toggle */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => setMostrarForm(!mostrarForm)}
        >
          <Text style={styles.buttonText}>
            {mostrarForm ? "Cerrar" : "Modificar Incidencia"}
          </Text>
        </TouchableOpacity>

        {/* Formulario */}
        {mostrarForm && (
          <View style={styles.form}>
            <Text style={styles.subtitle}>Editar Incidencia</Text>

            <TextInput
              style={[styles.input, { height: 100 }]}
              placeholder="Escribe la incidencia..."
              value={incidenciaForm}
              onChangeText={setIncidenciaForm}
              multiline
            />

            <TouchableOpacity
              style={styles.button}
              onPress={updateIncidencia}
            >
              <Text style={styles.buttonText}>
                Guardar Cambios
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Botones */}
        <View style={{ marginTop: 20 }}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate("ModificarGuardia")}
          >
            <Text style={styles.buttonText}>
              Volver a la Guardia
            </Text>
          </TouchableOpacity>

          <LogoutButton />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

export default ModificarIncidencia;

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