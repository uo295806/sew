
<?php
//Declarar el uso estricto de tipos
declare(strict_types=1);
//Cargar controladorClasificaciones.php
require_once 'controladorAdmin.php';
//Crear instancia de la clase ControladorClasificaciones
$controlador = new ControladorAdmin();
//Invocar al metodo para obtener el contenido completo que se incorpora a <main> de Clasificaciones
$contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>LaVuelta2026: Administración</title>

    <meta name="author" content="Daniel Casavieja Álvarez" />
    <meta name="description" content="Documento clasificaciones.html del proyecto LaVuelta2026" />
    
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="icon" href="../multimedia/favicon.ico">
    <link rel="stylesheet" type="text/css" href="../estilo/estilo.css">
    <link rel="stylesheet" type="text/css" href="../estilo/layout.css">

    <script src="../js/buscador.js" defer></script>
    <script src="../js/menu.js" defer></script>
</head>

<body>

<header>
        <!-- Encabezado  -->
        <h1>
            <a href="index.html" title="Página principal del sitio web LaVuelta2026">LaVuelta2026</a>
        </h1>

        <!-- Botón del menú para móviles -->
         <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>

        <!-- Menú de navegación  -->
        <nav>
            <a href="../index.html" title="Página principal del sitio web LaVuelta2026" aria-current="page">Inicio</a>
            <a href="../ciclista.html" title="Información del ciclista">Ciclista</a>
            <a href="../equipo.html" title="Información del equipo">Equipo</a>
            <a href="../etapa.html" title="Información de la etapa">Etapa</a>
            <a href="../meteorologia.html" title="Información de la meteorología">Meteorología</a>
            <a href="../clasificaciones.php" title="Clasificaciones de LaVuelta2026">Clasificaciones</a>
            <a href="../juegos.html" title="Juegos de preguntas sobre LaVuelta2026">Juegos</a>
            <a href="../ayuda.html" title="Ayuda del sitio web LaVuelta2026">Ayuda</a>
        </nav>   
</header>

<nav aria-label="migas">
    <!-- COPIAR LAS MIGAS DEL PROYECTO 
     
    ACTUALIZAR EL ENLACE A LA PÁGINA PRINCIPAL 
        href="../index.html" 
    AÑADIR "Admin"         
    -->
    

</nav>
<div>
    <!--AÑADIR el contenedor anónimo Herramientas
    que contiene Buscador y Admin 
    
    AJUSTAR la ruta de los enlaces  
    INCORPORAR aria-current="page" en el enlace Admin-->

</div>

<main>
    <!--Muestra el resultado obtenido de la invocación del método obtenerContenidoMain() de la Clase ControladorClasificaciones-->
    
</main>

<footer>
    <!-- COPIAR EL FOOTER DEL PROYECTO 
    
    -->   
</footer>

</body>
</html>
