import React, { useState, useEffect } from 'react';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { getClients } from '../../store/clientsStore';
import '../../styles/superadmin/IndiaMapCard.css';

const INDIA_TOPO = '/india.json';

const IndiaMapCard = ({ darkMode }) => {
  const [clients, setClients] = useState(getClients);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const handler = () => setClients(getClients());
    window.addEventListener('clientsUpdated', handler);
    return () => window.removeEventListener('clientsUpdated', handler);
  }, []);

  const mapped = clients.filter(c => c.coords);
  const active = mapped.filter(c => c.status === 'Active').length;

  return (
    <div className="india-map-card">
      <div className="india-map-header">
        <div>
          <h3 className="india-map-title">Clients</h3>
          <p className="india-map-subtitle">{mapped.length} client location{mapped.length !== 1 ? 's' : ''} across India</p>
        </div>
        <div className="india-map-kpi-row">
          <div className="india-map-kpi">
            <span className="india-map-kpi-val">{mapped.length}</span>
            <span className="india-map-kpi-lbl">Total</span>
          </div>
          <div className="india-map-kpi india-map-kpi--active">
            <span className="india-map-kpi-val">{active}</span>
            <span className="india-map-kpi-lbl">Active</span>
          </div>
          <div className="india-map-kpi india-map-kpi--inactive">
            <span className="india-map-kpi-val">{mapped.length - active}</span>
            <span className="india-map-kpi-lbl">Inactive</span>
          </div>
        </div>
      </div>

      <div className="india-map-container">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 900, center: [82, 22] }}
          width={400}
          height={420}
          style={{ width: '100%', height: '100%' }}
        >
          <ZoomableGroup>
            <Geographies geography={INDIA_TOPO}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={darkMode ? '#334155' : '#E8F4FD'}
                    stroke={darkMode ? '#475569' : '#93c5fd'}
                    strokeWidth={0.5}
                    style={{
                      default: { outline: 'none' },
                      hover:   { fill: darkMode ? '#475569' : '#bfdbfe', outline: 'none' },
                      pressed: { outline: 'none' },
                    }}
                  />
                ))
              }
            </Geographies>

            {mapped.map((client) => (
              <Marker
                key={client.id}
                coordinates={client.coords}
                onMouseEnter={() => setHovered(client.id)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* pulse ring */}
                <circle
                  r={12} fill={client.status === 'Active' ? '#5D87FF' : '#94a3b8'}
                  opacity={0.18}
                >
                  <animate attributeName="r" from="8" to="18" dur="1.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.25" to="0" dur="1.8s" repeatCount="indefinite" />
                </circle>

                {/* pin dot */}
                <circle
                  r={6}
                  fill={client.status === 'Active' ? '#5D87FF' : '#94a3b8'}
                  stroke="white"
                  strokeWidth={2}
                  style={{ cursor: 'pointer' }}
                />

                {/* tooltip on hover */}
                {hovered === client.id && (
                  <g>
                    <rect x={-52} y={-46} width={104} height={34} rx={6}
                      fill={darkMode ? '#1e293b' : '#0f172a'} opacity={0.92} />
                    <text textAnchor="middle" y={-28}
                      style={{ fontSize: '7.5px', fontWeight: '700', fill: '#ffffff', fontFamily: 'inherit' }}>
                      {client.name}
                    </text>
                    <text textAnchor="middle" y={-18}
                      style={{ fontSize: '6.5px', fill: '#94a3b8', fontFamily: 'inherit' }}>
                      {client.city} · {client.company}
                    </text>
                  </g>
                )}

                {/* city label always visible */}
                {hovered !== client.id && (
                  <text textAnchor="middle" y={-12}
                    style={{ fontSize: '7px', fontWeight: '600', fill: darkMode ? '#94a3b8' : '#334155', fontFamily: 'inherit', pointerEvents: 'none' }}>
                    {client.city}
                  </text>
                )}
              </Marker>
            ))}
          </ZoomableGroup>
        </ComposableMap>
      </div>

      {/* Footer list */}
      <div className="india-map-footer">
        {mapped.map((client, i) => (
          <div key={client.id} className="india-map-stat">
            <span className={`india-map-dot ${client.status !== 'Active' ? 'india-map-dot--inactive' : ''}`} />
            <span className="india-map-location">{client.name} · {client.city}</span>
            <span className={`india-map-status ${client.status !== 'Active' ? 'india-map-status--inactive' : ''}`}>
              {client.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IndiaMapCard;
