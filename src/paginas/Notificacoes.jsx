import { useState } from 'react'
import Confirmacao from '../components/Confirmacao.jsx'
import { usePlataforma } from '../contexto/contexto.js'
import { limparNotificacoes, marcarLida, marcarTodasLidas } from '../dados/acoes.js'

export default function Notificacoes() {
  const { notificacoes, naoLidas, minhaConfig, executar } = usePlataforma()
  const [pedido, setPedido] = useState(null)

  return (
    <div className="estreito">
      <h1>Notificações</h1>
      {!minhaConfig.notificacoes.ativas && (
        <p className="alerta">
          As notificações estão desligadas. Novos avisos não serão criados.{' '}
          <a href="#/configuracoes">Alterar nas configurações</a>
        </p>
      )}
      <p className="vazio">{naoLidas} não lidas · {notificacoes.length} no total</p>
      <div className="acoes bloco">
        <button
          type="button"
          className="botao secundario"
          disabled={naoLidas === 0}
          onClick={() => executar(marcarTodasLidas(), 'Todas marcadas como lidas.')}
        >
          Marcar todas como lidas
        </button>
        <button
          type="button"
          className="botao perigo"
          disabled={notificacoes.length === 0}
          onClick={() =>
            setPedido({
              texto: 'Apagar todas as suas notificações? Essa ação não pode ser desfeita.',
              botao: 'Apagar',
              confirmar: () => executar(limparNotificacoes(), 'Notificações removidas.'),
            })
          }
        >
          Limpar todas
        </button>
      </div>
      {notificacoes.length === 0 && <p className="vazio">Você não tem notificações.</p>}
      <ul className="lista-notificacoes">
        {notificacoes.map((item) => (
          <li key={item.id} className={item.lida ? 'lida' : 'nova'}>
            <a href={`#${item.rota}`} onClick={() => executar(marcarLida(item.id))}>
              {!item.lida && <span className="oculto">Não lida: </span>}
              {item.texto}
            </a>
            <time dateTime={item.data}>{new Date(item.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</time>
            {!item.lida && (
              <button type="button" className="botao secundario pequeno" onClick={() => executar(marcarLida(item.id))}>
                Marcar como lida
              </button>
            )}
          </li>
        ))}
      </ul>
      <Confirmacao pedido={pedido} aoFechar={() => setPedido(null)} />
    </div>
  )
}
