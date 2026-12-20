class Noticias {
    busqueda;
    url;

    constructor() {
        this.busqueda = "vuelta + cofidis";
        this.url = "https://api.thenewsapi.com/v1/news/all";

        this.buscar()
            .then(datos => {
                const noticias = this.procesarInformacion(datos);
                this.mostrarNoticias(noticias);
            })
            .catch(() => {
                console.error("No se han podido obtener las noticias");
            });
    }

    // Llamada con fetch() al servicio web; devuelve una promesa con el JSON
    buscar() {
        const peticion =
            this.url +
            "?api_token=9XVcywFDfgHGnxk3G7TXMgKzkwmQEMynRRUMABDI" +
            "&language=es" +
            "&search=" + encodeURIComponent(this.busqueda);

        return fetch(peticion).then(respuesta => respuesta.json());
    }

    // Extrae del JSON las noticias (titular, entradilla, enlace y fuente)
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