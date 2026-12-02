import { infoDoTipo, TIPOS } from './tipos.js'

const LIMITE = 14
const MINIMO = 3
const JANELA = 45 * 86400000

export function metricas(dados) {
  const adicoes = new Map()
  Object.values(dados.completos).forEach((ids) => ids.forEach((id) => adicoes.set(id, (adicoes.get(id) || 0) + 1)))

  const ultima = dados.topicos.reduce((maior, topico) => Math.max(maior, Date.parse(topico.data) || 0), 0)
  const obraDa = new Map(dados.comunidades.map((comunidade) => [comunidade.id, comunidade.obraId]))
  const atividade = new Map()
  dados.topicos.forEach((topico) => {
    const obraId = obraDa.get(topico.comunidadeId)
    if (!obraId) return
    const recentes = [topico, ...topico.comentarios].filter((item) => ultima - Date.parse(item.data) <= JANELA).length
    atividade.set(obraId, (atividade.get(obraId) || 0) + recentes)
  })

  return {
    adicoesDe: (id) => adicoes.get(id) || 0,
    atividadeDe: (id) => atividade.get(id) || 0,
  }
}

const tem = (obra, generos, temas) => generos.includes(obra.genero) || obra.temas?.some((tema) => temas.includes(tema))

export function montarSecoes(obras, dados, mediaDe) {
  const { adicoesDe, atividadeDe } = metricas(dados)
  const nota = (obra) => mediaDe(obra.id).media
  const emAlta = (obra) => atividadeDe(obra.id) * 3 + adicoesDe(obra.id)
  const por = (valor) => (a, b) => valor(b) - valor(a) || a.titulo.localeCompare(b.titulo)
  const doTipo = (tipo) => obras.filter((obra) => obra.tipo === tipo)
  const contagens = obras.map((obra) => adicoesDe(obra.id)).sort((a, b) => a - b)
  const mediana = contagens[Math.floor(contagens.length / 2)] || 0

  const secoes = [
    ['populares', 'Popular agora', 'Com mais conversas recentes nas comunidades e mais adições às listas.', [...obras].filter((o) => emAlta(o) > 0).sort(por(emAlta))],
    ['avaliados', 'Mais bem avaliados', 'As maiores médias da comunidade, com pelo menos 10 notas.', obras.filter((o) => mediaDe(o.id).total >= 10 && nota(o) >= 3.8).sort(por(nota))],
    ['critica', 'Amados pela crítica', 'Obras reconhecidas em premiações como Emmy, Oscar, Hugo, BAFTA e The Game Awards.', obras.filter((o) => o.premios).sort(por(nota))],
    ['terror', 'Terror e suspense', 'Para quem gosta de tensão, mistério e arrepios.', obras.filter((o) => tem(o, ['Terror', 'Suspense', 'Comédia de Terror'], ['Terror'])).sort(por(nota))],
    ['fantasia', 'Fantasia e ficção científica', 'Outros mundos, magia, futuro e tecnologia.', obras.filter((o) => tem(o, ['Fantasia', 'Ficção Científica'], ['Fantasia', 'Fantasia sombria', 'Magia'])).sort(por(nota))],
    ['recentes', 'Lançamentos recentes', 'Obras lançadas de 2020 para cá, das mais novas para as mais antigas.', obras.filter((o) => o.ano >= 2020).sort(por((o) => o.ano))],
    ['classicos', 'Clássicos imperdíveis', 'Lançados até o ano 2000 e ainda lembrados.', obras.filter((o) => o.ano <= 2000).sort(por(nota))],
    ['filmes', 'Filmes em destaque', 'Os filmes mais movimentados do momento.', doTipo('Filme').sort(por(emAlta))],
    ['series', 'Séries populares', 'As séries que a comunidade mais acompanha.', doTipo('Série').sort(por(emAlta))],
    ['livros', 'Livros recomendados', 'Leituras com as melhores notas.', doTipo('Livro').filter((o) => nota(o) >= 3.5 || o.criadorId).sort(por(nota))],
    ['jogos', 'Jogos em alta', 'Jogos com mais atividade e jogadores.', doTipo('Jogo').sort(por(emAlta))],
    [
      'descobertas',
      'Descobertas da comunidade',
      'Cadastros dos usuários e obras sem grandes prêmios, bem avaliadas e ainda em poucas listas.',
      obras
        .filter((o) => o.criadorId || (!o.premios && nota(o) >= 3.3 && adicoesDe(o.id) <= mediana))
        .sort((a, b) => Number(Boolean(b.criadorId)) - Number(Boolean(a.criadorId)) || nota(b) - nota(a)),
    ],
    ['adicionados', 'Mais adicionados pelos usuários', 'As obras presentes em mais listas de concluídas.', obras.filter((o) => adicoesDe(o.id) > 0).sort(por((o) => adicoesDe(o.id)))],
  ]

  return secoes
    .filter(([, , , lista]) => lista.length >= MINIMO)
    .map(([id, titulo, descricao, lista]) => ({ id, titulo, descricao, obras: lista.slice(0, LIMITE) }))
}

export function montarRecomendacoes(obras, completos) {
  return TIPOS.map((tipo) => {
    const generos = new Set(obras.filter((o) => o.tipo === tipo && completos.includes(o.id)).map((o) => o.genero))
    const lista = obras.filter((o) => o.tipo === tipo && generos.has(o.genero) && !completos.includes(o.id))
    return {
      id: `recomendados-${tipo}`,
      titulo: `${infoDoTipo[tipo].plural} que combinam com você`,
      descricao: `Do mesmo tipo e gênero do que você concluiu: ${[...generos].join(', ')}.`,
      obras: lista.slice(0, LIMITE),
    }
  }).filter((secao) => secao.obras.length > 0)
}
