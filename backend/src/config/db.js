const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'banco_simple',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error conectando a MySQL:', err.message);
        process.exit(1);
    }
    console.log('Conectado a MySQL');
    connection.release();
});

module.exports = pool.promise(); 