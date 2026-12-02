const obras = [
  { id: 1, titulo: "Stranger Things", autor: "Irmãos Duffer", ano: 2016, genero: "Ficção Científica", descricao: "Um grupo de amigos enfrenta forças sobrenaturais em uma pequena cidade.", icone: "🛸", cor1: "#1b2a4a", cor2: "#7b1e1e" },
  { id: 2, titulo: "Round 6", autor: "Hwang Dong-hyuk", ano: 2021, genero: "Suspense", descricao: "Pessoas endividadas competem em jogos infantis mortais por um prêmio milionário.", icone: "🦑", cor1: "#2b0f1f", cor2: "#c2185b" },
  { id: 3, titulo: "La Casa de Papel", autor: "Álex Pina", ano: 2017, genero: "Suspense", descricao: "Um grupo de assaltantes invade a Casa da Moeda da Espanha com um plano genial.", icone: "🎭", cor1: "#3a0d0d", cor2: "#b71c1c" },
  { id: 4, titulo: "Breaking Bad", autor: "Vince Gilligan", ano: 2008, genero: "Drama", descricao: "Um professor de química se torna fabricante de metanfetamina.", icone: "🧪", cor1: "#1b2d1b", cor2: "#33691e" },
  { id: 5, titulo: "The Witcher", autor: "Lauren Hissrich", ano: 2019, genero: "Fantasia", descricao: "Um caçador de monstros trilha seu destino em um mundo brutal.", icone: "⚔️", cor1: "#1a1a2e", cor2: "#374a5e" },
  { id: 6, titulo: "Dark", autor: "Baran bo Odar", ano: 2017, genero: "Ficção Científica", descricao: "O desaparecimento de crianças revela segredos através de linhas do tempo.", icone: "🌀", cor1: "#0d2626", cor2: "#0f4c4c" },
  { id: 7, titulo: "Wandinha", autor: "Miles Millar", ano: 2022, genero: "Comédia de Terror", descricao: "Wandinha Addams investiga mistérios em uma escola para marginalizados.", icone: "🖤", cor1: "#1f0a2e", cor2: "#4a148c" },
  { id: 8, titulo: "Bridgerton", autor: "Chris Van Dusen", ano: 2020, genero: "Romance", descricao: "Famílias da alta sociedade londrina disputam status e amor.", icone: "💌", cor1: "#3a2410", cor2: "#ad7a2c" },
  { id: 9, titulo: "O Problema dos Três Corpos", autor: "D. Benioff", ano: 2024, genero: "Ficção Científica", descricao: "Cientistas enfrentam uma ameaça que coloca a humanidade à prova.", icone: "🔭", cor1: "#0a1a2e", cor2: "#1565c0" },
  { id: 10, titulo: "Elite", autor: "Carlos Montero", ano: 2018, genero: "Drama", descricao: "Alunos bolsistas e ricos dividem os mesmos corredores e segredos.", icone: "🏫", cor1: "#2a1a1a", cor2: "#5d1a1a" },
  { id: 11, titulo: "You", autor: "Greg Berlanti", ano: 2018, genero: "Suspense", descricao: "Um homem obcecado cruza todos os limites para se aproximar de quem deseja.", icone: "📖", cor1: "#1a1a1a", cor2: "#2e7d32" },
  { id: 12, titulo: "Cobra Kai", autor: "Jon Hurwitz", ano: 2018, genero: "Ação", descricao: "A rivalidade entre dois dojôs de caratê atravessa gerações.", icone: "🥋", cor1: "#2a1a0a", cor2: "#d84315" },
  { id: 13, titulo: "The Crown", autor: "Peter Morgan", ano: 2016, genero: "Drama", descricao: "A vida da realeza britânica ao longo de décadas de história.", icone: "👑", cor1: "#1a1a2e", cor2: "#9e7b2f" },
  { id: 14, titulo: "Black Mirror", autor: "Charlie Brooker", ano: 2011, genero: "Ficção Científica", descricao: "Histórias independentes sobre os efeitos sombrios da tecnologia.", icone: "📱", cor1: "#111111", cor2: "#263238" }
];

let obraSelecionadaId = null;
let comunidadeSelecionadaId = null;

function criarCard(obra, mostrarCheck) {
  const card = document.createElement("div");
  card.className = "card";
  card.style.background = "linear-gradient(160deg, " + obra.cor1 + ", " + obra.cor2 + ")";
  card.onclick = () => abrirModal(obra.id);

  const icone = document.createElement("div");
  icone.className = "card-icone";
  icone.textContent = obra.icone;
  card.appendChild(icone);

  const rodape = document.createElement("div");
  rodape.className = "card-rodape";
  rodape.textContent = obra.titulo;
  card.appendChild(rodape);

  if (mostrarCheck) {
    const check = document.createElement("div");
    check.className = "check";
    check.textContent = "✓";
    card.appendChild(check);
  }

  return card;
}

