# Pod Point

Pod-Point-Ladestationen für Gladys Assistant: Fahrzeug angeschlossen oder lädt, sofort laden oder Zeitplan befolgen.

## Installation

Öffnen Sie in Gladys **Integrationen** und den Store für externe Integrationen. Suchen Sie **Pod Point** und klicken Sie auf **Installieren**. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie E-Mail und Passwort Ihres Pod-Point-App-Kontos ein. Stellen Sie das Aktualisierungsintervall ein (standardmäßig 120 s, mindestens eine Minute). Klicken Sie auf **Verbindung testen**: Die Integration meldet, wie viele Ladestationen sie gefunden hat. Der Dienst läuft nur über die Cloud (Pod Point hat keine lokale API), und Pod Point ist ein britischer Dienst. Die Zwei-Faktor-Anmeldung per SMS wird nicht unterstützt.

## Geräte

Starten Sie im Tab **Geräte** eine Suche, um jede Ladestation hinzuzufügen. Eine Station hat drei Funktionen: **Laden erlauben** (Schalter), **Fahrzeug angeschlossen** und **Lädt** (nur lesen). Wenn Sie **Laden erlauben** einschalten, wird der Zeitplan aufgehoben: Das Fahrzeug kann jetzt laden. Ausschalten aktiviert ihn wieder: Das Laden folgt seinen Zeitfenstern.

## Szenen und Dashboards

**Auslöser**: _Ladevorgang gestartet_ und _Ladevorgang beendet_, mit dem Namen der Station als Variable (`pod`). **Aktionen**: _Jetzt laden_ und _Ladezeitplan befolgen_, mit der Ausgabe _Laden erlaubt_. **Widget**: _Pod-Point-Stationen_ zeigt den Status jeder Station, mit Schaltflächen zum sofortigen Laden oder für den Zeitplan.

## Grenzen

Die Pod-Point-API ist nicht dokumentiert: Die Integration folgt der API der Home-Assistant-Komponente, ohne Garantie. Die Daten werden im gewählten Intervall aktualisiert, nicht sofort.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-pod-point/issues).
