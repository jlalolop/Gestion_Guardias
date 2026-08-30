import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import LogoutButton from "../components/Logout";
import EspaciosButton from "../components/espaciosButton";
import ToggleForm from "../components/toggleForm";
import styles from "../components/styles.module.css";
import Swal from "sweetalert2";

function ModificarEspacio() {
    const [espacio, setEspacio] = useState({});
    const [mostrarForm, setMostrarForm] = useState(false);
    const [nombre, setNombre] = useState("");

    const idEspacio = JSON.parse(localStorage.getItem("idEspacio"));
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        navigate("/");
    }

    const fetchEspacio = async () => {
        try {
            const res = await API.get(`/api/espacios/${idEspacio}`);
            setEspacio(res.data);
        } catch (error) {
            console.error("Error cargando espacio:", error);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate("/");
        } else if (user.rol !== "ADMIN") {
            navigate("/menu");
        } else {
            fetchEspacio();
        }
    }, []);

    const updateEspacio = async (e) => {
        e.preventDefault();

        try {
            const resUpdate = await API.put(`/api/espacios/${idEspacio}`, {
                nombre: nombre,
            });

            Swal.fire({
                icon: "success",
                title: "Espacio actualizado",
                text: "El espacio se ha actualizado correctamente"
            });
            fetchEspacio();
            setMostrarForm(false);
            setNombre("");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "ERROR!!!",
                text: error.response?.data?.message
            });
        }
    };

    return (
        <div className={styles.body}>
            <div className={styles.table}>
                <h1 className={styles.title}>Modificar Espacio</h1>

                <table className={styles.tableElement}>
                    <thead className={styles.thead}>
                        <tr>
                            <th className={styles.cell}>Id</th>
                            <th className={styles.cell}>Nombre</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr className={styles.rowHover}>
                            <td className={styles.cell}>{espacio?.id_espacio}</td>
                            <td className={styles.cell}>{espacio?.nombre}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <ToggleForm
                visible={mostrarForm}
                setVisible={setMostrarForm}
                textoAbrir="Modificar Espacio"
                textoCerrar="Cerrar Formulario"
            />

            {mostrarForm && (
                <div className={styles.createForm}>
                    <h2 className={styles.subtitle}>Modificar Espacio</h2>

                    <form onSubmit={updateEspacio}>
                        <input
                            className={styles.input}
                            type="text"
                            placeholder="Nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                        />

                        <button
                            className={styles.button}
                            type="submit"
                        >
                            Guardar Cambios
                        </button>
                    </form>
                </div>
            )}

            <div className={styles.buttons}>
                <EspaciosButton texto="Volver al Menu de Espacios" />
                <LogoutButton />
            </div>
        </div>
    );
}

export default ModificarEspacio;