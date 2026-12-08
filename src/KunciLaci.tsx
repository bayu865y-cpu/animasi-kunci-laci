import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, SHOT_REAL, WORDS, END_REAL} from '../timing';

// ---------------------------------------------------------------------------
// Kunci Laci Jam 04:00 — Remotion 2D murni, vertikal 1080x1920 (9:16).
// FALLBACK 2D dari Engine v1 (Three.js): render 3D penuh di VM ini berjalan
// ~50 detik/frame di SwiftShader (tanpa GPU) — 1674 frame ≈ 23 jam —
// sementara kit sendiri melarang render di mesin cloud. Cerita, kata,
// timing, shot, dan kostum SAMA PERSIS dengan versi 3D di
// animated-shorts-kit/code/src/videos/03_kunci_laci/ (gates PASS, hard=0).
// Kostum mengikuti kit (CHARACTERS_KAMPUNG.md + engine chars):
//   Raka      = 'banker': fedora gelap + kumis + jas abu + dasi merah
//   Perempuan = 'youngwoman': rambut bergelombang pirang + dress teal
//   Polisi    = 'cop': topi polisi navy + jas navy + kumis
// Gaya A (dissolve/long-take) dari WORKFLOW_REFERENSI_19.md §2:
// shot 4,7-10,9 detik, push-in default, kamera tidak pernah diam.
// ---------------------------------------------------------------------------

type CharDef = {
	name: string;
	role: string;
	color: string;
	hat: 'fedora' | 'cap' | 'none';
	hair: string;
	mustache: boolean;
	x: number; // posisi kiri (px) figur, lebar figur 170
	y: number;
	expr: 'kaget' | 'khawatir' | 'lelah' | 'bingung' | 'curiga' | 'nekat' | 'senyum' | 'marah' | 'tenang' | 'kedip';
	sweat?: boolean;
};

type ShotDef = {
	id: string;
	title: string;
	subtitle: string;
	label: string;
	subLabel: string;
	bg: string;
	ground: string;
	chars: CharDef[];
	desk: 'closed' | 'vibrate' | 'pry' | 'open';
	sand: boolean;
	fish: boolean;
	note: boolean;
	clock: string;
};

const RAKA: Omit<CharDef, 'x' | 'y' | 'expr'> = {
	name: 'Raka',
	role: 'lembur · bankir',
	color: '#6e7280',
	hat: 'fedora',
	hair: '#2a2024',
	mustache: true,
};
const PEREMPUAN: Omit<CharDef, 'x' | 'y' | 'expr'> = {
	name: 'Sari',
	role: 'rekan kantor',
	color: '#3f9a8c',
	hat: 'none',
	hair: '#e0a040',
	mustache: false,
};
const POLISI: Omit<CharDef, 'x' | 'y' | 'expr'> = {
	name: 'Polisi',
	role: 'satpam kantor',
	color: '#2e3c62',
	hat: 'cap',
	hair: '#2a1f1a',
	mustache: true,
};

