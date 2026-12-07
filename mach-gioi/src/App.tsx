import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, BookOpen, Check, ChevronRight, CircleHelp, Compass, Crown, Flag, Gem, Home, Leaf, LockKeyhole, Moon, Move, RotateCcw, Settings2, Shield, Sparkles, Swords, Volume2, VolumeX, X as CloseIcon } from 'lucide-react';
import { applyAction, canUseSkill, formatCell, getConduitOptions, getLegalActions, getSkillTargets } from './game/engine';
import { chooseBotAction } from './game/bot';
import { HEROES, STAGES, TALENTS } from './game/content';
import { createRun, getRewardChoices, recordMatch, resetMatch, retryStage, selectReward } from './game/run';
import { loadRun, saveRun } from './game/storage';
import type { GameAction, HeroId, Player, RunMode, RunState, TalentId } from './game/types';
import HeroArt from './components/HeroArt';
import Dialog from './components/Dialog';

type Draft = { kind: 'place'; at: number; options: number[][]; option: number | null; winning: boolean }
  | { kind: 'shift'; moves: { from: number; to: number }[]; source: number | null }
  | { kind: 'seal'; targets: number[] };
type Overlay = 'help' | 'settings' | 'replace' | 'restart' | 'stage' | null;
const MODE_LABELS: Record<RunMode, string> = { journey: 'Hành trình', practice: 'Đấu luyện', duel: 'Cùng bạn bè' };

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className={`brand ${compact ? 'compact' : ''}`}><span className="brand-seal" aria-hidden="true"><i /><i /><i /></span><div><strong>MẠCH GIỚI</strong><span>DỆT THẾ CỜ · ĐÁNH THỨC CHIẾN TRƯỜNG</span></div></div>;
}

