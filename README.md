# CUBO STUDIO

Editor audiovisual PWA com foco em edição local e funcionamento offline.

## Recursos da fundação
- Importação local de vídeo, áudio e imagem.
- Pré-visualização de vídeo.
- Timeline visual com seleção, divisão e remoção de clipes.
- Ajuste de início e duração.
- Persistência local de mídias e projeto via IndexedDB.
- Exportação de metadados do projeto em JSON.
- PWA com manifesto e cache offline inicial.

## Stack
- React 18 + TypeScript
- Vite 6
- IndexedDB (idb)
- Vitest
- Lucide

## Desenvolvimento
```bash
npm install
npm run dev
```

## Verificações
```bash
npm run typecheck
npm test
npm run build
```

## Publicação no GitHub Pages
O workflow em `.github/workflows/deploy.yml` instala dependências, executa typecheck, testes e build e publica o diretório `dist`.

No GitHub, abra **Settings → Pages → Build and deployment** e selecione **GitHub Actions**.

## Estado
Esta é a fundação funcional inicial. Recursos avançados como keyframes, máscaras, composição 3D, mixagem e exportação/renderização final serão implementados em etapas posteriores.
