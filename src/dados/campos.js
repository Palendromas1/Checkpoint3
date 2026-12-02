export const camposDeTopico = [
  { nome: 'titulo', rotulo: 'Título do tópico', minimo: 3, maximo: 80 },
  { nome: 'descricao', rotulo: 'Descrição do tópico', tipo: 'textarea', minimo: 5, maximo: 500 },
]

export function camposDeComunidade(comunidades, obras, atualId) {
  const nomeLivre = (valor) =>
    comunidades.some((c) => c.id !== atualId && c.nome.toLowerCase() === valor.toLowerCase())
      ? 'Já existe uma comunidade com esse nome.'
      : ''

  return [
    { nome: 'nome', rotulo: 'Nome da comunidade', minimo: 3, maximo: 60, validar: nomeLivre },
    { nome: 'descricao', rotulo: 'Sobre a comunidade', tipo: 'textarea', minimo: 10, maximo: 300 },
    {
      nome: 'obraId',
      rotulo: 'Obra relacionada',
      opcional: true,
      opcoes: [{ valor: '', texto: 'Nenhuma' }, ...obras.map((o) => ({ valor: o.id, texto: o.titulo }))],
    },
  ]
}
