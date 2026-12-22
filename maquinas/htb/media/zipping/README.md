---
titulo: "Zipping"
fecha: 2026-12-22
plataforma: htb
so: linux
dificultad: Media
estado: publicado
tecnicas: [enumeracion-web, lectura-de-ficheros, inyeccion-sql, bypass-de-filtro, into-outfile, lfi, rce, library-hijacking]
herramientas: [nmap, feroxbuster, burpsuite, sqlmap, ltrace, strace, gcc]
htb: "https://app.hackthebox.com/machines/Zipping"
---

# Zipping

## Resumen

Máquina **Linux** centrada en la web. La página de subida acepta un **ZIP** y, metiendo dentro un **symlink**, se consigue **leer ficheros** del sistema: con eso se saca el código de `/shop` y se descubre una **SQLi** en el parámetro `id` de `product.php`, con un filtro que se salta anteponiendo un **salto de línea** (`%0A`). La base de datos corre como **root**, así que con **`INTO OUTFILE`** se escribe una webshell y, aprovechando un **LFI** en `index.php`, se ejecuta: **RCE** como el usuario `rektsu`. La escalada a **root** es por **library hijacking** de un binario que se ejecuta con `sudo` y carga una `.so` inexistente desde una ruta escribible.

## Reconocimiento

PIng, el S.O es Linux:

![Ping, TTL de Linux](capturas/zipping-01-ping-linux.png)

Puertos abiertos:

![Puertos abiertos con nmap](capturas/zipping-02-nmap-puertos.png)

## Enumeración

La web se ve así:

![La web principal](capturas/zipping-03-web.png)

Hay una página, que nos permise subir archivos, pero antes de probar nada, fuzzearemos el dominio:

![Fuzzing del dominio](capturas/zipping-04-fuzzing.png)

El fuzeo, desencadeno el siguiente contenido:

![Resultado del fuzzing](capturas/zipping-05-fuzzing-contenido.png)

Lo más intersante fue:

![Lo más interesante del fuzzing](capturas/zipping-06-fuzzing-interesante.png)

Preparare mi shell.php, para obtener informacion, y comprobar si existe fl en /upload.php:

![shell.php de prueba](capturas/zipping-07-shellphp.png)

La web lo sanea bien, por lo que probare a un archivo pdf insertarle el codigo php :

![PDF con código php](capturas/zipping-08-pdf-con-php.png)

Podríamos probar esto, pero no funcionaría, porque exiftool, no sabe poner metadatos en pdf, es un error que cometí y descubrí despues:

![Intento con exiftool en pdf](capturas/zipping-09-exiftool-pdf.png)

![Subida del zip](capturas/zipping-10-subida-zip.png)

![Lectura de archivos con symlink](capturas/zipping-11-lectura-symlink.png)

Como podemos leer, vamos a leer la configuración de apache, para ver que nos esconde la web, ya que no podemos ejecutar código aún:

![Configuración de apache](capturas/zipping-12-apache-config.png)

![DocumentRoot de apache](capturas/zipping-13-apache-documentroot.png)

![index.html](capturas/zipping-14-index-html.png)

La primera salida, es puro html, sin ninguna entrada de php, por lo que me temí, que no habría manera de explotar la web pero recordemos que anteriormente, uno de los subdominios, que era /shop, era otra web dinamica que constaba con varias interacciones que podíamos tocar, por lo que pasaremos a investigar ese subdominio:

![El subdominio /shop](capturas/zipping-15-shop.png)

![Código de shop](capturas/zipping-16-shop-codigo.png)

![Código de shop](capturas/zipping-17-shop-codigo2.png)

Primero, sacamos las credneciales de la base de datos:

![Credenciales de la base de datos](capturas/zipping-18-db-credenciales.png)

Probe a reutilizar las credenciales, pero no hubo suerte:

![Reutilizar credenciales sin éxito](capturas/zipping-19-reutilizar-fallo.png)

Además, nos da nuevos ficheros para enumerar:

![Nuevos ficheros para enumerar](capturas/zipping-20-nuevos-ficheros.png)

![Nuevos ficheros para enumerar](capturas/zipping-21-nuevos-ficheros2.png)

En products, lo único interesante, es que hay un redirector a product.php

![Redirector a product.php](capturas/zipping-22-products-redirect.png)

![product.php](capturas/zipping-23-product-php.png)

![product.php](capturas/zipping-24-product-php2.png)

AQUÍ TENEMOS LA SQLI, que nos permitirá obtener las credenciales de los usuarios, y acceder posiblemente mediante ssh a la máquina:

![El código vulnerable a SQLi](capturas/zipping-25-sqli-codigo.png)

El codigo dice, que en index.php en productos se veran por su id, y su id es el campo inyectable de sqli:

![El parámetro id es inyectable](capturas/zipping-26-sqli-id-campo.png)

![El parámetro id es inyectable](capturas/zipping-27-sqli-id2.png)

![El parámetro id es inyectable](capturas/zipping-28-sqli-id3.png)

Sobre la petición, se ve de la siguiente manera:

![La petición en Burp](capturas/zipping-29-peticion-burp.png)

## Explotación

