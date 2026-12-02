const topicos = [
  {
    id: 'comecar',
    titulo: 'Primeiros passos',
    itens: [
      'Em Descobrir, percorra as fileiras e abra uma obra para ver os detalhes.',
      'Na janela da obra você pode concluir, favoritar, avaliar e abrir a comunidade.',
      'Os dados são salvos somente neste navegador. Não há login nem senha.',
    ],
  },
  {
    id: 'teclado',
    titulo: 'Uso pelo teclado',
    itens: [
      'Tab e Shift + Tab avançam e voltam entre os controles. Enter ou Espaço ativam.',
      'Dentro de uma fileira, as setas para a esquerda e para a direita passam de uma obra para outra.',
      'O botão "Pular fileira" aparece ao navegar com Tab e leva à fileira seguinte.',
      'Esc fecha janelas, o painel de filtros, o formulário de novo tópico e as edições abertas.',
      'Em listas de seleção, as setas abrem a lista; confirme a escolha com Enter.',
    ],
  },
  {
    id: 'filtros',
    titulo: 'Pesquisa e filtros',
    itens: [
      'Abra "Pesquisa e filtros" e combine quantos filtros quiser.',
      'Filtros diferentes se somam como exigências; valores do mesmo filtro funcionam como alternativas.',
      'Cada filtro ativo aparece como uma etiqueta que pode ser removida.',
    ],
  },
  {
    id: 'cadastro',
    titulo: 'Cadastro de obras',
    itens: [
      'Pesquise pelo nome e escolha um resultado para preencher o formulário.',
      'Confira os dados antes de salvar: a busca pode trazer informações incompletas ou erradas.',
      'Campos sem a indicação "(opcional)" são obrigatórios.',
    ],
  },
  {
    id: 'listas',
    titulo: 'Listas',
    itens: [
      'Crie uma lista, adicione obras do catálogo e use Subir, Descer ou a posição para definir a sequência.',
      'Marcar uma obra como concluída vale para o catálogo inteiro e atualiza o progresso.',
      'Compartilhar com amigos funciona entre usuários deste navegador. O link leva uma cópia, sem sincronização.',
    ],
  },
  {
    id: 'onde',
    titulo: 'Onde encontrar as obras',
    itens: [
      'Abra uma obra para ver serviços e lojas. Escolha o país e use "Atualizar pesquisa" quando quiser.',
      '"Página oficial" indica que a obra tem página no serviço, mas não confirma disponibilidade no seu país.',
      'Streaming por país exige uma chave do TMDB, informada em Configurações.',
    ],
  },
  {
    id: 'comunidades',
    titulo: 'Comunidades e permissões',
    itens: [
      'Visitantes leem; é preciso participar para publicar.',
      'Cada pessoa edita apenas o que escreveu.',
      'Moderadores banem membros comuns e excluem conteúdo. O administrador também escolhe moderadores entre os amigos.',
    ],
  },
  {
    id: 'ajustes',
    titulo: 'Aparência e perfil',
    itens: [
      'Em Configurações: tema, tamanho do texto, alto contraste, animações, capas, privacidade e notificações.',
      'No perfil: foto, nome, nome de usuário e descrição.',
    ],
  },
]

export default function Ajuda() {
  return (
    <div className="estreito">
      <h1>Ajuda</h1>
      <p>Como usar o catálogo, as comunidades e as opções de acessibilidade.</p>
      {topicos.map((topico) => (
        <section key={topico.id} aria-labelledby={`ajuda-${topico.id}`}>
          <h2 id={`ajuda-${topico.id}`}>{topico.titulo}</h2>
          <ul className="lista-ajuda">
            {topico.itens.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
