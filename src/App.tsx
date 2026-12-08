/**
 * User Interface module – top-level navigation between the eight screens designed in Figma.
 */
import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { AiPlayer } from './ai/aiPlayer';
import { ScreenTransition } from './components/ui/ScreenTransition';
import type { Color, Difficulty } from './core/types';
import { DifficultyScreen, type ColorChoice } from './screens/DifficultyScreen';
import { GameScreen } from './screens/GameScreen';
import { InstructionsScreen } from './screens/InstructionsScreen';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { OnlineLobbyScreen, type OnlineTransport } from './screens/OnlineLobbyScreen';
import { normalizeCode } from './net/protocol';
import { ModeSelectScreen, type ModeChoice } from './screens/ModeSelectScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { hasSavedGame } from './state/persistence';
import { useSettings } from './state/settings';
import { useChessGame } from './state/useChessGame';

export type ScreenId = 'welcome' | 'menu' | 'mode' | 'difficulty' | 'online' | 'game' | 'instructions' | 'settings';

/** A shared invite link (?join=CODE) opens the online lobby with the code filled in. */
function inviteCodeFromUrl(): string | null {
  if (typeof location === 'undefined') return null;
  return normalizeCode(new URLSearchParams(location.search).get('join') ?? '');
}

export default function App({ aiFactory, onlineTransport }: { aiFactory?: () => AiPlayer; onlineTransport?: OnlineTransport } = {}) {
  const [inviteCode] = useState(inviteCodeFromUrl);
  const { settings } = useSettings();
  const game = useChessGame({ sound: settings.sound, aiFactory });
  const [screen, setScreen] = useState<ScreenId>(inviteCode ? 'online' : 'welcome');
  const [returnTo, setReturnTo] = useState<ScreenId>('welcome');
  const [modeChoice, setModeChoice] = useState<ModeChoice>({ mode: inviteCode ? 'online' : 'pvp', whiteName: 'Player 1', blackName: 'Player 2' });
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  const openAside = (target: 'instructions' | 'settings') => {
    setReturnTo(screen);
    setScreen(target);
  };

  const startPvp = (choice: ModeChoice) => {
    game.newGame({ mode: 'pvp', difficulty, humanColor: 'w', players: { w: choice.whiteName, b: choice.blackName }, timeControlMinutes: settings.timeControlMinutes });
    setScreen('game');
  };

  const startPvc = (level: Difficulty, colorChoice: ColorChoice) => {
    setDifficulty(level);
    const human: Color = colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice;
    const ai = `Stockfish (${level[0].toUpperCase() + level.slice(1)})`;
    const players = human === 'w' ? { w: modeChoice.whiteName, b: ai } : { w: ai, b: modeChoice.whiteName };
    game.newGame({ mode: 'pvc', difficulty: level, humanColor: human, players, timeControlMinutes: settings.timeControlMinutes });
    setScreen('game');
  };

  return (
    <div className="app-glow relative min-h-full">
      <AnimatePresence mode="wait">
        {screen === 'welcome' && (
          <ScreenTransition id="welcome">
            <WelcomeScreen onPlay={() => setScreen('menu')} onHowTo={() => openAside('instructions')} onSettings={() => openAside('settings')} />
          </ScreenTransition>
        )}
        {screen === 'menu' && (
          <ScreenTransition id="menu">
            <MainMenuScreen
              stats={game.stats}
              hasSaved={hasSavedGame()}
              onNewGame={() => setScreen('mode')}
              onContinue={() => game.resume() && setScreen('game')}
              onHowTo={() => openAside('instructions')}
              onSettings={() => openAside('settings')}
              onHome={() => setScreen('welcome')}
            />
          </ScreenTransition>
        )}
        {screen === 'mode' && (
          <ScreenTransition id="mode">
            <ModeSelectScreen
              initial={modeChoice}
              onBack={() => setScreen('menu')}
              onHome={() => setScreen('welcome')}
              onNext={(c) => {
                setModeChoice(c);
                if (c.mode === 'pvp') startPvp(c);
                else if (c.mode === 'online') setScreen('online');
                else setScreen('difficulty');
              }}
            />
          </ScreenTransition>
        )}
        {screen === 'difficulty' && (
          <ScreenTransition id="difficulty">
            <DifficultyScreen initial={difficulty} onBack={() => setScreen('mode')} onStart={startPvc} onHome={() => setScreen('welcome')} />
          </ScreenTransition>
        )}
        {screen === 'online' && (
          <ScreenTransition id="online">
            <OnlineLobbyScreen
              name={modeChoice.whiteName}
              initialCode={inviteCode ?? ''}
              transport={onlineTransport}
              onBack={() => setScreen('mode')}
              onHome={() => setScreen('welcome')}
              onReady={(link, color, players) => {
                game.startOnline(link, color, players);
                setScreen('game');
              }}
            />
          </ScreenTransition>
        )}
        {screen === 'game' && (
          <ScreenTransition id="game">
            <GameScreen
              game={game}
              onMenu={() => {
                game.leave();
                setScreen('menu');
              }}
              onSettings={() => openAside('settings')}
            />
          </ScreenTransition>
        )}
        {screen === 'instructions' && (
          <ScreenTransition id="instructions">
            <InstructionsScreen onBack={() => setScreen(returnTo)} onHome={() => setScreen('welcome')} />
          </ScreenTransition>
        )}
        {screen === 'settings' && (
          <ScreenTransition id="settings">
            <SettingsScreen onBack={() => setScreen(returnTo)} onHome={() => setScreen('welcome')} onResetStats={game.resetStats} />
          </ScreenTransition>
        )}
      </AnimatePresence>
    </div>
  );
}
