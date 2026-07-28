import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

function ToggleForm({
  visible,
  setVisible,
  textoAbrir,
  textoCerrar,
}) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={() => setVisible(!visible)}
    >
      <Text style={styles.text}>
        {visible ? textoCerrar : textoAbrir}
      </Text>
    </TouchableOpacity>
  );
}

export default ToggleForm;

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#28a745",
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