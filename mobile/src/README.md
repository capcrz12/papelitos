# Código fuente de QueRule

```text
app/                 Pantallas (Expo Router)
__tests__/           Pruebas de flujo completo por las pantallas
src/
  game/              Reglas del juego, sin React. Con pruebas unitarias
  state/             Datos de la partida que comparten las pantallas
  hooks/             Temporizador, sonidos y confirmación de salida
  components/        Componentes de interfaz reutilizables
  components/game/   Las fases de un turno
  constants/         Colores y medidas
```

- `game/match.ts` contiene las reglas como un reducer puro: cada acción devuelve un estado nuevo.
- `game/teams.ts` y `game/rounds.ts` son el único sitio donde se definen equipos y rondas.
- `state/MatchContext.tsx` comparte los datos entre pantallas. Jugadores, equipos y ajustes se guardan en el dispositivo con `setupStorage.ts`, la partida en curso con `matchStorage.ts` y las palabras que se están escribiendo con `wordDraftStorage.ts`. Si cambia lo que se guarda, hay que actualizar la política de privacidad.

- `game/wordBank.ts` contiene las palabras que sugiere la app y `game/suggestions.ts` elige cuál. Las ya jugadas se guardan con `usedWordsStorage.ts`.

- `hooks/useReviewRequest.ts` pide la valoración con la ventana de la tienda tras la tercera partida terminada y, después, cada diez.

## Comprobaciones

```bash
npm run typecheck
npm test
```
