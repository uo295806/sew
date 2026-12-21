"use strict";

class Etapa {
    xml;
    ultimaSeccion;

    constructor() {
        this.xml = "";
        this.ultimaSeccion = null;

        document.querySelector("#archivoXML")
            .addEventListener("change", this.cargarArchivo.bind(this));
    }

    // Lectura del archivo seleccionado con la API File
    cargarArchivo(evento) {
        const archivo = evento.target.files[0];

        if (!archivo) {
            return;
        }

        const lector = new FileReader();

        lector.onload = () => {
            this.xml = lector.result;
            this.procesarXML();
        };

        lector.readAsText(archivo);
    }

    procesarXML() {
        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargador = new CargadorKML();
        cargador.leerArchivoKML();

        this.limpiarSelector();
    }

    // Devuelve el XML leído como documento para recorrerlo con jQuery
    getDocumento() {
        return $($.parseXML(this.xml));
    }

    // Inserta una sección a continuación de la última sección generada
    // (la primera se coloca debajo del encabezado de segundo nivel)
    insertarSeccion(seccion) {
        if (this.ultimaSeccion === null) {
            $("h2").first().after(seccion);
        } else {
            this.ultimaSeccion.after(seccion);
        }

        this.ultimaSeccion = seccion;
    }

    // Convierte una duración ISO 8601 (PT10M57.14S) en texto legible
    formatearTiempo(duracion) {
        const partes = duracion.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?/);
        let texto = "";

        if (partes[1]) texto += partes[1] + " h ";
        if (partes[2]) texto += partes[2] + " min ";
        if (partes[3]) texto += partes[3] + " s";

        return texto.trim();
    }

    actualizarTitulo() {
        const xml = this.getDocumento();

        const numero = xml.find("numEtapa").text();
        const salida = xml.find("salida > lugar").text();
        const meta = xml.find("meta > lugar").text();
        const fecha = xml.find("fecha").text();

        $("h2").first().text(
            "Etapa " + numero + ": " + salida + " a " + meta + " (" + fecha + ")"
        );
    }

    generarInformacionGeneral() {
        const xml = this.getDocumento();

        const seccion = $("<section></section>");
        seccion.append($("<h3></h3>").text("Datos"));

        const lista = $("<ul></ul>");
        lista.append($("<li></li>").text(
            "Longitud: " + xml.find("longitud").text() + " " + xml.find("longitud").attr("unidad")));
        lista.append($("<li></li>").text(
            "Desnivel: " + xml.find("desnivel").text() + " " + xml.find("desnivel").attr("unidad")));
        lista.append($("<li></li>").text(
            "Tiempo del ganador: " + xml.find("mejorTiempo").text()));
        lista.append($("<li></li>").text(
            "Coordenadas de la salida (longitud, latitud): " +
            xml.find("salida > coordenadas > longitudGeo").text() + ", " +
            xml.find("salida > coordenadas > latitudGeo").text()));
        lista.append($("<li></li>").text(
            "Coordenadas de la meta (longitud, latitud): " +
            xml.find("meta > coordenadas > longitudGeo").text() + ", " +
            xml.find("meta > coordenadas > latitudGeo").text()));
        seccion.append(lista);

        seccion.append($("<h4></h4>").text("Referencias"));

        const referencias = $("<ul></ul>");
        xml.find("referencias > referencia").each((indice, referencia) => {
            const enlace = $("<a></a>");
            enlace.attr("href", $(referencia).text());
            enlace.attr("target", "_blank");
            enlace.text($(referencia).text());

            referencias.append($("<li></li>").append(enlace));
        });
        seccion.append(referencias);

        this.insertarSeccion(seccion);
    }

    generarClasificaciones() {
        const xml = this.getDocumento();

        const seccion = $("<section></section>");
        seccion.append($("<h3></h3>").text("Clasificaciones"));

        const clasificaciones = [
            { titulo: "Clasificación de la etapa", nodo: "clasificacionEtapa > corredor", nombre: "nombreCorredor" },
            { titulo: "Clasificación general", nodo: "clasificacionGeneral > corredor", nombre: "nombreCorredor" },
            { titulo: "Clasificación general por equipos", nodo: "clasificacionEquipos > equipo", nombre: "nombreEquipo" }
        ];

        clasificaciones.forEach(clasificacion => {
            seccion.append($("<h4></h4>").text(clasificacion.titulo));

            const lista = $("<ol></ol>");

            xml.find(clasificacion.nodo).each((indice, elemento) => {
                const tiempo = $(elemento).find("tiempo");
                const prefijo = tiempo.attr("tipo") === "diferencia" ? "+" : "";

                lista.append($("<li></li>").text(
                    $(elemento).find(clasificacion.nombre).text() + " - " +
                    prefijo + this.formatearTiempo(tiempo.text())));
            });

            seccion.append(lista);
        });

        this.insertarSeccion(seccion);
    }

    generarMultimedia() {
        const xml = this.getDocumento();

        const seccion = $("<section></section>");
        seccion.append($("<h3></h3>").text("Multimedia"));

        xml.find("galeriaFotografias > fotografia").each((indice, foto) => {
            const imagen = $("<img>");
            imagen.attr("src", $(foto).text());
            imagen.attr("alt", "Fotografía " + (indice + 1) + " de la etapa");
            seccion.append(imagen);
        });

        xml.find("galeriaVideos > video").each((indice, video) => {
            const elemento = $("<video></video>");
            elemento.attr("src", $(video).text());
            elemento.attr("controls", "controls");
            seccion.append(elemento);
        });

        xml.find("galeriaSonidos > podcast").each((indice, sonido) => {
            const elemento = $("<audio></audio>");
            elemento.attr("src", $(sonido).text());
            elemento.attr("controls", "controls");
            seccion.append(elemento);
        });

        this.insertarSeccion(seccion);
    }

    generarAltimetria() {
        const seccion = $("<section></section>");
        seccion.append($("<h3></h3>").text("Altimetría"));

        const imagen = $("<img>");
        imagen.attr("src", "xml/altimetria.svg");
        imagen.attr("alt", "Gráfico de la altimetría de la etapa");
        seccion.append(imagen);

        this.insertarSeccion(seccion);
    }

    limpiarSelector() {
        $("label[for='archivoXML']").remove();
        $("#archivoXML").remove();
    }
}



