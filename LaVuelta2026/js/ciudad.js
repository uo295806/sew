"use strict";

class Ciudad {
    nombre;
    pais;
    gentilicio;
    poblacion;
    coordenadas;
    meteorologia;

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
    }

    rellenarAtributos(poblacion, coordenadas) {
        this.poblacion = poblacion;
        this.coordenadas = coordenadas;
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Gentilicio: " + this.gentilicio + "</li>" +
            "<li>Población: " + this.poblacion + " habitantes</li>" +
            "</ul>";
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("section");
        const p = document.createElement("p");
        p.textContent =
            "Coordenadas (longitud, latitud): " + this.coordenadas;
        seccion.appendChild(p);
    }

    getMeteorologia() {
        const [lon, lat] = this.coordenadas.split(",").map(c => c.trim());

        $.ajax({
            url: "https://api.openweathermap.org/data/2.5/weather",
            method: "GET",
            dataType: "xml",
            data: {
                lat: lat,
                lon: lon,
                mode: "xml",
                units: "metric",
                lang: "es",
                appid: "3b90632146e1eb828ed37c43ec327607"
            },
            success: (datos) => {
                this.procesarXML(datos);
                this.mostrarMeteorologia();
            },
            error: () => {
                console.error("No se ha podido obtener la meteorología");
            }
        });
    }

    procesarXML(datos) {
        this.meteorologia = {
            temperatura: $('temperature', datos).attr("value") + " °C",
            sensacion: $('feels_like', datos).attr("value") + " °C",
            humedad: $('humidity', datos).attr("value") + " %",
            presion: $('pressure', datos).attr("value") + " hPa",
            velocidadViento: $('speed', datos).attr("value") + " m/s",
            direccionViento: $('direction', datos).attr("value") + "°",
            amanecer: new Date($('sun', datos).attr("rise") + "Z").toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
            ocaso: new Date($('sun', datos).attr("set") + "Z").toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
            icono: $('weather', datos).attr("icon")
        };
    }

    mostrarMeteorologia() {
        const hoy = new Date();
        const fecha =
            String(hoy.getDate()).padStart(2, "0") + "/" +
            String(hoy.getMonth() + 1).padStart(2, "0") + "/" +
            hoy.getFullYear();

        const seccion = $("<section></section>");

        const h3 = $("<h3></h3>");
        h3.text("El tiempo meteorológico hoy (" + fecha + ")");

        const icono = $("<img>");
        icono.attr("src", "https://openweathermap.org/img/wn/" + this.meteorologia.icono + "@2x.png");
        icono.attr("alt", "Icono de las condiciones meteorológicas actuales");

        const lista = $("<ul></ul>");
        lista.append($("<li></li>").text("Temperatura actual: " + this.meteorologia.temperatura));
        lista.append($("<li></li>").text("Sensación térmica: " + this.meteorologia.sensacion));
        lista.append($("<li></li>").text("Humedad: " + this.meteorologia.humedad));
        lista.append($("<li></li>").text("Presión atmosférica: " + this.meteorologia.presion));
        lista.append($("<li></li>").text("Velocidad del viento: " + this.meteorologia.velocidadViento));
        lista.append($("<li></li>").text("Dirección del viento: " + this.meteorologia.direccionViento));
        lista.append($("<li></li>").text("Hora de salida del sol: " + this.meteorologia.amanecer));
        lista.append($("<li></li>").text("Hora de puesta del sol: " + this.meteorologia.ocaso));

        seccion.append(h3);
        seccion.append(icono);
        seccion.append(lista);

        $("main").append(seccion);
    }
}

const ciudad = new Ciudad("Mónaco", "Mónaco", "monegasco");
ciudad.rellenarAtributos("38.087", "7.427670, 43.739269");

const section = document.createElement("section");
const h3 = document.createElement("h3");
h3.textContent =
    ciudad.getCiudad() +
    " (" +
    ciudad.getPais() +
    ")";
section.appendChild(h3);

h3.insertAdjacentHTML(
    "afterend",
    ciudad.getInformacionSecundaria()
);

const h2 = document.querySelector("h2");
h2.insertAdjacentElement(
    "afterend",
    section
);

ciudad.escribeCoordenadas();
ciudad.getMeteorologia();