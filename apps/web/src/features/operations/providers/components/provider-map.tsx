'use client';

import 'leaflet/dist/leaflet.css';
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css';
import { divIcon, type LatLngExpression } from 'leaflet';
import type { Provider, ProviderStatus } from 'ops-shared';
import { memo, useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { formatCoordinates, formatDateTime } from '@/shared/utils/format';
import { PROVIDER_STATUS_LABELS, isLocationStale } from '../utils/provider-status';

const LONDON: LatLngExpression = [51.505, -0.11];
const OVERVIEW_ZOOM = 12;
/** From here on markers are never grouped, so a chosen provider can always be seen. */
const SINGLE_MARKER_ZOOM = 15;

interface ProviderMapProps {
  providers: Provider[];
  now: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function ProviderMap({ providers, now, selectedId, onSelect }: ProviderMapProps) {
  const [hasTileError, setHasTileError] = useState(false);
  const tileEvents = useMemo(
    () => ({ tileerror: () => setHasTileError(true), tileload: () => setHasTileError(false) }),
    [],
  );
  const selected = providers.find(({ id }) => id === selectedId);
  return (
    <div className="relative size-full">
      <MapContainer center={LONDON} zoom={OVERVIEW_ZOOM} className="size-full">
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          eventHandlers={tileEvents}
        />
        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={36}
          disableClusteringAtZoom={SINGLE_MARKER_ZOOM}
          showCoverageOnHover={false}
          iconCreateFunction={createClusterIcon}
        >
          {providers.map((provider) => (
            <ProviderMarker
              key={provider.id}
              provider={provider}
              isStale={isLocationStale(provider, now)}
              isSelected={provider.id === selectedId}
              onSelect={onSelect}
            />
          ))}
        </MarkerClusterGroup>
        <FlyToProvider provider={selected} />
      </MapContainer>
      {hasTileError && (
        <p
          role="status"
          className="absolute bottom-6 left-2 z-10 rounded-md border bg-popover px-3 py-2 text-sm shadow-sm"
        >
          The map background is not available. Provider positions are still live.
        </p>
      )}
    </div>
  );
}

const createClusterIcon = (cluster: { getChildCount(): number }) =>
  divIcon({
    className: '',
    html: `<span class="provider-cluster">${cluster.getChildCount()}</span>`,
    iconSize: [40, 40],
  });

function createPin(name: string, status: ProviderStatus, isStale: boolean, isSelected: boolean) {
  // Built as an element and not as a string, so a name can never become markup.
  const pin = document.createElement('span');
  pin.className = 'provider-pin';
  pin.dataset.status = status;
  pin.dataset.stale = String(isStale);
  pin.dataset.selected = String(isSelected);
  pin.textContent = name
    .split(' ')
    .map((part) => part[0])
    .join('');
  return divIcon({ className: '', html: pin, iconSize: [32, 32], popupAnchor: [0, -16] });
}

interface ProviderMarkerProps {
  provider: Provider;
  isStale: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const ProviderMarker = memo(function ProviderMarker({
  provider,
  isStale,
  isSelected,
  onSelect,
}: ProviderMarkerProps) {
  const { id, name, status, location, locationUpdatedAt } = provider;
  // A new icon replaces the marker's element, so it is made only when it looks different.
  const icon = useMemo(
    () => createPin(name, status, isStale, isSelected),
    [name, status, isStale, isSelected],
  );
  const { lat, lng } = location;
  const position = useMemo<LatLngExpression>(() => [lat, lng], [lat, lng]);
  const events = useMemo(() => ({ click: () => onSelect(id) }), [id, onSelect]);
  const label = `${name}, ${PROVIDER_STATUS_LABELS[status]}${isStale ? ', stale location' : ''}`;
  return (
    <Marker position={position} icon={icon} title={label} eventHandlers={events}>
      <Popup>
        <strong>{name}</strong>
        <br />
        {PROVIDER_STATUS_LABELS[status]}
        {isStale && ' · stale location'}
        <br />
        {formatCoordinates(location)}
        <br />
        Last update {formatDateTime(locationUpdatedAt)}
      </Popup>
    </Marker>
  );
});

/** Moves to a provider when it is chosen. It does not follow it, so the user can look around. */
function FlyToProvider({ provider }: { provider: Provider | undefined }) {
  const map = useMap();
  const id = provider?.id;
  useEffect(() => {
    if (!provider) return;
    const { lat, lng } = provider.location;
    const zoom = Math.max(map.getZoom(), SINGLE_MARKER_ZOOM);
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.setView([lat, lng], zoom, { animate });
    // Only a new choice moves the map, not every new position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, map]);
  return null;
}