class CargadorKML {
    ruta_kml;
    xml;
    puntos_kml;
    salida;

    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = "";
        this.puntos_kml = [];
        this.salida = null;
    }

    // Lectura del archivo KML con fetch()
    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then(respuesta => {
                if (!respuesta.ok) throw new Error("Error " + respuesta.status);
                return respuesta.text();
            })
            .then(texto => {
                this.xml = texto;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch(() => {
                console.error("No se ha podido leer el archivo KML");
            });
    }

    // Guarda todos los puntos del recorrido y el punto de salida
    procesarArchivoKML() {
        const kml = $($.parseXML(this.xml));

        this.puntos_kml = [];

        // Cada <Point> guarda un punto del recorrido; el primero es la salida
        kml.find("Point > coordinates").each((indice, nodo) => {
            const [longitud, latitud] = $(nodo).text().trim().split(",").map(Number);

            if (!isNaN(longitud) && !isNaN(latitud)) {
                this.puntos_kml.push({ longitud: longitud, latitud: latitud });
            }
        });

        this.salida = this.puntos_kml[0];
    }

    // Superpone el recorrido sobre un mapa dinámico (Leaflet)
    insertarCapaKML() {
        const seccion = $("<section></section>");
        const div = $("<div></div>");

        seccion.append($("<h3></h3>").text("Mapa dinámico"), div);
        $("main").append(seccion);

        const mapa = L.map(div[0]);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(mapa);

        const coordenadas = this.puntos_kml.map(punto => [punto.latitud, punto.longitud]);

        // Línea visible que une todos los puntos del recorrido
        const recorrido = L.polyline(coordenadas, { color: "red" }).addTo(mapa);

        // Marcador en el punto de salida
        L.marker([this.salida.latitud, this.salida.longitud]).addTo(mapa);

        // Zoom adecuado para ver todo el recorrido
        mapa.fitBounds(recorrido.getBounds());
        mapa.setView([this.salida.latitud, this.salida.longitud], mapa.getZoom() - 1);
    }
}

const etapa = new Etapa();