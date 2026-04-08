if (localStorage.getItem('esAdmin') !== '1') {
    window.location.href = 'index.html';
}

let usuarios = [];
let editandoId = null;
let modoCrear = false;
let chartDonut, chartBar;

async function cargarUsuarios() {
    try {
        const res = await fetch('http://localhost:3001/admin/usuarios');
        if (!res.ok) throw new Error();
        usuarios = await res.json();
        renderTabla(usuarios);
        actualizarStats(usuarios);
        renderCharts(usuarios);
    } catch {
        document.getElementById('cuerpoTabla').innerHTML = `
            <tr class="loading-row">
                <td colspan="5">Error al cargar — Verifica que el servidor esté en línea</td>
            </tr>`;
    }
}

function actualizarStats(data) {
    const total = data.length;
    const saldoTotal = data.reduce((s, u) => s + parseFloat(u.saldo || 0), 0);
    const promedio = total > 0 ? saldoTotal / total : 0;
    const admins = data.filter(u => u.es_admin == 1).length;

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statSaldo').textContent = '$' + saldoTotal.toFixed(0);
    document.getElementById('statPromedio').textContent = '$' + promedio.toFixed(0);
    document.getElementById('statAdmins').textContent = admins;
}

function renderTabla(data) {
    const tbody = document.getElementById('cuerpoTabla');
    if (data.length === 0) {
        tbody.innerHTML = `<tr class="loading-row"><td colspan="5">Sin usuarios registrados</td></tr>`;
        return;
    }
    tbody.innerHTML = data.map(u => {
        const initials = u.nombre.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
        const saldo = parseFloat(u.saldo || 0).toFixed(2);
        const esAdmin = u.es_admin == 1;
        return `
        <tr>
            <td style="color: var(--muted); font-size:13px;">#${u.id}</td>
            <td>
                <div class="user-cell">
                    <div class="user-avatar">${initials}</div>
                    <div>
                        <div class="user-name">${u.nombre}</div>
                        <div class="user-email">${u.correo}</div>
                    </div>
                </div>
            </td>
            <td class="saldo-cell">$${saldo}</td>
            <td>
                <span class="badge ${esAdmin ? 'badge-admin' : 'badge-user'}">
                    ${esAdmin ? 'Admin' : 'Usuario'}
                </span>
            </td>
            <td>
                <div class="actions">
                    <button class="btn-sm btn-edit" onclick="abrirEditar(${u.id})">Editar</button>
                    <button class="btn-sm btn-del" onclick="eliminar(${u.id}, '${u.nombre}')">Eliminar</button>
                </div>
            </td>
        </tr>`;
    }).join('');
}

function filtrarTabla() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const filtrados = usuarios.filter(u =>
        u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q)
    );
    renderTabla(filtrados);
}

function renderCharts(data) {
    const ranges = [
        { label: '$0', count: data.filter(u => u.saldo == 0).length },
        { label: '$1–100', count: data.filter(u => u.saldo > 0 && u.saldo <= 100).length },
        { label: '$101–500', count: data.filter(u => u.saldo > 100 && u.saldo <= 500).length },
        { label: '$500+', count: data.filter(u => u.saldo > 500).length },
    ];

    const donutCtx = document.getElementById('chartDonut').getContext('2d');
    if (chartDonut) chartDonut.destroy();
    chartDonut = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
            labels: ranges.map(r => r.label),
            datasets: [{
                data: ranges.map(r => r.count),
                backgroundColor: ['#4fffb0','#00c8ff','#a78bfa','#ff4d6d'],
                borderColor: '#11151f',
                borderWidth: 3,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '68%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#6b7280', font: { family: 'DM Sans', size: 12 }, boxWidth: 12, padding: 16 }
                }
            }
        }
    });

    const top5 = [...data].sort((a,b) => b.saldo - a.saldo).slice(0,5);
    const barCtx = document.getElementById('chartBar').getContext('2d');
    if (chartBar) chartBar.destroy();
    chartBar = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: top5.map(u => u.nombre.split(' ')[0]),
            datasets: [{
                label: 'Saldo ($)',
                data: top5.map(u => parseFloat(u.saldo)),
                backgroundColor: 'rgba(79,255,176,0.15)',
                borderColor: '#4fffb0',
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    ticks: { color: '#6b7280', font: { family: 'DM Sans' } },
                    grid: { color: 'rgba(255,255,255,0.04)' },
                    border: { color: 'rgba(255,255,255,0.07)' }
                },
                y: {
                    ticks: { color: '#6b7280', font: { family: 'DM Sans' }, callback: v => '$' + v },
                    grid: { color: 'rgba(255,255,255,0.04)' },
                    border: { color: 'rgba(255,255,255,0.07)' }
                }
            }
        }
    });
}

