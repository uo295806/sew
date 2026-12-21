# -*- coding: utf-8 -*-

"""
Genera el archivo altimetria.svg a partir de etapaEsquema.xml.

Sigue el procedimiento del enunciado (ejemplo Python/02030-SVG.py):
    1. Leer etapaEsquema.xml y generar en memoria el árbol DOM
    2. Extraer los datos (distancias y altitudes) con expresiones XPath
    3. Escribir altimetria.svg usando la clase Svg

El perfil es una polilínea cerrada (efecto suelo) y rellena, con una escala
de altitud (eje vertical), una escala de distancia (eje horizontal) y los
puntos con nombre marcados con una línea vertical y un texto vertical.
"""

import math
import xml.etree.ElementTree as ET


class Svg(object):
    """
    Genera archivos SVG con rectángulos, líneas, polilíneas y texto
    (basada en la clase Svg del ejemplo 02030-SVG.py)
    """

    def __init__(self, ancho, alto):
        """
        Crea el elemento raíz, el espacio de nombres y la versión
        """
        self.raiz = ET.Element('svg',
                               xmlns="http://www.w3.org/2000/svg",
                               version="2.0",
                               width=str(ancho),
                               height=str(alto),
                               viewBox="0 0 {} {}".format(ancho, alto))

    def addRect(self, x, y, width, height, fill, strokeWidth, stroke):
        """
        Añade un elemento rect
        """
        ET.SubElement(self.raiz, 'rect', {
            'x': str(x), 'y': str(y),
            'width': str(width), 'height': str(height),
            'fill': fill,
            'stroke-width': str(strokeWidth), 'stroke': stroke})

    def addLine(self, x1, y1, x2, y2, stroke, strokeWidth, dash=None):
        """
        Añade un elemento line (dash: patrón de trazos opcional)
        """
        atributos = {'x1': str(x1), 'y1': str(y1),
                     'x2': str(x2), 'y2': str(y2),
                     'stroke': stroke, 'stroke-width': str(strokeWidth)}
        if dash:
            atributos['stroke-dasharray'] = dash
        ET.SubElement(self.raiz, 'line', atributos)

    def addPolyline(self, points, stroke, strokeWidth, fill):
        """
        Añade un elemento polyline
        """
        ET.SubElement(self.raiz, 'polyline', {
            'points': points,
            'stroke': stroke, 'stroke-width': str(strokeWidth),
            'stroke-linejoin': 'round',
            'fill': fill})

    def addText(self, texto, x, y, fontFamily, fontSize,
                anchor='start', rotacion=0, negrita=False):
        """
        Añade un elemento texto (rotacion en grados, -90 = texto vertical)
        """
        atributos = {'x': str(x), 'y': str(y),
                     'font-family': fontFamily,
                     'font-size': str(fontSize),
                     'text-anchor': anchor}
        if rotacion:
            atributos['transform'] = 'rotate({} {} {})'.format(
                rotacion, x, y)
        if negrita:
            atributos['font-weight'] = 'bold'
        ET.SubElement(self.raiz, 'text', atributos).text = texto

    def escribir(self, nombreArchivoSVG):
        """
        Escribe el archivo SVG con declaración y codificación
        """
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoSVG,
                    encoding='utf-8',
                    xml_declaration=True)


