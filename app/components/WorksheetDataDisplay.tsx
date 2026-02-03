import React, { useState, useEffect, useMemo } from 'react';

// STEEP Categories and colors
const STEEP_CATEGORIES = [
  { id: 'social', name: 'Social', color: '#7E69AB' },
  { id: 'technological', name: 'Technological', color: '#9A85C9' },
  { id: 'economic', name: 'Economic', color: '#B7A4E1' },
  { id: 'environmental', name: 'Environmental', color: '#D4C4F1' },
  { id: 'political', name: 'Political', color: '#E6DBFA' }
];

// Time horizons (from the leading indicators)
const TIME_HORIZONS = [
  { id: 'social', label: 'Social', radius: 40 },
  { id: 'technological', label: 'Technological', radius: 80 },
  { id: 'economic', label: 'Economic', radius: 120 },
  { id: 'environmental', label: 'Environmental', radius: 160 },
  { id: 'political', label: 'Political', radius: 200 }
];

// Animation stages with timing (total: 120 seconds)
const ANIMATION_STAGES = [
  { id: 'setup', duration: 10, name: 'Initializing Temporal Radar' },
  { id: 'parse', duration: 10, name: 'Mapping Future Scenarios' },
  { id: 'research', duration: 60, name: 'Scanning Signal Patterns' },
  { id: 'score', duration: 20, name: 'Evaluating Scenario Probabilities' },
  { id: 'report', duration: 20, name: 'Synthesizing Strategic Insights' }
];

// Helper functions for visualization
const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
};

const getQuadrantPath = (centerX, centerY, radius, quadrant) => {
  const startAngle = quadrant * 90;
  const endAngle = (quadrant + 1) * 90;
  
  const startPoint = polarToCartesian(centerX, centerY, radius, startAngle);
  const endPoint = polarToCartesian(centerX, centerY, radius, endAngle);
  
  const largeArcFlag = 0; // 0 for arc < 180 degrees, 1 for arc > 180 degrees
  const sweepFlag = 1; // 1 for clockwise, 0 for counter-clockwise
  
  return `M ${centerX} ${centerY} L ${startPoint.x} ${startPoint.y} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${endPoint.x} ${endPoint.y} Z`;
};

