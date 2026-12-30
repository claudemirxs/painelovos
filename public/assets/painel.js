const images = {
  "1002437691.webp": "assets/1002437691.webp",
  "1002437692.webp": "assets/1002437692.webp",
  "1002437693.webp": "assets/1002437693.webp",
  "1002437690.webp": "assets/1002437690.webp",
};
Object.assign(paths, {
  bag: "M5 7h14l2 14H3L5 7Zm4 2V6a3 3 0 0 1 6 0v3",
  truck:
    "M2 17V5h12v12H9M14 9h4l4 5v3h-2M4 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
});
const $ = (id) => document.getElementById(id),
  v = (id) => $(id).value.trim(),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;"),
  money = (n) =>
    (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
  cash = (id) => Math.round(Number(v(id).replace(",", ".")) * 100),
  btn = (title, fn, c = "main") =>
    `<button class="${c}" data-action="${esc(fn)}">${title}</button>`,
  input = (id, l, val = "", type = "text") =>
    `<label>${l}<input type="${type}" id="${id}" value="${esc(val)}"></label>`;
let page = 0,
  user,
  adm = false,
  orders = [],
  fees = [],
  ann = "",
  active = "",
  msgs = [],
  timer,
  busy = false;
const ref = REF,
  key = PUBLIC_KEY,
  url = "https://" + ref + ".supabase.co",
  db =
    ref && key
      ? supabase.createClient(url, key, {
          auth: {
            flowType: "pkce",
            storage: sessionStorage,
            detectSessionInUrl: false,
          },
        })
      : null;
let products = [
  { nome: "Bandeja de 20 ovos", foto: "1002437690.webp" },
  {
    nome: "Jumbão",
    foto: "1002437691.webp",
  },
];
const fields = {
  cep: "CEP",
  nome: "Destinatário",
  telefone: "Telefone",
  rua: "Rua",
  numero: "Número",
  complemento: "Complemento",
  bairro: "Bairro",
  cidade: "Cidade",
  uf: "UF",
};
const fail = (t) => {
  throw Error(t);
};
function toast(t) {
  $("msg").textContent = t;
  $("msg").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("msg").hidden = true), 4800);
}
async function run(fn) {
  if (busy) return toast("Aguarde a operação em andamento.");
  busy = true;
  try {
    await fn();
  } catch (e) {
    toast(e.message || "Confira sua conexão.");
  } finally {
    busy = false;
  }
}
async function query(q) {
  const { data, error } = await q;
  if (error) {
    fail(
      error.message === "Invalid login credentials"
        ? "E-mail ou senha da loja inválidos. Se já tem cadastro, use Esqueci minha senha."
        : error.message,
    );
  }
  return data;
}
const table = (t) => db.from("io_" + t),
  call = (body) => query(db.functions.invoke("loja", { body }));
