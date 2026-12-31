import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Alert,
  ScrollView,
  Modal
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path, Circle, Rect, Polygon } from 'react-native-svg';

const { width } = Dimensions.get('window');
const CANVAS_SIZE = width - 40;

const PALETTE = [
  '#FF3B30', '#FF9500', '#FFCC00', '#4CD964',
  '#5AC8FA', '#007AFF', '#5856D6', '#FF2D55',
  '#A2845E', '#8E8E93', '#FFFFFF', '#000000'
];

const DESENHOS = [
  {
    id: '1',
    titulo: 'Gatinho Fofo',
    paths: [
      { id: 'p1', d: 'M 100 120 C 60 40, 20 100, 60 180 Z', initialFill: '#FFFFFF', name: 'Orelha Esquerda' },
      { id: 'p2', d: 'M 200 120 C 240 40, 280 100, 240 180 Z', initialFill: '#FFFFFF', name: 'Orelha Direita' },
      { id: 'p3', d: 'M 100 120 C 130 100, 170 100, 200 120 C 250 180, 250 250, 150 270 C 50 250, 50 180, 100 120 Z', initialFill: '#FFFFFF', name: 'Rosto' },
      { id: 'p4', d: 'M 110 170 A 15 15 0 1 0 110 200 A 15 15 0 1 0 110 170 Z', initialFill: '#333333', name: 'Olho Esquerdo' },
      { id: 'p5', d: 'M 190 170 A 15 15 0 1 0 190 200 A 15 15 0 1 0 190 170 Z', initialFill: '#333333', name: 'Olho Direito' },
      { id: 'p6', d: 'M 140 210 L 160 210 L 150 225 Z', initialFill: '#FF2D55', name: 'Focinho' },
      { id: 'p7', d: 'M 150 270 C 100 280, 80 340, 150 340 C 220 340, 200 280, 150 270 Z', initialFill: '#FFFFFF', name: 'Corpo' }
    ]
  },
  {
    id: '2',
    titulo: 'Casinha da Floresta',
    paths: [
      { id: 'p1', d: 'M 50 180 L 150 70 L 250 180 Z', initialFill: '#FFFFFF', name: 'Telhado' },
      { id: 'p2', d: 'M 70 180 L 230 180 L 230 320 L 70 320 Z', initialFill: '#FFFFFF', name: 'Parede' },
      { id: 'p3', d: 'M 125 240 L 175 240 L 175 320 L 125 320 Z', initialFill: '#FFFFFF', name: 'Porta' },
      { id: 'p4', d: 'M 90 210 L 115 210 L 115 235 L 90 235 Z', initialFill: '#FFFFFF', name: 'Janela Esquerda' },
      { id: 'p5', d: 'M 185 210 L 210 210 L 210 235 L 185 235 Z', initialFill: '#FFFFFF', name: 'Janela Direita' }
    ]
  },
  {
    id: '3',
    titulo: 'Foguete Espacial',
    paths: [
      { id: 'p1', d: 'M 150 40 C 100 120, 100 240, 150 280 C 200 240, 200 120, 150 40 Z', initialFill: '#FFFFFF', name: 'Corpo Foguete' },
      { id: 'p2', d: 'M 100 200 L 60 270 L 110 260 Z', initialFill: '#FFFFFF', name: 'Asa Esquerda' },
      { id: 'p3', d: 'M 200 200 L 240 270 L 190 260 Z', initialFill: '#FFFFFF', name: 'Asa Direita' },
      { id: 'p4', d: 'M 130 140 A 20 20 0 1 0 170 140 A 20 20 0 1 0 130 140 Z', initialFill: '#5AC8FA', name: 'Escotilha' },
      { id: 'p5', d: 'M 120 280 L 150 340 L 180 280 Z', initialFill: '#FF9500', name: 'Fogo' }
    ]
  }
];

const STORAGE_KEY = '@desenhos_salvos_app';

