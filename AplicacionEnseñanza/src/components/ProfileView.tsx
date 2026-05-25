// @use(kind, props)
// @kind(component)
// @props({ gameState: GameState })
import React, { useState } from 'react';
import type { GameState } from '../data/gameState';

interface ProfileViewProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ gameState, setGameState }) => {
  const { player, achievements } = gameState;
  const xpPercentage = (player.xp / player.nextLevelXp) * 100;
  
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(player.username);
  const [age, setAge] = useState(player.age);
  const [avatarUrl, setAvatarUrl] = useState(player.avatarUrl);

  const handleSave = () => {
    setGameState(prev => ({
      ...prev,
      player: {
        ...prev.player,
        username,
        age,
        avatarUrl,
      }
    }));
    setIsEditing(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col gap-8 p-6 md:p-8 max-w-3xl mx-auto">
      <h2 className="text-gradient text-3xl mb-2">Perfil de Usuario</h2>
      
      {/* Profile Card */}
      <div className="glass-panel p-8 flex flex-col md:flex-row items-center md:items-start gap-8 relative">
        <button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className="absolute top-4 right-4 bg-primary-glow/10 text-primary-glow px-4 py-2 rounded-lg hover:bg-primary-glow/20 transition-colors"
        >
          {isEditing ? 'Guardar' : 'Editar'}
        </button>

        <div className="flex flex-col items-center gap-4">
          <div className="relative w-[120px] h-[120px] rounded-full p-1 bg-gradient-to-br from-primary-glow to-primary-dim animate-pulse-ring cursor-pointer group">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover rounded-full bg-brand-bg" />
            ) : (
              <div className="w-full h-full bg-brand-bg rounded-full flex items-center justify-center text-5xl">
                🧑‍💻
              </div>
            )}
            {isEditing && (
              <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <span className="text-white text-xs">Cambiar Foto</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </div>
        </div>
        
        <div className="flex-1 w-full text-center md:text-left">
          {isEditing ? (
            <div className="flex flex-col gap-3 max-w-sm mx-auto md:mx-0">
              <input 
                type="text" value={username} onChange={e => setUsername(e.target.value)}
                className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light text-xl"
              />
              <div className="flex items-center gap-2">
                <span className="text-text-main">Edad:</span>
                <input 
                  type="number" value={age} onChange={e => setAge(Number(e.target.value))}
                  className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light w-20"
                />
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-gradient text-3xl">{username}</h2>
              <p className="text-primary-dim mt-1">{player.classTitle} • {age} años</p>
            </>
          )}

          {/* XP Progress */}
          <div className="flex flex-col gap-2 w-full mt-6">
            <div className="flex justify-between text-sm">
              <span>Nivel {player.level}: {player.title}</span>
              <span className="text-primary-glow">{player.xp} / {player.nextLevelXp} XP</span>
            </div>
            <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-primary-dim to-primary-glow rounded-full relative transition-all duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)]"
                style={{ width: `${xpPercentage}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="glass-panel p-6">
        <h3 className="mb-4 text-text-light text-lg">Logros</h3>
        <div className="flex gap-3 flex-wrap">
          {achievements.map(a => (
            <div
              key={a.id}
              title={a.description}
              className={`p-3 rounded-lg cursor-help text-sm flex items-center gap-2 transition-colors border ${
                a.unlocked 
                  ? 'bg-white/5 hover:bg-white/10 border-transparent hover:border-primary-dim/30' 
                  : 'bg-white/2 border-white/5 opacity-40'
              }`}
            >
              <span className="text-2xl">{a.icon}</span>
              <span className="font-medium text-text-light">{a.title}</span>
              {!a.unlocked && <span className="text-xs text-primary-dim">🔒</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
