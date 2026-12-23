import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, Pressable, ScrollView, StyleSheet, Text, TextInput,
  useWindowDimensions, View,
} from 'react-native';
import { ENSINAMENTOS, PLANO_LEITURA, TEMAS, VERSICULOS, versiculoDoDia, Versiculo } from './src/data';

const AZUL = '#0B4F9E';
const AZUL_ESCURO = '#083A75';
const AZUL_CLARO = '#E3EEFA';
const BRANCO = '#FFFFFF';
const PRETO = '#000000';

// Checkout do plano Pro: a confirmar por Francis (não inventar link).
const CHECKOUT_PRO = '';

type Aba = 'inicio' | 'ensinamentos' | 'versiculos' | 'plano' | 'favoritos' | 'pro';

const ABAS: { id: Aba; rotulo: string; icone: string }[] = [
  { id: 'inicio', rotulo: 'Início', icone: '☀' },
  { id: 'ensinamentos', rotulo: 'Ensinar', icone: '✦' },
  { id: 'versiculos', rotulo: 'Versículos', icone: '✝' },
  { id: 'plano', rotulo: 'Plano', icone: '▦' },
  { id: 'favoritos', rotulo: 'Favoritos', icone: '♥' },
  { id: 'pro', rotulo: 'Pro', icone: '★' },
];

