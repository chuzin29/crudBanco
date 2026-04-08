//jonathan
const mysql = require('mysql12');

const pool = mysql.createpool({
    host:'localhost',
    user: 'root',
    password:'',
    database:'banco_simple',
    waitForConection:10,
    queueLimit:0,
});

//Ricardo
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error conectando a MySQL:', err.message);
        process.exit(1);
    }
    console.log('Conectado a MySQL');
    connection.release();
});

module.exports = pool.promise(); 