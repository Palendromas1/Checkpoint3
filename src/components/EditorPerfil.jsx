import { useEffect, useRef, useState } from 'react'
import Confirmacao from './Confirmacao.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { definirFoto, editarPerfil } from '../dados/acoes.js'
import { FORMATOS, prepararFoto, validarArquivo } from '../servicos/foto.js'
import Avatar from './Avatar.jsx'
import Formulario from './Formulario.jsx'

function Foto() {
  const { eu, executar } = usePlataforma()
  const [previa, setPrevia] = useState('')
  const [erro, setErro] = useState('')
  const [confirmacao, setConfirmacao] = useState(null)
  const campo = useRef(null)
  const pedido = useRef(0)

  function limpar() {
    pedido.current += 1
    setPrevia('')
    setErro('')
    campo.current.value = ''
  }

  async function escolher(evento) {
    const arquivo = evento.target.files[0]
    const numero = (pedido.current += 1)
    setPrevia('')
    if (!arquivo) return setErro('')
    const problema = validarArquivo(arquivo)
    setErro(problema)
    if (problema) return undefined
    try {
      const foto = await prepararFoto(arquivo)
      if (numero === pedido.current) setPrevia(foto)
    } catch {
      if (numero === pedido.current) setErro('Não foi possível ler essa imagem. O arquivo pode estar corrompido.')
    }
    return undefined
  }

  return (
    <div className="editor-foto">
      <Avatar foto={previa || eu.foto} alt={previa ? 'Prévia da nova foto' : 'Sua foto atual'} grande />
      <div className="campo">
        <label htmlFor="foto-perfil">{eu.foto ? 'Substituir foto de perfil' : 'Escolher foto de perfil'}</label>
        <input
          ref={campo}
          id="foto-perfil"
          type="file"
          accept={FORMATOS.join(',')}
          aria-describedby={erro ? 'foto-ajuda foto-erro' : 'foto-ajuda'}
          aria-invalid={erro ? true : undefined}
          onChange={escolher}
        />
        <p id="foto-ajuda" className="vazio">JPG, PNG ou WebP, até 5 MB. A imagem é recortada em formato quadrado.</p>
        {erro && <p id="foto-erro" className="erro" role="alert">{erro}</p>}
        {previa && <p role="status">Prévia pronta. Salve para usar esta foto.</p>}
        <div className="acoes">
          {previa && (
            <>
              <button
                type="button"
                className="botao"
                onClick={() => {
                  executar(definirFoto(previa), 'Foto de perfil salva.')
                  limpar()
                }}
              >
                Salvar foto
              </button>
              <button type="button" className="botao secundario" onClick={limpar}>Descartar</button>
            </>
          )}
          {!previa && eu.foto && (
            <button
              type="button"
              className="botao perigo"
              onClick={() =>
                setConfirmacao({
                  texto: 'Remover sua foto de perfil?',
                  botao: 'Remover',
                  confirmar: () => executar(definirFoto(''), 'Foto removida.'),
                })
              }
            >
              Remover foto
            </button>
          )}
        </div>
      </div>
      <Confirmacao pedido={confirmacao} aoFechar={() => setConfirmacao(null)} />
    </div>
  )
}

export default function EditorPerfil({ aoFechar }) {
  const { dados, eu, executar } = usePlataforma()
  const titulo = useRef(null)

  useEffect(() => titulo.current.focus(), [])

  function validarApelido(valor) {
    if (!/^[a-z0-9._]{3,20}$/.test(valor)) return 'Use de 3 a 20 letras minúsculas, números, ponto ou sublinhado.'
    return dados.usuarios.some((u) => u.id !== eu.id && u.apelido === valor) ? 'Esse nome de usuário já está em uso.' : ''
  }

  const campos = [
    { nome: 'nome', rotulo: 'Nome', minimo: 3, maximo: 50, autocompletar: 'name' },
    { nome: 'apelido', rotulo: 'Nome de usuário', maximo: 20, validar: validarApelido, autocompletar: 'username' },
    { nome: 'bio', rotulo: 'Descrição (bio)', tipo: 'textarea', maximo: 160, opcional: true },
  ]

  return (
    <section
      className="bloco-perfil"
      aria-labelledby="titulo-editar"
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape' || evento.target.closest('dialog')) return
        evento.preventDefault()
        aoFechar()
      }}
    >
      <h2 id="titulo-editar" ref={titulo} tabIndex="-1">Editar perfil</h2>
      <Foto />
      <Formulario
        campos={campos}
        inicial={eu}
        botao="Salvar informações"
        aoSalvar={(valores) => {
          executar(editarPerfil(valores), 'Perfil atualizado.')
          aoFechar()
        }}
        aoCancelar={aoFechar}
      />
    </section>
  )
}
