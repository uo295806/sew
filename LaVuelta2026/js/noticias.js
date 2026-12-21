"use strict";

class Noticias {
    busqueda;
    url;

    constructor() {
        this.busqueda = "vuelta + cofidis";
        this.url = "https://api.thenewsapi.com/v1/news/all";
    }

    async buscar() {
        const peticion =
            this.url +
            "?api_token=9XVcywFDfgHGnxk3G7TXMgKzkwmQEMynRRUMABDI" +
            "&language=es" +
            "&search=" + encodeURIComponent(this.busqueda);

        const respuesta = await fetch(peticion);
        if (!respuesta.ok) throw new Error("Error " + respuesta.status);
        return await respuesta.json();
    }

    procesarInformacion(datos) {
        return datos.data.map(noticia => ({
            titular: noticia.title,
            entradilla: noticia.description,
            enlace: noticia.url,
            fuente: noticia.source
        }));
    }

    // Añade en index.html, después del carrusel, la sección de noticias
    mostrarNoticias(noticias) {
        const seccion = $("<section></section>");
        seccion.attr("id", "noticias");

        seccion.append($("<h2></h2>").text("Noticias"));

        noticias.forEach(noticia => {
            const article = $("<article></article>");

            article.append($("<h3></h3>").text(noticia.titular));
            article.append($("<p></p>").text(noticia.entradilla));

            const enlace = $("<a></a>");
            enlace.attr("href", noticia.enlace);
            enlace.attr("target", "_blank");
            enlace.text("Fuente: " + noticia.fuente);

            article.append($("<p></p>").append(enlace));

            seccion.append(article);
        });

        $("main").append(seccion);
    }
}

const noticias = new Noticias();
noticias.buscar()
    .then(datos => {
        noticias.mostrarNoticias(noticias.procesarInformacion(datos));
    })
    .catch(error => {
        console.error("No se han podido obtener las noticias: " + error.message);
    });