# -*- coding: utf-8 -*-

"""
Genera el archivo etapa.kml a partir de etapaEsquema.xml.

Sigue la forma 2 del enunciado (ejemplo Python/02020-KML.py):
    1. Leer etapaEsquema.xml y generar en memoria el árbol DOM
    2. Extraer los datos con expresiones XPath
    3. Escribir etapa.kml usando la clase Kml

Colores de los puntos (formato KML: aabbggrr):
    - Rojo     : salida y meta de la etapa
    - Verde    : puertos de montaña
    - Azul     : sprints intermedios
    - Amarillo : puntos anónimos
"""

import xml.etree.ElementTree as ET


class Kml(object):
    """
    Genera archivo KML con puntos y líneas
    (basada en la clase Kml del ejemplo 02020-KML.py)
    """

    def __init__(self, nombre):
        """
        Crea el elemento raíz y el espacio de nombres
        """
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')
        ET.SubElement(self.doc, 'name').text = nombre

    def addEstiloPunto(self, identificador, color):
        """
        Añade un <Style> con el color de un tipo de punto
        """
        estilo = ET.SubElement(self.doc, 'Style', id=identificador)
        icono = ET.SubElement(estilo, 'IconStyle')
        ET.SubElement(icono, 'color').text = color
        ET.SubElement(icono, 'scale').text = "1.1"
        ET.SubElement(ET.SubElement(icono, 'Icon'), 'href').text = (
            "http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png")

    def addEstiloLinea(self, identificador, color, ancho):
        """
        Añade un <Style> con el color y ancho de una línea
        """
        estilo = ET.SubElement(self.doc, 'Style', id=identificador)
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement(linea, 'color').text = color
        ET.SubElement(linea, 'width').text = ancho

    def addPlacemark(self, nombre, descripcion, long, lat, alt, modoAltitud,
                     estilo):
        """
        Añade un elemento <Placemark> con puntos <Point>
        """
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre
        ET.SubElement(pm, 'description').text = descripcion
        ET.SubElement(pm, 'styleUrl').text = '#' + estilo
        punto = ET.SubElement(pm, 'Point')
        ET.SubElement(punto, 'coordinates').text = '{},{},{}'.format(
            long, lat, alt)
        ET.SubElement(punto, 'altitudeMode').text = modoAltitud

    def addLineString(self, nombre, extrude, tesela, listaCoordenadas,
                      modoAltitud, estilo):
        """
        Añade un elemento <Placemark> con líneas <LineString>
        """
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre
        ET.SubElement(pm, 'styleUrl').text = '#' + estilo
        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls, 'extrude').text = extrude
        ET.SubElement(ls, 'tessellate').text = tesela
        ET.SubElement(ls, 'coordinates').text = listaCoordenadas
        ET.SubElement(ls, 'altitudeMode').text = modoAltitud

    def escribir(self, nombreArchivoKML):
        """
        Escribe el archivo KML con declaración y codificación
        """
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)


