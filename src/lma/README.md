# Les meves ajudes

## Crear una nova ajuda

1. Afegirem l'arxiu .py al paquet OpenFisca, a la ruta `variables/benefits`. Allà declararem la classe de la nova ajuda. 
   ⚠️ Ves amb compte de seguir sempre la nomenclatura dels guions i els _underscore_ tant en el nom del arxiu com en el de la classe.

2. Haurem de donar d'alta l'ajuda a la base de dades. La següent comanda l'hauria de detectar, afegir a la base de dades i activar:
   ```
   python manage.py refreshbenefits
   ```