class Xml2Altimetria(object):
    """
    Lee etapaEsquema.xml con expresiones XPath y genera altimetria.svg
    """

    ANCHO = 1500
    ALTO = 500

    # Márgenes del área de dibujo
    IZQ = 80
    DER = 40
    SUP = 200
    INF = 70

    FUENTE = "Verdana"
    COLOR_PERFIL = "#d9301f"
    COLOR_BORDE = "#8e1a10"
    COLOR_REJILLA = "#cccccc"

    def __init__(self, archivoXML, archivoSVG):
        self.archivoXML = archivoXML
        self.archivoSVG = archivoSVG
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

    def obtenerPuntos(self):
        """
        Lista de (nombre, distancia, altitud) de todos los puntos del
        recorrido. El nombre es None en los puntos anónimos.
        """
        puntos = []
        for punto in self.xpath("./u:recorrido/u:punto"):
            puntos.append((
                self.texto("./u:nombrePunto", punto),
                float(self.texto("./u:distancia", punto)),
                float(self.texto("./u:coordenadas/u:altitud", punto))))
        return puntos

    def escalaAltitud(self, altitudMax):
        """
        Devuelve (paso, máximo) de la escala vertical, empezando en 0
        """
        if altitudMax <= 100:
            paso = 10
        elif altitudMax <= 500:
            paso = 50
        else:
            paso = 100
        return paso, math.ceil(altitudMax / paso) * paso

    def generar(self):
        """
        Escribe el archivo SVG: ejes, rejilla, perfil y textos
        """
        puntos = self.obtenerPuntos()
        distanciaMax = max(p[1] for p in puntos)
        paso, altitudMax = self.escalaAltitud(max(p[2] for p in puntos))

        izq, der = self.IZQ, self.ANCHO - self.DER
        sup, inf = self.SUP, self.ALTO - self.INF

        def posX(distancia):
            return izq + distancia / distanciaMax * (der - izq)

        def posY(altitud):
            return inf - altitud / altitudMax * (inf - sup)

        svg = Svg(self.ANCHO, self.ALTO)
        svg.addRect(0, 0, self.ANCHO, self.ALTO, 'white', 0, 'white')

        # Título
        nombre = self.texto("./u:nombreEtapa")
        numero = self.texto("./u:numEtapa")
        tipo = self.texto("./u:tipoEtapa")
        svg.addText("Etapa {} - {} ({})".format(numero, nombre, tipo),
                    izq, 30, self.FUENTE, 18, negrita=True)

        # Rejilla horizontal y escala de altitud (eje vertical)
        for altitud in range(0, int(altitudMax) + 1, paso):
            y = posY(altitud)
            svg.addLine(izq, y, der, y, self.COLOR_REJILLA, 1)
            svg.addText(str(altitud), izq - 8, y + 4,
                        self.FUENTE, 11, anchor='end')
        svg.addText("Altitud (m)", 22, (sup + inf) / 2,
                    self.FUENTE, 13, anchor='middle', rotacion=-90)

        # Perfil: polilínea cerrada (efecto suelo) y rellena
        vertices = ["{:.2f},{:.2f}".format(posX(d), posY(a))
                    for _, d, a in puntos]
        vertices.append("{:.2f},{:.2f}".format(posX(puntos[-1][1]), inf))
        vertices.append("{:.2f},{:.2f}".format(posX(puntos[0][1]), inf))
        svg.addPolyline(" ".join(vertices),
                        self.COLOR_BORDE, 2, self.COLOR_PERFIL)

        # Puntos con nombre: línea vertical y texto vertical
        for nombrePunto, distancia, altitud in puntos:
            if nombrePunto is None:
                continue
            x = posX(distancia)
            svg.addLine(x, sup - 10, x, inf, "#444444", 1, dash="4,3")
            svg.addText("{} ({:.0f} m)".format(nombrePunto, altitud),
                        x + 4, sup - 14, self.FUENTE, 12, rotacion=-90)

        # Ejes
        svg.addLine(izq, sup, izq, inf, "black", 2)
        svg.addLine(izq, inf, der, inf, "black", 2)

        # Escala de distancia (eje horizontal)
        for km in range(0, int(distanciaMax) + 1):
            x = posX(km)
            svg.addLine(x, inf, x, inf + 5, "black", 1)
            svg.addText(str(km), x, inf + 20, self.FUENTE, 11,
                        anchor='middle')
        svg.addText("{:g}".format(distanciaMax), der, inf + 20,
                    self.FUENTE, 11, anchor='end', negrita=True)
        svg.addText("Distancia (km)", (izq + der) / 2, inf + 42,
                    self.FUENTE, 13, anchor='middle')

        # Desnivel positivo
        desnivel = self.xpath("./u:desnivel")[0]
        svg.addText("Desnivel positivo: {} {}".format(
                        desnivel.text, desnivel.get("unidad")),
                    (izq + der) / 2, self.ALTO - 8, self.FUENTE, 14,
                    anchor='middle', negrita=True)

        svg.escribir(self.archivoSVG)
        print("Creado el archivo: ", self.archivoSVG)

    @staticmethod
    def main():
        Xml2Altimetria("etapaEsquema.xml", "altimetria.svg").generar()


if __name__ == "__main__":
    Xml2Altimetria.main()
