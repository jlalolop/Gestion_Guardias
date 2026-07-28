import { useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

function MenuButton({texto}){
    const navigate = useNavigate();

    const navigateMenu = () => {
        navigate('/menu')
    }

    return (
        <button onClick={navigateMenu} className={styles.button}>
            {texto}
        </button>
    );
}

export default MenuButton;