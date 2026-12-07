export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
] as const

export const REGIONS = ["West", "East", "South", "North"] as const
export const CROP_TYPES = ["Maize", "Beans", "Palm Oil", "Cocoa"] as const
export const SOIL_TYPES = [
  "Loamy",
  "Clayey",
  "Sandy",
  "Alluvial",
  "Ferruginous",
] as const
export const WEATHER_CONDITIONS = [
  "Sunny",
  "Rainy",
  "Cloudy",
  "Dry Harmattan",
] as const
export const PEST_LEVELS = ["Low", "Medium", "High"] as const

export type FieldForm = {
  State: (typeof NIGERIAN_STATES)[number]
  Region: (typeof REGIONS)[number]
  Crop_Type: (typeof CROP_TYPES)[number]
  Soil_Type: (typeof SOIL_TYPES)[number]
  Temperature: number
  Rainfall: number
  Weather_Condition: (typeof WEATHER_CONDITIONS)[number]
  N: number
  P: number
  K: number
  Fertilizer_Usage: number
  Irrigation_Usage: number
  Days_to_Harvest: number
  Pest_Infestation: (typeof PEST_LEVELS)[number]
}

export type YieldParameters = FieldForm

// Keep the API's PascalCase field mapping in one place for future model changes.
export const PAYLOAD_KEYS = {
  State: "State",
  Region: "Region",
  Crop_Type: "Crop_Type",
  Soil_Type: "Soil_Type",
  Temperature: "Temperature",
  Rainfall: "Rainfall",
  Weather_Condition: "Weather_Condition",
  N: "N",
  P: "P",
  K: "K",
  Fertilizer_Usage: "Fertilizer_Usage",
  Irrigation_Usage: "Irrigation_Usage",
  Days_to_Harvest: "Days_to_Harvest",
  Pest_Infestation: "Pest_Infestation",
} as const satisfies Record<keyof FieldForm, string>

export type YieldPrediction = {
  crop_yield_prediction: number
  model_bias_intercept: number
  feature_contributions: Record<string, number>
}

export type YieldScenario = {
  id: string
  name: string
  location: string
  description: string
  values: FieldForm
}

export const DEFAULT_YIELD_PARAMETERS: YieldParameters = {
  State: "Oyo",
  Region: "West",
  Crop_Type: "Maize",
  Soil_Type: "Loamy",
  Temperature: 28,
  Rainfall: 1200,
  Weather_Condition: "Cloudy",
  N: 72,
  P: 48,
  K: 46,
  Fertilizer_Usage: 180,
  Irrigation_Usage: 240,
  Days_to_Harvest: 110,
  Pest_Infestation: "Low",
}

export const PRESET_SCENARIOS: readonly YieldScenario[] = [
  {
    id: "ondo-cocoa",
    name: "Ondo Cocoa Farm",
    location: "Ondo · West",
    description: "Rain-fed cocoa plot",
    values: {
      State: "Ondo",
      Region: "West",
      Crop_Type: "Cocoa",
      Soil_Type: "Loamy",
      Temperature: 27,
      Rainfall: 1500,
      Weather_Condition: "Rainy",
      N: 90,
      P: 40,
      K: 70,
      Fertilizer_Usage: 200,
      Irrigation_Usage: 200,
      Days_to_Harvest: 270,
      Pest_Infestation: "Low",
    },
  },
  {
    id: "kano-beans",
    name: "Kano Beans Field",
    location: "Kano · North",
    description: "Dry-season beans with irrigation",
    values: {
      State: "Kano",
      Region: "North",
      Crop_Type: "Beans",
      Soil_Type: "Sandy",
      Temperature: 22,
      Rainfall: 500,
      Weather_Condition: "Dry Harmattan",
      N: 110,
      P: 45,
      K: 60,
      Fertilizer_Usage: 250,
      Irrigation_Usage: 600,
      Days_to_Harvest: 120,
      Pest_Infestation: "Medium",
    },
  },
  {
    id: "delta-palm-oil",
    name: "Delta Palm Oil Grove",
    location: "Delta · South",
    description: "Warm oil palm plot with steady rain",
    values: {
      State: "Delta",
      Region: "South",
      Crop_Type: "Palm Oil",
      Soil_Type: "Alluvial",
      Temperature: 28,
      Rainfall: 1900,
      Weather_Condition: "Rainy",
      N: 100,
      P: 50,
      K: 75,
      Fertilizer_Usage: 230,
      Irrigation_Usage: 350,
      Days_to_Harvest: 210,
      Pest_Infestation: "Low",
    },
  },
]

export function isYieldPrediction(value: unknown): value is YieldPrediction {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false
  }

  const record = value as Record<string, unknown>
  const contributions = record.feature_contributions

  return (
    typeof record.crop_yield_prediction === "number" &&
    Number.isFinite(record.crop_yield_prediction) &&
    typeof record.model_bias_intercept === "number" &&
    Number.isFinite(record.model_bias_intercept) &&
    contributions !== null &&
    typeof contributions === "object" &&
    !Array.isArray(contributions) &&
    Object.values(contributions).every(
      (contribution) =>
        typeof contribution === "number" && Number.isFinite(contribution),
    )
  )
}
