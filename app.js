// Manejo del modal de login (funciona en cualquier página)
document.addEventListener('DOMContentLoaded', function() {
    const loginModal = document.getElementById('loginModal');
    const loginBtn = document.getElementById('loginBtn');
    const closeModal = document.getElementById('closeModal');

    // Mostrar / ocultar modal
    if (loginBtn && loginModal && closeModal) {
        loginBtn.onclick = function() {
            loginModal.style.display = 'block';
        };

        closeModal.onclick = function() {
            loginModal.style.display = 'none';
        };

        window.onclick = function(event) {
            if (event.target === loginModal) {
                loginModal.style.display = 'none';
            }
        };
    }
    
    // Capturamos el formulario
    const form = document.getElementById("formLogin");

    form.addEventListener("submit", async (e) => {
        e.preventDefault(); // evita que la página se recargue
        
        const login = document.getElementById("login").value;
        const contrasena = document.getElementById("password").value;

        try {
            const res = await fetch("http://localhost:3000/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    cuenta: login,
                    contrasena: contrasena
                })
            });

            let data;
            try {
                data = await res.json();
            } catch (parseErr) {
                console.warn("Respuesta no JSON del servidor", parseErr);
                data = {};
            }

            if (res.ok) {
                const cuenta = data.usuario?.cuenta;
                if (cuenta) {
                // Guardar en localStorage
                localStorage.setItem("cuenta", login);
                localStorage.setItem("contrasena", contrasena);

                // Mostrar alerta bonita y luego actualizar el nombre
                Swal.fire({
                    icon: 'success',
                    title: '¡Bienvenido!',
                    text: `Acceso permitido: ${cuenta}`,
                    footer: 'Datos guardados en localStorage ',
                    confirmButtonColor: '#4CAF50'
                }).then(() => {
                    // Mostrar nombre junto al candado DESPUÉS de cerrar el Swal
                    const userNameSpan = document.getElementById('user-name');
                    if (userNameSpan) userNameSpan.textContent = "👋 " + cuenta;

                    // Cerrar modal automáticamente
                    loginModal.style.display = 'none';
                });
            }
            else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error inesperado',
                        text: 'La respuesta del servidor no contiene datos del usuario.',
                        confirmButtonColor: '#e74c3c'
                    });
                }
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error al iniciar sesión',
                    text: data?.error ?? `Error ${res.status}: ${res.statusText}`,
                    confirmButtonColor: '#e74c3c'
                });

                // limpiar campos tras error
                document.getElementById("login").value = "";
                document.getElementById("password").value = "";
            }

        } catch (err) {
            console.error("Error al conectar con el servidor:", err);
            Swal.fire({
                icon: 'warning',
                title: 'Error de conexión',
                text: 'No se pudo contactar con el servidor. Intenta más tarde.',
                confirmButtonColor: '#f39c12'
            });
        }
    });
});