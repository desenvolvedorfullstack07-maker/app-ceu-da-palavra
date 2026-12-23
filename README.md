# Céu da Palavra

Aplicativo Android responsivo (Moto G23 e demais celulares/tablets), azul e branco,
letras pretas em negrito. Ensinamentos da Bíblia por tema, versículos conhecidos
com explicação simples e aplicação prática, versículo do dia, plano de leitura de
30 dias com progresso salvo e favoritos offline.

- Pacote: `com.francis.ceudapalavra` — versão 1.0.0
- Plano Pro vitalício: R$ 19,90 uma única vez (checkout a confirmar por Francis;
  nenhum link de pagamento embutido ainda — constante `CHECKOUT_PRO` em `App.tsx`).
- Conteúdo: referências bíblicas com explicação original, sem reprodução em
  massa de tradução protegida.
- Marca: Francis da Silva.

## Rodar / testar
`npm install && npm test && npx tsc --noEmit && npx expo start`

## Gerar APK
Push deste projeto para o GitHub: o workflow `.github/workflows/build-apk.yml`
compila e entrega `app-release.apk` como artefato (mesmo caminho dos APKs
anteriores). Localmente: `npx expo prebuild --platform android` e
`cd android && ./gradlew assembleRelease`.
