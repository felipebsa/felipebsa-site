/*
 * "Ver como a oficina" da demonstração da LSA. O gerar.mjs copia este arquivo para src/screens/ e troca a tela original por ele.
 * Muda duas coisas: o celular rola por dentro, e o espaço ao lado explica o que acontece no sistema.
 * As notificações ainda não existem no sistema real, por isso o bloco delas diz "Planejado".
 */
import { ClipboardPlus, Clock, PackageCheck } from 'lucide-react'
import { useRef, useState, type ComponentType, type PointerEvent } from 'react'
import { Workshop } from './workshop'

// Conferido no código do sistema (branch feat/sistema-producao)
const NOTAS = [
  ['A fila já vem na ordem', 'O primeiro da lista é o próximo a fazer. Quem trabalha só no corte escolhe Corte, e o celular lembra.'],
  ['Começar e Terminei', 'Um toque muda o pedido de etapa, e a Produção da gestão acompanha sozinha.'],
  ['Recados da gestão', 'O que a gestão escreve em um pedido aparece no cartão dele, no celular de quem está fazendo.'],
  ['Avisar a gestão', 'Faltou material ou deu problema? A oficina avisa pelo celular, e o aviso aparece em Recados.'],
]

type Tipo = { id: string; nome: string; exemplo: string; icone: ComponentType<{ className?: string }> }
const TIPOS: Tipo[] = [
  { id: 'chegou', nome: 'Pedido que chegou', exemplo: 'Pedido novo na fila: Painel de TV, para Lia Moura.', icone: ClipboardPlus },
  { id: 'atrasando', nome: 'Pedido atrasando', exemplo: 'Gabinete de banheiro precisa sair amanhã e ainda está na montagem.', icone: Clock },
  { id: 'material', nome: 'Material chegando', exemplo: 'Chegaram 6 chapas de MDF branco. Um pedido já pode começar.', icone: PackageCheck },
]
const CHAVE = 'notificacoes-desligadas'
const guardadas = (): string[] => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? '[]') } catch { return [] } }

function Celular() {
  const tela = useRef<HTMLDivElement>(null)
  const [arrastando, setArrastando] = useState(false)
  // roda do mouse, trackpad e dedo já rolam sozinhos; isto é para quem segura e arrasta com o mouse, como em um celular
  const arrastar = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button || !tela.current) return
    const el = tela.current, y = e.clientY, topo = el.scrollTop
    if (e.clientX > el.getBoundingClientRect().left + el.clientWidth) return // em cima da barra de rolagem
    e.preventDefault()
    el.focus({ preventScroll: true })
    el.setPointerCapture(e.pointerId)
    setArrastando(true)
    const mover = (m: globalThis.PointerEvent) => { el.scrollTop = topo + y - m.clientY }
    const soltar = () => { el.removeEventListener('pointermove', mover); setArrastando(false) }
    el.addEventListener('pointermove', mover)
    el.addEventListener('lostpointercapture', soltar, { once: true })
  }
  return (
    <div className="w-full max-w-[25rem] overflow-hidden rounded-[2rem] border-[6px] border-borda bg-fundo">
      {/* só o conteúdo é inert: a moldura em volta continua recebendo a rolagem */}
      <div ref={tela} tabIndex={0} role="region" aria-label="Tela da oficina no celular" onPointerDown={arrastar} className={`h-[min(44rem,72dvh)] overflow-y-auto overscroll-contain p-4 [scrollbar-width:thin] ${arrastando ? 'cursor-grabbing' : 'cursor-grab'}`}>
        <div inert><Workshop /></div>
      </div>
    </div>
  )
}

function Notificacoes() {
  const [fora, setFora] = useState(guardadas)
  const mudar = (id: string) => {
    const nova = fora.includes(id) ? fora.filter(x => x !== id) : [...fora, id]
    setFora(nova)
    try { localStorage.setItem(CHAVE, JSON.stringify(nova)) } catch { /* segue sem lembrar */ }
  }
  return (
    <section>
      <h2 className="secao flex flex-wrap items-center gap-2">Notificações <span className="selo bg-alerta-suave text-alerta">Planejado</span></h2>
      <p className="mb-3 mt-1 text-cinza">Vão aparecer dentro do próprio sistema, e cada pessoa escolhe quais quer receber. Ligue e desligue para ver como fica.</p>
      <ul>{TIPOS.map(({ id, nome, exemplo, icone: Icone }) => {
        const ligada = !fora.includes(id)
        return (
          <li key={id} className="border-t border-linha">
            <button role="switch" aria-checked={ligada} aria-label={nome} onClick={() => mudar(id)} className="flex w-full items-start gap-3 py-3.5 text-left">
              <Icone className="mt-0.5 size-5 shrink-0 text-cinza" />
              <span className="min-w-0 flex-1"><span className="block font-semibold">{nome}</span><span className={`block text-cinza transition-opacity duration-200 ${ligada ? '' : 'opacity-60'}`}>{ligada ? exemplo : 'Desligada. Você não recebe esta.'}</span></span>
              <span aria-hidden className={`mt-0.5 flex h-6 w-10 shrink-0 rounded-full p-0.5 transition-colors duration-200 ${ligada ? 'bg-acao' : 'bg-campo'}`}><span className={`size-5 rounded-full bg-fundo transition-transform duration-200 ${ligada ? 'translate-x-4' : ''}`} /></span>
            </button>
          </li>
        )
      })}</ul>
    </section>
  )
}

export function WorkshopPreview() {
  return (
    <>
      <header className="mb-6 max-w-2xl"><h1 className="titulo">O que a oficina vê</h1><p className="mt-2 text-cinza">Quem é da oficina entra com o próprio usuário, no celular, e vê só isto: o que fazer agora, na ordem certa, com os seus recados. Não vê valores nem relatórios. Quando alguém toca em Começar ou Terminei, a sua tela muda sozinha.</p></header>
      <div className="grid items-start gap-x-14 gap-y-10 xl:grid-cols-[25rem_minmax(0,38rem)]">
        <Celular />
        <div className="space-y-10">
          <section>
            <h2 className="secao pb-2">O que dá para fazer pelo celular</h2>
            <dl className="grid gap-x-8 sm:grid-cols-2">{NOTAS.map(([titulo, texto]) => <div key={titulo} className="border-t border-linha py-3"><dt className="font-semibold">{titulo}</dt><dd className="text-cinza">{texto}</dd></div>)}</dl>
          </section>
          <Notificacoes />
        </div>
      </div>
    </>
  )
}
