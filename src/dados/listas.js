import { configDe } from './configuracoes.js'
import { nomeDoUsuario, notificar } from './notificacoes.js'
import { esquecer, registrar } from './perfil.js'
import { saoAmigos } from './permissoes.js'

export const VISIBILIDADES = { publica: 'Pública', amigos: 'Somente amigos', privada: 'Privada' }

export function podeVerLista(dados, lista, usuarioId) {
  if (lista.donoId === usuarioId || lista.compartilhadaCom.includes(usuarioId)) return true
  if (lista.visibilidade === 'publica') return true
  return lista.visibilidade === 'amigos' && saoAmigos(dados.amizades, lista.donoId, usuarioId)
}

export const listasVisiveis = (dados) => dados.listas.filter((lista) => podeVerLista(dados, lista, dados.usuarioAtual))

const quantos = (mapa, listaId) => Object.values(mapa).filter((ids) => ids.includes(listaId)).length

export const favoritosDe = (dados, listaId) => quantos(dados.listasFavoritas, listaId)

export const popularidadeDe = (dados, listaId) => favoritosDe(dados, listaId) * 2 + quantos(dados.listasSalvas, listaId)

export function progressoDe(lista, completos) {
  const feitas = lista.itens.filter((item) => completos.includes(item.obraId)).length
  return { feitas, total: lista.itens.length }
}

export function listasPopulares(dados) {
  return listasVisiveis(dados)
    .filter((lista) => lista.visibilidade === 'publica' && lista.itens.length > 0 && popularidadeDe(dados, lista.id) > 0)
    .sort((a, b) => popularidadeDe(dados, b.id) - popularidadeDe(dados, a.id))
    .slice(0, 6)
}

export function listasRecomendadas(dados, obras, completos) {
  const generos = new Set(obras.filter((o) => completos.includes(o.id)).map((o) => o.genero))
  const porId = new Map(obras.map((o) => [o.id, o]))
  const pontos = (lista) => {
    const pendentes = lista.itens.filter((i) => !completos.includes(i.obraId) && generos.has(porId.get(i.obraId)?.genero)).length
    const deAmigo = saoAmigos(dados.amizades, lista.donoId, dados.usuarioAtual) ? 2 : 0
    return pendentes > 0 || deAmigo ? pendentes * 3 + deAmigo : 0
  }
  return listasVisiveis(dados)
    .filter((lista) => lista.donoId !== dados.usuarioAtual && lista.itens.length > 0 && pontos(lista) > 0)
    .sort((a, b) => pontos(b) - pontos(a) || popularidadeDe(dados, b.id) - popularidadeDe(dados, a.id))
    .slice(0, 6)
}

