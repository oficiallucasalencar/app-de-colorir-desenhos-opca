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
  ScrollView
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path } from 'react-native-svg';

const { width } = Dimensions.get('window');
const CANVAS_SIZE = width - 32;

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
      { id: 'orelha_esq', d: 'M 60 120 C 30 50 10 100 50 160 Z', defaultColor: '#FFFFFF', name: 'Orelha Esquerda' },
      { id: 'orelha_dir', d: 'M 240 120 C 270 50 290 100 250 160 Z', defaultColor: '#FFFFFF', name: 'Orelha Direita' },
      { id: 'cabeca', d: 'M 70 140 C 70 60 230 60 230 140 C 240 220 60 220 70 140 Z', defaultColor: '#FFFFFF', name: 'Rosto' },
      { id: 'olho_esq', d: 'M 110 130 A 15 15 0 1 0 110 160 A 15 15 0 1 0 110 130 Z', defaultColor: '#FFFFFF', name: 'Olho Esquerdo' },
      { id: 'olho_dir', d: 'M 190 130 A 15 15 0 1 0 190 160 A 15 15 0 1 0 190 130 Z', defaultColor: '#FFFFFF', name: 'Olho Direito' },
      { id: 'focinho', d: 'M 140 165 L 160 165 L 150 175 Z', defaultColor: '#FFFFFF', name: 'Focinho' },
      { id: 'corpo', d: 'M 90 205 C 80 280 220 280 210 205 Z', defaultColor: '#FFFFFF', name: 'Corpo' }
    ]
  },
  {
    id: '2',
    titulo: 'Casinha da Floresta',
    paths: [
      { id: 'telhado', d: 'M 30 140 L 150 40 L 270 140 Z', defaultColor: '#FFFFFF', name: 'Telhado' },
      { id: 'parede', d: 'M 60 140 L 240 140 L 240 260 L 60 260 Z', defaultColor: '#FFFFFF', name: 'Parede' },
      { id: 'porta', d: 'M 120 190 L 180 190 L 180 260 L 120 260 Z', defaultColor: '#FFFFFF', name: 'Porta' },
      { id: 'janela', d: 'M 80 160 L 110 160 L 110 190 L 80 190 Z', defaultColor: '#FFFFFF', name: 'Janela' },
      { id: 'sol', d: 'M 240 50 A 25 25 0 1 0 240 100 A 25 25 0 1 0 240 50 Z', defaultColor: '#FFFFFF', name: 'Sol' }
    ]
  },
  {
    id: '3',
    titulo: 'Foguete Espacial',
    paths: [
      { id: 'corpo_foguete', d: 'M 110 200 C 110 90 150 30 150 30 C 150 30 190 90 190 200 Z', defaultColor: '#FFFFFF', name: 'Foguete' },
      { id: 'asa_esq', d: 'M 110 170 L 60 230 L 110 220 Z', defaultColor: '#FFFFFF', name: 'Asa Esquerda' },
      { id: 'asa_dir', d: 'M 190 170 L 240 230 L 190 220 Z', defaultColor: '#FFFFFF', name: 'Asa Direita' },
      { id: 'janela_foguete', d: 'M 130 100 A 20 20 0 1 0 130 140 A 20 20 0 1 0 130 100 Z', defaultColor: '#FFFFFF', name: 'Escotilha' },
      { id: 'fogo', d: 'M 130 220 L 150 270 L 170 220 Z', defaultColor: '#FFFFFF', name: 'Chama' }
    ]
  },
  {
    titulo: 'Paisagem Completa',
    paths: [
      { id: 'gramado', d: 'M 0 230 L 300 230 L 300 300 L 0 300 Z', defaultColor: '#FFFFFF', name: 'Gramado' },
      { id: 'sol', d: 'M 245 55 A 22 22 0 1 0 245 55.1 Z', defaultColor: '#FFFFFF', name: 'Sol' },
      { id: 'casa_parede', d: 'M 40 155 L 145 155 L 145 230 L 40 230 Z', defaultColor: '#FFFFFF', name: 'Fachada da Casa' },
      { id: 'casa_telhado', d: 'M 30 155 L 92 105 L 155 155 Z', defaultColor: '#FFFFFF', name: 'Telhado' },
      { id: 'casa_porta', d: 'M 80 185 L 105 185 L 105 230 L 80 230 Z', defaultColor: '#FFFFFF', name: 'Porta' },
      { id: 'casa_janela', d: 'M 52 172 L 70 172 L 70 192 L 52 192 Z', defaultColor: '#FFFFFF', name: 'Janela' },
      { id: 'carro_corpo', d: 'M 165 212 L 265 212 L 265 236 L 165 236 Z', defaultColor: '#FFFFFF', name: 'Carroceria' },
      { id: 'carro_teto', d: 'M 185 192 L 240 192 L 252 212 L 175 212 Z', defaultColor: '#FFFFFF', name: 'Teto do Carro' },
      { id: 'roda_esq', d: 'M 188 236 A 12 12 0 1 0 188 236.1 Z', defaultColor: '#FFFFFF', name: 'Roda Esquerda' },
      { id: 'roda_dir', d: 'M 244 236 A 12 12 0 1 0 244 236.1 Z', defaultColor: '#FFFFFF', name: 'Roda Direita' },
      { id: 'arvore_tronco', d: 'M 268 185 L 282 185 L 282 230 L 268 230 Z', defaultColor: '#FFFFFF', name: 'Tronco' },
      { id: 'arvore_copa', d: 'M 275 142 A 26 26 0 1 0 275 142.1 Z', defaultColor: '#FFFFFF', name: 'Copa da Arvore' }
    ]
  }
];

