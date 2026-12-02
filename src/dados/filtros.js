const normalizar = (texto) =>
  String(texto)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export const FILTROS_VAZIOS = {
  texto: '',
  tipo: [],
  genero: [],
  tema: [],
  autor: [],
  idioma: [],
  pais: [],
  plataforma: [],
  publicadora: [],
  classificacao: [],
  anoDe: '',
  anoAte: '',
  notaMinima: '',
  status: '',
}

export const rotulosDeLista = {
  tipo: 'Tipo',
  genero: 'Gênero',
  tema: 'Tema',
  autor: 'Autor, criador ou desenvolvedora',
  idioma: 'Idioma',
  pais: 'País',
  plataforma: 'Plataforma',
  publicadora: 'Publicadora',
  classificacao: 'Classificação indicativa',
}

export const rotulosDeStatus = { feitas: 'Concluídas', pendentes: 'Não concluídas' }

export function opcoesDe(obras, campo) {
  const listas = { tema: 'temas', plataforma: 'plataformas' }
  const valores = obras.flatMap((obra) => (listas[campo] ? obra[listas[campo]] || [] : [obra[campo]])).filter(Boolean)
  return [...new Set(valores)].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

export const anoCompleto = (valor) => (valor.length === 4 ? Number(valor) : 0)

export function erroDePeriodo({ anoDe, anoAte }) {
  if ((anoDe && !anoCompleto(anoDe)) || (anoAte && !anoCompleto(anoAte))) return 'Digite o ano com 4 dígitos.'
  if (anoDe && anoAte && anoCompleto(anoDe) > anoCompleto(anoAte)) return 'O ano inicial é maior que o ano final.'
  return ''
}

export function aplicarFiltros(obras, filtros, { completos, mediaDe }) {
  const de = anoCompleto(filtros.anoDe)
  const ate = anoCompleto(filtros.anoAte)
  const nota = Number(filtros.notaMinima)
  const texto = normalizar(filtros.texto.trim())

  const dentro = (lista, valor) => lista.length === 0 || lista.includes(valor)

  return obras.filter((obra) => {
    if (!dentro(filtros.tipo, obra.tipo)) return false
    if (!dentro(filtros.genero, obra.genero)) return false
    if (!dentro(filtros.autor, obra.autor)) return false
    if (!dentro(filtros.idioma, obra.idioma)) return false
    if (!dentro(filtros.pais, obra.pais)) return false
    if (filtros.tema.length && !filtros.tema.some((tema) => obra.temas?.includes(tema))) return false
    if (filtros.plataforma.length && !filtros.plataforma.some((nome) => obra.plataformas?.includes(nome))) return false
    if (!dentro(filtros.publicadora, obra.publicadora)) return false
    if (!dentro(filtros.classificacao, obra.classificacao)) return false
    if (de && obra.ano < de) return false
    if (ate && obra.ano > ate) return false
    if (nota && mediaDe(obra.id).media < nota) return false
    if (filtros.status === 'feitas' && !completos.includes(obra.id)) return false
    if (filtros.status === 'pendentes' && completos.includes(obra.id)) return false
    if (texto) {
      const alvo = normalizar([obra.titulo, obra.autor, obra.publicadora || '', ...(obra.elenco || [])].join(' '))
      if (!alvo.includes(texto)) return false
    }
    return true
  })
}

export function chipsDe(filtros) {
  const chips = []
  if (filtros.texto.trim()) chips.push({ campo: 'texto', texto: `Busca: "${filtros.texto.trim()}"` })
  Object.entries(rotulosDeLista).forEach(([campo, rotulo]) =>
    filtros[campo].forEach((valor) => chips.push({ campo, valor, texto: `${rotulo}: ${valor}` })),
  )
  if (filtros.anoDe) chips.push({ campo: 'anoDe', texto: `Lançada a partir de ${filtros.anoDe}` })
  if (filtros.anoAte) chips.push({ campo: 'anoAte', texto: `Lançada até ${filtros.anoAte}` })
  if (filtros.notaMinima) chips.push({ campo: 'notaMinima', texto: `Avaliação mínima: ${filtros.notaMinima} ★` })
  if (filtros.status) chips.push({ campo: 'status', texto: `Status: ${rotulosDeStatus[filtros.status]}` })
  return chips
}

export function remover(filtros, chip) {
  const atual = filtros[chip.campo]
  return {
    ...filtros,
    [chip.campo]: Array.isArray(atual) ? atual.filter((valor) => valor !== chip.valor) : '',
  }
}