const novoId = () => `l-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

export const novoIdDeLista = novoId

function minha(dados, id, alterar) {
  const lista = dados.listas.find((item) => item.id === id)
  if (!lista || lista.donoId !== dados.usuarioAtual) return dados
  const nova = alterar(lista)
  if (nova === lista) return dados
  const atualizada = { ...nova, atualizadaEm: new Date().toISOString() }
  return { ...dados, listas: dados.listas.map((item) => (item.id === id ? atualizada : item)) }
}

export const criarLista = (id, valores, itens = []) => (dados) => {
  const agora = new Date().toISOString()
  const lista = { capa: '', ...valores, id, donoId: dados.usuarioAtual, itens, compartilhadaCom: [], criadaEm: agora, atualizadaEm: agora }
  return registrar({ ...dados, listas: [lista, ...dados.listas] }, 'listou', { listaId: id })
}

export const editarLista = (id, valores) => (dados) => minha(dados, id, (lista) => ({ ...lista, ...valores }))

const semId = (mapa, id) => Object.fromEntries(Object.entries(mapa).map(([u, ids]) => [u, ids.filter((x) => x !== id)]))

export const excluirLista = (id) => (dados) => {
  if (dados.listas.find((item) => item.id === id)?.donoId !== dados.usuarioAtual) return dados
  const semLista = {
    ...dados,
    listas: dados.listas.filter((item) => item.id !== id),
    listasSalvas: semId(dados.listasSalvas, id),
    listasFavoritas: semId(dados.listasFavoritas, id),
    notificacoes: dados.notificacoes.filter((n) => n.rota !== `/listas/${id}`),
  }
  return esquecer(semLista, 'listou', { listaId: id })
}

export const adicionarItem = (id, obraId) => (dados) =>
  minha(dados, id, (lista) =>
    lista.itens.some((item) => item.obraId === obraId) ? lista : { ...lista, itens: [...lista.itens, { obraId, nota: '' }] },
  )

export const removerItem = (id, obraId) => (dados) =>
  minha(dados, id, (lista) => ({ ...lista, itens: lista.itens.filter((item) => item.obraId !== obraId) }))

export const moverItem = (id, obraId, posicao) => (dados) =>
  minha(dados, id, (lista) => {
    const origem = lista.itens.findIndex((item) => item.obraId === obraId)
    const destino = Math.max(0, Math.min(lista.itens.length - 1, posicao))
    if (origem < 0 || origem === destino) return lista
    const itens = [...lista.itens]
    const [movido] = itens.splice(origem, 1)
    itens.splice(destino, 0, movido)
    return { ...lista, itens }
  })

export const anotarItem = (id, obraId, nota) => (dados) =>
  minha(dados, id, (lista) => ({ ...lista, itens: lista.itens.map((item) => (item.obraId === obraId ? { ...item, nota } : item)) }))

function alternarEm(campo, listaId) {
  return (dados) => {
    const lista = dados.listas.find((item) => item.id === listaId)
    const eu = dados.usuarioAtual
    if (!lista || lista.donoId === eu || !podeVerLista(dados, lista, eu)) return dados
    const atuais = dados[campo][eu] || []
    const novos = atuais.includes(listaId) ? atuais.filter((x) => x !== listaId) : [...atuais, listaId]
    return { ...dados, [campo]: { ...dados[campo], [eu]: novos } }
  }
}

export const alternarSalva = (listaId) => alternarEm('listasSalvas', listaId)

export const alternarFavoritaLista = (listaId) => alternarEm('listasFavoritas', listaId)

export const compartilharCom = (id, usuarioId) => (dados) => {
  const novo = minha(dados, id, (lista) =>
    lista.compartilhadaCom.includes(usuarioId) || usuarioId === lista.donoId
      ? lista
      : { ...lista, compartilhadaCom: [...lista.compartilhadaCom, usuarioId] },
  )
  if (novo === dados || !configDe(dados, usuarioId).notificacoes.listas) return novo
  const lista = novo.listas.find((item) => item.id === id)
  const texto = `${nomeDoUsuario(dados, dados.usuarioAtual)} compartilhou a lista "${lista.titulo}" com você.`
  return notificar(novo, usuarioId, 'lista', texto, `/listas/${id}`)
}

export const deixarDeCompartilhar = (id, usuarioId) => (dados) =>
  minha(dados, id, (lista) => ({ ...lista, compartilhadaCom: lista.compartilhadaCom.filter((x) => x !== usuarioId) }))

const exemplos = [
  ['l-nolan', 'u2', 'Duas viagens de Christopher Nolan', 'Primeiro os sonhos, depois o espaço.', 'publica', [[27, 'Comece por aqui: preste atenção nas regras dos sonhos.'], [25, 'Depois, a viagem pelo espaço.']]],
  ['l-distopias', 'u5', 'Distopias para ler, ver e jogar', 'Uma sequência sobre vigilância, tecnologia e controle.', 'publica', [[36, 'O ponto de partida.'], [14, ''], [28, ''], [60, 'Para fechar, jogando.']]],
  ['l-fantasia', 'u14', 'Fantasia: dos livros às telas', 'Mundos fantásticos em livros e séries.', 'publica', [[37, ''], [40, ''], [16, 'Baseada nos livros de George R. R. Martin.'], [5, '']]],
  ['l-bruxo', 'u3', 'O caminho do bruxo', 'A série e depois o jogo com Geralt de Rívia.', 'publica', [[5, ''], [45, 'O jogo continua a história dos livros.']]],
  ['l-terror', 'u8', 'Terror clássico por ordem de lançamento', 'Do romance gótico aos jogos de sobrevivência.', 'publica', [[44, '1818'], [43, '1897'], [33, '1960'], [58, '2001'], [57, '2005']]],
  ['l-tlou', 'u4', 'The Last of Us: o jogo antes da série', 'Para comparar a adaptação com o original.', 'publica', [[46, 'Jogue primeiro.'], [15, 'Depois assista.']]],
  ['l-ferias', 'u6', 'Maratona de férias', 'Séries leves para ver sem pressa.', 'publica', [[20, ''], [21, ''], [7, '']]],
  ['l-crime', 'u9', 'Grandes filmes de crime em ordem de lançamento', 'Três décadas de histórias do crime.', 'publica', [[29, '1972'], [30, '1994'], [34, '2002']]],
  ['l-para-alex', 'u2', 'Separei para você', 'Duas séries para a próxima maratona.', 'privada', [[6, 'Anote os nomes das famílias.'], [4, '']]],
]

export function semearListas(dados, obrasBase, agora) {
  const existentes = new Set(dados.usuarios.map((u) => u.id))
  const obras = new Set(obrasBase.map((o) => o.id))
  exemplos
    .filter(([, dono]) => existentes.has(dono))
    .forEach(([id, donoId, titulo, descricao, visibilidade, itens], indice) => {
      const data = new Date(agora - (indice + 2) * 3 * 86400000).toISOString()
      dados.listas.push({
        id, donoId, titulo, descricao, visibilidade, capa: '',
        itens: itens.filter(([obraId]) => obras.has(obraId)).map(([obraId, nota]) => ({ obraId, nota })),
        compartilhadaCom: id === 'l-para-alex' ? ['u1'] : [],
        criadaEm: data, atualizadaEm: data,
      })
      if (visibilidade !== 'publica') return
      dados.usuarios.slice(10, 90).forEach((usuario, n) => {
        if (usuario.id === donoId) return
        if ((n * (indice + 3)) % 17 < 3 + (indice % 3)) (dados.listasFavoritas[usuario.id] ||= []).push(id)
        if ((n + indice) % 11 === 0) (dados.listasSalvas[usuario.id] ||= []).push(id)
      })
    })
}