async function load() {
  if (!db) return;
  user = (await db.auth.getSession()).data.session?.user;
  adm = false;
  adm = !!(user && ADMIN && (await query(table("adm").select())).length);
  if (!adm) return;
  products = await query(table("prod").select().order("nome"));
  fees = await query(table("frete").select().order("inicio"));
  ann =
    (
      await query(
        table("aviso").select().order("criado", { ascending: false }).limit(1),
      )
    )[0]?.texto || "";
  if (user && (!ADMIN || adm)) await poll(true);
}
async function sign(newUser) {
  if (!v("email") || !$("email").checkValidity() || !$("pass").value)
    return toast("Preencha o e-mail e a senha da loja.");
  const info = { email: v("email"), password: $("pass").value };
  let r = await query(
    newUser
      ? db.auth.signUp({
          ...info,
          options: { emailRedirectTo: location.origin + "/" },
        })
      : db.auth.signInWithPassword(info),
  );
  if (!r.session)
    return toast(
      "Confira o link enviado por e-mail. Depois, volte para entrar.",
    );
  await go(ADMIN ? 0 : page);
}
async function logout() {
  await db.auth.signOut({ scope: "local" });

  location.reload();
}
function photo(p, c) {
  return (
    '<img class="mini" src="' +
    esc(
      images[p.foto] ||
        (/^https:/.test(p.foto) ? p.foto : images["1002437693.webp"]),
    ) +
    '">'
  );
}
function listing() {
  if (active) {
    return `${btn("Voltar", "closeChat", "")}<h2>Conversa do pedido</h2>${msgs
      .map(
        (m) =>
          "<article><small>" +
          (m.autor === user.id ? "Você" : ADMIN ? "Cliente" : "Loja") +
          "</small>" +
          esc(m.texto) +
          "</article>",
      )
      .join("")}${input("text", "Mensagem") + btn("Enviar", "send")}`;
  }
  return `<div class="row"><h2>${ADMIN ? "Vendas" : "Meus pedidos"}</h2>${btn(
    "Atualizar pedido",
    "refresh",
    "",
  )}</div>${
    orders
      .filter((o) => o.id === selected)
      .map((o) => {
        let a = o.endereco;
        return `<article><div class="row"><b>${esc(o.estado)}</b>${money(
          o.total,
        )}</div><small>#${o.id.slice(0, 8)} • ${new Date(
          o.criado,
        ).toLocaleString("pt-BR")}</small><h3>${o.itens
          .map((i) => i.q + " × " + esc(i.nome))
          .join("<br>")}</h3><p>Frete ${money(o.frete)}<br>${esc(
          Object.values(fields).length
            ? Object.keys(fields)
                .map((k) => a[k])
                .filter(Boolean)
                .join(" • ")
            : "",
        )}</p>${o.rastreio ? "Rastreio • " + esc(o.rastreio) : ""}${
          adm && o.estado === "Pago"
            ? input("r" + o.id, "Código de rastreio ou referência da entrega") +
              btn("Confirmar postagem", "ship:" + o.id)
            : adm && o.estado === "Enviado"
              ? btn("Confirmar entrega", "deliver:" + o.id)
              : ""
        }<div>${btn("Conversar", "chat:" + o.id, "")}</div></article>`;
      })
      .join("") || "<article>Ainda não há pedidos.</article>"
  }`;
}
async function send() {
  await query(table("chat").insert({ pedido: active, texto: v("text") }));
  await poll(true);
  render();
}
async function dispatch(id, start) {
  await query(
    db.rpc("io_enviar", { p: id, codigo: start ? v("r" + id) : null }),
  );
  await go(4);
}
function inventory() {
  return (
    "<h2>Produtos e estoque</h2>" +
    [...products, {}]
      .map(
        (p, i) =>
          `<article>${p.id ? photo(p, "mini") : "Novo produto"}${
            input("n" + i, "Produto", p.nome) +
            input("f" + i, "Foto local ou URL HTTPS", p.foto) +
            input("p" + i, "Preço (R$)", (p.preco || 0) / 100) +
            input("s" + i, "Estoque disponível", p.estoque || 0, "number") +
            btn("Salvar", "product:" + i)
          }</article>`,
      )
      .join("")
  );
}
async function product(i) {
  let p = products[i],
    d = {
      nome: v("n" + i),
      foto: v("f" + i),
      preco: cash("p" + i),
      estoque: +v("s" + i),
    };
  if (!d.foto || !Number.isInteger(d.preco)) fail("Confira foto e preço");
  await query(
    p
      ? table("prod")
          .update(d)
          .eq("id", p.id)
          .eq("estoque", p.estoque)
          .select()
          .single()
      : table("prod").insert(d),
  );
  await go(1);
  toast("Produto salvo");
}
function delivery() {
  return (
    "<h2>Frete por faixa de CEP</h2>" +
    fees
      .map(
        (f) =>
          `<article>${String(f.inicio).padStart(8, "0")} — ${String(
            f.fim,
          ).padStart(8, "0")} • ${money(f.valor)} ${btn(
            "Remover",
            "remove:" + f.id,
            "",
          )}</article>`,
      )
      .join("") +
    "<article>" +
    input("a", "CEP inicial") +
    input("z", "CEP final") +
    input("cost", "Frete em reais") +
    btn("Adicionar faixa", "fee") +
    "</article>"
  );
}
async function fee() {
  if (![v("a"), v("z")].every((c) => /^\d{8}$/.test(c)) || !v("cost")) {
    fail("Use 8 números em cada CEP e informe o valor.");
  }
  await query(
    table("frete").insert({
      inicio: +v("a"),
      fim: +v("z"),
      valor: cash("cost"),
    }),
  );
  await go(2);
}
function account() {
  return `<article>${esc(user.email)} ${btn("Sair", "logout", "")}</article>${
    adm
      ? "<article><h2>Aviso na vitrine</h2>" +
        input("notice", "Texto", ann) +
        btn("Publicar", "publish") +
        "</article><article><h2>Mercado Pago</h2><p>Webhook de pagamentos</p>" +
        url +
        "/functions/v1/loja?hook=1" +
        input("pk", "Public Key de produção") +
        input("token", "Access Token de produção", "", "password") +
        input("hook", "Assinatura secreta do webhook", "", "password") +
        input("pwd", "Senha do ADM da loja", "", "password") +
        btn("Salvar no servidor", "credentials") +
        "</article>"
      : ""
  }`;
}
async function credentials() {
  await call({
    action: "salvar",
    pk: v("pk"),
    token: v("token"),
    webhook: v("hook"),
    password: $("pwd").value,
    email: user.email,
  });
  render();
  toast("Credenciais salvas");
}
let selected = "",
  filter = "",
  search = "",
  last = "",
  online = false,
  limit = 25;
