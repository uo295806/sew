class Buscador {

    constructor() {
        const lupa = document.querySelector("search label img");
        const campo = document.querySelector("search input");

        lupa.addEventListener("click", this.buscar.bind(this));

        campo.addEventListener("keypress", (evento) => {
            if (evento.key === "Enter") {
                this.buscar();
            }
        });
    }

    buscar() {
        // Se eliminan los resultados de la búsqueda anterior
        this.limpiar_busqueda();

        const resultados = [];
        const texto_buscar = document.querySelector("search input").value;

        if (texto_buscar !== "") {
            // 1) Objeto RegExp: todas las apariciones (g) e insensible a mayúsculas (i)
            const regex = new RegExp(texto_buscar, "gi");

            // 2) Nodos de tipo texto del body
            const recorrido = document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );

            // 3) Primer nodo a analizar
            let nodo = recorrido.nextNode();

            // 4) Se recorren los nodos guardando los que contienen el texto buscado
            while (nodo) {
                regex.lastIndex = 0;
                if (regex.test(nodo.textContent)) {
                    resultados.push(nodo);
                }
                nodo = recorrido.nextNode();
            }

            // 5) Se resalta cada aparición con <mark>
            resultados.forEach(nodo => {
                const partes = nodo.textContent.split(new RegExp(`(${texto_buscar})`, 'gi'));

                nodo.replaceWith(...partes.map((parte, indice) => {
                    if (indice % 2 === 0) return document.createTextNode(parte);
                    const marca = document.createElement('mark');
                    marca.textContent = parte;
                    return marca;
                }));
            });
        }
    }

    limpiar_busqueda() {
        document.querySelectorAll("mark").forEach(marca => {
            marca.replaceWith(document.createTextNode(marca.textContent));
        });

        document.querySelector("body").normalize();
    }
}

const buscador = new Buscador();