import { useRef, useState } from 'react'
import Formulario from '../components/Formulario.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { criarLista, editarLista, novoIdDeLista, VISIBILIDADES } from '../dados/listas.js'
import { FORMATOS, prepararFoto, validarArquivo } from '../servicos/foto.js'

const campos = [
  { nome: 'titulo', rotulo: 'Título da lista', minimo: 3, maximo: 80 },
  { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea', maximo: 300, opcional: true },
  { nome: 'visibilidade', rotulo: 'Quem pode ver', opcoes: Object.entries(VISIBILIDADES).map(([valor, texto]) => ({ valor, texto })) },
]

export default function ListaFormulario({ lista }) {
  const { executar } = usePlataforma()
  const [capa, setCapa] = useState(lista?.capa || '')
  const [erro, setErro] = useState('')
  const arquivo = useRef(null)

  async function escolher(evento) {
    const escolhido = evento.target.files[0]
    if (!escolhido) return
    const problema = validarArquivo(escolhido)
    setErro(problema)
    if (problema) return
    try {
      setCapa(await prepararFoto(escolhido, 640, 360))
    } catch {
      setErro('Não foi possível ler essa imagem. O arquivo pode estar corrompido.')
    }
  }

  function salvar(valores) {
    const id = lista?.id || novoIdDeLista()
    executar(
      lista ? editarLista(id, { ...valores, capa }) : criarLista(id, { ...valores, capa }),
      lista ? 'Lista atualizada.' : 'Lista criada. Agora adicione obras.',
    )
    window.location.hash = `/listas/${id}`
  }

  return (
    <div className="estreito">
      <h1>{lista ? 'Editar lista' : 'Criar lista'}</h1>
      <div className="campo">
        <label htmlFor="capa-lista">Imagem de capa (opcional)</label>
        <input
          ref={arquivo}
          id="capa-lista"
          type="file"
          accept={FORMATOS.join(',')}
          aria-describedby={erro ? 'capa-ajuda capa-erro' : 'capa-ajuda'}
          aria-invalid={erro ? true : undefined}
          onChange={escolher}
        />
        <p id="capa-ajuda" className="vazio">JPG, PNG ou WebP, até 5 MB. Sem imagem, usamos as capas das primeiras obras.</p>
        {erro && <p id="capa-erro" className="erro" role="alert">{erro}</p>}
        {capa && (
          <>
            <img className="capa-lista previa-lista" src={capa} alt="Prévia da capa da lista" width="640" height="360" />
            <button
              type="button"
              className="botao secundario pequeno"
              onClick={() => {
                setCapa('')
                arquivo.current.value = ''
              }}
            >
              Remover imagem
            </button>
          </>
        )}
      </div>
      <Formulario
        campos={campos}
        inicial={lista || { visibilidade: 'publica' }}
        botao={lista ? 'Salvar lista' : 'Criar lista'}
        aoSalvar={salvar}
        aoCancelar={() => window.history.back()}
      />
    </div>
  )
}
