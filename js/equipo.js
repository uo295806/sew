"use strict";

class Ciclista {
    dorsal;
    nacionalidad;
    nacionalidad_codigo;
    nombre;
    apellidos;
    fecha_nacimiento;

    constructor(dorsal, nacionalidad, nacionalidad_codigo, nombre, apellidos, fecha_nacimiento) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidad_codigo = nacionalidad_codigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fecha_nacimiento = fecha_nacimiento;
    }

    getNombreCompleto() {
        return this.nombre + " - " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return this.fecha_nacimiento + ", " + this.nacionalidad;
    }

}

class Equipo {
    nombre;
    codigoUci;
    pais;
    director;
    categoria;
    pagWeb;

    constructor(nombre, codigoUci, pais) {
        this.nombre = nombre;
        this.codigoUci = codigoUci;
        this.pais = pais;
    }

    rellenarAtributos(director, categoria, pagWeb) {
        this.director = director;
        this.categoria = categoria;
        this.pagWeb = pagWeb;
    }

    datosBasicos() {
        return this.nombre + " (" + this.codigoUci + ")";
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Director del equipo: " + this.director + "</li>" +
            "<li>Categoría: " + this.categoria + "</li>" +
            "</ul>";
    }

    getPaginaWeb() {
        const seccion = document.querySelector("section");
        const p = document.createElement("p");
        const a = document.createElement("a");
        
        a.setAttribute("href", this.pagWeb);
        a.textContent = "Página web oficial del equipo en LaVuelta2026";
        p.appendChild(a);
        seccion.appendChild(p);
    }

    //Método para obtener la información sobre el equipo
    async leerEquipo() {
        try {
            const respuesta = await fetch("js/lavuelta.json");
            if (!respuesta.ok) {
                throw new Error('Ciudad no encontrada');
            }
            const datos = await respuesta.json();
            const equipoJson = datos.equipos.find(equipo => equipo.codigo_uci === this.codigoUci);
            this.alinearCiclistas(equipoJson.corredores);
            this.mostrarAlineacion();
        } catch (error) {
            console.error("No se ha podido leer lavuelta.json");
        }
    }

    //Método que trata la información leída y la almacena en una colección de objetos Ciclista dentro de la clase Equipo
    alinearCiclistas(corredores) {
        this.alineacion = [];

        corredores.forEach(corredor => {

            const ci = new Ciclista(
                corredor.dorsal,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento
            );

            this.alineacion.push(ci);
        });
    }

    //Método que incluye la información de la alineación en el documento HTML
    mostrarAlineacion() {

        const seccion = document.querySelectorAll("section")[1];

        // Ordenados ascendentemente según su dorsal
        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());

        this.alineacion.forEach(ciclista => {
            const article = document.createElement("article");

            const h4 = document.createElement("h4");
            h4.textContent = ciclista.getNombreCompleto();
            article.appendChild(h4);

            const img = document.createElement("img");
            img.setAttribute("src", "multimedia/ciclismo.jpg");
            img.setAttribute("alt", "Icono de ciclista genérico");
            article.appendChild(img);

            const dorsal = document.createElement("p");
            dorsal.textContent = "Dorsal: " + ciclista.getDorsal();
            article.appendChild(dorsal);

            const info = document.createElement("p");
            info.textContent = ciclista.getInformacionAdicional();
            article.appendChild(info);

            seccion.appendChild(article);
        });
    }
}

const equipo = new Equipo(
    "Cofidis",
    "COF",
    "Francia"
);

equipo.rellenarAtributos(
    "Bingen Fernández",
    "UCI ProTeam",
    "https://www.lavuelta.es/es/equipo/COF/cofidis"
);

// Crear la sección
const section = document.createElement("section");

// Crear el encabezado
const h3 = document.createElement("h3");

h3.textContent =
    equipo.datosBasicos() +
    " - " +
    equipo.getPais();

// Añadir el h3 a la sección
section.appendChild(h3);

// Añadir la información secundaria
h3.insertAdjacentHTML(
    "afterend",
    equipo.getInformacionSecundaria()
);

// Buscar el h2 de Equipo
const h2 = document.querySelector("h2");

// Insertar la sección después del h2
h2.insertAdjacentElement(
    "afterend",
    section
);

// Añadir la web del equipo
equipo.getPaginaWeb();

// Añadir la información de los corredores
equipo.leerEquipo();




