const LIMITE = 100
const TIPOS_DE_ADICAO = ['concluiu', 'favoritou', 'cadastrou']

const novoId = () => `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

const mesmoAlvo = (a, b) => a.tipo === b.tipo && a.obraId === b.obraId && a.comunidadeId === b.comunidadeId && a.alvoId === b.alvoId && a.listaId === b.listaId

export function registrar(dados, tipo, alvo = {}) {
  const nova = { id: novoId(), usuarioId: dados.usuarioAtual, tipo, ...alvo, data: new Date().toISOString() }
  const outras = dados.atividades.filter((item) => item.usuarioId !== nova.usuarioId || !mesmoAlvo(item, nova))
  const minhas = outras.filter((item) => item.usuarioId === nova.usuarioId)
  const excedentes = new Set(minhas.slice(LIMITE - 1).map((item) => item.id))
  return { ...dados, atividades: [nova, ...outras.filter((item) => !excedentes.has(item.id))] }
}

export function esquecer(dados, tipo, alvo) {
  const procurada = { tipo, ...alvo }
  return {
    ...dados,
    atividades: dados.atividades.filter((item) => item.usuarioId !== dados.usuarioAtual || !mesmoAlvo(item, procurada)),
  }
}

export function adicionadasRecentemente(dados, usuarioId, obras, limite = 12) {
  const porId = new Map(obras.map((obra) => [obra.id, obra]))
  const registradas = dados.atividades
    .filter((item) => item.usuarioId === usuarioId && TIPOS_DE_ADICAO.includes(item.tipo))
    .map((item) => item.obraId)
  const anteriores = [
    ...obras.filter((obra) => obra.criadorId === usuarioId).map((obra) => obra.id),
    ...(dados.favoritos[usuarioId] || []).toReversed(),
    ...(dados.completos[usuarioId] || []).toReversed(),
  ]
  return [...new Set([...registradas, ...anteriores])]
    .map((id) => porId.get(id))
    .filter(Boolean)
    .slice(0, limite)
}

export function historico(dados, usuarioId) {
  const topicos = dados.topicos.filter((t) => t.autorId === usuarioId).map((t) => ({
    id: t.id,
    tipo: 'topico',
    comunidadeId: t.comunidadeId,
    titulo: t.titulo,
    data: t.data,
  }))
  const comentarios = dados.topicos.flatMap((t) =>
    t.comentarios
      .filter((c) => c.autorId === usuarioId)
      .map((c) => ({ id: c.id, tipo: 'comentario', comunidadeId: t.comunidadeId, titulo: t.titulo, data: c.data })),
  )
  const registradas = dados.atividades.filter((item) => item.usuarioId === usuarioId)
  return [...registradas, ...topicos, ...comentarios].sort((a, b) => b.data.localeCompare(a.data))
}

export function apelidoDe(nome) {
  return (
    nome
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.|\.$/g, '')
      .slice(0, 18) || 'usuario'
  )
}

export function completarPerfis(dados, agora) {
  const usados = new Set(dados.usuarios.map((usuario) => usuario.apelido).filter(Boolean))
  const primeiras = new Map()
  dados.topicos.forEach((topico) =>
    [topico, ...topico.comentarios].forEach((item) => {
      const atual = primeiras.get(item.autorId)
      if (!atual || item.data < atual) primeiras.set(item.autorId, item.data)
    }),
  )

  dados.usuarios = dados.usuarios.map((usuario, indice) => {
    if (usuario.apelido && usuario.entrouEm) return usuario
    let apelido = usuario.apelido || apelidoDe(usuario.nome)
    if (!usuario.apelido) {
      for (let n = 2; usados.has(apelido); n++) apelido = `${apelidoDe(usuario.nome)}${n}`
      usados.add(apelido)
    }
    const referencia = Date.parse(primeiras.get(usuario.id)) || agora
    const entrouEm = usuario.entrouEm || new Date(referencia - (30 + ((indice * 37) % 640)) * 86400000).toISOString()
    return { ...usuario, apelido, entrouEm }
  })

  if (!dados.semeado.favoritos) {
    dados.usuarios.slice(1, 81).forEach((usuario, indice) => {
      const feitas = dados.completos[usuario.id] || []
      dados.favoritos[usuario.id] ||= feitas.filter((_, n) => (n + indice) % 3 === 0).slice(0, 6)
    })
    dados.semeado.favoritos = true
  }
}
