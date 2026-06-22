let allJogos = [];

async function carregarJogos() {
  const container = document.getElementById('catalogo');
  if (!container) return;

  try {
    const res = await fetch('jogos.json');
    if (!res.ok) throw new Error('Falha ao buscar jogos.json');
    allJogos = await res.json();
    popularFiltroCampeonato(allJogos);
    renderizarJogos(allJogos);
  } catch (err) {
    container.innerHTML = '<p class="erro">Não foi possível carregar o catálogo agora. Tente novamente em alguns minutos.</p>';
    console.error(err);
  }
}

function popularFiltroCampeonato(jogos) {
  const select = document.getElementById('filtro-campeonato');
  const campeonatos = [...new Set(jogos.map(j => j.campeonato))].sort();
  campeonatos.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
}

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function classeStatus(status) {
  if (status === 'Disponível') return 'status-disponivel';
  if (status === 'Ao Vivo') return 'status-ao-vivo';
  return 'status-em-breve';
}

function criarCard(jogo) {
  const placar = jogo.placar || '—';
  const avaliacao = jogo.avaliacao ? `<span class="card-avaliacao">★ ${jogo.avaliacao}</span>` : '';

  return `
    <article class="card-jogo">
      <div class="card-thumb" style="background-image:url('${jogo.url_thumb}')" role="img" aria-label="${jogo.titulo}"></div>
      <div class="card-corpo">
        <span class="badge ${classeStatus(jogo.status)}">${jogo.status}</span>
        <h3 class="card-titulo">${jogo.titulo}</h3>
        <p class="card-campeonato">${jogo.campeonato}</p>
        <div class="card-placar">${placar}</div>
        <div class="card-meta">
          <span>${formatarData(jogo.data)} · ${jogo.horario}</span>
          ${avaliacao}
        </div>
        <button class="btn-assistir" data-id="${jogo.jogoId}">Assistir</button>
      </div>
    </article>
  `;
}

function renderizarJogos(jogos) {
  const container = document.getElementById('catalogo');
  if (jogos.length === 0) {
    container.innerHTML = '<p class="vazio">Nenhum jogo encontrado com esses filtros.</p>';
    return;
  }
  container.innerHTML = jogos.map(criarCard).join('');
}

function aplicarFiltros() {
  const campeonato = document.getElementById('filtro-campeonato').value;
  const status = document.getElementById('filtro-status').value;

  let filtrados = allJogos;
  if (campeonato !== 'todos') filtrados = filtrados.filter(j => j.campeonato === campeonato);
  if (status !== 'todos') filtrados = filtrados.filter(j => j.status === status);

  renderizarJogos(filtrados);
}

function inicializarCatalogo() {
  const container = document.getElementById('catalogo');
  if (!container) return;

  carregarJogos();

  document.getElementById('filtro-campeonato').addEventListener('change', aplicarFiltros);
  document.getElementById('filtro-status').addEventListener('change', aplicarFiltros);
  document.getElementById('limpar-filtros').addEventListener('click', () => {
    document.getElementById('filtro-campeonato').value = 'todos';
    document.getElementById('filtro-status').value = 'todos';
    renderizarJogos(allJogos);
  });

  container.addEventListener('click', (e) => {
    if (!e.target.classList.contains('btn-assistir')) return;
    const jogo = allJogos.find(j => j.jogoId === e.target.dataset.id);
    if (!jogo) return;

    if (jogo.status === 'Em Breve') {
      alert(`${jogo.titulo} ainda não está disponível. Estreia em ${formatarData(jogo.data)}.`);
    } else {
      alert(`Reproduzindo: ${jogo.titulo}\n(player de demonstração — integração de streaming real fora do escopo deste projeto)`);
    }
  });
}

function inicializarFormularioContato() {
  const form = document.getElementById('formulario-contato');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('confirmacao-envio').hidden = false;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  inicializarCatalogo();
  inicializarFormularioContato();
});
