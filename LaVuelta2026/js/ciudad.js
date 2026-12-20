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
            "<li>Población: " + this.poblacion + "</li>" +
            "</ul>";
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("section");

        const p = document.createElement("p");
        p.textContent =
            "Coordenadas: " + this.coordenadas;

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

     // Extrae del objeto XML la información que debe mostrarse
    procesarXML(datos) {
        const xml = $(datos);

        this.meteorologia = {
            temperatura: xml.find("temperature").attr("value") + " °C",
            sensacion: xml.find("feels_like").attr("value") + " °C",
            humedad: xml.find("humidity").attr("value") + " %",
            presion: xml.find("pressure").attr("value") + " hPa",
            velocidadViento: xml.find("wind > speed").attr("value") + " m/s",
            direccionViento: xml.find("wind > direction").attr("value") + "°",
            amanecer: this.formatearHora(xml.find("sun").attr("rise")),
            ocaso: this.formatearHora(xml.find("sun").attr("set")),
            icono: xml.find("weather").attr("icon")
        };
    }

    // Las horas del servicio vienen en UTC
    formatearHora(cadena) {
        return new Date(cadena + "Z").toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // Añade a meteorologia.html una sección con la información procesada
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
ciudad.getMeteorologia();