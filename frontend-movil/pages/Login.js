import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../services/api";

function Login({ navigation }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await API.post("/api/login", {
        correo,
        password
      });

      await AsyncStorage.setItem("token", res.data.token);
      await AsyncStorage.setItem(
        "user",
        JSON.stringify(res.data.user)
      );

      navigation.navigate("Menu");

    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Login incorrecto"
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LOGIN</Text>

      <TextInput
        style={styles.input}
        placeholder="Correo"
        value={correo}
        onChangeText={setCorreo}
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
      >
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 30,
    backgroundColor: "#fff"
  },

  title: {
    fontSize: 32,
    textAlign: "center",
    marginBottom: 40,
    fontWeight: "bold"
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    marginBottom: 15,
    borderRadius: 10
  },

  button: {
    backgroundColor: "#28a745",
    padding: 15,
    borderRadius: 10
  },

  buttonText: {
    color: "white",
    textAlign: "center",
    fontSize: 18
  }
});