import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

import API from "../services/api";

import LogoutButton from "../components/logoutButton";
import AulasButton from "../components/aulasButton";
import EspaciosButton from "../components/espaciosButton";
import GuardiasButton from "../components/guardiasButton";
import ProfesoresButton from "../components/profesoresButton";

function Menu() {
  const navigation = useNavigation();

  const [user, setUser] = useState(null);
  const [profesor, setProfesor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const userStorage = await AsyncStorage.getItem("user");

      if (!userStorage) {
        navigation.replace("Login");
        return;
      }

      const parsedUser = JSON.parse(userStorage);
      setUser(parsedUser);

      const res = await API.get(`/api/profesor/${parsedUser.id}`);
      setProfesor(res.data);

      await AsyncStorage.setItem(
        "profesor",
        JSON.stringify(res.data)
      );
    } catch (error) {
      console.log("Error API:", error);
    } finally {
      setLoading(false);
    }
  };

  const modificarPerfil = async () => {
    await AsyncStorage.setItem(
      "dni",
      JSON.stringify(profesor?.dni)
    );

    navigation.navigate("ModificarProfesor");
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.subtitle}>Cargando...</Text>
      </SafeAreaView>
    );
  }

  // ADMIN
  if (user?.rol === "ADMIN") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Menú Admin</Text>

        <Text style={styles.subtitle}>
          Bienvenido: {profesor?.nombre || "Admin"}
        </Text>

        <AulasButton texto="Menu Aulas" />
        <EspaciosButton texto="Menu Espacios" />
        <GuardiasButton texto="Menu Guardias" />
        <ProfesoresButton texto="Menu Profesores" />

        <LogoutButton />
      </SafeAreaView>
    );
  }

  // PROFESOR
  if (profesor?.ocupacion === "PROFESOR") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Menú Profesor</Text>

        <Text style={styles.subtitle}>
          Bienvenido: {profesor?.nombre}
        </Text>

        <GuardiasButton texto="Guardias" />

        <TouchableOpacity
          style={styles.buttonMenu}
          onPress={modificarPerfil}
        >
          <Text style={styles.text}>
            Modificar Perfil
          </Text>
        </TouchableOpacity>

        <LogoutButton />
      </SafeAreaView>
    );
  }

  // DIRECTOR
  if (profesor?.ocupacion === "DIRECTOR") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Menú Director</Text>

        <Text style={styles.subtitle}>
          Bienvenido: {profesor?.nombre}
        </Text>

        <AulasButton texto="Lista Aulas" />
        <EspaciosButton texto="Lista Espacios" />
        <ProfesoresButton texto="Lista Profesores" />

        <TouchableOpacity
          style={styles.buttonMenu}
          onPress={() =>
            navigation.navigate("MenuGuardiasDirector")
          }
        >
          <Text style={styles.text}>
            Menu Guardias
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buttonMenu}
          onPress={modificarPerfil}
        >
          <Text style={styles.text}>
            Modificar Perfil
          </Text>
        </TouchableOpacity>

        <LogoutButton />
      </SafeAreaView>
    );
  }

  return null;
}

export default Menu;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
    justifyContent: "center",
    backgroundColor: "#fff",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 30,
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: 10,
  },

  subtitle: {
    textAlign: "center",
    marginBottom: 30,
    fontSize: 18,
  },

  button: {
    backgroundColor: "#28a745",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 5,
  },

  buttonMenu: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 5,
  },

  red: {
    backgroundColor: "red",
  },

  text: {
    color: "#fff",
    fontWeight: "bold",
  },
});