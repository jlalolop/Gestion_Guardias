require("dotenv").config();

const mysql = require("mysql2");
const fs = require("fs");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        ca: fs.readFileSync(process.env.DB_CA)
    },

    
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 0,

  
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});


pool.getConnection((err, connection) => {
    if (err) {
        console.error("Error conexión:", err);
    } else {
        console.log("TiDB conectado");
        connection.release();
    }
});

module.exports = pool;