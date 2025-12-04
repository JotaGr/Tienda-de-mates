// Manejo del formulario de contacto
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-contacto');
    const mensajeDiv = document.getElementById('form-mensaje');
    const btnEnviar = document.getElementById('btn-enviar');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Deshabilitar botón durante el envío
        btnEnviar.disabled = true;
        btnEnviar.textContent = 'Enviando...';
        mensajeDiv.textContent = '';
        mensajeDiv.className = 'form-mensaje';

        const formData = new FormData(form);
        
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                mensajeDiv.textContent = '¡Mensaje enviado con éxito! Te responderemos pronto.';
                mensajeDiv.className = 'form-mensaje form-mensaje-exito';
                form.reset();
            } else {
                throw new Error('Error al enviar el formulario');
            }
        } catch (error) {
            mensajeDiv.textContent = 'Hubo un error al enviar tu mensaje. Por favor, intenta nuevamente.';
            mensajeDiv.className = 'form-mensaje form-mensaje-error';
        } finally {
            btnEnviar.disabled = false;
            btnEnviar.textContent = 'Enviar';
        }
    });

    // Validación en tiempo real
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', () => {
            const email = emailInput.value;
            if (email && !isValidEmail(email)) {
                emailInput.setCustomValidity('Por favor, ingresa un email válido');
            } else {
                emailInput.setCustomValidity('');
            }
        });
    }
});

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

