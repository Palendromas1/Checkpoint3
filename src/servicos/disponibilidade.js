const CHAVE_CACHE = 'disponibilidade'
const VALIDADE = 86400000

export const PAISES = [
  ['BR', 'Brasil'], ['PT', 'Portugal'], ['US', 'Estados Unidos'], ['GB', 'Reino Unido'], ['ES', 'Espanha'],
  ['FR', 'França'], ['DE', 'Alemanha'], ['IT', 'Itália'], ['AR', 'Argentina'], ['MX', 'México'], ['CA', 'Canadá'],
  ['AU', 'Austrália'], ['JP', 'Japão'], ['KR', 'Coreia do Sul'],
]

export const TIPOS_DE_OFERTA = {
  assinatura: 'Assinatura',
  gratis: 'Gratuito',
  anuncios: 'Gratuito com anúncios',
  emprestimo: 'Empréstimo digital',
  aluguel: 'Aluguel',
  compra: 'Compra',
  pagina: 'Página oficial',
}

const propriedades = {
  Filme: ['P1874', 'P14440', 'P7595', 'P9586'],
  Série: ['P1874', 'P14440', 'P7596', 'P9751'],
  Jogo: ['P1733', 'P2725', 'P6278', 'P8084', 'P12332', 'P5885'],
}

const servicos = {
  P1874: ['Netflix', 'https://www.netflix.com/title/$1'],
  P14440: ['Prime Video', 'https://www.primevideo.com/detail/$1'],
  P7595: ['Disney+', 'https://www.disneyplus.com/movies/wd/$1'],
  P7596: ['Disney+', 'https://www.disneyplus.com/series/wp/$1'],
  P9586: ['Apple TV', 'https://tv.apple.com/movie/$1'],
  P9751: ['Apple TV', 'https://tv.apple.com/show/$1'],
  P1733: ['Steam', 'https://store.steampowered.com/app/$1/'],
  P2725: ['GOG', 'https://www.gog.com/$1'],
  P6278: ['Epic Games Store', 'https://www.epicgames.com/p/$1'],
  P8084: ['Nintendo eShop', 'https://www.nintendo.com/us/store/products/$1/'],
  P12332: ['PlayStation Store', 'https://store.playstation.com/concept/$1'],
  P5885: ['Microsoft Store', 'https://apps.microsoft.com/store/detail/$1'],
}

const descricoes = {
  Filme: /\bfilm\b|\bmovie\b|filme/i,
  Série: /series|serial|sitcom|miniseries|série/i,
  Jogo: /game|jogo/i,
}

const normalizar = (texto) =>
  String(texto)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