class Xml2Kml(object):
    """
    Lee etapaEsquema.xml con expresiones XPath y genera etapa.kml
    """

    # Colores KML (aabbggrr)
    ROJO = "ff0000ff"
    VERDE = "ff00ff00"
    AZUL = "ffff0000"
    AMARILLO = "ff00ffff"

    # El enunciado sugiere limitar los anónimos a 20 o 30; None = todos
    MAX_ANONIMOS = None

    # Palabras clave (minúsculas) del <nombrePunto> para clasificar
    PALABRAS_PUERTO = ("puerto", "alto", "collado", "col ")
    PALABRAS_SPRINT = ("sprint", "intermedio")

    def __init__(self, archivoXML, archivoKML):
        self.archivoXML = archivoXML
        self.archivoKML = archivoKML
        self.ns = {"u": "http://www.uniovi.es"}
        self.raiz = self.leerXML()

    def leerXML(self):
        """
        Genera en memoria el árbol DOM del archivo XML
        """
        try:
            arbol = ET.parse(self.archivoXML)
        except IOError:
            print('No se encuentra el archivo ', self.archivoXML)
            raise
        except ET.ParseError:
            print("Error procesando en el archivo XML = ", self.archivoXML)
            raise
        return arbol.getroot()

    def xpath(self, expresion, nodo=None):
        """
        Aplica una expresión XPath (con el prefijo u: del espacio de nombres)
        """
        if nodo is None:
            nodo = self.raiz
        return nodo.findall(expresion, self.ns)

    def texto(self, expresion, nodo=None):
        """
        Devuelve el texto del primer nodo de la expresión XPath, o None
        """
        encontrados = self.xpath(expresion, nodo)
        return encontrados[0].text if encontrados else None

    def coordenadas(self, nodo):
        """
        Devuelve (longitud, latitud, altitud) de un nodo con <coordenadas>
        """
        return (self.texto("./u:coordenadas/u:longitudGeo", nodo),
                self.texto("./u:coordenadas/u:latitudGeo", nodo),
                self.texto("./u:coordenadas/u:altitud", nodo))

    def clasificarPunto(self, nombre):
        """
        Devuelve el estilo de un punto según su <nombrePunto>
        """
        if nombre is None:
            return "anonimo"
        texto = nombre.lower()
        if any(p in texto for p in self.PALABRAS_PUERTO):
            return "puerto"
        if any(p in texto for p in self.PALABRAS_SPRINT):
            return "sprint"
        return "anonimo"

    def crearEstilos(self, kml):
        kml.addEstiloPunto("salidaMeta", self.ROJO)
        kml.addEstiloPunto("puerto", self.VERDE)
        kml.addEstiloPunto("sprint", self.AZUL)
        kml.addEstiloPunto("anonimo", self.AMARILLO)
        kml.addEstiloLinea("ruta", self.ROJO, "4")

    def obtenerExtremos(self):
        """
        Diccionario {(long, lat): nombre} de la salida y la meta
        """
        extremos = {}
        for etiqueta, titulo in (("salida", "Salida"), ("meta", "Meta")):
            nodo = self.xpath("./u:" + etiqueta)[0]
            lugar = self.texto("./u:lugar", nodo)
            extremos[self.coordenadas(nodo)[:2]] = titulo + " - " + lugar
        return extremos

    def obtenerPuntos(self):
        """
        Lista de (nombre, descripción, long, lat, alt, estilo) con todos
        los puntos del recorrido
        """
        extremos = self.obtenerExtremos()
        puntos = []

        for numero, punto in enumerate(self.xpath("./u:recorrido/u:punto"), 1):
            long, lat, alt = self.coordenadas(punto)
            nombre = self.texto("./u:nombrePunto", punto)
            distancia = self.texto("./u:distancia", punto)

            if (long, lat) in extremos:
                estilo = "salidaMeta"
                nombre = extremos[(long, lat)]
            else:
                estilo = self.clasificarPunto(nombre)

            puntos.append((nombre if nombre else "Punto " + str(numero),
                           "Km " + distancia, long, lat, alt, estilo))

        if self.MAX_ANONIMOS:
            anonimos = [p for p in puntos if p[5] == "anonimo"]
            if len(anonimos) > self.MAX_ANONIMOS:
                paso = len(anonimos) / self.MAX_ANONIMOS
                elegidos = [anonimos[int(i * paso)]
                            for i in range(self.MAX_ANONIMOS)]
                puntos = [p for p in puntos
                          if p[5] != "anonimo" or p in elegidos]
        return puntos

    def generar(self):
        """
        Escribe el archivo KML: estilos, recorrido (línea) y puntos
        """
        kml = Kml(self.texto("./u:nombreEtapa"))
        self.crearEstilos(kml)

        puntos = self.obtenerPuntos()

        coordenadasRuta = "\n".join(
            "{},{},{}".format(*self.coordenadas(p))
            for p in self.xpath("./u:recorrido/u:punto"))
        kml.addLineString("Recorrido de la etapa", "0", "1",
                          coordenadasRuta, "clampToGround", "ruta")

        for nombre, descripcion, long, lat, alt, estilo in puntos:
            kml.addPlacemark(nombre, descripcion, long, lat, alt,
                             "clampToGround", estilo)

        kml.escribir(self.archivoKML)
        print("Creado el archivo: ", self.archivoKML)

    @staticmethod
    def main():
        Xml2Kml("etapaEsquema.xml", "etapa.kml").generar()


if __name__ == "__main__":
    Xml2Kml.main()
