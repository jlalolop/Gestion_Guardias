import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

import LogoutButton from "../components/logoutButton";
import GuardiasButton from "../components/guardiasButton";
import MenuButton from "../components/menuButton";

function MenuGuardiaDirector() {
  const navigation = useNavigation();

  const [user, setUser] = React.useState(null);
  const [profesorRegistrado, setProfesorRegistrado] = React.useState(null);

  useEffect(() => {
    const loadData = async () => {
      const userStorage = await AsyncStorage.getItem("user");
      const profesorStorage = await AsyncStorage.getItem("profesor");

      if (!userStorage) {
        navigation.replace("Login");
        return;
      }

      const userParsed = JSON.parse(userStorage);
      const profesorParsed = JSON.parse(profesorStorage);

      setUser(userParsed);
      setProfesorRegistrado(profesorParsed);

      if (profesorParsed?.ocupacion !== "DIRECTOR") {
        navigation.replace("Menu");
      }
    };

    loadData();
  }, []);

  if (!profesorRegistrado || profesorRegistrado?.ocupacion !== "DIRECTOR") {
    return null;
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <Text style={styles.title}>Menú Guardias</Text>

        <View style={styles.buttons}>
          <GuardiasButton texto="Calendario" />

          <TouchableOpacity
            style={styles.buttonMenu}
            onPress={() => navigation.navigate("GuardiasPorProfesor")}
          >
            <Text style={styles.buttonText}>Guardias por Profesor</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonMenu}
            onPress={() => navigation.navigate("GuardiasPorAula")}
          >
            <Text style={styles.buttonText}>Guardias por Aula</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonMenu}
            onPress={() => navigation.navigate("GuardiasPorEspacio")}
          >
            <Text style={styles.buttonText}>Guardias por Espacio</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buttonMenu}
            onPress={() => navigation.navigate("GuardiasConIncidencias")}
          >
            <Text style={styles.buttonText}>
              Guardias con Incidencias
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomButtons}>
          <MenuButton texto="Volver al Menu" />
          <LogoutButton />
          
        </View>
      </View>
    </SafeAreaView>
  );
}

export default MenuGuardiaDirector;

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

  buttons: {
    marginTop: 10,
    gap: 10,
  },

  bottomButtons: {
    marginTop: "auto",
    gap: 10,
  },

  button: {
    backgroundColor: "#28a745",
    padding: 12,
    borderRadius: 8,
  },

  buttonMenu: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 5,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});