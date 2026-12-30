# Irmãos Ovos • Painel administrativo web

Site estático conectado ao Supabase da loja. Funciona em conjunto com os APKs 0.1.1. O navegador consulta os pedidos a cada 12 segundos enquanto a página de pedidos ou visão geral estiver visível. Os dados financeiros representam pedidos pagos, incluindo frete, por data de criação.

## Publicação pelo GitHub

1. Extraia o ZIP no computador. Crie um repositório em https://github.com/new, por exemplo irmaos-ovos-painel. Recomenda-se repositório privado.
2. Escolha o envio de arquivos existentes. Arraste o conteúdo extraído, mantendo a pasta public inteira. Na raiz do repositório devem aparecer netlify.toml, README.md e public. Inclua também .gitignore se estiver visível. Confirme o commit na branch main.
3. Em https://app.netlify.com/ escolha a equipe correta, adicione um projeto e selecione a importação de um repositório existente. Conecte o GitHub, autorize o repositório e selecione main.
4. Use as opções da tabela e publique. O netlify.toml define a pasta de saída e os cabeçalhos de segurança.
5. Abra a URL HTTPS publicada e confira se aparece a tela de entrada da Irmãos Ovos. Para atualizações, envie as alterações para a mesma branch.

| Campo | Valor |
|---|---|
| Base directory | Deixe vazio |
| Build command | Deixe vazio |
| Publish directory | public |
| Functions directory | Deixe o padrão |
| Variáveis de ambiente | Nenhuma necessária para o painel |

## Primeiro acesso e retorno de e-mail

No projeto Irmãos Ovos, abra https://supabase.com/dashboard/project/caxfixzfqpuljymfimny/auth/url-configuration e adicione a URL HTTPS definitiva do painel com a barra final à lista Redirect URLs. Preserve os retornos dos aplicativos. Se Site URL ainda apontar para localhost, configure o endereço definitivo da loja para os fluxos que usam o retorno padrão.

Quem já tem acesso no ADM entra com o mesmo e-mail e senha da loja. Para criar a conta, preencha o e-mail autorizado e uma senha nova, clique em Primeiro acesso e confirme o link recebido. Volte para entrar. O banco verifica o perfil administrativo. A senha do console Supabase não é a senha da loja.

## Operação

- Visão geral exibe vendas, pedidos para enviar, entregas em trânsito e estoque.
- Pedidos permite localizar um cliente ou código, conversar, informar o rastreio e confirmar a entrega.
- Produtos edita preços e estoque. Mantenha os nomes das fotos locais existentes ou forneça uma URL HTTPS.
- Fretes cadastra faixas de CEP sem sobreposição. Informe oito dígitos em cada extremidade.
- Conta e avisos publica um aviso e permite a configuração financeira autenticada. As credenciais privadas são destinadas à função loja no Supabase.

## Proteção e diagnóstico

O arquivo public/assets/config.js contém apenas a referência e a chave publicável da loja. A autorização depende das políticas do Supabase. Não adicione arquivos de assinatura Android, senhas, chaves secretas ou tokens privados ao GitHub. Mantenha este repositório separado do projeto completo. Nenhuma alteração de banco é necessária para publicar a página.

Em caso de erro 404, confira se public/index.html está diretamente abaixo da raiz do repositório e se o Netlify recebeu a pasta public. Para testar localmente, execute python -m http.server 3000 --directory public na raiz e abra http://localhost:3000. A página depende de internet para autenticação e dados.

Documentação de referência
- https://docs.netlify.com/start/quickstarts/deploy-from-repository/
- https://supabase.com/docs/guides/auth/redirect-urls


## Google e GitHub
Os botões consultam os provedores ativos antes de iniciar a conexão. O lojista deve configurar uma aplicação OAuth própria no provedor escolhido e salvar as credenciais apenas na área de autenticação do Supabase. O retorno do provedor é https://caxfixzfqpuljymfimny.supabase.co/auth/v1/callback . Para o ADM Android, autorize irmaosadm://login no Supabase. No computador, use o endereço local configurado ou adicione o endereço HTTPS publicado na lista de retornos. Use a conta com o mesmo e-mail verificado do titular. Os outros usuários não ganham permissão de administrador.

Documentação
- https://supabase.com/docs/guides/auth/social-login/auth-google
- https://supabase.com/docs/guides/auth/social-login/auth-github
