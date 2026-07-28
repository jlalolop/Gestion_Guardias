import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

import API from "../services/api";
import LogoutButton from "../components/logoutButton";
import ProfesoresButton from "../components/profesoresButton";
import MenuButton from "../components/menuButton";

function ModificarProfesor() {
  const navigation = useNavigation();

  const [mostrarForm, setMostrarForm] = useState(false);
  const [password, setPassword] = useState("");
  const [correo, setCorreo] = useState("");
  const [ocupacion, setOcupacion] = useState("");
  const [verPassword, setVerPassword] = useState(false);

  const [profesor, setProfesor] = useState({});
  const [user, setUser] = useState(null);
  const [profesorRegistrado, setProfesorRegistrado] = useState(null);
  const [dni, setDni] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const userStorage = await AsyncStorage.getItem("user");
    const profesorStorage = await AsyncStorage.getItem("profesor");
    const dniStorage = await AsyncStorage.getItem("dni");

    if (!userStorage) {
      navigation.replace("Login");
      return;
    }

    if (!dniStorage) {
      navigation.navigate("Menu");
      return;
    }

    const userParsed = JSON.parse(userStorage);
    const profesorParsed = JSON.parse(profesorStorage);
    const dniParsed = JSON.parse(dniStorage);

    setUser(userParsed);
    setProfesorRegistrado(profesorParsed);
    setDni(dniParsed);

    if (
      profesorParsed?.ocupacion === "DIRECTOR" ||
      profesorParsed?.ocupacion === "PROFESOR"
    ) {
      setOcupacion(profesorParsed.ocupacion);
    }

    fetchProfesor(dniParsed);
  };

  const fetchProfesor = async (dni) => {
    try {
      const res = await API.get(`/api/profesores/${dni}`);
      setProfesor(res.data);
      setCorreo(res.data.correo);
    } catch (error) {
      console.log("Error cargando profesor");
    }
  };

  const updateProfesor = async () => {
    try {
      const res = await API.put(`/api/profesores/${dni}`, {
        dni,
        password,
        correo,
        ocupacion,
      });

      alert(res.data.message);
      fetchProfesor(dni);
      setMostrarForm(false);
    } catch (error) {
      alert("Error al actualizar");
    }
  };


  const esAdmin = user?.rol === "ADMIN";
  const esUsuario =
    profesorRegistrado?.ocupacion === "DIRECTOR" ||
    profesorRegistrado?.ocupacion === "PROFESOR";

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView style={styles.container}>

        <Text style={styles.title}>Modificar Profesor</Text>

        
        <View style={styles.row}>
          <Text style={styles.cell}>DNI: {profesor.dni}</Text>
          <Text style={styles.cell}>Nombre: {profesor.nombre}</Text>
          <Text style={styles.cell}>Correo: {profesor.correo}</Text>
          <Text style={styles.cell}>Ocupación: {profesor.ocupacion}</Text>
        </View>

        
        <TouchableOpacity
          style={styles.button}
          onPress={() => setMostrarForm(!mostrarForm)}
        >
          <Text style={styles.buttonText}>
            {mostrarForm
              ? "Cerrar"
              : esAdmin
              ? "Modificar Profesor"
              : "Modificar Perfil"}
          </Text>
        </TouchableOpacity>

        
        {mostrarForm && (
          <View style={styles.form}>
            <Text style={styles.subtitle}>Editar Profesor</Text>

            
            <View>
              <TextInput
                style={styles.input}
                secureTextEntry={!verPassword}
                placeholder="Nueva Contraseña"
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                onPress={() => setVerPassword(!verPassword)}
              >
                <Text>👁️ Mostrar/Ocultar</Text>
              </TouchableOpacity>
            </View>

        
            <TextInput
              style={styles.input}
              placeholder="Correo"
              value={correo}
              onChangeText={setCorreo}
            />

            <View style={{ marginBottom: 10 }}>
              <TouchableOpacity
                onPress={() => setOcupacion("DIRECTOR")}
                disabled={!esAdmin}
              >
                <Text>
                  {ocupacion === "DIRECTOR" ? "🔘" : "⚪"} Director
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setOcupacion("PROFESOR")}
                disabled={!esAdmin}
              >
                <Text>
                  {ocupacion === "PROFESOR" ? "🔘" : "⚪"} Profesor
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={updateProfesor}
            >
              <Text style={styles.buttonText}>
                Guardar Cambios
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ marginTop: 20 }}>
          

          {esAdmin ? (
            <ProfesoresButton texto="Volver al Menu de Profesores" />
          ) : (
            <MenuButton texto="Volver al Menu" />
          )}
          <LogoutButton />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

export default ModificarProfesor;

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