function renderizarFileiras(lista) {
  const fileiraCatalogo = document.getElementById("fileira-catalogo");
  const fileiraFeitos = document.getElementById("fileira-feitos");
  const fileiraRecomendados = document.getElementById("fileira-recomendados");

  fileiraCatalogo.innerHTML = "";
  fileiraFeitos.innerHTML = "";
  fileiraRecomendados.innerHTML = "";

  lista.forEach((obra, indice) => {
    fileiraCatalogo.appendChild(criarCard(obra, false));

    if (indice % 2 === 0) {
      fileiraFeitos.appendChild(criarCard(obra, true));
    } else {
      fileiraRecomendados.appendChild(criarCard(obra, false));
    }
  });
}

function ordenarPor(campo) {
  let copia = [...obras];

  if (campo === "autor") {
    copia.sort((a, b) => a.autor.localeCompare(b.autor));
  } else if (campo === "ano") {
    copia.sort((a, b) => a.ano - b.ano);
  } else if (campo === "genero") {
    copia.sort((a, b) => a.genero.localeCompare(b.genero));
  }

  renderizarFileiras(copia);
}

function abrirModal(idObra) {
  obraSelecionadaId = idObra;
  const obra = obras.find(o => o.id === idObra);

  document.getElementById("modal-titulo").textContent = obra.titulo;
  document.getElementById("modal-info").textContent = obra.autor + " - " + obra.ano + " - " + obra.genero;
  document.getElementById("modal-descricao").textContent = obra.descricao;

  document.getElementById("modal-obra").classList.remove("escondido");
}

function fecharModal() {
  document.getElementById("modal-obra").classList.add("escondido");
}

function abrirComunidadeDaObra() {
  fecharModal();
  document.getElementById("tela-catalogo").classList.add("escondido");
  document.getElementById("tela-comunidades").classList.remove("escondido");
  abrirComunidade(obraSelecionadaId);
}

function voltarParaCatalogo() {
  document.getElementById("tela-comunidades").classList.add("escondido");
  document.getElementById("tela-catalogo").classList.remove("escondido");
}

function renderizarListaComunidades() {
  const fileira = document.getElementById("fileira-comunidades");
  fileira.innerHTML = "";

  obras.forEach(obra => {
    const card = document.createElement("div");
    card.className = "card";
    card.onclick = () => abrirComunidade(obra.id);

    const texto = document.createElement("span");
    texto.textContent = obra.titulo + " - Comunidade";
    card.appendChild(texto);

    fileira.appendChild(card);
  });
}

function pegarTopicos(idComunidade) {
  const dados = localStorage.getItem("topicos_" + idComunidade);
  return dados ? JSON.parse(dados) : [];
}

function salvarTopicos(idComunidade, topicos) {
  localStorage.setItem("topicos_" + idComunidade, JSON.stringify(topicos));
}

function abrirComunidade(idObra) {
  comunidadeSelecionadaId = idObra;
  const obra = obras.find(o => o.id === idObra);

  document.getElementById("lista-comunidades").classList.add("escondido");
  document.getElementById("pagina-comunidade").classList.remove("escondido");
  document.getElementById("nome-comunidade").textContent = "Comunidade de " + obra.titulo;

  renderizarTopicos();
}

function voltarParaListaComunidades() {
  document.getElementById("pagina-comunidade").classList.add("escondido");
  document.getElementById("lista-comunidades").classList.remove("escondido");
}

function criarTopico() {
  const input = document.getElementById("input-topico");
  const titulo = input.value.trim();

  if (titulo === "") {
    return;
  }

  const topicos = pegarTopicos(comunidadeSelecionadaId);
  topicos.push({ id: Date.now(), titulo: titulo, comentarios: [] });
  salvarTopicos(comunidadeSelecionadaId, topicos);

  input.value = "";
  renderizarTopicos();
}

function renderizarTopicos() {
  const container = document.getElementById("lista-topicos");
  container.innerHTML = "";

  const topicos = pegarTopicos(comunidadeSelecionadaId);

  topicos.forEach(topico => {
    const divTopico = document.createElement("div");
    divTopico.className = "topico";

    const titulo = document.createElement("h3");
    titulo.textContent = topico.titulo;
    divTopico.appendChild(titulo);

    const divComentarios = document.createElement("div");
    topico.comentarios.forEach(comentario => {
      const p = document.createElement("p");
      p.className = "comentario";
      p.textContent = comentario;
      divComentarios.appendChild(p);
    });
    divTopico.appendChild(divComentarios);

    const divCriarComentario = document.createElement("div");
    divCriarComentario.className = "criar-comentario";

    const inputComentario = document.createElement("input");
    inputComentario.placeholder = "Escreva um comentário";

    const botaoComentario = document.createElement("button");
    botaoComentario.textContent = "Comentar";
    botaoComentario.onclick = () => {
      const texto = inputComentario.value.trim();
      if (texto === "") {
        return;
      }
      const topicosAtualizados = pegarTopicos(comunidadeSelecionadaId);
      const topicoAtual = topicosAtualizados.find(t => t.id === topico.id);
      topicoAtual.comentarios.push(texto);
      salvarTopicos(comunidadeSelecionadaId, topicosAtualizados);
      renderizarTopicos();
    };

    divCriarComentario.appendChild(inputComentario);
    divCriarComentario.appendChild(botaoComentario);
    divTopico.appendChild(divCriarComentario);

    container.appendChild(divTopico);
  });
}

renderizarFileiras(obras);
renderizarListaComunidades();
