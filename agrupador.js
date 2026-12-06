function separarPartesEndereco(endereco) {
  const texto = String(endereco || '').trim();
  const match = texto.match(/^([^\d,]+?)[,\s]+(\d+[A-Za-z]?)\b[,\s]*(.*)$/);
  if (match) {
    return {
      rua: match.at(1).trim(),
      numero: match.at(2).trim(),
      complemento: match.at(3).trim()
    };
  }
  const partes = texto.split(',');
  return {
    rua: (partes.at(0) || '').trim(),
    numero: (partes.at(1) || '').trim(),
    complemento: partes.slice(2).map(p => p.trim()).filter(Boolean).join(', ')
  };
}

function extrairNumeroPorta(endereco) {
  const { numero } = separarPartesEndereco(endereco);
  const match = numero.toUpperCase().match(/\d+/);
  if (match) return String(parseInt(match.at(0), 10));
  return numero.toUpperCase().replace(/^(N|NUM|NUMERO|SN|S\/N)\b/g, '').trim() || 'SN';
}

function gerarChaveEndereco(endereco) {
  if (!endereco) return "";
  const { rua: ruaRaw } = separarPartesEndereco(endereco);
  let rua = ruaRaw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^\w\s]/g, ' ');
  rua = rua.replace(/\b(R|RUA|AV|AVENIDA|AL|ALAMEDA|PC|PRACA|TV|TRAVESSA|EST|ESTRADA|ROD|RODOVIA|VL|VIELA|LG|LARGO|PTE|PONTE|VD|VIADUTO|PCA)\b/g, ' ');
  rua = rua.replace(/\b(DE|DA|DO|DOS|DAS|E)\b/g, ' ');

  const mapa = new Map([
    [/\bCON\b/g, 'CONEGO'], [/\bCONEGO\b/g, 'CONEGO'],
    [/\bPRF\b/g, 'PROFESSOR'], [/\bPROF\b/g, 'PROFESSOR'], [/\bPROFA\b/g, 'PROFESSORA'],
    [/\bCONS\b/g, 'CONSELHEIRO'], [/\bDES\b/g, 'DESEMBARGADOR'], [/\bDESEMB\b/g, 'DESEMBARGADOR'],
    [/\bDR\b/g, 'DOUTOR'], [/\bDRA\b/g, 'DOUTORA'], [/\bDRS\b/g, 'DOUTORES'],
    [/\bENG\b/g, 'ENGENHEIRO'], [/\bENGO\b/g, 'ENGENHEIRO'], [/\bENGA\b/g, 'ENGENHEIRA'],
    [/\bCEL\b/g, 'CORONEL'], [/\bTEN\b/g, 'TENENTE'], [/\bCAP\b/g, 'CAPITAO'],
    [/\bMAJ\b/g, 'MAJOR'], [/\bSARG\b/g, 'SARGENTO'], [/\bSGT\b/g, 'SARGENTO'],
    [/\bGEN\b/g, 'GENERAL'], [/\bMAL\b/g, 'MARECHAL'], [/\bBRIG\b/g, 'BRIGADEIRO'],
    [/\bALM\b/g, 'ALMIRANTE'], [/\bPRES\b/g, 'PRESIDENTE'], [/\bGOV\b/g, 'GOVERNADOR'],
    [/\bPREF\b/g, 'PREFEITO'], [/\bSEN\b/g, 'SENADOR'], [/\bDEP\b/g, 'DEPUTADO'],
    [/\bVER\b/g, 'VEREADOR'], [/\bMIN\b/g, 'MINISTRO'], [/\bEMB\b/g, 'EMBAIXADOR'],
    [/\bCOM\b/g, 'COMENDADOR'], [/\bCOMEND\b/g, 'COMENDADOR'], [/\bBAR\b/g, 'BARAO'],
    [/\bVISC\b/g, 'VISCONDE'], [/\bMARQ\b/g, 'MARQUES'], [/\bCONDE\b/g, 'CONDE'],
    [/\bPE\b/g, 'PADRE'], [/\bFR\b/g, 'FREI'], [/\bMONS\b/g, 'MONSENHOR'],
    [/\bCARD\b/g, 'CARDEAL'], [/\bBPO\b/g, 'BISPO'], [/\bMME\b/g, 'MADAME'],
    [/\bSTA\b/g, 'SANTA'], [/\bSTO\b/g, 'SANTO'], [/\bS\b/g, 'SAO'],
    [/\bNS\b/g, 'NOSSA SENHORA'], [/\bN\s+SRA\b/g, 'NOSSA SENHORA'],
    [/\bJD\b/g, 'JARDIM'], [/\bPQ\b/g, 'PARQUE'], [/\bCH\b/g, 'CHACARA'],
    [/\bRES\b/g, 'RESIDENCIAL'], [/\bCOND\b/g, 'CONDOMINIO'], [/\bED\b/g, 'EDIFICIO']
  ]);

  mapa.forEach((troca, regex) => { rua = rua.replace(regex, troca); });
  rua = rua.replace(/\b[A-Z]\b/g, ' ').replace(/\s+/g, ' ').trim();
  return `${rua} | ${extrairNumeroPorta(endereco)}`;
}

