# Añadir o actualizar un proyecto de la web

Cada proyecto es un archivo en `src/content/proyectos/`. Hay dos tipos:

- **`brief`**: una línea en "More work", con enlace al repo. Para casi todo.
- **`case`**: página propia. Para proyectos con una pregunta, un baseline y un resultado que contar.

## Camino 1: con Claude

En Claude Code, dentro de esta carpeta:

```
/nuevo-proyecto https://github.com/elalex22/mi-repo brief
```

Lee el README del repo, crea la ficha, la comprueba y te enseña el resultado con lo que falta. No sube nada hasta que le des el OK. Cuanto mejor sea el README, menos tendrás que completar.

## Camino 2: a mano

En PowerShell, desde la carpeta del proyecto:

```powershell
Copy-Item src/content/proyectos/_plantilla.md src/content/proyectos/mi-proyecto.md
npm run dev
```

1. Rellena `mi-proyecto.md` siguiendo sus comentarios. En un `brief`, borra todo desde "The problem".
2. Míralo en `http://localhost:4321`, que se actualiza al guardar. Cierra con `Ctrl + C`.
3. Comprueba y súbelo:

```powershell
npm run check
git add src/content/proyectos/mi-proyecto.md
git commit -m "Añade el proyecto X"
git push
```

**`git push` publica la web** en un minuto, más o menos.

## Actualizar un proyecto que ya está

Actualiza primero el README de su repo, porque de ahí salen los datos. Después, en Claude Code, el nombre del archivo y qué ha cambiado:

```
/actualizar-proyecto mortgage-stress-test la fase 2 está terminada, los resultados ya están en el README
```

Lee solo esa ficha y el README, aplica el cambio, lo comprueba y te enseña el diff. Lo que no esté en el README queda como `[[PENDIENTE]]`. No sube nada hasta que le des el OK.

A mano: edita el archivo en `src/content/proyectos/` y sigue los pasos 2 y 3 del camino 2. Repasa toda la ficha, porque un mismo dato puede salir en varios sitios.

## Si algo falla

- **`npm run check` dice MAL:** debajo sale el archivo y el motivo. Con un `[[PENDIENTE]]` sin rellenar, la web tampoco se publicaría.
- **Error en un campo:** suele ser un nombre mal escrito o un texto con `:` o `[` sin comillas.
- **Ver también la página de un caso:** `npm run check -- mi-proyecto` la captura en `capturas/`.
- **Ya está publicado y está mal:** `git revert HEAD --no-edit` y `git push` deshacen el último commit. El texto sigue en el historial público: no subas datos privados.

Para que un caso salga en la portada, añade `destacado: true`. Si cambias diseño o componentes, usa `npm run check:full`.
