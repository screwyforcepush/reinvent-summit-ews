// Define the type for the parsed worksheet data
export interface WorksheetData {
  participant: {
    name: string;
  };
  scenario_planning: {
    uncertainty_matrix: {
      uncertainty_1_condition_1: string;
      uncertainty_1_condition_2: string;
      uncertainty_2_condition_1: string;
      uncertainty_2_condition_2: string;
    };
    scenarios: Array<{
      number: number;
      conditions: string[];
      headline: string;
      description: string;
    }>;
  };
  scenario_analysis: {
    chosen_scenario: string;
    leading_indicators: Array<{
      indicator: string;
      timeframe: string;
    }>;
  };
  strategic_process: {
    reflection: string;
  };
  three_layer_radar: {
    immediate_competitors: string[];
    adjacent_players: string[];
    signals_of_change: string[];
  };
}

/**
 * Parse OCR text from worksheet into structured data
 * @param ocrText The text extracted from the image via OCR
 * @returns Structured worksheet data
 */
export async function parseWorksheetData(ocrText: string): Promise<WorksheetData> {
  try {
    // First attempt: Try to parse if it's already in JSON format
    try {
      const jsonMatch = ocrText.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch && jsonMatch[1]) {
        const parsedData = JSON.parse(jsonMatch[1]) as WorksheetData;
        return parsedData;
      }
    } catch (e) {
      console.log("OCR text is not in valid JSON format, attempting alternative parsing");
    }

    // Second attempt: If it's not in valid JSON format, extract structured data
    // This is a simplified extraction based on common patterns in the worksheets
    const worksheetData: WorksheetData = {
      participant: {
        name: ""
      },
      scenario_planning: {
        uncertainty_matrix: {
          uncertainty_1_condition_1: "",
          uncertainty_1_condition_2: "",
          uncertainty_2_condition_1: "",
          uncertainty_2_condition_2: ""
        },
        scenarios: []
      },
      scenario_analysis: {
        chosen_scenario: "",
        leading_indicators: []
      },
      strategic_process: {
        reflection: ""
      },
      three_layer_radar: {
        immediate_competitors: [],
        adjacent_players: [],
        signals_of_change: []
      }
    };

    // Try to extract participant name
    const participantMatch = ocrText.match(/participant[_\s]*name\s*[:\-]?\s*([^\n]+)/i) || 
                           ocrText.match(/name\s*[:\-]?\s*([^\n]+)/i);
    if (participantMatch) worksheetData.participant.name = participantMatch[1].trim();

    // Try to extract uncertainty matrix
    const u1c1Match = ocrText.match(/uncertainty[_\s]*1[_\s]*condition[_\s]*1\s*[:\-]?\s*([^\n]+)/i);
    if (u1c1Match) worksheetData.scenario_planning.uncertainty_matrix.uncertainty_1_condition_1 = u1c1Match[1].trim();

    const u1c2Match = ocrText.match(/uncertainty[_\s]*1[_\s]*condition[_\s]*2\s*[:\-]?\s*([^\n]+)/i);
    if (u1c2Match) worksheetData.scenario_planning.uncertainty_matrix.uncertainty_1_condition_2 = u1c2Match[1].trim();

    const u2c1Match = ocrText.match(/uncertainty[_\s]*2[_\s]*condition[_\s]*1\s*[:\-]?\s*([^\n]+)/i);
    if (u2c1Match) worksheetData.scenario_planning.uncertainty_matrix.uncertainty_2_condition_1 = u2c1Match[1].trim();

    const u2c2Match = ocrText.match(/uncertainty[_\s]*2[_\s]*condition[_\s]*2\s*[:\-]?\s*([^\n]+)/i);
    if (u2c2Match) worksheetData.scenario_planning.uncertainty_matrix.uncertainty_2_condition_2 = u2c2Match[1].trim();

    // Try to extract scenarios
    // Look for structured scenarios in the format:
    // scenario 1: headline - description
    for (let i = 1; i <= 4; i++) {
      // Find headline first
      const headlineMatch = ocrText.match(new RegExp(`scenario[_\\s]*${i}[_\\s]*headline\\s*[:\\-]?\\s*([^\\n]+)`, 'i'));
      const descriptionMatch = ocrText.match(new RegExp(`scenario[_\\s]*${i}[_\\s]*description\\s*[:\\-]?\\s*([^\\n]+)`, 'i'));
      
      if (headlineMatch || descriptionMatch) {
        // Determine which conditions apply to this scenario
        // Standard mapping for 2x2 matrix:
        // Scenario 1: uncertainty_1_condition_1 + uncertainty_2_condition_1
        // Scenario 2: uncertainty_1_condition_2 + uncertainty_2_condition_1
        // Scenario 3: uncertainty_1_condition_1 + uncertainty_2_condition_2
        // Scenario 4: uncertainty_1_condition_2 + uncertainty_2_condition_2
        let conditions: string[] = [];
        
        switch(i) {
          case 1:
            conditions = ["uncertainty_1_condition_1", "uncertainty_2_condition_1"];
            break;
          case 2:
            conditions = ["uncertainty_1_condition_2", "uncertainty_2_condition_1"];
            break;
          case 3:
            conditions = ["uncertainty_1_condition_1", "uncertainty_2_condition_2"];
            break;
          case 4:
            conditions = ["uncertainty_1_condition_2", "uncertainty_2_condition_2"];
            break;
        }
        
        worksheetData.scenario_planning.scenarios.push({
          number: i,
          conditions: conditions,
          headline: headlineMatch ? headlineMatch[1].trim() : "",
          description: descriptionMatch ? descriptionMatch[1].trim() : ""
        });
      }
    }
    
    // If no scenarios found using specific headline/description format, try generic pattern
    if (worksheetData.scenario_planning.scenarios.length === 0) {
      for (let i = 1; i <= 4; i++) {
        const scenarioMatch = ocrText.match(new RegExp(`scenario[_\\s]*${i}\\s*[:\\-]?\\s*([^\\n]+)`, 'i'));
        if (scenarioMatch) {
          // Use standard mapping for conditions
          let conditions: string[] = [];
          
          switch(i) {
            case 1:
              conditions = ["uncertainty_1_condition_1", "uncertainty_2_condition_1"];
              break;
            case 2:
              conditions = ["uncertainty_1_condition_2", "uncertainty_2_condition_1"];
              break;
            case 3:
              conditions = ["uncertainty_1_condition_1", "uncertainty_2_condition_2"];
              break;
            case 4:
              conditions = ["uncertainty_1_condition_2", "uncertainty_2_condition_2"];
              break;
          }
          
          worksheetData.scenario_planning.scenarios.push({
            number: i,
            conditions: conditions,
            headline: scenarioMatch[1].trim(),
            description: ""
          });
        }
      }
    }

    // Try to extract chosen scenario
    const chosenScenarioMatch = ocrText.match(/chosen[_\s]*scenario\s*[:\-]?\s*([^\n]+)/i);
    if (chosenScenarioMatch) worksheetData.scenario_analysis.chosen_scenario = chosenScenarioMatch[1].trim();

    // Try to extract leading indicators
    // First attempt: try to extract from structured JSON-like format
    try {
      const leadingIndicatorsMatch = ocrText.match(/leading_indicators["\s]*:[\s"]*\[([\s\S]*?)\]/i);
      if (leadingIndicatorsMatch && leadingIndicatorsMatch[1]) {
        // Try to parse the array of indicators
        const indicatorsText = leadingIndicatorsMatch[1];
        const indicatorObjects = indicatorsText.split('},');
        
        for (const indicatorObj of indicatorObjects) {
          const cleanObj = indicatorObj.trim().replace(/^\{|\}$/g, '');
          if (!cleanObj) continue;
          
          const indicatorMatch = cleanObj.match(/indicator["\s]*:[\s"]*([^,"]+)/i);
          const timeframeMatch = cleanObj.match(/timeframe["\s]*:[\s"]*([^,"]+)/i);
          
          if (indicatorMatch && timeframeMatch) {
            worksheetData.scenario_analysis.leading_indicators.push({
              indicator: indicatorMatch[1].trim().replace(/"/g, ''),
              timeframe: timeframeMatch[1].trim().replace(/"/g, '')
            });
          }
        }
      }
    } catch (e) {
      console.log("Failed to parse leading indicators from JSON-like format, trying alternative approach");
    }
    
    // Second attempt: Try to extract using simple pattern matching if no indicators found yet
    if (worksheetData.scenario_analysis.leading_indicators.length === 0) {
      const indicatorMatches = ocrText.matchAll(/indicator\s*[:\-]?\s*([^\n]+)[\s\n]*timeframe\s*[:\-]?\s*([^\n]+)/gi);
      for (const match of Array.from(indicatorMatches)) {
        if (match[1] && match[2]) {
          worksheetData.scenario_analysis.leading_indicators.push({
            indicator: match[1].trim(),
            timeframe: match[2].trim()
          });
        }
      }
      
      // If still no indicators found, try another pattern (looking for lines with timeframes)
      if (worksheetData.scenario_analysis.leading_indicators.length === 0) {
        const timeframePattern = /T-\d+|Now|T-O/i;
        const lines = ocrText.split('\n');
        
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          const timeframeMatch = line.match(timeframePattern);
          
          if (timeframeMatch) {
            // Check if we have a potential indicator in this line
            const parts = line.split(timeframeMatch[0]);
            if (parts[0] && parts[0].trim().length > 0) {
              worksheetData.scenario_analysis.leading_indicators.push({
                indicator: parts[0].trim(),
                timeframe: timeframeMatch[0]
              });
            } else if (i > 0 && lines[i-1].trim().length > 0) {
              // Check if the previous line might contain the indicator
              worksheetData.scenario_analysis.leading_indicators.push({
                indicator: lines[i-1].trim(),
                timeframe: timeframeMatch[0]
              });
            }
          }
        }
      }
    }
    
    // Try to extract strategic process reflection
    const reflectionMatch = ocrText.match(/strategic[_\s]*process[_\s]*reflection\s*[:\-]?\s*([^\n]+)/i);
    if (reflectionMatch) worksheetData.strategic_process.reflection = reflectionMatch[1].trim();
    
    // Try to extract three-layer radar data
    // Extract immediate competitors
    const immediateCompetitorsMatch = ocrText.match(/immediate[_\s]*competitors\s*[:\-]?\s*\[(.*?)\]/i);
    if (immediateCompetitorsMatch && immediateCompetitorsMatch[1]) {
      worksheetData.three_layer_radar.immediate_competitors = immediateCompetitorsMatch[1]
        .split(',')
        .map(item => item.trim().replace(/"/g, ''))
        .filter(item => item.length > 0);
    }

    const adjacentPlayersMatch = ocrText.match(/adjacent[_\s]*players\s*[:\-]?\s*\[(.*?)\]/i);
    if (adjacentPlayersMatch && adjacentPlayersMatch[1]) {
      worksheetData.three_layer_radar.adjacent_players = adjacentPlayersMatch[1]
        .split(',')
        .map(item => item.trim().replace(/"/g, ''))
        .filter(item => item.length > 0);
    }

    const signalsOfChangeMatch = ocrText.match(/signals[_\s]*of[_\s]*change\s*[:\-]?\s*\[(.*?)\]/i);
    if (signalsOfChangeMatch && signalsOfChangeMatch[1]) {
      worksheetData.three_layer_radar.signals_of_change = signalsOfChangeMatch[1]
        .split(',')
        .map(item => item.trim().replace(/"/g, ''))
        .filter(item => item.length > 0);
    }

    return worksheetData;
  } catch (error) {
    console.error("Error parsing worksheet data:", error);
    throw new Error("Failed to parse worksheet data");
  }
} 