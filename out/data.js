"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.USE_MOCK_FALLBACK = void 0;
exports.getAllFeatures = getAllFeatures;
exports.getBaselineForIds = getBaselineForIds;
exports.findFeaturesByName = findFeaturesByName;
exports.getBaselineStats = getBaselineStats;
exports.clearCache = clearCache;
exports.isBaselineForYear = isBaselineForYear;
exports.initializeWithMockData = initializeWithMockData;
exports.getAllFeaturesSync = getAllFeaturesSync;
exports.getBaselineStatsSync = getBaselineStatsSync;
exports.isBaselineForYearSync = isBaselineForYearSync;
const mock_data_1 = require("./mock-data");
// Flag para controlar si usar datos mock como fallback
exports.USE_MOCK_FALLBACK = true;
// Cache para evitar recálculos
let cachedFeatures = null;
let cachedBaselineMap = null;
let initializationPromise = null;
/**
 * Inicializa los datos una sola vez
 */
async function initializeData() {
    if (cachedFeatures || initializationPromise) {
        return initializationPromise || Promise.resolve();
    }
    initializationPromise = (async () => {
        // Cargar features reales de web-features usando import dinámico
        let realFeatures = [];
        try {
            const wf = await Promise.resolve().then(() => __importStar(require('web-features')));
            const featuresObj = wf.features || {};
            realFeatures = Object.values(featuresObj).filter((f) => f && f.name);
        }
        catch (error) {
            console.warn('No se pudo cargar web-features, usando solo datos mock');
        }
        // Combinar con datos mock
        const combinedFeatures = realFeatures.map((f) => {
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
            if (exports.USE_MOCK_FALLBACK) {
                const mockData = mock_data_1.mockBaselineData[id];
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
async function getAllFeatures() {
    await initializeData();
    return cachedFeatures || [];
}
/**
 * Obtiene información de Baseline para IDs específicos
 */
async function getBaselineForIds(ids) {
    if (cachedBaselineMap) {
        const result = new Map();
        for (const id of ids) {
            const info = cachedBaselineMap.get(id);
            if (info) {
                result.set(id, info);
            }
        }
        return result;
    }
    const features = await getAllFeatures();
    const result = new Map();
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
async function findFeaturesByName(query) {
    const features = await getAllFeatures();
    const lowerQuery = query.toLowerCase();
    return features.filter(f => f.name.toLowerCase().includes(lowerQuery) ||
        f.id.includes(lowerQuery));
}
/**
 * Obtiene estadísticas de Baseline para un año específico
 */
async function getBaselineStats(year) {
    const features = await getAllFeatures();
    const baselineFeatures = [];
    let baselineCount = 0;
    for (const feature of features) {
        if (feature.baseline) {
            const { since, status } = feature.baseline;
            let isBaseline = false;
            if (since !== undefined) {
                isBaseline = since <= year;
            }
            else if (status === 'high' || status === 'low') {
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
function clearCache() {
    cachedFeatures = null;
    cachedBaselineMap = null;
}
/**
 * Verifica si una feature es Baseline para un año específico
 */
async function isBaselineForYear(featureId, year) {
    const baselineMap = await getBaselineForIds([featureId]);
    const info = baselineMap.get(featureId);
    if (!info)
        return false;
    if (info.since !== undefined) {
        return info.since <= year;
    }
    return info.status === 'high' || info.status === 'low';
}
// Versiones síncronas para el panel (usa cache)
/**
 * Inicializa datos síncronamente usando solo mock data
 */
function initializeWithMockData() {
    if (cachedFeatures)
        return;
    // Crear features mock directamente
    const mockFeatures = Object.entries(mock_data_1.mockBaselineData).map(([id, baseline]) => ({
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
function getAllFeaturesSync() {
    if (!cachedFeatures) {
        initializeWithMockData();
    }
    return cachedFeatures || [];
}
/**
 * Versión síncrona de getBaselineStats
 */
function getBaselineStatsSync(year) {
    const features = getAllFeaturesSync();
    const baselineFeatures = [];
    let baselineCount = 0;
    for (const feature of features) {
        if (feature.baseline) {
            const { since, status } = feature.baseline;
            let isBaseline = false;
            if (since !== undefined) {
                isBaseline = since <= year;
            }
            else if (status === 'high' || status === 'low') {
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
function isBaselineForYearSync(featureId, year) {
    const features = getAllFeaturesSync();
    const feature = features.find(f => f.id === featureId);
    if (!feature || !feature.baseline)
        return false;
    const { since, status } = feature.baseline;
    if (since !== undefined) {
        return since <= year;
    }
    return status === 'high' || status === 'low';
}
