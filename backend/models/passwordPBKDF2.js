const crypto = require('crypto');

const ITERATIONS = 65536;
const KEY_LENGTH = 32; 
const DIGEST = 'sha256';

/*
En este codigo realizamos todo lo relacionado con las verificacion de las contraseña o la creacion de los hash para
guardarlos en la base de datos, utilizamos la libreria crypto, usando el algoritmo PBKDF2.
*/

function generateSalt() {
    return crypto.randomBytes(16); 
}


function hashPassword(password, salt) {
    const hash = crypto.pbkdf2Sync(
        password,
        salt,
        ITERATIONS,
        KEY_LENGTH,
        DIGEST
    );

    
    return `${salt.toString('base64')}:${hash.toString('base64')}`;
}


function verifyPassword(password, storedHash) {
    const [saltBase64, hashBase64] = storedHash.split(':');

    const salt = Buffer.from(saltBase64, 'base64');

    const newHash = crypto.pbkdf2Sync(
        password,
        salt,
        ITERATIONS,
        KEY_LENGTH,
        DIGEST
    );

    return newHash.toString('base64') === hashBase64;
}

module.exports = {
    generateSalt,
    hashPassword,
    verifyPassword
};