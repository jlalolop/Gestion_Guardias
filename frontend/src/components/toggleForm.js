import styles from "./styles.module.css";

function ToggleForm({visible, setVisible, textoAbrir, textoCerrar}){
    return(
        <button onClick={() => setVisible(!visible)} className={styles.button}>
            { visible ? textoCerrar : textoAbrir }
        </button>
    );
};

export default ToggleForm;