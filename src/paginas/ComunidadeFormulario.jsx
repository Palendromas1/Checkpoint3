import Formulario from '../components/Formulario.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { criarComunidade, novoId } from '../dados/acoes.js'
import { camposDeComunidade } from '../dados/campos.js'

export default function ComunidadeFormulario({ obraInicial }) {
  const { dados, obras, executar } = usePlataforma()

  function salvar(valores) {
    const id = novoId('c')
    executar(criarComunidade(id, { ...valores, obraId: Number(valores.obraId) || null }), 'Comunidade criada.')
    window.location.hash = `/comunidades/${id}`
  }

  return (
    <div className="estreito">
      <h1>Criar comunidade</h1>
      <p className="vazio">Você será o administrador e poderá escolher moderadores entre seus amigos.</p>
      <Formulario
        campos={camposDeComunidade(dados.comunidades, obras)}
        inicial={{ obraId: obraInicial ?? '' }}
        botao="Criar comunidade"
        aoSalvar={salvar}
        aoCancelar={() => window.history.back()}
      />
    </div>
  )
}
