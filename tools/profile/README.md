# Editar o perfil

Altere os textos, os links, os projetos e a equação em [profile.json](profile.json). O gráfico usado no cabeçalho vem de [placa-laplace.png](placa-laplace.png).

Use estes comandos na raiz do repositório para gerar o README e os SVGs.

```sh
npm ci --prefix tools/profile
npm run build --prefix tools/profile
```

Revise o resultado e inclua o README e os SVGs no commit. O GitHub renderiza a equação em LaTeX diretamente no README. Os botões e cards recebem os links do mesmo arquivo de configuração.

O layout em módulos SVG foi adaptado do perfil de [Giorgi Kobaidze](https://github.com/georgekobaidze/georgekobaidze). As fontes IBM Plex estão sob [SIL Open Font License](fonts/OFL.txt).
