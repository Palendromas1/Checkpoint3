import { semearListas } from './listas.js'
import { obras } from './obras.js'
import { completarPerfis } from './perfil.js'

export const USUARIO_INICIAL = 'u1'

const nomes = [
  'Alex', 'Bruna', 'Caio', 'Daniela', 'Eduardo', 'Fernanda', 'Gabriel', 'Helena', 'Igor', 'Juliana',
  'Kaique', 'Larissa', 'Mateus', 'Natália', 'Otávio', 'Priscila', 'Rafael', 'Sabrina', 'Thiago', 'Vitória',
]
const sobrenomes = [
  'Martins', 'Silva', 'Souza', 'Oliveira', 'Pereira', 'Costa', 'Almeida', 'Ribeiro', 'Carvalho', 'Gomes',
]
const bios = [
  'Maratono séries nos fins de semana.',
  'Gosto de teorias e finais em aberto.',
  'Leio o livro antes de ver a adaptação.',
  'Fã de suspense e ficção científica.',
  'Sempre procurando a próxima recomendação.',
]
const assuntos = [
  ['O que acharam do último episódio?', 'Terminei ontem e ainda estou pensando no final. Quais cenas marcaram vocês?'],
  ['Teorias para a próxima temporada', 'Juntei algumas pistas e quero saber se alguém percebeu a mesma coisa.'],
  ['Personagem favorito', 'Contem quem é o seu personagem favorito e o motivo.'],
  ['Recomendações parecidas', 'Quero algo no mesmo estilo para assistir em seguida. Alguma indicação?'],
  ['A trilha sonora é incrível', 'Qual música ficou na cabeça de vocês depois de assistir?'],
  ['Detalhes que passaram despercebidos', 'Revi os primeiros episódios e achei referências muito boas.'],
  ['Vale a pena rever?', 'Estou pensando em começar tudo de novo. Vocês fariam o mesmo?'],
]
const respostas = [
  'Concordo totalmente!',
  'Não tinha pensado por esse lado.',
  'Para mim foi a melhor parte.',
  'Discordo um pouco, mas entendo o argumento.',
  'Preciso rever para confirmar.',
  'Ótimo tópico, vou acompanhar.',
]
const extras = [
  ['c-maratonistas', 'Clube dos Maratonistas', 'Para quem não consegue ver um episódio só.', 'u1'],
  ['c-finais', 'Finais Polêmicos', 'Debates sobre finais que dividiram opiniões.', 'u3'],
  ['c-livros', 'Do Livro para a Tela', 'Comparando obras originais e adaptações.', 'u14'],
]


function sorteador(semente) {
  let estado = ((semente * 2654435761) % 2147483646) + 1
  const numero = () => {
    estado = (estado * 48271) % 2147483647
    return estado / 2147483647
  }
  for (let i = 0; i < 6; i++) numero()
  const inteiro = (min, max) => min + Math.floor(numero() * (max - min + 1))
  const escolher = (lista) => lista[inteiro(0, lista.length - 1)]
  const amostra = (lista, quantidade) => {
    const copia = [...lista]
    return Array.from({ length: Math.min(quantidade, copia.length) }, () => copia.splice(inteiro(0, copia.length - 1), 1)[0])
  }
  return { numero, inteiro, escolher, amostra }
}

const papeisIniciais = {
  1: { admin: 'u1', moderadores: ['u2', 'u3'] },
  2: { moderadores: ['u1', 'u4'] },
  3: { membro: true },
  4: { membro: true },
  5: { banido: true },
}

export function criarSemente() {
  const { amostra } = sorteador(20261)

  const usuarios = Array.from({ length: 200 }, (_, i) => ({
    id: `u${i + 1}`,
    nome: `${nomes[i % 20]} ${sobrenomes[(i + Math.floor(i / 20)) % 10]}`,
    bio: bios[i % bios.length],
  }))
  const ids = usuarios.map((usuario) => usuario.id)

  const pares = new Set()
  const amigar = (a, b) => a !== b && pares.add([a, b].sort().join('|'))
  ids.slice(1, 11).forEach((id) => amigar(USUARIO_INICIAL, id))
  ids.slice(1).forEach((id) => amostra(ids.slice(1), 3).forEach((outro) => amigar(id, outro)))

  return {
    versao: 2,
    usuarioAtual: USUARIO_INICIAL,
    usuarios,
    amizades: [...pares].map((par) => par.split('|')),
    obras: [],
    comunidades: [],
    topicos: [],
    completos: {},
  }
}

function semearComunidade(dados, [id, nome, descricao, adminPadrao, obraId], agora) {
  const { inteiro, escolher, amostra } = sorteador(5000 + (Number(obraId) || 100 + dados.comunidades.length))
  const diasAtras = (dias) => new Date(agora - dias * 86400000 - inteiro(0, 82800000)).toISOString()
  const existentes = new Set(dados.usuarios.map((usuario) => usuario.id))
  const ids = [...existentes]
  const fixo = papeisIniciais[id] || {}
  const adminId = fixo.admin || adminPadrao
  const outros = ids.filter((usuario) => usuario !== adminId && usuario !== USUARIO_INICIAL)
  const sorteados = amostra(outros, inteiro(28, 60))
  const moderadores = (fixo.moderadores || sorteados.slice(0, 2)).filter((usuario) => existentes.has(usuario))
  const banidos = sorteados.slice(-2).filter((usuario) => !moderadores.includes(usuario))
  if (fixo.banido) banidos.push(USUARIO_INICIAL)

  const membros = new Set([adminId, ...moderadores, ...sorteados.filter((usuario) => !banidos.includes(usuario))])
  if (fixo.membro) membros.add(USUARIO_INICIAL)
  const lista = [...membros]

  amostra(assuntos, inteiro(3, 5)).forEach(([titulo, texto], indice) => {
    dados.topicos.push({
      id: `t-${id}-${indice}`,
      comunidadeId: id,
      autorId: escolher(lista),
      titulo,
      descricao: texto,
      data: diasAtras(inteiro(3, 90)),
      comentarios: Array.from({ length: inteiro(0, 4) }, (_, n) => ({
        id: `m-${id}-${indice}-${n}`,
        autorId: escolher(lista),
        texto: escolher(respostas),
        data: diasAtras(inteiro(0, 2)),
      })),
    })
  })

  dados.comunidades.push({ id, nome, descricao, obraId, adminId, moderadores, membros: lista, banidos })
}

