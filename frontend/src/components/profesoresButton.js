import { useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

function ProfesoresButton({texto}){
    const navigate = useNavigate();

    const navigateProfesores = () => {
        navigate('/profesores')
    }

    return (
        <button onClick={navigateProfesores} className={styles.button}>
            {texto}
        </button>
    );
}

export default ProfesoresButton;