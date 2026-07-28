const crypto = require('crypto');

// Configuración
const ITERATIONS = 65536;
const KEY_LENGTH = 32; // 256 bits = 32 bytes
const DIGEST = 'sha256';

// Generar salt
function generateSalt() {
    return crypto.randomBytes(16); // 128 bits
}

// Hashear contraseña
function hashPassword(password, salt) {
    const hash = crypto.pbkdf2Sync(
        password,
        salt,
        ITERATIONS,
        KEY_LENGTH,
        DIGEST
    );

    // Guardar salt + hash en Base64
    return `${salt.toString('base64')}:${hash.toString('base64')}`;
}

// Verificar contraseña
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