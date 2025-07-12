import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI client
let ai: GoogleGenAI | null = null;

export function initializeAI(apiKey: string) {
  if (!apiKey) {
    throw new Error("Gemini API key is required");
  }
  ai = new GoogleGenAI({ apiKey });
}

export function isAIInitialized(): boolean {
  return ai !== null;
}

export async function analyzeDocumentContent(content: string): Promise<{
  entities: Array<{ name: string; type: string; confidence: number }>;
  keyTopics: string[];
  sentiment: { rating: number; confidence: number };
  summary: string;
}> {
  if (!ai) {
    throw new Error("AI service not initialized. Please configure your Gemini API key.");
  }

  const prompt = `Analyze the following legal document content and extract:
1. Named entities (people, organizations, locations) with confidence scores
2. Key topics and themes
3. Overall sentiment (1-5 scale)
4. A brief summary

Document content:
${content}

Respond in JSON format:
{
  "entities": [{"name": "string", "type": "person|organization|location", "confidence": 0.0-1.0}],
  "keyTopics": ["string"],
  "sentiment": {"rating": 1-5, "confidence": 0.0-1.0},
  "summary": "string"
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          entities: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                type: { type: "string" },
                confidence: { type: "number" }
              }
            }
          },
          keyTopics: {
            type: "array",
            items: { type: "string" }
          },
          sentiment: {
            type: "object",
            properties: {
              rating: { type: "number" },
              confidence: { type: "number" }
            }
          },
          summary: { type: "string" }
        }
      }
    },
    contents: prompt
  });

  const result = response.text;
  if (!result) {
    throw new Error("No response from AI service");
  }

  return JSON.parse(result);
}

export async function findPatterns(documents: Array<{ id: number; content: string; title: string }>): Promise<{
  patterns: Array<{
    type: string;
    description: string;
    confidence: number;
    documentIds: number[];
  }>;
  connections: Array<{
    entity1: string;
    entity2: string;
    relationship: string;
    strength: number;
  }>;
}> {
  if (!ai) {
    throw new Error("AI service not initialized. Please configure your Gemini API key.");
  }

  const documentsText = documents.map(doc => 
    `Document ${doc.id}: ${doc.title}\n${doc.content.substring(0, 1000)}...`
  ).join('\n\n');

  const prompt = `Analyze these legal documents to identify patterns and connections:

${documentsText}

Find:
1. Recurring patterns across documents (legal strategies, case types, jurisdictions)
2. Connections between entities mentioned across documents
3. Potential relationships and their strength

Respond in JSON format:
{
  "patterns": [{"type": "string", "description": "string", "confidence": 0.0-1.0, "documentIds": [numbers]}],
  "connections": [{"entity1": "string", "entity2": "string", "relationship": "string", "strength": 0.0-1.0}]
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          patterns: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: { type: "string" },
                description: { type: "string" },
                confidence: { type: "number" },
                documentIds: {
                  type: "array",
                  items: { type: "number" }
                }
              }
            }
          },
          connections: {
            type: "array",
            items: {
              type: "object",
              properties: {
                entity1: { type: "string" },
                entity2: { type: "string" },
                relationship: { type: "string" },
                strength: { type: "number" }
              }
            }
          }
        }
      }
    },
    contents: prompt
  });

  const result = response.text;
  if (!result) {
    throw new Error("No response from AI service");
  }

  return JSON.parse(result);
}

export async function generateInsights(networkData: {
  nodes: Array<{ id: string; name: string; mentionCount: number; type: string }>;
  edges: Array<{ source: string; target: string; weight: number; type: string }>;
}): Promise<{
  insights: string[];
  recommendations: string[];
  riskFactors: Array<{ factor: string; severity: string; description: string }>;
}> {
  if (!ai) {
    throw new Error("AI service not initialized. Please configure your Gemini API key.");
  }

  const prompt = `Analyze this legal network data and provide insights:

Nodes: ${JSON.stringify(networkData.nodes)}
Edges: ${JSON.stringify(networkData.edges)}

Generate:
1. Key insights about the network structure and relationships
2. Recommendations for further investigation
3. Potential risk factors to consider

Respond in JSON format:
{
  "insights": ["string"],
  "recommendations": ["string"],
  "riskFactors": [{"factor": "string", "severity": "low|medium|high", "description": "string"}]
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          insights: {
            type: "array",
            items: { type: "string" }
          },
          recommendations: {
            type: "array",
            items: { type: "string" }
          },
          riskFactors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                factor: { type: "string" },
                severity: { type: "string" },
                description: { type: "string" }
              }
            }
          }
        }
      }
    },
    contents: prompt
  });

  const result = response.text;
  if (!result) {
    throw new Error("No response from AI service");
  }

  return JSON.parse(result);
}