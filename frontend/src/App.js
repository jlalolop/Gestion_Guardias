import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Menu from "./pages/Menu";
import Aulas from "./pages/Aulas";
import ModificarAula from "./pages/ModificarAula";
import Espacios from "./pages/Espacios";
import ModificarEspacio from "./pages/ModificarEspacio";
import Guardias from "./pages/Guardias";
import ModificarGuardia from "./pages/ModificarGuardia";
import ModificarIncidencia from "./pages/ModificarIncidencia";
import Profesores from "./pages/Profesores";
import ModificarProfesor from "./pages/ModificarProfesor";
import GuardiasPorProfesor from "./pages/GuardiasPorProfesor";
import GuardiasPorAula from "./pages/GuardiasPorAula";
import GuardiasPorEspacio from "./pages/GuardiasPorEspacio";
import MenuGuardiaDirector from "./pages/MenuGuardiasDirector";
import GuardiasConIncidencias from "./pages/GuardiasConIncidencias";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/aulas" element={<Aulas />} />
        <Route path="/modificarAula" element={<ModificarAula />} />
        <Route path="/espacios" element={<Espacios />} />
        <Route path="/modificarEspacio" element={<ModificarEspacio />} />
        <Route path="/guardias" element={<Guardias />} />
        <Route path="/modificarGuardia" element={<ModificarGuardia />} />
        <Route path="/modificarIncidencia" element={<ModificarIncidencia/>}/>
        <Route path="/profesores" element={<Profesores />} />
        <Route path="/modificarProfesor" element={<ModificarProfesor/>}/>
        <Route path="/guardiasProfesor" element={<GuardiasPorProfesor/>}/>
        <Route path="/guardiasAula" element={<GuardiasPorAula />}/>
        <Route path="/guardiasEspacio" element={<GuardiasPorEspacio />}/>
        <Route path="/guardiasIncidencias" element={<GuardiasConIncidencias />}/>
        <Route path="/menuGuardiasDirector" element={<MenuGuardiaDirector />}/>
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
