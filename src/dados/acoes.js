import { configDe, PADRAO_USUARIO } from './configuracoes.js'
import { nomeDoUsuario, notificar } from './notificacoes.js'
import { esquecer, registrar } from './perfil.js'
import { papel, podeBanir, podeEditar, podeExcluir, podeParticipar, saoAmigos } from './permissoes.js'

export const novoId = (prefixo) => `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

export const novoIdDeObra = () => Date.now()

const sem = (lista, valor) => lista.filter((item) => item !== valor)

function naComunidade(dados, id, alterar) {
  return {
    ...dados,
    comunidades: dados.comunidades.map((comunidade) => (comunidade.id === id ? alterar(comunidade) : comunidade)),
  }
}

function noTopico(dados, id, alterar) {
  const topico = dados.topicos.find((item) => item.id === id)
  const comunidade = topico && dados.comunidades.find((item) => item.id === topico.comunidadeId)
  if (!comunidade) return dados
  const novo = alterar(topico, comunidade, dados.usuarioAtual)
  return novo === topico ? dados : { ...dados, topicos: dados.topicos.map((item) => (item.id === id ? novo : item)) }
}

export const trocarUsuario = (id) => (dados) => ({ ...dados, usuarioAtual: id })

export const editarPerfil = (valores) => (dados) => ({
  ...dados,
  usuarios: dados.usuarios.map((usuario) => (usuario.id === dados.usuarioAtual ? { ...usuario, ...valores } : usuario)),
})

export const definirFoto = (foto) => (dados) => {
  const novo = editarPerfil({ foto })(dados)
  return foto ? registrar(novo, 'foto') : esquecer(novo, 'foto', {})
}

export const alternarFavorito = (obraId) => (dados) => {
  const atuais = dados.favoritos[dados.usuarioAtual] || []
  const era = atuais.includes(obraId)
  const novos = era ? sem(atuais, obraId) : [...atuais, obraId]
  const novo = { ...dados, favoritos: { ...dados.favoritos, [dados.usuarioAtual]: novos } }
  return era ? esquecer(novo, 'favoritou', { obraId }) : registrar(novo, 'favoritou', { obraId })
}

export const adicionarAmigo = (id) => (dados) => {
  const aceita = configDe(dados, id).privacidade.aceitarAmizades
  if (id === dados.usuarioAtual || saoAmigos(dados.amizades, id, dados.usuarioAtual) || !aceita) return dados
  const novo = { ...dados, amizades: [...dados.amizades, [dados.usuarioAtual, id]] }
  return notificar(registrar(novo, 'amizade', { alvoId: id }), id, 'amizade', `${nomeDoUsuario(dados, dados.usuarioAtual)} adicionou você como amigo.`, '/amigos')
}

export const removerAmigo = (id) => (dados) => {
  const amizades = dados.amizades.filter((par) => !(par.includes(id) && par.includes(dados.usuarioAtual)))
  return esquecer({ ...dados, amizades }, 'amizade', { alvoId: id })
}

export const alternarCompleto = (obraId) => (dados) => {
  const atuais = dados.completos[dados.usuarioAtual] || []
  const novos = atuais.includes(obraId) ? sem(atuais, obraId) : [...atuais, obraId]
  const novo = { ...dados, completos: { ...dados.completos, [dados.usuarioAtual]: novos } }
  return atuais.includes(obraId) ? esquecer(novo, 'concluiu', { obraId }) : registrar(novo, 'concluiu', { obraId })
}

export const salvarObra = (obra) => (dados) => {
  const existente = dados.obras.find((item) => item.id === obra.id)
  if (existente && existente.criadorId !== dados.usuarioAtual) return dados
  const obras = existente
    ? dados.obras.map((item) => (item.id === obra.id ? { ...obra, criadorId: item.criadorId } : item))
    : [...dados.obras, { ...obra, criadorId: dados.usuarioAtual }]
  const novo = { ...dados, obras }
  return existente ? novo : registrar(novo, 'cadastrou', { obraId: obra.id })
}

export const excluirObra = (id) => (dados) => {
  if (dados.obras.find((obra) => obra.id === id)?.criadorId !== dados.usuarioAtual) return dados
  return {
    ...dados,
    obras: dados.obras.filter((obra) => obra.id !== id),
    comunidades: dados.comunidades.map((item) => (item.obraId === id ? { ...item, obraId: null } : item)),
    completos: Object.fromEntries(Object.entries(dados.completos).map(([usuario, ids]) => [usuario, sem(ids, id)])),
    favoritos: Object.fromEntries(Object.entries(dados.favoritos).map(([usuario, ids]) => [usuario, sem(ids, id)])),
    atividades: dados.atividades.filter((item) => item.obraId !== id),
    listas: dados.listas.map((lista) => ({ ...lista, itens: lista.itens.filter((item) => item.obraId !== id) })),
  }
}

export const criarComunidade = (id, valores) => (dados) => {
  const comunidade = { ...valores, id, adminId: dados.usuarioAtual, moderadores: [], membros: [dados.usuarioAtual], banidos: [] }
  return registrar({ ...dados, comunidades: [comunidade, ...dados.comunidades] }, 'criou', { comunidadeId: id })
}

export const editarComunidade = (id, valores) => (dados) =>
  naComunidade(dados, id, (c) => (c.adminId === dados.usuarioAtual ? { ...c, ...valores } : c))

export const excluirComunidade = (id) => (dados) => {
  if (dados.comunidades.find((c) => c.id === id)?.adminId !== dados.usuarioAtual) return dados
  return {
    ...dados,
    comunidades: dados.comunidades.filter((c) => c.id !== id),
    topicos: dados.topicos.filter((topico) => topico.comunidadeId !== id),
  }
}

export const entrar = (id) => (dados) => {
  const comunidade = dados.comunidades.find((c) => c.id === id)
  if (!comunidade || papel(comunidade, dados.usuarioAtual) !== 'visitante') return dados
  const novo = naComunidade(dados, id, (c) => ({ ...c, membros: [...c.membros, dados.usuarioAtual] }))
  return registrar(novo, 'entrou', { comunidadeId: id })
}

export const sair = (id) => (dados) =>
  naComunidade(dados, id, (c) =>
    c.adminId === dados.usuarioAtual
      ? c
      : { ...c, membros: sem(c.membros, dados.usuarioAtual), moderadores: sem(c.moderadores, dados.usuarioAtual) },
  )

function moderar(id, alvo, permitido, alterar, mensagem) {
  return (dados) => {
    const comunidade = dados.comunidades.find((c) => c.id === id)
    if (!comunidade || !permitido(comunidade, dados)) return dados
    const novo = naComunidade(dados, id, alterar)
    return notificar(novo, alvo, 'moderacao', mensagem(comunidade), `/comunidades/${id}`)
  }
}

export const adicionarModerador = (id, alvo) =>
  moderar(
    id,
    alvo,
    (c, d) =>
      c.adminId === d.usuarioAtual &&
      saoAmigos(d.amizades, alvo, d.usuarioAtual) &&
      !c.banidos.includes(alvo) &&
      !c.moderadores.includes(alvo),
    (c) => ({ ...c, moderadores: [...c.moderadores, alvo], membros: [...sem(c.membros, alvo), alvo] }),
    (c) => `Você agora é moderador de ${c.nome}.`,
  )

export const removerModerador = (id, alvo) =>
  moderar(
    id,
    alvo,
    (c, d) => c.adminId === d.usuarioAtual,
    (c) => ({ ...c, moderadores: sem(c.moderadores, alvo) }),
    (c) => `Você deixou de ser moderador de ${c.nome}.`,
  )

export const banir = (id, alvo) =>
  moderar(
    id,
    alvo,
    (c, d) => podeBanir(c, d.usuarioAtual, alvo),
    (c) => ({ ...c, membros: sem(c.membros, alvo), moderadores: sem(c.moderadores, alvo), banidos: [...sem(c.banidos, alvo), alvo] }),
    (c) => `Você foi banido de ${c.nome}.`,
  )

export const desbanir = (id, alvo) =>
  moderar(
    id,
    alvo,
    (c, d) => ['admin', 'moderador'].includes(papel(c, d.usuarioAtual)),
    (c) => ({ ...c, banidos: sem(c.banidos, alvo) }),
    (c) => `Você foi desbanido de ${c.nome}.`,
  )

export const criarTopico = (comunidadeId, valores) => (dados) => {
  const comunidade = dados.comunidades.find((c) => c.id === comunidadeId)
  if (!comunidade || !podeParticipar(comunidade, dados.usuarioAtual)) return dados
  const topico = {
    ...valores,
    id: novoId('t'),
    comunidadeId,
    autorId: dados.usuarioAtual,
    data: new Date().toISOString(),
    comentarios: [],
  }
  const novo = { ...dados, topicos: [topico, ...dados.topicos] }
  const autor = nomeDoUsuario(dados, dados.usuarioAtual)
  return comunidade.membros.reduce(
    (atual, membro) =>
      notificar(atual, membro, 'topico', `${autor} criou o tópico "${valores.titulo}" em ${comunidade.nome}.`, `/comunidades/${comunidadeId}`),
    novo,
  )
}

export const editarTopico = (id, valores) => (dados) =>
  noTopico(dados, id, (topico, c, eu) => (podeEditar(c, topico, eu) ? { ...topico, ...valores } : topico))

export const excluirTopico = (id) => (dados) => {
  const topico = dados.topicos.find((item) => item.id === id)
  const comunidade = topico && dados.comunidades.find((c) => c.id === topico.comunidadeId)
  if (!comunidade || !podeExcluir(comunidade, topico, dados.usuarioAtual)) return dados
  return { ...dados, topicos: dados.topicos.filter((item) => item.id !== id) }
}

export const comentar = (topicoId, texto) => (dados) => {
  const novo = noTopico(dados, topicoId, (topico, c, eu) => {
    if (!podeParticipar(c, eu)) return topico
    const comentario = { id: novoId('m'), autorId: eu, texto, data: new Date().toISOString() }
    return { ...topico, comentarios: [...topico.comentarios, comentario] }
  })
  const topico = dados.topicos.find((item) => item.id === topicoId)
  if (novo === dados || !topico) return novo
  const autor = nomeDoUsuario(dados, dados.usuarioAtual)
  return notificar(novo, topico.autorId, 'comentario', `${autor} comentou no seu tópico "${topico.titulo}".`, `/comunidades/${topico.comunidadeId}`)
}

export const avaliar = (obraId, nota) => (dados) => {
  const atuais = { ...(dados.avaliacoes[obraId] || {}) }
  if (nota >= 1 && nota <= 5) atuais[dados.usuarioAtual] = nota
  else delete atuais[dados.usuarioAtual]
  const novo = { ...dados, avaliacoes: { ...dados.avaliacoes, [obraId]: atuais } }
  const semAnterior = {
    ...novo,
    atividades: novo.atividades.filter((a) => !(a.usuarioId === dados.usuarioAtual && a.tipo === 'avaliou' && a.obraId === obraId)),
  }
  return atuais[dados.usuarioAtual] ? registrar(semAnterior, 'avaliou', { obraId, nota }) : semAnterior
}

function naConfig(dados, parte, chave, valor) {
  const atual = configDe(dados, dados.usuarioAtual)
  const nova = { ...atual, [parte]: { ...atual[parte], [chave]: valor } }
  return { ...dados, configuracoes: { ...dados.configuracoes, [dados.usuarioAtual]: nova } }
}

export const definirPrivacidade = (chave, valor) => (dados) => naConfig(dados, 'privacidade', chave, valor)

export const definirNotificacao = (chave, valor) => (dados) => naConfig(dados, 'notificacoes', chave, valor)

export const restaurarConfiguracoes = () => (dados) => ({
  ...dados,
  configuracoes: { ...dados.configuracoes, [dados.usuarioAtual]: structuredClone(PADRAO_USUARIO) },
})

const deMim = (dados, item) => item.usuarioId === dados.usuarioAtual

export const marcarLida = (id) => (dados) => ({
  ...dados,
  notificacoes: dados.notificacoes.map((item) => (item.id === id && deMim(dados, item) ? { ...item, lida: true } : item)),
})

export const marcarTodasLidas = () => (dados) => ({
  ...dados,
  notificacoes: dados.notificacoes.map((item) => (deMim(dados, item) ? { ...item, lida: true } : item)),
})

export const limparNotificacoes = () => (dados) => ({
  ...dados,
  notificacoes: dados.notificacoes.filter((item) => !deMim(dados, item)),
})

export const editarComentario = (topicoId, id, texto) => (dados) =>
  noTopico(dados, topicoId, (topico, c, eu) => ({
    ...topico,
    comentarios: topico.comentarios.map((m) => (m.id === id && podeEditar(c, m, eu) ? { ...m, texto } : m)),
  }))

export const excluirComentario = (topicoId, id) => (dados) =>
  noTopico(dados, topicoId, (topico, c, eu) => ({
    ...topico,
    comentarios: topico.comentarios.filter((m) => m.id !== id || !podeExcluir(c, m, eu)),
  }))
