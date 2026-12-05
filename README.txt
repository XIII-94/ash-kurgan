ХРОНИКИ ПЕПЕЛЬНОГО КУРГАНА v4.0 — Инструкция запуска
=====================================================
Проект использует ES-модули (<script type="module">), поэтому запускать его
нужно через локальный статик-сервер (не двойным кликом по file://):

1. VS Code Live Server:
   Откройте папку ash-kurgan-v4 -> правый клик по index.html -> Open with Live Server.

2. Python 3:
   cd ash-kurgan-v4
   python -m http.server 8080
   Откройте в браузере: http://localhost:8080

3. Node.js:
   npx serve .

4. GitHub Pages:
   Залейте содержимое папки в репозиторий — все пути относительные.