export default function App() {
  const [desenhoAtual, setDesenhoAtual] = useState(DESENHOS[0]);
  const [coresPreenchidas, setCoresPreenchidas] = useState({});
  const [corSelecionada, setCorSelecionada] = useState(PALETTE[0]);
  const [historico, setHistorico] = useState([]);
  const [modalGaleria, setModalGaleria] = useState(false);
  const [desenhosSalvos, setDesenhosSalvos] = useState([]);
  const [erroMensagem, setErroMensagem] = useState(null);

  useEffect(() => {
    inicializarDesenho(DESENHOS[0]);
    carregarDesenhosSalvos();
  }, []);

  const inicializarDesenho = (desenho) => {
    try {
      const estadoInicial = {};
      desenho.paths.forEach((p) => {
        estadoInicial[p.id] = p.initialFill;
      });
      setDesenhoAtual(desenho);
      setCoresPreenchidas(estadoInicial);
      setHistorico([]);
      setErroMensagem(null);
    } catch (err) {
      setErroMensagem('Erro ao carregar o desenho selecionado.');
    }
  };

  const handleColorirPath = (pathId) => {
    try {
      const novaCor = corSelecionada;
      if (coresPreenchidas[pathId] === novaCor) return;

      setHistorico((prev) => [...prev, { ...coresPreenchidas }]);
      setCoresPreenchidas((prev) => ({
        ...prev,
        [pathId]: novaCor
      }));
    } catch (err) {
      setErroMensagem('Erro ao aplicar cor no desenho.');
    }
  };

  const handleDesfazer = () => {
    if (historico.length === 0) return;
    const ultimoEstado = historico[historico.length - 1];
    setCoresPreenchidas(ultimoEstado);
    setHistorico((prev) => prev.slice(0, prev.length - 1));
  };

  const handleReiniciar = () => {
    inicializarDesenho(desenhoAtual);
  };

  const carregarDesenhosSalvos = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue != null) {
        setDesenhosSalvos(JSON.parse(jsonValue));
      }
    } catch (e) {
      setErroMensagem('Erro ao carregar galeria salva.');
    }
  };

  const handleSalvarObra = async () => {
    try {
      const novaObra = {
        id: Date.now().toString(),
        desenhoId: desenhoAtual.id,
        titulo: `${desenhoAtual.titulo} (${new Date().toLocaleTimeString().slice(0, 5)})`,
        cores: coresPreenchidas,
        data: new Date().toLocaleDateString('pt-BR')
      };
      const novaLista = [novaObra, ...desenhosSalvos];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(novaLista));
      setDesenhosSalvos(novaLista);
      Alert.alert('Sucesso!', 'Sua obra de arte foi salva na galeria!');
    } catch (e) {
      setErroMensagem('Não foi possível salvar o desenho.');
    }
  };

  const handleCarregarSalvo = (obra) => {
    const modelo = DESENHOS.find((d) => d.id === obra.desenhoId) || DESENHOS[0];
    setDesenhoAtual(modelo);
    setCoresPreenchidas(obra.cores);
    setHistorico([]);
    setModalGaleria(false);
  };

  const handleExcluirSalvo = async (id) => {
    try {
      const novaLista = desenhosSalvos.filter((item) => item.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(novaLista));
      setDesenhosSalvos(novaLista);
    } catch (e) {
      setErroMensagem('Erro ao excluir desenho.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{desenhoAtual.titulo}</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.btnGaleria}
            onPress={() => setModalGaleria(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="images-outline" size={22} color="#FFFFFF" />
            <Text style={styles.btnGaleriaTexto}>Galeria</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Mensagem de Erro */}
      {erroMensagem && (
        <View style={styles.erroBox}>
          <Text style={styles.erroTexto}>{erroMensagem}</Text>
          <TouchableOpacity onPress={() => setErroMensagem(null)}>
            <Ionicons name="close-circle" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      )}

      {/* Seletor de Desenhos */}
      <View style={styles.seletorContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {DESENHOS.map((d) => (
            <TouchableOpacity
              key={d.id}
              style={[
                styles.abaDesenho,
                desenhoAtual.id === d.id && styles.abaDesenhoAtiva
              ]}
              onPress={() => inicializarDesenho(d)}
            >
              <Text style={[
                styles.abaTexto,
                desenhoAtual.id === d.id && styles.abaTextoAtivo
              ]}>
                {d.titulo}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tela de Desenho / Canvas */}
      <View style={styles.canvasContainer}>
        <Svg height={CANVAS_SIZE} width={CANVAS_SIZE} viewBox="0 0 300 360">
          {desenhoAtual.paths.map((p) => (
            <Path
              key={p.id}
              d={p.d}
              fill={coresPreenchidas[p.id] || p.initialFill}
              stroke="#1A1A1A"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              onPress={() => handleColorirPath(p.id)}
            />
          ))}
        </Svg>
      </View>

      {/* Ações / Ferramentas */}
      <View style={styles.ferramentasBar}>
        <TouchableOpacity
          style={[styles.btnAcao, historico.length === 0 && styles.btnDesabilitado]}
          onPress={handleDesfazer}
          disabled={historico.length === 0}
        >
          <Ionicons name="arrow-undo-outline" size={20} color={historico.length > 0 ? "#333" : "#AAA"} />
          <Text style={[styles.btnAcaoTexto, historico.length === 0 && styles.txtDesabilitado]}>Desfazer</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnAcao} onPress={handleReiniciar}>
          <Ionicons name="refresh-outline" size={20} color="#333" />
          <Text style={styles.btnAcaoTexto}>Limpar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnSalvar} onPress={handleSalvarObra}>
          <Ionicons name="save-outline" size={20} color="#FFF" />
          <Text style={styles.btnSalvarTexto}>Salvar</Text>
        </TouchableOpacity>
      </View>

      {/* Paleta de Cores */}
      <View style={styles.paletaContainer}>
        <Text style={styles.paletaTitulo}>Escolha uma cor:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.paletaList}>
          {PALETTE.map((cor, idx) => (
            <TouchableOpacity
              key={idx}
              style={[
                styles.corItem,
                { backgroundColor: cor },
                corSelecionada === cor && styles.corSelecionada
              ]}
              onPress={() => setCorSelecionada(cor)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Modal de Desenhos Salvos */}
      <Modal
        visible={modalGaleria}
        animationType="slide"
        onRequestClose={() => setModalGaleria(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitulo}>Galeria de Desenhos</Text>
            <TouchableOpacity onPress={() => setModalGaleria(false)}>
              <Ionicons name="close-circle-outline" size={30} color="#333" />
            </TouchableOpacity>
          </View>

          {desenhosSalvos.length === 0 ? (
            <View style={styles.vazioContainer}>
              <Ionicons name="color-palette-outline" size={60} color="#CCC" />
              <Text style={styles.vazioTexto}>Nenhum desenho salvo ainda.</Text>
              <Text style={styles.vazioSubtexto}>Crie obras incríveis e clique em Salvar!</Text>
            </View>
          ) : (
            <FlatList
              data={desenhosSalvos}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.galeriaCard}>
                  <View style={styles.galeriaInfo}>
                    <Text style={styles.galeriaCardTitulo}>{item.titulo}</Text>
                    <Text style={styles.galeriaCardData}>{item.data}</Text>
                  </View>
                  <View style={styles.galeriaAcoes}>
                    <TouchableOpacity
                      style={styles.btnGaleriaCarregar}
                      onPress={() => handleCarregarSalvo(item)}
                    >
                      <Ionicons name="open-outline" size={18} color="#FFF" />
                      <Text style={styles.btnGaleriaTextoCard}>Abrir</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.btnGaleriaExcluir}
                      onPress={() => handleExcluirSalvo(item.id)}
                    >
                      <Ionicons name="trash-outline" size={18} color="#FF3B30" />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E9F0'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E3440'
  },
  headerButtons: {
    flexDirection: 'row'
  },
  btnGaleria: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#5E81AC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  btnGaleriaTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 14
  },
  erroBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFB3B3'
  },
  erroTexto: {
    color: '#D8000C',
    fontSize: 14,
    flex: 1
  },
  seletorContainer: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF'
  },
  abaDesenho: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ECEFF4',
    marginRight: 10
  },
  abaDesenhoAtiva: {
    backgroundColor: '#88C0D0'
  },
  abaTexto: {
    color: '#4C566A',
    fontWeight: '600'
  },
  abaTextoAtivo: {
    color: '#FFFFFF'
  },
  canvasContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 15,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  ferramentasBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15
  },
  btnAcao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5E9F0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8
  },
  btnAcaoTexto: {
    marginLeft: 6,
    fontWeight: '600',
    color: '#3B4252'
  },
  btnDesabilitado: {
    backgroundColor: '#F0F0F0'
  },
  txtDesabilitado: {
    color: '#AAA'
  },
  btnSalvar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#A3BE8C',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8
  },
  btnSalvarTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 6
  },
  paletaContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 5
  },
  paletaTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4C566A',
    marginBottom: 10
  },
  paletaList: {
    alignItems: 'center'
  },
  corItem: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#D8DEE9'
  },
  corSelecionada: {
    borderColor: '#2E3440',
    borderWidth: 3,
    transform: [{ scale: 1.15 }]
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E9F0',
    paddingBottom: 10
  },
  modalTitulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E3440'
  },
  vazioContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  vazioTexto: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4C566A',
    marginTop: 15
  },
  vazioSubtexto: {
    fontSize: 14,
    color: '#D8DEE9',
    marginTop: 5
  },
  galeriaCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2
  },
  galeriaInfo: {
    flex: 1
  },
  galeriaCardTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E3440'
  },
  galeriaCardData: {
    fontSize: 12,
    color: '#4C566A',
    marginTop: 4
  },
  galeriaAcoes: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  btnGaleriaCarregar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#5E81AC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8
  },
  btnGaleriaTextoCard: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4
  },
  btnGaleriaExcluir: {
    padding: 6
  }
});
