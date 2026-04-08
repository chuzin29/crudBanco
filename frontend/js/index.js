let usuarioActual = null;

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach((b, i) => {
        b.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'registro' && i === 1));
    });
    document.getElementById('panelLogin').classList.toggle('active', tab === 'login');
    document.getElementById('panelRegistro').classList.toggle('active', tab === 'registro');
}

async function registrar() {
    const datos = {
        nombre: document.getElementById('regNombre').value.trim(),
        correo: document.getElementById('regCorreo').value.trim(),
        contrasena: document.getElementById('regPass').value
    };
    if (!datos.nombre || !datos.correo || !datos.contrasena) {
        showMsg('msgRegistro', 'Completa todos los campos', 'error');
        return;
    }
    try {
        const res = await fetch('http://localhost:3001/registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        const resultado = await res.json();
        if (res.ok) {
            showMsg('msgRegistro', 'Cuenta creada — Ahora inicia sesión', 'exito');
            ['regNombre','regCorreo','regPass'].forEach(id => document.getElementById(id).value = '');
            setTimeout(() => switchTab('login'), 1800);
        } else {
            showMsg('msgRegistro', resultado.error || 'Error al registrar', 'error');
        }
    } catch {
        showMsg('msgRegistro', 'No se puede conectar al servidor', 'error');
    }
}

async function login() {
    const credenciales = {
        correo: document.getElementById('loginCorreo').value.trim(),
        contrasena: document.getElementById('loginPass').value
    };
    try {
        const res = await fetch('http://localhost:3001/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credenciales)
        });
        const resultado = await res.json();
        if (res.ok) {
            usuarioActual = resultado;
            if (resultado.es_admin === 1) {
                localStorage.setItem('esAdmin', '1');
                localStorage.setItem('adminId', resultado.id);
                window.location.href = 'admin.html';
            } else {
                document.getElementById('pantallaLogin').style.display = 'none';
                document.getElementById('pantallaUsuario').style.display = 'block';
                document.getElementById('userNombre').textContent = resultado.nombre;
                document.getElementById('userSaldo').textContent = parseFloat(resultado.saldo).toFixed(2);
            }
        } else {
            showMsg('msgLogin', resultado.error || 'Credenciales incorrectas', 'error');
        }
    } catch {
        showMsg('msgLogin', 'No se puede conectar al servidor', 'error');
    }
}

async function depositar() {
    const monto = parseFloat(document.getElementById('monto').value);
    if (!monto || monto <= 0) { showMsg('msgOperacion', 'Ingresa un monto válido', 'error'); return; }
    try {
        const res = await fetch('http://localhost:3001/depositar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: usuarioActual.id, monto })
        });
        const resultado = await res.json();
        showMsg('msgOperacion', `${resultado.mensaje}`, 'exito');
        document.getElementById('monto').value = '';
        await actualizarSaldo();
    } catch {
        showMsg('msgOperacion', 'Error de conexión', 'error');
    }
}

async function retirar() {
    const monto = parseFloat(document.getElementById('monto').value);
    if (!monto || monto <= 0) { showMsg('msgOperacion', 'Ingresa un monto válido', 'error'); return; }
    try {
        const res = await fetch('http://localhost:3001/retirar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: usuarioActual.id, monto })
        });
        const resultado = await res.json();
        if (res.ok) {
            showMsg('msgOperacion', `${resultado.mensaje}`, 'exito');
            document.getElementById('monto').value = '';
            await actualizarSaldo();
        } else {
            showMsg('msgOperacion', resultado.error, 'error');
        }
    } catch {
        showMsg('msgOperacion', 'Error de conexión', 'error');
    }
}

async function actualizarSaldo() {
    const res = await fetch(`http://localhost:3001/usuario/${usuarioActual.id}`);
    const usuario = await res.json();
    usuarioActual.saldo = usuario.saldo;
    document.getElementById('userSaldo').textContent = parseFloat(usuario.saldo).toFixed(2);
}

function cerrarSesion() {
    usuarioActual = null;
    document.getElementById('pantallaUsuario').style.display = 'none';
    document.getElementById('pantallaLogin').style.display = 'block';
    document.getElementById('loginCorreo').value = '';
    document.getElementById('loginPass').value = '';
}

function showMsg(id, text, tipo) {
    const el = document.getElementById(id);
    el.textContent = text;
    el.className = `msg ${tipo} show`;
    setTimeout(() => { el.className = 'msg'; el.textContent = ''; }, 4000);
}

window.switchTab = switchTab;
window.login = login;
window.registrar = registrar;
window.depositar = depositar;
window.retirar = retirar;
window.cerrarSesion = cerrarSesion;