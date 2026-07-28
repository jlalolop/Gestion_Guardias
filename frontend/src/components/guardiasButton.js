import { useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

function GuardiasButton({texto}){
    const navigate = useNavigate();

    const navigateGuardias = () => {
        navigate('/guardias')
    }

    return (
        <button onClick={navigateGuardias} className={styles.button}>
            {texto}
        </button>
    );
}

export default GuardiasButton;