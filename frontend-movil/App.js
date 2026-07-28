import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Login from "./pages/Login";
import Menu from "./pages/Menu";
import Aulas from "./pages/Aulas";
import Espacios from "./pages/Espacios";
import Guardias from "./pages/Guardias";
import GuardiasConIncidencias from "./pages/GuardiasConIncidencias";
import GuardiasPorAula from "./pages/GuardiasPorAula";
import GuardiasPorEspacio from "./pages/GuardiasPorEspacio";
import GuardiasPorProfesor from "./pages/GuardiasPorProfesor";
import MenuGuardiaDirector from "./pages/MenuGuardiaDirector";
import Profesores from "./pages/Profesores";
import ModificarAula from "./pages/ModificarAula";
import ModificarEspacio from "./pages/ModificarEspacio";
import ModificarGuardia from "./pages/ModificarGuardia";
import ModificarIncidencia from "./pages/ModificarIncidencia";
import ModificarProfesor from "./pages/ModificarProfesor";


const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{
        headerShown: false,
      }}>

        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Menu" component={Menu} />

        <Stack.Screen name="Aulas" component={Aulas} />
        <Stack.Screen name="Profesores" component={Profesores} />
        <Stack.Screen name="Espacios" component={Espacios} />
        <Stack.Screen name="Guardias" component={Guardias} />
        <Stack.Screen name="GuardiasPorAula" component={GuardiasPorAula} />
        <Stack.Screen name="GuardiasConIncidencias" component={GuardiasConIncidencias} />
        <Stack.Screen name="GuardiasPorEspacio" component={GuardiasPorEspacio} />
        <Stack.Screen name="GuardiasPorProfesor" component={GuardiasPorProfesor} />
        <Stack.Screen name="MenuGuardiasDirector" component={MenuGuardiaDirector} />
        <Stack.Screen name="ModificarAula" component={ModificarAula} />
        <Stack.Screen name="ModificarEspacio" component={ModificarEspacio} />
        <Stack.Screen name="ModificarGuardia" component={ModificarGuardia} />
        <Stack.Screen name="ModificarIncidencia" component={ModificarIncidencia} />
        <Stack.Screen name="ModificarProfesor" component={ModificarProfesor} />



      </Stack.Navigator>
    </NavigationContainer>
  );
}
