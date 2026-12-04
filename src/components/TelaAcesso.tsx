import { useEffect, useState, type FormEvent } from 'react';
import {
  CONFIG_ACESSO,
  detectarLocalizacaoIP,
  OPCOES_CRPAF,
  registrarAcessoPlanilha,
  sugerirCrpafPorUf,
  UFS_BRASIL,
  validarSenhaAcesso,
  type GeoInfo,
} from '../config/acesso';
import type { EscopoId, SessaoUsuario } from '../types/organograma';

interface TelaAcessoProps {
  onAutenticado: (sessao: SessaoUsuario) => void;
}

export function TelaAcesso({ onAutenticado }: TelaAcessoProps) {
  const [nome, setNome] = useState('');
  const [municipio, setMunicipio] = useState('');
  const [uf, setUf] = useState('');
  const [crpaf, setCrpaf] = useState<EscopoId | ''>('');
  const [unidade, setUnidade] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [geoHint, setGeoHint] = useState('Detectando localização aproximada da rede...');
  const [geoInfo, setGeoInfo] = useState<GeoInfo | null>(null);

  useEffect(() => {
    let ativo = true;
    detectarLocalizacaoIP().then((res) => {
      if (!ativo) return;
      if (res) {
        setGeoInfo(res);
        setMunicipio((atual) => atual || res.cidade);
        if (res.siglaUf) {
          setUf((atualUf) => {
            const ufFinal = atualUf || res.siglaUf;
            setCrpaf((atualCrpaf) => atualCrpaf || sugerirCrpafPorUf(ufFinal));
            return ufFinal;
          });
        }
        if (res.cidade || res.estado) {
          setGeoHint(
            `Rede detectada: ${res.cidade}${res.estado ? '/' + res.estado : ''} (você pode corrigir acima caso use VPN).`,
          );
        } else {
          setGeoHint('Informe seu município e estado acima.');
        }
      } else {
        setGeoHint('Informe manualmente seu município e estado acima.');
      }
    });
    return () => {
      ativo = false;
    };
  }, []);

  function handleUfChange(novaUf: string) {
    setUf(novaUf);
    if (!crpaf && novaUf) {
      const sugerida = sugerirCrpafPorUf(novaUf);
      if (sugerida) setCrpaf(sugerida);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');

    const nomeLimpo = nome.trim();
    const municipioLimpo = municipio.trim();
    const ufLimpa = uf.trim().toUpperCase();
    const unidadeLimpa = unidade.trim();
    const senhaLimpa = senha.trim();

    if (nomeLimpo.length < 3) {
      setErro('Por favor, informe seu nome completo.');
      return;
    }
    if (municipioLimpo.length < 2 || !ufLimpa) {
      setErro('Por favor, informe seu município e estado (UF).');
      return;
    }
    if (!crpaf) {
      setErro('Por favor, escolha a Sede ou qual CRPAF você deseja montar.');
      return;
    }

    setCarregando(true);
    const valida = await validarSenhaAcesso(senhaLimpa);
    if (!valida) {
      setCarregando(false);
      setErro('Senha incorreta. Verifique a senha informada pelo responsável.');
      return;
    }

    const payload: SessaoUsuario = {
      nome: nomeLimpo,
      unidade: unidadeLimpa || crpaf,
      municipio_informado: municipioLimpo,
      uf_informada: ufLimpa,
      crpaf_escolhida: crpaf,
      cidade_ip: geoInfo?.cidade || '-',
      estado_ip: geoInfo?.estado || '-',
      pais_ip: geoInfo?.pais || '-',
      navegador: navigator.userAgent.slice(0, 140),
      pagina: window.location.href,
    };

    await registrarAcessoPlanilha(payload);
    sessionStorage.setItem(CONFIG_ACESSO.SESSION_STORAGE_KEY, JSON.stringify(payload));
    onAutenticado(payload);
  }

  return (
    <div className="gate-backdrop">
      <div className="gate-card">
        <div className="gate-header">
          <div className="gate-badge">PAF / Anvisa • Acesso Restrito</div>
          <h1>PAF em rede — Monte o organograma da sua regional</h1>
          <p>
            Identifique-se e escolha a Sede ou a sua CRPAF para abrir o organograma montado na
            Proposta da Base e testar ajustes nas funções e unidades.
          </p>
        </div>

        <div className="gate-body">
          {erro && (
            <div className="gate-erro" role="alert">
              {erro}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="on">
            <div className="gate-field">
              <label htmlFor="nome">Nome completo *</label>
              <input
                id="nome"
                name="nome"
                type="text"
                required
                minLength={3}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Maria Silva"
              />
            </div>

            <div className="gate-field-row">
              <div className="gate-field">
                <label htmlFor="municipio">Município *</label>
                <input
                  id="municipio"
                  name="municipio"
                  type="text"
                  required
                  minLength={2}
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                  placeholder="Ex.: Rio Grande"
                />
              </div>

              <div className="gate-field">
                <label htmlFor="uf">Estado (UF) *</label>
                <select
                  id="uf"
                  name="uf"
                  required
                  value={uf}
                  onChange={(e) => handleUfChange(e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {UFS_BRASIL.map((item) => (
                    <option key={item.sigla} value={item.sigla}>
                      {item.sigla} — {item.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="gate-field">
              <label>Escolha a Sede ou a CRPAF para montar *</label>
              <div
                className="crpaf-selector-grid"
                role="radiogroup"
                aria-label="Escolha a Sede ou a CRPAF"
              >
                {OPCOES_CRPAF.map((op) => {
                  const selecionada = crpaf === op.id;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      role="radio"
                      aria-checked={selecionada}
                      className={`crpaf-option ${op.id === 'SEDE' ? 'opcao-sede' : ''} ${selecionada ? 'selecionada' : ''}`}
                      onClick={() => setCrpaf(op.id)}
                    >
                      <span className="crpaf-option-id">{op.id === 'SEDE' ? 'SEDE' : op.id}</span>
                      <span className="crpaf-option-nome">{op.nome}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="gate-field">
              <label htmlFor="unidade">Unidade / Setor (opcional)</label>
              <input
                id="unidade"
                name="unidade"
                type="text"
                value={unidade}
                onChange={(e) => setUnidade(e.target.value)}
                placeholder="Ex.: CRPAF-Sul, CVPAF-RS, GGPAF"
              />
            </div>

            <div className="gate-field">
              <label htmlFor="senha">Senha de acesso *</label>
              <input
                id="senha"
                name="senha"
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite a senha informada"
              />
              <div className="gate-hint">{geoHint}</div>
            </div>

            <button className="gate-btn" type="submit" disabled={carregando}>
              {carregando
                ? 'Validando acesso...'
                : crpaf
                  ? `Entrar e abrir ${crpaf}`
                  : 'Entrar e abrir organograma'}
            </button>
          </form>

          <div className="gate-aviso-lgpd">
            Ao acessar, seu nome, município/UF, unidade informada e horário de acesso serão
            registrados na planilha de controle do responsável pelo estudo.
          </div>
        </div>
      </div>
    </div>
  );
}
