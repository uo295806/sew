"use strict";

class Formulario {
    puntuacion;
    dureza;
    descripcion;
    usuario;
    resultado;

    constructor() {
        this.puntuacion = 0;

        document.querySelector('button[type="submit"]')
            .addEventListener("click", this.analizar.bind(this));
    }

    analizar(event) {
        event.preventDefault(); //Evita recargar la página
        const form = event.target.closest("form");

        //Se reinicia para que no se acumule si el usuario envía varias veces
        this.puntuacion = 0;

        //1) Número de etapa
        if (form.querySelector('input[name="numero_etapa"]').value === "1") {
            this.puntuacion++;
        }

        //2) Fecha de la etapa
        if (form.querySelector('input[name="fecha_etapa"]').value === "2026-08-22") {
            this.puntuacion++;
        }

        //3) Ciudad de salida
        if (form.querySelector('select[name="salida_etapa"]').value === "monaco") {
            this.puntuacion++;
        }

        //4) Ciudad de llegada
        if (form.querySelector('select[name="llegada_etapa"]').value === "monaco") {
            this.puntuacion++;
        }

        //5) Tipo de etapa
        const tipo = form.querySelector('input[name="tipo"]:checked');
        if (tipo !== null && tipo.value === "contr_individual") {
            this.puntuacion++;
        }

        //6) Hitos de la etapa
        const marcados = form.querySelectorAll('input[type="checkbox"]:checked');
        if (marcados.length === 1 && marcados[0].value === "sin_hitos") {
            this.puntuacion++;
        }

        //8) Longitud en km
        if (parseFloat(form.querySelector('input[name="longitud_etapa"]').value) === 9.4) {
            this.puntuacion++;
        }

        //9) Desnivel acumulado en metros
        if (parseInt(form.querySelector('input[name="desnivel_etapa"]').value) === 59) {
            this.puntuacion++;
        }

        //Respuestas que no puntúan, pero se usan en el mensaje de calificación (Preguntas 7, 10, 11)
        this.dureza = form.querySelector('input[name="dificultad_etapa"]').value;
        this.descripcion = form.querySelector('textarea[name="descripcion_etapa"]').value;
        this.usuario = form.querySelector('input[name="nombre_participante"]').value;

        this.calificar();
    }

    calificar() {
        // Si todavía no existe el párrafo del resultado, se crea y se coloca debajo del formulario
        if (!this.resultado) {
            this.resultado = document.createElement("p");
            document.querySelector("form").insertAdjacentElement("afterend", this.resultado);
        }

        this.resultado.textContent = this.usuario + " has obtenido " + this.puntuacion +
            " puntos, la dureza que has asignado a la etapa es " + this.dureza +
            " y tu descripción " + this.descripcion;
    }
}

const formulario = new Formulario();