function distanciaMetros(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 999999;
  const R = 6371000, toRad = x => x * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function ruasCompativeis(ruaA, ruaB) {
  const ultA = ruaA.split(' ').filter(Boolean).at(-1);
  const ultB = ruaB.split(' ').filter(Boolean).at(-1);
  return ultA && ultB && ultA.length >= 4 && ultA === ultB;
}
function formatarAddressLine1(endereco) {
  let { rua, numero } = separarPartesEndereco(endereco);
  rua = rua.replace(/^(R\.|R|Rua)\s+/i, 'Rua ').replace(/^(Av\.|Av|Avenida)\s+/i, 'Avenida ')
           .replace(/^(Al\.|Al|Alameda)\s+/i, 'Alameda ').replace(/^(Pç\.|Pc\.|Pc|Praça|Praca)\s+/i, 'Praça ')
           .replace(/\bCon\.?\b/gi, 'Cônego').replace(/\bCard\.?\b/gi, 'Cardeal')
           .replace(/\bPrf\.?\b/gi, 'Professor').replace(/\bProf\.?\b/gi, 'Professor')
           .replace(/\bCons\.?\b/gi, 'Conselheiro').replace(/\bDes\.?\b/gi, 'Desembargador')
           .replace(/\bBrig\.?\b/gi, 'Brigadeiro').replace(/\bEng\.?\b/gi, 'Engenheiro')
           .replace(/\bDr\.?\b/gi, 'Doutor').replace(/\bDra\.?\b/gi, 'Doutora');
  return numero ? `${rua}, ${numero}` : rua;
}

function extrairComplemento(endereco) { return separarPartesEndereco(endereco).complemento; }
function escaparCSV(valor) {
  const str = String(valor ?? '');
  return (str.includes(',') || str.includes('"') || str.includes('\n')) ? `"${str.replace(/"/g, '""')}"` : str;
}
function encontrarIndice(cabecalho, opcoes) {
  for (const nome of opcoes) {
    const idx = cabecalho.findIndex(c => String(c || '').toLowerCase().trim() === nome.toLowerCase());
    if (idx !== -1) return idx;
  }
  return -1;
}

document.getElementById('csvInput').addEventListener('change', async function(e) {
  const status = document.getElementById('status');
  const divRes = document.getElementById('resultado');
  divRes.style.display = 'none';
  const file = e.target.files.item(0);
  if (!file) return;
  status.textContent = "Processando: " + file.name + "...";

  try {
    const buffer = await file.arrayBuffer();
    const u8 = new Uint8Array(buffer);
    let linhas = (u8.at(0) === 0x50 && u8.at(1) === 0x4B)
      ? await lerXLSXOffline(buffer)
      : parseCSV(new TextDecoder('utf-8').decode(buffer));

    if (linhas.length < 2) { status.textContent = "❌ Arquivo vazio ou inválido."; return; }

    const cabecalho = linhas.at(0).map(h => String(h || '').replace(/^\uFEFF/, '').trim());
    const idxSeq = encontrarIndice(cabecalho, ['Sequence', 'Sequência', 'Ordem', 'Stop']);
    const idxAddr = encontrarIndice(cabecalho, ['Destination Address', 'Address', 'Endereço', 'Address Line 1']);
    const idxBairro = encontrarIndice(cabecalho, ['Bairro', 'Neighborhood']);
    const idxCity = encontrarIndice(cabecalho, ['City', 'Cidade']);
    const idxZip = encontrarIndice(cabecalho, ['Zipcode/Postal code', 'Postal Code', 'CEP', 'Zipcode']);
    const idxLat = encontrarIndice(cabecalho, ['Latitude', 'Lat']);
    const idxLon = encontrarIndice(cabecalho, ['Longitude', 'Lon', 'Lng']);

    if (idxAddr === -1 || idxSeq === -1) {
      status.textContent = "❌ Colunas não encontradas. Lidas: " + cabecalho.join(' | ');
      return;
    }

    const registros = linhas.slice(1)
      .filter(cols => cols && String(cols.at(idxAddr) || '').trim() !== '')
      .map(cols => {
        const seqRaw = String(cols.at(idxSeq) || '').trim();
        const seqNum = parseInt(seqRaw, 10);
        return {
          seqRaw, seqNum: isNaN(seqNum) ? 0 : seqNum,
          addr: String(cols.at(idxAddr) || '').trim(),
          bairro: String(cols.at(idxBairro) || '').trim(),
          city: String(cols.at(idxCity) || '').trim(),
          zip: String(cols.at(idxZip) || '').trim(),
          lat: idxLat !== -1 ? parseFloat(String(cols.at(idxLat) || '').replace(',', '.')) : null,
          lon: idxLon !== -1 ? parseFloat(String(cols.at(idxLon) || '').replace(',', '.')) : null
        };
      }).sort((a, b) => a.seqNum - b.seqNum);

    const grupos = new Map();

    for (const item of registros) {
      const chaveExata = gerarChaveEndereco(item.addr);
      const partesChave = chaveExata.split(' | ');
      const ruaNorm = partesChave.at(0) || '';
      const numNorm = partesChave.at(1) || '';
      let chaveDestino = chaveExata;

      if (!grupos.has(chaveDestino)) {
        for (const [k, g] of grupos.entries()) {
          if (g.numNorm === numNorm) {
            const dist = distanciaMetros(item.lat, item.lon, g.lat, g.lon);
            const mesmoSobrenome = ruasCompativeis(ruaNorm, g.ruaNorm);
            const mesmoCepBase = item.zip && g.zip && item.zip.slice(0, 5) === g.zip.slice(0, 5);
            if (dist <= 45 || (mesmoSobrenome && mesmoCepBase)) { chaveDestino = k; break; }
          }
        }
      }

      const addr1Formatado = formatarAddressLine1(item.addr);
      if (!grupos.has(chaveDestino)) {
        grupos.set(chaveDestino, {
          addr1: addr1Formatado, ruaNorm, numNorm, lat: item.lat, lon: item.lon,
          comps: [], bairro: item.bairro, city: item.city, zip: item.zip, seqs: []
        });
      } else {
        const gAtual = grupos.get(chaveDestino);
        if (addr1Formatado.length > gAtual.addr1.length) gAtual.addr1 = addr1Formatado;
      }

      const g = grupos.get(chaveDestino);
      const comp = extrairComplemento(item.addr);
      if (comp && !g.comps.includes(comp)) g.comps.push(comp);
      if (item.seqRaw) g.seqs.push(item.seqRaw);
    }

    const cabecalhoSaida = Array.of('Address Line 1', 'Address Line 2', 'Bairro', 'City', 'Postal Code', 'Pacotes Na Parada').join(',');
    const saidaLinhas = Array.of(cabecalhoSaida);

    grupos.forEach(g => {
      let pacotesStr = g.seqs.join(', ');
      if (g.seqs.length >= 5) pacotesStr += `; Total: ${g.seqs.length} pacotes.`;
      saidaLinhas.push(Array.of(
        escaparCSV(g.addr1), escaparCSV(g.comps.join(' / ')),
        escaparCSV(g.bairro), escaparCSV(g.city), escaparCSV(g.zip), escaparCSV(pacotesStr)
      ).join(','));
    });

    const nomeBase = file.name.replace(/\.[^/.]+$/, "");
    const nomeSaida = `${nomeBase}.csv`;
    const blob = new Blob(Array.of('\uFEFF' + saidaLinhas.join('\n')), { type: 'text/csv;charset=utf-8;' });
    const btnDownload = document.getElementById('btnDownload');
    btnDownload.href = URL.createObjectURL(blob);
    btnDownload.download = nomeSaida;
    btnDownload.textContent = `⬇️ Baixar (${nomeSaida})`;

    document.getElementById('resDetalhes').textContent = `${registros.length} pacotes agrupados em ${grupos.size} paradas.`;
    status.textContent = "";
    divRes.style.display = 'block';
    btnDownload.click();
  } catch (err) {
    status.textContent = "❌ Erro ao processar: " + err.message;
  }
});
