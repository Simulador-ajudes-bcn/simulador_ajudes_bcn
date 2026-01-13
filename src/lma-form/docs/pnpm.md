# Ús del `pnpm`

## Configuració actual

Al fitxer `pnpm-workspace.yaml` trobem la definició del workspace al projecte. Aquest es compón del següents paquets:

- `packages/form-base` que conté el codi comú.
- `apps/form-client` que conté el codi per mostrar i navegar un formulari.
- `apps/form-editor` que conté el codi per crear i editar un formulari.

## Instal·lar llibreríes

Per instal·lar a un projecte concret farem ús de la comanda `pnpm --filter <nom-del-paquet> add <nom-de-la-llibrería>`. Per exemple, per instal·lar `tippyjs/react` sols al `form-editor` he fet:

``` 
pnpm --filter form-editor add @tippyjs/react
```
