import Modal from './Modal.jsx'

export default function Confirmacao({ pedido, aoFechar }) {
  if (!pedido) return null

  return (
    <Modal titulo="Confirmar ação" aoFechar={aoFechar}>
      <p>{pedido.texto}</p>
      <div className="acoes">
        <button type="button" className="botao secundario" onClick={aoFechar}>Cancelar</button>
        <button
          type="button"
          className="botao perigo"
          onClick={() => {
            aoFechar()
            pedido.confirmar()
          }}
        >
          {pedido.botao}
        </button>
      </div>
    </Modal>
  )
}
