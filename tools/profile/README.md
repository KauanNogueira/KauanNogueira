# Editar o perfil

Altere os links, os projetos e os textos do perfil em [profile.json](profile.json). Para atualizar o cabeçalho, exporte o documento do VectorCraft para `assets/terminal/cabecalho-contornos.svg` com a opção de converter o texto em curvas.

Use estes comandos na raiz do repositório para gerar o README e os SVGs.

```sh
npm ci --prefix tools/profile
npm run build --prefix tools/profile
```

Revise o resultado e inclua o README e os SVGs no commit. Os botões e cards recebem os links do mesmo arquivo de configuração.
