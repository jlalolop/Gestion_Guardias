import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";

function GuardiasConIncidencias() {
  const navigation = useNavigation();

  const [guardias, setGuardias] = useState([]);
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

      setUser(userParsed);
      setProfesorRegistrado(profesorParsed);

      if (!userParsed) {
        navigation.replace("Login");
        return;
      }

      await fetchGuardias();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {


    init();
  }, []);

  const fetchGuardias = async () => {
    try {
      const res = await API.get("/api/incidencias");
      setGuardias(res.data);

    } catch (error) {
      console.error("Error cargando guardias:", error);
    }
  };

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
        <Text style={styles.title}>Guardias con Incidencias</Text>

        <Text style={styles.subtitle}>Listado</Text>

        <FlatList
          data={guardias}
          keyExtractor={(item) => item.id_guardia.toString()}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.cell}>
                Fecha: {formatearFecha(item.fecha)}
              </Text>
              <Text style={styles.cell}>
                Inicio: {formatearHora(item.hora_inicio)}
              </Text>
              <Text style={styles.cell}>
                Fin: {formatearHora(item.hora_fin)}
              </Text>
              <Text style={styles.cell}>
                Profesor: {item.profesor}
              </Text>
              <Text style={styles.cell}>
                Aula: {item.aula ? item.aula : "-"}
              </Text>
              <Text style={styles.cell}>
                Espacio: {item.espacio ? item.espacio : "-"}
              </Text>
              <Text style={styles.cell}>
                Incidencia: {item.incidencia}
              </Text>
              <Text style={styles.cell}>
                Hora Incidencia: {formatearHora(item.hora)}
              </Text>
            </View>
          )}
        />

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.buttonMenu}
            onPress={() => navigation.navigate("MenuGuardiasDirector")}
          >
            <Text style={styles.buttonText}>Volver al Menú</Text>
          </TouchableOpacity>

          <LogoutButton />
        </View>
    </SafeAreaView>
  );
}

export default GuardiasConIncidencias;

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
    flex: 1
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