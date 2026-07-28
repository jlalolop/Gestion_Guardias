import { useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

function AulasButton({texto}){
    const navigate = useNavigate();

    const navigateAulas = () => {
        navigate('/aulas')
    }

    return (
        <button onClick={navigateAulas} className={styles.button}>
            {texto}
        </button>
    );
}

export default AulasButton;