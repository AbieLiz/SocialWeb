MINI SOCIAL PLATFORM – WEB-APP FÜR ANDROID / SAMSUNG GALAXY TAB S10 FE
====================================================================

WAS ENTHALTEN IST
- Responsive Web-Oberfläche für Tablet und Smartphone
- Beiträge erstellen, bearbeiten und löschen (max. 280 Zeichen)
- Beiträge liken und kommentieren
- Feed durchsuchen
- Automatisches Speichern im Browser (localStorage)
- Beiträge als JSON exportieren und JSON-Dateien importieren
- PWA-Unterstützung: zum Startbildschirm hinzufügen und Offline-Cache

WICHTIG ZUR SPEICHERUNG
Die Daten werden lokal im Browser auf genau diesem Gerät gespeichert.
Es gibt derzeit keinen Server und keine Synchronisierung zwischen Geräten.
Browserdaten löschen kann auch die lokal gespeicherten Beiträge entfernen.
Exportiere deshalb gelegentlich eine JSON-Sicherung über „Speichern“.

AUF DEM SAMSUNG-TABLET STARTEN
Für eine installierbare Web-App (PWA) muss diese webapp-Ordnerstruktur über
HTTPS veröffentlicht werden. Eine einfache Möglichkeit ist GitHub Pages:

1. Auf einem PC oder Tablet ein GitHub-Konto öffnen/anlegen.
2. Ein neues Repository erstellen.
3. Den INHALT dieses Ordners webapp (index.html, styles.css, app.js usw.)
   in das Repository hochladen – index.html muss im Hauptordner liegen.
4. In GitHub unter Settings > Pages „Deploy from a branch“ wählen,
   Branch „main“ und Ordner „/ (root)“ einstellen und speichern.
5. Nach der Veröffentlichung die angezeigte HTTPS-Adresse in Chrome auf
   dem Galaxy Tab S10 FE öffnen.
6. In Chrome Menü (⋮) > „App installieren“ oder „Zum Startbildschirm
   hinzufügen“ wählen. Der genaue Menütext kann je nach Chrome-Version
   variieren.

Zum bloßen Testen kann index.html auch direkt geöffnet werden. Für Service
Worker, Offline-Funktion und Installieren ist jedoch HTTPS (oder localhost)
erforderlich.

HINWEIS ZUR ÜBERNAHME AUS DEM JAVA-PROJEKT
Die Oberfläche und die Kernfunktionen wurden als browserbasierte Umsetzung
neu erstellt. Ein JSON-Export der Web-App ist mit dem früheren Java-Modell
(Post mit text, likes, publishId und comments) kompatibel genug zum Import;
beim Export werden zusätzliche Felder id und createdAt ergänzt.