function semearAvaliacoes(dados, obra) {
  const { numero, inteiro, amostra } = sorteador(9000 + obra.id)
  const alvo = 3 + numero() * 1.6
  const votantes = amostra(dados.usuarios.map((usuario) => usuario.id).filter((id) => id !== USUARIO_INICIAL), inteiro(25, 90))
  dados.avaliacoes[obra.id] = Object.fromEntries(
    votantes.map((id) => [id, Math.min(5, Math.max(1, Math.round(alvo + (numero() - 0.5) * 2.4)))]),
  )
}

function semearNotificacoes(dados, agora) {
  const nome = (id) => dados.usuarios.find((usuario) => usuario.id === id)?.nome
  const topico = dados.topicos.find((item) => item.comunidadeId === '4')
  const hora = (horas) => new Date(agora - horas * 3600000).toISOString()
  const itens = [
    ['amizade', `${nome('u5')} adicionou você como amigo.`, '/amigos', 2, false],
    ['comentario', `${nome('u8')} comentou no tópico "${topico?.titulo || 'Personagem favorito'}" em Fãs de Breaking Bad.`, '/comunidades/4', 5, false],
    ['moderacao', 'Você é moderador de Fãs de Round 6.', '/comunidades/2', 30, false],
    ['moderacao', 'Você foi banido de Fãs de The Witcher.', '/comunidades/5', 50, true],
  ]
  itens.forEach(([tipo, texto, rota, horas, lida], indice) => {
    dados.notificacoes.push({ id: `n-semente-${indice}`, usuarioId: USUARIO_INICIAL, tipo, texto, rota, data: hora(horas), lida })
  })
}

export function completarDados(entrada, agora = Date.now()) {
  const dados = structuredClone(entrada)
  const legado = dados.versao === 1
  dados.semeado ||= {
    obras: legado ? Array.from({ length: 14 }, (_, i) => i + 1) : [],
    extras: legado,
    configuracoes: false,
    notificacoes: false,
  }
  dados.avaliacoes ||= {}
  dados.configuracoes ||= {}
  dados.notificacoes ||= []
  dados.favoritos ||= {}
  dados.atividades ||= []
  dados.listas ||= []
  dados.listasSalvas ||= {}
  dados.listasFavoritas ||= {}
  dados.versao = 2

  obras
    .filter((obra) => !dados.semeado.obras.includes(obra.id))
    .forEach((obra) => {
      semearComunidade(dados, [String(obra.id), `${obra.tipo === 'Jogo' ? 'Jogadores' : 'Fãs'} de ${obra.titulo}`, `Conversas, teorias e opiniões sobre ${obra.titulo}.`, `u${obra.id + 11}`, obra.id], agora)
      dados.semeado.obras.push(obra.id)
    })

  if (!dados.semeado.extras) {
    extras.forEach((extra) => semearComunidade(dados, [...extra, null], agora))
    dados.semeado.extras = true
  }

  obras.filter((obra) => dados.avaliacoes[obra.id] === undefined).forEach((obra) => semearAvaliacoes(dados, obra))

  dados.semeado.completosDe ||= dados.semeado.completos ? Array.from({ length: 44 }, (_, i) => i + 1) : []
  const leitores = dados.usuarios.filter((usuario) => usuario.id !== USUARIO_INICIAL).slice(0, 80).map((usuario) => usuario.id)
  obras
    .filter((obra) => !dados.semeado.completosDe.includes(obra.id))
    .forEach((obra) => {
      const { inteiro, amostra } = sorteador(777 + obra.id)
      amostra(leitores, inteiro(3, 35)).forEach((id) => {
        const atuais = dados.completos[id] || []
        if (!atuais.includes(obra.id)) dados.completos[id] = [...atuais, obra.id]
      })
      dados.semeado.completosDe.push(obra.id)
    })

  if (!dados.semeado.configuracoes) {
    const ajustes = {
      u3: { privacidade: { perfil: 'amigos' } },
      u7: { privacidade: { perfil: 'ninguem' } },
      u9: { privacidade: { aceitarAmizades: false } },
      u12: { privacidade: { comunidades: false, concluidas: false } },
    }
    Object.entries(ajustes).forEach(([id, config]) => {
      dados.configuracoes[id] ||= config
    })
    dados.semeado.configuracoes = true
  }

  if (!dados.semeado.notificacoes) {
    semearNotificacoes(dados, agora)
    dados.semeado.notificacoes = true
  }

  completarPerfis(dados, agora)

  if (!dados.semeado.listas) {
    semearListas(dados, obras, agora)
    dados.semeado.listas = true
  }

  return dados
}
