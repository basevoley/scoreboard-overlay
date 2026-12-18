import React from 'react';
import type { MatchDetails } from '../types/matchDetails';
import type { MatchEvent, EffectPayload } from '../types/matchData';
import type { OverlayConfig, RuntimeConfig, SeasonMode } from '../types/config';

const POSITIONS = ['top', 'top-left', 'top-right', 'bottom', 'bottom-right', 'bottom-left', 'center'];
const SEASON_MODES: SeasonMode[] = ['auto', 'on', 'off'];

interface DevControlsProps {
  matchDetails: MatchDetails;
  config: OverlayConfig;
  seasonMode: SeasonMode;
  setSeasonMode: (mode: SeasonMode) => void;
  setMatchEvent: React.Dispatch<React.SetStateAction<MatchEvent | null>>;
  setEffect: React.Dispatch<React.SetStateAction<EffectPayload | null>>;
  setConfig: React.Dispatch<React.SetStateAction<RuntimeConfig | null>>;
}

const DevControls = ({ matchDetails, config, seasonMode, setSeasonMode, setMatchEvent, setEffect, setConfig }: DevControlsProps) => {
  const triggerMatchEvent = (eventType: string, eventDetails: { text: string; team: string }) => {
    setMatchEvent({ timestamp: Date.now(), type: eventType, details: eventDetails });
  };

  const triggerEffect = (parts: { text?: boolean; crowd: boolean }) => {
    setEffect({
      id: Date.now(),
      team: 'teamA',
      ...(parts.text && { text: { content: `PUNTAZO ${matchDetails.teams.teamA.toUpperCase()}!!!`, effect: 'pop' as const } }),
      crowd: parts.crowd,
      durationMs: 4000,
    });
  };

  const toggleComponent = (key: keyof RuntimeConfig) => {
    setConfig((prev) => prev ? ({
      ...prev,
      [key]: { ...(prev[key] as object), enabled: !(prev[key] as { enabled: boolean }).enabled },
    }) : prev);
  };

  const setSection = <S extends keyof RuntimeConfig, K extends keyof RuntimeConfig[S]>(
    section: S,
    key: K,
    value: RuntimeConfig[S][K],
  ) => {
    setConfig((prev) => prev ? ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }) : prev);
  };

  const setPosition = (section: keyof RuntimeConfig, value: string) => {
    setConfig(prev => prev ? ({ ...prev, [section]: { ...prev[section], position: value } }) : prev);
  };

  const PositionSelect = ({ id, section }: { id: string; section: keyof RuntimeConfig }) => (
    <select
      id={id}
      value={(config[section] as { position: string }).position}
      onChange={(e) => setPosition(section, e.target.value)}
    >
      {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
    </select>
  );

  return (
    <div className="controls">
      <button onClick={() => toggleComponent('scoreboard')}>
        Toggle Scoreboard (Enabled: {config.scoreboard.enabled.toString()})
      </button>
      <button onClick={() => setSection('scoreboard', 'type', config.scoreboard.type === 'classic' ? 'vertical-table' : 'classic')}>
        Switch Scoreboard Style (Current: {config.scoreboard.type})
      </button>
      <label htmlFor="position-select" style={{ marginLeft: '15px' }}>Position:</label>
      <PositionSelect id="position-select" section="scoreboard" />
      {config.scoreboard.type === 'vertical-table' && (
        <button onClick={() => setSection('scoreboard', 'showHistory', !config.scoreboard.showHistory)}>
          Toggle History (Current: {config.scoreboard.showHistory.toString()})
        </button>
      )}
      <button onClick={() => triggerMatchEvent('referee-call', { text: 'Fault', team: matchDetails.teams.teamA })}>
        Fault
      </button>
      <button onClick={() => triggerMatchEvent('timeout', { text: 'Timeout', team: matchDetails.teams.teamA })}>
        Timeout
      </button>
      <button onClick={() => triggerMatchEvent('substitution', { text: 'Substitution', team: matchDetails.teams.teamA })}>
        Player Substitution
      </button>
      <button onClick={() => triggerEffect({ text: true, crowd: true })}>
        Celebration (text + crowd)
      </button>
      <button onClick={() => triggerEffect({ text: true, crowd: false })}>
        Celebration (text only)
      </button>
      <button onClick={() => triggerEffect({ crowd: true })}>
        Celebration (crowd only)
      </button>
      <button onClick={() => toggleComponent('matchup')}>
        Toggle Matchup ({config.matchup.enabled.toString()})
      </button>
      <button onClick={() => toggleComponent('lowerThird')}>
        Toggle LowerThird ({config.lowerThird.enabled.toString()})
      </button>
      <button onClick={() => toggleComponent('socialMedia')}>
        Toggle SocialMedia ({config.socialMedia.enabled.toString()})
      </button>
      <PositionSelect id="socialmedia-position-select" section="socialMedia" />
      <button onClick={() => toggleComponent('teamComparison')}>
        Toggle TeamComparison ({config.teamComparison.enabled.toString()})
      </button>
      <button onClick={() => toggleComponent('afterMatch')}>
        Toggle AfterMatch ({config.afterMatch.enabled.toString()})
      </button>
      <button onClick={() => setSection('afterMatch', 'showStats', !config.afterMatch.showStats)}>
        Toggle AfterMatch stats ({config.afterMatch.showStats.toString()})
      </button>
      <button onClick={() => toggleComponent('sponsors')}>
        Toggle SponsorsPanel ({config.sponsors.enabled.toString()})
      </button>
      <button onClick={() => toggleComponent('subscribe')}>
        Toggle Subscribe ({config.subscribe.enabled.toString()})
      </button>
      <PositionSelect id="subscribe-position-select" section="subscribe" />
      <button onClick={() => toggleComponent('lineup')}>
        Toggle Lineup ({config.lineup.enabled.toString()})
      </button>
      <button onClick={() => setSection('lineup', 'showStats', !config.lineup.showStats)}>
        Toggle Lineup stats ({config.lineup.showStats.toString()})
      </button>
      <span style={{ marginLeft: '15px' }}>Christmas:</span>
      {SEASON_MODES.map((mode) => (
        <button key={mode} onClick={() => setSeasonMode(mode)} aria-pressed={seasonMode === mode}>
          {mode}{seasonMode === mode ? ' ✓' : ''}
        </button>
      ))}
    </div>
  );
};

export default DevControls;