function useSound(enabled: boolean) {
  const audio = useRef<AudioContext | null>(null);
  return useCallback((special = false) => {
    if (!enabled) return;
    try {
      audio.current ??= new AudioContext();
      const context = audio.current;
      void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(special ? 660 : 420, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(special ? 440 : 240, context.currentTime + .2);
      gain.gain.setValueAtTime(.08, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .25);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(); oscillator.stop(context.currentTime + .26);
    } catch { /* Audio support never controls the game state. */ }
  }, [enabled]);
}

export default function App() {
  const [initial] = useState(() => loadRun());
  const [run, setRun] = useState<RunState | null>(initial.run);
  const [screen, setScreen] = useState<'lobby' | 'game'>('lobby');
  const [hero, setHero] = useState<HeroId>(initial.run?.hero ?? 'weaver');
  const [mode, setMode] = useState<RunMode>('journey');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [notice, setNotice] = useState('');
  const [saveWarning, setSaveWarning] = useState(initial.warning ?? '');
  const [sound, setSound] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const [focusCell, setFocusCell] = useState(112);
  const [dismissedResult, setDismissedResult] = useState('');
  const boardRef = useRef<HTMLDivElement>(null);
  const chime = useSound(sound);
  const game = run?.match;
  const currentHero = game ? HEROES[game.players[game.turn].hero] : HEROES[hero];
  const stage = STAGES[run?.stage ?? 0];
  const botTurn = !!run && run.mode !== 'duel' && game?.turn === 'O' && !game.result;
  const resultKey = game?.result ? `${run?.mode}-${run?.stage}-${game.ply}-${game.result.winner}-${run?.retryCount}` : '';
  const showResult = !!game?.result && dismissedResult !== resultKey && screen === 'game' && !overlay;
  const isBusy = botTurn || !!game?.result || !!overlay || showResult;
  const actions = useMemo(() => game && !game.result ? getLegalActions(game) : [], [game]);
  const forcedWait = actions.some(action => action.type === 'wait');

  useEffect(() => {
    if (!run) return;
    const saved = saveRun(run);
    if (!saved.ok) setSaveWarning(saved.error ?? 'Chưa lưu được tiến trình trên thiết bị.');
  }, [run]);

  const perform = useCallback((action: GameAction) => {
    if (!run || run.match.result) return;
    const result = applyAction(run.match, action);
    if (!result.ok) { setNotice(result.error); return; }
    setRun(recordMatch(run, result.state));
    setDraft(null);
    setNotice(action.type === 'place' ? `Đã đặt ấn tại ${formatCell(action.at, run.match.rules.size)}.` : action.type === 'wait' ? 'Đã chờ một nhịp để mạch hồi phục.' : 'Khai mạch thành công. Ba quân nguồn tạm ngủ.');
    chime(action.type !== 'place' || !!result.state.result);
  }, [run, chime]);

  useEffect(() => {
    if (!botTurn || screen !== 'game' || overlay || !run) return;
    let active = true;
    const timer = window.setTimeout(() => {
      try {
        const action = chooseBotAction(run.match, run.stage + 1);
        if (active) perform(action);
      } catch {
        if (active) setNotice('Đối thủ chưa tìm được nước đi. Bạn có thể lưu ván rồi tiếp tục, hoặc chơi lại trận.');
      }
    }, 550);
    return () => { active = false; window.clearTimeout(timer); };
  }, [botTurn, screen, overlay, run, perform]);

  const begin = () => {
    setRun(createRun(hero, mode)); setScreen('game'); setDraft(null); setNotice(''); setDismissedResult('');
    setFocusCell(112); setOverlay('stage'); chime(true);
  };
  const requestBegin = () => {
    if (run && (run.status === 'playing' || run.status === 'reward')) setOverlay('replace');
    else begin();
  };
  const confirmDraft = () => {
    if (!draft) return;
    if (draft.kind === 'place') perform({ type: 'place', at: draft.at, ...(draft.option !== null ? { conduit: draft.options[draft.option] } : {}) });
    if (draft.kind === 'shift' && draft.moves.length === 2) perform({ type: 'shift', moves: [draft.moves[0], draft.moves[1]] });
    if (draft.kind === 'seal' && draft.targets.length === 2) perform({ type: 'seal', targets: [draft.targets[0], draft.targets[1]] });
  };

  const selectCell = (index: number) => {
    if (!game || isBusy) return;
    setFocusCell(index); setNotice('');
    if (draft?.kind === 'seal') {
      if (draft.targets.includes(index)) { setDraft({ ...draft, targets: draft.targets.filter(target => target !== index) }); return; }
      if (!getSkillTargets(game).includes(index)) { setNotice('Chọn ô sáng cạnh mạch nguồn để phong ấn.'); return; }
      if (draft.targets.length < 2) setDraft({ ...draft, targets: [...draft.targets, index] });
      return;
    }
    if (draft?.kind === 'shift') {
      if (draft.moves.length === 2) { setNotice('Hai dịch chuyển đã sẵn sàng. Xác nhận hoặc hủy để chọn lại.'); return; }
      if (draft.source === index) { setDraft({ ...draft, source: null }); return; }
      if (draft.source === null) {
        if (!getSkillTargets(game).includes(index) || draft.moves.some(move => move.from === index)) { setNotice('Chọn một quân đang thức của bạn, ngoài ba quân nguồn.'); return; }
        setDraft({ ...draft, source: index }); return;
      }
      if (!getSkillTargets(game, draft.source).includes(index) || draft.moves.some(move => move.to === index)) { setNotice('Chọn một ô sáng còn trống làm đích đến.'); return; }
      setDraft({ ...draft, moves: [...draft.moves, { from: draft.source, to: index }], source: null }); return;
    }
    if (draft?.kind === 'place' && draft.at === index) { confirmDraft(); return; }
    const trial = applyAction(game, { type: 'place', at: index });
    if (!trial.ok) { setNotice(trial.error); return; }
    const winning = !!trial.state.result?.winner;
    const options = winning ? [] : getConduitOptions(game, index);
    setDraft({ kind: 'place', at: index, options, option: options.length ? 0 : null, winning });
  };

  const navigateBoard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!game) return;
    const size = game.rules.size;
    let next = index;
    if (event.key === 'ArrowRight') next = Math.min(index + 1, Math.floor(index / size) * size + size - 1);
    else if (event.key === 'ArrowLeft') next = Math.max(index - 1, Math.floor(index / size) * size);
    else if (event.key === 'ArrowDown') next = Math.min(index + size, size * size - 1);
    else if (event.key === 'ArrowUp') next = Math.max(index - size, 0);
    else if (event.key === 'Home') next = Math.floor(index / size) * size;
    else if (event.key === 'End') next = Math.floor(index / size) * size + size - 1;
    else if (event.key === 'Escape') { setDraft(null); return; }
    else return;
    event.preventDefault(); setFocusCell(next);
    boardRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`)?.focus();
  };

  const pickReward = (talent: TalentId | null) => {
    if (!run) return;
    try { setRun(selectReward(run, talent)); setDraft(null); setNotice(''); setOverlay('stage'); setDismissedResult(''); chime(true); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Không thể chọn nâng cấp.'); }
  };

  const previewCells = draft?.kind === 'place' && draft.option !== null ? draft.options[draft.option] : [];
  const highlighted = useMemo(() => {
    if (!game || !draft) return [];
    if (draft.kind === 'seal') return getSkillTargets(game);
    if (draft.kind === 'shift') return draft.moves.length === 2 ? [] : getSkillTargets(game, draft.source ?? undefined);
    return [];
  }, [game, draft]);

  const startSkill = () => {
    if (!game || isBusy || !canUseSkill(game)) return;
    setDraft(game.players[game.turn].hero === 'weaver' ? { kind: 'shift', moves: [], source: null } : { kind: 'seal', targets: [] });
    setNotice('');
  };

  const showPlayer = (player: Player) => {
    if (!game || !run) return null;
    const fighter = game.players[player];
    const conduit = game.conduits[player];
    const ready = !!conduit && game.turns[player] >= conduit.readyAt;
    const awakeCount = game.board.filter(glyph => glyph?.owner === player && glyph.sleepUntil === null).length;
    const asleepCount = game.board.filter(glyph => glyph?.owner === player && glyph.sleepUntil !== null).length;
    const title = player === 'X' ? (run.mode === 'duel' ? 'Người chơi X' : 'Trận sư của bạn') : run.mode === 'duel' ? 'Người chơi O' : stage.opponentName;
    return <div className={`fighter-card player-${player} ${game.turn === player && !game.result ? 'active-fighter' : ''}`}>
      <div className="fighter-title"><span className={`mini-stone stone-${player}`}>{player}</span><div><span className="eyebrow">{title}</span><h3>{HEROES[fighter.hero].name}</h3></div>{game.turn === player && !game.result && <span className="turn-indicator">ĐANG ĐI</span>}</div>
      <div className="fighter-stats"><span>{awakeCount} ấn thức</span><span><Moon size={13} /> {asleepCount} ngủ</span></div>
      <div className={`conduit-meter ${ready ? 'ready' : ''}`}><span className="meter-nodes"><i /><i /><i /></span><span>{conduit ? ready ? 'Mạch đã sẵn sàng' : 'Mạch đang kết nối' : 'Chưa dệt mạch'}</span></div>
      {fighter.talents.length > 0 && <div className="talent-tags">{fighter.talents.map(id => <span key={id} title={`${TALENTS[id].description} ${TALENTS[id].tradeoff}`}><Gem size={12} />{TALENTS[id].name}</span>)}</div>}
    </div>;
  };

  let draftTitle = 'Thế cờ nằm trong tay bạn';
  let draftDescription = 'Chọn một ô trống để đặt ấn. Nối 5 quân đang thức để chiến thắng.';
  let draftReady = false;
  if (botTurn) { draftTitle = 'Đối thủ đang đọc thế cờ…'; draftDescription = 'Quan sát mạch và chuẩn bị nước đi tiếp theo của bạn.'; }
  else if (draft?.kind === 'place') { draftTitle = `Đặt ấn tại ${game ? formatCell(draft.at, game.rules.size) : ''}`; draftDescription = draft.winning ? 'Nước đi này tạo đường thắng.' : draft.options.length ? 'Bạn có thể dệt mạch từ nước đi này, hoặc giữ mạch hiện tại.' : 'Xác nhận để đặt quân và chuyển lượt.'; draftReady = true; }
  else if (draft?.kind === 'shift') { draftTitle = draft.moves.length === 2 ? 'Hai dịch chuyển đã sẵn sàng' : draft.source === null ? `Chọn quân thứ ${draft.moves.length + 1} để dịch chuyển` : `Chọn đích cho quân thứ ${draft.moves.length + 1}`; draftDescription = 'Đổi vị trí hai quân. Ba quân nguồn sẽ ngủ qua lượt kế tiếp của bạn.'; draftReady = draft.moves.length === 2; }
  else if (draft?.kind === 'seal') { draftTitle = `Chọn ô phong ấn · ${draft.targets.length}/2`; draftDescription = 'Khóa hai ô sáng trong một lượt đối thủ. Ba quân nguồn sẽ tạm ngủ.'; draftReady = draft.targets.length === 2; }

  return <div className={`app ${reducedMotion ? 'reduce-motion' : ''}`}>
    <header className="app-header"><button className="brand-button" onClick={() => { setScreen('lobby'); setDraft(null); }} aria-label="Về sảnh Mạch Giới"><Brand compact={screen === 'game'} /></button><nav aria-label="Tiện ích"><span className="offline-label"><Leaf size={14} /> CHƠI TRÊN THIẾT BỊ</span><button className="icon-button" title="Hướng dẫn" aria-label="Hướng dẫn chơi" onClick={() => setOverlay('help')}><CircleHelp size={21} /></button><button className="icon-button sound-control" aria-label={sound ? 'Tắt âm thanh' : 'Bật âm thanh'} aria-pressed={sound} onClick={() => { setSound(!sound); }} title={sound ? 'Tắt âm thanh' : 'Bật âm thanh'}>{sound ? <Volume2 size={20} /> : <VolumeX size={20} />}</button><button className="icon-button" aria-label="Tùy chọn" onClick={() => setOverlay('settings')}><Settings2 size={20} /></button></nav></header>

    {saveWarning && <div className="save-warning" role="status"><span>{saveWarning}</span><button className="icon-button" aria-label="Ẩn thông báo lưu" onClick={() => setSaveWarning('')}><CloseIcon size={16} /></button></div>}

    {screen === 'lobby' ? <main className="lobby">
      <section className="lobby-intro"><div className="edition-label"><span /> CARO CHIẾN THUẬT NHẬP VAI</div><h1>Mỗi nước cờ,<br />một <em>mạch thế giới.</em></h1><p>Dệt đội hình. Đánh thức năng lực.<br />Viết hành trình bằng chính thế cờ của bạn.</p><div className="lobby-note"><span className="decorative-line" /> Giữ thế để thắng, hay khai mạch để đổi vận?</div></section>
      <section className="lobby-selection" aria-label="Thiết lập ván chơi"><div className="section-label"><span>CHỌN TRẬN SƯ CỦA BẠN</span><span>HAI LỐI CHƠI · MỘT BÀN CỜ</span></div><div className="hero-selection">{(['weaver', 'warden'] as const).map(id => <button key={id} className={`hero-card ${hero === id ? 'selected' : ''} ${id}`} aria-pressed={hero === id} onClick={() => { setHero(id); chime(); }}><span className="selected-mark">{hero === id ? <Check size={16} /> : <span />}</span><HeroArt hero={id} /><div className="hero-card-body"><span className="eyebrow">{id === 'weaver' ? 'BIẾN CHUYỂN THẾ TRẬN' : 'LÀM CHỦ KHÔNG GIAN'}</span><h2>{HEROES[id].name}</h2><p>{id === 'weaver' ? 'Dịch chuyển hai quân, mở ra một thế cờ chưa từng có.' : 'Phong ấn hai ô, nắm giữ nhịp thở của chiến trường.'}</p><span className="hero-skill-tag">{id === 'weaver' ? <Move size={15} /> : <Shield size={15} />}{HEROES[id].skillName}</span></div></button>)}</div>
      <div className="mode-picker" role="group" aria-label="Chế độ chơi">{(['journey', 'practice', 'duel'] as const).map(value => <button key={value} className={mode === value ? 'active' : ''} aria-pressed={mode === value} onClick={() => setMode(value)}>{value === 'journey' ? <Compass size={17} /> : value === 'practice' ? <Swords size={17} /> : <Gem size={17} />}{MODE_LABELS[value]}</button>)}</div>
      <div className="mode-description">{mode === 'journey' ? 'Ba miền trận đồ. Hai lần lựa chọn nâng cấp. Một hành trình của riêng bạn.' : mode === 'practice' ? 'Một trận với đối thủ máy. Thử kỹ năng và tìm nhịp chơi của bạn.' : 'Hai người trên cùng thiết bị. X là Trận sư bạn chọn; O dùng lớp còn lại.'}</div>
      <button className="button primary start-button" onClick={requestBegin}><Sparkles size={20} />{mode === 'journey' ? 'Bắt đầu hành trình' : mode === 'duel' ? 'Mở trận song đấu' : 'Bắt đầu đấu luyện'}</button>
      {run && <button className="continue-button" onClick={() => { setScreen('game'); setDraft(null); setNotice(''); }}>Tiếp tục {MODE_LABELS[run.mode].toLowerCase()}<span>{run.mode === 'journey' ? `Trận ${run.stage + 1} · ` : ''}{run.match.ply} lượt đã đi</span></button>}
      </section>
      <footer className="lobby-footer"><span><span className="tiny-diamond" /> MẠCH TRẬN · BẢN KHỞI NGUYÊN</span><button onClick={() => setOverlay('help')}><BookOpen size={16} /> Khám phá cách chơi</button><span>Tự động lưu trên thiết bị</span></footer>
    </main> : run && game ? <main className="game-shell">
      <div className="journey-bar"><button className="text-button" onClick={() => { setScreen('lobby'); setDraft(null); }}><ArrowLeft size={16} />Về sảnh</button>{run.mode === 'journey' ? <ol className="journey-track" aria-label="Tiến trình hành trình">{STAGES.map((entry, index) => <li key={entry.id} className={index === run.stage ? 'current' : index < run.stage ? 'done' : ''}><span>{index < run.stage ? <Check size={14} /> : index === 2 ? <Crown size={14} /> : <span className="path-diamond" />}</span><span>{entry.name}</span></li>)}</ol> : <span className="eyebrow">{MODE_LABELS[run.mode]} · MẠCH TRẬN</span>}<button className="text-button restart-button" onClick={() => setOverlay('restart')}><RotateCcw size={15} />Chơi lại</button></div>
      <div className="game-layout"><aside className="player-sidebar"><div className="sidebar-caption">CÁC TRẬN SƯ</div>{showPlayer('X')}<div className="duel-divider">ĐỐI TRẬN</div>{showPlayer('O')}<div className="small-lore"><span className="tiny-diamond" /><p>“Sức mạnh của một mạch<br />nằm ở lúc bạn chọn buông.”</p></div><button className="text-button sidebar-guide" onClick={() => setOverlay('help')}><BookOpen size={16} />Luật Mạch Trận</button></aside>
      <section className="battlefield" aria-label="Bàn cờ Mạch Trận"><div className="board-heading"><div><span className="eyebrow">{run.mode === 'journey' ? `TRẬN ${run.stage + 1} · ${stage.title}` : 'MỘT THẾ CỜ, NHIỀU KHẢ NĂNG'}</span><h1>{run.mode === 'journey' ? stage.name : MODE_LABELS[run.mode]}</h1></div><div className="turn-count"><span>LƯỢT</span><strong>{game.ply + (game.result ? 0 : 1)}<small> / {game.rules.maxTurns}</small></strong></div></div>
      <div className={`turn-banner player-${game.turn}`} role="status">{game.result ? <><Flag size={16} /><span>{game.result.winner ? `${game.result.winner === 'X' ? run.mode === 'duel' ? 'Người chơi X' : 'Bạn' : run.mode === 'duel' ? 'Người chơi O' : stage.opponentName} thắng trận` : 'Ván đấu khép lại với kết quả hòa'}</span><button onClick={() => setDismissedResult('')}>Xem kết quả</button></> : <><span className={`mini-stone stone-${game.turn}`}>{game.turn}</span><span>{botTurn ? 'Đối thủ đang suy nghĩ' : run.mode === 'duel' ? `Lượt người chơi ${game.turn}` : 'Đến lượt bạn'}<strong>{currentHero.name}</strong></span><span className={`thinking ${botTurn ? 'visible' : ''}`} aria-hidden="true"><i /><i /><i /></span></>}</div>
      <div className="board-scroll"><div className="board-frame" style={{ '--board-size': game.rules.size } as React.CSSProperties}><div className="board-coordinates columns" aria-hidden="true">{Array.from({ length: game.rules.size }, (_, index) => <span key={index}>{String.fromCharCode(65 + index)}</span>)}</div><div className="board-coordinates rows" aria-hidden="true">{Array.from({ length: game.rules.size }, (_, index) => <span key={index}>{index + 1}</span>)}</div><div className="board" ref={boardRef} role="grid" aria-label={`${game.rules.size} hàng, ${game.rules.size} cột. Dùng phím mũi tên để chọn ô, Enter để xem trước và xác nhận.`} aria-busy={botTurn}>
      {Array.from({ length: game.rules.size }, (_, row) => <div role="row" className="board-row" key={row}>{Array.from({ length: game.rules.size }, (_, col) => {
        const index = row * game.rules.size + col; const glyph = game.board[index];
        const seal = game.seals.find(item => item.index === index);
        const conduitOwner = (['X', 'O'] as const).find(player => game.conduits[player]?.cells.includes(index));
        const selectedSource = draft?.kind === 'shift' && (draft.source === index || draft.moves.some(move => move.from === index));
        const selectedTarget = draft?.kind === 'seal' && draft.targets.includes(index) || draft?.kind === 'shift' && draft.moves.some(move => move.to === index);
        const placement = draft?.kind === 'place' && draft.at === index;
        const win = game.result?.lines.some(line => line.includes(index));
        const sleep = glyph?.sleepUntil !== null && glyph?.sleepUntil !== undefined;
        const targetOrdinal = draft?.kind === 'seal' ? draft.targets.indexOf(index) + 1 : draft?.kind === 'shift' ? draft.moves.findIndex(move => move.to === index) + 1 : 0;
        const label = `${formatCell(index, game.rules.size)}, ${glyph ? `quân ${glyph.owner}${sleep ? ` đang ngủ, thức ở lượt riêng ${glyph.sleepUntil}` : ''}` : seal ? 'ô phong ấn' : 'ô trống'}${conduitOwner ? `, mạch của ${conduitOwner}` : ''}`;
        return <button key={index} role="gridcell" data-cell={index} tabIndex={focusCell === index ? 0 : -1} aria-label={label} aria-selected={!!(placement || selectedSource || selectedTarget)} aria-disabled={isBusy} className={`cell ${glyph ? `occupied player-${glyph.owner}` : ''} ${sleep ? 'asleep' : ''} ${seal ? 'sealed' : ''} ${conduitOwner ? `conduit conduit-${conduitOwner}` : ''} ${previewCells.includes(index) ? 'preview-conduit' : ''} ${highlighted.includes(index) ? 'available' : ''} ${selectedSource ? 'selected-source' : ''} ${selectedTarget ? 'selected-target' : ''} ${placement ? 'placement-preview' : ''} ${game.lastMove.includes(index) ? 'last-move' : ''} ${win ? 'winning' : ''}`} onKeyDown={event => navigateBoard(event, index)} onClick={() => selectCell(index)}>
          {glyph ? <span className={`stone stone-${glyph.owner}`}><span>{glyph.owner}</span>{sleep && <small>{Math.max(1, (glyph.sleepUntil ?? 0) - game.turns[glyph.owner])}</small>}</span> : seal ? <LockKeyhole className="seal-symbol" size={17} /> : placement ? <span className={`stone ghost stone-${game.turn}`}>{game.turn}</span> : selectedTarget ? <span className="target-number">{targetOrdinal}</span> : [3, 7, 11].includes(row) && [3, 7, 11].includes(col) ? <span className="board-star" /> : null}
        </button>;
      })}</div>)}
      <svg className="board-lines" viewBox={`0 0 ${game.rules.size * 100} ${game.rules.size * 100}`} aria-hidden="true">{(['X', 'O'] as const).map(player => { const conduit = game.conduits[player]; return conduit ? <polyline key={player} className={`conduit-line line-${player}`} points={conduit.cells.map(index => `${(index % game.rules.size) * 100 + 50},${Math.floor(index / game.rules.size) * 100 + 50}`).join(' ')} /> : null; })}{previewCells.length > 0 && <polyline className="conduit-line preview-line" points={previewCells.map(index => `${(index % game.rules.size) * 100 + 50},${Math.floor(index / game.rules.size) * 100 + 50}`).join(' ')} />}</svg>
      </div></div></div>
      <div className="board-legend"><span><i className="legend-dot jade" />Ấn thức</span><span><i className="legend-dot sleeping" />Ngủ mạch</span><span><i className="legend-line" />Mạch đã dệt</span><span><LockKeyhole size={12} />Phong ấn</span></div>
      {!game.result && <div className={`action-tray ${draft ? 'has-draft' : ''}`}><div className="action-description"><span className="action-icon">{draft && draft.kind !== 'place' ? <Sparkles size={20} /> : <Gem size={20} />}</span><div><h3>{draftTitle}</h3><p>{draftDescription}</p></div></div>{draft?.kind === 'place' && draft.options.length > 0 && <div className="conduit-options" role="group" aria-label="Chọn mạch cho nước đặt"><button className={draft.option === null ? 'selected' : ''} onClick={() => setDraft({ ...draft, option: null })}>Không dệt mạch mới</button>{draft.options.map((option, index) => <button key={option.join('-')} className={draft.option === index ? 'selected' : ''} onClick={() => setDraft({ ...draft, option: index })}>Mạch {option.map(cell => formatCell(cell, game.rules.size)).join(' · ')}</button>)}</div>}{draft && <div className="draft-actions"><button className="button secondary" onClick={() => { setDraft(null); setNotice(''); }}>Hủy lựa chọn</button><button className="button primary" disabled={!draftReady} onClick={confirmDraft}><Check size={17} />{draft.kind === 'place' ? draft.option !== null ? 'Đặt ấn & dệt mạch' : 'Đặt ấn' : 'Xác nhận khai mạch'}</button></div>}{forcedWait && !botTurn && <button className="button secondary" onClick={() => perform({ type: 'wait' })}><Moon size={17} />Chờ mạch hồi phục</button>}</div>}
      <p className="live-notice" role="status" aria-live="polite">{notice}</p>
      </section>
      <aside className="tactics-sidebar"><div className="sidebar-caption">NGHỆ THUẬT KHAI MẠCH</div><div className={`skill-card ${game.players[game.turn].hero}`}><div className="skill-emblem">{game.players[game.turn].hero === 'weaver' ? <Move size={28} strokeWidth={1.2} /> : <Shield size={28} strokeWidth={1.2} />}</div><span className="eyebrow">{currentHero.name}</span><h2>{currentHero.skillName}</h2><p>{currentHero.skillDescription}</p><div className="skill-cost"><Moon size={15} /><span>3 quân nguồn ngủ<br /><strong>Thức sau {2 + game.players[game.turn].talents.length + game.rules.fatigueExtra} lượt riêng</strong></span></div><button className="button skill-button" disabled={isBusy || !canUseSkill(game)} onClick={startSkill}><Sparkles size={16} />Khai mạch</button><small>{canUseSkill(game) ? 'Chọn mục tiêu trước khi xác nhận' : 'Cần mạch sẵn sàng và đủ mục tiêu hợp lệ'}</small></div>
      <div className="chronicle"><div className="sidebar-caption"><BookOpen size={14} /> DẤU VẾT TRẬN ĐẤU</div>{game.history.length ? <ol>{game.history.slice(-5).reverse().map((event, index) => <li key={`${event.ply}-${index}`}><span className={`event-mark player-${event.player}`}>{event.player}</span><div><p>{event.text}</p><span>Lượt {event.ply}</span></div></li>)}</ol> : <div className="empty-chronicle"><span className="tiny-diamond" /><p>Một bàn cờ tĩnh lặng.<br />Chờ nước đi đầu tiên.</p></div>}</div>
      </aside></div>
      <footer className="game-footer"><span><Leaf size={13} />Tự động lưu trên thiết bị</span><span>5 ấn thức liền nhau để chiến thắng</span><button onClick={() => setOverlay('help')}>Cần một lời chỉ dẫn?</button></footer>
    </main> : null}

    <Dialog open={overlay === 'help'} title="Một bàn cờ. Hai cách tạo sức mạnh." onClose={() => setOverlay(null)} wide><p className="dialog-intro">Bạn vẫn tìm đường nối năm quân. Nhưng mỗi đội hình còn có thể đánh thức một năng lực.</p><div className="guide-steps"><div><span className="guide-symbol"><Gem /></span><h3>Đặt ấn, dệt mạch</h3><p>Nối từ 5 quân đang thức để thắng. Khi đặt được 3 quân liên tiếp, chọn chúng làm mạch. Sau một lượt đối thủ, mạch sẵn sàng.</p><div className="guide-stones"><i>X</i><i>X</i><i>X</i></div></div><div><span className="guide-symbol"><Sparkles /></span><h3>Khai mạch, đổi thế</h3><p>Mỗi lượt đặt một quân hoặc dùng kỹ năng. Dệt Sư dịch hai quân ngoài mạch; Trấn Sư khóa hai ô trống cạnh mạch.</p><div className="guide-detail">Nguồn và mục tiêu đều được xem trước.</div></div><div><span className="guide-symbol"><Moon /></span><h3>Trả giá bằng nhịp</h3><p>Ba quân nguồn tạm ngủ: vẫn chiếm ô nhưng chưa góp vào đường thắng. Mặc định thức ở đầu lượt riêng thứ hai sau khi dùng kỹ năng.</p><div className="guide-detail">Nâng cấp mở lựa chọn, cũng kéo dài giấc ngủ.</div></div></div><div className="guide-tip"><BookOpen size={19} /><p><strong>Mẹo đầu tiên:</strong> dệt một mạch ở nơi an toàn, rồi chuẩn bị các quân khác để dịch chuyển. Hãy nhìn cả thế cờ và thời điểm hồi phục.</p></div><p className="keyboard-help">Bàn phím: phím mũi tên để di chuyển · Enter/Space để chọn · Escape để hủy lựa chọn. Ký hiệu X/O phân biệt hai bên; số nhỏ trên quân ngủ là lượt riêng còn lại.</p><button className="button primary full-width" onClick={() => setOverlay(null)}>Đã hiểu, cùng dệt thế cờ</button></Dialog>

    <Dialog open={overlay === 'settings'} title="Nhịp chơi của bạn" onClose={() => setOverlay(null)}><div className="setting-row"><div><h3>Âm thanh</h3><p>Âm ấn nhẹ khi đặt quân và khai mạch.</p></div><button className={`toggle ${sound ? 'on' : ''}`} role="switch" aria-checked={sound} aria-label="Âm thanh" onClick={() => setSound(!sound)}><span /></button></div><div className="setting-row"><div><h3>Giảm chuyển động</h3><p>Hạn chế hiệu ứng để tập trung vào thế cờ.</p></div><button className={`toggle ${reducedMotion ? 'on' : ''}`} role="switch" aria-checked={reducedMotion} aria-label="Giảm chuyển động" onClick={() => setReducedMotion(!reducedMotion)}><span /></button></div><div className="settings-note"><Leaf size={17} /><p>Ván đấu và hành trình được lưu trên thiết bị này. Không cần tài khoản.</p></div></Dialog>

    <Dialog open={overlay === 'replace'} title="Bắt đầu một hành trình mới?" onClose={() => setOverlay(null)}><p className="dialog-intro">Tiến trình đang lưu sẽ được thay bằng ván mới. Bạn có thể quay lại tiếp tục trước khi quyết định.</p><div className="dialog-actions"><button className="button secondary" onClick={() => setOverlay(null)}>Giữ tiến trình</button><button className="button primary" onClick={begin}>Bắt đầu mới</button></div></Dialog>

    <Dialog open={overlay === 'restart'} title="Dệt lại thế cờ này?" onClose={() => setOverlay(null)}><p className="dialog-intro">Bàn cờ hiện tại sẽ được làm mới. Nhân vật và các nâng cấp của hành trình được giữ nguyên.</p><div className="dialog-actions"><button className="button secondary" onClick={() => setOverlay(null)}>Tiếp tục ván</button><button className="button primary" onClick={() => { if (run) { setRun(resetMatch(run)); setDraft(null); setNotice(''); setDismissedResult(''); } setOverlay('stage'); }}><RotateCcw size={16} />Chơi lại trận</button></div></Dialog>

    <Dialog open={overlay === 'stage' && !!run} title={run?.mode === 'journey' ? stage.name : MODE_LABELS[run?.mode ?? 'practice']} onClose={() => setOverlay(null)}><div className="stage-intro-art"><span>{run?.mode === 'journey' && stage.boss ? <Crown size={36} strokeWidth={1} /> : <Compass size={36} strokeWidth={1} />}</span><div><span className="eyebrow">{run?.mode === 'journey' ? `TRẬN ${run.stage + 1} TRONG HÀNH TRÌNH` : 'MẠCH TRẬN'}</span><h3>{run?.mode === 'duel' ? 'Hai Trận sư · Một thiết bị' : `Đối thủ: ${stage.opponentName}`}</h3></div></div><p className="dialog-intro">{run?.mode === 'journey' ? stage.description : run?.mode === 'duel' ? 'Cùng nhau đọc thế cờ và thử những cách khai mạch. Hai người lần lượt dùng chung bàn cờ.' : 'Một trận đấu nhẹ để làm quen với mạch và kỹ năng trước khi bước vào hành trình.'}</p><div className="rule-callout"><Shield size={19} /><div><strong>Luật trận này</strong><p>{run?.mode === 'journey' ? stage.ruleText : 'Nối từ 5 quân đang thức để thắng. X đi trước. Ba quân nguồn thức ở đầu lượt riêng thứ hai sau khi dùng kỹ năng.'}</p></div></div><button className="button primary full-width" onClick={() => setOverlay(null)}><Swords size={17} />Bước vào trận</button></Dialog>

    <Dialog open={showResult} title={run?.status === 'reward' ? 'Một mạch mới đang mở ra' : game?.result?.winner === 'X' ? run?.mode === 'journey' && run.status === 'complete' ? 'Người nối lại Mạch Giới' : run?.mode === 'duel' ? 'Trận sư X chiến thắng' : 'Thế cờ thuộc về bạn' : game?.result?.winner === 'O' ? run?.mode === 'duel' ? 'Trận sư O chiến thắng' : 'Một thế cờ, một bài học' : 'Hai thế cờ cân bằng'} onClose={() => setDismissedResult(resultKey)} wide={run?.status === 'reward'}>
      {run?.status === 'reward' ? <><p className="dialog-intro">Bạn đã vượt qua {stage.name}. Chọn cách phát triển trước trận tiếp theo — sức mạnh mới luôn đi cùng một đánh đổi.</p><div className="reward-options">{getRewardChoices(run).map(id => <button key={id} onClick={() => pickReward(id)}><Gem size={25} strokeWidth={1.3} /><h3>{TALENTS[id].name}</h3><p>{TALENTS[id].description}</p><small><Moon size={13} />{TALENTS[id].tradeoff}</small><span>Chọn nâng cấp <Check size={15} /></span></button>)}</div><button className="button secondary full-width" onClick={() => pickReward(null)}>Giữ nguyên lối chơi · hồi phục nhanh hơn</button><p className="reward-note">Bạn có thể bỏ qua nâng cấp và giữ nhịp hồi phục hiện tại.</p></> : <><div className={`result-emblem ${game?.result?.winner === 'X' ? 'victory' : ''}`}>{game?.result?.winner === 'X' ? <Crown size={42} strokeWidth={1.2} /> : <Compass size={42} strokeWidth={1.2} />}</div><p className="dialog-intro">{run?.mode === 'journey' && run.status === 'complete' ? 'Ba trận đồ đã được nối lại. Bạn đã đi hết hành trình với những lựa chọn của riêng mình.' : run?.mode === 'duel' ? 'Giữ lại thế cờ này để cùng nhìn lại, hoặc bắt đầu một cuộc đối trận mới.' : 'Mỗi ván đấu hé lộ một lối đi khác. Bạn có thể thử lại trận này và giữ những nâng cấp đã chọn.'}</p><div className="result-stats"><span><strong>{game?.ply}</strong>lượt đấu</span><span><strong>{game?.history.filter(event => /mạch|ấn|chuyển/i.test(event.text)).length ?? 0}</strong>dấu vết ghi lại</span><span><strong>{run?.talents.length ?? 0}</strong>nâng cấp</span></div><div className="dialog-actions"><button className="button secondary" onClick={() => setDismissedResult(resultKey)}>Xem thế cờ</button>{run?.mode === 'journey' && run.status === 'complete' ? <button className="button primary" onClick={() => { setScreen('lobby'); setDismissedResult(resultKey); }}><Home size={16} />Về sảnh</button> : <button className="button primary" onClick={() => { if (run) setRun(retryStage(run)); setDraft(null); setNotice(''); setDismissedResult(''); setOverlay('stage'); }}><RotateCcw size={16} />Thử lại trận</button>}</div></>}
    </Dialog>
  </div>;
}
