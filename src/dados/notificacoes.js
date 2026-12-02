import { configDe } from './configuracoes.js'

const LIMITE = 100

export function notificar(dados, usuarioId, tipo, texto, rota) {
  const chaves = { comentario: 'comentarios', moderacao: 'moderacao', amizade: 'amizades', topico: 'novosTopicos', lista: 'listas' }
  const prefs = configDe(dados, usuarioId).notificacoes
  if (!prefs.ativas || !prefs[chaves[tipo]] || usuarioId === dados.usuarioAtual) return dados

  const nova = {
    id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    usuarioId,
    tipo,
    texto,
    rota,
    data: new Date().toISOString(),
    lida: false,
  }
  const mesmas = dados.notificacoes.filter((item) => item.usuarioId === usuarioId)
  const excedentes = new Set(mesmas.slice(LIMITE - 1).map((item) => item.id))
  return { ...dados, notificacoes: [nova, ...dados.notificacoes.filter((item) => !excedentes.has(item.id))] }
}

export const nomeDoUsuario = (dados, id) => dados.usuarios.find((usuario) => usuario.id === id)?.nome || 'Alguém'
