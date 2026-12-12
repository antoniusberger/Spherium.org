import React, { useRef } from 'react';
import { AtlasProvider } from '../state/AtlasContext';
import { AtlasHero } from '../components/atlas/AtlasHero';
import { AtlasMapHandle } from '../components/atlas/AtlasMap';
import { GlobalKpiStrip } from '../components/atlas/GlobalKpiStrip';
import { LandPollutionSection } from '../components/sections/LandPollutionSection';
import { DepthInventorySection } from '../components/sections/DepthInventorySection';
import { EcosystemImpactSection } from '../components/sections/EcosystemImpactSection';
import { ProjectionSimulatorSection } from '../components/sections/ProjectionSimulatorSection';
import { SourcesSection } from '../components/sections/SourcesSection';

export const AtlasHomePage: React.FC = () => {
  const mapRef = useRef<AtlasMapHandle | null>(null);

  return (
    <AtlasProvider>
      <div className="w-full">
        <AtlasHero mapRef={mapRef} />
        <GlobalKpiStrip mapRef={mapRef} />
        <LandPollutionSection mapRef={mapRef} />
        <DepthInventorySection />
        <EcosystemImpactSection />
        <ProjectionSimulatorSection />
        <SourcesSection />
      </div>
    </AtlasProvider>
  );
};