export default function App() {
  const { width } = useWindowDimensions();
  // Responsivo: Moto G23 (~360dp) até tablets. Escala suave de fonte e largura máxima.
  const escala = Math.min(1.25, Math.max(0.92, width / 390));
  const colunas = width >= 900 ? 3 : width >= 600 ? 2 : 1;
  const larguraConteudo = Math.min(width, 980);
  const f = (n: number) => Math.round(n * escala);

  const [aba, setAba] = useState<Aba>('inicio');
  const [tema, setTema] = useState<string>('Todos');
  const [busca, setBusca] = useState('');
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [diasLidos, setDiasLidos] = useState<number[]>([]);
  const [aberto, setAberto] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const fav = await AsyncStorage.getItem('ceu-favoritos');
        const dias = await AsyncStorage.getItem('ceu-plano');
        if (fav) setFavoritos(JSON.parse(fav));
        if (dias) setDiasLidos(JSON.parse(dias));
      } catch { /* offline: começa vazio */ }
    })();
  }, []);

  const alternarFavorito = async (id: string) => {
    const novo = favoritos.includes(id) ? favoritos.filter((x) => x !== id) : [...favoritos, id];
    setFavoritos(novo);
    try { await AsyncStorage.setItem('ceu-favoritos', JSON.stringify(novo)); } catch {}
  };

  const alternarDia = async (dia: number) => {
    const novo = diasLidos.includes(dia) ? diasLidos.filter((x) => x !== dia) : [...diasLidos, dia];
    setDiasLidos(novo);
    try { await AsyncStorage.setItem('ceu-plano', JSON.stringify(novo)); } catch {}
  };

  const hoje = useMemo(() => versiculoDoDia(), []);
  const filtrados = VERSICULOS.filter((v) =>
    (tema === 'Todos' || v.tema === tema) &&
    (busca.trim() === '' || `${v.referencia} ${v.tema} ${v.resumo}`.toLowerCase().includes(busca.toLowerCase())),
  );
  const favVersiculos = VERSICULOS.filter((v) => favoritos.includes(v.id));
  const progresso = Math.round((diasLidos.length / PLANO_LEITURA.length) * 100);

  const cartaoVersiculo = (v: Versiculo) => (
    <View key={v.id} style={[s.cartao, { width: colunas === 1 ? '100%' : `${100 / colunas - 2}%` }]}>
      <View style={s.linhaTopo}>
        <Text style={[s.referencia, { fontSize: f(17) }]}>{v.referencia}</Text>
        <Pressable onPress={() => alternarFavorito(v.id)} hitSlop={10} accessibilityLabel="Favoritar">
          <Text style={{ fontSize: f(22), color: favoritos.includes(v.id) ? AZUL : '#9DB8D6', fontWeight: '900' }}>
            {favoritos.includes(v.id) ? '♥' : '♡'}
          </Text>
        </Pressable>
      </View>
      <Text style={[s.seloTema, { fontSize: f(12) }]}>{v.tema}</Text>
      <Text style={[s.texto, { fontSize: f(16), lineHeight: f(23) }]}>{v.resumo}</Text>
      <Pressable onPress={() => setAberto(aberto === v.id ? null : v.id)}>
        <Text style={[s.linkExplicacao, { fontSize: f(15) }]}>
          {aberto === v.id ? 'Fechar explicação ▲' : 'Ver explicação ▼'}
        </Text>
      </Pressable>
      {aberto === v.id && (
        <View style={s.caixaExplicacao}>
          <Text style={[s.rotulo, { fontSize: f(13) }]}>O QUE SIGNIFICA</Text>
          <Text style={[s.texto, { fontSize: f(15), lineHeight: f(22) }]}>{v.explicacao}</Text>
          <Text style={[s.rotulo, { fontSize: f(13), marginTop: 10 }]}>PARA VIVER HOJE</Text>
          <Text style={[s.texto, { fontSize: f(15), lineHeight: f(22) }]}>{v.aplicacao}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={s.raiz}>
      <StatusBar style="light" />
      <View style={s.cabecalho}>
        <Text style={[s.tituloApp, { fontSize: f(28) }]}>✝ Céu da Palavra</Text>
        <Text style={[s.subtitulo, { fontSize: f(14) }]}>Ensinamentos da Bíblia, explicados de forma simples</Text>
      </View>

      <ScrollView contentContainerStyle={[s.conteudo, { width: larguraConteudo, alignSelf: 'center' }]}>
        {aba === 'inicio' && (
          <>
            <View style={s.destaque}>
              <Text style={[s.rotuloBranco, { fontSize: f(13) }]}>VERSÍCULO DO DIA</Text>
              <Text style={[s.destaqueRef, { fontSize: f(22) }]}>{hoje.referencia}</Text>
              <Text style={[s.destaqueTexto, { fontSize: f(18), lineHeight: f(26) }]}>{hoje.resumo}</Text>
              <Text style={[s.destaqueExp, { fontSize: f(15), lineHeight: f(22) }]}>{hoje.explicacao}</Text>
              <Pressable style={s.botaoBranco} onPress={() => alternarFavorito(hoje.id)}>
                <Text style={[s.botaoBrancoTexto, { fontSize: f(15) }]}>
                  {favoritos.includes(hoje.id) ? '♥ Salvo nos favoritos' : '♡ Salvar nos favoritos'}
                </Text>
              </Pressable>
            </View>

            <Text style={[s.tituloSecao, { fontSize: f(20) }]}>Comece por aqui</Text>
            <View style={s.gradeBotoes}>
              {([
                ['ensinamentos', '✦ Ensinamentos por tema'],
                ['versiculos', '✝ Versículos explicados'],
                ['plano', `▦ Plano de leitura (${progresso}%)`],
                ['pro', '★ Pro vitalício R$ 19,90'],
              ] as [Aba, string][]).map(([destino, rotulo]) => (
                <Pressable key={destino} style={s.botaoGrade} onPress={() => setAba(destino)}>
                  <Text style={[s.botaoGradeTexto, { fontSize: f(16) }]}>{rotulo}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={[s.rodape, { fontSize: f(13) }]}>Céu da Palavra • por Francis da Silva</Text>
          </>
        )}

        {aba === 'ensinamentos' && (
          <>
            <Text style={[s.tituloSecao, { fontSize: f(20) }]}>Ensinamentos da Bíblia</Text>
            <View style={s.grade}>
              {ENSINAMENTOS.map((e) => (
                <View key={e.tema} style={[s.cartao, { width: colunas === 1 ? '100%' : `${100 / colunas - 2}%` }]}>
                  <Text style={[s.seloTema, { fontSize: f(12) }]}>{e.tema}</Text>
                  <Text style={[s.referencia, { fontSize: f(17), marginVertical: 6 }]}>{e.titulo}</Text>
                  <Text style={[s.texto, { fontSize: f(15), lineHeight: f(22) }]}>{e.texto}</Text>
                  <Pressable onPress={() => { setTema(e.tema); setAba('versiculos'); }}>
                    <Text style={[s.linkExplicacao, { fontSize: f(15) }]}>Ver versículos de {e.tema} →</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </>
        )}

        {aba === 'versiculos' && (
          <>
            <Text style={[s.tituloSecao, { fontSize: f(20) }]}>Versículos explicados</Text>
            <TextInput
              style={[s.busca, { fontSize: f(16) }]}
              placeholder="Buscar: fé, Salmos, ansiedade..."
              placeholderTextColor="#5B7CA3"
              value={busca}
              onChangeText={setBusca}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {['Todos', ...TEMAS].map((t) => (
                <Pressable key={t} onPress={() => setTema(t)}
                  style={[s.chip, tema === t && s.chipAtivo]}>
                  <Text style={[s.chipTexto, { fontSize: f(14) }, tema === t && { color: BRANCO }]}>{t}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={s.grade}>{filtrados.map(cartaoVersiculo)}</View>
            {filtrados.length === 0 && (
              <Text style={[s.texto, { fontSize: f(16), textAlign: 'center', marginTop: 24 }]}>
                Nenhum versículo encontrado. Tente outra busca.
              </Text>
            )}
          </>
        )}

        {aba === 'plano' && (
          <>
            <Text style={[s.tituloSecao, { fontSize: f(20) }]}>Plano de leitura — 30 dias</Text>
            <View style={s.barraFundo}>
              <View style={[s.barraProgresso, { width: `${progresso}%` }]} />
            </View>
            <Text style={[s.texto, { fontSize: f(15), marginBottom: 14 }]}>
              {diasLidos.length} de {PLANO_LEITURA.length} dias concluídos ({progresso}%)
            </Text>
            {PLANO_LEITURA.map((d) => {
              const lido = diasLidos.includes(d.dia);
              return (
                <Pressable key={d.dia} style={[s.diaLinha, lido && s.diaLido]} onPress={() => alternarDia(d.dia)}>
                  <Text style={{ fontSize: f(24), color: AZUL, fontWeight: '900' }}>{lido ? '☑' : '☐'}</Text>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[s.referencia, { fontSize: f(16) }]}>Dia {d.dia} — {d.titulo}</Text>
                    <Text style={[s.texto, { fontSize: f(15) }]}>Leia: {d.leitura}</Text>
                    <Text style={[s.textoSuave, { fontSize: f(14) }]}>{d.foco}</Text>
                  </View>
                </Pressable>
              );
            })}
          </>
        )}

        {aba === 'favoritos' && (
          <>
            <Text style={[s.tituloSecao, { fontSize: f(20) }]}>Meus favoritos (offline)</Text>
            {favVersiculos.length === 0 ? (
              <Text style={[s.texto, { fontSize: f(16), lineHeight: f(24) }]}>
                Você ainda não salvou nenhum versículo. Toque no ♡ de um versículo e ele fica guardado aqui, mesmo sem internet.
              </Text>
            ) : (
              <View style={s.grade}>{favVersiculos.map(cartaoVersiculo)}</View>
            )}
          </>
        )}

        {aba === 'pro' && (
          <View style={s.destaque}>
            <Text style={[s.rotuloBranco, { fontSize: f(13) }]}>CÉU DA PALAVRA PRO</Text>
            <Text style={[s.destaqueRef, { fontSize: f(26) }]}>R$ 19,90 — uma vez, pra sempre</Text>
            <Text style={[s.destaqueTexto, { fontSize: f(16), lineHeight: f(24) }]}>
              Plano vitalício: pagou uma vez, é seu para sempre. Sem mensalidade.
            </Text>
            {[
              'Todos os ensinamentos e versículos explicados, sem limites',
              'Novos estudos e planos de leitura incluídos',
              'Favoritos e progresso salvos no aparelho, offline',
              'Atualizações futuras incluídas no mesmo pagamento',
            ].map((item) => (
              <Text key={item} style={[s.destaqueExp, { fontSize: f(15), lineHeight: f(22), marginTop: 8 }]}>
                ✓ {item}
              </Text>
            ))}
            <Pressable
              style={s.botaoBranco}
              onPress={() => Alert.alert(
                'Céu da Palavra Pro',
                CHECKOUT_PRO
                  ? 'Abrindo o pagamento seguro...'
                  : 'Pagamento em breve. Fale com Francis da Silva para garantir o seu acesso vitalício por R$ 19,90.',
              )}
            >
              <Text style={[s.botaoBrancoTexto, { fontSize: f(17) }]}>QUERO O PRO VITALÍCIO — R$ 19,90</Text>
            </Pressable>
            <Text style={[s.destaqueExp, { fontSize: f(13), marginTop: 12 }]}>
              Pagamento único. Sem assinatura, sem renovação.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={s.barraAbas}>
        {ABAS.map((a) => (
          <Pressable key={a.id} style={s.abaBotao} onPress={() => setAba(a.id)}>
            <Text style={{ fontSize: f(20), color: aba === a.id ? BRANCO : '#B9D2EE', fontWeight: '900' }}>{a.icone}</Text>
            <Text style={{ fontSize: f(11), color: aba === a.id ? BRANCO : '#B9D2EE', fontWeight: '900' }}>{a.rotulo}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: BRANCO },
  cabecalho: { backgroundColor: AZUL, paddingTop: 48, paddingBottom: 16, paddingHorizontal: 20, alignItems: 'center' },
  tituloApp: { color: BRANCO, fontWeight: '900', textAlign: 'center' },
  subtitulo: { color: AZUL_CLARO, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  conteudo: { padding: 16, paddingBottom: 28 },
  destaque: { backgroundColor: AZUL, borderRadius: 18, padding: 20, marginBottom: 20 },
  rotuloBranco: { color: AZUL_CLARO, fontWeight: '900', letterSpacing: 1 },
  destaqueRef: { color: BRANCO, fontWeight: '900', marginVertical: 8 },
  destaqueTexto: { color: BRANCO, fontWeight: '700' },
  destaqueExp: { color: AZUL_CLARO, fontWeight: '700', marginTop: 10 },
  botaoBranco: { backgroundColor: BRANCO, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 18 },
  botaoBrancoTexto: { color: AZUL_ESCURO, fontWeight: '900', textAlign: 'center', paddingHorizontal: 8 },
  tituloSecao: { color: PRETO, fontWeight: '900', marginBottom: 14 },
  gradeBotoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  botaoGrade: { flexGrow: 1, flexBasis: '45%', backgroundColor: AZUL_CLARO, borderRadius: 14, padding: 18, borderWidth: 2, borderColor: AZUL },
  botaoGradeTexto: { color: PRETO, fontWeight: '900' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  cartao: { backgroundColor: BRANCO, borderWidth: 2, borderColor: AZUL_CLARO, borderRadius: 16, padding: 16, marginBottom: 4 },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  referencia: { color: AZUL_ESCURO, fontWeight: '900' },
  seloTema: { color: AZUL, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  texto: { color: PRETO, fontWeight: '700' },
  textoSuave: { color: '#33475E', fontWeight: '700', marginTop: 2 },
  linkExplicacao: { color: AZUL, fontWeight: '900', marginTop: 12 },
  caixaExplicacao: { backgroundColor: AZUL_CLARO, borderRadius: 12, padding: 14, marginTop: 12 },
  rotulo: { color: AZUL_ESCURO, fontWeight: '900', letterSpacing: 0.5, marginBottom: 4 },
  busca: { borderWidth: 2, borderColor: AZUL, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: PRETO, fontWeight: '700', marginBottom: 12, backgroundColor: BRANCO },
  chip: { backgroundColor: AZUL_CLARO, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9, marginRight: 8 },
  chipAtivo: { backgroundColor: AZUL },
  chipTexto: { color: PRETO, fontWeight: '900' },
  barraFundo: { height: 14, backgroundColor: AZUL_CLARO, borderRadius: 999, overflow: 'hidden', marginBottom: 10 },
  barraProgresso: { height: '100%', backgroundColor: AZUL, borderRadius: 999 },
  diaLinha: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: AZUL_CLARO, borderRadius: 14, padding: 14, marginBottom: 10, backgroundColor: BRANCO },
  diaLido: { backgroundColor: AZUL_CLARO, borderColor: AZUL },
  barraAbas: { flexDirection: 'row', backgroundColor: AZUL_ESCURO, paddingVertical: 8, paddingBottom: 14 },
  abaBotao: { flex: 1, alignItems: 'center', gap: 2 },
  rodape: { color: '#5B7CA3', fontWeight: '700', textAlign: 'center', marginTop: 24 },
});