async function json(url) {
  const resposta = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`)
  return resposta.json()
}

const termosDe = (obra) => [...new Set([obra.busca, obra.titulo].filter(Boolean))]

const wikidata = (parametros) =>
  json(`https://www.wikidata.org/w/api.php?${new URLSearchParams({ format: 'json', origin: '*', ...parametros })}`)

async function entidadeDe(obra) {
  const candidatos = new Map()
  for (const termo of termosDe(obra)) {
    for (const language of ['en', 'pt']) {
      const resposta = await wikidata({ action: 'wbsearchentities', type: 'item', limit: '12', search: termo, language, uselang: 'en' })
      resposta.search
        .filter((item) => normalizar(item.match?.text) === normalizar(termo) && descricoes[obra.tipo].test(item.description || ''))
        .forEach((item) => candidatos.set(item.id, item))
    }
    if (candidatos.size) break
  }
  if (!candidatos.size) return null

  const { entities } = await wikidata({ action: 'wbgetentities', props: 'claims', ids: [...candidatos.keys()].slice(0, 12).join('|') })
  return (
    Object.values(entities).find((entidade) =>
      [...(entidade.claims?.P577 || []), ...(entidade.claims?.P580 || [])].some((afirmacao) => {
        const ano = Number(afirmacao.mainsnak.datavalue?.value.time.slice(1, 5))
        return Math.abs(ano - obra.ano) <= 1
      }),
    ) || null
  )
}

const valorDe = (entidade, propriedade) => {
  const lista = entidade?.claims?.[propriedade] || []
  const escolhida = lista.find((a) => a.rank === 'preferred') || lista.find((a) => a.rank !== 'deprecated')
  return escolhida?.mainsnak.datavalue?.value
}

function paginasOficiais(obra, entidade) {
  return (propriedades[obra.tipo] || []).flatMap((propriedade) => {
    const valor = valorDe(entidade, propriedade)
    if (typeof valor !== 'string') return []
    const [servico, modelo] = servicos[propriedade]
    const caminho = valor.split('/').map(encodeURIComponent).join('/')
    return [{ servico, tipo: 'pagina', url: modelo.replace('$1', caminho), fonte: 'Wikidata' }]
  })
}

async function plataformaOriginal(obra) {
  const termo = obra.busca || obra.titulo
  const resultados = await json(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(termo)}`)
  const serie = resultados
    .map((item) => item.show)
    .find((s) => normalizar(s.name) === normalizar(termo) && Math.abs(Number(s.premiered?.slice(0, 4)) - obra.ano) <= 1)
  const canal = serie?.webChannel || serie?.network
  if (!serie?.officialSite?.startsWith('http') || !canal) return []
  return [{ servico: canal.name, tipo: 'pagina', url: serie.officialSite, fonte: 'TVmaze', detalhe: 'Site oficial da série' }]
}

async function streamingPorPais(obra, entidade, pais, chave) {
  const midia = obra.tipo === 'Filme' ? 'movie' : 'tv'
  const base = 'https://api.themoviedb.org/3'
  let id = valorDe(entidade, obra.tipo === 'Filme' ? 'P4947' : 'P4983')
  if (!id) {
    const termo = obra.busca || obra.titulo
    const campoAno = midia === 'movie' ? 'year' : 'first_air_date_year'
    const busca = await json(`${base}/search/${midia}?api_key=${encodeURIComponent(chave)}&query=${encodeURIComponent(termo)}&${campoAno}=${obra.ano}`)
    id = busca.results?.find((r) => [r.title, r.name, r.original_title, r.original_name].some((t) => t && normalizar(t) === normalizar(termo)))?.id
  }
  if (!id) return []
  const resposta = await json(`${base}/${midia}/${id}/watch/providers?api_key=${encodeURIComponent(chave)}`)
  const regiao = resposta.results?.[pais]
  if (!regiao?.link) return []
  const grupos = { flatrate: 'assinatura', free: 'gratis', ads: 'anuncios', rent: 'aluguel', buy: 'compra' }
  return Object.entries(grupos).flatMap(([grupo, tipo]) =>
    (regiao[grupo] || []).map((provedor) => ({
      servico: provedor.provider_name,
      tipo,
      url: regiao.link,
      logo: provedor.logo_path ? `https://image.tmdb.org/t/p/w92${provedor.logo_path}` : '',
      fonte: 'JustWatch via TMDB',
      regional: true,
    })),
  )
}

async function appleLivros(obra, pais) {
  const sobrenome = normalizar(obra.autor).split(' ').pop()
  const termos = pais === 'BR' || pais === 'PT' ? [obra.titulo] : termosDe(obra)
  for (const termo of termos) {
    const resposta = await json(
      `https://itunes.apple.com/search?media=ebook&limit=15&country=${pais}&term=${encodeURIComponent(`${termo} ${obra.autor}`)}`,
    )
    const alvo = normalizar(termo)
    const certos = resposta.results.filter((r) => {
      const nome = normalizar(r.trackName)
      return (nome === alvo || nome.startsWith(`${alvo} `)) && normalizar(r.artistName).includes(sobrenome)
    })
    const livro = certos.find((r) => normalizar(r.trackName) === alvo) || certos[0]
    if (livro) {
      return [{
        servico: 'Apple Books',
        tipo: livro.price === 0 ? 'gratis' : 'compra',
        preco: livro.price > 0 ? livro.formattedPrice : '',
        url: livro.trackViewUrl,
        fonte: 'Apple Books',
        detalhe: `Edição: ${livro.trackName}`,
        regional: true,
      }]
    }
  }
  return []
}

