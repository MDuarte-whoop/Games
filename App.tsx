
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { VOCABULARY, GAME_TIME, WORDS_PER_ROUND } from './constants';
import { GameStatus, GameState } from './types';
import Button from './components/Button';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    status: GameStatus.START,
    teams: [
      { name: 'The Geniuses', players: [], currentPlayerIndex: 0 },
      { name: 'The Legends', players: [], currentPlayerIndex: 0 }
    ],
    currentTeamIndex: 0,
    scores: [0, 0],
    currentWords: [],
    timeLeft: GAME_TIME,
    gameStartTime: null,
    totalGameDurationMinutes: 10,
    roundCount: 1,
  });

  const [inputTeamA, setInputTeamA] = useState('The Geniuses');
  const [inputTeamB, setInputTeamB] = useState('The Legends');
  const [inputPlayersA, setInputPlayersA] = useState('');
  const [inputPlayersB, setInputPlayersB] = useState('');
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const teamTheme = state.currentTeamIndex === 0 
    ? { primary: 'fuchsia', secondary: 'purple', accent: 'fuchsia-400', bg: 'from-fuchsia-500/20 to-purple-500/20' }
    : { primary: 'orange', secondary: 'amber', accent: 'orange-400', bg: 'from-orange-500/20 to-amber-500/20' };

  const currentTeam = state.teams[state.currentTeamIndex];
  const currentPlayer = currentTeam.players[currentTeam.currentPlayerIndex] || `Player ${currentTeam.currentPlayerIndex + 1}`;

  const shuffleAndPickWords = useCallback(() => {
    const shuffled = [...VOCABULARY].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, WORDS_PER_ROUND).map(w => ({ text: w, guessed: false }));
  }, []);

  const goToSetup = () => setState(prev => ({ ...prev, status: GameStatus.SETUP }));

  const startGame = () => {
    const playersA = inputPlayersA.split(',').map(s => s.trim()).filter(s => s !== '');
    const playersB = inputPlayersB.split(',').map(s => s.trim()).filter(s => s !== '');
    
    setState(prev => ({
      ...prev,
      status: GameStatus.SUMMARY, // Start with a summary screen to show who goes first
      gameStartTime: Date.now(),
      teams: [
        { name: inputTeamA || 'Team A', players: playersA.length ? playersA : ['Player 1'], currentPlayerIndex: 0 },
        { name: inputTeamB || 'Team B', players: playersB.length ? playersB : ['Player 1'], currentPlayerIndex: 0 }
      ]
    }));
  };

  const startRound = () => {
    const nextWords = shuffleAndPickWords();
    setState(prev => ({
      ...prev,
      status: GameStatus.PLAYING,
      currentWords: nextWords,
      timeLeft: GAME_TIME
    }));
  };

  const endRound = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    setState(prev => {
      const roundScore = prev.currentWords.filter(w => w.guessed).length;
      const newScores: [number, number] = [prev.scores[0], prev.scores[1]];
      newScores[prev.currentTeamIndex] += roundScore;

      // Check if total game time has elapsed
      const elapsedMinutes = prev.gameStartTime ? (Date.now() - prev.gameStartTime) / 60000 : 0;
      const isGameOver = elapsedMinutes >= prev.totalGameDurationMinutes;

      if (isGameOver) {
        return { ...prev, scores: newScores, status: GameStatus.GAME_OVER };
      }

      // Rotate players and teams
      const nextTeamIndex = prev.currentTeamIndex === 0 ? 1 : 0;
      const updatedTeams = [...prev.teams] as [any, any];
      
      if (prev.currentTeamIndex === 1) {
        updatedTeams[0].currentPlayerIndex = (updatedTeams[0].currentPlayerIndex + 1) % updatedTeams[0].players.length;
        updatedTeams[1].currentPlayerIndex = (updatedTeams[1].currentPlayerIndex + 1) % updatedTeams[1].players.length;
      }

      return {
        ...prev,
        scores: newScores,
        status: GameStatus.SUMMARY,
        currentTeamIndex: nextTeamIndex,
        teams: updatedTeams,
        roundCount: prev.currentTeamIndex === 1 ? prev.roundCount + 1 : prev.roundCount
      };
    });
  }, []);

  useEffect(() => {
    if (state.status === GameStatus.PLAYING && state.timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setState(prev => {
          if (prev.timeLeft <= 1) {
            endRound();
            return { ...prev, timeLeft: 0 };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.status, endRound]);

  const toggleWord = (index: number) => {
    setState(prev => {
      const newWords = [...prev.currentWords];
      newWords[index].guessed = !newWords[index].guessed;
      return { ...prev, currentWords: newWords };
    });
  };

  const resetGame = () => {
    setState({
      status: GameStatus.START,
      teams: [
        { name: 'The Geniuses', players: [], currentPlayerIndex: 0 },
        { name: 'The Legends', players: [], currentPlayerIndex: 0 }
      ],
      currentTeamIndex: 0,
      scores: [0, 0],
      currentWords: [],
      timeLeft: GAME_TIME,
      gameStartTime: null,
      totalGameDurationMinutes: 10,
      roundCount: 1,
    });
  };

  const getTimerColor = () => {
    if (state.timeLeft > 15) return 'bg-emerald-400';
    if (state.timeLeft > 7) return 'bg-amber-400';
    return 'bg-rose-500';
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Dynamic Header */}
      {state.status !== GameStatus.START && state.status !== GameStatus.SETUP && (
        <div className="w-full max-w-lg mb-8 flex justify-between items-center glass p-5 rounded-[2rem] shadow-2xl transition-all duration-500">
          <div className={`transition-all duration-500 p-3 rounded-2xl flex-1 ${state.currentTeamIndex === 0 ? 'bg-fuchsia-500/20 ring-2 ring-fuchsia-500/50 scale-105' : 'opacity-40'}`}>
            <p className="text-[10px] uppercase font-black tracking-widest text-fuchsia-400 truncate">{state.teams[0].name}</p>
            <p className="text-3xl font-black text-white">{state.scores[0]}</p>
          </div>
          
          <div className="text-center px-4 flex-shrink-0">
             <div className="bg-white/10 px-4 py-1 rounded-full mb-1">
               <p className="text-white/60 text-[10px] uppercase font-black tracking-[0.2em]">Round {state.roundCount}</p>
             </div>
             <div className="h-1 w-12 bg-white/20 mx-auto rounded-full"></div>
          </div>

          <div className={`transition-all duration-500 p-3 rounded-2xl text-right flex-1 ${state.currentTeamIndex === 1 ? 'bg-orange-500/20 ring-2 ring-orange-500/50 scale-105' : 'opacity-40'}`}>
            <p className="text-[10px] uppercase font-black tracking-widest text-orange-400 truncate">{state.teams[1].name}</p>
            <p className="text-3xl font-black text-white">{state.scores[1]}</p>
          </div>
        </div>
      )}

      <div className="w-full max-w-lg">
        {state.status === GameStatus.START && (
          <div className="text-center space-y-10 py-10">
            <div className="relative inline-block">
              <div className="absolute -inset-4 bg-gradient-to-r from-fuchsia-600 to-orange-600 rounded-full blur-3xl opacity-30 animate-pulse"></div>
              <h1 className="relative text-7xl font-black italic tracking-tighter text-white drop-shadow-2xl">
                30<span className="text-fuchsia-500">SEC</span>ONDS
              </h1>
            </div>
            
            <div className="glass p-8 rounded-[2.5rem] space-y-4">
              <p className="text-slate-200 text-lg font-medium leading-relaxed">
                The ultimate vocabulary showdown. Fast thinking, faster talking.
              </p>
            </div>
            
            <Button onClick={goToSetup} className="w-full py-6 text-2xl uppercase tracking-widest shadow-2xl hover:scale-[1.02]">
              Set Up Game
            </Button>
          </div>
        )}

        {state.status === GameStatus.SETUP && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            <h2 className="text-4xl font-black text-white text-center italic tracking-tight">Game Settings</h2>
            
            <div className="glass p-6 rounded-[2rem] space-y-6">
              {/* Team A Setup */}
              <div className="space-y-3">
                <label className="text-[10px] uppercase font-black text-fuchsia-400 tracking-widest">Team A Name & Players</label>
                <input 
                  value={inputTeamA}
                  onChange={e => setInputTeamA(e.target.value)}
                  placeholder="Team A Name"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-fuchsia-500"
                />
                <textarea 
                  value={inputPlayersA}
                  onChange={e => setInputPlayersA(e.target.value)}
                  placeholder="Player Names (separated by commas)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-fuchsia-500 h-20"
                />
              </div>

              {/* Team B Setup */}
              <div className="space-y-3">
                <label className="text-[10px] uppercase font-black text-orange-400 tracking-widest">Team B Name & Players</label>
                <input 
                  value={inputTeamB}
                  onChange={e => setInputTeamB(e.target.value)}
                  placeholder="Team B Name"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-orange-500"
                />
                <textarea 
                  value={inputPlayersB}
                  onChange={e => setInputPlayersB(e.target.value)}
                  placeholder="Player Names (separated by commas)"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-orange-500 h-20"
                />
              </div>

              {/* Duration Setup */}
              <div className="space-y-3">
                <label className="text-[10px] uppercase font-black text-emerald-400 tracking-widest flex justify-between">
                  <span>Game Duration</span>
                  <span>{state.totalGameDurationMinutes} Minutes</span>
                </label>
                <input 
                  type="range"
                  min="1"
                  max="20"
                  value={state.totalGameDurationMinutes}
                  onChange={e => setState(prev => ({ ...prev, totalGameDurationMinutes: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>

            <Button onClick={startGame} className="w-full py-5 text-xl font-black tracking-widest">
              Ready to Battle!
            </Button>
          </div>
        )}

        {state.status === GameStatus.PLAYING && (
          <div className="space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="flex flex-col items-center mb-8">
              <div className="bg-white/5 px-4 py-1 rounded-full mb-4">
                <p className="text-white/60 text-xs font-black uppercase tracking-widest">{currentPlayer} is describing!</p>
              </div>
              <div className={`text-8xl font-black mb-4 tracking-tighter tabular-nums drop-shadow-glow ${state.timeLeft < 10 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
                {state.timeLeft}
              </div>
              <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/5">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ease-linear ${getTimerColor()} shadow-[0_0_15px_rgba(255,255,255,0.3)]`}
                  style={{ width: `${(state.timeLeft / GAME_TIME) * 100}%` }}
                />
              </div>
            </div>

            <div className="grid gap-4">
              {state.currentWords.map((word, idx) => (
                <div key={idx} className="relative group">
                  <button
                    onClick={() => toggleWord(idx)}
                    className={`w-full p-6 rounded-[1.5rem] text-left transition-all duration-300 border-2 flex justify-between items-center group ${
                      word.guessed 
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20' 
                        : 'glass border-white/10 text-white hover:border-white/30 hover:bg-white/10'
                    }`}
                  >
                    <span className={`text-2xl font-black tracking-tight ${word.guessed ? 'scale-105' : ''} transition-transform duration-300`}>
                      {word.text}
                    </span>
                    <div className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all duration-300 ${word.guessed ? 'bg-white border-white scale-110 rotate-12 shadow-lg' : 'border-white/20'}`}>
                      {word.guessed && (
                        <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                </div>
              ))}
            </div>

            <Button variant="danger" onClick={endRound} className="w-full mt-4 bg-white/5 hover:bg-rose-600 border-none">
              End Turn
            </Button>
          </div>
        )}

        {state.status === GameStatus.SUMMARY && (
          <div className="text-center space-y-8 animate-in slide-in-from-bottom-8 duration-500">
            {state.roundCount === 1 && state.currentTeamIndex === 0 && !state.gameStartTime ? (
               <h2 className="text-5xl font-black text-white tracking-tighter uppercase">Get Ready!</h2>
            ) : (
               <h2 className="text-5xl font-black text-white tracking-tighter uppercase">End of turn</h2>
            )}
            
            <div className={`p-10 rounded-[3rem] shadow-2xl transition-all duration-500 bg-gradient-to-br ${teamTheme.bg} border-2 border-${teamTheme.accent}/30`}>
              <p className="text-white font-black text-xl mb-4 italic">Next up: {currentPlayer}</p>
              <p className="text-white/60 uppercase tracking-[0.3em] font-black text-xs mb-2">Representing</p>
              <h3 className={`text-4xl font-black text-${teamTheme.accent} uppercase tracking-tight mb-6`}>{currentTeam.name}</h3>
              
              <div className="h-px w-full bg-white/10 mb-6"></div>
              
              <div className="text-white/40 text-[10px] font-black uppercase tracking-widest">
                Instructions
              </div>
              <p className="text-white/80 text-sm mt-2 leading-relaxed">
                Describe 5 words to your team.
              </p>
            </div>
            
            <div className="space-y-4 pt-4">
              <Button 
                onClick={startRound} 
                variant={state.currentTeamIndex === 0 ? 'teamA' : 'teamB'} 
                className="w-full py-6 text-2xl uppercase tracking-widest"
              >
                Go, {currentPlayer.split(' ')[0]}!
              </Button>
            </div>
          </div>
        )}

        {state.status === GameStatus.GAME_OVER && (
          <div className="text-center space-y-10 animate-in zoom-in-95 duration-700">
            <h2 className="text-6xl font-black text-white italic tracking-tighter uppercase">Time's Up!</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="glass p-8 rounded-[2.5rem] relative overflow-hidden">
                {state.scores[0] >= state.scores[1] && <div className="absolute top-0 right-0 p-2 bg-fuchsia-500 text-[8px] font-black text-white rotate-12">WINNER</div>}
                <p className="text-fuchsia-400 uppercase font-black text-[10px] tracking-widest mb-2 truncate">{state.teams[0].name}</p>
                <p className={`text-6xl font-black ${state.scores[0] >= state.scores[1] ? 'text-white' : 'text-white/20'}`}>{state.scores[0]}</p>
              </div>
              <div className="glass p-8 rounded-[2.5rem] relative overflow-hidden">
                {state.scores[1] >= state.scores[0] && <div className="absolute top-0 right-0 p-2 bg-orange-500 text-[8px] font-black text-white rotate-12">WINNER</div>}
                <p className="text-orange-400 uppercase font-black text-[10px] tracking-widest mb-2 truncate">{state.teams[1].name}</p>
                <p className={`text-6xl font-black ${state.scores[1] >= state.scores[0] ? 'text-white' : 'text-white/20'}`}>{state.scores[1]}</p>
              </div>
            </div>

            <div className={`p-10 rounded-[3rem] shadow-2xl bg-gradient-to-br ${state.scores[0] > state.scores[1] ? 'from-fuchsia-600 to-purple-700' : 'from-orange-500 to-amber-600'} animate-bounce-subtle`}>
              <h3 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase">
                {state.scores[0] === state.scores[1] ? "STALEMATE!" : `${state.scores[0] > state.scores[1] ? state.teams[0].name : state.teams[1].name} WINS!`}
              </h3>
              <p className="text-white/80 font-medium">A legendary performance!</p>
            </div>

            <Button onClick={resetGame} variant="ghost" className="w-full py-6 text-xl border-white/20">
              New Match
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
