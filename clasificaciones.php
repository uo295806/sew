<?php
//Declarar el uso estricto de tipos
declare(strict_types=1);
//Cargar controladorClasificaciones.php
require_once 'php/controladorClasificaciones.php';
//Crear instancia de la clase ControladorClasificaciones
$controlador = new ControladorClasificaciones();
//Invocar al metodo para obtener el contenido completo que se incorpora a <main> de Clasificaciones
$contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>

<html lang="es">

<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>

    <meta name="author" content="Daniel Casavieja Álvarez" />
    <meta name="description" content="Documento clasificaciones.html del proyecto LaVuelta2026" />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />

    <!-- Enlace al favicon del proyecto -->
    <link rel="icon" href="multimedia/favicon.ico" />

    <script src="js/menu.js" defer></script>
    <script src="js/buscador.js" defer></script>
</head>

<body>
    <!-- contenido de clasificaciones.html  -->
    <header>

        <!-- Encabezado  -->
        <h1>
            <a href="index.html" title="Página principal del sitio web LaVuelta2026">LaVuelta2026</a>
        </h1>

        <!-- Botón del menú para móviles -->
        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>

        <!-- Menú de navegación  -->
        <nav>
            <a href="index.html" title="Página principal del sitio web LaVuelta2026">Inicio</a>
            <a href="ciclista.html" title="Información del ciclista">Ciclista</a>
            <a href="equipo.html" title="Información del equipo">Equipo</a>
            <a href="etapa.html" title="Información de la etapa">Etapa</a>
            <a href="meteorologia.html" title="Información de la meteorología">Meteorología</a>
            <a href="clasificaciones.php" title="Clasificaciones de LaVuelta2026"
                aria-current="page">Clasificaciones</a>
            <a href="juegos.html" title="Juegos de preguntas sobre LaVuelta2026">Juegos</a>
            <a href="ayuda.html" title="Ayuda del sitio web LaVuelta2026">Ayuda</a>
        </nav>
    </header>

    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda">
                <img src="multimedia/buscador.png" alt="icono lupa" />
            </label>
            <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar..." />
        </search>
        <a href="php/admin.php" title="Acceso al apartado de administración"><img src="multimedia/admin.png" alt="icono admin" width="16"
                height="16" />Admin</a>
    </div>



    <!-- Migas de navegación -->
    <nav aria-label="migas">
        <ol>
            <li><a href="index.html">Inicio</a></li>
            <li>>></li>
            <li>Clasificaciones</li>
        </ol>
    </nav>

    <main>
        <?= $contenidoMain ?>
    </main>

    <!-- Pie de página común para todos los HTML -->
    <footer>
        <p>Daniel Casavieja Álvarez</p>
        <address>
            <a href="mailto:UO295806@uniovi.es">UO295806@uniovi.es</a>
        </address>
    </footer>
</body>

</html>