export const nomesDePapel = {
  admin: 'Administrador',
  moderador: 'Moderador',
  membro: 'Membro',
  visitante: 'Visitante',
  banido: 'Banido',
}

export function papel(comunidade, usuarioId) {
  if (comunidade.banidos.includes(usuarioId)) return 'banido'
  if (comunidade.adminId === usuarioId) return 'admin'
  if (comunidade.moderadores.includes(usuarioId)) return 'moderador'
  if (comunidade.membros.includes(usuarioId)) return 'membro'
  return 'visitante'
}

export const podeParticipar = (comunidade, usuarioId) =>
  ['admin', 'moderador', 'membro'].includes(papel(comunidade, usuarioId))

export const podeModerar = (comunidade, usuarioId) => ['admin', 'moderador'].includes(papel(comunidade, usuarioId))

export function podeBanir(comunidade, atorId, alvoId) {
  if (atorId === alvoId || alvoId === comunidade.adminId || !podeModerar(comunidade, atorId)) return false
  return comunidade.adminId === atorId || !comunidade.moderadores.includes(alvoId)
}

export const podeEditar = (comunidade, item, usuarioId) =>
  item.autorId === usuarioId && podeParticipar(comunidade, usuarioId)

export function podeExcluir(comunidade, item, usuarioId) {
  if (podeEditar(comunidade, item, usuarioId)) return true
  if (!podeModerar(comunidade, usuarioId)) return false
  return comunidade.adminId === usuarioId || item.autorId !== comunidade.adminId
}

export const saoAmigos = (amizades, a, b) => amizades.some((par) => par.includes(a) && par.includes(b) && a !== b)

export const amigosDe = (dados, usuarioId) => {
  const ids = new Set(
    dados.amizades.filter((par) => par.includes(usuarioId)).map((par) => (par[0] === usuarioId ? par[1] : par[0])),
  )
  return dados.usuarios.filter((usuario) => ids.has(usuario.id))
}

export function visibilidade(dados, donoId, observadorId, config) {
  if (donoId === observadorId) return { perfil: true, comunidades: true, concluidas: true }
  const { perfil, comunidades, concluidas } = config.privacidade
  const amigo = saoAmigos(dados.amizades, donoId, observadorId)
  const veperfil = perfil === 'todos' || (perfil === 'amigos' && amigo)
  return { perfil: veperfil, comunidades: veperfil && comunidades, concluidas: veperfil && concluidas }
}
