import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";

function GuardiasPorEspacio() {
  const navigation = useNavigation();

  const [guardias, setGuardias] = useState([]);
  const [espacios, setEspacios] = useState([]);
  const [espacioBusqueda, setEspacioBusqueda] = useState(0);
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

      await fetchEspacios();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEspacios = async () => {
    try {
      const res = await API.get("/api/espacios");
      setEspacios(res.data);
    } catch (error) {
      console.error("Error al cargar espacios");
    }
  };

  const fetchGuardias = async (idEspacio) => {
    try {
      const res = await API.get("/api/guardias");

      const filtradas = res.data.filter(
        (g) => g.id_espacio == idEspacio
      );

      setGuardias(filtradas);
    } catch (error) {
      console.error("Error cargando guardias:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    if (espacioBusqueda !== 0) {
      fetchGuardias(espacioBusqueda);
    } else {
      setGuardias([]);
    }
  }, [espacioBusqueda]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (profesorRegistrado?.ocupacion === "DIRECTOR") {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.container}>
          <Text style={styles.title}>Guardias en Espacio</Text>

          <Picker
            selectedValue={espacioBusqueda}
            onValueChange={(value) => setEspacioBusqueda(value)}
          >
            <Picker.Item label="Seleccione espacio" value={0} />

            {espacios.map((espacio) => (
              <Picker.Item
                key={espacio.id_espacio}
                label={espacio.nombre}
                value={espacio.id_espacio}
              />
            ))}
          </Picker>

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
              </View>
            )}
            ListEmptyComponent={
              espacioBusqueda !== 0 ? (
                <Text style={{ textAlign: "center", marginTop: 20 }}>
                  No hay guardias
                </Text>
              ) : null
            }
          />

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.buttonMenu}
              onPress={() =>
                navigation.navigate("MenuGuardiasDirector")
              }
            >
              <Text style={styles.buttonText}>
                Volver al Menú
              </Text>
            </TouchableOpacity>

            <LogoutButton />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

export default GuardiasPorEspacio;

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