function abrirCrear() {
    modoCrear = true;
    editandoId = null;
    document.getElementById('modalTitulo').textContent = 'Nuevo usuario';
    ['editNombre','editCorreo','editPass','editSaldo'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('editAdmin').value = '0';
    document.getElementById('msgModal').className = 'msg-modal';
    document.getElementById('modalOverlay').classList.add('open');
}

async function abrirEditar(id) {
    modoCrear = false;
    editandoId = id;
    const u = usuarios.find(u => u.id == id);
    if (!u) return;
    document.getElementById('modalTitulo').textContent = 'Editar usuario';
    document.getElementById('editNombre').value = u.nombre;
    document.getElementById('editCorreo').value = u.correo;
    document.getElementById('editPass').value = '';
    document.getElementById('editSaldo').value = parseFloat(u.saldo).toFixed(2);
    document.getElementById('editAdmin').value = u.es_admin || '0';
    document.getElementById('msgModal').className = 'msg-modal';
    document.getElementById('modalOverlay').classList.add('open');
}

async function guardar() {
    const datos = {
        nombre: document.getElementById('editNombre').value.trim(),
        correo: document.getElementById('editCorreo').value.trim(),
        saldo: parseFloat(document.getElementById('editSaldo').value) || 0,
        es_admin: parseInt(document.getElementById('editAdmin').value)
    };
    const pass = document.getElementById('editPass').value;
    if (pass) datos.contrasena = pass;

    if (!datos.nombre || !datos.correo) {
        showMsgModal('Nombre y correo son obligatorios', 'error');
        return;
    }
    if (modoCrear && !pass) {
        showMsgModal('La contraseña es obligatoria al crear', 'error');
        return;
    }

    try {
        let res, url, method;
        if (modoCrear) {
            url = 'http://localhost:3001/registro';
            method = 'POST';
            datos.contrasena = pass;
            res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
        } else {
            url = `http://localhost:3001/admin/usuario/${editandoId}`;
            res = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
        }
        if (res.ok) {
            cerrarModal();
            toast('Usuario ' + (modoCrear ? 'creado' : 'actualizado') + ' correctamente', 'exito');
            cargarUsuarios();
        } else {
            const err = await res.json();
            showMsgModal(err.error || 'Error al guardar', 'error');
        }
    } catch {
        showMsgModal('Error de conexión', 'error');
    }
}

async function eliminar(id, nombre) {
    if (!confirm(`¿Eliminar a "${nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
        const res = await fetch(`http://localhost:3001/admin/usuario/${id}`, { method: 'DELETE' });
        if (res.ok) {
            toast('Usuario eliminado', 'exito');
            cargarUsuarios();
        } else {
            toast('Error al eliminar', 'error');
        }
    } catch {
        toast('Error de conexión', 'error');
    }
}

function cerrarModal() {
    document.getElementById('modalOverlay').classList.remove('open');
    editandoId = null;
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = 'index.html';
}

function showMsgModal(text, tipo) {
    const el = document.getElementById('msgModal');
    el.textContent = text;
    el.className = `msg-modal ${tipo} show`;
}

function toast(text, tipo) {
    const el = document.getElementById('toast');
    el.textContent = text;
    el.className = `toast ${tipo} show`;
    setTimeout(() => el.className = 'toast', 3500);
}


document.getElementById('modalOverlay').addEventListener('click', function(e) {
    if (e.target === this) cerrarModal();
});

cargarUsuarios();

window.abrirCrear = abrirCrear;
window.abrirEditar = abrirEditar;
window.eliminar = eliminar;
window.guardar = guardar;
window.cerrarModal = cerrarModal;
window.cerrarSesion = cerrarSesion;
window.filtrarTabla = filtrarTabla;