const stateList = [
  "Aguardando",
  "Pago",
  "Enviado",
  "Entregue",
  "Revisar",
  "Expirado",
  "Recusado",
];
const when = (o) =>
  new Date(o.criado).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
const dateKey = (d) =>
  d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
const titles = [
  "Visão geral",
  "Produtos",
  "Fretes",
  "Conta e avisos",
  "Pedidos",
];
async function poll(initial = false) {
  if (!adm) return;
  let rows = [];
  for (let i = 0; ; i += 500) {
    let batch = await query(
      table("pedido")
        .select("id,criado,cliente,itens,endereco,frete,total,estado,rastreio")
        .order("criado", { ascending: false })
        .order("id")
        .range(i, i + 499),
    );
    rows.push(...batch);
    if (batch.length < 500) break;
  }
  if (
    !initial &&
    rows.some(
      (o) =>
        o.estado === "Pago" &&
        !orders.some((p) => p.id === o.id && p.estado === "Pago"),
    )
  )
    toast("Novo pagamento confirmado. Confira os pedidos para envio.");
  orders = rows;
  online = true;
  last = new Date().toLocaleTimeString("pt-BR");
  if (active)
    msgs = await query(
      table("chat").select().eq("pedido", active).order("criado"),
    );
}
async function refresh() {
  try {
    await load();
    if (!adm) {
      orders = [];
      msgs = [];
      selected = "";
      active = "";
    }
    render();
  } catch (e) {
    online = false;
    render();
    throw e;
  }
}
async function go(n) {
  page = n;
  active = "";
  selected = "";
  limit = 25;
  search = "";
  filter = "";
  window.scrollTo(0, 0);
  await refresh();
}
function metrics() {
  let paid = orders.filter((o) =>
      ["Pago", "Enviado", "Entregue"].includes(o.estado),
    ),
    today = dateKey(new Date());
  let days = Array.from({ length: 7 }, (_, i) => {
    let d = dateKey(new Date(Date.now() - (6 - i) * 86400000));
    return {
      d,
      value: paid
        .filter((o) => dateKey(new Date(o.criado)) === d)
        .reduce((n, o) => n + o.total, 0),
    };
  });
  let max = Math.max(1, ...days.map((d) => d.value));
  return `<div class="cards">${[
    ["Vendas de hoje", money(days[6].value)],
    ["Para enviar", orders.filter((o) => o.estado === "Pago").length],
    ["Em trânsito", orders.filter((o) => o.estado === "Enviado").length],
    ["Estoque disponível", products.reduce((a, p) => a + p.estoque, 0)],
  ]
    .map(([a, b]) => "<article>" + a + "<b>" + b + "</b></article>")
    .join(
      "",
    )}</div><div class="pair"><article><h2>Vendas nos últimos 7 dias</h2><small>Pedidos pagos por data de criação, com frete • horário de Brasília</small><div class="bars">${days.map(({ d, value }) => `<div class="bar" title="${money(value)}"><small>${value ? (value / 100).toLocaleString("pt-BR", { notation: "compact" }) : "–"}</small><div style="height:${3 + (110 * value) / max}px"></div><small>${d.slice(0, 5)}</small></div>`).join("")}</div></article><article><div class="row"><h2>Estoque</h2>${btn("Editar", "go:1", "")}</div>${products
    .slice()
    .sort((a, b) => a.estoque - b.estoque)
    .slice(0, 3)
    .map(
      (p) =>
        `<div class="row stock">${photo(p, "mini")}<div class="grow"><strong>${esc(p.nome)}</strong><br><small>${p.preco ? money(p.preco) : "Preço pendente"}</small></div><span class="tag ${p.estoque ? "ok" : "bad"}">${p.estoque} un.</span></div>`,
    )
    .join("")}</article></div>`;
}
function results() {
  let a = orders.filter(
    (o) =>
      (!filter || filter === o.estado) &&
      [o.id, o.endereco.nome, o.endereco.cep, o.rastreio]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return a.length
    ? `<div class="scroll"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Total</th><th>Situação</th><th></th></tr></thead><tbody>${a
        .slice(0, page ? limit : 6)
        .map(
          (o) =>
            `<tr><td>#${o.id.slice(0, 8)}</td><td>${esc(o.endereco.nome)}</td><td>${when(o)}</td><td>${money(o.total)}</td><td><span class="tag ${esc(o.estado)}">${esc(o.estado)}</span></td><td>${btn("Abrir", "open:" + o.id, "")}</td></tr>`,
        )
        .join(
          "",
        )}</tbody></table></div>${page && a.length > limit ? btn("Mostrar mais", "more", "") : ""}`
    : '<div class="empty">' +
        icon("receipt", 32) +
        "<p>" +
        (orders.length
          ? "Nenhum resultado para esse filtro."
          : "Os pedidos aparecerão aqui assim que a loja receber uma compra.") +
        "</p></div>";
}
function dashboard() {
  if (selected)
    return (
      '<div class="stack">' +
      btn("← Voltar aos pedidos", "back", "") +
      listing() +
      "</div>"
    );
  return (
    (page ? "" : metrics()) +
    `<article><div class="row"><h2>${page ? "Todos os pedidos" : "Pedidos recentes"}</h2>${page ? "" : btn("Ver todos", "go:4", "")}</div>${page ? `<div class="tools"><input value="${esc(search)}" placeholder="Buscar cliente, pedido, CEP ou rastreio" id="search"><select id="filter"><option value="">Todas as situações</option>${stateList.map((s) => "<option " + (filter === s ? "selected" : "") + ">" + s + "</option>").join("")}</select></div>` : ""}<div id="rows">${results()}</div></article>`
  );
}
function render() {
  if (!user || !adm) {
    $("app").innerHTML =
      `<div class="login"><section><div class="logo"><img src="${images["1002437692.webp"]}" alt="Irmãos Ovos"></div><article><small>IRMÃOS OVOS • ADMINISTRAÇÃO</small><h1>Painel da loja</h1>${user ? "<p>Esta conta não tem acesso administrativo.</p>" + btn("Sair", "logout") : `<p>Entre com o e-mail do lojista e a senha da loja.</p>${input("email", "E-mail", "", "email") + input("pass", "Senha da loja", "", "password") + btn("Entrar no painel", "login") + btn("Entrar com Google","google","alt")+btn("Entrar com GitHub","github","alt")+btn("Esqueci minha senha", "recover", "alt") + btn("Primeiro acesso", "register", "alt")}<details><summary>Como criar a senha</summary>Use o e-mail autorizado, escolha uma senha nova e clique em Primeiro acesso. Confirme o link no e-mail e volte para entrar.</details>`}</article></section></div>`;
    return;
  }
  $("app").innerHTML =
    `<aside><div class="brand"><img src="${images["1002437692.webp"]}">Irmãos Ovos</div>${[0, 4, 1, 2, 3].map((n) => btn(icon(["home", "bag", "truck", "user", "receipt"][n]) + titles[n], "go:" + n, page === n ? "on" : "")).join("")}<div class="grow"></div><small>${esc(user.email)}</small>${btn(icon("logout") + "Sair", "logout", "")}</aside><main><div class="top"><h1>${selected ? "Pedido #" + selected.slice(0, 8) : titles[page]}</h1><div class="row"><span id="sync" class="tag ${online ? "ok" : "bad"}">${online ? "Atualizado às " + last : "Sem conexão • dados anteriores"}</span>${btn(icon("refresh", 18) + "Atualizar", "refresh", "")}</div></div>${page === 0 || page === 4 ? dashboard() : page === 1 ? '<div class="cols">' + inventory() + "</div>" : '<div class="stack">' + (page === 2 ? delivery() : account()) + "</div>"}</main>`;
}

async function social(provider){
 if(!['google','github'].includes(provider))return
 const response=await fetch(url+'/auth/v1/settings',{headers:{apikey:key}})
 if(!response.ok)fail('Não foi possível consultar o login. Confira a conexão.')
 const config=await response.json()
 if(!config.external?.[provider])fail((provider==='google'?'Google':'GitHub')+' ainda não foi ativado no Supabase da loja. Entre com e-mail e senha.')
 const {url:target}=await query(db.auth.signInWithOAuth({provider, options:{redirectTo:location.origin+"/",skipBrowserRedirect:true}}))
 if(new URL(target).origin!==url)fail('Endereço de login inesperado.')
 location.assign(target)
}

async function startLogin(){
 const params=new URLSearchParams(location.search)
 const code=params.get('code')
 if(code||params.has('error')){
 history.replaceState(null,'',location.pathname)
 if(code){
 const {error}=await db.auth.exchangeCodeForSession(code)
 if(error)toast('Não foi possível concluir a autenticação. Tente novamente na mesma aba.')
 }else toast('A conexão com o provedor não foi concluída.')
 }
 await refresh()
}
if(resetting)recoverScreen();else run(startLogin);

setInterval(async () => {
  if (!adm || busy || document.hidden || ![0, 4].includes(page)) return;
  try {
    let old = JSON.stringify([orders, msgs, products]);
    await poll();
    if (!page) products = await query(table("prod").select().order("nome"));
    if (
      old !== JSON.stringify([orders, msgs, products]) &&
      !document.querySelector("input:focus") &&
      !$("text")?.value &&
      !$("r" + selected)?.value
    )
      render();
    if ($("sync")) {
      $("sync").className = "tag ok";
      $("sync").textContent = "Atualizado às " + last;
    }
  } catch {
    online = false;
    if ($("sync")) {
      $("sync").className = "tag bad";
      $("sync").textContent = "Falha ao atualizar";
    }
  }
}, 12000);

document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  const [action, id] = b.dataset.action.split(":");
  run(async () => {
    if(action==="google"||action==="github")return social(action);if (action === "recover")return recoverScreen();
    if (action === "login" || action === "register")
      return sign(action === "register");
    if (action === "logout") return logout();
    if (!adm) return;
    switch (action) {
      case "go":
        return go(Number(id));
      case "refresh":
        return refresh();
      case "open":
        selected = id;
        break;
      case "more":
        limit += 25;
        break;
      case "back":
        active = selected = "";
        break;
      case "closeChat":
        active = "";
        break;
      case "chat":
        active = id;
        await poll(true);
        break;
      case "send":
        if (!v("text")) return toast("Digite sua mensagem.");
        return send();
      case "ship":
        if (!v("r" + id)) return toast("Informe o rastreio.");
        return dispatch(id, true);
      case "deliver":
        if (confirm("Confirmar a entrega deste pedido?"))
          return dispatch(id, false);
        return;
      case "product":
        return product(Number(id));
      case "remove":
        if (!confirm("Remover esta faixa de entrega?")) return;
        await query(table("frete").delete().eq("id", id));
        return go(2);
      case "fee":
        return fee();
      case "publish":
        await query(table("aviso").insert({ texto: v("notice") }));
        await go(3);
        toast("Publicado");
        return;
      case "credentials":
        return credentials();
    }
    render();
  });
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    search = e.target.value;
    limit = 25;
    $("rows").innerHTML = results();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "filter") {
    filter = e.target.value;
    limit = 25;
    $("rows").innerHTML = results();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && ["email", "pass"].includes(e.target.id))
    run(() => sign(false));
});
db.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT") {
    user = null;
    adm = false;
    orders = [];
    msgs = [];
    active = selected = "";
    render();
  }
});