La manera de sacar la sqli, es la siguiente:

Me ha costado, pero primero ponemos %0A1 para que haya un salto de linera porque literalmente nos dice el codigo php que si hay un caracter rao que no sea un numero, nos va a bloquear el filtro, o sea que nos va a llevar a index.php, luego encodearlo todo y que no empiece por ', sino por algo ' y luego que no acabe con -- - sino con -- -, vamos haciendo el order by y en 9 nos da error, por lo que hay 8 columnas:

![order by: hay 8 columnas](capturas/zipping-30-orderby-columnas.png)

Para acelerar el proceso, usaré sqlmap, con los parámetros `--prefix` y `--suffix`

![sqlmap con prefix y suffix](capturas/zipping-31-sqlmap.png)

![Salida de sqlmap](capturas/zipping-32-sqlmap-salida.png)

```bash
sqlmap -r request.txt -p id --batch --dbms=mysql --random-agent --prefix="%0A1'" --suffix="-- -1" --banner --current-user --current-db --is-dba --dbs
```

Aquí vemos las bases de datos:

![Bases de datos](capturas/zipping-33-sqlmap-bases-datos.png)

```bash
sqlmap -r request.txt -p id --batch --dbms=mysql --random-agent --prefix="%0A1'" --suffix="-- -1" --banner --current-user --current-db --is-dba -D zipping --tables
```

Aquí vemos las tablas de zipping:

![Tablas de zipping](capturas/zipping-34-sqlmap-tablas.png)

Nos encontramos ocn un problema, que no hay usuarios ni datos para sacar informacion.

Para continuar, lo único que podemos hacer es ver que permisos tenemos sobre la BD, somos root por lo que nos ha dicho sqlmap por lo que en teoría, deberíamos poder ser capaces de tener permisos como file.

Antes vimos que teníamos 8 columnas, por ello, vamos a proceder con una consulta union que nos permita ver cuales son escribibles:

![Columnas escribibles con UNION](capturas/zipping-35-union-escribibles.png)

En este caso, tenemos la número 2, por lo que podemos continuar con ella:

![La columna número 2](capturas/zipping-36-union-columna-2.png)

Somos root:

![Somos root en la BD](capturas/zipping-37-current-user-root.png)

Ahoras, tras seguir enumerando el equipo no tenemos permisos, por lo que intentaremos aprovecharlos del LFI, ya que si podmos leer archivos:

![Lectura de archivos con LFI](capturas/zipping-38-lfi-lectura.png)

Como podemos ver ficheros del sistema, con el comando INTO OUTFILE, podemos dejar ficheros que al tener LFI, podemos ejecutar, si es php, podemos ejecutar una whebshell y tener RCE:

![INTO OUTFILE para escribir la webshell](capturas/zipping-39-into-outfile.png)

![Webshell](capturas/zipping-40-webshell.png)

![Webshell](capturas/zipping-41-webshell2.png)

Así, podemos obtener la primera flag:

![La primera flag](capturas/zipping-42-primera-flag.png)

Luego nos enviamos una revershe shell, y estamos dentro del servidor:

![Reverse shell como rektsu](capturas/zipping-43-reverse-shell.png)

## Escalada de privilegios

Podemos ejecutar este comando con permisos de sudo:

![Comando con permisos de sudo](capturas/zipping-44-sudo-stock.png)

Si nos lo subimos a nuestra  maquina y lo revisamos, podemos ver la contraseña que usa:

![La contraseña del binario](capturas/zipping-45-stock-password.png)

Si vemos que rutas abre, vemos estas:

![Las rutas que abre el binario](capturas/zipping-46-stock-rutas.png)

Podemos crear una librería mliciosa en c que nos invoque una bash, tras ejecutar el binario, y así ser root:

![Librería maliciosa en c](capturas/zipping-47-libreria-maliciosa.png)

![Root](capturas/zipping-48-root.png)

## Mitigación

- **Subida de ficheros:** rechazar symlinks al descomprimir y validar el contenido real del archivo, no solo la extensión `.pdf`.
- **SQLi:** usar consultas preparadas con parámetros en `product.php` en vez de concatenar el `id`; un filtro por regex no basta.
- **Privilegios de la BD:** MySQL no debería correr como `root` ni tener el privilegio `FILE`, y `secure_file_priv` debería restringir las rutas; así `INTO OUTFILE` no habría escrito la webshell.
- **LFI:** `index.php` no debería incluir una ruta que viene del usuario (`page`); usar una lista blanca de páginas.
- **Binario con sudo:** no cargar la librería desde una ruta escribible por el usuario; ruta absoluta y `RUNPATH` fijo.

## Lo que me costó

Lo que más me costó fue la **enumeración**: me faltaba método para enumerar la base de datos y, sobre todo, binarios. La SQLi la saqué, pero el **bypass del filtro con el salto de línea** no se me habría ocurrido solo. Y la **escalada por library hijacking** era nueva para mí: entender *por qué* funcionaba me costó más que hacerla. La sintaxis todavía la tengo por afianzar, pero me llevo el patrón: cuando el que **valida** y el que **ejecuta** no ven lo mismo, ahí hay un bypass.
