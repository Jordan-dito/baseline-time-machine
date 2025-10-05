import { mockBaselineData, MockBaselineData } from './mock-data';

// Flag para controlar si usar datos mock como fallback
export const USE_MOCK_FALLBACK = true;

// Tipos para la capa de datos
export interface BaselineInfo {
  since?: number;
  status?: string;
}

export interface FeatureInfo {
  id: string;
  name: string;
  baseline: BaselineInfo | null;
}

// Cache para evitar recálculos
let cachedFeatures: FeatureInfo[] | null = null;
let cachedBaselineMap: Map<string, BaselineInfo> | null = null;
let initializationPromise: Promise<void> | null = null;

/**
 * Inicializa los datos una sola vez
 */
async function initializeData(): Promise<void> {
  if (cachedFeatures || initializationPromise) {
    return initializationPromise || Promise.resolve();
  }

  initializationPromise = (async () => {
    // Cargar features reales de web-features usando import dinámico
    let realFeatures: any[] = [];
    try {
      const wf = await import('web-features');
      const featuresObj: Record<string, any> = (wf as any).features || {};
      realFeatures = Object.values(featuresObj).filter((f: any) => f && f.name);
    } catch (error) {
      console.warn('No se pudo cargar web-features, usando solo datos mock');
    }

    // Combinar con datos mock
    const combinedFeatures: FeatureInfo[] = realFeatures.map((f: any) => {
      const id = f.name.toLowerCase().replace(/\s+/g, '-');
      const realBaseline = f.status?.baseline;
      
      // Si hay datos reales de Baseline, usarlos
      if (realBaseline && (realBaseline.since || realBaseline.status)) {
        return {
          id,
          name: f.name,
          baseline: {
            since: realBaseline.since ? parseInt(String(realBaseline.since), 10) : undefined,
            status: realBaseline.status
          }
        };
      }

      // Si no hay datos reales y el flag está activo, usar mock data
      if (USE_MOCK_FALLBACK) {
        const mockData = mockBaselineData[id];
        if (mockData) {
          return {
            id,
            name: f.name,
            baseline: {
              since: mockData.since,
              status: mockData.status
            }
          };
        }
      }

      // Sin datos disponibles
      return {
        id,
        name: f.name,
        baseline: null
      };
    });

    cachedFeatures = combinedFeatures;
    console.log(`✅ Datos inicializados: ${combinedFeatures.length} features, ${combinedFeatures.filter(f => f.baseline).length} con datos Baseline`);
  })();

  return initializationPromise;
}

/**
 * Obtiene todas las features combinando web-features + mock-data
 */
export async function getAllFeatures(): Promise<FeatureInfo[]> {
  await initializeData();
  return cachedFeatures || [];
}

/**
 * Obtiene información de Baseline para IDs específicos
 */
export async function getBaselineForIds(ids: string[]): Promise<Map<string, BaselineInfo>> {
  if (cachedBaselineMap) {
    const result = new Map<string, BaselineInfo>();
    for (const id of ids) {
      const info = cachedBaselineMap.get(id);
      if (info) {
        result.set(id, info);
      }
    }
    return result;
  }

  const features = await getAllFeatures();
  const result = new Map<string, BaselineInfo>();

  for (const feature of features) {
    if (ids.includes(feature.id) && feature.baseline) {
      result.set(feature.id, feature.baseline);
    }
  }

  return result;
}

/**
 * Busca features por nombre (case-insensitive)
 */
export async function findFeaturesByName(query: string): Promise<FeatureInfo[]> {
  const features = await getAllFeatures();
  const lowerQuery = query.toLowerCase();
  
  return features.filter(f => 
    f.name.toLowerCase().includes(lowerQuery) ||
    f.id.includes(lowerQuery)
  );
}

/**
 * Obtiene estadísticas de Baseline para un año específico
 */
export async function getBaselineStats(year: number): Promise<{
  total: number;
  baseline: number;
  notBaseline: number;
  features: FeatureInfo[];
}> {
  const features = await getAllFeatures();
  const baselineFeatures: FeatureInfo[] = [];
  let baselineCount = 0;

  for (const feature of features) {
    if (feature.baseline) {
      const { since, status } = feature.baseline;
      let isBaseline = false;

      if (since !== undefined) {
        isBaseline = since <= year;
      } else if (status === 'high' || status === 'low') {
        isBaseline = true;
      }

      if (isBaseline) {
        baselineCount++;
        baselineFeatures.push(feature);
      }
    }
  }

  return {
    total: features.length,
    baseline: baselineCount,
    notBaseline: features.length - baselineCount,
    features: baselineFeatures
  };
}

/**
 * Limpia el cache (útil para testing o cuando cambian los datos)
 */
export function clearCache(): void {
  cachedFeatures = null;
  cachedBaselineMap = null;
}

/**
 * Verifica si una feature es Baseline para un año específico
 */
export async function isBaselineForYear(featureId: string, year: number): Promise<boolean> {
  const baselineMap = await getBaselineForIds([featureId]);
  const info = baselineMap.get(featureId);
  
  if (!info) return false;

  if (info.since !== undefined) {
    return info.since <= year;
  }

  return info.status === 'high' || info.status === 'low';
}

// Versiones síncronas para el panel (usa cache)
/**
 * Inicializa datos síncronamente usando solo mock data
 */
export function initializeWithMockData(): void {
  if (cachedFeatures) return;
  
  // Crear features mock directamente
  const mockFeatures: FeatureInfo[] = Object.entries(mockBaselineData).map(([id, baseline]) => ({
    id,
    name: id.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    baseline: {
      since: baseline.since,
      status: baseline.status
    }
  }));
  
  cachedFeatures = mockFeatures;
  console.log(`✅ Datos mock inicializados: ${mockFeatures.length} features`);
}

/**
 * Versión síncrona que requiere que getAllFeatures() haya sido llamado antes
 */
export function getAllFeaturesSync(): FeatureInfo[] {
  if (!cachedFeatures) {
    initializeWithMockData();
  }
  return cachedFeatures || [];
}

/**
 * Versión síncrona de getBaselineStats
 */
export function getBaselineStatsSync(year: number): {
  total: number;
  baseline: number;
  notBaseline: number;
  features: FeatureInfo[];
} {
  const features = getAllFeaturesSync();
  const baselineFeatures: FeatureInfo[] = [];
  let baselineCount = 0;

  for (const feature of features) {
    if (feature.baseline) {
      const { since, status } = feature.baseline;
      let isBaseline = false;

      if (since !== undefined) {
        isBaseline = since <= year;
      } else if (status === 'high' || status === 'low') {
        isBaseline = true;
      }

      if (isBaseline) {
        baselineCount++;
        baselineFeatures.push(feature);
      }
    }
  }

  return {
    total: features.length,
    baseline: baselineCount,
    notBaseline: features.length - baselineCount,
    features: baselineFeatures
  };
}

/**
 * Versión síncrona de isBaselineForYear
 */
export function isBaselineForYearSync(featureId: string, year: number): boolean {
  const features = getAllFeaturesSync();
  const feature = features.find(f => f.id === featureId);
  
  if (!feature || !feature.baseline) return false;

  const { since, status } = feature.baseline;

  if (since !== undefined) {
    return since <= year;
  }

  return status === 'high' || status === 'low';
}
