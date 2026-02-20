const URL_API = 'http://localhost:3000';
let userAuth = null;

document.addEventListener('DOMContentLoaded', () => {
    // REQUISITO 1: Búsqueda y Validación sin recarga
    document.getElementById('formBusqueda').addEventListener('submit', async (e) => {
        e.preventDefault();
        const doc = document.getElementById('docInput').value;
        const status = document.getElementById('statusUsuario');

        const res = await fetch(`${URL_API}/usuarios?documento=${doc}`);
        const data = await res.json();

        if (data.length > 0) {
            userAuth = data[0];
            status.innerHTML = `<span class="success">Usuario verificado: ${userAuth.nombre}</span>`;
            // DESPLEGAR SECCIONES TRAS VALIDAR
            document.getElementById('seccionRegistro').classList.remove('hidden');
            document.getElementById('seccionTabla').classList.remove('hidden');
            listarTareas();
        } else {
            status.innerHTML = `<span class="error">El usuario no está registrado en el sistema.</span>`;
            document.getElementById('seccionRegistro').classList.add('hidden');
            document.getElementById('seccionTabla').classList.add('hidden');
        }
    });

    // REQUISITO 2: Registro de Tareas (POST)
    document.getElementById('formRegistro').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSubmit = e.target.querySelector('button[type="submit"]');
        const textoOriginal = btnSubmit.textContent;
        
        // Feedback visual: cambiar botón a estado de carga
        btnSubmit.textContent = 'Guardando...';
        btnSubmit.disabled = true;

        const nuevaTarea = {
            documento: userAuth.documento, // Asociar tarea al usuario
            titulo: document.getElementById('titulo').value,
            descripcion: document.getElementById('descripcion').value,
            estado: document.getElementById('estado').value
        };

        try {
            const res = await fetch(`${URL_API}/tareas`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(nuevaTarea)
            });

            if (res.ok) {
                e.target.reset();
                await listarTareas(); // Actualizar interfaz en tiempo real
                
                // Mostrar mensaje de éxito
                const statusMsg = document.createElement('div');
                statusMsg.className = 'success-msg';
                statusMsg.textContent = '✓ Tarea guardada exitosamente';
                document.getElementById('seccionRegistro').insertBefore(statusMsg, document.getElementById('seccionRegistro').firstChild.nextSibling);
                
                // Eliminar mensaje después de 3 segundos
                setTimeout(() => statusMsg.remove(), 3000);
                
                // Desplazar a la tabla para ver la nueva tarea
                document.getElementById('seccionTabla').scrollIntoView({ behavior: 'smooth' });
            }
        } catch (error) {
            alert('Error al guardar la tarea: ' + error);
        } finally {
            // Restaurar botón a estado normal
            btnSubmit.textContent = textoOriginal;
            btnSubmit.disabled = false;
        }
    });

    // Form Update listener
    document.getElementById('formUpdate').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('updateId').value;
        const body = {
            titulo: document.getElementById('updateTitulo').value,
            descripcion: document.getElementById('updateDesc').value,
            estado: document.getElementById('updateEstado').value
        };
        await fetch(`${URL_API}/tareas/${id}`, {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(body)
        });
        cerrarModal();
        listarTareas();
    });
});

// REQUISITO 3: Manipulación del DOM (Listar/READ)
async function listarTareas() {
    const res = await fetch(`${URL_API}/tareas?documento=${userAuth.documento}`);
    const tareas = await res.json();
    
    document.getElementById('contador').innerText = `${tareas.length} registros`;
    const tbody = document.getElementById('tablaCuerpo');
    tbody.innerHTML = ''; 

    tareas.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${t.titulo}</td>
            <td>${t.descripcion}</td>
            <td>${t.estado}</td>
            <td>
                <button onclick="abrirEditar('${t.id}')" style="color:blue">Actualizar</button>
                <button onclick="eliminar('${t.id}')" style="color:red">Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// FUNCIONES PARA UPDATE Y DELETE
async function eliminar(id) {
    if(confirm("¿Borrar tarea?")) {
        await fetch(`${URL_API}/tareas/${id}`, { method: 'DELETE' });
        listarTareas();
    }
}

async function abrirEditar(id) {
    const res = await fetch(`${URL_API}/tareas/${id}`);
    const t = await res.json();
    document.getElementById('updateId').value = t.id;
    document.getElementById('updateTitulo').value = t.titulo;
    document.getElementById('updateDesc').value = t.descripcion;
    document.getElementById('modalUpdate').classList.remove('hidden');
}

function cerrarModal() { document.getElementById('modalUpdate').classList.add('hidden'); }