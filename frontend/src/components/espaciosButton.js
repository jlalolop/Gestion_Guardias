import { useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

function EspaciosButton({texto}){
    const navigate = useNavigate();

    const navigateEspacios = () => {
        navigate('/espacios')
    }

    return (
        <button onClick={navigateEspacios} className={styles.button}>
            {texto}
        </button>
    );
}

export default EspaciosButton;