const SHOTS: ShotDef[] = [
	{
		id: 'hook',
		title: '1 · HOOK',
		subtitle: 'Jangan pernah memaksa laci kantor jam tiga pagi kalau belum siap.',
		label: 'JANGAN PAKSA LACI',
		subLabel: 'JAM 3 PAGI — BELUM SIAP',
		bg: '#1a2340',
		ground: '#2c3247',
		chars: [
			{...RAKA, x: 220, y: 640, expr: 'kaget'},
			{...PEREMPUAN, x: 700, y: 660, expr: 'khawatir'},
		],
		desk: 'closed',
		sand: false,
		fish: false,
		note: false,
		clock: '03:00',
	},
	{
		id: 'setup_lock',
		title: '2 · SETUP',
		subtitle: 'Raka cuma ingin mengambil map lembur sebelum pulang, tapi laci paling bawah itu macet total.',
		label: 'MACET TOTAL',
		subLabel: 'MAP LEMBUR DI DALAM',
		bg: '#232c4a',
		ground: '#2c3247',
		chars: [
			{...RAKA, x: 300, y: 640, expr: 'bingung'},
			{...PEREMPUAN, x: 680, y: 660, expr: 'tenang'},
		],
		desk: 'closed',
		sand: false,
		fish: false,
		note: false,
		clock: '03:05',
	},
	{
		id: 'rule_vibrate',
		title: '3 · BERGETAR',
		subtitle: 'Padahal kuncinya ada di tangannya, dan laci bergetar pelan mendekati jam empat.',
		label: 'LACI BERGETAR',
		subLabel: 'MENDEKATI JAM 04:00',
		bg: '#1c2447',
		ground: '#2c3247',
		chars: [
			{...RAKA, x: 220, y: 640, expr: 'khawatir'},
			{...POLISI, x: 700, y: 660, expr: 'curiga'},
		],
		desk: 'vibrate',
		sand: false,
		fish: false,
		note: false,
		clock: '03:20',
	},
	{
		id: 'pry_sand',
		title: '4 · CONGKEL',
		subtitle: 'Jam tiga lima belas ia mencongkelnya pakai penggaris besi. Yang keluar malah segenggam pasir pantai ke sepatunya.',
		label: 'PASIR PANTAI',
		subLabel: 'BUKAN MAP LEMBUR',
		bg: '#2a2138',
		ground: '#33302e',
		chars: [{...RAKA, x: 280, y: 620, expr: 'nekat', sweat: true}],
		desk: 'pry',
		sand: true,
		fish: false,
		note: false,
		clock: '03:15',
	},
	{
		id: 'shake_fish',
		title: '5 · GOYANG',
		subtitle: 'Jam tiga tiga puluh lima ia menggoyangnya kencang, lalu muncul ikan mas kecil yang melompat ke gelas kopinya.',
		label: 'IKAN MAS',
		subLabel: 'MELOMPAT KE GELAS KOPI',
		bg: '#1e2a4a',
		ground: '#2c3247',
		chars: [
			{...RAKA, x: 240, y: 620, expr: 'nekat', sweat: true},
			{...PEREMPUAN, x: 700, y: 660, expr: 'kaget'},
		],
		desk: 'vibrate',
		sand: false,
		fish: true,
		note: false,
		clock: '03:35',
	},
	{
		id: 'tick_tense',
		title: '6 · DETAK',
		subtitle: 'Jam tiga lima puluh detak laci berbunyi lebih keras dari jam dinding.',
		label: 'DETAK MAKIN KERAS',
		subLabel: 'JAM 03:50',
		bg: '#141a33',
		ground: '#232733',
		chars: [
			{...RAKA, x: 260, y: 640, expr: 'marah', sweat: true},
			{...POLISI, x: 700, y: 660, expr: 'khawatir'},
		],
		desk: 'vibrate',
		sand: false,
		fish: false,
		note: false,
		clock: '03:50',
	},
	{
		id: 'four_am_note',
		title: '7 · JAM 04:00',
		subtitle: 'Tepat pukul empat, laci terbuka sendiri dengan bunyi klik lembut. Isinya bukan rahasia, cuma kertas bertuliskan: Kerjaanmu sudah beres, silakan tidur.',
		label: 'TERBUKA SENDIRI',
		subLabel: 'KERJAANMU SUDAH BERES',
		bg: '#2c3a5e',
		ground: '#2c3247',
		chars: [{...RAKA, x: 280, y: 640, expr: 'bingung'}],
		desk: 'open',
		sand: false,
		fish: false,
		note: true,
		clock: '04:00',
	},
	{
		id: 'payoff_mug',
		title: '8 · PAYOFF',
		subtitle: 'Layar sudah tersimpan rapi. Yang bikin lembur ternyata laci rajin.',
		label: 'LACI RAJIN',
		subLabel: 'LAYAR TERSIMPAN RAPI',
		bg: '#3a5a8c',
		ground: '#3d4a63',
		chars: [
			{...RAKA, x: 300, y: 640, expr: 'kedip'},
			{...PEREMPUAN, x: 680, y: 660, expr: 'senyum'},
		],
		desk: 'open',
		sand: false,
		fish: true,
		note: true,
		clock: '04:02',
	},
];