export default function App() {
  const [selectedDesenhoIndex, setSelectedDesenhoIndex] = useState(0);
  const [corSelecionada, setCorSelecionada] = useState(PALETTE[0]);
  const [coresPartes, setCoresPartes] = useState({});
  const [historico, setHistorico] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isCarregando, setIsCarregando] = useState(false);

  const desenhoAtual = DESENHOS[selectedDesenhoIndex];

  useEffect(() => {
    carregarProgresso();
  }, [selectedDesenhoIndex]);

  const carregarProgresso = async () => {
    try {
      setIsCarregando(true);
      setErrorMessage('');
      const jsonValue = await AsyncStorage.getItem(`@colorir_art_${desenhoAtual.id}`);
      if (jsonValue != null) {
        setCoresPartes(JSON.parse(jsonValue));
      } else {
        const initialMap = {};
        desenhoAtual.paths.forEach(p => {
          initialMap[p.id] = p.defaultColor;
        });
        setCoresPartes(initialMap);
      }
      setHistorico([]);
    } catch (e) {
      setErrorMessage('Erro ao carregar seu desenho salvo.');
    } finally {
      setIsCarregando(false);
    }
  };

  const salvarProgresso = async (novasCores) => {
    try {
      const jsonValue = JSON.stringify(novasCores);
      await AsyncStorage.setItem(`@colorir_art_${desenhoAtual.id}`, jsonValue);
    } catch (e) {
      setErrorMessage('Falha ao salvar progresso automaticamente.');
    }
  };

  const handleColorirParte = (parteId) => {
    setErrorMessage('');
    const corAntiga = coresPartes[parteId] || '#FFFFFF';
    if (corAntiga === corSelecionada) return;

    setHistorico(prev => [...prev, coresPartes]);
    const novasCores = { ...coresPartes, [parteId]: corSelecionada };
    setCoresPartes(novasCores);
    salvarProgresso(novasCores);
  };

  const handleDesfazer = () => {
    if (historico.length === 0) return;
    const estadoAnterior = historico[historico.length - 1];
    setHistorico(prev => prev.slice(0, prev.length - 1));
    setCoresPartes(estadoAnterior);
    salvarProgresso(estadoAnterior);
  };

  const handleLimpar = () => {
    Alert.alert(
      'Recomeçar Desenho',
      'Deseja limpar todas as cores deste desenho?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: () => {
            setHistorico(prev => [...prev, coresPartes]);
            const resetMap = {};
            desenhoAtual.paths.forEach(p => {
              resetMap[p.id] = p.defaultColor;
            });
            setCoresPartes(resetMap);
            salvarProgresso(resetMap);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Colorir Criativo</Text>
        <TouchableOpacity style={styles.btnUndo} onPress={handleDesfazer} disabled={historico.length === 0}>
          <Ionicons name="undo-back" size={24} color={historico.length > 0 ? "#007AFF" : "#CCC"} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnClear} onPress={handleLimpar}>
          <Ionicons name="trash-outline" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      {/* Banner de Erro */}
      {errorMessage !== '' && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      {/* Seletor de Desenhos */}
      <View style={styles.selectorContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorList}>
          {DESENHOS.map((d, index) => (
            <TouchableOpacity
              key={d.id}
              style={[styles.selectorItem, index === selectedDesenhoIndex && styles.selectorItemActive]}
              onPress={() => setSelectedDesenhoIndex(index)}
            >
              <Text style={[styles.selectorText, index === selectedDesenhoIndex && styles.selectorTextActive]}>
                {d.titulo}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tela de Desenho (Canvas SVG) */}
      <View style={styles.canvasContainer}>
        <Svg height={CANVAS_SIZE} width={CANVAS_SIZE} viewBox="0 0 300 300">
          {desenhoAtual.paths.map((item) => {
            const currentFill = coresPartes[item.id] || item.defaultColor;
            return (
              <Path
                key={item.id}
                d={item.d}
                fill={currentFill}
                stroke="#1A1A1A"
                strokeWidth="4"
                strokeLinejoin="round"
                strokeLinecap="round"
                onPress={() => handleColorirParte(item.id)}
              />
            );
          })}
        </Svg>
      </View>

      {/* Paleta de Cores */}
      <View style={styles.paletteSection}>
        <Text style={styles.paletteTitle}>Escolha uma cor:</Text>
        <FlatList
          data={PALETTE}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.paletteList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.colorCircle,
                { backgroundColor: item },
                corSelecionada === item && styles.colorCircleSelected
              ]}
              onPress={() => setCorSelecionada(item)}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingTop: 40
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50'
  },
  btnUndo: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#EAEAEA'
  },
  btnClear: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FDE8E8'
  },
  errorContainer: {
    backgroundColor: '#FFD2D2',
    padding: 10,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8
  },
  errorText: {
    color: '#D8000C',
    textAlign: 'center',
    fontWeight: '600'
  },
  selectorContainer: {
    maxHeight: 50,
    marginBottom: 10
  },
  selectorList: {
    paddingHorizontal: 16,
    alignItems: 'center'
  },
  selectorItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E0E6ED',
    marginRight: 10
  },
  selectorItemActive: {
    backgroundColor: '#007AFF'
  },
  selectorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568'
  },
  selectorTextActive: {
    color: '#FFFFFF'
  },
  canvasContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  paletteSection: {
    marginTop: 'auto',
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 5
  },
  paletteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7F8C8D',
    marginLeft: 20,
    marginBottom: 10
  },
  paletteList: {
    paddingHorizontal: 15
  },
  colorCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginHorizontal: 6,
    borderWidth: 2,
    borderColor: '#E2E8F0'
  },
  colorCircleSelected: {
    borderWidth: 4,
    borderColor: '#2C3E50',
    transform: [{ scale: 1.15 }]
  }
});
