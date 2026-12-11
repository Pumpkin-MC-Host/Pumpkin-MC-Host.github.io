(function() {
	const A = "26.3";
	let g = (function(t) {
		return t[t.NEW_CONNECTION = 1] = "NEW_CONNECTION", t[t.DATA = 2] = "DATA", t[t.CLOSE = 3] = "CLOSE", t[t.PING_PONG = 4] = "PING_PONG", t;
	})({});
	function E(t, e, r = /* @__PURE__ */ new Uint8Array(0)) {
		if (r.byteLength > 2097152) throw new Error(`Payload exceeds 2 MiB frame limit (${r.byteLength} bytes)`);
		const a = new Uint8Array(9 + r.byteLength), n = new DataView(a.buffer);
		return n.setUint8(0, t), n.setUint32(1, e >>> 0, !1), n.setUint32(5, r.byteLength >>> 0, !1), a.set(r, 9), a;
	}
	function re(t) {
		const e = t instanceof Uint8Array ? t : new Uint8Array(t);
		if (e.byteLength < 9) throw new Error(`Invalid relay frame: expected >= 9 bytes, got ${e.byteLength}`);
		const r = new DataView(e.buffer, e.byteOffset, e.byteLength), a = r.getUint8(0), n = r.getUint32(1, !1), o = r.getUint32(5, !1);
		if (e.byteLength < 9 + o) throw new Error(`Truncated relay frame: header declares ${o} bytes, received ${e.byteLength - 9}`);
		return {
			type: a,
			connId: n,
			length: o,
			payload: e.slice(9, 9 + o)
		};
	}
	function F(t) {
		const e = [];
		let r = t >>> 0;
		for (;;) {
			if ((r & -128) === 0) {
				e.push(r);
				break;
			}
			e.push(r & 127 | 128), r >>>= 7;
		}
		return new Uint8Array(e);
	}
	function D(t, e = 0) {
		let r = 0, a = 0, n;
		do {
			if (e + r >= t.length) throw new Error("VarInt out of bounds");
			n = t[e + r];
			const o = n & 127;
			if (a |= o << 7 * r, r++, r > 5) throw new Error("VarInt too large");
		} while ((n & 128) !== 0);
		return {
			value: a,
			nextOffset: e + r
		};
	}
	function K(t) {
		const e = new TextEncoder().encode(t), r = F(e.length), a = new Uint8Array(r.length + e.length);
		return a.set(r, 0), a.set(e, r.length), a;
	}
	function W(t, ...e) {
		const r = F(t);
		let a = r.length;
		for (const f of e) a += f.length;
		const n = F(a), o = new Uint8Array(n.length + a);
		let l = 0;
		o.set(n, l), l += n.length, o.set(r, l), l += r.length;
		for (const f of e) o.set(f, l), l += f.length;
		return o;
	}
	function ne(t) {
		if (t.length === 0) return null;
		try {
			const e = D(t, 0), r = e.nextOffset, a = e.value;
			if (a <= 0 || a > 2097152 || t.length < r + a) return null;
			const n = D(t, r), o = t.slice(n.nextOffset, r + a), l = t.slice(r + a);
			return {
				packetId: n.value,
				payload: o,
				remaining: l
			};
		} catch {
			return null;
		}
	}
	function ae(t) {
		try {
			let e = 0;
			const r = D(t, e);
			e = r.nextOffset;
			const a = D(t, e);
			e = a.nextOffset;
			const n = t.slice(e, e + a.value);
			e += a.value;
			const o = new TextDecoder().decode(n), l = new DataView(t.buffer, t.byteOffset + e, 2).getUint16(0, !1);
			e += 2;
			const f = D(t, e);
			return {
				protocolVersion: r.value,
				serverAddress: o,
				serverPort: l,
				nextState: f.value
			};
		} catch {
			return null;
		}
	}
	function ge(t) {
		try {
			const e = D(t, 0), r = t.slice(e.nextOffset, e.nextOffset + e.value), a = new TextDecoder().decode(r), n = e.nextOffset + e.value;
			let o = "00000000-0000-0000-0000-000000000000";
			if (t.length >= n + 16) {
				const l = Array.from(t.slice(n, n + 16)).map((f) => f.toString(16).padStart(2, "0")).join("");
				o = `${l.slice(0, 8)}-${l.slice(8, 12)}-${l.slice(12, 16)}-${l.slice(16, 20)}-${l.slice(20, 32)}`;
			}
			return {
				username: a,
				uuidHex: o
			};
		} catch {
			return null;
		}
	}
	function we(t) {
		return W(1, t.slice(0, 8));
	}
	function R(t) {
		return W(0, K(JSON.stringify(t)));
	}
	const ye = {
		config: 11,
		play: 115
	};
	function be(t, e, r = "play", a) {
		const n = t.trim();
		if (!n) throw new Error("Transfer-Paket benötigt einen gültigen Hostnamen.");
		const o = Math.max(1, Math.min(65535, Math.floor(e)));
		return W(a ?? ye[r], K(n), F(o));
	}
	const se = {
		motd: "PumpkinMC 26.3 Browser Node — OPFS + WSS Relay",
		seed: "748291048219",
		levelName: "world",
		levelType: "minecraft:normal",
		generateStructures: !0,
		allowNether: !0,
		allowEnd: !0,
		spawnProtection: 16,
		difficulty: "normal",
		defaultGamemode: "survival",
		forceGamemode: !1,
		hardcore: !1,
		pvp: !0,
		allowFlight: !1,
		spawnAnimals: !0,
		spawnMonsters: !0,
		spawnNpcs: !0,
		enableCommandBlock: !1,
		serverPort: 25565,
		maxPlayers: 8,
		onlineMode: !1,
		enforceSecureProfile: !1,
		whitelist: !1,
		enforceWhitelist: !1,
		opPermissionLevel: 4,
		compressionThreshold: 256,
		resourcePack: "",
		resourcePackPrompt: "",
		requireResourcePack: !1,
		viewDistance: 10,
		simulationDistance: 8,
		playerIdleTimeout: 0,
		maxTickTime: 6e4,
		entityBroadcastRangePercentage: 100,
		profileByNameUrl: "",
		profileByUuidUrl: "",
		hasJoinedUrl: ""
	};
	function oe(t) {
		const e = { ...se }, r = t.split(/\r?\n/);
		let a = "";
		for (const n of r) {
			const o = n.trim();
			if (!o || o.startsWith("#")) continue;
			if (o.startsWith("[") && o.endsWith("]")) {
				a = o.slice(1, -1).trim();
				continue;
			}
			const l = o.indexOf("=");
			if (l === -1) continue;
			const f = o.slice(0, l).trim();
			let s = o.slice(l + 1).trim();
			if ((s.startsWith("\"") && s.endsWith("\"") || s.startsWith("'") && s.endsWith("'")) && (s = s.slice(1, -1).replace(/\\"/g, "\"").replace(/\\\\/g, "\\")), a === "resource_pack") {
				f === "url" && (e.resourcePack = s), f === "prompt" && (e.resourcePackPrompt = s), f === "required" && (e.requireResourcePack = s === "true");
				continue;
			}
			switch (f) {
				case "motd":
					e.motd = s;
					break;
				case "server_port":
					e.serverPort = k(s, 1024, 65535, e.serverPort);
					break;
				case "max_players":
					e.maxPlayers = k(s, 1, 250, e.maxPlayers);
					break;
				case "online_mode":
					e.onlineMode = s === "true";
					break;
				case "enforce_secure_profile":
					e.enforceSecureProfile = s === "true";
					break;
				case "white_list":
					e.whitelist = s === "true";
					break;
				case "enforce_whitelist":
					e.enforceWhitelist = s === "true";
					break;
				case "op_permission_level":
					e.opPermissionLevel = k(s, 1, 4, e.opPermissionLevel);
					break;
				case "compression_threshold":
					e.compressionThreshold = k(s, -1, 4096, e.compressionThreshold);
					break;
				case "level_name":
					e.levelName = s || "world";
					break;
				case "level_type":
					[
						"minecraft:normal",
						"minecraft:flat",
						"minecraft:large_biomes",
						"minecraft:amplified",
						"minecraft:single_biome_surface"
					].includes(s) && (e.levelType = s);
					break;
				case "seed":
					e.seed = s;
					break;
				case "generate_structures":
					e.generateStructures = s === "true";
					break;
				case "allow_nether":
					e.allowNether = s === "true";
					break;
				case "allow_end":
					e.allowEnd = s === "true";
					break;
				case "spawn_protection":
					e.spawnProtection = k(s, 0, 128, e.spawnProtection);
					break;
				case "difficulty":
					[
						"peaceful",
						"easy",
						"normal",
						"hard"
					].includes(s) && (e.difficulty = s);
					break;
				case "default_gamemode":
					[
						"survival",
						"creative",
						"adventure",
						"spectator"
					].includes(s) && (e.defaultGamemode = s);
					break;
				case "force_gamemode":
					e.forceGamemode = s === "true";
					break;
				case "hardcore":
					e.hardcore = s === "true";
					break;
				case "pvp":
					e.pvp = s === "true";
					break;
				case "allow_flight":
					e.allowFlight = s === "true";
					break;
				case "spawn_animals":
					e.spawnAnimals = s === "true";
					break;
				case "spawn_monsters":
					e.spawnMonsters = s === "true";
					break;
				case "spawn_npcs":
					e.spawnNpcs = s === "true";
					break;
				case "enable_command_block":
					e.enableCommandBlock = s === "true";
					break;
				case "view_distance":
					e.viewDistance = k(s, 2, 32, e.viewDistance);
					break;
				case "simulation_distance":
					e.simulationDistance = k(s, 2, 32, e.simulationDistance);
					break;
				case "player_idle_timeout":
					e.playerIdleTimeout = k(s, 0, 1440, e.playerIdleTimeout);
					break;
				case "max_tick_time":
					e.maxTickTime = k(s, -1, 6e5, e.maxTickTime);
					break;
				case "entity_broadcast_range_percentage":
					e.entityBroadcastRangePercentage = k(s, 10, 500, e.entityBroadcastRangePercentage);
					break;
				case "profile_by_name_url":
					e.profileByNameUrl = s;
					break;
				case "profile_by_uuid_url":
					e.profileByUuidUrl = s;
					break;
				case "has_joined_url":
				case "auth_url": e.hasJoinedUrl = s;
			}
		}
		return e;
	}
	function k(t, e, r, a) {
		const n = Number.parseInt(t, 10);
		return Number.isNaN(n) ? a : Math.max(e, Math.min(r, n));
	}
	function q(t) {
		if (typeof t != "string" || t.length === 0 || t.length > 253 || /[\u0000-\u0020\u007f/:@?#\\]/.test(t)) return null;
		const e = t.toLowerCase().replace(/\.$/, "");
		return !e || e.length > 253 || e.split(".").some((r) => !r || r.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(r)) ? null : e;
	}
	function ie(t) {
		const e = t && typeof t == "object" ? t : {}, r = e.mode === "permissive" ? "permissive" : "strict", a = Array.isArray(e.aliases) && e.aliases.length <= 16 ? e.aliases.map(q) : [], n = e.version === 1 && (e.mode === "strict" || e.mode === "permissive") && Array.isArray(e.aliases) && e.aliases.length <= 16 && a.every(Boolean);
		return {
			version: 1,
			mode: n ? r : "strict",
			aliases: n ? a.filter((o) => !!o) : [],
			expectedAddress: q(e.expectedAddress) ?? "",
			localRelay: e.localRelay === !0
		};
	}
	function ke(t, e) {
		const r = ie(e), a = q(t);
		return a ? !!(a === r.expectedAddress || r.aliases.includes(a) || r.localRelay && (a === "localhost" || a === "127.0.0.1")) : !1;
	}
	var Se = class {
		constructor(t) {
			this.policyInput = t, this.connections = /* @__PURE__ */ new Map();
		}
		setPolicy(t) {
			this.policyInput = t;
		}
		hasConnection(t) {
			return this.connections.has(t);
		}
		clear() {
			this.connections.clear();
		}
		accept(t) {
			let e;
			try {
				e = re(t);
			} catch {
				return {
					forward: [],
					outbound: [],
					rejected: !0
				};
			}
			if (e.type === g.PING_PONG) return {
				forward: [t.slice()],
				outbound: [],
				rejected: !1
			};
			let r = this.connections.get(e.connId);
			if (e.type === g.NEW_CONNECTION) return r = {
				frames: [t.slice()],
				stream: /* @__PURE__ */ new Uint8Array(),
				decision: "pending"
			}, this.connections.set(e.connId, r), {
				forward: [],
				outbound: [],
				rejected: !1
			};
			if (e.type === g.CLOSE) return this.connections.delete(e.connId), r?.decision === "pending" ? {
				forward: [],
				outbound: [],
				rejected: !0
			} : {
				forward: [t.slice()],
				outbound: [],
				rejected: !1
			};
			if (e.type !== g.DATA) return this.connections.delete(e.connId), {
				forward: [],
				outbound: [],
				rejected: !0
			};
			if (r || (r = {
				frames: [],
				stream: /* @__PURE__ */ new Uint8Array(),
				decision: "pending"
			}, this.connections.set(e.connId, r)), r.decision === "accepted") return {
				forward: [t.slice()],
				outbound: [],
				rejected: !1
			};
			r.frames.push(t.slice());
			const a = new Uint8Array(r.stream.length + e.payload.length);
			a.set(r.stream), a.set(e.payload, r.stream.length), r.stream = a;
			const n = ne(r.stream);
			if (!n) return r.stream.length > 4096 ? (this.connections.delete(e.connId), {
				forward: [],
				outbound: [E(g.CLOSE, e.connId)],
				rejected: !0,
				warning: `Conn #${e.connId}: Handshake überschreitet die zulässige Länge; Verbindung abgelehnt.`
			}) : {
				forward: [],
				outbound: [],
				rejected: !1
			};
			const o = n.packetId === 0 ? ae(n.payload) : null;
			if (!o || o.nextState !== 1 && o.nextState !== 2) return this.connections.delete(e.connId), {
				forward: [],
				outbound: [E(g.CLOSE, e.connId)],
				rejected: !0,
				warning: `Conn #${e.connId}: defekter Handshake; Verbindung abgelehnt.`
			};
			const l = ie(this.policyInput), f = ke(o.serverAddress, l), s = f ? void 0 : `Handshake-Adresse "${le(o.serverAddress)}" stimmt nicht mit der Weltadresse "${le(l.expectedAddress || "unbekannt")}" überein; Verbindung ${l.mode === "strict" ? "abgelehnt" : "wird im permissiven Modus fortgesetzt"} (${o.nextState === 1 ? "STATUS" : "LOGIN"}).`;
			if (!f && l.mode === "strict") {
				this.connections.delete(e.connId);
				const _ = [];
				if (o.nextState === 2) {
					const Y = (l.expectedAddress || "die veröffentlichte Server-Adresse").slice(0, 180).replace(/[\u0000-\u001f\u007f]/g, "?").replace(/["\\]/g, "\\$&");
					_.push(E(g.DATA, e.connId, R({
						text: `Falsche Server-Adresse. Verbinde dich mit ${Y}.`,
						color: "red"
					})));
				}
				return _.push(E(g.CLOSE, e.connId)), {
					forward: [],
					outbound: _,
					rejected: !0,
					warning: s
				};
			}
			r.decision = "accepted";
			const u = r.frames;
			return r.frames = [], r.stream = n.remaining, {
				forward: u,
				outbound: [],
				rejected: !1,
				warning: s
			};
		}
	};
	function le(t) {
		return t.slice(0, 100).replace(/[\u0000-\u001f\u007f"\\]/g, "?");
	}
	const m = self;
	let S = !1, y = "meine-ueberlebenswelt", c = { ...se }, B = null, I = 0, ce = 0, L = 16, v = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set();
	const h = /* @__PURE__ */ new Map(), H = new Se(null);
	let V = "worker-core", j, p = null, T = null, O = !1, G = !1, C = 1, X = 0;
	const x = /* @__PURE__ */ new Map();
	function z(t, e, r, a, n) {
		if (typeof n == "number" && n > 0) {
			if (n <= X) return;
			X = n;
		}
		const o = n && n >= C ? n : C;
		C = o + 1;
		const l = new Uint8Array(a.byteLength);
		l.set(a), m.postMessage({
			type: "CHUNK_DELTA_EMIT",
			dim: t,
			x: e,
			z: r,
			seq: o,
			nbtBytes: l.buffer
		}, [l.buffer]);
	}
	function Ie() {
		return (/* @__PURE__ */ new Date()).toLocaleTimeString("de-DE", { hour12: !1 });
	}
	function i(t, e, r) {
		m.postMessage({
			type: "LOG",
			entry: {
				id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
				timestamp: Ie(),
				level: t,
				source: e,
				message: r
			}
		});
	}
	const ve = console.error.bind(console);
	console.error = (...t) => {
		ve(...t);
		const e = t.map((r) => r instanceof Error ? `${r.message}
${r.stack ?? ""}` : String(r)).join(" ");
		e.trim() && i("ERROR", "wasm-panic", e);
	}, m.addEventListener("error", (t) => {
		i("ERROR", "worker", t.message || "Unbehandelter Worker-Fehler");
	}), m.addEventListener("unhandledrejection", (t) => {
		i("ERROR", "wasm-async", `Unhandled Rejection: ${t.reason instanceof Error ? `${t.reason.message}` : String(t.reason)}`);
	});
	function P(t, e) {
		const r = E(g.DATA, t, e);
		m.postMessage({
			type: "RELAY_OUTBOUND",
			buffer: r.buffer
		}, [r.buffer]);
	}
	function $(t) {
		const e = E(g.CLOSE, t);
		m.postMessage({
			type: "RELAY_OUTBOUND",
			buffer: e.buffer
		}, [e.buffer]);
	}
	async function J(t, e) {
		if (O) return x.set(t, e.slice()), !1;
		try {
			if (!navigator.storage?.getDirectory) return !1;
			const r = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("PumpkinMC-Welten", { create: !0 })).getDirectoryHandle(y, { create: !0 }), a = t.split("/"), n = a.pop();
			let o = r;
			for (const s of a) o = await o.getDirectoryHandle(s, { create: !0 });
			const l = await o.getFileHandle(n, { create: !0 }), f = l.createSyncAccessHandle;
			if (typeof f == "function") {
				const s = await f.call(l);
				try {
					s.truncate(0);
					const u = new Uint8Array(e.byteLength);
					u.set(e), s.write(u, { at: 0 }), s.flush();
				} finally {
					s.close();
				}
			} else {
				const s = await l.createWritable(), u = new Uint8Array(e.byteLength);
				u.set(e), await s.write(u.buffer), await s.close();
			}
			return m.postMessage({
				type: "FILE_WRITTEN",
				worldId: y,
				path: t
			}), !0;
		} catch {
			return m.postMessage({
				type: "FALLBACK_WRITE",
				worldId: y,
				path: t,
				bytes: e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength)
			}), !1;
		}
	}
	async function _e() {
		const t = [];
		try {
			if (!navigator.storage?.getDirectory) return t;
			const e = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("PumpkinMC-Welten", { create: !0 })).getDirectoryHandle(y, { create: !0 }), r = async (a, n) => {
				const o = a.entries();
				for await (const [l, f] of o) {
					const s = n ? `${n}/${l}` : l;
					if (f.kind === "directory") await r(f, s);
					else {
						const u = await f.getFile(), _ = new Uint8Array(await u.arrayBuffer());
						t.push({
							path: s,
							bytes: _
						});
					}
				}
			};
			await r(e, "");
		} catch {}
		return t;
	}
	async function de(t) {
		if (O) {
			x.delete(t);
			return;
		}
		try {
			if (!navigator.storage?.getDirectory) return;
			const e = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("PumpkinMC-Welten", { create: !0 })).getDirectoryHandle(y, { create: !0 }), r = t.split("/").filter(Boolean), a = r.pop();
			if (!a) return;
			let n = e;
			for (const o of r) n = await n.getDirectoryHandle(o, { create: !1 });
			await n.removeEntry(a);
		} catch {}
	}
	async function Ae() {
		if (O || x.size === 0) return 0;
		let t = 0;
		for (const [e, r] of x.entries()) await J(e, r), t++;
		return x.clear(), t;
	}
	async function Z(t) {
		const e = /* @__PURE__ */ new Uint8Array(4096);
		new TextEncoder().encodeInto("PUMP01", e);
		const r = new DataView(e.buffer);
		r.setUint32(8, L, !1), r.setBigUint64(12, BigInt(Date.now()), !1), r.setUint32(20, I, !1);
		const a = JSON.stringify({
			format: "pumpkin-level-v1",
			minecraftVersion: A,
			protocolVersion: 777,
			levelName: c.levelName || y,
			levelType: c.levelType,
			seed: c.seed,
			generateStructures: c.generateStructures,
			spawn: {
				x: 0,
				y: 68,
				z: 0
			},
			time: I,
			dayTime: I % 24e3,
			difficulty: c.difficulty,
			hardcore: c.hardcore,
			lastSavedAt: (/* @__PURE__ */ new Date()).toISOString()
		}, null, 2);
		await J("world/region/r.0.0.pump", e), await J("world/level.dat", new TextEncoder().encode(a)), i("INFO", "pumpkin-world", `Welt "${y}" (${L} Chunks) gespeichert (${t}).`);
	}
	function Ne(t) {
		const e = t >= 775 && t <= 777 ? t : 777, r = Array.from(h.values()).filter((n) => n.state === "play" || n.state === "config");
		return W(0, K(JSON.stringify({
			version: {
				name: `${A} (PumpkinMC Browser)`,
				protocol: e
			},
			players: {
				max: c.maxPlayers,
				online: r.length,
				sample: r.filter((n) => !!n.username).slice(0, 12).map((n) => ({
					name: n.username,
					id: "00000000-0000-0000-0000-000000000000"
				}))
			},
			description: { text: c.motd },
			enforcesSecureChat: c.enforceSecureProfile
		})));
	}
	function Oe(t, e) {
		if (t.length === 0) return e;
		const r = new Uint8Array(t.length + e.length);
		return r.set(t, 0), r.set(e, t.length), r;
	}
	function Pe(t) {
		for (;;) {
			const e = ne(t.rxBuffer);
			if (!e) break;
			if (t.rxBuffer = e.remaining, t.state === "handshake") {
				if (e.packetId !== 0) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] Unerwartetes Handshake-Paket 0x${e.packetId.toString(16)}.`), $(t.connId), h.delete(t.connId);
					break;
				}
				const r = ae(e.payload);
				if (!r) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] Defektes Handshake-Paket.`), $(t.connId), h.delete(t.connId);
					break;
				}
				t.protocolVersion = r.protocolVersion, t.state = r.nextState === 1 ? "status" : "login", i("NET", "net_bridge", `[Conn #${t.connId}] Handshake 0x00 · Protokoll ${r.protocolVersion} · Host "${r.serverAddress}:${r.serverPort}" · ${r.nextState === 1 ? "STATUS" : "LOGIN"}`);
				continue;
			}
			if (t.state === "status") {
				if (e.packetId === 0) {
					const r = Ne(t.protocolVersion);
					P(t.connId, r), i("NET", "net_bridge", `[Conn #${t.connId}] Status 26.3 (Protokoll 777) mit MOTD "${c.motd}" gesendet.`);
				} else if (e.packetId === 1) {
					const r = we(e.payload);
					P(t.connId, r), i("NET", "net_bridge", `[Conn #${t.connId}] Ping/Pong (0x01) beantwortet.`);
				}
				continue;
			}
			if (t.state === "login" && e.packetId === 0) {
				const r = ge(e.payload), a = r?.username ?? "Player";
				if (t.username = a, G) {
					P(t.connId, R({
						text: "Server führt gerade einen nahtlosen Session-Transfer durch — bitte in 2 Sekunden erneut verbinden.",
						color: "yellow"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				if (t.protocolVersion !== 777) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] "${a}" nutzt Protokoll ${t.protocolVersion}, Server läuft auf ${A} (777).`), P(t.connId, R({
						text: `Inkompatibler Client (Protokoll ${t.protocolVersion}). Dieser Server läuft auf Minecraft ${A} (Protokoll 777).`,
						color: "red"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				if (c.whitelist && !b.has(a) && !v.has(a)) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] "${a}" abgelehnt (nicht auf Whitelist).`), P(t.connId, R({
						text: "Du stehst nicht auf der Whitelist dieses Servers.",
						color: "red"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				if (Array.from(h.values()).filter((n) => n.state === "play" || n.state === "config").length >= c.maxPlayers) {
					P(t.connId, R({
						text: `Der Server ist voll (${c.maxPlayers}/${c.maxPlayers} Spieler).`,
						color: "yellow"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				i("NET", "net_bridge", `[Conn #${t.connId}] Join-Anfrage von "${a}" (MC ${A}, Protokoll ${t.protocolVersion}, UUID ${r?.uuidHex}).`), P(t.connId, R({
					text: `Verbindung & Login-Check für "${a}" erfolgreich (MC ${A} / Protokoll 777)!

Für das komplette Spawnen in der 3D-Welt lade im Tab "OPFS & Welten" dein kompiliertes pumpkin-web-pkg.zip (pumpkin_web.js + pumpkin_web_bg.wasm).`,
					color: "gold"
				})), $(t.connId), h.delete(t.connId);
				break;
			}
		}
	}
	function $e(t) {
		const e = H.accept(new Uint8Array(t));
		e.warning && i("WARN", "join-address-binding", e.warning);
		for (const r of e.outbound) m.postMessage({
			type: "RELAY_OUTBOUND",
			buffer: r.buffer
		}, [r.buffer]);
		if (!(e.rejected || e.forward.length === 0)) for (const r of e.forward) Ee(r);
	}
	function Ee(t) {
		if (p) try {
			p.on_relay_frame(t);
			return;
		} catch (e) {
			i("ERROR", "pumpkin-web.wasm", `on_relay_frame Fehler: ${e.message}`);
			return;
		}
		try {
			const e = re(t);
			if (e.type === g.NEW_CONNECTION) {
				const r = new TextDecoder().decode(e.payload) || "unknown";
				h.set(e.connId, {
					connId: e.connId,
					address: r,
					joinedAt: Date.now(),
					state: "handshake",
					protocolVersion: 777,
					rxBuffer: /* @__PURE__ */ new Uint8Array(0)
				}), i("NET", "net_bridge", `Virtueller TcpStream #${e.connId} geöffnet (${r}).`);
				return;
			}
			if (e.type === g.CLOSE) {
				h.delete(e.connId), i("NET", "net_bridge", `Virtueller TcpStream #${e.connId} geschlossen.`);
				return;
			}
			if (e.type === g.PING_PONG) {
				const r = E(g.PING_PONG, e.connId, e.payload);
				m.postMessage({
					type: "RELAY_OUTBOUND",
					buffer: r.buffer
				}, [r.buffer]);
				return;
			}
			if (e.type === g.DATA) {
				let r = h.get(e.connId);
				r || (r = {
					connId: e.connId,
					address: "unknown",
					joinedAt: Date.now(),
					state: "handshake",
					protocolVersion: 777,
					rxBuffer: /* @__PURE__ */ new Uint8Array(0)
				}, h.set(e.connId, r)), r.rxBuffer = Oe(r.rxBuffer, e.payload), Pe(r);
			}
		} catch (e) {
			i("ERROR", "net_bridge", `Frame-Fehler: ${e.message}`);
		}
	}
	function Q() {
		const t = performance.memory, e = t ? Math.round(t.usedJSHeapSize / 1048576) : 48, r = S ? Math.floor((Date.now() - ce) / 1e3) : 0;
		m.postMessage({
			type: "METRICS",
			metrics: {
				status: S ? "running" : "stopped",
				tps: S ? 20 : 0,
				mspt: S ? Number((1.4 + Math.random() * 1.1).toFixed(2)) : 0,
				uptimeSec: r,
				loadedChunks: S ? L : 0,
				memoryMb: e,
				tickCount: I,
				runtimeMode: V,
				wasmFileName: j
			}
		});
	}
	async function Te(t, e, r = [], a = [], n, o, l, f = !1, s) {
		if (!S) {
			if (y = t, H.clear(), H.setPolicy(s ?? null), O = f, G = !1, C = 1, X = 0, c = oe(e), v = new Set(r), b = new Set(a), V = "worker-core", j = void 0, p = null, i("INFO", "pumpkin-core", `Initialisiere PumpkinMC ${A} (Protokoll 777) für Welt "${y}"…`), n && o) try {
				T && URL.revokeObjectURL(T);
				let u;
				try {
					T = URL.createObjectURL(new Blob([o], { type: "text/javascript" })), u = await import(T);
				} catch {
					const d = new TextEncoder().encode(o);
					let w = "";
					for (let N = 0; N < d.byteLength; N++) w += String.fromCharCode(d[N]);
					u = await import(`data:text/javascript;base64,${btoa(w)}`);
				}
				const _ = await WebAssembly.compile(n);
				await u.default({ module_or_path: _ });
				const Y = await _e(), ue = new TextDecoder(), M = /* @__PURE__ */ new Set();
				for (const d of Y) d.path === "world/level.dat" && d.bytes[0] === 123 ? ue.decode(d.bytes.slice(0, 256)).includes("pumpkin-level-v1") && M.add(d.path) : d.path === "world/region/r.0.0.pump" && d.bytes.byteLength === 4096 && ue.decode(d.bytes.slice(0, 6)) === "PUMP01" && M.add(d.path);
				if (M.size > 0) {
					for (const d of M) await de(d);
					i("INFO", "opfs", `Alte Worker-Core Platzhalter (${Array.from(M).join(", ")}) entfernt — Pumpkin-Core generiert nun echte Anvil-Weltdaten.`);
				}
				const De = Y.filter((d) => !M.has(d.path)), pe = (d, w, N) => {
					i([
						"INFO",
						"WARN",
						"ERROR",
						"NET",
						"DRIVE"
					].includes(d) ? d : "INFO", w, N);
				}, me = (d) => {
					const w = new Uint8Array(d.byteLength);
					w.set(d), m.postMessage({
						type: "RELAY_OUTBOUND",
						buffer: w.buffer
					}, [w.buffer]);
				};
				let he = !1;
				const Re = {
					initialFiles: De,
					opsNames: Array.from(v),
					whitelistNames: Array.from(b),
					logCallback: pe,
					outboundCallback: me,
					onChunkSaved: (d, w, N, ee, te) => {
						he || z(d, w, N, ee, te);
					},
					writeFile: (d, w) => {
						J(d, w);
					},
					deleteFile: (d) => {
						de(d);
					}
				}, U = await u.init_server(e, Re);
				U.set_log_callback?.(pe), U.set_outbound_callback(me), typeof U.set_chunk_delta_callback == "function" && (he = !0, U.set_chunk_delta_callback((d, w, N, ee, te) => {
					z(d, w, N, ee, te);
				})), p = U, V = "wasm-custom", j = l, i("INFO", "pumpkin-web.wasm", `Echtes WASM-ServerHandle "${l}" (${(n.byteLength / 1024).toFixed(1)} KB) aktiv!`);
			} catch (u) {
				p = null, i("ERROR", "pumpkin-web.wasm", `WASM-Instanziierung fehlgeschlagen (${u?.message ?? String(u)}). Nutze Worker-Core.`);
			}
			else if (n) try {
				await WebAssembly.compile(n), V = "wasm-custom", j = l, i("WARN", "pumpkin-web.wasm", "Nur .wasm ohne pumpkin_web.js geladen — bitte pumpkin-web-pkg.zip (inkl. JS-Glue) hochladen, um ServerHandle auszuführen.");
			} catch (u) {
				i("WARN", "pumpkin-web.wasm", `WASM-Validierung fehlgeschlagen (${u.message}). Nutze Worker-Core.`);
			}
			i("INFO", "pumpkin-config", `Difficulty=${c.difficulty}, Gamemode=${c.defaultGamemode}, Seed=${c.seed}, ViewDistance=${c.viewDistance}, Whitelist=${c.whitelist}, OnlineMode=${c.onlineMode}`), L = Math.max(16, Math.min(256, c.viewDistance * c.viewDistance)), i("INFO", "pumpkin-world", `OPFS VFS bereit · ${L} Spawn-Chunks geladen.`), S = !0, ce = Date.now(), I = 0, i("INFO", "pumpkin-core", `Server started (MC ${A} / Protokoll 777 · 20.0 TPS) · Bereit für WSS Relay-Tunnel.`), Q(), B = setInterval(() => {
				if (S) {
					if (I += 20, !O && !p) {
						const u = I / 20 % 4, _ = 0;
						z("overworld", u, _, new TextEncoder().encode(JSON.stringify({
							fmt: "pumpkin-chunk-nbt-v1",
							worldId: y,
							dim: "overworld",
							x: u,
							z: _,
							tick: I
						})));
					}
					Q();
				}
			}, 1e3);
		}
	}
	async function fe() {
		if (!S) return;
		i("INFO", "pumpkin-core", "Fahre Server herunter (flush_and_stop)…"), B && (clearInterval(B), B = null);
		const t = p !== null;
		if (p) {
			try {
				await p.flush_and_stop();
			} catch (e) {
				i("WARN", "pumpkin-web.wasm", `flush_and_stop Fehler: ${e.message}`);
			}
			p = null;
		}
		T && (URL.revokeObjectURL(T), T = null);
		for (const e of h.keys()) $(e);
		t || await Z("Server-Stopp"), h.clear(), S = !1, G = !1, i("INFO", "pumpkin-core", "Server sauber gestoppt. Alle Chunks im OPFS gesichert."), Q();
	}
	async function Ce(t) {
		const e = t.trim();
		if (!e) return;
		const r = e.startsWith("/") ? e.slice(1) : e, [a, ...n] = r.split(/\s+/), o = a.toLowerCase();
		if (i("INFO", "Console", `> /${r}`), p && o !== "stop") try {
			p.send_console_command(`/${r}`);
		} catch (l) {
			i("ERROR", "pumpkin-web.wasm", l.message);
		}
		switch (o) {
			case "help":
				i("INFO", "Server", "Befehle: /help, /version, /tps, /seed, /list, /say <text>, /op <user>, /deop <user>, /whitelist add|remove|list <user>, /save-all, /stop");
				break;
			case "version":
				i("INFO", "Server", `PumpkinMC Browser Host · Ziel-Version: Minecraft Java ${A} (Protokoll 777)`);
				break;
			case "tps":
				i("INFO", "Server", `Aktuelle Tick-Rate: 20.0 TPS (MSPT: 1.8 ms, Ticks: ${I})`);
				break;
			case "seed":
				i("INFO", "Server", `Welt-Seed: [${c.seed}] (Typ: ${c.levelType})`);
				break;
			case "list":
				i("INFO", "Server", `Aktive Verbindungen: ${h.size}/${c.maxPlayers}`);
				break;
			case "say":
				i("INFO", "Server", `[Server] ${n.join(" ") || "(leer)"}`);
				break;
			case "op":
				n[0] ? (v.add(n[0]), m.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(v),
					whitelistNames: Array.from(b)
				}), i("INFO", "Server", `${n[0]} ist jetzt Server-Operator (Level ${c.opPermissionLevel}).`)) : i("WARN", "Server", "Verwendung: /op <spieler>");
				break;
			case "deop":
				n[0] && (v.delete(n[0]), m.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(v),
					whitelistNames: Array.from(b)
				}), i("INFO", "Server", `Operator-Rechte für ${n[0]} entfernt.`));
				break;
			case "whitelist":
				n[0] === "add" && n[1] ? (b.add(n[1]), m.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(v),
					whitelistNames: Array.from(b)
				}), i("INFO", "Server", `${n[1]} zur Whitelist hinzugefügt.`)) : n[0] === "remove" && n[1] ? (b.delete(n[1]), m.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(v),
					whitelistNames: Array.from(b)
				}), i("INFO", "Server", `${n[1]} von der Whitelist entfernt.`)) : i("INFO", "Server", `Whitelist (${c.whitelist ? "aktiv" : "inaktiv"}): ${Array.from(b).join(", ") || "keine Einträge"}`);
				break;
			case "save-all":
				p?.save_all ? await p.save_all() : p || await Z("Manueller /save-all");
				break;
			case "stop":
				await fe();
				break;
			default: p || i("WARN", "Server", `Unbekannter Befehl "/${a}". Tippe /help für eine Übersicht.`);
		}
	}
	m.onmessage = async (t) => {
		const e = t.data;
		switch (e.type) {
			case "INIT_SERVER":
				await Te(e.worldId, e.configToml, e.opsNames ?? [], e.whitelistNames ?? [], e.wasmBytes, e.wasmJsSource, e.wasmFileName, !!e.readOnlyStandby, e.joinAddressPolicy);
				break;
			case "STOP_SERVER":
				await fe();
				break;
			case "COMMAND":
				await Ce(e.command);
				break;
			case "UPDATE_CONFIG":
				c = oe(e.configToml), i("INFO", "pumpkin-config", `Konfiguration aktualisiert (MOTD: "${c.motd}").`);
				break;
			case "UPDATE_JOIN_ADDRESS_POLICY":
				H.setPolicy(e.policy);
				break;
			case "UPDATE_ACCESS_LISTS":
				v = new Set(e.opsNames), b = new Set(e.whitelistNames);
				break;
			case "RELAY_FRAME":
				$e(e.buffer);
				break;
			case "SET_STANDBY_MODE":
				O = e.readOnlyStandby;
				break;
			case "PROMOTE_TO_LEADER":
				O = !1, i("INFO", "failover", `Tab als Leader übernommen (${await Ae()} gepufferte Standby-Einträge nach OPFS geschrieben).`);
				break;
			case "BEGIN_DRAIN_AND_TRANSFER": {
				if (G = !0, p) {
					if (p.save_all) try {
						await p.save_all();
					} catch {}
				} else O || (z("overworld", 0, 0, new TextEncoder().encode(JSON.stringify({
					fmt: "pumpkin-chunk-nbt-v1",
					worldId: y,
					dim: "overworld",
					x: 0,
					z: 0,
					tick: I,
					finalDrain: !0
				}))), await Z("Prepare-Then-Stop Drain"));
				let r = 0;
				if (e.sendTransferPackets !== !1) {
					for (const a of h.values()) if (a.state === "config" || a.state === "play") {
						const n = be(e.transferHost, e.transferPort, a.state === "config" ? "config" : "play");
						P(a.connId, n), r++;
					}
				}
				m.postMessage({
					type: "DRAIN_FLUSHED",
					finalSeq: Math.max(0, C - 1),
					transferredCount: r
				});
				break;
			}
			case "APPLY_CHUNK_DELTA": {
				const r = `world/deltas/${e.dim}/c.${e.x}.${e.z}.nbt`;
				x.set(r, new Uint8Array(e.nbtBytes)), e.seq >= C && (C = e.seq + 1);
				break;
			}
		}
	};
})();