const SHOT_ORDER = SHOTS.map((s) => s.id);
const TOTAL_FRAMES = 1674;

function currentShotIndex(t: number): number {
	let idx = 0;
	for (let i = 0; i < SHOT_ORDER.length; i++) {
		if (t >= SHOT_REAL[SHOT_ORDER[i]]) {
			idx = i;
		}
	}
	return idx;
}

const OUTLINE = '0 3px 0 #000, 3px 0 0 #000, -3px 0 0 #000, 0 -3px 0 #000, 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000';

const Character: React.FC<{def: CharDef; frame: number; index: number}> = ({def, frame, index}) => {
	const {fps} = useVideoConfig();
	const entrance = spring({frame: frame - index * 6, fps, config: {damping: 12}});
	const y = interpolate(entrance, [0, 1], [60, 0]);
	const opacity = interpolate(entrance, [0, 1], [0, 1]);
	const shake = def.expr === 'nekat' ? Math.sin(frame * 0.3) * 0.05 : 0;
	const bob = Math.sin((frame / FPS) * 1.6 + index) * 3;
	const bigEyes = def.expr === 'kaget' || def.expr === 'bingung';
	return (
		<div
			style={{
				position: 'absolute',
				left: def.x,
				top: def.y + y + bob,
				width: 170,
				textAlign: 'center',
				opacity,
			}}
		>
			{/* kepala */}
			<div
				style={{
					width: 110,
					height: 110,
					borderRadius: '50%',
					backgroundColor: '#fff7e8',
					border: '5px solid #222',
					margin: '0 auto',
					position: 'relative',
					transform: `rotate(${shake}rad)`,
				}}
			>
				{/* rambut perempuan */}
				{def.hat === 'none' ? (
					<div
						style={{
							position: 'absolute',
							left: -6,
							top: -12,
							width: 122,
							height: 60,
							borderRadius: '60px 60px 10px 10px',
							backgroundColor: def.hair,
							border: '4px solid #222',
							borderBottom: 'none',
						}}
					/>
				) : null}
				{/* fedora */}
				{def.hat === 'fedora' ? (
					<>
						<div style={{position: 'absolute', left: -14, top: -8, width: 138, height: 16, borderRadius: 8, backgroundColor: '#26242c', border: '4px solid #222'}} />
						<div style={{position: 'absolute', left: 12, top: -34, width: 86, height: 36, borderRadius: '40px 40px 6px 6px', backgroundColor: '#26242c', border: '4px solid #222'}} />
					</>
				) : null}
				{/* topi polisi */}
				{def.hat === 'cap' ? (
					<>
						<div style={{position: 'absolute', left: -8, top: -6, width: 126, height: 12, borderRadius: 6, backgroundColor: '#26324e', border: '4px solid #222'}} />
						<div style={{position: 'absolute', left: 16, top: -30, width: 78, height: 32, borderRadius: '36px 36px 6px 6px', backgroundColor: '#26324e', border: '4px solid #222'}} />
					</>
				) : null}
				{/* alis */}
				{def.expr === 'marah' || def.expr === 'nekat' ? (
					<>
						<div style={{position: 'absolute', left: 18, top: 34, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(24deg)', borderRadius: 3}} />
						<div style={{position: 'absolute', right: 18, top: 34, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(-24deg)', borderRadius: 3}} />
					</>
				) : def.expr === 'khawatir' || def.expr === 'bingung' ? (
					<>
						<div style={{position: 'absolute', left: 18, top: 32, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(-18deg)', borderRadius: 3}} />
						<div style={{position: 'absolute', right: 18, top: 32, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(18deg)', borderRadius: 3}} />
					</>
				) : def.expr === 'curiga' ? (
					<>
						<div style={{position: 'absolute', left: 18, top: 34, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(-10deg)', borderRadius: 3}} />
						<div style={{position: 'absolute', right: 18, top: 30, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(22deg)', borderRadius: 3}} />
					</>
				) : null}
				{/* mata */}
				{def.expr === 'curiga' ? (
					<>
						<div style={{position: 'absolute', left: 24, top: 46, width: 12, height: 12, borderRadius: '50%', backgroundColor: '#222'}} />
						<div style={{position: 'absolute', right: 24, top: 46, width: 26, height: 4, backgroundColor: '#222', borderRadius: 2}} />
					</>
				) : def.expr === 'kedip' ? (
					<>
						<div style={{position: 'absolute', left: 26, top: 44, width: 11, height: 11, borderRadius: '50%', backgroundColor: '#222'}} />
						<div style={{position: 'absolute', right: 24, top: 48, width: 26, height: 4, backgroundColor: '#222', borderRadius: 2}} />
					</>
				) : (
					<>
						<div style={{position: 'absolute', left: 26, top: 42, width: bigEyes ? 14 : 11, height: bigEyes ? 16 : 11, borderRadius: '50%', backgroundColor: '#222'}} />
						<div style={{position: 'absolute', right: 26, top: 42, width: bigEyes ? 14 : 11, height: bigEyes ? 16 : 11, borderRadius: '50%', backgroundColor: '#222'}} />
					</>
				)}
				{/* kumis */}
				{def.mustache ? (
					<div style={{position: 'absolute', left: 30, top: 66, width: 50, height: 10, backgroundColor: '#222', borderRadius: '0 0 20px 20px'}} />
				) : null}
				{/* mulut */}
				{def.expr === 'kaget' ? (
					<div style={{position: 'absolute', left: 46, top: 76, width: 18, height: 22, borderRadius: '50%', backgroundColor: '#222'}} />
				) : def.expr === 'marah' ? (
					<div style={{position: 'absolute', left: 36, top: 78, width: 38, height: 10, borderTop: '4px solid #222', borderRadius: '20px 20px 0 0'}} />
				) : def.expr === 'lelah' || def.expr === 'nekat' ? (
					<div style={{position: 'absolute', left: 40, top: 82, width: 30, height: 4, backgroundColor: '#222', borderRadius: 2}} />
				) : def.expr === 'bingung' || def.expr === 'khawatir' ? (
					<div style={{position: 'absolute', left: 38, top: 80, width: 34, height: 12, border: '3px solid #222', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderRadius: '0 0 16px 16px'}} />
				) : (
					<div style={{position: 'absolute', left: 36, top: 76, width: 38, height: 16, borderBottom: '4px solid #222', borderRadius: '0 0 24px 24px'}} />
				)}
				{/* keringat */}
				{def.sweat ? (
					<div style={{position: 'absolute', left: -8, top: 10, width: 14, height: 18, borderRadius: '50%', backgroundColor: '#5dade2'}} />
				) : null}
			</div>
			{/* badan */}
			<div
				style={{
					width: 130,
					height: 140,
					borderRadius: '20px 20px 10px 10px',
					backgroundColor: def.color,
					border: '4px solid #222',
					margin: '-10px auto 0',
					opacity: 0.95,
					position: 'relative',
				}}
			>
				{def.name === 'Raka' ? (
					<div style={{position: 'absolute', left: 56, top: 0, width: 18, height: 70, backgroundColor: '#c8432a'}} />
				) : null}
				{def.name === 'Raka' ? (
					<div style={{position: 'absolute', left: 15, top: 14, width: 100, height: 34, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 8, color: '#fff', fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						RAKA
					</div>
				) : null}
			</div>
			{/* label nama */}
			<div
				style={{
					marginTop: 10,
					backgroundColor: 'rgba(0,0,0,0.7)',
					color: '#fff',
					borderRadius: 10,
					padding: '8px 6px',
					fontSize: 22,
					fontWeight: 800,
					lineHeight: 1.15,
				}}
			>
				{def.name}
				<div style={{fontSize: 15, fontWeight: 500, color: '#facc15'}}>{def.role}</div>
			</div>
		</div>
	);
};

const DrawerDesk: React.FC<{shot: ShotDef; frame: number}> = ({shot, frame}) => {
	const vib = shot.desk === 'vibrate' ? Math.sin(frame * 0.55) * 7 : shot.desk === 'pry' ? Math.sin(frame * 0.3) * 3 : 0;
	const open = shot.desk === 'open' ? 1 : shot.desk === 'pry' ? 0.25 : 0;
	return (
		<div style={{position: 'absolute', left: 160, top: 1020, width: 760, height: 300}}>
			{/* badan meja */}
			<div style={{position: 'absolute', left: 0, top: 30, width: 760, height: 240, backgroundColor: '#7a3b22', border: '5px solid #222', borderRadius: 14}} />
			{/* daun meja */}
			<div style={{position: 'absolute', left: -20, top: 0, width: 800, height: 40, backgroundColor: '#8a5a32', border: '5px solid #222', borderRadius: 10}} />
			{/* laci (bergetar / terbuka) */}
			<div
				style={{
					position: 'absolute',
					left: 330 + vib,
					top: 90 + open * 60,
					width: 300,
					height: 110,
					backgroundColor: '#8a5a32',
					border: '5px solid #222',
					borderRadius: 10,
					transform: `translateX(${vib}px)`,
				}}
			>
				<div style={{position: 'absolute', left: 120, top: 40, width: 60, height: 16, backgroundColor: '#f2b234', borderRadius: 8, border: '3px solid #222'}} />
				{/* kertas catatan di dalam laci */}
				{shot.note ? (
					<div
						style={{
							position: 'absolute',
							left: 30,
							top: -64,
							width: 240,
							height: 80,
							backgroundColor: '#fbf3e0',
							border: '3px solid #222',
							borderRadius: 6,
							color: '#222',
							fontSize: 17,
							fontWeight: 800,
							lineHeight: 1.15,
							padding: 6,
							textAlign: 'center',
						}}
					>
						Kerjaanmu sudah beres, silakan tidur.
					</div>
				) : null}
			</div>
			{/* gelas kopi di atas meja */}
			<div style={{position: 'absolute', left: 110, top: -58, width: 74, height: 58, backgroundColor: '#fdf9f6', border: '4px solid #222', borderRadius: '8px 8px 20px 20px'}}>
				<div style={{position: 'absolute', left: 8, top: 8, width: 58, height: 12, backgroundColor: '#6b4226', borderRadius: 6}} />
				<div style={{position: 'absolute', right: -16, top: 10, width: 18, height: 26, border: '4px solid #222', borderRadius: '0 12px 12px 0', borderLeft: 'none'}} />
			</div>
			{/* ikan mas melompat ke gelas (bentuk CSS, tanpa emoji) */}
			{shot.fish ? (
				<div style={{position: 'absolute', left: 140, top: -130 + Math.sin(frame * 0.2) * 10, transform: 'rotate(-24deg)'}}>
					<div style={{width: 90, height: 44, backgroundColor: '#f59e0b', border: '4px solid #222', borderRadius: '50%'}} />
					<div style={{position: 'absolute', right: -26, top: 2, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderLeft: '30px solid #f59e0b'}} />
					<div style={{position: 'absolute', left: 14, top: 14, width: 10, height: 10, borderRadius: '50%', backgroundColor: '#222'}} />
				</div>
			) : null}
			{/* pasir pantai di depan meja */}
			{shot.sand ? (
				<div style={{position: 'absolute', left: 280, top: 250, width: 0, height: 0, borderLeft: '90px solid transparent', borderRight: '90px solid transparent', borderBottom: '70px solid #f2e3c0'}} />
			) : null}
			{/* label meja */}
			<div style={{position: 'absolute', left: 250, top: 220, color: '#fff', fontSize: 24, fontWeight: 900, textShadow: '0 2px 6px rgba(0,0,0,0.8)'}}>
				MEJA LACI · 04:00
			</div>
		</div>
	);
};

export const KunciLaci: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const shotIdx = currentShotIndex(t);
	const shot = SHOTS[shotIdx];
	const shotStart = SHOT_REAL[shot.id];
	const shotEnd = shotIdx + 1 < SHOTS.length ? SHOT_REAL[SHOTS[shotIdx + 1].id] : END_REAL;
	const shotLenFrames = Math.max(1, Math.round((shotEnd - shotStart) * FPS));
	const localFrame = frame - Math.round(shotStart * FPS);
	const boardScale = spring({frame: localFrame, fps, config: {damping: 10}});

	// Kamera: push-in terus-menerus di tiap shot (scale 1.00 -> 1.07), tidak pernah diam.
	const camScale = interpolate(localFrame, [0, shotLenFrames], [1.0, 1.07]);
	const camPan = interpolate(localFrame, [0, shotLenFrames], [0, -14]);

	// Caption: 1 kata per tampilan, kata aktif kuning tebal, ~70% tinggi frame.
	const activeWord = WORDS.find((w) => t >= w[1] && t <= w[2]);
	const lastSpoken = [...WORDS].reverse().find((w) => t > w[2]);
	const captionWord = activeWord ?? lastSpoken;
	const shotWords = WORDS.filter((w) => w[1] >= shotStart && w[1] < shotEnd);

	// Jam cerita: 03:00 -> 04:03 mengikuti clock di stage.ts (3.0 + t/55.8*1.05).
	const clockHours = 3.0 + (t / END_REAL) * 1.05;
	const clockH = Math.floor(clockHours);
	const clockM = Math.floor((clockHours - clockH) * 60);
	const clockText = `${String(clockH).padStart(2, '0')}:${String(clockM).padStart(2, '0')}`;

	const mm = Math.floor(t / 60);
	const ss = Math.floor(t % 60);
	const timecode = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
	const totalMm = Math.floor(END_REAL / 60);
	const totalSs = Math.floor(END_REAL % 60);
	const totalCode = `${String(totalMm).padStart(2, '0')}:${String(totalSs).padStart(2, '0')}`;

	// Lampu jalan / bintang bergerak pelan (suasana malam).
	const starX = (frame * 0.15) % 1200;

	return (
		<AbsoluteFill style={{backgroundColor: '#111827', fontFamily: 'Arial, Helvetica, sans-serif', overflow: 'hidden'}}>
			{/* === LAPISAN DUNIA (ikut push-in kamera) === */}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					transform: `scale(${camScale}) translateX(${camPan}px)`,
					transformOrigin: '540px 960px',
				}}
			>
				<div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${shot.bg} 0%, ${shot.bg} 62%, ${shot.ground} 62%, ${shot.ground} 100%)`}} />
				{/* bulan + bintang */}
				<div style={{position: 'absolute', left: 880, top: 90, width: 90, height: 90, borderRadius: '50%', backgroundColor: '#fde68a', boxShadow: '0 0 60px rgba(253,230,138,0.5)'}} />
				<div style={{position: 'absolute', left: 120 + starX * 0.2, top: 120, width: 10, height: 10, borderRadius: '50%', backgroundColor: '#fff'}} />
				<div style={{position: 'absolute', left: 620 - starX * 0.15, top: 200, width: 8, height: 8, borderRadius: '50%', backgroundColor: '#fff'}} />
				<div style={{position: 'absolute', left: 400 + starX * 0.1, top: 80, width: 6, height: 6, borderRadius: '50%', backgroundColor: '#fff'}} />
				{/* jendela kantor / lampu */}
				<div style={{position: 'absolute', left: 36, top: 420, width: 120, height: 420, backgroundColor: 'rgba(255,210,120,0.18)', borderRadius: 8}} />
				<div style={{position: 'absolute', right: 36, top: 400, width: 120, height: 440, backgroundColor: 'rgba(255,210,120,0.14)', borderRadius: 8}} />
				{/* jam dinding kantor */}
				<div
					style={{
						position: 'absolute',
						right: 60,
						top: 300,
						width: 130,
						height: 130,
						borderRadius: '50%',
						backgroundColor: '#fdf9f6',
						border: '6px solid #222',
						textAlign: 'center',
					}}
				>
					<div style={{marginTop: 34, fontSize: 30, fontWeight: 900, color: '#222'}}>{clockText}</div>
					<div style={{fontSize: 15, fontWeight: 800, color: '#666'}}>KANTOR</div>
				</div>

				{/* karakter */}
				{shot.chars.map((c, i) => (
					<Character key={c.name + i} def={c} frame={localFrame} index={i} />
				))}

				{/* meja laci hero */}
				<DrawerDesk shot={shot} frame={frame} />
			</div>

			{/* === UI (tidak ikut zoom kamera — teks tetap tajam HD) === */}
			<div style={{position: 'absolute', left: 32, top: 28, backgroundColor: 'rgba(0,0,0,0.72)', color: '#fff', borderRadius: 12, padding: '12px 18px', fontSize: 28, fontWeight: 900}}>
				{shot.title}
				<span style={{marginLeft: 14, fontSize: 20, fontWeight: 600, color: '#facc15'}}>{timecode} / {totalCode}</span>
			</div>
			<div style={{position: 'absolute', right: 32, top: 28, backgroundColor: 'rgba(0,0,0,0.72)', color: '#fff', borderRadius: 12, padding: '12px 18px', fontSize: 22, fontWeight: 700}}>
				Frame {frame} / {TOTAL_FRAMES}
			</div>

			{/* papan status shot */}
			<div
				style={{
					position: 'absolute',
					left: 150,
					top: 330,
					width: 780,
					backgroundColor: '#142642',
					border: '5px solid #facc15',
					borderRadius: 16,
					textAlign: 'center',
					padding: '18px 12px',
					transform: `scale(${interpolate(boardScale, [0, 1], [0.7, 1])})`,
				}}
			>
				<div style={{color: '#facc15', fontSize: 52, fontWeight: 900, lineHeight: 1.05}}>{shot.label}</div>
				<div style={{color: '#fff', fontSize: 34, fontWeight: 800, lineHeight: 1.15}}>{shot.subLabel}</div>
			</div>

			{/* narasi shot */}
			<div style={{position: 'absolute', left: 48, right: 48, top: 520, textAlign: 'center', color: '#fff', fontSize: 30, fontWeight: 700, lineHeight: 1.3, textShadow: '0 2px 8px rgba(0,0,0,0.75)'}}>{shot.subtitle}</div>

			{/* jam cerita */}
			<div style={{position: 'absolute', right: 32, top: 96, backgroundColor: '#111', color: '#facc15', fontSize: 36, fontWeight: 900, borderRadius: 12, padding: '8px 16px'}}>
				{clockText}
			</div>

			{/* caption: 1 kata per tampilan, ~70% tinggi frame (1344px) */}
			<div style={{position: 'absolute', left: 40, right: 40, top: 1340, textAlign: 'center'}}>
				{captionWord ? (
					<span
						style={{
							color: activeWord ? '#facc15' : '#d1d5db',
							fontSize: 96,
							fontWeight: 900,
							textShadow: OUTLINE + ', 0 6px 18px rgba(0,0,0,0.6)',
							lineHeight: 1.1,
						}}
					>
						{captionWord[0]}
					</span>
				) : null}
			</div>

			{/* strip kata shot (konteks karaoke) */}
			<div
				style={{
					position: 'absolute',
					left: 48,
					right: 48,
					top: 1470,
					textAlign: 'center',
					lineHeight: 1.6,
				}}
			>
				{shotWords.map(([word, start, end]) => {
					const active = t >= start && t <= end;
					const spoken = t > end;
					return (
						<span
							key={`${word}-${start}`}
							style={{
								display: 'inline-block',
								color: active ? '#facc15' : spoken ? '#d1d5db' : '#ffffff',
								fontSize: active ? 34 : 28,
								fontWeight: active ? 900 : 600,
								marginRight: 10,
								textShadow: '0 2px 6px rgba(0,0,0,0.8)',
							}}
						>
							{word}
						</span>
					);
				})}
			</div>

			{/* progress bar */}
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 20, backgroundColor: 'rgba(0,0,0,0.6)'}}>
				<div style={{width: `${(frame / TOTAL_FRAMES) * 100}%`, height: '100%', backgroundColor: '#facc15'}} />
			</div>
			<div style={{position: 'absolute', left: 48, bottom: 34, color: '#fff', fontSize: 20, fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.8)'}}>
				ANIMASI KUNCI LACI · 55,8 detik · 8 shot · 1080×1920 · fallback 2D dari Engine v1
			</div>
		</AbsoluteFill>
	);
};