async function bibliotecaAberta(obra) {
  const sobrenome = normalizar(obra.autor).split(' ').pop()
  for (const termo of termosDe(obra)) {
    const resposta = await json(
      `https://openlibrary.org/search.json?limit=15&fields=key,title,author_name,ebook_access&title=${encodeURIComponent(termo)}`,
    )
    const livros = resposta.docs.filter(
      (d) => normalizar(d.title) === normalizar(termo) && d.author_name?.some((a) => normalizar(a).includes(sobrenome)),
    )
    const publico = livros.find((d) => d.ebook_access === 'public')
    const emprestimo = livros.find((d) => d.ebook_access === 'borrowable')
    const achado = publico || emprestimo
    if (achado) {
      return [{
        servico: 'Open Library',
        tipo: publico ? 'gratis' : 'emprestimo',
        url: `https://openlibrary.org${achado.key}`,
        fonte: 'Open Library',
        detalhe: `Edição digital: ${achado.title}`,
      }]
    }
  }
  return []
}

async function lojasDePc(obra) {
  const termo = obra.busca || obra.titulo
  const jogos = await json(`https://www.cheapshark.com/api/1.0/games?limit=20&title=${encodeURIComponent(termo)}`)
  const jogo = jogos.find((j) => normalizar(j.external) === normalizar(termo))
  if (!jogo) return []
  const [detalhe, lojas] = await Promise.all([
    json(`https://www.cheapshark.com/api/1.0/games?id=${jogo.gameID}`),
    json('https://www.cheapshark.com/api/1.0/stores'),
  ])
  const nomes = new Map(lojas.filter((l) => l.isActive).map((l) => [l.storeID, l.storeName]))
  return detalhe.deals
    .filter((oferta) => nomes.has(oferta.storeID))
    .slice(0, 6)
    .map((oferta) => ({
      servico: nomes.get(oferta.storeID),
      tipo: 'compra',
      preco: `US$ ${oferta.price}`,
      url: `https://www.cheapshark.com/redirect?dealID=${oferta.dealID}`,
      fonte: 'CheapShark',
      detalhe: 'Versão para PC; preço de referência em dólar',
    }))
}

function lerCache() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CACHE)) || {}
  } catch {
    return {}
  }
}

const chaveDe = (obra, pais, chave) => `${obra.tipo}|${normalizar(obra.titulo)}|${obra.ano}|${pais}|${chave ? 'tmdb' : ''}`

export function disponibilidadeEmCache(obra, pais, chaveTmdb) {
  const salvo = lerCache()[chaveDe(obra, pais, chaveTmdb)]
  return salvo && Date.now() - Date.parse(salvo.data) < VALIDADE ? salvo : null
}

export async function buscarDisponibilidade(obra, pais, chaveTmdb) {
  const falhas = []
  const tentar = async (fonte, tarefa, reserva = []) => {
    try {
      return await tarefa()
    } catch {
      falhas.push(fonte)
      return reserva
    }
  }

  let ofertas
  if (obra.tipo === 'Livro') {
    const listas = await Promise.all([
      tentar('Apple Books', () => appleLivros(obra, pais)),
      tentar('Open Library', () => bibliotecaAberta(obra)),
    ])
    ofertas = listas.flat()
  } else {
    const entidade = await tentar('Wikidata', () => entidadeDe(obra), null)
    const listas = await Promise.all([
      chaveTmdb && obra.tipo !== 'Jogo' ? tentar('TMDB', () => streamingPorPais(obra, entidade, pais, chaveTmdb)) : [],
      paginasOficiais(obra, entidade),
      obra.tipo === 'Série' ? tentar('TVmaze', () => plataformaOriginal(obra)) : [],
      obra.tipo === 'Jogo' ? tentar('CheapShark', () => lojasDePc(obra)) : [],
    ])
    ofertas = listas.flat()
  }

  const vistos = new Set()
  const unicas = ofertas.filter((oferta) => {
    const id = `${oferta.servico}|${oferta.tipo}`
    if (!oferta.url?.startsWith('https://') && !oferta.url?.startsWith('http://')) return false
    if (vistos.has(id)) return false
    vistos.add(id)
    return true
  })

  const resultado = { data: new Date().toISOString(), ofertas: unicas, falhas }
  if (falhas.length === 0) {
    try {
      localStorage.setItem(CHAVE_CACHE, JSON.stringify({ ...lerCache(), [chaveDe(obra, pais, chaveTmdb)]: resultado }))
    } catch {
      console.warn('Não foi possível guardar a pesquisa de disponibilidade.')
    }
  }
  return resultado
}
