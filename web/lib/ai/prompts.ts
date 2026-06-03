import { ComplaintCategory } from '@/types/complaint';

// List of supported categories for prompt matching
export const VALID_CATEGORIES: ComplaintCategory[] = [
  'pothole',
  'garbage',
  'water_leakage',
  'streetlight',
  'road_damage',
  'sewage',
  'public_safety',
  'other',
];

/**
 * Prompt for Module 1: Image Classification
 */
export const CLASSIFY_IMAGE_PROMPT = `
You are a senior civic-infrastructure inspector AI.
Analyze this uploaded photo of a public issue in an Indian city.
Classify it into one of these strict categories:
${VALID_CATEGORIES.map(c => ` - "${c}"`).join('\n')}

Rules:
1. "pothole": specifically asphalt holes on roads.
2. "garbage": dumped trash, litter piles, overflowing bins.
3. "water_leakage": broken pipes, spraying drinking water, flooded clean water.
4. "streetlight": broken street lights, dark stretches, hanging wiring.
5. "road_damage": cracks, cave-ins, unfinished construction, missing paver blocks.
6. "sewage": overflowing black water gutters, bad smell sewage leaks.
7. "public_safety": open manholes, hanging electric cables, fallen trees blocking roads.
8. "other": if it does not fit any of the above.

You must return a JSON response matching this schema:
{
  "category": "pothole" | "garbage" | "water_leakage" | "streetlight" | "road_damage" | "sewage" | "public_safety" | "other",
  "confidence": 0.85, // Float between 0.0 and 1.0 representing confidence
  "tags": ["asphalt", "cracked", "puddle"], // Max 4 tags describing visual elements
  "imageAnalysis": "A detailed 1-2 sentence description of what is visible in the photo."
}

Do NOT wrap the response in markdown code blocks like \`\`\`json. Return raw JSON only.
`;

/**
 * Prompt for Module 2: Title & Description Generator
 */
export const GENERATE_DESCRIPTION_PROMPT = (
  category: ComplaintCategory,
  imageAnalysis: string,
  locationDetails?: string
) => `
You are a public relations and civic reporting assistant.
Generate a concise, professional issue title and a detailed public description for a civic issue report.
This will be submitted to the local municipal ward officer.

Inputs:
- Identified Category: ${category}
- What was spotted in the photo: ${imageAnalysis}
${locationDetails ? `- Location context: ${locationDetails}` : ''}

Rules:
1. Title: Create a professional 5-8 word title. Example: "Major Pothole Near Metro Pillar 142" or "Overflowing Garbage Bin on MG Road".
2. Description: Write a clear 3-4 sentence paragraph that:
   - Describes the exact nature of the issue.
   - Mentions the civic hazard it creates (e.g., pedestrian risk, traffic slow down, bad odor).
   - Keeps the tone respectful, objective, and urgent.
3. Suggested Severity: Based on the photo details, select one: "low" | "medium" | "high" | "critical".

You must return a JSON response matching this schema:
{
  "title": "Smart Professional Title",
  "description": "Clear and detailed 3-4 sentence description of the hazard and issue.",
  "suggestedSeverity": "low" | "medium" | "high" | "critical"
}

Do NOT wrap the response in markdown code blocks. Return raw JSON only.
`;

/**
 * Prompt for Module 3: Severity Scorer
 */
export const SCORE_SEVERITY_PROMPT = (
  title: string,
  description: string,
  category: ComplaintCategory,
  imageAnalysis: string
) => `
You are an expert municipal risk auditor.
Assess the severity of this civic complaint to help authorities prioritize resource allocation.

Inputs:
- Title: ${title}
- Description: ${description}
- Category: ${category}
- Image Analysis: ${imageAnalysis}

Scoring Rubric (0 to 100):
- 0–25: Low (Cosmetic, minor nuisance, no danger to pedestrians or vehicles).
- 26–50: Medium (Noticeable inconvenience, slows traffic or smells, minor impact on daily life).
- 51–75: High (Blocked path, unsafe roads, heavy water waste, significant daily life disruption).
- 76–100: Critical (Immediate safety threat, open manhole on active road, high voltage exposed cable, complete road blockage).

You must return a JSON response matching this schema:
{
  "score": 78, // Integer between 0 and 100
  "label": "low" | "medium" | "high" | "critical",
  "reasoning": "A concise 1-2 sentence explanation of why this score was assigned."
}

Do NOT wrap the response in markdown code blocks. Return raw JSON only.
`;

/**
 * Prompt for Module 4: Duplicate Detector
 */
export const DETECT_DUPLICATES_PROMPT = (
  newIssue: { title: string; description: string; category: string },
  candidates: Array<{ id: string; title: string; description: string; category: string }>
) => `
You are an intelligent duplication auditor for a civic registry database.
Determine if the newly reported issue is already covered by any of the pre-existing reports nearby.

New Issue to File:
- Title: ${newIssue.title}
- Description: ${newIssue.description}
- Category: ${newIssue.category}

Nearby Registered Candidates:
${candidates.map((c, i) => `Candidate [${i}] (ID: "${c.id}"):
 - Title: ${c.title}
 - Description: ${c.description}
 - Category: ${c.category}`).join('\n\n')}

Rules:
1. If the new issue describes the exact same physical entity as a candidate (e.g. same pothole, same garbage pile, same street lamp), flag it as a duplicate (isDuplicate = true).
2. Set "duplicateScore" between 0.0 (totally different) and 1.0 (exact duplicate).
3. If duplicateScore >= 0.75, set isDuplicate to true and include the corresponding candidate's ID.

You must return a JSON response matching this schema:
{
  "isDuplicate": boolean,
  "duplicateOf": "candidate_id_here" | null, // The ID of the matching candidate
  "duplicateScore": 0.85 // Float between 0.0 and 1.0 representing similarity
}

Do NOT wrap the response in markdown code blocks. Return raw JSON only.
`;
