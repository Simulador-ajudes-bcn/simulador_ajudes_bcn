# Formulari de Les Meves Ajudes

Aquest projecte correspón al formulari de les meves ajudes. Conté dues aplicacions: `form-client`, que permet mostrar un formulari, i `form-editor` que permet editar el formulari; conté també una llibreria que utilitzaràn tant l'editor com el client, aquesta és la `form-base` i és la que conté tota la lògica del formulari i utilitats globals.

## Ús del projecte

### Requisits

#### Sistemes Nix

El projecte ve amb un fitxer `nix.shell`. Si utilitzes el sistema de paquets nix pots fer ús d'aquest per accedir a l'entorn de desenvolupament fent `nix-shell`. Aquesta shell afegirà automàticament les dependències.

### Preparació

Instal·lar dependències:

```
pnpm --recursive install
```

### Desenvolupament

Executar l'editor en mode desenvolupament:

```
pnpm dev-editor
```

Executar el client en mode desenvolupament:

```
pnpm dev-client
```


Pots executar un servidor de proves que farà la persistència de les dades amb:

```
pnpm dev-server
```

### Documentació

Pots trobar documentació específica a la carpeta `docs`.

- [Gestió de pnpm](docs/pnpm.md).
