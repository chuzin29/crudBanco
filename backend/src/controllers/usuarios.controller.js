const db = require('../config/db');
const crypto = require('crypto');

function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// REGISTRO
exports.registro = async (req, res) => {
    const { nombre, correo, contrasena } = req.body;
    const hashedPassword = hashPassword(contrasena);

    const sql = 'INSERT INTO usuarios (nombre, correo, contrasena) VALUES (?, ?, ?)';
    try {
        const [result] = await db.execute(sql, [nombre, correo, hashedPassword]);
        res.json({ mensaje: 'Cuenta creada', id: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Correo ya existe' });
        }
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// LOGIN
exports.login = async (req, res) => {
    const { correo, contrasena } = req.body;
    const hashedPassword = hashPassword(contrasena);

    const sql = 'SELECT id, nombre, saldo, es_admin FROM usuarios WHERE correo = ? AND contrasena = ?';

    try {
        const [results] = await db.execute(sql, [correo, hashedPassword]);

        if (results.length === 0) {
            return res.status(401).json({ error: 'Datos incorrectos' });
        }

        res.json(results[0]);
    } catch (err) {
        res.status(500).json({ error: 'Error interno' });
    }
};

// OBTENER USUARIO
exports.obtenerUsuario = async (req, res) => {
    try {
        const [results] = await db.execute('SELECT id, nombre, saldo FROM usuarios WHERE id = ?', [req.params.id]);
        if (results.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json(results[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error interno' });
    }
};

// DEPOSITAR
exports.depositar = async (req, res) => {
    const { id, monto } = req.body;
    if (monto <= 0) return res.status(400).json({ error: 'Monto debe ser positivo' });
    try {
        await db.execute('UPDATE usuarios SET saldo = saldo + ? WHERE id = ?', [monto, id]);
        res.json({ mensaje: `Depósito de $${monto} realizado` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al depositar' });
    }
};

// RETIRAR
exports.retirar = async (req, res) => {
    const { id, monto } = req.body;
    if (monto <= 0) return res.status(400).json({ error: 'Monto debe ser positivo' });
    try {
        const [rows] = await db.execute('SELECT saldo FROM usuarios WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Usuario no existe' });
        if (rows[0].saldo >= monto) {
            await db.execute('UPDATE usuarios SET saldo = saldo - ? WHERE id = ?', [monto, id]);
            res.json({ mensaje: `Retiro de $${monto} realizado` });
        } else {
            res.status(400).json({ error: 'Saldo insuficiente' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al retirar' });
    }
};

// ADMIN: obtener todos
exports.obtenerTodos = async (req, res) => {
    try {
        const [results] = await db.execute('SELECT id, nombre, correo, saldo FROM usuarios');
        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
};

// ADMIN: editar
exports.editar = async (req, res) => {
    const { nombre, correo, saldo } = req.body;
    try {
        await db.execute('UPDATE usuarios SET nombre=?, correo=?, saldo=? WHERE id=?', [nombre, correo, saldo, req.params.id]);
        res.json({ mensaje: 'Usuario actualizado' });
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Error al actualizar' });
    }
};

// ADMIN: eliminar
exports.eliminar = async (req, res) => {
    try {
        await db.execute('DELETE FROM usuarios WHERE id=?', [req.params.id]);
        res.json({ mensaje: 'Usuario eliminado' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al eliminar' });
    }
};