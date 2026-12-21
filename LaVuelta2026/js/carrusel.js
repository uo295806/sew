"use strict";

class Carrusel {
    busqueda;
    actual;
    maximo;

    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
    }

    getFotografias() {
        const flickrAPI =
            "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

        $.getJSON(
            flickrAPI,
            {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            })
            .done((datos) => {
                this.procesarJSONFotografias(datos);
                this.mostrarFotografias();
            })
            .fail(() => {
                console.error("No se han podido obtener las fotografías de Flickr");
            });
    }

    procesarJSONFotografias(datos) {
        this.fotografias = [];

        for (let i = 0; i < 5; i++) {
            this.fotografias.push({
                titulo: datos.items[i].title,
                url: datos.items[i].media.m.replace("_m.", "_z.")
            });
        }
    }

    mostrarFotografias() {

        const article = $("<article></article>");

        const h2 = $("<h2></h2>");
        h2.text("Instantáneas de LaVuelta");

        const imagen = $("<img>");
        imagen.attr("src", this.fotografias[0].url);
        imagen.attr("alt", this.fotografias[0].titulo);

        article.append(h2);
        article.append(imagen);

        $("main > h2").first().after(article);

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    cambiarFotografia() {

        this.actual++;

        if (this.actual > this.maximo) {
            this.actual = 0;
        }

        $("article h2 + img").attr(
            "src",
            this.fotografias[this.actual].url
        );

        $("article h2 + img").attr(
            "alt",
            this.fotografias[this.actual].titulo
        );
    }
}

const carrusel = new Carrusel("lavuelta");
carrusel.getFotografias();