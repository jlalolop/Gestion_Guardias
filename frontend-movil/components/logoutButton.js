import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

function LogoutButton() {
  const navigation = useNavigation();

  const logout = async () => {
    await AsyncStorage.clear();
    navigation.navigate("Login");
  };

  return (
    <TouchableOpacity style={styles.button} onPress={logout}>
      <Text style={styles.text}>Cerrar Sesión</Text>
    </TouchableOpacity>
  );
}

export default LogoutButton;

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#dc3545",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 5,
  },
  text: {
    color: "#fff",
    fontWeight: "bold",
  },
});