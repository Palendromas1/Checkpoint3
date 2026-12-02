import { avisarFalhaAoSalvar } from './falhas.js'
import { completarDados, criarSemente, USUARIO_INICIAL } from './semente.js'

export const CHAVE = 'plataforma'

const textos = (item, ...campos) => campos.every((campo) => typeof item?.[campo] === 'string')
const vetores = (item, ...campos) => campos.every((campo) => Array.isArray(item?.[campo]))
const objeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)

const formatos = {
  usuarios: (u) => textos(u, 'id', 'nome'),
  amizades: (par) => Array.isArray(par) && par.length === 2,
  obras: (o) => textos(o, 'titulo', 'tipo', 'autor', 'genero'),
  comunidades: (c) => textos(c, 'id', 'nome', 'adminId') && vetores(c, 'membros', 'moderadores', 'banidos'),
  topicos: (t) => textos(t, 'id', 'titulo', 'comunidadeId', 'data') && vetores(t, 'comentarios') && t.comentarios.every((m) => textos(m, 'id', 'texto', 'data')),
}

const listaValida = (l) =>
  textos(l, 'id', 'donoId', 'titulo', 'descricao', 'visibilidade') &&
  vetores(l, 'itens', 'compartilhadaCom') &&
  l.itens.every((item) => typeof item?.obraId === 'number' && typeof item.nota === 'string')

export function interpretar(texto) {
  try {
    const dados = JSON.parse(texto)
    const valido =
      (dados?.versao === 1 || dados?.versao === 2) &&
      Object.entries(formatos).every(([nome, conferir]) => Array.isArray(dados[nome]) && dados[nome].every(conferir)) &&
      dados.usuarios.some((usuario) => usuario.id === dados.usuarioAtual) &&
      objeto(dados.completos) &&
      Object.values(dados.completos).every(Array.isArray) &&
      (dados.avaliacoes === undefined || objeto(dados.avaliacoes)) &&
      (dados.notificacoes === undefined || Array.isArray(dados.notificacoes)) &&
      (dados.favoritos === undefined || (objeto(dados.favoritos) && Object.values(dados.favoritos).every(Array.isArray))) &&
      (dados.atividades === undefined || (Array.isArray(dados.atividades) && dados.atividades.every((a) => textos(a, 'id', 'tipo', 'data')))) &&
      (dados.listas === undefined || (Array.isArray(dados.listas) && dados.listas.every(listaValida))) &&
      ['listasSalvas', 'listasFavoritas'].every((nome) => dados[nome] === undefined || (objeto(dados[nome]) && Object.values(dados[nome]).every(Array.isArray)))
    return valido ? completarDados(dados) : null
  } catch {
    return null
  }
}

function lerJson(chave) {
  try {
    return JSON.parse(localStorage.getItem(chave))
  } catch {
    return null
  }
}

function migrarVersaoAnterior(dados) {
  const completos = lerJson('completos')
  if (Array.isArray(completos)) dados.completos[USUARIO_INICIAL] = completos.filter(Number.isInteger)

  dados.comunidades.forEach((comunidade) => {
    if (comunidade.obraId === null) return
    const antigos = lerJson(`topicos_${comunidade.obraId}`)
    if (!Array.isArray(antigos)) return
    const aproveitados = antigos.filter((topico) => typeof topico?.titulo === 'string')
    if (aproveitados.length === 0) return

    comunidade.banidos = comunidade.banidos.filter((id) => id !== USUARIO_INICIAL)
    if (!comunidade.membros.includes(USUARIO_INICIAL)) comunidade.membros.push(USUARIO_INICIAL)

    aproveitados.forEach((topico, indice) => {
      const data = new Date().toISOString()
      const comentarios = Array.isArray(topico.comentarios) ? topico.comentarios : []
      dados.topicos.push({
        id: `antigo-${comunidade.id}-${indice}`,
        comunidadeId: comunidade.id,
        autorId: USUARIO_INICIAL,
        titulo: topico.titulo,
        descricao: '',
        data,
        comentarios: comentarios
          .map((item) => (typeof item === 'string' ? item : item?.texto))
          .filter((item) => typeof item === 'string')
          .map((item, n) => ({ id: `antigo-${comunidade.id}-${indice}-${n}`, autorId: USUARIO_INICIAL, texto: item, data })),
      })
    })
  })

  return dados
}

export function carregar() {
  try {
    const texto = localStorage.getItem(CHAVE)
    if (texto) {
      const dados = interpretar(texto)
      if (dados) return dados
      localStorage.setItem(`${CHAVE}_backup`, texto)
    }
    return migrarVersaoAnterior(completarDados(criarSemente()))
  } catch {
    return completarDados(criarSemente())
  }
}

export function salvar(dados) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados))
  } catch {
    avisarFalhaAoSalvar()
  }
}
