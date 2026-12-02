export const TIPOS = ['Série', 'Filme', 'Livro', 'Jogo']

export const infoDoTipo = {
  Série: { icone: '📺', plural: 'Séries', autor: 'Criação', elenco: 'Elenco principal', proporcao: 0.667 },
  Filme: { icone: '🎬', plural: 'Filmes', autor: 'Direção', elenco: 'Elenco principal', proporcao: 0.667 },
  Livro: { icone: '📚', plural: 'Livros', autor: 'Autoria', elenco: 'Personagens principais', proporcao: 0.64 },
  Jogo: { icone: '🎮', plural: 'Jogos', autor: 'Desenvolvedora', elenco: 'Personagens principais', proporcao: 0.76 },
}

export const CLASSIFICACOES = ['E (ESRB)', 'E10+ (ESRB)', 'T (ESRB)', 'M (ESRB)', 'AO (ESRB)', 'Livre', '10 anos', '12 anos', '14 anos', '16 anos', '18 anos']

export const formatarData = (iso) => iso.split('-').reverse().join('/')
