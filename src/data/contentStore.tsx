import { STATIONS, StationData, StationId } from './stations';

/**
 * Station content. Static since the /admin inline CMS was removed (9 Dec 2026); edit
 * src/data/stations.ts instead. Kept as a hook so the call sites stay unchanged.
 */
const CONTENT: { stations: Record<StationId, StationData> } = { stations: STATIONS };

export function useContent() {
  return CONTENT;
}