// Component for displaying scenario text in quadrant
const QuadrantText = ({ centerX, centerY, radius, quadrant, text, isChosen, animationProgress }) => {
  const angle = quadrant * 90 + 45;
  const distance = radius * 0.6;
  const position = polarToCartesian(centerX, centerY, distance, angle);
  
  const opacity = animationProgress >= 30 ? 1 : animationProgress / 30;
  
  return (
    <foreignObject
      x={position.x - 70}
      y={position.y - 40}
      width={140}
      height={80}
      style={{ opacity }}
    >
      <div 
        style={{ 
          padding: '8px', 
          borderRadius: '4px',
          fontSize: '10px',
          fontWeight: isChosen ? 'bold' : 'normal',
          backgroundColor: isChosen ? 'rgba(126, 105, 171, 0.2)' : 'rgba(255, 255, 255, 0.1)',
          border: isChosen ? '1px solid #7E69AB' : 'none',
          color: '#fff',
          textAlign: 'center',
          overflow: 'hidden',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}
      >
        {text}
      </div>
    </foreignObject>
  );
};

// Signal dot component
const SignalDot = ({ 
  centerX, 
  centerY, 
  radius, 
  angle, 
  size, 
  color, 
  animationProgress, 
  entryProgress, 
  text, 
  isPulsing 
}) => {
  // Only show if animation has progressed enough
  if (animationProgress < entryProgress) {
    return null;
  }
  
  const [pulse, setPulse] = useState(1);
  const point = polarToCartesian(centerX, centerY, radius, angle);
  const actualSize = size * 1.5; // Make dots 50% larger
  
  useEffect(() => {
    if (!isPulsing) return;
    
    const interval = setInterval(() => {
      setPulse(prev => prev === 1 ? 1.3 : 1);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isPulsing]);
  
  return (
    <g>
      <circle
        cx={point.x}
        cy={point.y}
        r={actualSize * (isPulsing ? pulse : 1)}
        fill={color}
        opacity={Math.min(1, (animationProgress - entryProgress) / 10)}
        style={{ 
          transition: 'r 0.5s ease-in-out',
          filter: `drop-shadow(0 0 ${actualSize/2}px ${color})`
        }}
      />
      {text && Math.min(1, (animationProgress - entryProgress) / 10) > 0.7 && (
        <foreignObject
          x={point.x - 60}
          y={point.y + actualSize + 2}
          width={120}
          height={30}
          style={{ opacity: Math.min(1, (animationProgress - entryProgress) / 10) }}
        >
          <div
            style={{
              fontSize: '10px',
              color: 'white',
              textAlign: 'center',
              textShadow: '0 0 3px rgba(0,0,0,0.8)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {text}
          </div>
        </foreignObject>
      )}
    </g>
  );
};

// Connection line component
const ConnectionLine = ({ 
  centerX, 
  centerY, 
  source, 
  target, 
  animationProgress, 
  entryProgress 
}) => {
  // Only show if animation has progressed enough
  if (animationProgress < entryProgress) {
    return null;
  }
  
  const opacity = Math.min(1, Math.max(0, (animationProgress - entryProgress) / 15));
  
  const sourcePoint = polarToCartesian(centerX, centerY, source.radius, source.angle);
  const targetPoint = polarToCartesian(centerX, centerY, target.radius, target.angle);
  
  return (
    <line
      x1={sourcePoint.x}
      y1={sourcePoint.y}
      x2={targetPoint.x}
      y2={targetPoint.y}
      stroke="#ffffff"
      strokeWidth={1.5}
      strokeOpacity={opacity * 0.4}
      strokeDasharray="3,2"
    />
  );
};

// Main Temporal Radar Component
const TemporalRadar = ({ data, animationProgress }) => {
  // Extract scenarios from data
  const scenarios = data?.scenario_planning?.scenarios || [];
  const chosenScenario = data?.scenario_analysis?.chosen_scenario || "2";
  const competitors = data?.three_layer_radar?.immediate_competitors || [];
  const adjacentPlayers = data?.three_layer_radar?.adjacent_players || [];
  const signalsOfChange = data?.three_layer_radar?.signals_of_change || [];
  
  // Calculate current animation stage
  const currentStage = (() => {
    let accumulatedTime = 0;
    for (const stage of ANIMATION_STAGES) {
      accumulatedTime += stage.duration;
      if (animationProgress <= accumulatedTime) {
        return stage.id;
      }
    }
    return ANIMATION_STAGES[ANIMATION_STAGES.length - 1].id;
  })();
  
  // Center coordinates and overall size
  const centerX = 250;
  const centerY = 250;
  const maxRadius = 240;
  
  // Generate signals based on the three-layer radar data
  const signals = useMemo(() => {
    const allSignals = [];
    
    // Signals based on competitors (technological category)
    competitors.forEach((competitor, index) => {
      allSignals.push({
        id: `comp-${index}`,
        category: 'technological',
        label: competitor,
        radius: TIME_HORIZONS[1].radius + (index * 10),
        angle: 45 + (index * 15),
        size: 5,
        entryProgress: 40 + (index * 7),
        quadrant: 1 // Quadrant 1 (top-right)
      });
    });
    
    // Signals based on adjacent players (economic category)
    adjacentPlayers.forEach((player, index) => {
      allSignals.push({
        id: `adj-${index}`,
        category: 'economic',
        label: player,
        radius: TIME_HORIZONS[2].radius - (index * 5),
        angle: 170 - (index * 12),
        size: 4,
        entryProgress: 70 + (index * 7),
        quadrant: 2 // Quadrant 2 (bottom-right)
      });
    });
    
    // Signals based on signals of change (across all categories)
    const categoryMapping = {
      'Social sentiment': 'social',
      'Purchasing patterns': 'economic',
      'Technology from': 'technological',
      'Climate warnings': 'environmental',
      'Rise/fall in overall': 'economic'
    };
    
    signalsOfChange.forEach((signal, index) => {
      // Determine category based on signal text
      let category = 'social';
      for (const [key, value] of Object.entries(categoryMapping)) {
        if (signal.includes(key)) {
          category = value;
          break;
        }
      }
      
      allSignals.push({
        id: `signal-${index}`,
        category,
        label: signal.length > 20 ? signal.substring(0, 20) + '...' : signal,
        radius: TIME_HORIZONS[Math.min(index, 3)].radius,
        angle: 270 + (index * 25),
        size: 6 - (index * 0.5),
        entryProgress: 90 + (index * 8),
        quadrant: index % 4 // Distribute across quadrants
      });
    });
    
    // Add some leading indicator signals
    if (data?.scenario_analysis?.leading_indicators) {
      data.scenario_analysis.leading_indicators.forEach((indicator, index) => {
        // Map timeframes to radiuses
        const timeframeMap = {
          'T-24 (2023)': TIME_HORIZONS[0].radius,
          'T-12 (2024)': TIME_HORIZONS[1].radius,
          'T-6 (2024)': TIME_HORIZONS[2].radius,
          'T-2 (2024)': TIME_HORIZONS[3].radius,
          "Nov '08 (2025)": TIME_HORIZONS[4].radius
        };
        
        const radius = timeframeMap[indicator.timeframe] || TIME_HORIZONS[index % 5].radius;
        
        allSignals.push({
          id: `indicator-${index}`,
          category: index % 5 === 0 ? 'social' : 
                    index % 5 === 1 ? 'technological' : 
                    index % 5 === 2 ? 'economic' : 
                    index % 5 === 3 ? 'environmental' : 'political',
          label: indicator.indicator,
          radius,
          angle: (index * 60) % 360,
          size: 6,
          entryProgress: 110 + (index * 10),
          isLeadingIndicator: true,
          quadrant: parseInt(chosenScenario) - 1
        });
      });
    }
    
    return allSignals;
  }, [data, competitors, adjacentPlayers, signalsOfChange, chosenScenario]);
  
  // Generate connections between signals
  const connections = useMemo(() => {
    const result = [];
    
    // Connect leading indicators to related signals
    const leadingIndicators = signals.filter(s => s.isLeadingIndicator);
    const otherSignals = signals.filter(s => !s.isLeadingIndicator);
    
    leadingIndicators.forEach(indicator => {
      // Find a related signal by category
      const relatedSignal = otherSignals.find(s => 
        s.category === indicator.category && 
        s.quadrant === indicator.quadrant
      );
      
      if (relatedSignal) {
        result.push({
          id: `conn-${indicator.id}-${relatedSignal.id}`,
          source: {
            radius: indicator.radius,
            angle: indicator.angle
          },
          target: {
            radius: relatedSignal.radius,
            angle: relatedSignal.angle
          },
          entryProgress: 130
        });
      }
    });
    
    // Add some connections between signals in the same quadrant
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const quadrantSignals = signals.filter(s => s.quadrant === quadrant);
      
      if (quadrantSignals.length >= 2) {
        for (let i = 0; i < quadrantSignals.length - 1; i++) {
          result.push({
            id: `conn-quad-${quadrant}-${i}`,
            source: {
              radius: quadrantSignals[i].radius,
              angle: quadrantSignals[i].angle
            },
            target: {
              radius: quadrantSignals[i+1].radius,
              angle: quadrantSignals[i+1].angle
            },
            entryProgress: 140 + (quadrant * 5)
          });
        }
      }
    }
    
    return result;
  }, [signals]);
  
  return (
    <div className="temporal-radar-container w-full h-full flex items-center justify-center p-0">
      <svg 
        width="100%" 
        height="100%" 
        viewBox="0 0 500 500" 
        className="temporal-radar w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Dark radar background */}
        <circle 
          cx={centerX} 
          cy={centerY} 
          r={maxRadius + 20} 
          fill="#1a1a2e" 
          opacity={animationProgress >= 5 ? 0.7 : animationProgress / 5 * 0.7} 
        />
        
        {/* Quadrant divisions (based on scenarios) */}
        {animationProgress >= 15 && scenarios.map((scenario, index) => (
          <path
            key={`quadrant-${index}`}
            d={getQuadrantPath(centerX, centerY, maxRadius, index)}
            fill="rgba(255, 255, 255, 0.05)"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth={1}
            strokeDasharray="3,3"
            opacity={Math.min(1, (animationProgress - 15) / 15)}
          />
        ))}
        
        {/* Time horizon rings */}
        {TIME_HORIZONS.map((horizon, index) => (
          <circle
            key={`ring-${horizon.id}`}
            cx={centerX}
            cy={centerY}
            r={horizon.radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth={index === TIME_HORIZONS.length - 1 ? 2 : 1}
            strokeDasharray={index === TIME_HORIZONS.length - 1 ? 'none' : '3,3'}
            opacity={animationProgress >= 20 ? 1 : (animationProgress - 5) / 15}
          />
        ))}
        
        {/* Time horizon labels */}
        {animationProgress >= 25 && TIME_HORIZONS.map(horizon => (
          <text
            key={`label-${horizon.id}`}
            x={centerX}
            y={centerY - horizon.radius - 5}
            textAnchor="middle"
            fontSize="10"
            fill="rgba(255, 255, 255, 0.6)"
            opacity={Math.min(1, (animationProgress - 25) / 15)}
          >
            {horizon.label}
          </text>
        ))}
        
        {/* Quadrant scenario texts */}
        {scenarios.map((scenario, index) => (
          <QuadrantText
            key={`scenario-${index}`}
            centerX={centerX}
            centerY={centerY}
            radius={maxRadius}
            quadrant={index}
            text={scenario.headline}
            isChosen={false}
            animationProgress={animationProgress}
          />
        ))}
        
        {/* Connection lines */}
        {connections.map(connection => (
          <ConnectionLine
            key={connection.id}
            centerX={centerX}
            centerY={centerY}
            source={connection.source}
            target={connection.target}
            animationProgress={animationProgress}
            entryProgress={connection.entryProgress}
          />
        ))}
        
        {/* Signal dots */}
        {signals.map(signal => (
          <SignalDot
            key={signal.id}
            centerX={centerX}
            centerY={centerY}
            radius={signal.radius}
            angle={signal.angle}
            size={signal.size}
            color={STEEP_CATEGORIES.find(cat => cat.id === signal.category)?.color || '#ffffff'}
            animationProgress={animationProgress}
            entryProgress={signal.entryProgress}
            text={signal.label}
            isPulsing={signal.isLeadingIndicator && animationProgress > 150}
          />
        ))}
        
        {/* Center dot */}
        <circle
          cx={centerX}
          cy={centerY}
          r={5}
          fill="#7E69AB"
          filter="drop-shadow(0 0 5px #7E69AB)"
          opacity={animationProgress >= 10 ? 1 : animationProgress / 10}
        />
      </svg>
    </div>
  );
};

// Modified WorksheetDataDisplay Component with Temporal Radar
const WorksheetDataDisplay = ({ data }) => {
  const [animationProgress, setAnimationProgress] = useState(0);
  const [animationComplete, setAnimationComplete] = useState(false);
  
  // Timer for animation progress
  useEffect(() => {
    if (!data || animationComplete) return;
    
    const totalDuration = 120; // 120 seconds
    const interval = setInterval(() => {
      setAnimationProgress(prev => {
        const newValue = prev + 1;
        if (newValue >= totalDuration) {
          clearInterval(interval);
          setAnimationComplete(true);
          return totalDuration;
        }
        return newValue;
      });
    }, 1000); // Update every second
    
    return () => clearInterval(interval);
  }, [data, animationComplete]);
  
  if (!data) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Temporal Radar Visualization - Optimized for mobile */}
      <div className="w-full aspect-square max-w-3xl mx-auto bg-gray-900 rounded-xl shadow-xl overflow-hidden p-0">
        <TemporalRadar data={data} animationProgress={animationProgress} />
      </div>
      
      {/* Show the standard worksheet display only after animation completes */}
      {animationComplete && false && (
        <>
          {/* Participant Information */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-[#7E69AB]">Participant Information</h3>
            <div className="bg-white p-4 border border-gray-200 rounded-lg">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-sm font-medium text-gray-700 mb-1">Name:</span>
                  <p className="text-base">{data.participant.name}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-bold mb-4 text-[#7E69AB]">Scenario Planning</h3>
            
            {/* Uncertainties Table */}
            <div className="overflow-x-auto mb-6">
              <h4 className="text-lg font-semibold mb-2">Uncertainty Matrix</h4>
              <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uncertainty</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condition 1</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condition 2</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-normal font-medium">Uncertainty 1</td>
                    <td className="px-6 py-4 whitespace-normal">{data.scenario_planning.uncertainty_matrix.uncertainty_1_condition_1}</td>
                    <td className="px-6 py-4 whitespace-normal">{data.scenario_planning.uncertainty_matrix.uncertainty_1_condition_2}</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-normal font-medium">Uncertainty 2</td>
                    <td className="px-6 py-4 whitespace-normal">{data.scenario_planning.uncertainty_matrix.uncertainty_2_condition_1}</td>
                    <td className="px-6 py-4 whitespace-normal">{data.scenario_planning.uncertainty_matrix.uncertainty_2_condition_2}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Scenarios */}
            <div className="overflow-x-auto mb-6">
              <h4 className="text-lg font-semibold mb-2">Scenarios</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.scenario_planning.scenarios.map((scenario) => (
                  <div 
                    key={scenario.number} 
                    className={`bg-white p-4 border ${parseInt(data.scenario_analysis.chosen_scenario) === scenario.number ? 'border-[#7E69AB] border-2' : 'border-gray-200'} rounded-lg`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h5 className="text-base font-semibold">Scenario {scenario.number}</h5>
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                        {scenario.conditions.join(" + ")}
                      </span>
                    </div>
                    <div className="mb-2">
                      <span className="block text-sm font-medium text-gray-700 mb-1">Headline:</span>
                      <p className="text-sm font-semibold">{scenario.headline}</p>
                    </div>
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Description:</span>
                      <p className="text-sm">{scenario.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Scenario Analysis */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-[#7E69AB]">Scenario Analysis</h3>
              
            <div className="mb-4 p-3 bg-white border border-gray-200 rounded-lg">
              <span className="block text-sm font-medium text-gray-700 mb-1">Chosen Scenario:</span>
              <p className="font-bold">{data.scenario_analysis.chosen_scenario}</p>
            </div>

            {/* Leading Indicators */}
            {data.scenario_analysis.leading_indicators.length > 0 && (
              <div className="overflow-x-auto mb-6">
                <h4 className="text-lg font-semibold mb-2">Leading Indicators</h4>
                <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Indicator</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timeframe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.scenario_analysis.leading_indicators.map((indicator, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-normal">{indicator.indicator}</td>
                        <td className="px-6 py-4 whitespace-normal">{indicator.timeframe}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
            
          {/* Strategic Process Reflection */}
          {data.strategic_process.reflection && (
            <div>
              <h3 className="text-xl font-bold mb-4 text-[#7E69AB]">Strategic Process</h3>
              <div className="overflow-x-auto mb-6">
                <h4 className="text-lg font-semibold mb-2">Reflection</h4>
                <div className="bg-white p-4 border border-gray-200 rounded-lg">
                  <p className="text-sm">{data.strategic_process.reflection}</p>
                </div>
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xl font-bold mb-4 text-[#7E69AB]">Three Layer Radar</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Immediate Competitors */}
              <div className="bg-white p-4 border border-gray-200 rounded-lg">
                <h4 className="text-lg font-semibold mb-2">Immediate Competitors</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {data.three_layer_radar.immediate_competitors.map((competitor, index) => (
                    <li key={index} className="text-sm">{competitor}</li>
                  ))}
                </ul>
              </div>

              {/* Adjacent Players */}
              <div className="bg-white p-4 border border-gray-200 rounded-lg">
                <h4 className="text-lg font-semibold mb-2">Adjacent Players</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {data.three_layer_radar.adjacent_players.map((player, index) => (
                    <li key={index} className="text-sm">{player}</li>
                  ))}
                </ul>
              </div>

              {/* Signals of Change */}
              <div className="bg-white p-4 border border-gray-200 rounded-lg">
                <h4 className="text-lg font-semibold mb-2">Signals of Change</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {data.three_layer_radar.signals_of_change.map((signal, index) => (
                    <li key={index} className="text-sm">{signal}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WorksheetDataDisplay;