<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* TODO: Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        /* TODO: Inicialización de los atributos de la clase */
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW"; 
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;

        try {
            $conexion = $this->conectarServidor();

            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");

            $conexion->multi_query($sql);

            while ($conexion->more_results()) {
                $conexion->next_result();
            }

            return "Base de datos '{$this->database}' creada correctamente.";

        } catch (mysqli_sql_exception $e) {
            return "Error MySQL al crear la base de datos: " . $e->getMessage();

        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        } 
    }

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            $conexion = $this->conectarServidor();

            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");

            $conexion->multi_query($sql);

            while ($conexion->more_results()) {
                $conexion->next_result();
            }

            return "Base de datos '{$this->database}' borrada correctamente.";

        } catch (mysqli_sql_exception $e) {
            return "Error MySQL al borrar la base de datos: " . $e->getMessage();

        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;

        try {
            $conexion = $this->conectarServidor();

            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");

            $conexion->multi_query($sql);

            while ($conexion->more_results()) {
                $conexion->next_result();
            }

            return "Base de datos '{$this->database}' inicializada correctamente (tablas vacías).";

        } catch (mysqli_sql_exception $e) {
            return "Error MySQL al inicializar la base de datos: " . $e->getMessage();

        } catch (Exception $e) {
            return "Error al inicializar la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                try {
                    $conexion->query("SET FOREIGN_KEY_CHECKS = 1"); /* Se reactivan las claves foráneas */
                } catch (Exception $e) {
                    /* Si no se puede reactivar, la conexión se cierra igualmente (el valor es solo de sesión) */
                }
                $conexion->close();
            }
        }
    }
    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $fichero = null;
        $conexion = null;
        $sentencia = null;
        $total = 0;

        try {
            $ruta = __DIR__ . "/etapas.csv";
            $fichero = fopen($ruta, "r");
            if ($fichero === false) {
                throw new Exception("No se pudo abrir el archivo '$ruta'.");
            }

            $conexion = $this->conectarBaseDatos();
            $sentencia = $conexion->prepare($this->leerScriptSQL("insertarEtapa.sql"));

            $etapa = 0;
            $fecha = "";
            $salida = "";
            $llegada = "";
            $kilometros = 0.0;
            $sentencia->bind_param("isssd", $etapa, $fecha, $salida, $llegada, $kilometros);

            /* Se descarta la línea de cabecera: num;fecha;salida;llegada;distancia;tipo */
            fgetcsv($fichero, 0, ";", "\"", "");

            while (($columnas = fgetcsv($fichero, 0, ";", "\"", "")) !== false) {

                /* Se ignoran las filas incompletas o vacías */
                if (count($columnas) < 6) {
                    continue;
                }

                $etapa = (int) trim($columnas[0]);
                $fecha = trim($columnas[1]);
                $salida = trim(preg_replace('/\s+/', ' ', $columnas[2]));
                $llegada = trim(preg_replace('/\s+/', ' ', $columnas[3]));
                $kilometros = (float) preg_replace('/[^0-9.]/', '', $columnas[4]); /* "9.4 km" -> 9.4 */

                $sentencia->execute();
                $total++;
            }

            return "Se han cargado $total etapas desde etapas.csv.";
        } catch (mysqli_sql_exception $e) {
            return "Error MySQL al cargar las etapas desde CSV: " . $e->getMessage();
        } catch (Exception $e) {
            return "Error al cargar las etapas desde CSV: " . $e->getMessage();
        } finally {
            if (is_resource($fichero)) {
                fclose($fichero);
            }
            if ($sentencia instanceof mysqli_stmt) {
                $sentencia->close();
            }
            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        $sentenciaEquipo = null;
        $sentenciaCorredor = null;
        $totalEquipos = 0;
        $totalCorredores = 0;
        $transaccionActiva = false;

        try {
            $ruta = __DIR__ . "/../js/lavuelta.json";

            // Obtiene el archivo JSON y se recibe como un string
            $datos = file_get_contents($ruta);
            if ($datos === false) {
                throw new Exception("No se pudo leer el archivo '$ruta'.");
            }

            // Se convierte el JSON en un objeto PHP
            $json = json_decode($datos);
            if ($json == null) {
                throw new Exception("Error en el archivo JSON recibido.");
            }

            $conexion = $this->conectarBaseDatos();
            $sentenciaEquipo = $conexion->prepare($this->leerScriptSQL("insertarEquipo.sql"));
            $sentenciaCorredor = $conexion->prepare($this->leerScriptSQL("insertarCorredor.sql"));

            $idEquipo = 0;
            $codigoUci = "";
            $nombreEquipo = "";
            $sentenciaEquipo->bind_param("iss", $idEquipo, $codigoUci, $nombreEquipo);

            $dorsal = 0;
            $nombreCorredor = "";
            $nacionalidad = "";
            $sentenciaCorredor->bind_param("issi", $dorsal, $nombreCorredor, $nacionalidad, $idEquipo);

            $conexion->begin_transaction();
            $transaccionActiva = true;

            // Datos contenidos en el JSON
            foreach ($json->equipos as $indice => $equipo) {
                $idEquipo = $indice + 1; // El JSON no trae identificador: se numeran los equipos
                $codigoUci = (string) $equipo->codigo_uci;
                $nombreEquipo = (string) $equipo->nombre;
                $sentenciaEquipo->execute();
                $totalEquipos++;

                foreach ($equipo->corredores as $corredor) {
                    $dorsal = (int) $corredor->dorsal;
                    $nombreCorredor = trim($corredor->nombre . " " . $corredor->apellidos);
                    $nacionalidad = (string) $corredor->nacionalidad_codigo;
                    $sentenciaCorredor->execute();
                    $totalCorredores++;
                }
            }

            $conexion->commit();
            $transaccionActiva = false;

            return "Se han cargado $totalEquipos equipos y $totalCorredores corredores desde lavuelta.json.";
        } catch (mysqli_sql_exception $e) {
            return "Error MySQL al cargar equipos y corredores desde JSON: " . $e->getMessage();
        } catch (Exception $e) {
            return "Error al cargar equipos y corredores desde JSON: " . $e->getMessage();
        } finally {
            if ($sentenciaEquipo instanceof mysqli_stmt) {
                $sentenciaEquipo->close();
            }
            if ($sentenciaCorredor instanceof mysqli_stmt) {
                $sentenciaCorredor->close();
            }
            if ($conexion instanceof mysqli) {
                if ($transaccionActiva) {
                    $conexion->rollback(); // Se deshace la carga si algo ha fallado
                }
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $sentencia = null;
        $total = 0;

        try {
            $ruta = __DIR__ . "/abandonos.xml";

            // Obtiene el archivo XML y se recibe como un string
            $datos = file_get_contents($ruta);
            if ($datos == null) {
                throw new Exception("Error en el archivo XML recibido.");
            }

            // Se convierte el string en un objeto XML
            $xml = new SimpleXMLElement($datos);

            $conexion = $this->conectarBaseDatos();
            $sentencia = $conexion->prepare($this->leerScriptSQL("insertarAbandono.sql"));

            $dorsal = 0;
            $etapaAbandono = 0;
            $motivo = "";
            $sentencia->bind_param("iis", $dorsal, $etapaAbandono, $motivo);

            // Datos contenidos en el XML
            foreach ($xml->etapa as $etapa) {
                $etapaAbandono = (int) $etapa['numero'];

                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono['dorsal'];
                    $motivo = trim((string) $abandono);
                    $sentencia->execute();
                    $total++;
                }
            }

            return "Se han cargado $total abandonos desde abandonos.xml.";
        } catch (mysqli_sql_exception $e) {
            return "Error MySQL al cargar los abandonos desde XML: " . $e->getMessage();
        } catch (Exception $e) {
            return "Error al cargar los abandonos desde XML: " . $e->getMessage();
        } finally {
            if ($sentencia instanceof mysqli_stmt) {
                $sentencia->close();
            }
            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            // Lee la información de la etapa 21 desde el fichero etapa21.csv y la devuelve
            $fichero = null;
            $corredores = [];

            try {
                $ruta = __DIR__ . "/etapa21.csv";
                $fichero = fopen($ruta, "r");
                if ($fichero === false) {
                    throw new Exception("No se pudo abrir el archivo '$ruta'.");
                }

                fgetcsv($fichero, 0, ";", "\"", "");

                while (($columnas = fgetcsv($fichero, 0, ";", "\"", "")) !== false) {
                    if (count($columnas) < 8) {
                        continue; // Línea vacía
                    }
                    $corredores[] = new Corredor(
                        (string) $columnas[0], (string) $columnas[1], (string) $columnas[2], (string) $columnas[3],
                        (string) $columnas[4], (string) $columnas[5], (string) $columnas[6], (string) $columnas[7]
                    );
                }
            } catch (Exception $e) {
                throw new Exception("No se pudo leer etapa21.csv: " . $e->getMessage());
            } finally {
                if (is_resource($fichero)) {
                    fclose($fichero);
                }
            }

            return $corredores;
        }

        // Procesa la información de la etapa desde ScraperVuelta y la devuelve
        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }
    
    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        set_time_limit(0);

        $conexion = null;
        $sentencia = null;
        $total = 0;

        try {
            $conexion = $this->conectarBaseDatos();

            // Dorsales existentes: se ignoran los corredores del scraper que no estén en la tabla corredores
            $dorsalesValidos = [];
            $resultado = $conexion->query("SELECT dorsal FROM corredores");
            foreach ($resultado as $fila) {
                $dorsalesValidos[(int) $fila["dorsal"]] = true;
            }
            $resultado->free();

            // Se vacía la clasificación anterior
            $conexion->query($this->leerScriptSQL("vaciarClasificacionEtapa.sql"));

            $sentencia = $conexion->prepare($this->leerScriptSQL("insertarClasificacionEtapa.sql"));
            $numEtapa = 0;
            $dorsal = 0;
            $posicion = 0;
            $tiempo = 0;
            $bonificacion = 0;
            $penalizacion = 0;
            $sentencia->bind_param("iiiiii", $numEtapa, $dorsal, $posicion, $tiempo, $bonificacion, $penalizacion);

            // Desde la etapa 1 hasta la etapa asignada (incluida)
            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $yaInsertados = [];

                foreach ($this->descargarDatosEtapa($numEtapa) as $corredor) {
                    $dorsal = (int) $corredor->dorsal;

                    // Se descartan filas sin datos, dorsales desconocidos, repetidos o sin puesto numérico
                    if ($dorsal === 0 || !isset($dorsalesValidos[$dorsal]) || isset($yaInsertados[$dorsal])
                        || !ctype_digit($corredor->puesto)) {
                        continue;
                    }
                    $yaInsertados[$dorsal] = true;

                    $posicion = (int) $corredor->puesto;
                    $tiempo = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);

                    $sentencia->execute();
                    $total++;
                }
            }

            return "Clasificaciones de las etapas 1 a $etapa cargadas correctamente ($total registros).";
        } catch (mysqli_sql_exception $e) {
            return "Error MySQL al obtener las clasificaciones: " . $e->getMessage();
        } catch (Exception $e) {
            return "Error al obtener las clasificaciones: " . $e->getMessage();
        } finally {
            if ($sentencia instanceof mysqli_stmt) {
                $sentencia->close();
            }
            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $datos = [
            'etapaActual' => 0,
            'infoEtapa'   => '',
            'etapa'       => [],
            'general'     => [],
            'equipos'     => []
        ];

        $conexion = null;

        try {
            $conexion = $this->conectarBaseDatos();

            // Se detecta la última etapa con clasificaciones cargadas
            $resultado = $conexion->query($this->leerScriptSQL("consultarUltimaEtapa.sql"));
            $fila = $resultado->fetch_assoc();
            $resultado->free();

            $ultima = (int) ($fila["ultima"] ?? 0);
            if ($ultima === 0) {
                return $datos; // Todavía no hay clasificaciones cargadas
            }

            $datos['etapaActual'] = $ultima;
            $datos['infoEtapa']   = $this->obtenerInfoEtapa($conexion, $ultima);
            $datos['etapa']       = $this->obtenerClasificacionEtapaIndividual($conexion, $ultima);
            $datos['general']     = $this->obtenerClasificacionGeneral($conexion, $ultima);
            $datos['equipos']     = $this->obtenerClasificacionEquipos($conexion, $ultima);

            return $datos;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("Error MySQL al consultar las clasificaciones: " . $e->getMessage());
        } catch (Exception $e) {
            throw new Exception("Error al consultar las clasificaciones: " . $e->getMessage());
        } finally {
            if ($conexion instanceof mysqli) {
                $conexion->close();
            }
        }
    }

    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        // Sentencia preparada con la consulta del script consultarInfoEtapa.sql
        $sentencia = $conexion->prepare($this->leerScriptSQL("consultarInfoEtapa.sql"));
        $sentencia->bind_param("i", $etapa);
        $sentencia->execute();

        $resultado = $sentencia->get_result();
        $fila = $resultado->fetch_assoc();

        $resultado->free();
        $sentencia->close();

        // Si la etapa no existe, no hay información que mostrar
        if ($fila === null) {
            return "";
        }

        // La fecha llega como aaaa-mm-dd y se muestra como dd/mm/aaaa
        $fecha = DateTime::createFromFormat("Y-m-d", (string) $fila["fecha"]);
        $fechaTexto = $fecha !== false ? $fecha->format("d/m/Y") : (string) $fila["fecha"];

        return $fila["salida"] . " > " . $fila["llegada"] . " - " . $fechaTexto;
    }

    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
         // Sentencia preparada con la consulta del script
        $sentencia = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEtapa.sql"));
        $sentencia->bind_param("i", $etapa);
        $sentencia->execute();

        $resultado = $sentencia->get_result();

        // Un array por cada corredor que completa la etapa
        $clasificacion = [];
        foreach ($resultado as $fila) {
            $clasificacion[] = [
                'posicion'     => (int) $fila["posicion"],
                'dorsal'       => (int) $fila["dorsal"],
                'ciclista'     => (string) $fila["ciclista"],
                'nacionalidad' => (string) $fila["nacionalidad"],
                'equipo'       => (string) $fila["equipo"],
                'tiempo'       => (string) $fila["tiempo"]
            ];
        }

        $resultado->free();
        $sentencia->close();

        return $clasificacion;
    }

    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        // Sentencia preparada con la consulta del script.
        // Tiene dos parámetros: etapa <= ? y abandono en etapa <= ?
        $sentencia = $conexion->prepare($this->leerScriptSQL("consultarClasificacionGeneral.sql"));
        $sentencia->bind_param("ii", $hastaEtapa, $hastaEtapa);
        $sentencia->execute();

        $resultado = $sentencia->get_result();

        // Un array por cada corredor clasificado. La posición es el orden de llegada de la consulta
        $clasificacion = [];
        $posicion = 1;
        foreach ($resultado as $fila) {
            $clasificacion[] = [
                'posicion'     => $posicion++,
                'dorsal'       => (int) $fila["dorsal"],
                'ciclista'     => (string) $fila["ciclista"],
                'nacionalidad' => (string) $fila["nacionalidad"],
                'equipo'       => (string) $fila["equipo"],
                'tiempo'       => (string) $fila["tiempo_total"]
            ];
        }

        $resultado->free();
        $sentencia->close();

        return $clasificacion;
    }

    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        // Sentencia preparada con la consulta del script
        $sentencia = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEquipos.sql"));
        $sentencia->bind_param("i", $hastaEtapa);
        $sentencia->execute();

        $resultado = $sentencia->get_result();

        // Se agrupan los tiempos por etapa y equipo
        $tiemposPorEtapa = [];
        $datosEquipo = [];
        foreach ($resultado as $fila) {
            $etapa = (int) $fila["etapa"];
            $idEquipo = (int) $fila["id_equipo"];

            $datosEquipo[$idEquipo] = [
                'codigo_uci' => (string) $fila["codigo_uci"],
                'equipo'     => (string) $fila["equipo"]
            ];
            $tiemposPorEtapa[$etapa][$idEquipo][] = (int) $fila["tiempo_segundos"];
        }

        $resultado->free();
        $sentencia->close();

        // En cada etapa se suman los 3 mejores tiempos del equipo, y se acumula el total de todas las etapas
        $totales = [];
        foreach ($tiemposPorEtapa as $equiposDeLaEtapa) {
            foreach ($equiposDeLaEtapa as $idEquipo => $tiempos) {
                sort($tiempos);
                $mejoresTres = array_slice($tiempos, 0, 3);
                $totales[$idEquipo] = ($totales[$idEquipo] ?? 0) + array_sum($mejoresTres);
            }
        }

        // Menor tiempo total, mejor posición
        asort($totales);

        // Un array por cada equipo: posición, código UCI, equipo y tiempo (HH:MM:SS)
        $clasificacion = [];
        $posicion = 1;
        foreach ($totales as $idEquipo => $segundos) {
            $clasificacion[] = [
                'posicion'   => $posicion++,
                'codigo_uci' => $datosEquipo[$idEquipo]['codigo_uci'],
                'equipo'     => $datosEquipo[$idEquipo]['equipo'],
                'tiempo'     => sprintf("%02d:%02d:%02d", intdiv($segundos, 3600), intdiv($segundos % 3600, 60), $segundos % 60)
            ];
        }

        return $clasificacion;
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
