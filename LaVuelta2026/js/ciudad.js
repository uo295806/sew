class Ciudad {
    nombre;
    pais;
    gentilicio;
    poblacion;
    coordenadas;

    constructor(ciudad, pais, gentilicio) {
        this.ciudad = ciudad;
        this.pais = pais;
        this.gentilicio = gentilicio;
    }

    rellenarAtributos(poblacion, coordendas) {
        this.poblacion = poblacion;
        this.coordenadas = coordendas;
    }

    getCiudad() {
        return this.ciudad;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Gentilicio: " + this.gentilicio + "</li>" +
            "<li>Población: " + this.poblacion + "</li>" +
            "</ul>";
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("section")

        const p = document.createElement("p")
        p.textContent =
            "Coordenadas: " + this.coordenadas;

        seccion.appendChild(p);
    }
}

const ciudad = new Ciudad("Mónaco", "Mónaco", "monegasco");
ciudad.rellenarAtributos("Mónaco", "7.427670, 43.739269");

// Elemento <section>
const section = document.createElement("section");

// Elemento <h3> hijo de <section>
const h3 = document.createElement("h3");
h3.textContent =
    ciudad.getCiudad() +
    " (" +
    ciudad.getPais() +
    ")";

// Se añade <h3> como hijo de <section>
section.appendChild(h3);

// Se añade lista desordenada <ul> justo después (adyacente) de <h3>
h3.insertAdjacentHTML(
    "afterend",
    ciudad.getInformacionSecundaria()
);

// Se añade el elemento <section> adyacente al elemento <h2> con el texto "Meteorología"
const h2 = document.querySelector("h2");

h2.insertAdjacentElement(
    "afterend",
    section
);

// Se añaden las coordenadas en un elemento <p> hijo de <section>
ciudad.escribeCoordenadas();