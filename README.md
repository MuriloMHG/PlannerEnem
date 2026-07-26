# Planejamento ENEM

Site estático que junta o cronograma de matérias e a rotina diária em uma única experiência.

## Estrutura

- `index.html`: entrada da aplicação.
- `src/styles.css`: estilos compartilhados.
- `src/app.js`: navegação entre telas e eventos principais.
- `src/storage.js`: persistência e backup do progresso.
- `src/progress.js`: marcação, limpeza e resumo de progresso.
- `partials/`: conteúdo extraído dos HTMLs originais.

## Rodar localmente

Abra um terminal nesta pasta e rode:

```bash
python -m http.server 5173
```

Depois acesse:

```text
http://127.0.0.1:5173
```
