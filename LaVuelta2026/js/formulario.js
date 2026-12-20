class Formulario {
    puntuacion;
    dureza;
    descripcion;
    usuario;
    respuestasCorrectas;
    resultado;

    constructor() {
        this.puntuacion = 0;

        // Respuestas correctas de la etapa 1 (Mónaco > Mónaco), según etapaEsquema.xml
        this.respuestasCorrectas = {
            numero_etapa: 1,
            fecha_etapa: "2026-08-22",
            salida_etapa: "monaco",
            llegada_etapa: "monaco",
            tipo: "contr_individual",
            hitos: ["sin_hitos"],
            longitud_etapa: 9.4,
            desnivel_etapa: 59
        };

        document.querySelector('button[type="submit"]')
            .addEventListener("click", this.analizar.bind(this));
    }

    analizar(event) {
        event.preventDefault();                       // evita recargar la página
        const form = event.target.closest("form");    // formulario del botón pulsado

        this.puntuacion = 0;
        const correctas = this.respuestasCorrectas;

        // Preguntas de texto que puntúan
        ["fecha_etapa", "salida_etapa", "llegada_etapa"].forEach(nombre => {
            const campo = form.querySelector('[name="' + nombre + '"]');
            if (campo.value === correctas[nombre]) {
                this.puntuacion++;
            }
        });

        // Preguntas numéricas que puntúan (se comparan como números)
        ["numero_etapa", "longitud_etapa", "desnivel_etapa"].forEach(nombre => {
            const campo = form.querySelector('[name="' + nombre + '"]');
            if (campo.value !== "" && Number(campo.value) === correctas[nombre]) {
                this.puntuacion++;
            }
        });

        // Tipo de etapa (radio)
        const tipo = form.querySelector('input[name="tipo"]:checked');
        if (tipo !== null && tipo.value === correctas.tipo) {
            this.puntuacion++;
        }

        // Hitos (checkbox): deben estar marcados exactamente los correctos
        const hitos = Array.from(form.querySelectorAll('input[type="checkbox"]:checked'))
            .map(check => check.value)
            .sort();
        if (hitos.join(",") === correctas.hitos.slice().sort().join(",")) {
            this.puntuacion++;
        }

        // Respuestas que no puntúan, pero se usan en el mensaje
        this.dureza = form.querySelector('input[name="dificultad_etapa"]').value;
        this.descripcion = form.querySelector('textarea[name="descripcion_etapa"]').value;
        this.usuario = form.querySelector('input[name="nombre_participante"]').value;

        this.calificar();
    }

    calificar() {
        // Elimina la calificación anterior si el usuario vuelve a enviar
        if (this.resultado) {
            this.resultado.remove();
        }

        const p = document.createElement("p");
        p.textContent = this.usuario + " has obtenido " + this.puntuacion +
            " puntos, la dureza que has asignado a la etapa es " + this.dureza +
            " y tu descripción " + this.descripcion;

        document.querySelector("form").insertAdjacentElement("afterend", p);
        this.resultado = p;
    }
}

const formulario = new Formulario();