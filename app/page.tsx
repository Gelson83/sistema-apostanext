"use client";

import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Types
interface BettingOption {
  id: number;
  name: string;
  odd: number;
  bookmaker?: string;
}

interface BetHistory {
  id: string;
  date: string;
  totalBet: number;
  options: BettingOption[];
  strategy: string;
  result?: string;
  profit?: number;
  won?: boolean;
}

interface ArbitrageOpportunity {
  profit: number;
  percentage: number;
  options: BettingOption[];
}

const BettingSystemAdvanced = () => {
  // Estados principais
  const [totalBet, setTotalBet] = useState(1000);
  const [numberOfOptions, setNumberOfOptions] = useState(3);
  const [options, setOptions] = useState<BettingOption[]>([
    { id: 1, name: 'ODD1', odd: 2, bookmaker: 'Premier Bet' },
    { id: 2, name: 'ODD2', odd: 3, bookmaker: 'Premier Bet' },
    { id: 3, name: 'ODD3', odd: 4, bookmaker: 'Premier Bet' }
  ]);

  // Estados de funcionalidades avançadas
  const [betHistory, setBetHistory] = useState<BetHistory[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState('RECOMMENDED');
  const [activeTab, setActiveTab] = useState<'calculator' | 'history' | 'analytics' | 'arbitrage'>('calculator');
  const [selectedBookmaker, setSelectedBookmaker] = useState('Premier Bet');
  const [showSimulator, setShowSimulator] = useState(false);
  const [simulationResults, setSimulationResults] = useState<any[]>([]);
  const [bankroll, setBankroll] = useState(10000);
  const [riskTolerance, setRiskTolerance] = useState(5); // % do bankroll
  const [targetProfit, setTargetProfit] = useState(1000);

  // Cálculos avançados
  const calculateKellyStake = (odd: number, estimatedProbability: number) => {
    const q = 1 - estimatedProbability;
    const b = odd - 1;
    const kellyFraction = (estimatedProbability * b - q) / b;
    return Math.max(0, kellyFraction);
  };

  const calculateExpectedValue = (odd: number, probability: number, stake: number) => {
    const winAmount = stake * odd;
    const loseAmount = stake;
    return (probability * winAmount) - ((1 - probability) * loseAmount);
  };

  const calculateValueBet = (odd: number, fairOdd: number) => {
    const impliedProb = 1 / odd;
    const fairProb = 1 / fairOdd;
    const edge = fairProb - impliedProb;
    return edge > 0 ? edge : 0;
  };

  const calculateS = () => {
    return options.reduce((sum, option) => sum + (1 / option.odd), 0);
  };

  const calculateOptimalDistribution = () => {
    const S = calculateS();
    const R = totalBet / S;
    
    const bets: Record<number, number> = {};
    const returns: Record<number, number> = {};
    const profits: Record<number, number> = {};
    const profitPercent: Record<number, number> = {};
    
    options.forEach(option => {
      bets[option.id] = R / option.odd;
      returns[option.id] = bets[option.id] * option.odd;
      profits[option.id] = returns[option.id] - totalBet;
      profitPercent[option.id] = (profits[option.id] / totalBet) * 100;
    });
    
    return { S, R, bets, returns, profits, profitPercent };
  };

  const calculateEqualDistribution = () => {
    const equalBet = totalBet / numberOfOptions;
    
    const bets: Record<number, number> = {};
    const returns: Record<number, number> = {};
    const profits: Record<number, number> = {};
    const profitPercent: Record<number, number> = {};
    
    options.forEach(option => {
      bets[option.id] = equalBet;
      returns[option.id] = equalBet * option.odd;
      profits[option.id] = returns[option.id] - totalBet;
      profitPercent[option.id] = (profits[option.id] / totalBet) * 100;
    });
    
    return { bets, returns, profits, profitPercent };
  };

  // Nova função para analisar e recomendar qual distribuição seguir
  const analyzeBestDistribution = () => {
    const optimal = calculateOptimalDistribution();
    const equal = calculateEqualDistribution();
    
    const analysis = {
      factors: {
        arbitrage: optimal.S < 1,
        profitVariance: 0,
        riskLevel: '',
        profitStability: 0,
        easeOfImplementation: 0
      },
      scores: {
        optimal: 0,
        equal: 0
      },
      recommendation: '',
      reasoning: []
    };

    // Fator 1: Arbitragem
    if (optimal.S < 1) {
      analysis.factors.arbitrage = true;
      analysis.scores.optimal += 30;
      analysis.reasoning.push('✅ DISTRIBUIÇÃO ÓTIMA: Garante lucro em qualquer cenário (arbitragem detectada)');
    }

    // Fator 2: Variância de lucro
    const optimalProfits = Object.values(optimal.profits);
    const equalProfits = Object.values(equal.profits);
    
    const optimalMinProfit = Math.min(...optimalProfits);
    const optimalMaxProfit = Math.max(...optimalProfits);
    const equalMinProfit = Math.min(...equalProfits);
    const equalMaxProfit = Math.max(...equalProfits);
    
    analysis.factors.profitVariance = {
      optimal: optimalMaxProfit - optimalMinProfit,
      equal: equalMaxProfit - equalMinProfit
    };

    // Menor variância é melhor (mais previsível)
    if (analysis.factors.profitVariance.optimal < analysis.factors.profitVariance.equal) {
      analysis.scores.optimal += 20;
      analysis.reasoning.push('📊 DISTRIBUIÇÃO ÓTIMA: Lucros mais consistentes entre diferentes resultados');
    } else {
      analysis.scores.equal += 20;
      analysis.reasoning.push('📊 DISTRIBUIÇÃO IGUAL: Maior potencial de lucro em alguns cenários');
    }

    // Fator 3: Nível de risco
    const allOptimalPositive = optimalProfits.every(p => p > 0);
    const anyOptimalNegative = optimalProfits.some(p => p < 0);
    const anyEqualNegative = equalProfits.some(p => p < 0);

    if (allOptimalPositive) {
      analysis.factors.riskLevel = 'BAIXO';
      analysis.scores.optimal += 25;
      analysis.reasoning.push('🛡️ DISTRIBUIÇÃO ÓTIMA: Risco mínimo - lucro garantido em todos os cenários');
    } else if (anyOptimalNegative && !anyEqualNegative) {
      analysis.factors.riskLevel = 'ALTO';
      analysis.scores.equal += 25;
      analysis.reasoning.push('🛡️ DISTRIBUIÇÃO IGUAL: Mais segura - evita prejuízos em alguns cenários');
    }

    // Fator 4: Estabilidade do lucro
    const optimalAvgProfit = optimalProfits.reduce((a, b) => a + b, 0) / optimalProfits.length;
    const equalAvgProfit = equalProfits.reduce((a, b) => a + b, 0) / equalProfits.length;
    
    analysis.factors.profitStability = {
      optimal: optimalAvgProfit,
      equal: equalAvgProfit
    };

    if (optimalAvgProfit > equalAvgProfit) {
      analysis.scores.optimal += 15;
      analysis.reasoning.push(`💰 DISTRIBUIÇÃO ÓTIMA: Lucro médio maior (KZ ${optimalAvgProfit.toFixed(2)})`);
    } else {
      analysis.scores.equal += 15;
      analysis.reasoning.push(`💰 DISTRIBUIÇÃO IGUAL: Lucro médio maior (KZ ${equalAvgProfit.toFixed(2)})`);
    }

    // Fator 5: Facilidade de implementação
    analysis.factors.easeOfImplementation = {
      optimal: optimalProfits.length,
      equal: 1 // Sempre fácil
    };
    
    analysis.scores.equal += 10;
    analysis.reasoning.push('⚡ DISTRIBUIÇÃO IGUAL: Mais fácil de calcular e implementar');

    // Determinar recomendação final
    if (analysis.scores.optimal > analysis.scores.equal) {
      analysis.recommendation = 'ÓTIMA';
    } else if (analysis.scores.equal > analysis.scores.equal) {
      analysis.recommendation = 'IGUAL';
    } else {
      analysis.recommendation = 'INDIFERENTE';
    }

    // Adicionar confiança na recomendação
    const totalScore = analysis.scores.optimal + analysis.scores.equal;
    const confidence = Math.max(analysis.scores.optimal, analysis.scores.equal) / totalScore * 100;

    return {
      ...analysis,
      confidence: confidence.toFixed(1),
      optimalScore: analysis.scores.optimal,
      equalScore: analysis.scores.equal
    };
  };

  // Função para calcular ganho potencial
  const calculatePotentialGain = () => {
    const optimal = calculateOptimalDistribution();
    const equal = calculateEqualDistribution();
    
    const optimalProfits = Object.values(optimal.profits);
    const equalProfits = Object.values(equal.profits);
    
    const bestOptimalProfit = Math.max(...optimalProfits);
    const bestEqualProfit = Math.max(...equalProfits);
    const worstOptimalProfit = Math.min(...optimalProfits);
    const worstEqualProfit = Math.min(...equalProfits);
    
    return {
      bestOptimal: bestOptimalProfit,
      bestEqual: bestEqualProfit,
      worstOptimal: worstOptimalProfit,
      worstEqual: worstEqualProfit,
      difference: bestOptimalProfit - bestEqualProfit
    };
  };

  // Simulação Monte Carlo
  const runMonteCarloSimulation = (iterations = 1000) => {
    const results = [];
    const optimal = calculateOptimalDistribution();
    
    for (let i = 0; i < iterations; i++) {
      const randomWinner = Math.floor(Math.random() * options.length);
      const winningOption = options[randomWinner];
      const profit = optimal.profits[winningOption.id];
      
      results.push({
        iteration: i + 1,
        profit: profit,
        cumulative: results.reduce((sum, r) => sum + r.profit, 0) + profit
      });
    }
    
    setSimulationResults(results);
  };

  // Adicionar aposta ao histórico
  const saveBetToHistory = (result?: string, won?: boolean) => {
    const optimal = calculateOptimalDistribution();
    const newBet: BetHistory = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      totalBet,
      options: [...options],
      strategy: selectedStrategy,
      result,
      profit: won ? optimal.profits[options[0].id] : -totalBet,
      won
    };
    
    setBetHistory([newBet, ...betHistory]);
  };

  // Análises do histórico
  const getHistoryAnalytics = () => {
    if (betHistory.length === 0) return null;

    const totalBets = betHistory.length;
    const wonBets = betHistory.filter(b => b.won).length;
    const lostBets = betHistory.filter(b => b.won === false).length;
    const winRate = (wonBets / totalBets) * 100;
    
    const totalInvested = betHistory.reduce((sum, b) => sum + b.totalBet, 0);
    const totalProfit = betHistory.reduce((sum, b) => sum + (b.profit || 0), 0);
    const roi = (totalProfit / totalInvested) * 100;
    
    const avgBet = totalInvested / totalBets;
    const avgProfit = totalProfit / totalBets;
    
    const bestBet = betHistory.reduce((best, current) => 
      (current.profit || 0) > (best.profit || 0) ? current : best
    );
    
    const worstBet = betHistory.reduce((worst, current) => 
      (current.profit || 0) < (worst.profit || 0) ? current : worst
    );

    return {
      totalBets,
      wonBets,
      lostBets,
      winRate,
      totalInvested,
      totalProfit,
      roi,
      avgBet,
      avgProfit,
      bestBet,
      worstBet
    };
  };

  // Detectar arbitragem
  const detectArbitrage = () => {
    const S = calculateS();
    const optimal = calculateOptimalDistribution();
    
    if (S < 1) {
      return {
        exists: true,
        profit: optimal.profits[options[0].id],
        percentage: (optimal.profits[options[0].id] / totalBet) * 100,
        s: S,
        margin: (1 - S) * 100
      };
    }
    
    return { exists: false };
  };

  // Gerenciamento de opções
  const addOption = () => {
    if (numberOfOptions < 10) {
      const newId = options.length + 1;
      setOptions([...options, { 
        id: newId, 
        name: `ODD${newId}`, 
        odd: 2.0,
        bookmaker: selectedBookmaker 
      }]);
      setNumberOfOptions(numberOfOptions + 1);
    }
  };

  const removeOption = (id: number) => {
    if (numberOfOptions > 2) {
      const newOptions = options.filter(option => option.id !== id);
      setOptions(newOptions.map((option, index) => ({
        ...option,
        name: option.name
      })));
      setNumberOfOptions(numberOfOptions - 1);
    }
  };

  const updateOption = (id: number, field: keyof BettingOption, value: any) => {
    setOptions(options.map(option => 
      option.id === id ? { ...option, [field]: value } : option
    ));
  };

  const analytics = getHistoryAnalytics();
  const arbitrage = detectArbitrage();
  const optimal = calculateOptimalDistribution();
  const equal = calculateEqualDistribution();
  const distributionAnalysis = analyzeBestDistribution();
  const potentialGain = calculatePotentialGain();

  // Dados para gráficos
  const profitDistributionData = options.map(opt => ({
    name: opt.name,
    optimal: optimal.profits[opt.id],
    equal: equal.profits[opt.id]
  }));

  const historyChartData = betHistory.slice(0, 10).reverse().map((bet, idx) => ({
    bet: `#${betHistory.length - idx}`,
    profit: bet.profit || 0
  }));

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '30px', marginBottom: '20px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
            🎯 Sistema Avançado de Apostas Desportivas
          </h1>
          <p style={{ color: '#6b7280', fontSize: '18px' }}>
            Análise completa, arbitragem, histórico e simulações
          </p>
          
          {/* Bankroll Info */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '20px' }}>
            <div style={{ background: '#f3f4f6', padding: '15px', borderRadius: '8px' }}>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Bankroll Total</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>
                KZ {bankroll.toLocaleString()}
              </div>
            </div>
            <div style={{ background: '#f3f4f6', padding: '15px', borderRadius: '8px' }}>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Risco Máximo</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>
                {riskTolerance}% (KZ {(bankroll * riskTolerance / 100).toFixed(0)})
              </div>
            </div>
            <div style={{ background: '#f3f4f6', padding: '15px', borderRadius: '8px' }}>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Apostas Recomendadas</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>
                {Math.floor(bankroll / totalBet)}
              </div>
            </div>
            {analytics && (
              <div style={{ background: '#f3f4f6', padding: '15px', borderRadius: '8px' }}>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>ROI Total</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: analytics.roi >= 0 ? '#10b981' : '#ef4444' }}>
                  {analytics.roi.toFixed(2)}%
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          {(['calculator', 'arbitrage', 'history', 'analytics'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1,
                padding: '15px',
                background: activeTab === tab ? 'white' : 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '12px',
                color: activeTab === tab ? '#667eea' : 'white',
                fontWeight: 'bold',
                fontSize: '16px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: activeTab === tab ? '0 10px 30px rgba(0,0,0,0.2)' : 'none'
              }}
            >
              {tab === 'calculator' && '🧮 Calculadora'}
              {tab === 'arbitrage' && '🎯 Arbitragem'}
              {tab === 'history' && '📊 Histórico'}
              {tab === 'analytics' && '📈 Analytics'}
            </button>
          ))}
        </div>

        {/* Calculator Tab */}
        {activeTab === 'calculator' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Left Column */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '30px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>⚙️ Configuração</h2>
              
              {/* Bankroll Management */}
              <div style={{ marginBottom: '20px', padding: '15px', background: '#f9fafb', borderRadius: '8px' }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                  💰 Gestão de Bankroll
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '14px', color: '#6b7280' }}>Bankroll Total (KZ)</label>
                    <input
                      type="number"
                      value={bankroll}
                      onChange={(e) => setBankroll(Number(e.target.value))}
                      style={{ width: '100%', padding: '8px', border: '2px solid #e5e7eb', borderRadius: '6px', marginTop: '5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '14px', color: '#6b7280' }}>Risco Tolerável (%)</label>
                    <input
                      type="number"
                      value={riskTolerance}
                      onChange={(e) => setRiskTolerance(Number(e.target.value))}
                      min="1"
                      max="100"
                      style={{ width: '100%', padding: '8px', border: '2px solid #e5e7eb', borderRadius: '6px', marginTop: '5px' }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: '10px', padding: '10px', background: '#fef3c7', borderRadius: '6px' }}>
                  <strong>💡Critério de Kelly:</strong> Aposte no máximo {riskTolerance}% do bankroll = KZ {(bankroll * riskTolerance / 100).toFixed(2)}
                </div>
              </div>

              {/* Total Bet */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                  💵 Valor Total a Investir
                </label>
                <input
                  type="number"
                  value={totalBet}
                  onChange={(e) => setTotalBet(Number(e.target.value))}
                  style={{ width: '100%', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '16px' }}
                />
                {totalBet > (bankroll * riskTolerance / 100) && (
                  <div style={{ marginTop: '10px', padding: '10px', background: '#fee2e2', borderRadius: '6px', color: '#dc2626' }}>
                    ⚠️ Atenção: Aposta excede o risco tolerável ({riskTolerance}% do bankroll)
                  </div>
                )}
              </div>

              {/* Nova Seção: Recomendação Inteligente */}
              <div style={{ marginTop: '20px', padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '2px solid #3b82f6' }}>
                <h3 style={{ marginBottom: '15px', color: '#1e40af', fontWeight: 'bold' }}>🤖 RECOMENDAÇÃO INTELIGENTE</h3>
                
                <div style={{ 
                  padding: '15px', 
                  background: distributionAnalysis.recommendation === 'ÓTIMA' ? '#d1fae5' : 
                             distributionAnalysis.recommendation === 'IGUAL' ? '#dbeafe' : '#fef3c7',
                  borderRadius: '6px',
                  marginBottom: '15px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ fontSize: '18px' }}>
                        {distributionAnalysis.recommendation === 'ÓTIMA' ? '🏆 USE DISTRIBUIÇÃO ÓTIMA' :
                         distributionAnalysis.recommendation === 'IGUAL' ? '⚖️ USE DISTRIBUIÇÃO IGUAL' :
                         '⚖️ QUALQUER UMA SERVE'}
                      </strong>
                      <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
                        Confiança: {distributionAnalysis.confidence}%
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>Pontuação</div>
                      <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                        {distributionAnalysis.optimalScore} - {distributionAnalysis.equalScore}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Análise Detalhada */}
                <div style={{ marginBottom: '15px' }}>
                  <h4 style={{ marginBottom: '10px', fontSize: '14px', color: '#6b7280' }}>📈 ANÁLISE COMPARATIVA</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ padding: '10px', background: 'white', borderRadius: '6px' }}>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>Melhor Cenário</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#10b981', fontWeight: 'bold' }}>Ótima: KZ {potentialGain.bestOptimal.toFixed(2)}</span>
                        <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>Igual: KZ {potentialGain.bestEqual.toFixed(2)}</span>
                      </div>
                    </div>
                    <div style={{ padding: '10px', background: 'white', borderRadius: '6px' }}>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>Pior Cenário</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#ef4444', fontWeight: 'bold' }}>Ótima: KZ {potentialGain.worstOptimal.toFixed(2)}</span>
                        <span style={{ color: '#ef4444', fontWeight: 'bold' }}>Igual: KZ {potentialGain.worstEqual.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Razões da Recomendação */}
                <div>
                  <h4 style={{ marginBottom: '10px', fontSize: '14px', color: '#6b7280' }}>🎯 POR QUE ESTA RECOMENDAÇÃO?</h4>
                  <div style={{ maxHeight: '200px', overflowY: 'auto', padding: '10px', background: 'white', borderRadius: '6px' }}>
                    {distributionAnalysis.reasoning.map((reason, index) => (
                      <div key={index} style={{ 
                        padding: '8px', 
                        marginBottom: '5px', 
                        background: index % 2 === 0 ? '#f9fafb' : 'white',
                        borderRadius: '4px',
                        fontSize: '13px'
                      }}>
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Regras de Decisão Rápida */}
                <div style={{ marginTop: '15px', padding: '10px', background: '#fef3c7', borderRadius: '6px' }}>
                  <strong>⚡ DECISÃO RÁPIDA:</strong>
                  <div style={{ fontSize: '12px', marginTop: '5px' }}>
                    {optimal.S < 1 ? (
                      <span style={{ color: '#10b981' }}>SEMPRE use Distribuição Ótima quando S {'<'} 1 (arbitragem)</span>
                    ) : potentialGain.worstOptimal < 0 && potentialGain.worstEqual >= 0 ? (
                      <span style={{ color: '#3b82f6' }}>Prefira Distribuição Igual para evitar prejuízos</span>
                    ) : potentialGain.difference > (totalBet * 0.1) ? (
                      <span style={{ color: '#10b981' }}>Prefira Distribuição Ótima para maior lucro potencial</span>
                    ) : (
                      <span style={{ color: '#6b7280' }}>Ambas são boas opções, escolha baseado na sua estratégia</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Options */}
              <div style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <label style={{ fontWeight: 'bold' }}>🎯 Opções ({numberOfOptions})</label>
                  <button
                    onClick={addOption}
                    disabled={numberOfOptions >= 10}
                    style={{
                      padding: '8px 16px',
                      background: numberOfOptions >= 10 ? '#d1d5db' : '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: numberOfOptions >= 10 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    ➕ Adicionar
                  </button>
                </div>

                {options.map(option => (
                  <div key={option.id} style={{ marginBottom: '15px', padding: '15px', background: '#f9fafb', borderRadius: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={option.name}
                        onChange={(e) => updateOption(option.id, 'name', e.target.value)}
                        placeholder="Nome"
                        style={{ padding: '8px', border: '2px solid #e5e7eb', borderRadius: '6px' }}
                      />
                      <input
                        type="number"
                        value={option.odd}
                        onChange={(e) => updateOption(option.id, 'odd', Number(e.target.value))}
                        min="1.01"
                        step="0.1"
                        style={{ padding: '8px', border: '2px solid #e5e7eb', borderRadius: '6px' }}
                      />
                      {numberOfOptions > 2 && (
                        <button
                          onClick={() => removeOption(option.id)}
                          style={{ padding: '8px 12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <div style={{ marginTop: '8px', fontSize: '12px', color: '#6b7280' }}>
                      Probabilidade implícita: {(1/option.odd * 100).toFixed(1)}% | 
                      Casa: {option.bookmaker}
                    </div>
                  </div>
                ))}
              </div>

              {/* S Calculation */}
              <div style={{ marginTop: '20px', padding: '15px', background: calculateS() < 1 ? '#d1fae5' : '#fef3c7', borderRadius: '8px' }}>
                <strong>S = {calculateS().toFixed(4)}</strong>
                {calculateS() < 1 && <span style={{ color: '#10b981', marginLeft: '10px' }}>🎯 ARBITRAGEM!</span>}
              </div>
            </div>

            {/* Right Column */}
            <div>
              {/* Betting Values */}
              <div style={{ background: 'white', borderRadius: '16px', padding: '30px', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>💰 Distribuição Recomendada</h2>
                
                {/* Destacando a distribuição recomendada */}
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ 
                    flex: 1, 
                    padding: '10px', 
                    background: distributionAnalysis.recommendation === 'ÓTIMA' ? '#10b981' : '#e5e7eb', 
                    borderRadius: '8px', 
                    color: 'white', 
                    textAlign: 'center',
                    opacity: distributionAnalysis.recommendation === 'ÓTIMA' ? 1 : 0.7
                  }}>
                    <strong>🏆 DISTRIBUIÇÃO ÓTIMA</strong>
                    <div style={{ fontSize: '12px' }}>Lucro garantido em qualquer cenário</div>
                    {distributionAnalysis.recommendation === 'ÓTIMA' && (
                      <div style={{ fontSize: '11px', marginTop: '5px', background: 'rgba(255,255,255,0.2)', padding: '2px', borderRadius: '4px' }}>
                        ⭐ RECOMENDADA
                      </div>
                    )}
                  </div>
                  <div style={{ 
                    flex: 1, 
                    padding: '10px', 
                    background: distributionAnalysis.recommendation === 'IGUAL' ? '#3b82f6' : '#e5e7eb', 
                    borderRadius: '8px', 
                    color: 'white', 
                    textAlign: 'center',
                    opacity: distributionAnalysis.recommendation === 'IGUAL' ? 1 : 0.7
                  }}>
                    <strong>⚖️ DISTRIBUIÇÃO IGUAL</strong>
                    <div style={{ fontSize: '12px' }}>Mesmo valor em todas as opções</div>
                    {distributionAnalysis.recommendation === 'IGUAL' && (
                      <div style={{ fontSize: '11px', marginTop: '5px', background: 'rgba(255,255,255,0.2)', padding: '2px', borderRadius: '4px' }}>
                        ⭐ RECOMENDADA
                      </div>
                    )}
                  </div>
                </div>
                
                {options.map(option => {
                  const optBet = optimal.bets[option.id];
                  const eqBet = equal.bets[option.id];
                  
                  return (
                    <div key={option.id} style={{ marginBottom: '15px', padding: '15px', background: '#f9fafb', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <strong>{option.name}: <span style={{ color: '#6b7280' }}> {option.odd}</span></strong>
                        
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div style={{ padding: '10px', background: 'white', borderRadius: '6px', border: '2px solid #10b981' }}>
                          <div style={{ fontSize: '12px', color: '#10b981', fontWeight: 'bold' }}>ÓTIMA</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981' }}>
                            KZ {optBet.toFixed(2)}
                          </div>
                        </div>
                        <div style={{ padding: '10px', background: 'white', borderRadius: '6px', border: '2px solid #3b82f6' }}>
                          <div style={{ fontSize: '12px', color: '#3b82f6', fontWeight: 'bold' }}>IGUAL</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                            KZ {eqBet.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div style={{ marginTop: '20px', padding: '20px', background: '#f3f4f6', borderRadius: '8px' }}>
                  <h3 style={{ marginBottom: '15px' }}>📊 Resultados por Cenário</h3>
                  {options.map(option => (
                    <div key={option.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span>Se {option.name}:</span>
                      <span style={{ fontWeight: 'bold', color: optimal.profits[option.id] >= 0 ? '#10b981' : '#ef4444' }}>
                        {optimal.profits[option.id] >= 0 ? '+' : ''}KZ {optimal.profits[option.id].toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Save to History */}
                <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => saveBetToHistory()}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    💾 Guardar Aposta
                  </button>
                  <button
                    onClick={() => setShowSimulator(!showSimulator)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    🎲 Simular
                  </button>
                </div>
              </div>

              {/* Profit Distribution Chart */}
              <div style={{ background: 'white', borderRadius: '16px', padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontWeight: 'bold' }}>📊 Distribuição de Lucros</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={profitDistributionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="optimal" fill="#10b981" name="Ótima" />
                    <Bar dataKey="equal" fill="#3b82f6" name="Igual" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Arbitrage Tab */}
        {activeTab === 'arbitrage' && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '30px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>🎯 Detector de Arbitragem</h2>
            
            {arbitrage.exists ? (
              <div style={{ padding: '30px', background: '#d1fae5', borderRadius: '12px', marginBottom: '20px' }}>
                <div style={{ fontSize: '48px', textAlign: 'center', marginBottom: '20px' }}>🎯</div>
                <h3 style={{ fontSize: '28px', textAlign: 'center', color: '#10b981', marginBottom: '10px' }}>
                  OPORTUNIDADE DE ARBITRAGEM DETECTADA!
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginTop: '20px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>Lucro Garantido</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
                      KZ {arbitrage.profit.toFixed(2)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>Retorno sobre Investimento - ROI</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
                      {arbitrage.percentage.toFixed(2)}%
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>Valor Kz</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
                      {arbitrage.s.toFixed(4)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>Margem</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
                      {arbitrage.margin.toFixed(2)}%
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '30px', background: '#fef3c7', borderRadius: '12px', marginBottom: '20px', textAlign: 'center' }}>
                <div style={{ fontSize: '48px', marginBottom: '20px' }}>⚠️</div>
                <h3 style={{ fontSize: '24px', color: '#f59e0b' }}>Nenhuma Arbitragem Detectada</h3>
                <p style={{ marginTop: '10px', color: '#6b7280' }}>
                  S = {calculateS().toFixed(4)} (precisa ser {'<'} 1.00 para arbitragem)
                </p>
              </div>
            )}

            {/* Arbitrage Tips */}
            <div style={{ marginTop: '30px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '15px' }}>💡 Dicas para Encontrar Arbitragem</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px' }}>
                  <h4 style={{ marginBottom: '10px' }}>🔍 Onde Procurar</h4>
                  <ul style={{ marginLeft: '20px', lineHeight: '1.8' }}>
                    <li>Compare múltiplas casas de apostas</li>
                    <li>Eventos ao vivo (odds mudam rápido)</li>
                    <li>Mercados menos populares</li>
                    <li>Jogos com grande diferença de odds</li>
                  </ul>
                </div>
                <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px' }}>
                  <h4 style={{ marginBottom: '10px' }}>⚡ Ação Rápida</h4>
                  <ul style={{ marginLeft: '20px', lineHeight: '1.8' }}>
                    <li>Oportunidades duram segundos/minutos</li>
                    <li>Tenha contas em múltiplas casas</li>
                    <li>Automatize com alertas</li>
                    <li>Calcule rapidamente as apostas</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '30px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>📊 Histórico de Apostas</h2>
            
            {betHistory.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
                <div style={{ fontSize: '48px', marginBottom: '20px' }}>📋</div>
                <p>Nenhuma aposta registada ainda</p>
              </div>
            ) : (
              <>
                {/* History Chart */}
                <div style={{ marginBottom: '30px' }}>
                  <h3 style={{ marginBottom: '15px' }}>📈 Evolução dos Lucros</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={historyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="bet" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* History List */}
                <div>
                  {betHistory.map(bet => (
                    <div key={bet.id} style={{ marginBottom: '15px', padding: '20px', background: '#f9fafb', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <div>
                          <strong>{new Date(bet.date).toLocaleString('pt-AO')}</strong>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
                            Estratégia: {bet.strategy} | KZ {bet.totalBet.toFixed(2)}
                          </div>
                        </div>
                        {bet.profit !== undefined && (
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '24px', fontWeight: 'bold', color: bet.profit >= 0 ? '#10b981' : '#ef4444' }}>
                              {bet.profit >= 0 ? '+' : ''}KZ {bet.profit.toFixed(2)}
                            </div>
                            <div style={{ fontSize: '14px', color: '#6b7280' }}>
                              {bet.won ? '✅ Ganhou' : '❌ Perdeu'}
                            </div>
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {bet.options.map(opt => (
                          <span key={opt.id} style={{ padding: '5px 10px', background: 'white', borderRadius: '6px', fontSize: '12px' }}>
                            {opt.name}: {opt.odd}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && analytics && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Stats Cards */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '30px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>📈 Estatísticas Gerais</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>Total de Apostas</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{analytics.totalBets}</div>
                </div>
                <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>Taxa de Vitória</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: analytics.winRate >= 50 ? '#10b981' : '#ef4444' }}>
                    {analytics.winRate.toFixed(1)}%
                  </div>
                </div>
                <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>ROI Total</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: analytics.roi >= 0 ? '#10b981' : '#ef4444' }}>
                    {analytics.roi.toFixed(2)}%
                  </div>
                </div>
                <div style={{ padding: '20px', background: '#f3f4f6', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>Lucro Total</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: analytics.totalProfit >= 0 ? '#10b981' : '#ef4444' }}>
                    KZ {analytics.totalProfit.toFixed(0)}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '30px' }}>
                <h3 style={{ marginBottom: '15px' }}>🏆 Melhores e Piores</h3>
                <div style={{ padding: '15px', background: '#d1fae5', borderRadius: '8px', marginBottom: '10px' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Melhor Aposta</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981' }}>
                    +KZ {(analytics.bestBet.profit || 0).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                    {new Date(analytics.bestBet.date).toLocaleDateString('pt-AO')}
                  </div>
                </div>
                <div style={{ padding: '15px', background: '#fee2e2', borderRadius: '8px' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Pior Aposta</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#ef4444' }}>
                    KZ {(analytics.worstBet.profit || 0).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                    {new Date(analytics.worstBet.date).toLocaleDateString('pt-AO')}
                  </div>
                </div>
              </div>
            </div>

            {/* Win Rate Pie Chart */}
            <div style={{ background: 'white', borderRadius: '16px', padding: '30px' }}>
              <h3 style={{ marginBottom: '20px', fontWeight: 'bold' }}>📊 Distribuição de Resultados</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Vitórias', value: analytics.wonBets },
                      { name: 'Derrotas', value: analytics.lostBets },
                      { name: 'Pendentes', value: analytics.totalBets - analytics.wonBets - analytics.lostBets }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {[0, 1, 2].map((index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div style={{ marginTop: '30px' }}>
                <h4 style={{ marginBottom: '15px' }}>💰 Médias</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ padding: '15px', background: '#f3f4f6', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Aposta Média</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>KZ {analytics.avgBet.toFixed(2)}</div>
                  </div>
                  <div style={{ padding: '15px', background: '#f3f4f6', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>Lucro Médio</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: analytics.avgProfit >= 0 ? '#10b981' : '#ef4444' }}>
                      {analytics.avgProfit >= 0 ? '+' : ''}KZ {analytics.avgProfit.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BettingSystemAdvanced;